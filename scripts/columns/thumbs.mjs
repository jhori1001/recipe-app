/**
 * 恋愛コラムのサムネイルを生成する（オリジナル画像。外部素材・公式キャラクターは使わない）。
 *   node scripts/columns/thumbs.mjs            … サムネイルが無い記事だけ生成
 *   node scripts/columns/thumbs.mjs --force    … すべて作り直す
 *   node scripts/columns/thumbs.mjs estp-love-signs  … 指定記事のみ
 * 出力: public/images/columns/{slug}.webp（一覧・記事用 1200×630）と .png（OGP用）
 * サイトと同じフォント（Zen Maru Gothic）・配色で描画する。Playwright と sharp を使用。
 */
import { createRequire } from "node:module";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const matter = require("gray-matter");
const sharp = require("sharp");
const { chromium } = require("playwright");

const CATS = {
  signs: ["💓", "#ffe3ec", "#fff2f6"], line: ["💬", "#dcf5e7", "#effbf4"], crush: ["🌷", "#ffe3ec", "#f6f2ff"],
  compatibility: ["💞", "#ece4ff", "#fff2f6"], tendency: ["🔍", "#e8f3fd", "#f6f2ff"], approach: ["🎀", "#fff6dc", "#fff2f6"],
  jealousy: ["🔥", "#ffe3ec", "#fff6dc"], cooling: ["🧊", "#e8f3fd", "#effbf4"], breakup: ["🌙", "#ece4ff", "#e8f3fd"],
  ranking: ["👑", "#fff6dc", "#ece4ff"], psychology: ["🧠", "#f1ebff", "#e7f7ee"], lovetype: ["🐾", "#fff2f6", "#e7f7ee"],
};
const LABELS = {
  signs: "脈あり・脈なし", line: "LINE・連絡", crush: "片思い", compatibility: "恋愛相性", tendency: "恋愛傾向", approach: "アプローチ方法",
  jealousy: "嫉妬・束縛", cooling: "冷める瞬間", breakup: "復縁・別れ", ranking: "恋愛ランキング", psychology: "恋愛心理", lovetype: "ラブタイプ分析",
};
const GROUP = (m) => (m[1] === "N" ? (m[2] === "T" ? ["#b69cf0", "#5b3fa8"] : ["#8fd4ae", "#2f7a52"]) : m[3] === "J" ? ["#8fc3ef", "#2f6593"] : ["#f6cf6b", "#8a6510"]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--"));
const dir = path.join(root, "content/columns");
const outDir = path.join(root, "public/images/columns");
fs.mkdirSync(outDir, { recursive: true });

const targets = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
  .map((f) => matter(fs.readFileSync(path.join(dir, f), "utf8")).data)
  .filter((fm) => fm.slug && (!only.length || only.includes(fm.slug)))
  .filter((fm) => force || only.length || !fs.existsSync(path.join(outDir, `${fm.slug}.webp`)));

if (!targets.length) {
  console.log("生成が必要なサムネイルはありません（作り直す場合は --force）");
  process.exit(0);
}

const css = ["500", "700"].map((w) => `<link rel="stylesheet" href="file://${path.join(root, `node_modules/@fontsource/zen-maru-gothic/${w}.css`)}">`).join("");

function html(fm) {
  const [icon, c1, c2] = CATS[fm.category] ?? ["♡", "#fff2f6", "#f6f2ff"];
  const mbti = (fm.mbti ?? [])[0];
  const [gMain, gText] = mbti ? GROUP(mbti) : ["#f784a9", "#a83560"];
  // 「｜」の前を大見出し、後ろを小見出しにする
  const [main, sub] = (fm.shortTitle ?? fm.title).split("｜");
  const size = main.length > 18 ? 54 : main.length > 13 ? 60 : 68;
  const title = `${esc(main)}${sub ? `<span class="sub">${esc(sub)}</span>` : ""}`;
  const hearts = Array.from({ length: 9 }, (_, i) => {
    const x = (i * 137) % 1200, y = (i * 211) % 630, s = 18 + ((i * 7) % 22), o = 0.18 + ((i * 3) % 5) / 20;
    return `<span class="h" style="left:${x}px;top:${y}px;font-size:${s}px;opacity:${o}">♡</span>`;
  }).join("");
  return `<!doctype html><html lang="ja"><head>${css}<style>
  *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:'Zen Maru Gothic',sans-serif;color:#4a3b45;
  background:radial-gradient(circle at 12% 18%,${c1} 0 220px,transparent 221px),radial-gradient(circle at 92% 88%,${c2} 0 260px,transparent 261px),linear-gradient(135deg,#fffaf5,${c2} 60%,${c1});position:relative}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(247,132,169,.16) 2px,transparent 2px);background-size:28px 28px}
  .h{position:absolute;color:#f784a9}
  .card{position:absolute;left:70px;right:70px;top:70px;bottom:70px;background:rgba(255,255,255,.95);border-radius:48px;box-shadow:0 18px 50px -18px rgba(232,98,143,.35);border:3px solid #ffe3ec;padding:54px 64px;display:flex;flex-direction:column}
  .row{display:flex;align-items:center;gap:14px}
  .cat{font-weight:700;font-size:28px;color:#cc4775;background:#fff2f6;border-radius:999px;padding:8px 24px}
  .mbti{font-weight:700;font-size:30px;color:${gText};background:${gMain}33;border:3px solid ${gMain};border-radius:999px;padding:4px 22px;letter-spacing:.06em}
  .t{margin-top:34px;font-weight:700;font-size:${size}px;line-height:1.4;letter-spacing:.02em;text-wrap:balance;word-break:auto-phrase;padding-right:90px}
  .sub{display:block;margin-top:14px;font-size:34px;line-height:1.5;color:#7a6873;text-wrap:balance;word-break:auto-phrase}
  .foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:24px;color:#e8628f}
  .icon{font-size:96px;position:absolute;right:66px;top:40px;filter:saturate(.85)}
  </style></head><body><div class="dots"></div>${hearts}
  <div class="card"><div class="icon">${icon}</div>
  <div class="row"><span class="cat">${esc(LABELS[fm.category] ?? "")}</span>${mbti ? `<span class="mbti">${esc(mbti)}</span>` : ""}</div>
  <div class="t">${title}</div>
  <div class="foot"><span>♡ 恋のタイプ分析室｜恋愛コラム</span><span style="color:#a78bfa">MBTI × ラブタイプ</span></div>
  </div></body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const fm of targets) {
  const tmp = path.join(os.tmpdir(), `col-thumb-${fm.slug}-${Date.now()}.html`);
  fs.writeFileSync(tmp, html(fm));
  await page.goto("file://" + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const png = await page.screenshot({ type: "png" });
  fs.rmSync(tmp);
  await sharp(png).webp({ quality: 80 }).toFile(path.join(outDir, `${fm.slug}.webp`));
  await sharp(png).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(outDir, `${fm.slug}.png`));
  console.log(`public/images/columns/${fm.slug}.webp / .png`);
}
await browser.close();
