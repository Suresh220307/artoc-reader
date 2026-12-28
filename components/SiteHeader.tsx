import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="A Regressor's Tale of Cultivation — home">
          <span className="brand-mark serif" aria-hidden="true">
            回
          </span>
          <span className="brand-name">A Regressor&rsquo;s Tale of Cultivation</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <Link href="/chapters" className="nav-link">
            Chapters
          </Link>
          <Link href="/read/1" className="nav-cta">
            Start reading
          </Link>
        </nav>
      </div>
    </header>
  );
}
