/**
 * 恋愛コラムの管理コマンド（npm run columns:* から呼ぶ）。
 *
 *   status                       記事数・状態・公開予定の一覧
 *   check [slug] [--write]       形式・品質チェック（--write で結果を frontmatter の quality に保存）
 *   approve <slug> [--at ISO]    確認済みの記事を「公開予約」にする（人が承認する操作。公開日時は空き枠を自動で割り当て）
 *   publish [--dry-run]          （任意）予定日時を過ぎた公開予約記事の状態を「公開済み」に書き換えて記録する。
 *                                実行しなくても、予定日時を過ぎた公開予約記事は次のビルドで自動的に公開される
 *   plan                         キーワード企画（テーマ×MBTI）の一覧と進み具合
 *   generate [--count N]         企画からAI用のプロンプトを content/columns/_prompts/ に書き出す
 *                                （ChatGPT 等に手で貼って使う。外部APIは呼ばない）
 *   import <file.md>             AIの出力（frontmatter つき Markdown）を下書きとして取り込む
 *   link [--write]               関連記事ID（relatedIds）が空の記事に候補を設定
 *   stats --ga ga.csv [--gsc gsc.csv]  実測データから人気記事・リライト候補を作る（推定値は使わない）
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { COLUMN_DIR, COLUMN_STATUS_LABEL, COLUMN_CATEGORIES } from "../config/columns";
import { MBTI_NICKNAMES } from "../config/mbti";
import { readColumnFiles, type RawColumn } from "../src/lib/columns/loader";
import { checkQuality } from "../src/lib/columns/quality";
import { DEFAULT_SETTINGS, nextSlot, selectDue, jstDay, mixOrder, assignSlots, type ColumnSettings } from "../src/lib/columns/publish";
import type { ColumnFrontmatter } from "../src/lib/columns/types";
import { ROOT, C, rel } from "./lib";

const DIR = path.join(ROOT, COLUMN_DIR);
const LOG_DIR = path.join(DIR, "_log");
const PLAN_FILE = path.join(DIR, "_plan", "keywords.json");
const PROMPT_DIR = path.join(DIR, "_prompts");
const args = process.argv.slice(3);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && ["at", "count", "ga", "gsc", "now"].includes(args[i - 1].slice(2))));

function settings(): ColumnSettings {
  const f = path.join(DIR, "_settings.json");
  return { ...DEFAULT_SETTINGS, ...(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}) };
}

const FIELD_ORDER: (keyof ColumnFrontmatter)[] = [
  "id", "slug", "title", "shortTitle", "mainKeyword", "relatedKeywords", "description", "category", "mbti", "loveTypes", "format", "theme",
  "points", "thumbnail", "thumbnailAlt", "sources", "relatedIds", "cta", "noteUrl", "createdAt", "publishAt", "publishedAt", "updatedAt", "status", "quality",
];

function writeColumn(file: string, fm: Partial<ColumnFrontmatter>, body: string) {
  const ordered: Record<string, unknown> = {};
  for (const k of FIELD_ORDER) if (fm[k] !== undefined) ordered[k] = fm[k];
  for (const [k, v] of Object.entries(fm)) if (!(k in ordered) && v !== undefined) ordered[k] = v;
  fs.writeFileSync(path.join(ROOT, file), matter.stringify(`${body.trim()}\n`, ordered));
}

/** 操作ログ（content/columns/_log/YYYY-MM.jsonl に追記。失敗も記録する） */
function log(entry: Record<string, unknown>) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  const at = new Date().toISOString();
  fs.appendFileSync(path.join(LOG_DIR, `${at.slice(0, 7)}.jsonl`), JSON.stringify({ at, ...entry }) + "\n");
}

/** 二重実行の防止（30分で自動解除） */
function withLock<T>(name: string, fn: () => Promise<T> | T): Promise<T> {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  const lock = path.join(LOG_DIR, `.${name}.lock`);
  if (fs.existsSync(lock)) {
    const age = Date.now() - fs.statSync(lock).mtimeMs;
    if (age < 30 * 60 * 1000) {
      console.log(C.yellow(`別の ${name} 処理が実行中のため終了します（${rel(lock)}）`));
      process.exit(0);
    }
  }
  fs.writeFileSync(lock, String(process.pid));
  return Promise.resolve()
    .then(fn)
    .finally(() => fs.rmSync(lock, { force: true }));
}

