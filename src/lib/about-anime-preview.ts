import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { animeCollection } from "../data/about-stories";

const directory = resolve("design/incoming/about-anime");
const covers = new Set(animeCollection.map(({ cover }) => cover));

export async function readAnimeCover(cover: string) {
  if (!covers.has(cover)) return null;
  try {
    return await readFile(resolve(directory, `${cover}.webp`));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return null;
    throw error;
  }
}
