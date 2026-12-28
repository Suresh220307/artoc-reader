"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BookCover from "./BookCover";
import { useLibrary } from "@/lib/use-library";
import { splitTitle } from "@/lib/chapter";
import { PROGRESS_EVENT, loadProgress, type Progress } from "@/lib/progress";
import { ArrowLeftIcon, ArrowRightIcon, BookIcon, ListIcon } from "./Icons";

const ACCEPT = ".epub,.txt,text/plain,application/epub+zip";

export default function LibraryView() {
  const { loading, books, book, error: loadError, chooseBook, importFile, useSample, remove } = useLibrary();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const bookId = book?.meta.id ?? null;

  useEffect(() => {
    const sync = () => setProgress(bookId ? loadProgress(bookId) : null);
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [bookId]);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setNotice(null);
    setBusy("import");
    try {
      const meta = await importFile(file);
      setNotice(`Added “${meta.title}” (${meta.chapterCount} chapters).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not import this file.");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSample = async () => {
    setError(null);
    setNotice(null);
    setBusy("sample");
    try {
      const meta = await useSample();
      setNotice(`Opened the sample story “${meta.title}”.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open the sample story.");
    } finally {
      setBusy(null);
    }
  };

  const onChoose = async (id: string) => {
    setError(null);
    setNotice(null);
    try {
      await chooseBook(id);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open this book.");
    }
  };

  const onRemove = async (id: string, title: string) => {
    if (!window.confirm(`Remove “${title}” from this browser?`)) return;
    setError(null);
    setNotice(null);
    try {
      await remove(id);
      setNotice(`Removed “${title}”.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this book.");
    }
  };

  const importButton = (
    <label className={`btn btn-primary${busy ? " is-busy" : ""}`}>
      <BookIcon />
      {busy === "import" ? "Importing…" : "Import EPUB or TXT"}
      <input
        ref={fileRef}
        className="sr-only"
        type="file"
        accept={ACCEPT}
        disabled={busy !== null}
        onChange={(e) => void onPick(e.target.files?.[0])}
      />
    </label>
  );

  const sampleButton = (
    <button className="btn btn-secondary" type="button" onClick={() => void onSample()} disabled={busy !== null}>
      <ListIcon />
      {busy === "sample" ? "Opening…" : "Open sample story"}
    </button>
  );

  const messages = (
    <>
      {error && (
        <p className="form-message form-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-message form-notice" role="status">
          {notice}
        </p>
      )}
    </>
  );

  if (loading) {
    return (
      <div className="hero">
        <div className="skeleton" aria-label="Loading library">
          <div className="sk sk-title" />
          <div className="sk sk-sub" />
          <div className="sk sk-line" />
          <div className="sk sk-line" />
        </div>
      </div>
    );
  }

  const meta = book?.meta ?? null;
  const overall = (() => {
    if (!book || !progress) return 0;
    const index = book.chapters.findIndex((c) => c.number === progress.lastChapter);
    if (index < 0) return 0;
    return Math.min(100, Math.round(((index + progress.percent) / book.chapters.length) * 1000) / 10);
  })();
  const readCount = progress ? Math.min(book?.chapters.length ?? 0, progress.read.length) : 0;
  const previewChapters = book ? book.chapters.slice(0, 10) : [];

  return (
    <>
      {meta && book ? (
        <section className="hero" aria-labelledby="book-title">
          <BookCover title={meta.title} author={meta.author} mark={meta.source === "sample" ? "灯" : "回"} />

          <div className="hero-copy">
            <span className="eyebrow">
              {meta.source === "sample" ? "Sample story" : `Your library · ${meta.format.toUpperCase()}`}
            </span>
            <h1 id="book-title">{meta.title}</h1>
            <div className="hero-alt">{meta.author}</div>

            <div className="hero-meta">
              <span>
                <strong>{meta.chapterCount}</strong> {meta.chapterCount === 1 ? "chapter" : "chapters"}
              </span>
              <span className="dot" aria-hidden="true" />
              <span>{meta.wordCount.toLocaleString("en-US")} words</span>
              <span className="dot" aria-hidden="true" />
              <span>Stored in this browser</span>
            </div>

            {meta.description ? (
              <p className="synopsis">{meta.description}</p>
            ) : (
              <p className="synopsis">
                This book was imported from your device. Its text stays in this browser and is never uploaded.
              </p>
            )}

            <div className="hero-actions">
              {progress ? (
                <Link href={`/read?chapter=${progress.lastChapter}`} className="btn btn-primary">
                  <ArrowLeftIcon style={{ transform: "rotate(180deg)" }} />
                  Continue reading
                </Link>
              ) : (
                <Link href="/read?chapter=1" className="btn btn-primary">
                  <BookIcon />
                  Start reading
                </Link>
              )}
              <Link href="/chapters" className="btn btn-secondary">
                <ListIcon />
                All {meta.chapterCount} chapters
              </Link>
            </div>

            {progress && (
              <div className="progress-note">
                <span className="progress-track" aria-hidden="true">
                  <span style={{ width: `${overall}%` }} />
                </span>
                <span>
                  Chapter {progress.lastChapter}
                  {progress.percent >= 0.01 && ` · ${Math.round(progress.percent * 100)}% of chapter`} &middot;{" "}
                  {readCount} of {meta.chapterCount} chapters read
                </span>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="hero" aria-labelledby="home-title">
          <BookCover title="ARTOC Reader" author="Your books, your device" />

          <div className="hero-copy">
            <span className="eyebrow">Open-source reader</span>
            <h1 id="home-title">ARTOC Reader</h1>
            <p className="synopsis">
              A calm, book-like reader for books you already own. Import an EPUB or a TXT file, or open the short
              sample story. Your books stay in this browser. Nothing is uploaded, and no book is bundled with the app.
            </p>
            <div className="hero-actions">
              {importButton}
              {sampleButton}
            </div>
            <p className="import-hint">
              Supported files: EPUB (.epub) and plain text (.txt). You need the right to read the file you import.
            </p>
            {messages}
          </div>
        </section>
      )}

      {meta && book && (
        <section className="section" aria-labelledby="start-heading">
          <div className="ornament">Begin reading</div>
          <div className="section-head">
            <h2 id="start-heading" className="serif">
              First chapters
            </h2>
            <Link href="/chapters">All {meta.chapterCount} chapters &rarr;</Link>
          </div>
          <div className="chapter-grid compact">
            {previewChapters.map((c) => {
              const { name } = splitTitle(c.title);
              return (
                <Link key={c.number} href={`/read?chapter=${c.number}`} className="chapter-link">
                  <span className="num">{c.number}</span>
                  <span className="name">{name || c.title}</span>
                </Link>
              );
            })}
          </div>
          <div className="hero-actions" style={{ marginTop: "1.4rem" }}>
            <Link href="/read?chapter=1" className="btn btn-primary">
              Read chapter 1
              <ArrowRightIcon />
            </Link>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="library-heading" id="library">
        <div className="ornament">Your library</div>
        <div className="section-head">
          <h2 id="library-heading" className="serif">
            Your books
          </h2>
          <div className="library-actions">
            {importButton}
            {sampleButton}
          </div>
        </div>

        {meta && <div className="library-messages">{messages}</div>}

        {books.length === 0 ? (
          <div className="empty-state">
            <strong>No book imported yet</strong>
            Use “Import EPUB or TXT” to add a book you own, or open the short sample story.
          </div>
        ) : (
          <ul className="library-list">
            {books.map((b) => {
              const current = b.id === meta?.id;
              return (
                <li key={b.id} className={`library-item${current ? " current" : ""}`}>
                  <div className="library-info">
                    <span className="library-title serif">{b.title}</span>
                    <span className="library-sub">
                      {b.author} &middot; {b.chapterCount} {b.chapterCount === 1 ? "chapter" : "chapters"}
                      {b.source === "sample" ? " · sample story" : ` · ${b.format.toUpperCase()}`}
                    </span>
                  </div>
                  <div className="library-item-actions">
                    {current ? (
                      <span className="library-current">Now open</span>
                    ) : (
                      <button className="btn btn-secondary btn-small" type="button" onClick={() => void onChoose(b.id)}>
                        Open
                      </button>
                    )}
                    <button
                      className="btn btn-secondary btn-small btn-danger"
                      type="button"
                      onClick={() => void onRemove(b.id, b.title)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="import-note">
          Books are saved only in this browser (IndexedDB). Removing a book deletes its text from this device. The
          project does not bundle or download any novel text.
        </p>
      </section>

      {loadError && (
        <p className="form-message form-error" role="alert">
          {loadError}
        </p>
      )}
    </>
  );
}