function qualityOf(target: RawColumn, all: RawColumn[]) {
  return checkQuality(target, all.filter((o) => o !== target && o.fm.status !== "draft"));
}

// ---------------------------------------------------------------- status
function status() {
  const all = readColumnFiles();
  const by = new Map<string, RawColumn[]>();
  for (const c of all) by.set(c.fm.status ?? "?", [...(by.get(c.fm.status ?? "?") ?? []), c]);
  console.log(C.bold(`恋愛コラム ${all.length}件`));
  for (const s of ["draft", "review", "scheduled", "published"] as const)
    console.log(`  ${COLUMN_STATUS_LABEL[s].padEnd(6, "　")} ${String(by.get(s)?.length ?? 0).padStart(4)}件`);
  const sched = (by.get("scheduled") ?? []).sort((a, b) => String(a.fm.publishAt).localeCompare(String(b.fm.publishAt)));
  if (sched.length) {
    console.log(C.bold("\n公開予定"));
    for (const c of sched) console.log(`  ${c.fm.publishAt}  ${c.fm.slug}`);
  }
  const s = settings();
  console.log(C.dim(`\n設定: 1日の公開上限 ${s.publishPerDay}件（承認時に公開日時を割り当て。予定日時を過ぎると次のビルドで公開）`));
}

// ---------------------------------------------------------------- check
function check() {
  const all = readColumnFiles();
  const only = positional[0];
  let errorCount = 0;
  for (const c of all.filter((c) => !only || c.fm.slug === only)) {
    const { issues, quality } = qualityOf(c, all);
    const mark = quality.passed ? C.green("OK ") : C.red("NG ");
    console.log(`${mark} ${c.fm.slug}  ${C.dim(`${quality.score}点 / ${COLUMN_STATUS_LABEL[c.fm.status as keyof typeof COLUMN_STATUS_LABEL] ?? c.fm.status}`)}`);
    for (const i of issues) console.log(`     ${i.level === "error" ? C.red("ERROR") : C.yellow("WARN ")} ${i.message}`);
    // 公開予約・公開済みでエラーがあるものだけ失敗扱い（下書きは作業中のため）
    if (!quality.passed && (c.fm.status === "scheduled" || c.fm.status === "published")) errorCount++;
    if (flag("write")) writeColumn(c.file, { ...c.fm, quality }, c.body);
  }
  if (flag("write")) console.log(C.dim("\n結果を各記事の quality に保存しました"));
  if (errorCount) {
    console.log(C.red(`\n公開予約・公開済みの記事に ${errorCount}件のエラーがあります`));
    process.exit(1);
  }
}

// ---------------------------------------------------------------- approve
function approve() {
  const slug = positional[0];
  if (!slug) throw new Error("使い方: npm run columns:approve -- <slug> [--at 2026-12-20T07:00:00+09:00]");
  const all = readColumnFiles();
  const c = all.find((x) => x.fm.slug === slug);
  if (!c) throw new Error(`記事が見つかりません: ${slug}`);
  if (c.fm.status === "published") return console.log("すでに公開済みです");
  const { quality } = qualityOf(c, all);
  const s = settings();
  if (!quality.passed || quality.score < s.minQualityScore) {
    console.log(C.red(`品質チェックを通過していないため承認できません（${quality.score}点）`));
    quality.errors.forEach((e) => console.log(`  ${C.red("ERROR")} ${e}`));
    process.exit(1);
  }
  if (!fs.existsSync(path.join(ROOT, "public", c.fm.thumbnail ?? "-"))) throw new Error(`サムネイルがありません。先に npm run columns:thumbs を実行してください`);
  const at = opt("at") ?? nextSlot(all.map((x) => x.fm as ColumnFrontmatter), new Date(), s);
  if (Number.isNaN(Date.parse(at))) throw new Error(`--at の日時が不正: ${at}`);
  writeColumn(c.file, { ...c.fm, status: "scheduled", publishAt: at, quality }, c.body);
  log({ action: "approve", slug, publishAt: at, score: quality.score });
  console.log(C.green(`公開予約にしました: ${slug} → ${at}`));
}

