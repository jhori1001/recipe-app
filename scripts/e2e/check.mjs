/* eslint-disable @typescript-eslint/no-unused-expressions */
/**
 * 静的書き出し（out/）をブラウザで巡回して確認する。
 *   npm run build && node scripts/e2e/check.mjs [--shots]
 * - 各画面幅で横スクロール（はみ出し）・コンソールエラーを検出
 * - 主要な操作フロー（検索タブ→遷移、相性チェック、詳細チェック、シェア画像生成、タイプ保存/削除）
 * - out/ 内の内部リンク切れを検出
 * - --shots で reports/screenshots/ に画面キャプチャを保存
 */
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(root, "out");
const shots = process.argv.includes("--shots");
const shotDir = path.join(root, "reports/screenshots");
if (shots) fs.mkdirSync(shotDir, { recursive: true });

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(out, p);
  if (!f.startsWith(out)) return res.writeHead(403).end();
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f) && fs.existsSync(f + ".html")) f += ".html";
  if (!fs.existsSync(f)) {
    res.writeHead(404, { "content-type": MIME[".html"] });
    return res.end(fs.readFileSync(path.join(out, "404.html")));
  }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] ?? "application/octet-stream" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(4173, r));
const BASE = "http://localhost:4173";

const results = [];
const fail = (m) => results.push({ ok: false, m });
const pass = (m) => results.push({ ok: true, m });

// ---------- 内部リンク切れ ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith(".html") ? [path.join(dir, d.name)] : []));
}
const htmlFiles = walk(out);
const broken = new Set();
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, "utf8");
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const href = m[1];
    if (href.startsWith("/_next")) continue;
    const t = path.join(out, href);
    if (!(fs.existsSync(t) && (fs.statSync(t).isFile() || fs.existsSync(path.join(t, "index.html"))))) broken.add(`${href} (in ${path.relative(out, f)})`);
  }
}
// ---------- 有料note購入導線（管理データ content/notes/notes.json と静的出力の一致） ----------
const noteReg = JSON.parse(fs.readFileSync(path.join(root, "content/notes/notes.json"), "utf8"));
const NOTE_URL_RE = /^https:\/\/note\.com\/[A-Za-z0-9_\-]+\/n\/[A-Za-z0-9]+\/?(\?.*)?$/;
const notePurchasable = new Set(noteReg.items.filter((e) => e.status === "published" && e.urlVerified === true && NOTE_URL_RE.test(e.url ?? "") && e.title?.trim()).map((e) => e.id));
{
  const mismatch = [];
  for (const e of noteReg.items) {
    const f = path.join(out, "types", e.id.toLowerCase().replace("_", "-"), "partner", "index.html");
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, "utf8");
    const shown = html.includes(`data-note-id="${e.id}"`);
    const preparing = html.includes('data-note-state="preparing"');
    if (notePurchasable.has(e.id) ? !shown || !html.includes(`href="${e.url.replace(/&/g, "&amp;")}"`) : shown || !preparing) mismatch.push(e.id);
  }
  mismatch.length
    ? fail(`note購入導線が管理データと一致しない ${mismatch.length}件: ${mismatch.slice(0, 5).join(", ")}`)
    : pass(`note購入導線が管理データと一致（購入ボタン ${notePurchasable.size}件 / 有料記事準備中 ${noteReg.items.length - notePurchasable.size}件）`);
}

broken.size ? fail(`内部リンク切れ ${broken.size}件: ${[...broken].slice(0, 5).join(", ")}`) : pass(`内部リンク切れなし（${htmlFiles.length} HTML）`);

