import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const mime = {
  ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon", ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".webp": "image/webp", ".xml": "application/xml",
  ".woff2": "font/woff2",
};

await stat(resolve(root, "index.html")).catch(() => {
  console.error("Run npm run build before serving the static export.");
  process.exit(1);
});

function sendFile(res, req, file, status = 200) {
  res.writeHead(status, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" });
  if (req.method === "HEAD") return res.end();
  createReadStream(file).on("error", () => res.destroy()).pipe(res);
}

async function openExport(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.writeHead(405, { Allow: "GET, HEAD" }).end();
  }
  const address = new URL(req.url, "http://localhost");
  const file = resolve(root, "." + decodeURIComponent(address.pathname));
  const fromRoot = relative(root, file);
  if (fromRoot === ".." || fromRoot.startsWith(`..${sep}`)) return res.writeHead(400).end();
  const entry = await stat(file).catch(() => null);
  if (entry?.isFile()) return sendFile(res, req, file);
  if (entry?.isDirectory()) {
    const indexFile = resolve(file, "index.html");
    if ((await stat(indexFile).catch(() => null))?.isFile()) {
      if (!address.pathname.endsWith("/")) {
        return res.writeHead(308, { Location: `${address.pathname}/${address.search}` }).end();
      }
      return sendFile(res, req, indexFile);
    }
  }
  return sendFile(res, req, resolve(root, "404.html"), 404);
}

const port = Number(process.env.PORT ?? 3000);
createServer((req, res) => {
  openExport(req, res).catch(() => {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  });
}).listen(port, "127.0.0.1", () => console.log(`OSINT Hub static export at http://127.0.0.1:${port}`));
