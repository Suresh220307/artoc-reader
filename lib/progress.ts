export type ReaderSettings = {
  theme: "paper" | "light" | "dark";
  font: "serif" | "sans";
  fontSize: number;
  lineHeight: number;
};

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: "paper",
  font: "serif",
  fontSize: 19,
  lineHeight: 1.85,
};

export type Progress = {
  lastChapter: number;
  percent: number;
  read: number[];
  at: number;
};

export const SETTINGS_KEY = "artoc:settings";
export const PROGRESS_EVENT = "artoc:progress-changed";

/** Reading progress is saved per book. */
export const progressKey = (bookId: string) => `artoc:progress:${bookId}`;

export function loadSettings(): ReaderSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      theme: ["paper", "light", "dark"].includes(raw.theme) ? raw.theme : DEFAULT_SETTINGS.theme,
      font: ["serif", "sans"].includes(raw.font) ? raw.font : DEFAULT_SETTINGS.font,
      fontSize:
        typeof raw.fontSize === "number" ? Math.min(28, Math.max(15, raw.fontSize)) : DEFAULT_SETTINGS.fontSize,
      lineHeight:
        typeof raw.lineHeight === "number" ? Math.min(2.3, Math.max(1.4, raw.lineHeight)) : DEFAULT_SETTINGS.lineHeight,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: ReaderSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* storage is optional */
  }
}

export function loadProgress(bookId: string): Progress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(localStorage.getItem(progressKey(bookId)) || "null");
    if (!raw || typeof raw.lastChapter !== "number") return null;
    return {
      lastChapter: raw.lastChapter,
      percent: typeof raw.percent === "number" ? raw.percent : 0,
      read: Array.isArray(raw.read) ? raw.read.filter((n: unknown) => typeof n === "number") : [],
      at: typeof raw.at === "number" ? raw.at : 0,
    };
  } catch {
    return null;
  }
}

export function saveProgress(bookId: string, p: Progress) {
  try {
    localStorage.setItem(progressKey(bookId), JSON.stringify(p));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    /* storage is optional */
  }
}

/** Remove saved progress for a book that was removed from the library. */
export function clearProgress(bookId: string) {
  try {
    localStorage.removeItem(progressKey(bookId));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    /* storage is optional */
  }
}
