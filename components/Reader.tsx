"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { splitTitle, type Chapter, type ChapterMeta } from "@/lib/chapter";
import {
  DEFAULT_SETTINGS,
  PROGRESS_EVENT,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
  type ReaderSettings,
} from "@/lib/progress";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  CloseIcon,
  ListIcon,
  SearchIcon,
} from "./Icons";

type Props = {
  bookId: string;
  bookTitle: string;
  chapters: ChapterMeta[];
  chapter: Chapter;
  prev: ChapterMeta | null;
  next: ChapterMeta | null;
  index: number;
  total: number;
};

const THEMES: { value: ReaderSettings["theme"]; label: string }[] = [
  { value: "paper", label: "Paper" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const LINE_HEIGHTS: { value: number; label: string }[] = [
  { value: 1.6, label: "Compact" },
  { value: 1.85, label: "Normal" },
  { value: 2.15, label: "Relaxed" },
];

const MIN_FONT = 15;
const MAX_FONT = 28;

export default function Reader({ bookId, bookTitle, chapters, chapter, prev, next, index, total }: Props) {
  const router = useRouter();
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS);
  const [barPct, setBarPct] = useState(0);
  const [readSet, setReadSet] = useState<Set<number>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const currentItemRef = useRef<HTMLAnchorElement | null>(null);
  const trackRef = useRef({
    percent: 0,
    read: new Set<number>(),
    timer: 0 as number | undefined,
    ready: false,
  });

  const persist = useCallback(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
    trackRef.current.percent = pct;
    saveProgress(bookId, {
      lastChapter: chapter.number,
      percent: pct,
      read: Array.from(trackRef.current.read),
      at: Date.now(),
    });
  }, [bookId, chapter.number]);

  /* -- load saved settings and restore reading position -- */
  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    document.documentElement.setAttribute("data-theme", s.theme);

    const saved = loadProgress(bookId);
    let restoreTo: number | null = null;
    if (saved) {
      trackRef.current.read = new Set(saved.read);
      setReadSet(new Set(saved.read));
      if (saved.lastChapter === chapter.number && saved.percent > 0.015) {
        restoreTo = Math.min(saved.percent, 0.995);
        setBarPct(restoreTo * 100);
      }
    }

    let cancelled = false;
    let raf2 = 0;
    const apply = () => {
      if (cancelled) return;
      if (restoreTo !== null) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0) window.scrollTo(0, restoreTo * max);
      }
      trackRef.current.ready = true;
      persist();
    };
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        // Wait for the web fonts so the page height does not change after restoring.
        if (document.fonts && document.fonts.status !== "loaded") {
          document.fonts.ready.then(apply).catch(apply);
        } else {
          apply();
        }
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [bookId, chapter.number, persist]);

  /* -- persist every change, and when leaving the chapter -- */
  useEffect(() => {
    const onHide = () => {
      if (trackRef.current.ready) persist();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") onHide();
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
      if (trackRef.current.timer) window.clearTimeout(trackRef.current.timer);
      if (trackRef.current.ready) persist();
    };
  }, [persist]);

  /* -- track scroll position, progress bar, read mark -- */
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (!trackRef.current.ready) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      setBarPct(Math.round(pct * 1000) / 10);

      if (pct >= 0.9 && !trackRef.current.read.has(chapter.number)) {
        trackRef.current.read.add(chapter.number);
        setReadSet(new Set(trackRef.current.read));
      }

      if (trackRef.current.timer) window.clearTimeout(trackRef.current.timer);
      trackRef.current.timer = window.setTimeout(persist, 300);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [chapter.number, persist]);

  /* -- keyboard shortcuts -- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSettingsOpen(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) {
        return;
      }
      if (drawerOpen || settingsOpen) return;
      if (e.key === "ArrowLeft" && prev) {
        e.preventDefault();
        persist();
        router.push(`/read?chapter=${prev.number}`);
      } else if (e.key === "ArrowRight" && next) {
        e.preventDefault();
        persist();
        router.push(`/read?chapter=${next.number}`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, settingsOpen, prev, next, persist, router]);

  /* -- lock page scroll while the chapter drawer is open -- */
  useEffect(() => {
    if (!drawerOpen) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      currentItemRef.current?.scrollIntoView({ block: "center" });
    }, 40);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = old;
    };
  }, [drawerOpen]);

  /* -- react to progress changes from other tabs / the home link -- */
  useEffect(() => {
    const sync = () => {
      const p = loadProgress(bookId);
      if (p) {
        trackRef.current.read = new Set(p.read);
        setReadSet(new Set(p.read));
      }
    };
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, [bookId]);

  const updateSettings = (patch: Partial<ReaderSettings>) => {
    setSettings((prevSettings) => {
      const nextSettings = { ...prevSettings, ...patch };
      saveSettings(nextSettings);
      document.documentElement.setAttribute("data-theme", nextSettings.theme);
      return nextSettings;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    const asNumber = Number(q);
    return chapters.filter((c) => {
      if (Number.isInteger(asNumber) && c.number === asNumber) return true;
      return c.title.toLowerCase().includes(q);
    });
  }, [query]);

  const { label, name } = splitTitle(chapter.title);
  const eyebrow = name ? label : "Chapter";
  const heading = name || chapter.title;
  const minutes = Math.max(1, Math.round(chapter.wordCount / 230));
  const fontLevel = Math.round(
    ((settings.fontSize - MIN_FONT) / (MAX_FONT - MIN_FONT)) * 10,
  );

  const style = {
    "--reader-size": `${settings.fontSize}px`,
    "--reader-leading": settings.lineHeight,
  } as CSSProperties;

  const handleNavClick = () => {
    if (trackRef.current.ready) persist();
  };

  const drawerUrl = (num: number) => `/read?chapter=${num}`;

  return (
    <div className="reader" data-font={settings.font} style={style}>
      <div className="read-progress" aria-hidden="true">
        <span style={{ width: `${barPct}%` }} />
      </div>

      <header className="reader-bar">
        <div className="reader-bar-side">
          <button
            className="icon-btn"
            onClick={() => {
              setSettingsOpen(false);
              setDrawerOpen(true);
            }}
            aria-label="Open chapter list"
          >
            <ListIcon />
            <span className="label">Chapters</span>
          </button>
          <Link href="/" className="icon-btn" aria-label="Book home">
            <BookIcon />
            <span className="label">Book</span>
          </Link>
        </div>

        <div className="reader-bar-center">
          <Link href="/" className="reader-bar-book">
            {bookTitle}
          </Link>
          <span className="reader-bar-now">
            {eyebrow} {eyebrow === "Chapter" ? chapter.number : ""} &middot; {index + 1} / {total}
          </span>
        </div>

        <div className="reader-bar-side right">
          <button
            className="icon-btn"
            onClick={() => {
              setDrawerOpen(false);
              setSettingsOpen((v) => !v);
            }}
            aria-label="Reading settings"
            aria-expanded={settingsOpen}
          >
            <span className="aa" aria-hidden="true">
              Aa
            </span>
            <span className="label">Display</span>
          </button>
        </div>
      </header>

      {settingsOpen && (
        <>
          <div
            className="pop-backdrop"
            onClick={() => setSettingsOpen(false)}
            aria-hidden="true"
          />
          <div className="settings-pop" role="dialog" aria-label="Reading settings">
            <div className="setting-group">
              <div className="setting-label">Theme</div>
              <div className="segmented" role="group" aria-label="Theme">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    aria-pressed={settings.theme === t.value}
                    onClick={() => updateSettings({ theme: t.value })}
                  >
                    <span className={`swatch ${t.value}`} aria-hidden="true" />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">Typeface</div>
              <div className="segmented" role="group" aria-label="Typeface">
                <button
                  aria-pressed={settings.font === "serif"}
                  onClick={() => updateSettings({ font: "serif" })}
                  style={{ fontFamily: "Spectral, Georgia, serif" }}
                >
                  Serif
                </button>
                <button
                  aria-pressed={settings.font === "sans"}
                  onClick={() => updateSettings({ font: "sans" })}
                >
                  Sans serif
                </button>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">
                Text size <span className="val">{settings.fontSize} px</span>
              </div>
              <div className="stepper">
                <button
                  className="step-btn"
                  disabled={settings.fontSize <= MIN_FONT}
                  onClick={() => updateSettings({ fontSize: settings.fontSize - 1 })}
                  aria-label="Smaller text"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
                <div className="step-track" aria-hidden="true">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <i key={i} className={i < fontLevel ? "on" : ""} />
                  ))}
                </div>
                <button
                  className="step-btn"
                  disabled={settings.fontSize >= MAX_FONT}
                  onClick={() => updateSettings({ fontSize: settings.fontSize + 1 })}
                  aria-label="Larger text"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">Line spacing</div>
              <div className="segmented" role="group" aria-label="Line spacing">
                {LINE_HEIGHTS.map((lh) => (
                  <button
                    key={lh.value}
                    aria-pressed={Math.abs(settings.lineHeight - lh.value) < 0.05}
                    onClick={() => updateSettings({ lineHeight: lh.value })}
                  >
                    {lh.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <main className="reader-main">
        <article className="chapter">
          <header className="chapter-head">
            <div className="chapter-emblem" aria-hidden="true">
              ✦
            </div>
            <div className="chapter-label">{eyebrow}</div>
            <h1 className="chapter-title">{heading}</h1>
            <div className="chapter-meta">
              <span>{chapter.wordCount.toLocaleString("en-US")} words</span>
              <span className="dot" aria-hidden="true" />
              <span>{minutes} min read</span>
              <span className="dot" aria-hidden="true" />
              <span>
                {index + 1} of {total}
              </span>
            </div>
          </header>

          <div className="chapter-body">
            {chapter.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <footer className="chapter-end">
            <div className="end-ornament" aria-hidden="true">
              <span>❖</span>
            </div>
            <nav className="chapter-nav" aria-label="Chapter navigation">
              {prev ? (
                <Link
                  href={`/read?chapter=${prev.number}`}
                  className="nav-card prev"
                  onClick={handleNavClick}
                >
                  <span className="nav-dir">
                    <ArrowLeftIcon />
                    Previous
                  </span>
                  <span className="nav-title">{prev.title}</span>
                </Link>
              ) : (
                <span className="nav-card prev disabled" aria-hidden="true" />
              )}
              {next ? (
                <Link
                  href={`/read?chapter=${next.number}`}
                  className="nav-card next"
                  onClick={handleNavClick}
                >
                  <span className="nav-dir">
                    Next
                    <ArrowRightIcon />
                  </span>
                  <span className="nav-title">{next.title}</span>
                </Link>
              ) : (
                <span className="nav-card next disabled" aria-hidden="true" />
              )}
            </nav>
            <div className="end-actions">
              <Link href="/chapters" onClick={handleNavClick}>
                <ListIcon />
                All chapters
              </Link>
            </div>
          </footer>
        </article>
      </main>

      <div
        className={`backdrop${drawerOpen ? " open" : ""}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`drawer${drawerOpen ? " open" : ""}`}
        aria-label="Chapters"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-head">
          <div>
            <h2>{bookTitle}</h2>
            <p>{total} chapters</p>
          </div>
          <button
            className="icon-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close chapter list"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="drawer-search">
          <div className="search-box">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chapters…"
              aria-label="Search chapters"
            />
            {query && (
              <button
                className="search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <CloseIcon width={16} height={16} />
              </button>
            )}
          </div>
        </div>
        <nav className="drawer-list" aria-label="Chapter list">
          {filtered.length === 0 ? (
            <div className="drawer-empty">No chapter matches “{query.trim()}”.</div>
          ) : (
            filtered.map((c) => {
              const current = c.number === chapter.number;
              const isRead = readSet.has(c.number) && !current;
              return (
                <Link
                  key={c.number}
                  href={drawerUrl(c.number)}
                  ref={current ? currentItemRef : undefined}
                  className={`drawer-item${current ? " current" : ""}`}
                  aria-current={current ? "page" : undefined}
                  onClick={() => {
                    handleNavClick();
                    setDrawerOpen(false);
                  }}
                >
                  <span className="num">{c.number}</span>
                  <span className="name">{splitTitle(c.title).name || c.title}</span>
                  {isRead && (
                    <span className="tick" aria-label="Read">
                      <CheckIcon />
                    </span>
                  )}
                </Link>
              );
            })
          )}
        </nav>
      </aside>
    </div>
  );
}
