import { Buffer } from "node:buffer";
import { execFile } from "node:child_process";
import { log } from "node:console";
import { randomUUID } from "node:crypto";
import { rename, unlink, writeFile } from "node:fs/promises";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { promisify } from "node:util";
import { format, resolveConfig } from "prettier";

const account = "yaokairui";
const snapshotPath = new URL(
  "../src/data/github-snapshot.json",
  import.meta.url,
);
const repositoriesUrl = `https://api.github.com/users/${account}/repos?per_page=100&sort=pushed`;
const run = promisify(execFile);

async function request(url) {
  if (process.platform === "win32") {
    // Windows PowerShell follows the system proxy for github.com.
    const command = `
      $ErrorActionPreference = 'Stop'
      [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
      $headers = @{ 'Accept-Language' = 'en-US'; 'Accept' = '*/*' }
      $response = Invoke-WebRequest -UseBasicParsing -Uri $env:KARRY_GITHUB_SYNC_URL -Headers $headers -UserAgent 'Karry-Portfolio' -TimeoutSec 20
      [Console]::Write($response.Content)
    `;
    const { stdout } = await run(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-EncodedCommand",
        Buffer.from(command, "utf16le").toString("base64"),
      ],
      {
        env: { ...process.env, KARRY_GITHUB_SYNC_URL: url },
        maxBuffer: 8 * 1024 * 1024,
        timeout: 25_000,
        windowsHide: true,
      },
    );
    return stdout;
  }

  const response = await globalThis.fetch(url, {
    headers: { "Accept-Language": "en-US", "User-Agent": "Karry-Portfolio" },
    signal: globalThis.AbortSignal.timeout(20_000),
  });
  if (!response.ok)
    throw new Error(`GitHub returned HTTP ${response.status} for ${url}`);
  return response.text();
}

async function loadRepositories() {
  const records = [];
  for (let page = 1; ; page += 1) {
    const batch = JSON.parse(await request(`${repositoriesUrl}&page=${page}`));
    if (!Array.isArray(batch))
      throw new Error("GitHub did not return a repository list");

    for (const repo of batch) {
      if (repo.private === true || repo.fork === true || repo.archived === true)
        continue;
      if (
        repo.private !== false ||
        repo.fork !== false ||
        repo.archived !== false ||
        repo.owner?.login !== account ||
        !/^[\w.-]+$/.test(repo.name) ||
        repo.html_url !== `https://github.com/${account}/${repo.name}` ||
        (repo.description !== null && typeof repo.description !== "string") ||
        (repo.language !== null && typeof repo.language !== "string") ||
        (repo.pushed_at !== null &&
          !Number.isFinite(Date.parse(repo.pushed_at)))
      ) {
        throw new Error("GitHub repository metadata could not be verified");
      }
      records.push({
        name: repo.name,
        url: repo.html_url,
        description: repo.description,
        language: repo.language,
        pushedAt: repo.pushed_at,
      });
    }
    if (batch.length < 100) return records;
  }
}

const repositories = await loadRepositories();
const snapshot = {
  account,
  fetchedAt: new Date().toISOString(),
  repositories,
};
const filepath = fileURLToPath(snapshotPath);
const formatted = await format(JSON.stringify(snapshot), {
  ...(await resolveConfig(filepath)),
  filepath,
});
const temporaryPath = new URL(
  `./github-snapshot-${randomUUID()}.tmp`,
  snapshotPath,
);

try {
  await writeFile(temporaryPath, formatted, { flag: "wx" });
  await rename(temporaryPath, snapshotPath);
} catch (error) {
  await unlink(temporaryPath).catch(() => {});
  throw error;
}

log(`${account} · ${repositories.length} public repositories`);