// ---------------------------------------------------------------- publish
async function publish() {
  const s = settings();
  await withLock("publish", () => {
    const now = opt("now") ? new Date(opt("now")!) : new Date();
    const all = readColumnFiles();
    const { due, deferred, publishedToday } = selectDue(all.map((c) => ({ ...(c.fm as ColumnFrontmatter), raw: c })), now, s);
    console.log(`本日（${jstDay(now)}）の公開済み ${publishedToday}件 / 上限 ${s.publishPerDay}件 / 今回の対象 ${due.length}件`);
    for (const d of deferred) console.log(C.dim(`  上限のため次回へ: ${d.slug}`));
    for (const item of due) {
      const c = item.raw;
      const { quality } = qualityOf(c, all);
      if (!quality.passed || quality.score < s.minQualityScore) {
        console.log(C.red(`  公開しません（品質チェックNG）: ${c.fm.slug}`));
        log({ action: "publish", slug: c.fm.slug, result: "skipped", reason: "quality", errors: quality.errors });
        continue;
      }
      if (flag("dry-run")) {
        console.log(`  公開予定: ${c.fm.slug}`);
        continue;
      }
      try {
        // 公開日時は予約した日時にそろえる（ビルド時の判定・サイトマップの日付と一致させる）
        const iso = c.fm.publishAt ?? now.toISOString();
        writeColumn(c.file, { ...c.fm, status: "published", publishedAt: iso, updatedAt: iso, quality }, c.body);
        log({ action: "publish", slug: c.fm.slug, id: c.fm.id, result: "ok", publishAt: c.fm.publishAt });
        console.log(C.green(`  公開しました: ${c.fm.slug}`));
      } catch (e) {
        log({ action: "publish", slug: c.fm.slug, result: "error", reason: (e as Error).message });
        console.log(C.red(`  失敗: ${c.fm.slug} ${(e as Error).message}`));
        process.exitCode = 1;
      }
    }
  });
}

// ---------------------------------------------------------------- plan
/**
 * 記事企画（content/columns/_plan/keywords.json）。
 * 「テーマ×16タイプ」を機械的に全部作ると量産記事と見なされやすいため、
 * 検索されやすい組み合わせ・まとめ記事・相性記事・切り口の違う記事を混ぜた企画リストにしている。
 * kind: type-theme（タイプ別）/ summary（16タイプまとめ）/ compat（2タイプの相性）/ lovetype（ラブタイプ）/ topic（テーマ記事）
 * priority: 1=優先して書く / 2=通常 / 3=反応を見てから
 */
interface PlanItem {
  id: string;
  kind: "type-theme" | "summary" | "compat" | "lovetype" | "topic";
  priority: 1 | 2 | 3;
  slug: string;
  mainKeyword: string;
  relatedKeywords: string[];
  category: string;
  mbti: string[];
  format: ColumnFrontmatter["format"];
  theme?: string;
  intent: string;
  /** 構成のヒント（同じ型の記事にしないため） */
  angle?: string;
  status: "planned" | "prompted" | "drafted" | "skipped";
  updatedAt?: string;
}

const KIND_LABEL: Record<PlanItem["kind"], string> = {
  "type-theme": "タイプ別",
  summary: "16タイプまとめ",
  compat: "相性",
  lovetype: "ラブタイプ",
  topic: "テーマ",
};

function loadPlan(): PlanItem[] {
  if (!fs.existsSync(PLAN_FILE)) throw new Error(`${rel(PLAN_FILE)} がありません`);
  return JSON.parse(fs.readFileSync(PLAN_FILE, "utf8")).items;
}

function savePlan(items: PlanItem[]) {
  // 既存記事と照合して進み具合を更新
  const slugs = new Set(readColumnFiles().map((c) => c.fm.slug));
  for (const i of items) if (slugs.has(i.slug) && i.status !== "skipped") i.status = "drafted";
  const raw = JSON.parse(fs.readFileSync(PLAN_FILE, "utf8"));
  fs.writeFileSync(PLAN_FILE, JSON.stringify({ ...raw, updatedAt: new Date().toISOString(), items }, null, 2) + "\n");
}

function plan() {
  const items = loadPlan();
  savePlan(items);
  const count = (st: string) => items.filter((i) => i.status === st).length;
  console.log(C.bold(`記事企画 ${items.length}件`) + `  未着手 ${count("planned")} / 記事あり ${count("drafted")} / 見送り ${count("skipped")}`);
  for (const k of Object.keys(KIND_LABEL) as PlanItem["kind"][]) {
    const row = items.filter((i) => i.kind === k);
    if (!row.length) continue;
    console.log(C.bold(`\n${KIND_LABEL[k]}（${row.length}）`));
    for (const i of row.sort((a, b) => a.priority - b.priority)) {
      const mark = i.status === "drafted" ? C.green("済") : i.status === "skipped" ? C.dim("見送") : i.priority === 1 ? C.yellow("★ ") : "  ";
      console.log(`  ${mark} ${i.mainKeyword.padEnd(24, "　")} ${C.dim(i.slug)}`);
    }
  }
}

