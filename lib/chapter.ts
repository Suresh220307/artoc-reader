export type Chapter = {
  number: number;
  title: string;
  wordCount: number;
  paragraphs: string[];
};

export type ChapterMeta = {
  number: number;
  title: string;
};

export type BookMeta = {
  id: string;
  title: string;
  author: string;
  description: string;
  chapterCount: number;
  wordCount: number;
  /** "sample" is the small original book that ships with the app. */
  source: "sample" | "imported";
  format: "sample" | "txt" | "epub";
  addedAt: number;
};

export type Book = {
  meta: BookMeta;
  chapters: Chapter[];
};

export type ParsedChapter = {
  title: string;
  paragraphs: string[];
};

export type ParsedBook = {
  title: string;
  author: string;
  description: string;
  chapters: ParsedChapter[];
};

export function countWords(paragraphs: string[]): number {
  let words = 0;
  for (const p of paragraphs) {
    const trimmed = p.trim();
    if (!trimmed) continue;
    words += trimmed.split(/\s+/).length;
  }
  return words;
}

/** Turn parsed chapters into numbered chapters with word counts. */
export function toChapters(parsed: ParsedChapter[]): Chapter[] {
  const out: Chapter[] = [];
  for (const ch of parsed) {
    const paragraphs = ch.paragraphs.map((p) => p.trim()).filter(Boolean);
    if (paragraphs.length === 0) continue;
    out.push({
      number: out.length + 1,
      title: ch.title.trim() || `Chapter ${out.length + 1}`,
      wordCount: countWords(paragraphs),
      paragraphs,
    });
  }
  return out;
}

/** "Chapter 12: Some Title" -> label "Chapter 12" + name "Some Title". */
export function splitTitle(title: string): { label: string; name: string } {
  const m = title.match(/^(.*?\d+)\s*[:.\-–]\s*(.+)$/);
  if (m) return { label: m[1].trim(), name: m[2].trim() };
  return { label: title, name: "" };
}
