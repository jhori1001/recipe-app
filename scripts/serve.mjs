// out/ を http://localhost:3000 で配信する簡易サーバー（npm start）。本番ホスティングの代わりではありません。
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../out");
const port = Number(process.env.PORT || 3000);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };
if (!fs.existsSync(out)) {
  console.error("out/ がありません。先に npm run build を実行してください。");
  process.exit(1);
}
http
  .createServer((req, res) => {
    let f = path.join(out, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(out)) return res.writeHead(403).end();
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) {
      res.writeHead(404, { "content-type": MIME[".html"] });
      return res.end(fs.readFileSync(path.join(out, "404.html")));
    }
    res.writeHead(200, { "content-type": MIME[path.extname(f)] ?? "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  })
  .listen(port, () => console.log(`http://localhost:${port}`));
