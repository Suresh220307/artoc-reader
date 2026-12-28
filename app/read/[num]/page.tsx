import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reader from "@/components/Reader";
import { fetchChapter } from "@/lib/chapter";
import { chapters, getChapterMeta, getNeighbors, novel } from "@/lib/toc";
import { ArrowLeftIcon } from "@/components/Icons";

// Every chapter is saved as its own static page at build time.
export const dynamicParams = false;

export function generateStaticParams() {
  return chapters.map((c) => ({ num: String(c.number) }));
}

type Params = { params: Promise<{ num: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { num } = await params;
  const n = Number(num);
  const meta = Number.isInteger(n) ? getChapterMeta(n) : undefined;
  return {
    title: meta ? meta.title : "Chapter not found",
    description: meta ? `Read ${meta.title} of ${novel.title}.` : undefined,
  };
}

export default async function ReadPage({ params }: Params) {
  const { num } = await params;
  const n = Number(num);
  if (!Number.isInteger(n) || !getChapterMeta(n)) notFound();

  const { index, prev, next } = getNeighbors(n);

  try {
    const chapter = await fetchChapter(n);
    return (
      <Reader
        key={n}
        chapter={chapter}
        prev={prev}
        next={next}
        index={index}
        total={chapters.length}
      />
    );
  } catch (err) {
    console.error(`Failed to load chapter ${n}:`, err);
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
              {novel.title}
            </Link>
          </div>
          <div className="reader-bar-side right" />
        </header>
        <div className="reader-state">
          <h1>Chapter could not load</h1>
          <p>
            This chapter file could not be read. Try again in a moment.
          </p>
          <a className="btn btn-primary" href={`/read/${n}`}>
            Try again
          </a>
          <Link className="btn btn-secondary" href="/chapters">
            All chapters
          </Link>
        </div>
      </div>
    );
  }
}
