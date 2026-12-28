import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="ARTOC Reader — home">
          <span className="brand-mark serif" aria-hidden="true">
            回
          </span>
          <span className="brand-name">ARTOC Reader</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href="/chapters" className="nav-link">
            Chapters
          </Link>
          <Link href="/read" className="nav-cta">
            Start reading
          </Link>
        </nav>
      </div>
    </header>
  );
}
