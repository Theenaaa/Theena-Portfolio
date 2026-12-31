// Local static preview with byte range support for seeking in the cricket films.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat, realpath } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const base = await realpath(fileURLToPath(new URL("../site/", import.meta.url)));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff": "font/woff",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};
export function makeServer() {
  return createServer(async (req, res) => {
    const end = (code, headers = {}) => res.writeHead(code, headers).end();
    if (!["GET", "HEAD"].includes(req.method)) return end(405, { Allow: "GET, HEAD" });
    try {
      let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (path === "/") path = "/index.html";
      let file = await realpath(resolve(base, "." + path));
      if (!file.startsWith(base + sep)) return end(404);
      let info = await stat(file);
      if (info.isDirectory()) {
        file = await realpath(resolve(file, "index.html"));
        if (!file.startsWith(base + sep)) return end(404);
        info = await stat(file);
      }
      if (!info.isFile()) return end(404);
      const size = info.size;
      const headers = {
        "Content-Type": mime[extname(file).toLowerCase()] || "application/octet-stream",
        "Accept-Ranges": "bytes",
        "Cache-Control": "no-store",
      };
      let start = 0,
        last = size - 1;
      if (req.headers.range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        const invalid = () => end(416, { "Content-Range": "bytes */" + size });
        if (!match || !(match[1] || match[2])) return invalid();
        if (match[1]) {
          start = Number(match[1]);
          if (match[2]) last = Math.min(last, Number(match[2]));
        } else start = Math.max(0, size - Number(match[2]));
        if (start > last) return invalid();
        headers["Content-Range"] = "bytes " + start + "-" + last + "/" + size;
      }
      headers["Content-Length"] = last - start + 1;
      res.writeHead(req.headers.range ? 206 : 200, headers);
      if (req.method === "HEAD" || size === 0) return res.end();
      const source = createReadStream(file, { start, end: last });
      res.on("close", () => source.destroy());
      source.on("error", () => res.destroy());
      source.pipe(res);
    } catch {
      if (!res.headersSent) end(404);
      else res.destroy();
    }
  });
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = makeServer();
  const port = Number(process.env.PORT || 4173);
  server.on("error", (error) => {
    console.error(
      error.code === "EADDRINUSE"
        ? "That port is busy. Stop the other preview or set PORT to a free port."
        : error.message,
    );
    process.exitCode = 1;
  });
  server.listen(port, "127.0.0.1", () =>
    console.log(
      "The Pavilion is running at http://127.0.0.1:" + server.address().port + "/  (Ctrl+C to stop)",
    ),
  );
}
