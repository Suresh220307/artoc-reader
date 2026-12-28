import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HomeActions from "@/components/HomeActions";
import { chapters, novel, splitTitle } from "@/lib/toc";
import { ArrowRightIcon } from "@/components/Icons";

const previewChapters = chapters.slice(0, 10);

export default function HomePage() {
  return (
    <div className="page">
      <SiteHeader />

      <main className="container">
        <section className="hero" aria-labelledby="book-title">
          <div className="cover-wrap">
            <img
              className="cover"
              src="/cover.jpg"
              alt="Cover of A Regressor's Tale of Cultivation"
              width={300}
              height={450}
            />
            <span className="cover-spine" aria-hidden="true" />
          </div>

          <div className="hero-copy">
            <span className="eyebrow">Korean Web Novel &middot; Xianxia</span>
            <h1 id="book-title">{novel.title}</h1>
            <div className="hero-alt">{novel.altTitles.join("  ·  ")}</div>

            <div className="hero-meta">
              <span>
                by <strong>{novel.author}</strong>
              </span>
              <span className="dot" aria-hidden="true" />
              <span>
                <strong>{novel.totalChapters}</strong> chapters
              </span>
              <span className="dot" aria-hidden="true" />
              <span>{novel.status === "ONGOING" ? "Ongoing" : "Completed"}</span>
            </div>

            <p className="synopsis">{novel.description}</p>

            <div className="genres" aria-label="Genres">
              {novel.genres.map((g) => (
                <span className="genre" key={g}>
                  {g}
                </span>
              ))}
            </div>

            <HomeActions />
          </div>
        </section>

        <section className="section" aria-labelledby="start-heading">
          <div className="ornament">Begin the journey</div>
          <div className="section-head">
            <h2 id="start-heading" className="serif">
              First chapters
            </h2>
            <Link href="/chapters">All {novel.totalChapters} chapters &rarr;</Link>
          </div>
          <div className="chapter-grid compact">
            {previewChapters.map((c) => {
              const { name } = splitTitle(c.title);
              return (
                <Link key={c.number} href={`/read/${c.number}`} className="chapter-link">
                  <span className="num">{c.number}</span>
                  <span className="name">{name || c.title}</span>
                </Link>
              );
            })}
          </div>
          <div className="hero-actions" style={{ marginTop: "1.4rem" }}>
            <Link href="/read/1" className="btn btn-primary">
              Read chapter 1
              <ArrowRightIcon />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
