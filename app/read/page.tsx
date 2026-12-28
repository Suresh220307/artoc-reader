import type { Metadata } from "next";
import { Suspense } from "react";
import ReaderView from "@/components/ReaderView";

export const metadata: Metadata = {
  title: "Read",
};

function ReaderFallback() {
  return (
    <div className="reader">
      <header className="reader-bar" aria-hidden="true" />
      <main className="reader-main">
        <div className="skeleton" aria-label="Loading chapter">
          <div className="sk sk-title" />
          <div className="sk sk-sub" />
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="sk sk-line" />
          ))}
        </div>
      </main>
    </div>
  );
}

export default function ReadPage() {
  return (
    <Suspense fallback={<ReaderFallback />}>
      <ReaderView />
    </Suspense>
  );
}
