import { readFileSync, realpathSync, statSync } from "node:fs";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { cwd, env } from "node:process";
export function adminDataDir() {
  return resolve(env.ADMIN_DATA_DIR || join(cwd(), ".data", "admin"));
}
function resolvedPath(path) {
  try {
    return realpathSync(path);
  } catch (error) {
    const parent = dirname(path);
    if (error.code !== "ENOENT" || parent === path) throw error;
    return join(resolvedPath(parent), basename(path));
  }
}

function contains(parent, child) {
  const tail = relative(parent, child);
  return tail !== ".." && !tail.startsWith(".." + sep) && !isAbsolute(tail);
}

export function privateDataDenyList() {
  const admin = adminDataDir();
  const database = env.GUESTBOOK_DB_PATH || ".data/guestbook.sqlite";
  const paths = [admin];
  if (database !== ":memory:") paths.push(resolve(database));
  const shared = ["public", "src", "dist"].map((name) => resolve(name));
  for (const path of paths) {
    if (
      shared.some(
        (dir) =>
          contains(dir, path) ||
          contains(resolvedPath(dir), resolvedPath(path)),
      )
    ) {
      throw new Error(
        "Private data must be stored outside the public and build directories.",
      );
    }
  }
  if (contains(resolvedPath(admin), resolvedPath(cwd())))
    throw new Error("ADMIN_DATA_DIR must be separate from the project root.");
  return paths.flatMap((path) =>
    [...new Set([path, resolvedPath(path)])].flatMap((value) => {
      const escaped = value
        .replaceAll("\\", "/")
        .replace(/[!*?{}[\]()]/g, "\\$&");
      return path === admin ? [escaped + "/**"] : [escaped, escaped + "-*"];
    }),
  );
}

export function activeSnapshotRoot() {
  let id;
  try {
    id = readFileSync(join(adminDataDir(), "current"), "utf8").trim();
  } catch (error) {
    if (error.code === "ENOENT") return cwd();
    throw error;
  }
  if (
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
      id,
    )
  )
    throw new Error("发布记录无效");
  const root = join(adminDataDir(), "releases", id);
  if (
    !statSync(join(root, "dist", "client"), {
      throwIfNoEntry: false,
    })?.isDirectory()
  )
    throw new Error("当前发布目录不可用");
  return root;
}
