import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "A Regressor's Tale of Cultivation — Reader",
    template: "%s — A Regressor's Tale of Cultivation",
  },
  description:
    "Read A Regressor's Tale of Cultivation in a clean, book-like reader. Chapter list, progress saving, themes and reading settings.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2e9d6",
};

const themeScript = `try{var s=JSON.parse(localStorage.getItem('artoc:settings')||'{}');var t=['paper','light','dark'].indexOf(s.theme)>=0?s.theme:'paper';document.documentElement.setAttribute('data-theme',t);}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="paper" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
