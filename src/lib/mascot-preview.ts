import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export type MascotAsset =
  | "yier-peek"
  | "bubu-peek"
  | "coding"
  | "letter"
  | "lost"
  | "sleep"
  | "about-leaf"
  | "about-dessert";

export async function mascotPreview(asset: MascotAsset) {
  if (!import.meta.env.DEV) return null;
  try {
    const bytes = await readFile(
      resolve("design/preview/mascots", `${asset}.webp`),
    );
    return `data:image/webp;base64,${bytes.toString("base64")}`;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT")
      return null;
    throw error;
  }
}
