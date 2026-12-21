import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const marks = {
  games: [
    ["Warcraft III: The Frozen Throne", "warcraft"],
    ["League of Legends", "league"],
    ["VALORANT", "valorant"],
    ["CrossFire", "crossfire"],
  ],
  "ai-study": [
    ["Python", "python"],
    ["PyTorch", "pytorch"],
  ],
  product: [
    ["Axure RP", "axure"],
    ["墨刀", "modao"],
    ["影刀 RPA", "yingdao"],
  ],
  software: [
    ["FastAPI", "fastapi"],
    ["Django", "django"],
    ["LangChain", "langchain"],
    ["LangGraph", "langgraph"],
  ],
  "ai-coding": [
    ["Cursor", "cursor"],
    ["Claude Code", "claude"],
    ["Codex", "codex"],
  ],
  work: [
    ["BOSS 直聘", "boss"],
    ["GitHub", "github"],
  ],
} as const;

export type AboutMarkGroup = keyof typeof marks;

export async function aboutMarks(group: AboutMarkGroup) {
  if (!import.meta.env.DEV) return [];
  const items = await Promise.all(
    marks[group].map(async ([name, file]) => {
      try {
        const bytes = await readFile(
          resolve("design/incoming/about-marks", `${file}.webp`),
        );
        return {
          name,
          src: `data:image/webp;base64,${bytes.toString("base64")}`,
        };
      } catch (error) {
        if (
          error instanceof Error &&
          "code" in error &&
          error.code === "ENOENT"
        )
          return null;
        throw error;
      }
    }),
  );
  return items.filter((item) => item !== null);
}
