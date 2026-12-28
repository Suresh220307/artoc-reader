import { readFile } from "node:fs/promises";
import path from "node:path";

export type Chapter = {
  number: number;
  title: string;
  wordCount: number;
  paragraphs: string[];
};

// Chapters are saved in data/chapters by `npm run fetch-chapters`.
// The app reads only local files and never calls the source site.
const DIR = path.join(process.cwd(), "data", "chapters");

export async function fetchChapter(num: number): Promise<Chapter> {
  const file = path.join(DIR, `${num}.json`);
  let raw: string;
  try {
    raw = await readFile(file, "utf8");
  } catch {
    throw new Error(`Chapter ${num} is not in the local chapter files`);
  }
  const data = JSON.parse(raw) as Chapter;
  if (!Array.isArray(data.paragraphs) || data.paragraphs.length === 0) {
    throw new Error(`Chapter ${num} file has no text`);
  }
  return data;
}
