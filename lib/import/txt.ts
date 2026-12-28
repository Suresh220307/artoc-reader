import type { ParsedBook, ParsedChapter } from "../chapter";

const HEADING_RE =
  /^(?:chapter|chapters|part|book|volume|prologue|epilogue|interlude|preface|introduction|afterword)\b[^\n]{0,60}$/i;

function isHeading(line: string): boolean {
  if (line.length < 3 || line.length > 64) return false;
  if (!HEADING_RE.test(line)) return false;
  // A real heading does not end like a normal sentence.
  if (/[.!?,;:]$/.test(line) && !/\d\s*[:.]\s*$/.test(line)) return false;
  return true;
}

function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/**
 * Split a plain text file into paragraphs and chapters.
 * A new chapter starts at a line like "Chapter 12", "Part Two" or "Prologue".
 * If the text has no such lines, it is split into parts of about 2500 words.
 */
export function parseTxt(text: string, fileName: string): ParsedBook {
  const clean = text.replace(/\r\n?/g, "\n").replace(/\u0000/g, "");
  if (!clean.trim()) throw new Error("This file is empty.");

  const lines = clean.split("\n");
  const hasBlankLines = /\n\s*\n/.test(clean);

  const chapters: ParsedChapter[] = [];
  let title: string | null = null;
  let paragraphs: string[] = [];
  let buffer: string[] = [];

  const flushBuffer = () => {
    if (buffer.length === 0) return;
    const p = buffer.join(" ").trim();
    if (p) paragraphs.push(p);
    buffer = [];
  };

  const flushChapter = () => {
    flushBuffer();
    if (paragraphs.length > 0) {
      chapters.push({
        title: title ?? `Chapter ${chapters.length + 1}`,
        paragraphs,
      });
    }
    paragraphs = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushBuffer();
      continue;
    }
    if (isHeading(line)) {
      flushChapter();
      title = line;
      continue;
    }
    if (hasBlankLines) {
      buffer.push(line);
    } else {
      paragraphs.push(line);
    }
  }
  flushChapter();

  if (chapters.length === 0) {
    paragraphs = [];
    const all = clean
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean);
    const source = all.length > 0 ? all : clean.split("\n").map((s) => s.trim()).filter(Boolean);
    if (source.length === 0) throw new Error("This file has no readable text.");
    let part: string[] = [];
    let words = 0;
    for (const p of source) {
      part.push(p);
      words += wordCount(p);
      if (words >= 2500) {
        chapters.push({ title: `Part ${chapters.length + 1}`, paragraphs: part });
        part = [];
        words = 0;
      }
    }
    if (part.length > 0) {
      chapters.push({ title: `Part ${chapters.length + 1}`, paragraphs: part });
    }
  }

  if (chapters.length === 0) throw new Error("This file has no readable text.");

  const base = fileName.replace(/\.(txt|text)$/i, "").replace(/[_]+/g, " ").trim();
  return {
    title: base || "Untitled book",
    author: "Unknown author",
    description: "",
    chapters,
  };
}
