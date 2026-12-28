"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { chapters, novel, splitTitle } from "@/lib/toc";
import { PROGRESS_EVENT, loadProgress } from "@/lib/progress";
import { CheckIcon, CloseIcon, SearchIcon } from "./Icons";

export default function ChapterBrowser() {
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<Set<number>>(new Set());
  const [current, setCurrent] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const p = loadProgress();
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
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    const asNumber = Number(q);
    return chapters.filter((c) => {
      if (Number.isInteger(asNumber) && c.number === asNumber) return true;
      return c.title.toLowerCase().includes(q);
    });
  }, [query]);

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
        {query.trim()
          ? `${filtered.length} of ${chapters.length} chapters`
          : `${novel.totalChapters} chapters`}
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
                href={`/read/${c.number}`}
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