// ---------------------------------------------------------------- generate
function buildPrompt(item: PlanItem, existing: RawColumn[]): string {
  const cat = COLUMN_CATEGORIES.find((c) => c.slug === item.category)!;
  const same = existing
    .filter((c) => c.fm.mbti?.some((m) => item.mbti.includes(m)) || (item.theme && c.fm.theme === item.theme))
    .map((c) => `- ${c.fm.title}（/column/${c.fm.slug}/）`);
  const types = item.mbti.length ? item.mbti.map((m) => `${m}（${MBTI_NICKNAMES[m as keyof typeof MBTI_NICKNAMES]}）`).join("・") : "16タイプ全体";
  return `あなたは女性向け恋愛心理メディア「恋のタイプ分析室」の編集者です。以下の条件で、恋愛コラム1本を日本語で書いてください。

# 記事の条件
- メインキーワード: ${item.mainKeyword}
- 関連キーワード: ${item.relatedKeywords.join("、")}
- 検索意図: ${item.intent}
- 対象: ${types}${item.angle ? `\n- 切り口: ${item.angle}` : ""}
- カテゴリ: ${cat.label}（category: ${item.category}）
- 構成パターン: ${item.format}

# 守ること（品質ルール）
1. ${types}ならではの内容にする。MBTI名を入れ替えれば他タイプにも使える一般論は書かない（機械的に類似度をチェックしています）
2. 検索意図に冒頭ですぐ答える。水増し・同じことの繰り返しをしない。本文は2500〜6000文字
3. 体験談・読者の声・独自調査・アンケート・統計の数値を創作しない。「〇〇%の人が」「当サイトの調査」は禁止
4. 心理学・研究に触れる場合は、実在して確認できる出典を sources に入れる。確認できない場合は触れない
5. 「絶対」「100%」「必ず〜できる」「成功率」など、個人の気持ちや恋愛の結果を断定する表現は使わない
6. 本文中で「同じタイプでも個人差がある」ことを明記する
7. 実在の人物・作品・公式キャラクター・他社サービス名は出さない
8. 具体的なLINE・会話例を必ず入れる（下の記法）。比較表（Markdownの表）を1つ以上入れる
9. 見出しは ## と ### のみ（# は使わない）。## は4〜8個。最後は「## まとめ：〜」
10. 必要に応じて、同じMBTIでもラブタイプ（例: ボス猫、忠犬ハチ公など16種）によって表れ方が違うことに触れる

# 使える装飾記法（コードブロックで書く）
\`\`\`line
time: 21:00
them: 相手のメッセージ
me: 自分のメッセージ
note: 補足説明
\`\`\`
\`\`\`talk
あなた: セリフ
相手: セリフ
\`\`\`
\`\`\`point
title: 見出し
- 箇条書き
\`\`\`
\`\`\`caution
title: 注意したいこと
- 箇条書き
\`\`\`
\`\`\`check
title: チェックリスト
- 項目
\`\`\`

# 既存の関連記事（内容を重複させない）
${same.length ? same.join("\n") : "- なし"}

# 出力形式
次の frontmatter つき Markdown だけを出力してください（前置き・説明は不要）。
---
slug: "${item.slug}"
title: "（32〜40文字。メインキーワードを含める）"
shortTitle: "（一覧用の短いタイトル。「｜」で主題と補足を区切る）"
mainKeyword: "${item.mainKeyword}"
relatedKeywords: ${JSON.stringify(item.relatedKeywords)}
description: "（80〜120文字の meta description）"
category: "${item.category}"
mbti: ${JSON.stringify(item.mbti)}
loveTypes: []   # 本文で触れたラブタイプのコード（例: "LCRO"）
format: "${item.format}"
theme: "${item.theme ?? item.slug}"
points: ["この記事でわかること1", "2", "3"]
thumbnailAlt: "（サムネイルの説明文）"
sources: []     # [{title, url, publisher}] 実在が確認できるもののみ
---
（本文）
`;
}

