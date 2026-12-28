import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChapterBrowser from "@/components/ChapterBrowser";
import { novel } from "@/lib/toc";

export const metadata: Metadata = {
  title: "Chapters",
};

export default function ChaptersPage() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="container">
        <div className="browse-head">
          <span className="eyebrow">Table of contents</span>
          <h1>{novel.title}</h1>
          <p className="browse-sub">
            {novel.totalChapters} chapters &middot; by {novel.author} &middot;{" "}
            <Link href="/" style={{ color: "var(--accent)" }}>
              Back to book
            </Link>
          </p>
        </div>
        <ChapterBrowser />
      </main>
      <SiteFooter />
    </div>
  );
}
