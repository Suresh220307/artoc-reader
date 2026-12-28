// Serves the static website in out/ on http://localhost:3000 (or PORT).
// No dependencies. Run with: npm start   (run `npm run build` first)
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve("out");
const PORT = Number(process.env.PORT) || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".webp": "image/webp",
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const target = path.resolve(ROOT, "." + clean);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  if (existsSync(target) && statSync(target).isDirectory()) {
    const index = path.join(target, "index.html");
    if (existsSync(index)) return index;
    return null;
  }
  if (existsSync(target) && statSync(target).isFile()) {
    if (clean.endsWith("/")) return null;
    return target;
  }
  // Allow /read/1 -> /read/1/index.html
  const index = path.join(target, "index.html");
  if (existsSync(index)) return index;
  return null;
}

createServer((req, res) => {
  let file = resolveFile(req.url || "/");
  let status = 200;

  if (!file) {
    // Redirect /read/1 to /read/1/ so relative paths stay correct.
    const clean = decodeURIComponent((req.url || "/").split("?")[0]);
    const dirIndex = path.join(path.resolve(ROOT, "." + clean), "index.html");
    if (dirIndex.startsWith(ROOT + path.sep) && existsSync(dirIndex)) {
      res.writeHead(308, { Location: clean + "/" });
      res.end();
      return;
    }
    file = path.join(ROOT, "404.html");
    status = 404;
    if (!existsSync(file)) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
  }

  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const headers = { "Content-Type": type };
  if (file.includes(`${path.sep}_next${path.sep}static${path.sep}`)) {
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
  }
  res.writeHead(status, headers);
  createReadStream(file).pipe(res);
}).listen(PORT, "0.0.0.0", () => {
  console.log(`Static site ready at http://localhost:${PORT} (from ${ROOT})`);
});
