# ARTOC Reader

ARTOC Reader is a standalone EPUB and TXT reader for the web. You bring your own books, and the app turns them into a calm, book-like reading page. It is a small open-source project built with Next.js, React and TypeScript.

The project does **not** include or download any novel text. There is no bundled book collection and no scraping code. You can import your own `.epub` or `.txt` file, or try the short original sample story that comes with the app.

## Features

- Import your own books from `.epub` or `.txt` files.
- A short original sample story ("The Lantern Keeper's Apprentice") so you can try the reader at once.
- Book-like reader page with previous and next chapter buttons and a chapter drawer with search.
- Table of contents page with chapter search.
- Saves reading progress, last chapter and chapters read, separately for each book.
- Reading settings: theme (paper, light, dark), typeface (serif or sans), text size and line spacing.
- Keyboard shortcuts in the reader: left and right arrow keys change the chapter, Escape closes the panels.
- Works on desktop, tablet and mobile screens. The layout adapts to narrow screens.
- Fully static site. No server, no accounts, no tracking, no network calls while you read.

## Your books stay on your device

Imported books are parsed in your browser and saved in this browser's local storage (IndexedDB). They are never uploaded. Reading progress and settings are saved in `localStorage`. Removing a book from the library deletes its text from this browser.

The EPUB and TXT readers do not fetch anything from the internet. They only read the file you pick.

## Technologies

- [Next.js 15](https://nextjs.org/) (App Router, static export)
- React 19
- TypeScript
- [JSZip](https://stuk.github.io/jszip/) to open EPUB files in the browser
- Plain CSS in `app/globals.css`
- A tiny Node static server (`scripts/serve.mjs`) with no dependencies

## Install and run

You need Node.js 18 or newer.

```bash
npm ci
npm run build
npm start
```

Then open http://localhost:3000 in your browser.

`npm run build` writes the static site to `out/`. `npm start` serves that folder with `scripts/serve.mjs`. You can also host the `out/` folder on any static web host. To use another port, set `PORT`, for example `PORT=8080 npm start`.

For development with hot reload:

```bash
npm run dev
```

## How to import a book

1. Open the home page.
2. Click **Import EPUB or TXT** and pick a file from your device, or click **Open sample story**.
3. The book opens in the library. Use **Start reading** or **All chapters** to begin.
4. To switch books or remove one, use the **Your books** list on the home page.

When the library is empty, the home page shows a short welcome and the same import and sample buttons. No chapters appear until you add a book.

Import rules:

- EPUB: chapters follow the book's spine (reading order). Paragraphs come from the text of each page.
- TXT: a new chapter starts at a line like `Chapter 12`, `Part Two`, `Prologue` or `Epilogue`. If the file has no such lines, the text is split into parts of about 2500 words.
- Only import files you have the right to read.
- Large files take a few seconds to parse. Parsing happens on your device.

## Copyright

No novel text is bundled with this project. Please do not add copyrighted books to the repository. Test files and private books belong outside git; `data/`, `*.epub` and `*.txt` are ignored for that reason.

## Project layout

```
app/                 Next.js pages (home, chapters, read, 404) and global CSS
components/          Reader, library view, chapter browser, cover, icons
lib/chapter.ts       Book and chapter types, word count, title helper
lib/library.ts       Local library storage (IndexedDB) and book import
lib/import/          TXT and EPUB parsers
lib/sample-book.ts   Original sample story
lib/progress.ts      Reading progress and reader settings
lib/use-library.ts   React hook that connects the UI to the library
public/fonts/        Local font files
scripts/serve.mjs    Small static server for the built site
```