async function generate() {
  const s = settings();
  const count = Math.min(Number(opt("count") ?? s.generatePerDay), 20);
  await withLock("generate", async () => {
    const items = loadPlan();
    const existing = readColumnFiles();
    const slugs = new Set(existing.map((c) => c.fm.slug));
    // ② 検索意図の重複チェック：同じslug・同じメインキーワードの記事がある企画は見送る
    const kws = new Set(existing.map((c) => c.fm.mainKeyword));
    const targets = items.filter((i) => i.status === "planned" && !slugs.has(i.slug) && !kws.has(i.mainKeyword)).slice(0, count);
    if (!targets.length) return console.log("未着手の企画はありません");
    fs.mkdirSync(PROMPT_DIR, { recursive: true });
    for (const item of targets) {
      const prompt = buildPrompt(item, existing);
      const f = path.join(PROMPT_DIR, `${item.slug}.prompt.md`);
      fs.writeFileSync(f, prompt);
      item.status = "prompted";
      item.updatedAt = new Date().toISOString();
      log({ action: "prompt", slug: item.slug, result: "ok" });
      console.log(`プロンプト: ${rel(f)}`);
    }
    savePlan(items);
  });
}

// ---------------------------------------------------------------- import
function nextId(): string {
  const n = readColumnFiles().map((c) => Number(String(c.fm.id ?? "").replace(/\D/g, "")) || 0);
  return `C${String(Math.max(0, ...n) + 1).padStart(4, "0")}`;
}

function importDraft(file: string, item?: PlanItem) {
  const parsed = matter(fs.readFileSync(file, "utf8"));
  const fm = parsed.data as Partial<ColumnFrontmatter>;
  const slug = fm.slug ?? item?.slug;
  if (!slug) throw new Error("frontmatter に slug がありません");
  const target = `${COLUMN_DIR}/${slug}.md`;
  if (fs.existsSync(path.join(ROOT, target))) throw new Error(`同じ slug の記事が既にあります: ${target}（上書きしません）`);
  const now = new Date().toISOString();
  const draft: Partial<ColumnFrontmatter> = {
    id: nextId(),
    ...fm,
    slug,
    thumbnail: `/images/columns/${slug}.webp`,
    relatedIds: fm.relatedIds ?? [],
    sources: fm.sources ?? [],
    loveTypes: fm.loveTypes ?? [],
    cta: fm.cta ?? { typeMbti: fm.mbti?.[0] },
    noteUrl: null,
    createdAt: now,
    publishAt: null,
    publishedAt: null,
    updatedAt: now,
    // 取り込んだ記事は必ず下書き。人が確認して review → approve する
    status: "draft",
  };
  const all = readColumnFiles();
  const { quality, issues } = checkQuality({ fm: draft, body: parsed.content, file: target }, all);
  writeColumn(target, { ...draft, quality }, parsed.content);
  log({ action: "import", slug, result: "ok", score: quality.score, errors: quality.errors.length });
  console.log(`${quality.passed ? C.green("取り込み") : C.yellow("取り込み（要修正）")}: ${target}  ${quality.score}点`);
  for (const i of issues) console.log(`  ${i.level === "error" ? C.red("ERROR") : C.yellow("WARN ")} ${i.message}`);
  console.log(C.dim("  次: npm run columns:thumbs → 内容を確認して status を review に → npm run columns:approve -- " + slug));
}

