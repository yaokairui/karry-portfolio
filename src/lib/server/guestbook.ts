import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const nicknameLimit = 32;
export const messageLimit = 500;
const pageSize = 12;
const bodyLimit = 12_288;
const cooldown = 30_000;
const recentPosts = new Map<string, number>();

export interface GuestbookEntry {
  id: number;
  nickname: string;
  message: string;
  createdAt: string;
}

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) return database;
  const configuredPath =
    process.env.GUESTBOOK_DB_PATH || ".data/guestbook.sqlite";
  const filename =
    configuredPath === ":memory:" ? configuredPath : resolve(configuredPath);
  if (filename !== ":memory:")
    mkdirSync(dirname(filename), { recursive: true });
  const connection = new DatabaseSync(filename);
  try {
    connection.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS guestbook (
        id INTEGER PRIMARY KEY,
        nickname TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL,
        hidden INTEGER NOT NULL DEFAULT 0
      );
    `);
    database = connection;
    return connection;
  } catch (error) {
    connection.close();
    throw error;
  }
}

export function listEntries(cursor: string | null) {
  const candidate = Number(cursor);
  const before =
    Number.isSafeInteger(candidate) && candidate > 0 ? candidate : null;
  const rows = getDatabase()
    .prepare(
      `
    SELECT id, nickname, message, created_at AS createdAt
    FROM guestbook WHERE hidden = 0 AND id < COALESCE(?, 9223372036854775807)
    ORDER BY id DESC LIMIT ?
  `,
    )
    .all(before, pageSize + 1) as unknown as GuestbookEntry[];
  const entries = rows.slice(0, pageSize);
  return {
    entries,
    before,
    older: rows.length > pageSize ? entries.at(-1)?.id : undefined,
  };
}

export type FormError = "invalid" | "rate" | "unavailable";

export function listModerationEntries(cursor: string | null) {
  const id = Number(cursor);
  const before = Number.isSafeInteger(id) && id > 0 ? id : null;
  const rows = getDatabase()
    .prepare(
      `
      SELECT id, nickname, message, created_at AS createdAt, hidden
      FROM guestbook WHERE id < COALESCE(?, 9223372036854775807)
      ORDER BY id DESC LIMIT ?
    `,
    )
    .all(before, pageSize + 1) as unknown as Array<
    GuestbookEntry & { hidden: number }
  >;
  const entries = rows.slice(0, pageSize);
  return {
    entries,
    older: rows.length > pageSize ? entries.at(-1)?.id : undefined,
  };
}

export function setEntryHidden(id: number, hidden: boolean) {
  if (!Number.isSafeInteger(id) || id < 1) return false;
  return (
    getDatabase()
      .prepare("UPDATE guestbook SET hidden = ? WHERE id = ?")
      .run(Number(hidden), id).changes > 0
  );
}

export const formErrorStatus: Record<FormError, number> = {
  invalid: 400,
  rate: 429,
  unavailable: 503,
};

export function guestbookOriginAllowed(request: Request) {
  return (
    request.headers.get("origin") ===
    (process.env.GUESTBOOK_SITE_ORIGIN || new URL(request.url).origin)
  );
}

export async function submitEntry(request: Request, client: string) {
  const result: {
    nickname: string;
    message: string;
    error?: FormError;
    entry?: GuestbookEntry;
  } = {
    nickname: "",
    message: "",
  };
  if (
    !request.body ||
    request.headers.get("content-type")?.split(";")[0].trim() !==
      "application/x-www-form-urlencoded"
  )
    return { ...result, error: "invalid" as const };

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > bodyLimit) {
        await reader.cancel();
        return { ...result, error: "invalid" as const };
      }
      body += decoder.decode(value, { stream: true });
    }
  } catch {
    return { ...result, error: "invalid" as const };
  } finally {
    reader.releaseLock();
  }

  const form = new URLSearchParams(body + decoder.decode());
  const nickname = (form.get("nickname") ?? "").trim();
  const message = (form.get("message") ?? "").trim().replaceAll("\r\n", "\n");
  if (form.get("website")) return result;
  result.nickname = nickname.slice(0, nicknameLimit);
  result.message = message.slice(0, messageLimit);
  if (
    !nickname ||
    !message ||
    nickname.length > nicknameLimit ||
    message.length > messageLimit ||
    nickname.includes("\n") ||
    nickname.includes("\r") ||
    nickname.includes("\0") ||
    message.includes("\0")
  ) {
    return { ...result, error: "invalid" as const };
  }

  const now = Date.now();
  for (const [key, expiry] of recentPosts) {
    if (expiry <= now) recentPosts.delete(key);
  }
  if (recentPosts.has(client) || recentPosts.size >= 1_000) {
    return { ...result, error: "rate" as const };
  }
  try {
    const createdAt = new Date(now).toISOString();
    const { lastInsertRowid } = getDatabase()
      .prepare(
        `
      INSERT INTO guestbook (nickname, message, created_at) VALUES (?, ?, ?)
    `,
      )
      .run(nickname, message, createdAt);
    recentPosts.set(client, now + cooldown);
    result.entry = {
      id: Number(lastInsertRowid),
      nickname,
      message,
      createdAt,
    };
    return result;
  } catch (error) {
    console.error("Guestbook write failed", error);
    return { ...result, error: "unavailable" as const };
  }
}
