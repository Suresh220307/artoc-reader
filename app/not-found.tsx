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
          <h1>Page not found</h1>
          <p>This page does not exist. Your library is on the home page.</p>
          <Link href="/" className="btn btn-primary">
            Go to your library
          </Link>
          <Link href="/chapters" className="btn btn-secondary">
            Browse chapters
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
