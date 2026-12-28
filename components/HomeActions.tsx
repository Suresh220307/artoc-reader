"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { chapters, getChapterMeta, getChapterIndex } from "@/lib/toc";
import {
  PROGRESS_EVENT,
  loadProgress,
  type Progress,
} from "@/lib/progress";
import { ArrowLeftIcon, BookIcon, ListIcon } from "./Icons";

export default function HomeActions() {
  const [progress, setProgress] = useState<Progress | null | undefined>(undefined);

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!progress) {
    return (
      <div className="hero-actions">
        <Link href="/read/1" className="btn btn-primary">
          <BookIcon />
          Start reading
        </Link>
        <Link href="/chapters" className="btn btn-secondary">
          <ListIcon />
          Browse chapters
        </Link>
      </div>
    );
  }

  const meta = getChapterMeta(progress.lastChapter);
  const index = getChapterIndex(progress.lastChapter);
  const total = chapters.length;
  const overall =
    index >= 0 ? Math.min(100, Math.round(((index + progress.percent) / total) * 1000) / 10) : 0;
  const readCount = Math.min(total, progress.read.length);

  return (
    <>
      <div className="hero-actions">
        <Link href={`/read/${progress.lastChapter}`} className="btn btn-primary">
          <ArrowLeftIcon style={{ transform: "rotate(180deg)" }} />
          Continue reading
        </Link>
        <Link href="/chapters" className="btn btn-secondary">
          <ListIcon />
          All chapters
        </Link>
      </div>
      <div className="progress-note">
        <span className="progress-track" aria-hidden="true">
          <span style={{ width: `${overall}%` }} />
        </span>
        <span>
          {meta ? `Chapter ${progress.lastChapter}` : "Chapter"}
          {progress.percent >= 0.01 && ` · ${Math.round(progress.percent * 100)}% of chapter`}{" "}
          &middot; {readCount} of {total} chapters read
        </span>
      </div>
    </>
  );
}
