// A tiny static server for trying the site locally and for the tests.
//   npm run serve                 -> http://localhost:8123 (real PeerJS, needs internet)
//   npm run serve -- --fake-peer  -> pages link over BroadcastChannel instead: open the TV
//                                    and some "phones" as tabs in one browser, no internet.
//   PORT=9000 npm run serve
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT) || 8123;
const FAKE = process.argv.includes("--fake-peer");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (FAKE && path.endsWith("/peerjs.min.js")) path = "/tests/support/fake-peer.js";
    let file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    let s = await stat(file).catch(() => null);
    if (s && s.isDirectory()) {
      if (!path.endsWith("/")) { res.writeHead(301, { Location: path + "/" }).end(); return; }
      file = join(file, "index.html"); s = await stat(file).catch(() => null);
    }
    if (!s) {
      // behave like GitHub Pages: its 404 page, with a 404 status
      const nf = await readFile(join(ROOT, "404.html")).catch(() => null);
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(nf || "Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(file));
  } catch (e) { res.writeHead(500).end(String(e)); }
}).listen(PORT, () => console.log(`Serving ${ROOT} on http://localhost:${PORT}${FAKE ? " (fake PeerJS)" : ""}`));
