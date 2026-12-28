import {
  toChapters,
  type Book,
  type BookMeta,
  type Chapter,
  type ParsedBook,
} from "./chapter";
import { SAMPLE_BOOK } from "./sample-book";
import { parseTxt } from "./import/txt";
import { parseEpub } from "./import/epub";

/**
 * Book library stored in the browser (IndexedDB).
 * Nothing here sends data to a server. Imported books stay on this device.
 */

const DB_NAME = "artoc-library";
const DB_VERSION = 1;
const STORE_BOOKS = "books";
const STORE_CONTENTS = "contents";

const ACTIVE_KEY = "artoc:active-book";
export const LIBRARY_EVENT = "artoc:library-changed";

export type LibraryBook = Book;

function notify() {
  try {
    window.dispatchEvent(new Event(LIBRARY_EVENT));
  } catch {
    /* not in a browser */
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("This browser does not support local book storage (IndexedDB)."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BOOKS)) db.createObjectStore(STORE_BOOKS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(STORE_CONTENTS)) db.createObjectStore(STORE_CONTENTS, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(new Error("Could not open the local book storage."));
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Local storage request failed."));
  });
}

export async function listBooks(): Promise<BookMeta[]> {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE_BOOKS, "readonly");
    const all = await request(tx.objectStore(STORE_BOOKS).getAll() as IDBRequest<BookMeta[]>);
    return all.sort((a, b) => b.addedAt - a.addedAt);
  } finally {
    db.close();
  }
}

export async function getBook(id: string): Promise<LibraryBook | null> {
  const db = await openDb();
  try {
    const tx = db.transaction([STORE_BOOKS, STORE_CONTENTS], "readonly");
    const meta = await request(tx.objectStore(STORE_BOOKS).get(id) as IDBRequest<BookMeta | undefined>);
    if (!meta) return null;
    const content = await request(
      tx.objectStore(STORE_CONTENTS).get(id) as IDBRequest<{ id: string; chapters: Chapter[] } | undefined>,
    );
    return { meta, chapters: content?.chapters ?? [] };
  } finally {
    db.close();
  }
}

export async function saveBook(book: LibraryBook): Promise<void> {
  const db = await openDb();
  try {
    const tx = db.transaction([STORE_BOOKS, STORE_CONTENTS], "readwrite");
    tx.objectStore(STORE_BOOKS).put(book.meta);
    tx.objectStore(STORE_CONTENTS).put({ id: book.meta.id, chapters: book.chapters });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Could not save the book."));
      tx.onabort = () => reject(tx.error ?? new Error("Could not save the book."));
    });
  } finally {
    db.close();
  }
  notify();
}

export async function removeBook(id: string): Promise<void> {
  const db = await openDb();
  try {
    const tx = db.transaction([STORE_BOOKS, STORE_CONTENTS], "readwrite");
    tx.objectStore(STORE_BOOKS).delete(id);
    tx.objectStore(STORE_CONTENTS).delete(id);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Could not remove the book."));
    });
  } finally {
    db.close();
  }
  if (getActiveBookId() === id) setActiveBookId(null);
  notify();
}

export function getActiveBookId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function setActiveBookId(id: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {
    /* storage is optional */
  }
  notify();
}

/** The book the reader shows: the chosen book, or the most recent one. */
export async function getActiveBook(): Promise<LibraryBook | null> {
  const books = await listBooks();
  if (books.length === 0) return null;
  const activeId = getActiveBookId();
  const meta = books.find((b) => b.id === activeId) ?? books[0];
  return getBook(meta.id);
}

async function makeBook(parsed: ParsedBook, source: BookMeta["source"], format: BookMeta["format"]): Promise<LibraryBook> {
  const chapters = toChapters(parsed.chapters);
  if (chapters.length === 0) throw new Error("No readable text was found in this file.");
  const meta: BookMeta = {
    id: `book-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title: parsed.title.trim() || "Untitled book",
    author: parsed.author.trim() || "Unknown author",
    description: parsed.description.trim(),
    chapterCount: chapters.length,
    wordCount: chapters.reduce((sum, c) => sum + c.wordCount, 0),
    source,
    format,
    addedAt: Date.now(),
  };
  const book: LibraryBook = { meta, chapters };
  await saveBook(book);
  return book;
}

/** Save the small original sample story and return its book. */
export async function loadSampleBook(): Promise<LibraryBook> {
  const existing = (await listBooks()).find((b) => b.id === "sample");
  if (existing) {
    const book = await getBook("sample");
    if (book) return book;
  }
  const parsed: ParsedBook = {
    title: SAMPLE_BOOK.title,
    author: SAMPLE_BOOK.author,
    description: SAMPLE_BOOK.description,
    chapters: SAMPLE_BOOK.chapters,
  };
  const chapters = toChapters(parsed.chapters);
  const meta: BookMeta = {
    id: "sample",
    title: parsed.title,
    author: parsed.author,
    description: parsed.description,
    chapterCount: chapters.length,
    wordCount: chapters.reduce((sum, c) => sum + c.wordCount, 0),
    source: "sample",
    format: "sample",
    addedAt: Date.now(),
  };
  const book: LibraryBook = { meta, chapters };
  await saveBook(book);
  return book;
}

/** Read a file the user picked (EPUB or TXT), parse it, and add it to the library. */
export async function importBookFile(file: File): Promise<LibraryBook> {
  const name = file.name || "book";
  const lower = name.toLowerCase();
  if (lower.endsWith(".epub")) {
    const parsed = await parseEpub(await file.arrayBuffer(), name);
    return makeBook(parsed, "imported", "epub");
  }
  if (lower.endsWith(".txt") || lower.endsWith(".text") || file.type === "text/plain") {
    const parsed = parseTxt(await file.text(), name);
    return makeBook(parsed, "imported", "txt");
  }
  throw new Error("Unsupported file type. Import an EPUB or a TXT file.");
}