// ---------------------------------------------------------------- link
function link() {
  const all = readColumnFiles();
  for (const c of all) {
    if (c.fm.relatedIds?.length) continue;
    const cands = all
      .filter((o) => o !== c && o.fm.status !== "draft")
      .map((o) => ({
        o,
        s: (o.fm.mbti ?? []).filter((m) => c.fm.mbti?.includes(m)).length * 3 + (o.fm.category === c.fm.category ? 2 : 0) + (o.fm.theme === c.fm.theme ? 1 : 0),
      }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((x) => x.o.fm.id!);
    if (!cands.length) continue;
    console.log(`${c.fm.slug} → ${cands.join(", ")}`);
    if (flag("write")) writeColumn(c.file, { ...c.fm, relatedIds: cands }, c.body);
  }
}

// ---------------------------------------------------------------- stats
function parseCsv(file: string): Record<string, string>[] {
  const lines = fs.readFileSync(file, "utf8").replace(/^﻿/, "").split(/\r?\n/).filter((l) => l && !l.startsWith("#"));
  const split = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((v) => v.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim()).slice(0, -1);
  const head = split(lines[0]);
  return lines.slice(1).map((l) => Object.fromEntries(split(l).map((v, i) => [head[i], v])));
}
const pick = (row: Record<string, string>, names: string[]) => {
  const k = Object.keys(row).find((h) => names.some((n) => h.toLowerCase().includes(n.toLowerCase())));
  return k ? row[k] : undefined;
};
const num = (v?: string) => Number(String(v ?? "").replace(/[,%\s]/g, "")) || 0;
const slugOfPath = (p?: string) => p?.match(/\/column\/([a-z0-9-]+)\/?/)?.[1];

function stats() {
  const ga = opt("ga");
  const gsc = opt("gsc");
  if (!ga && !gsc) throw new Error("使い方: npm run columns:stats -- --ga GA4のページCSV [--gsc サーチコンソールのページCSV] [--period 2026-11]");
  const known = new Set(readColumnFiles().flatMap((c) => (c.fm.slug ? [c.fm.slug] : [])));
  const pv = new Map<string, number>();
  if (ga)
    for (const r of parseCsv(ga)) {
      const slug = slugOfPath(pick(r, ["page path", "ページパス", "ページ パス", "landing page", "ランディング"]));
      if (slug && known.has(slug)) pv.set(slug, (pv.get(slug) ?? 0) + num(pick(r, ["views", "表示回数"])));
    }
  const search = new Map<string, { clicks: number; impressions: number; position: number }>();
  if (gsc)
    for (const r of parseCsv(gsc)) {
      const slug = slugOfPath(pick(r, ["page", "ページ", "url"]));
      if (slug && known.has(slug))
        search.set(slug, { clicks: num(pick(r, ["clicks", "クリック"])), impressions: num(pick(r, ["impressions", "表示回数"])), position: num(pick(r, ["position", "掲載順位"])) });
    }
  const period = opt("period") ?? null;
  if (ga) {
    const items = [...pv].map(([slug, pageviews]) => ({ slug, pageviews })).sort((a, b) => b.pageviews - a.pageviews);
    fs.writeFileSync(
      path.join(DIR, "_stats", "popular.json"),
      JSON.stringify({ note: "GA4 の実測値（推定値なし）", updatedAt: new Date().toISOString(), source: `GA4${period ? ` ${period}` : ""}: ${path.basename(ga)}`, items }, null, 2) + "\n",
    );
    console.log(`人気記事データを更新: ${items.length}件`);
  }
  // リライト候補：表示回数が多いのにクリック率が低い / 掲載順位が 8〜20位
  const rows = [...known].map((slug) => ({ slug, pv: pv.get(slug) ?? 0, ...(search.get(slug) ?? { clicks: 0, impressions: 0, position: 0 }) }));
  const ctr = (r: (typeof rows)[number]) => (r.impressions ? r.clicks / r.impressions : 0);
  const rewrite = rows
    .filter((r) => (r.impressions >= 100 && ctr(r) < 0.02) || (r.position >= 8 && r.position <= 20))
    .sort((a, b) => b.impressions - a.impressions);
  const md = [
    `# 恋愛コラム 実績レポート（${new Date().toISOString().slice(0, 10)}）`,
    "",
    "数値はすべて GA4 / Search Console からの実測値です（推定値は含みません）。",
    "",
    "| 記事 | PV | 検索クリック | 検索表示 | CTR | 平均順位 |",
    "|---|---:|---:|---:|---:|---:|",
    ...rows.sort((a, b) => b.pv - a.pv).map((r) => `| ${r.slug} | ${r.pv} | ${r.clicks} | ${r.impressions} | ${r.impressions ? (ctr(r) * 100).toFixed(1) + "%" : "-"} | ${r.position ? r.position.toFixed(1) : "-"} |`),
    "",
    "## リライト候補",
    "",
    rewrite.length ? rewrite.map((r) => `- ${r.slug}：表示 ${r.impressions} / CTR ${(ctr(r) * 100).toFixed(1)}% / 順位 ${r.position.toFixed(1)}`).join("\n") : "- なし（データ不足を含む）",
    "",
  ].join("\n");
  fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "reports/columns-stats.md"), md);
  console.log("reports/columns-stats.md を作成しました");
}

