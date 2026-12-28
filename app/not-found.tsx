import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="container" style={{ flex: 1 }}>
        <div className="reader-state" style={{ minHeight: "55vh" }}>
          <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>
            Lost page
          </p>
          <h1>Chapter not found</h1>
          <p>This chapter does not exist in the table of contents.</p>
          <Link href="/chapters" className="btn btn-primary">
            Browse chapters
          </Link>
          <Link href="/" className="btn btn-secondary">
            Back to book
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
