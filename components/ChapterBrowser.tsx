"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLibrary } from "@/lib/use-library";
import { splitTitle } from "@/lib/chapter";
import { PROGRESS_EVENT, loadProgress } from "@/lib/progress";
import { CheckIcon, CloseIcon, SearchIcon } from "./Icons";

export default function ChapterBrowser() {
  const { loading, book } = useLibrary();
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<Set<number>>(new Set());
  const [current, setCurrent] = useState<number | null>(null);

  const bookId = book?.meta.id ?? null;

  useEffect(() => {
    const sync = () => {
      const p = bookId ? loadProgress(bookId) : null;
      setRead(new Set(p?.read ?? []));
      setCurrent(p?.lastChapter ?? null);
    };
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [bookId]);

  const chapters = book?.chapters ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    const asNumber = Number(q);
    return chapters.filter((c) => {
      if (Number.isInteger(asNumber) && c.number === asNumber) return true;
      return c.title.toLowerCase().includes(q);
    });
  }, [chapters, query]);

  if (loading) {
    return (
      <div className="skeleton" aria-label="Loading chapters">
        <div className="sk sk-title" />
        <div className="sk sk-sub" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="empty-state">
        <strong>No book is open</strong>
        Import an EPUB or TXT file, or open the sample story, to see its chapters here.
        <div className="hero-actions" style={{ justifyContent: "center", marginTop: "1.2rem" }}>
          <Link href="/" className="btn btn-primary">
            Go to your library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="search-box">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by chapter number or title…"
          aria-label="Search chapters"
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
            <CloseIcon width={16} height={16} />
          </button>
        )}
      </div>

      <div className="list-count" aria-live="polite">
        {query.trim() ? `${filtered.length} of ${chapters.length} chapters` : `${chapters.length} chapters`}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <strong>No chapter found</strong>
          Try a chapter number, or a word from the chapter title.
        </div>
      ) : (
        <div className="browse-grid">
          {filtered.map((c) => {
            const { name } = splitTitle(c.title);
            const isRead = read.has(c.number);
            return (
              <Link
                key={c.number}
                href={`/read?chapter=${c.number}`}
                className={`chapter-link${isRead ? " read" : ""}${current === c.number ? " current" : ""}`}
              >
                <span className="num">{c.number}</span>
                <span className="name">{name || c.title}</span>
                <span className="read-dot" aria-label={isRead ? "Read" : undefined}>
                  {isRead && <CheckIcon />}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