// ---------------------------------------------------------------- queue
/**
 * 公開順をランダムに偏りなく並べて「公開キュー」を作る（記事ファイルは変更しない）。
 *   columns:queue                       … 並びを表示して _plan/publish-queue.json に保存
 *   columns:queue -- --seed 7           … 別の並びにする
 *   columns:queue -- --from 2027-01-05  … 公開開始日（既定は翌日）
 *   columns:queue -- --approve          … 保存したキューどおりに公開予約へ切り替える（権利確認・承認のあとで実行）
 *     --include-past                     … 過去の日時の枠も含める（次のビルドですぐ公開される）
 */
const QUEUE_FILE = path.join(ROOT, COLUMN_DIR, "_plan", "publish-queue.json");
interface QueueEntry { slug: string; title: string; category: string; publishAt: string }

function queue() {
  const all = readColumnFiles();
  if (flag("approve")) {
    if (!fs.existsSync(QUEUE_FILE)) throw new Error("公開キューがありません。先に npm run columns:queue を実行してください");
    const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8")) as { entries: QueueEntry[] };
    const now = Date.now();
    const past = q.entries.filter((e) => Date.parse(e.publishAt) <= now);
    if (past.length && !flag("include-past")) throw new Error(`過去の日時が ${past.length} 件あります。--from で開始日を指定してキューを作り直してください`);
    for (const e of q.entries) {
      const c = all.find((x) => x.fm.slug === e.slug);
      if (!c) throw new Error(`記事が見つかりません: ${e.slug}`);
      if (c.fm.status !== "review") { console.log(C.dim(`  スキップ（${c.fm.status}）: ${e.slug}`)); continue; }
      const { quality } = qualityOf(c, all);
      if (!quality.passed) throw new Error(`品質チェックNGのため中止: ${e.slug}`);
      writeColumn(c.file, { ...c.fm, status: "scheduled", publishAt: e.publishAt, quality }, c.body);
      log({ action: "approve", slug: e.slug, publishAt: e.publishAt, via: "queue" });
      console.log(C.green(`  公開予約: ${e.publishAt}  ${e.slug}`));
    }
    return;
  }
  const s = settings();
  const seed = Number(opt("seed") ?? Date.now() % 100000);
  const from = opt("from") ?? jstDay(new Date(Date.now() + 86400000));
  const targets = all.filter((c) => c.fm.status === "review" && qualityOf(c, all).quality.passed);
  const order = mixOrder(
    targets.map((c) => ({ slug: c.fm.slug!, category: c.fm.category!, mbti: c.fm.mbti ?? [], theme: c.fm.theme })),
    seed,
  );
  const slots = assignSlots(order.length, from, s);
  const entries: QueueEntry[] = order.map((o, i) => {
    const c = targets.find((x) => x.fm.slug === o.slug)!;
    return { slug: o.slug, title: c.fm.shortTitle ?? c.fm.title!, category: o.category, publishAt: slots[i] };
  });
  let day = "";
  for (const e of entries) {
    const d = e.publishAt.slice(0, 10);
    if (d !== day) console.log(C.bold(`\n${d}`));
    day = d;
    console.log(`  ${e.publishAt.slice(11, 16)}  ${e.title}`);
  }
  fs.mkdirSync(path.dirname(QUEUE_FILE), { recursive: true });
  fs.writeFileSync(
    QUEUE_FILE,
    JSON.stringify({ note: "公開順の案。記事の状態は変わらない。権利確認・承認のあと npm run columns:queue -- --approve で公開予約に切り替える", seed, from, createdAt: new Date().toISOString(), entries }, null, 2) + "\n",
  );
  console.log(`\n${entries.length}本 / 1日${s.publishPerDay}本 / シード ${seed} → ${rel(QUEUE_FILE)} に保存（記事はまだ「確認待ち」のまま）`);
}

// ----------------------------------------------------------------
const cmd = process.argv[2];
const run: Record<string, () => unknown> = {
  status,
  check,
  approve,
  publish,
  plan,
  generate,
  import: () => {
    if (!positional[0]) throw new Error("使い方: npm run columns:import -- <file.md>");
    importDraft(positional[0]);
  },
  link,
  stats,
  queue,
};
if (!run[cmd]) {
  console.log(`使い方: tsx scripts/columns.ts <${Object.keys(run).join("|")}>`);
  process.exit(1);
}
Promise.resolve()
  .then(run[cmd])
  .catch((e) => {
    console.error(C.red(`エラー: ${(e as Error).message}`));
    process.exit(1);
  });
