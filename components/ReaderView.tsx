"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Reader from "./Reader";
import { useLibrary } from "@/lib/use-library";
import { ArrowLeftIcon } from "./Icons";

function ReaderSkeleton() {
  return (
    <div className="reader">
      <header className="reader-bar" aria-hidden="true" />
      <main className="reader-main">
        <div className="skeleton" aria-label="Loading chapter">
          <div className="sk sk-title" />
          <div className="sk sk-sub" />
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="sk sk-line" />
          ))}
        </div>
      </main>
    </div>
  );
}

function ReaderState({
  title,
  text,
  showLibrary = true,
}: {
  title: string;
  text: string;
  showLibrary?: boolean;
}) {
  return (
    <div className="reader">
      <header className="reader-bar">
        <div className="reader-bar-side">
          <Link href="/" className="icon-btn">
            <ArrowLeftIcon />
            <span>Book</span>
          </Link>
        </div>
        <div className="reader-bar-center">
          <Link href="/" className="reader-bar-book">
            ARTOC Reader
          </Link>
        </div>
        <div className="reader-bar-side right" />
      </header>
      <div className="reader-state">
        <h1>{title}</h1>
        <p>{text}</p>
        {showLibrary && (
          <Link className="btn btn-primary" href="/">
            Go to your library
          </Link>
        )}
        <Link className="btn btn-secondary" href="/chapters">
          All chapters
        </Link>
      </div>
    </div>
  );
}

export default function ReaderView() {
  const params = useSearchParams();
  const { loading, book, error } = useLibrary();

  if (loading) return <ReaderSkeleton />;

  if (error) {
    return <ReaderState title="Library could not load" text={error} />;
  }

  if (!book || book.chapters.length === 0) {
    return (
      <ReaderState
        title="No book is open"
        text="Import an EPUB or TXT file, or open the sample story, then pick a chapter to read."
      />
    );
  }

  const raw = Number(params.get("chapter") ?? "1");
  const requested = Number.isInteger(raw) && raw >= 1 ? raw : 1;
  const index = book.chapters.findIndex((c) => c.number === requested);

  if (index < 0) {
    return (
      <ReaderState
        title="Chapter not found"
        text={`This book has ${book.chapters.length} chapters, so chapter ${requested} does not exist.`}
      />
    );
  }

  const chapter = book.chapters[index];
  const prev = index > 0 ? book.chapters[index - 1] : null;
  const next = index < book.chapters.length - 1 ? book.chapters[index + 1] : null;

  return (
    <Reader
      key={`${book.meta.id}:${chapter.number}`}
      bookId={book.meta.id}
      bookTitle={book.meta.title}
      chapters={book.chapters}
      chapter={chapter}
      prev={prev}
      next={next}
      index={index}
      total={book.chapters.length}
    />
  );
}
