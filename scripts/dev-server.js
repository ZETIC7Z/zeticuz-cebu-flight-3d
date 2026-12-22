import path from "path";

const ROOT = path.resolve(import.meta.dir, "..");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".json": "application/json",
  ".svg": "image/svg+xml"
};

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === "/") relPath = "/index.html";
    const fullPath = path.join(ROOT, relPath);
    if (!fullPath.startsWith(ROOT)) {
      return new Response("Forbidden", { status: 403 });
    }

    const file = Bun.file(fullPath);
    if (!(await file.exists())) {
      return new Response("Not found", { status: 404 });
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME[ext] || "application/octet-stream";
    const size = file.size;
    const isCode = ext === ".html" || ext === ".js" || ext === ".css";
    const cacheHeader = isCode ? "no-store" : "public, max-age=86400";

    if (req.method === "HEAD") {
      return new Response(null, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(size),
          "Accept-Ranges": "bytes",
          "Cache-Control": cacheHeader
        }
      });
    }

    const range = req.headers.get("range");
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      if (m) {
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
        if (start >= size || start > end) {
          return new Response(null, {
            status: 416,
            headers: { "Content-Range": `bytes */${size}` }
          });
        }
        return new Response(file.slice(start, end + 1), {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${size}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": cacheHeader
          }
        });
      }
    }

    return new Response(file, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(size),
        "Accept-Ranges": "bytes",
        "Cache-Control": cacheHeader
      }
    });
  }
});

console.log("ZETICUZ 3D Scroll-Motion Portfolio Bun server (HTTP 206 Range enabled) running at http://localhost:3000");
