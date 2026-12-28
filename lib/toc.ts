import tocData from "@/data/toc.json";

export type ChapterMeta = { number: number; title: string };

export const novel = tocData;
export const chapters = tocData.chapters as ChapterMeta[];

export function getChapterIndex(num: number): number {
  return chapters.findIndex((c) => c.number === num);
}

export function getChapterMeta(num: number): ChapterMeta | undefined {
  return chapters.find((c) => c.number === num);
}

export function getNeighbors(num: number): {
  index: number;
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
} {
  const index = getChapterIndex(num);
  if (index < 0) return { index, prev: null, next: null };
  return {
    index,
    prev: index > 0 ? chapters[index - 1] : null,
    next: index < chapters.length - 1 ? chapters[index + 1] : null,
  };
}

/** "Chapter 12: Some Title" -> short label "Chapter 12" + rest. */
export function splitTitle(title: string): { label: string; name: string } {
  const m = title.match(/^(.*?\d+)\s*[:.\-–]\s*(.+)$/);
  if (m) return { label: m[1].trim(), name: m[2].trim() };
  return { label: title, name: "" };
}
