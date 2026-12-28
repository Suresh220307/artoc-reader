import JSZip from "jszip";
import type { ParsedBook, ParsedChapter } from "../chapter";

function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror").length > 0) {
    throw new Error("This EPUB file has a broken package file.");
  }
  return doc;
}

function dirOf(path: string): string {
  const i = path.lastIndexOf("/");
  return i >= 0 ? path.slice(0, i + 1) : "";
}

function resolvePath(baseDir: string, href: string): string {
  let hrefPart = href;
  try {
    hrefPart = decodeURIComponent(href.split("#")[0]);
  } catch {
    hrefPart = href.split("#")[0];
  }
  const parts = (baseDir + hrefPart).split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

function firstText(doc: Document, tag: string): string {
  const node = doc.getElementsByTagNameNS("*", tag)[0];
  return node?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

function extractChapter(doc: Document): { title: string; paragraphs: string[] } {
  doc.querySelectorAll("script, style, nav, svg").forEach((n) => n.remove());

  // The first heading becomes the chapter title, so it is not repeated in the body.
  let title = "";
  const heading = doc.querySelector("h1, h2, h3");
  if (heading) {
    title = (heading.textContent ?? "").replace(/\s+/g, " ").trim();
    heading.remove();
  }

  const paragraphs: string[] = [];
  const nodes = doc.querySelectorAll("p, blockquote, li");
  for (const node of Array.from(nodes)) {
    const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text.length > 0) paragraphs.push(text);
  }

  if (paragraphs.length === 0) {
    const blocks = (doc.body?.innerText ?? doc.body?.textContent ?? "")
      .split(/\n+/)
      .map((b) => b.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    paragraphs.push(...blocks);
  }

  return { title, paragraphs };
}

/** Read an EPUB file (a zip of XHTML pages) in the browser. */
export async function parseEpub(data: ArrayBuffer, fileName: string): Promise<ParsedBook> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(data);
  } catch {
    throw new Error("This file is not a valid EPUB archive.");
  }

  const containerFile = zip.file("META-INF/container.xml");
  if (!containerFile) throw new Error("This EPUB file has no container file.");
  const container = parseXml(await containerFile.async("string"));
  const rootfile = container.getElementsByTagName("rootfile")[0];
  const opfPathRaw = rootfile?.getAttribute("full-path");
  if (!opfPathRaw) throw new Error("This EPUB file has no package file.");
  const opfPath = opfPathRaw.replace(/^\/+/, "");
  const opfFile = zip.file(opfPath);
  if (!opfFile) throw new Error("This EPUB file has no package file.");

  const opf = parseXml(await opfFile.async("string"));
  const baseDir = dirOf(opfPath);

  const title = firstText(opf, "title") || fileName.replace(/\.epub$/i, "").trim() || "Untitled book";
  const author = firstText(opf, "creator") || "Unknown author";
  const description = firstText(opf, "description");

  const manifest = new Map<string, string>();
  for (const item of Array.from(opf.getElementsByTagName("item"))) {
    const id = item.getAttribute("id");
    const href = item.getAttribute("href");
    const mediaType = item.getAttribute("media-type") ?? "";
    if (id && href && /html|xhtml/i.test(mediaType)) {
      manifest.set(id, resolvePath(baseDir, href));
    }
  }

  const order: string[] = [];
  for (const ref of Array.from(opf.getElementsByTagName("itemref"))) {
    if (ref.getAttribute("linear") === "no") continue;
    const idref = ref.getAttribute("idref");
    const path = idref ? manifest.get(idref) : undefined;
    if (path) order.push(path);
  }

  const chapters: ParsedChapter[] = [];
  for (const path of order) {
    const file = zip.file(path) ?? zip.file(path.replace(/^\/+/, ""));
    if (!file) continue;
    let text: string;
    try {
      text = await file.async("string");
    } catch {
      continue;
    }
    const doc = new DOMParser().parseFromString(text, "text/html");
    const { title: heading, paragraphs } = extractChapter(doc);
    if (paragraphs.length === 0) continue;
    chapters.push({
      title: heading || `Chapter ${chapters.length + 1}`,
      paragraphs,
    });
  }

  if (chapters.length === 0) {
    throw new Error("No readable chapters were found in this EPUB file.");
  }

  return { title, author, description, chapters };
}