// ---------- 画面幅ごとの表示確認 ----------
const browser = await chromium.launch();
// 外部の計測タグ（GA4）はネットワークに依存しないよう空のスクリプトで置き換える
async function stubAnalytics(ctx) {
  await ctx.route("**://www.googletagmanager.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await ctx.route("**://*.google-analytics.com/**", (r) => r.fulfill({ status: 204, body: "" }));
}
const PAGES = [
  ["top", "/"],
  ["types", "/types/"],
  ["search", "/search/"],
  ["type-self-sample", "/types/enfp-lcro/"],
  ["type-partner-sample", "/types/intj-fape/partner/"],
  ["type-note", "/types/infp-fcpe/"],
  ["type-pending", "/types/istj-lcro/"],
  ["type-pending-partner", "/types/istj-lcro/partner/"],
  ["compat-input", "/compatibility/"],
  ["compat-result", "/compatibility/result/?self=enfp-lcro&partner=intj-fape&sa=35241&pa=24_32&ps=guess"],
  ["compat-result-full", "/compatibility/result/?self=infp-fcpe&partner=enfp-lcro&sa=35241&pa=24432&ps=partner"],
  ["method", "/method/"],
  ["about", "/about/"],
  ["privacy", "/privacy/"],
  ["terms", "/terms/"],
  ["contact", "/contact/"],
  ["404", "/no-such-page/"],
  ["column-list", "/column/"],
  ...(fs.existsSync(path.join(out, "column/estp-love-signs/index.html"))
    ? [["column-article", "/column/estp-love-signs/"], ["column-article-line", "/column/infp-line-reply/"], ["column-category", "/column/category/signs/"]]
    : []),
];
const WIDTHS = [320, 375, 390, 430, 768, 1280];
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  await stubAnalytics(ctx);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => msg.type() === "error" && !/404|favicon/.test(msg.text()) && errors.push(msg.text()));
  for (const [name, url] of PAGES) {
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) fail(`[${w}px] ${name}: 横にはみ出し ${overflow}px`);
    // 小さいタップ領域（ボタン・リンク）
    if (w === 375) {
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("main button, main .btn-primary, main .btn-secondary")]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 32; })
          .map((e) => e.textContent?.trim().slice(0, 12)),
      );
      if (small.length) results.push({ ok: true, m: `[info] ${name}: 高さ32px未満のボタン ${small.join(" / ")}` });
    }
    if (shots && [320, 390, 1280].includes(w)) await page.screenshot({ path: path.join(shotDir, `${w}-${name}.png`), fullPage: true });
  }
  errors.length ? fail(`[${w}px] コンソールエラー: ${[...new Set(errors)].slice(0, 3).join(" | ")}`) : pass(`[${w}px] ${PAGES.length}ページ表示・はみ出し確認`);
  await ctx.close();
}

// タブレット
{
  const ctx = await browser.newContext({ ...devices["iPad (gen 7)"] });
  await stubAnalytics(ctx);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  overflow > 1 ? fail(`タブレット: はみ出し ${overflow}px`) : pass("タブレット表示（iPad）");
  if (shots) await page.screenshot({ path: path.join(shotDir, `tablet-top.png`) });
  await ctx.close();
}

