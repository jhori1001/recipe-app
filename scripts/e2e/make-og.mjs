// 既定の OGP 画像（1200×630）を生成する: node scripts/e2e/make-og.mjs
import { createRequire } from "node:module";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const css = "file://" + path.join(root, "node_modules/@fontsource/zen-maru-gothic/700.css");
const html = `<!doctype html><html><head><link rel="stylesheet" href="${css}"><style>
body{margin:0;width:1200px;height:630px;font-family:'Zen Maru Gothic';font-weight:700;background:linear-gradient(135deg,#fff2f6,#fffaf5 55%,#f1ebff);display:flex;align-items:center;justify-content:center;color:#4a3b45}
.c{text-align:center}.t{font-size:40px;color:#e8628f}.h{font-size:62px;line-height:1.45;margin:18px 0}.s{font-size:28px;color:#7a6873}
.dot{position:absolute;border-radius:50%}
</style></head><body>
<div class="dot" style="width:260px;height:260px;background:#ffe3ec;left:-60px;top:-60px"></div>
<div class="dot" style="width:220px;height:220px;background:#ece4ff;right:-40px;bottom:-50px"></div>
<div class="c" style="position:relative"><div class="t">♡ 恋のタイプ分析室 ♡</div>
<div class="h">自分を知る。好きな人を知る。<br>2人の恋愛を、もっと知ろう。</div>
<div class="s">MBTI × ラブタイプ 全256タイプの恋愛分析・相性チェック（無料）</div></div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = path.join(os.tmpdir(), `og-${Date.now()}.html`);
fs.writeFileSync(tmp, html);
await p.goto("file://" + tmp);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
fs.rmSync(tmp);
await p.screenshot({ path: path.join(root, "public/og/default.png") });
await b.close();
console.log("public/og/default.png");
