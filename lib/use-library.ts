"use client";

import { useCallback, useEffect, useState } from "react";
import type { BookMeta } from "./chapter";
import {
  getActiveBook,
  getActiveBookId,
  importBookFile,
  LIBRARY_EVENT,
  listBooks,
  loadSampleBook,
  removeBook,
  setActiveBookId,
  type LibraryBook,
} from "./library";
import { clearProgress } from "./progress";

export type LibraryState = {
  loading: boolean;
  books: BookMeta[];
  book: LibraryBook | null;
  error: string | null;
};

export function useLibrary() {
  const [state, setState] = useState<LibraryState>({
    loading: true,
    books: [],
    book: null,
    error: null,
  });

  const refresh = useCallback(async () => {
    try {
      const [books, book] = await Promise.all([listBooks(), getActiveBook()]);
      setState({ loading: false, books, book, error: null });
    } catch (err) {
      setState({
        loading: false,
        books: [],
        book: null,
        error: err instanceof Error ? err.message : "Could not read the local library.",
      });
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const run = () => {
      if (alive) void refresh();
    };
    run();
    window.addEventListener(LIBRARY_EVENT, run);
    window.addEventListener("storage", run);
    return () => {
      alive = false;
      window.removeEventListener(LIBRARY_EVENT, run);
      window.removeEventListener("storage", run);
    };
  }, [refresh]);

  const chooseBook = useCallback(
    async (id: string) => {
      setActiveBookId(id);
      await refresh();
    },
    [refresh],
  );

  const importFile = useCallback(
    async (file: File) => {
      const book = await importBookFile(file);
      setActiveBookId(book.meta.id);
      await refresh();
      return book.meta;
    },
    [refresh],
  );

  const useSample = useCallback(async () => {
    const book = await loadSampleBook();
    setActiveBookId(book.meta.id);
    await refresh();
    return book.meta;
  }, [refresh]);

  const remove = useCallback(
    async (id: string) => {
      const wasActive = getActiveBookId() === id;
      await removeBook(id);
      clearProgress(id);
      // getActiveBook falls back to the newest book when the active id is cleared.
      if (wasActive) setActiveBookId(null);
      await refresh();
    },
    [refresh],
  );

  return { ...state, refresh, chooseBook, importFile, useSample, remove };
}