// ---------- 操作フロー ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, acceptDownloads: true });
  await stubAnalytics(ctx);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  // 自分を知りたい
  await page.getByLabel("自分のMBTI").selectOption("ENFP");
  await page.getByLabel("自分のラブタイプ").selectOption("LCRO");
  await page.getByLabel("自分のタイプをこのブラウザに保存する").check();
  await page.getByRole("button", { name: "私の恋愛タイプを見る（無料）" }).click();
  await page.waitForURL("**/types/enfp-lcro/");
  pass("自分を知りたい → /types/enfp-lcro/ に遷移");
  const saved = await page.evaluate(() => localStorage.getItem("ktl:my-type:v1"));
  saved?.includes("ENFP") ? pass("自分のタイプをローカルストレージに保存") : fail("タイプ保存に失敗");

  // 好きな人を知りたい
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /好きな人を知りたい/ }).click();
  await page.getByLabel("相手のMBTI").selectOption("INTJ");
  await page.getByLabel("相手のラブタイプ").selectOption("FAPE");
  await page.getByRole("button", { name: "好きな人の恋愛タイプを見る（無料）" }).click();
  await page.waitForURL("**/types/intj-fape/partner/");
  pass("好きな人を知りたい → /types/intj-fape/partner/ に遷移");
  if (notePurchasable.has("INTJ_FAPE")) {
    (await page.getByRole("link", { name: /noteで購入する/ }).count()) > 0 ? pass("note公開済みのタイプで購入ボタンを表示") : fail("公開済みnoteの購入ボタンがない");
  } else {
    (await page.getByRole("link", { name: /noteで購入する/ }).count()) === 0 && (await page.getByText("有料記事準備中").count()) > 0
      ? pass("note未公開のタイプでは購入ボタン非表示・「有料記事準備中」を表示")
      : fail("未公開noteのボタンが表示されている／準備中表示がない");
  }

  // 2人の相性（保存したタイプが自動入力される）
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /2人の相性を知りたい/ }).click();
  const selfVal = await page.getByLabel("自分のMBTI").inputValue();
  selfVal === "ENFP" ? pass("保存した自分のタイプが自動入力される") : fail(`保存タイプが復元されない: ${selfVal}`);
  await page.getByLabel("相手のMBTI").selectOption("ISTJ");
  await page.getByLabel("相手のラブタイプ").selectOption("FAPE");
  await page.getByRole("button", { name: "2人の相性をチェックする（無料）" }).click();
  await page.waitForURL("**/compatibility/result/**");
  const ring = await page.getByRole("img", { name: /8つの分類軸の一致度/ }).getAttribute("aria-label");
  / 30%$/.test(ring ?? "") ? pass(`相性結果: ENFP-LCRO × ISTJ-FAPE = ${ring}`) : fail(`相性スコアが想定外: ${ring}`);

  // シェア画像
  await page.getByRole("link", { name: /結果を画像で保存/ }).click();
  const shareImg = page.locator("#share img");
  await shareImg.waitFor({ timeout: 15000 });
  const dim = await shareImg.evaluate((img) => [img.naturalWidth, img.naturalHeight]);
  dim[0] === 1080 && dim[1] === 1920 ? pass("シェア画像 1080×1920 を自動生成") : fail(`シェア画像サイズ不正: ${dim}`);
  const save = page.getByRole("link", { name: /画像を保存する|ファイルとしてダウンロード/ }).first();
  (await save.getAttribute("download"))?.endsWith(".png") ? pass("画像の保存リンクあり（PNG）") : fail("画像の保存リンクがない");
  (await page.locator("#share").getByText("#MBTI").count()) && (await page.getByRole("button", { name: "投稿文をコピー" }).count())
    ? pass("ハッシュタグ付きの投稿文とコピーボタンを表示")
    : fail("投稿文が表示されない");
  if (shots) {
    const src = await shareImg.getAttribute("src");
    const buf = await page.evaluate(async (u) => Array.from(new Uint8Array(await (await fetch(u)).arrayBuffer())), src);
    fs.writeFileSync(path.join(shotDir, "share-image.png"), Buffer.from(buf));
  }

  // 詳細チェック（未回答あり → 総合非表示）
  await page.goto(BASE + "/compatibility/?self=enfp-lcro&partner=istj-fape", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "回答する" }).click();
  for (let i = 0; i < 5; i++) {
    await page.locator(`input[name^="sa-"]`).nth(i * 5 + 2).check({ force: true });
    if (i < 4) await page.locator(`input[name^="pa-"]`).nth(i * 5 + 4).check({ force: true });
  }
  await page.getByRole("button", { name: "2人の相性をチェックする（無料）" }).click();
  await page.waitForURL("**/compatibility/result/**");
  (await page.getByText(/現在 4 \/ 5 項目/).count()) ? pass("未回答項目があると総合一致度を表示しない") : fail("未回答時の表示が不正");
  (await page.locator(".recharts-surface").count()) >= 2 ? pass("レーダーチャート・項目別グラフを表示") : fail("グラフが表示されない");

  // 保存タイプの削除
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "保存したタイプを削除" }).click();
  (await page.evaluate(() => localStorage.getItem("ktl:my-type:v1"))) === null ? pass("保存したタイプを削除できる") : fail("保存タイプが削除されない");

  // 自己分析ページ：好きな相手のタイプを選ぶ → 相手ページ・専用note枠
  await page.goto(BASE + "/types/enfp-lcro/", { waitUntil: "networkidle" });
  await page.locator("#pnp-mbti").selectOption("INTJ");
  await page.locator("#pnp-love").selectOption("FAPE");
  (await page.getByRole("link", { name: "好きな人（INTJ×最後の恋人）の恋愛傾向を見る" }).count()) === 1 ? pass("自己分析ページで好きな相手のタイプを選んで誘導") : fail("相手タイプ選択の導線がない");

  // 記事の表示状態（ビルド設定によって「公開」または「準備中」）
  await page.goto(BASE + "/types/istj-lcro/", { waitUntil: "networkidle" });
  const pending = await page.getByText("この組み合わせの分析記事は準備中です").count();
  const robots = await page.locator('meta[name="robots"]').getAttribute("content");
  pending ? (robots?.includes("noindex") ? pass(`未公開記事は準備中表示・noindex（${robots}）`) : fail("準備中ページが index 可能")) : pass("記事を表示（プレビュー有効のビルド）");

  // ---------- 恋愛コラム ----------
  (await page.locator('header a[href="/column/"]').count()) === 1 ? pass("ヘッダーに「恋愛コラム」") : fail("ヘッダーにコラムのリンクがない");
  (await page.locator('footer a[href="/column/"]').count()) === 1 ? pass("フッターにコラム一覧へのリンク") : fail("フッターにコラムのリンクがない");
  const colIndex = JSON.parse(fs.readFileSync(path.join(out, "column/index.json"), "utf8")).items;
  const sitemap = fs.readFileSync(path.join(out, "sitemap.xml"), "utf8");
  const leaked = colIndex.filter((c) => c.status !== "published" && sitemap.includes(`/column/${c.slug}/`));
  const missing = colIndex.filter((c) => c.status === "published" && !sitemap.includes(`/column/${c.slug}/`));
  if (missing.length) fail(`公開済みコラムがサイトマップにない: ${missing.map((c) => c.slug)}`);
  leaked.length ? fail(`未公開コラムがサイトマップに含まれる: ${leaked.map((c) => c.slug)}`) : pass("サイトマップには公開済みコラムのみ");
  if (colIndex.length === 0) {
    await page.goto(BASE + "/column/", { waitUntil: "networkidle" });
    const r = await page.locator('meta[name="robots"]').getAttribute("content");
    (await page.getByText("恋愛コラムは現在準備中です").count()) && r?.includes("noindex") ? pass("公開記事0件：コラム一覧は準備中表示・noindex") : fail("記事0件時のコラム一覧が不正");
    (await page.goto(BASE + "/").then(() => page.locator("#home-column").count())) === 0 ? pass("公開記事0件：トップにコラム欄を出さない") : fail("記事0件なのにトップにコラム欄");
  } else {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const cards = await page.locator("#home-column ~ * [data-column-card], [aria-labelledby=home-column] [data-column-card]").count();
    cards > 0 && cards <= 6 ? pass(`トップのコラム欄に最新${cards}件`) : fail(`トップのコラム欄の件数が不正: ${cards}`);
  }
  // 公開済みの記事ページ（本番ビルド）：H1・構造化データ・index 可否が設定どおりか
  for (const c of colIndex.filter((x) => x.status === "published").slice(0, 3)) {
    await page.goto(BASE + `/column/${c.slug}/`, { waitUntil: "networkidle" });
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
    const allow = !fs.readFileSync(path.join(out, "robots.txt"), "utf8").includes("Disallow: /\n");
    (await page.locator("h1").count()) === 1 && ld.some((t) => t.includes('"Article"')) && (allow ? !robotsMeta?.includes("noindex") : robotsMeta?.includes("noindex"))
      ? pass(`公開済みコラム ${c.slug}（H1・構造化データ・${robotsMeta}）`)
      : fail(`公開済みコラム ${c.slug} が不正（robots: ${robotsMeta}）`);
  }
  // 以下はプレビュー用の記事がそろっているビルドだけで確認する
  if (colIndex.length && ["estp-love-signs", "enfp-cooling-moments", "infp-line-reply"].every((s) => colIndex.some((c) => c.slug === s))) {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const cards = await page.locator("#home-column ~ * [data-column-card], [aria-labelledby=home-column] [data-column-card]").count();
    await page.locator("[aria-labelledby=home-column] [role=tab]", { hasText: "LINE・連絡" }).click();
    const afterTab = await page.locator("[aria-labelledby=home-column] [data-column-card]").count();
    afterTab >= 1 && afterTab < cards ? pass("トップのカテゴリ切り替え") : fail(`カテゴリ切り替えが効かない: ${afterTab}`);

    await page.goto(BASE + "/column/?mbti=INFP", { waitUntil: "networkidle" });
    await page.waitForSelector("[aria-live=polite] [data-column-card]");
    const hits = await page.locator("[aria-live=polite] [data-column-card]").evaluateAll((els) => els.map((e) => e.getAttribute("data-column-card")));
    hits.length && hits.every((s) => s.startsWith("infp-")) ? pass(`コラム一覧のMBTI絞り込み（?mbti=INFP → ${hits.length}件）`) : fail(`MBTI絞り込みが不正: ${hits}`);
    const canon = await page.locator('link[rel="canonical"]').getAttribute("href");
    canon?.endsWith("/column/") ? pass("絞り込み表示でも canonical は /column/") : fail(`canonical 不正: ${canon}`);
    await page.getByRole("searchbox").fill("冷める");
    await page.getByRole("button", { name: "INFP" }).click();
    await page.waitForTimeout(200);
    (await page.locator("[aria-live=polite] [data-column-card='enfp-cooling-moments']").count()) === 1 ? pass("キーワード検索") : fail("キーワード検索の結果が不正");

    await page.goto(BASE + "/column/estp-love-signs/", { waitUntil: "networkidle" });
    (await page.locator("h1").count()) === 1 ? pass("記事ページのH1は1つ") : fail("H1が1つではない");
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    ld.some((t) => t.includes('"Article"')) && ld.some((t) => t.includes('"BreadcrumbList"')) ? pass("Article / BreadcrumbList の構造化データ") : fail("構造化データが不足");
    (await page.locator("nav[aria-label=目次] a").count()) >= 3 ? pass("目次を自動生成") : fail("目次がない");
    (await page.locator(".chat-line").count()) && (await page.locator(".table-wrap").count()) && (await page.locator(".box-point").count()) ? pass("LINE例・比較表・ポイントボックスを表示") : fail("装飾ブロックが表示されない");
    const typeCta = page.locator('[data-cta=type]').first();
    (await typeCta.textContent())?.includes("ESTPの16種類の恋愛タイプを見る") && (await typeCta.getAttribute("href")) === "/types/#estp" ? pass("記事中盤CTA → ESTPの16タイプ") : fail("記事中盤CTAが不正");
    const compatCta = page.locator('[data-cta=compat]').first();
    (await compatCta.getAttribute("href")) === "/compatibility/?pm=ESTP" ? pass("記事下CTA → 相性チェック（相手ESTPを選択済み）") : fail("記事下CTAが不正");
    const status = await page.locator("[data-column]").count() && (await page.locator("[data-column-preview]").count());
    const r2 = await page.locator('meta[name="robots"]').getAttribute("content");
    !status || r2?.includes("noindex") ? pass(`確認待ちの記事は noindex（${r2}）`) : fail("未公開記事が index 可能");
    (await page.locator("img[loading=lazy][src$='.webp']").count()) > 0 ? pass("関連記事のサムネイルは WebP・遅延読み込み") : fail("サムネイルの遅延読み込みがない");
    await compatCta.click();
    await page.waitForURL(/compatibility/);
    await page.waitForTimeout(300);
    (await page.locator("#cf-partner-mbti").inputValue()) === "ESTP" ? pass("相性チェックで相手のMBTIを自動選択") : fail("相手MBTIが選択されていない");

    await page.goto(BASE + "/types/estp-lcro/", { waitUntil: "networkidle" });
    (await page.locator("[data-related-columns] [data-column-card='estp-love-signs']").count()) === 1 ? pass("タイプページから関連コラムへのリンク") : fail("タイプページに関連コラムがない");
  }

  await ctx.close();
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.m}`);
console.log(`\n${results.length - failed.length} passed / ${failed.length} failed`);
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(path.join(root, "reports/e2e-result.txt"), results.map((r) => `${r.ok ? "PASS" : "FAIL"} ${r.m}`).join("\n") + `\n\n${results.length - failed.length} passed / ${failed.length} failed\n`);
process.exit(failed.length ? 1 : 0);
