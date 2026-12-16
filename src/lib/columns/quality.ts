/**
 * 恋愛コラムの形式チェックと品質チェック（ビルド・スクリプト・テスト共通。fs を使わない純粋関数）。
 *
 * error  … 公開不可（公開予約にしても公開されない）
 * warning … 公開は可能だが、確認・修正を推奨
 */
import { COLUMN_CATEGORIES, COLUMN_RULES, COLUMN_STATUSES } from "@config/columns";
import { MBTI_CODES, MBTI_NICKNAMES, isMbtiCode } from "@config/mbti";
import { LOVE_TYPES, isLoveTypeCode } from "@config/loveTypes";
import { getMasterBySlug } from "@/lib/master";
import { COLUMN_FORMATS, type ColumnFrontmatter, type ColumnQuality } from "./types";

export interface ColumnIssue {
  level: "error" | "warning";
  message: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;
const isIsoDate = (v: unknown) => typeof v === "string" && ISO_DATE.test(v) && !Number.isNaN(Date.parse(v));
const isUrl = (v: unknown) => typeof v === "string" && /^https:\/\/[^\s]+$/.test(v);

/** 本文の文字数（Markdown 記号・空白・コードブロック記法を除いた概算） */
export function countChars(body: string): number {
  return body
    .replace(/^```[a-z-]*$/gm, "")
    .replace(/^(me|them|you|q|a|[^:\n]{1,12})[:：]\s?/gm, "")
    .replace(/[#>*_|`\-\s[\]()]/g, "").length;
}

/** frontmatter の形式チェック */
export function validateFrontmatter(fm: Partial<ColumnFrontmatter>, file: string): ColumnIssue[] {
  const out: ColumnIssue[] = [];
  const err = (message: string) => out.push({ level: "error", message });
  const warn = (message: string) => out.push({ level: "warning", message });

  for (const k of ["id", "slug", "title", "mainKeyword", "description", "category", "thumbnail", "thumbnailAlt", "createdAt", "updatedAt", "status", "format"] as const) {
    if (typeof fm[k] !== "string" || !(fm[k] as string).trim()) err(`${k} がありません`);
  }
  if (fm.slug && !COLUMN_RULES.slugPattern.test(fm.slug)) err(`slug は英小文字・数字・ハイフンのみ: ${fm.slug}`);
  if (fm.slug && file && !file.endsWith(`${fm.slug}.md`)) err(`ファイル名と slug が一致しません（${fm.slug}.md にしてください）`);
  if (fm.status && !(COLUMN_STATUSES as readonly string[]).includes(fm.status)) err(`status が不正: ${fm.status}`);
  if (fm.format && !(COLUMN_FORMATS as readonly string[]).includes(fm.format)) err(`format が不正: ${fm.format}`);
  if (fm.category && !COLUMN_CATEGORIES.some((c) => c.slug === fm.category)) err(`category が不正: ${fm.category}`);
  if (!Array.isArray(fm.mbti)) err("mbti は配列で指定してください（関連なしは []）");
  else for (const m of fm.mbti) if (!isMbtiCode(m)) err(`mbti が不正: ${m}`);
  if (!Array.isArray(fm.loveTypes)) err("loveTypes は配列で指定してください（関連なしは []）");
  else for (const l of fm.loveTypes) if (!isLoveTypeCode(l)) err(`loveTypes が不正: ${l}`);
  if (!Array.isArray(fm.relatedKeywords)) err("relatedKeywords は配列で指定してください");
  if (!Array.isArray(fm.relatedIds)) err("relatedIds は配列で指定してください");
  if (!Array.isArray(fm.sources)) err("sources は配列で指定してください（出典なしは []）");
  else
    fm.sources.forEach((s, i) => {
      if (!s?.title?.trim()) err(`sources[${i}].title がありません`);
      if (!isUrl(s?.url)) err(`sources[${i}].url は https:// で始まるURLにしてください`);
    });
  for (const k of ["createdAt", "updatedAt"] as const) if (fm[k] && !isIsoDate(fm[k])) err(`${k} の日付形式が不正: ${fm[k]}`);
  for (const k of ["publishAt", "publishedAt"] as const) if (fm[k] != null && !isIsoDate(fm[k])) err(`${k} の日付形式が不正: ${fm[k]}`);
  if (fm.status === "scheduled" && !fm.publishAt) err("公開予約（scheduled）には publishAt が必要です");
  if (fm.status === "published" && !fm.publishedAt) err("公開済み（published）には publishedAt が必要です");
  if (fm.thumbnail && !/^\/images\/columns\/[a-z0-9-]+\.webp$/.test(fm.thumbnail)) err(`thumbnail は /images/columns/{slug}.webp 形式にしてください: ${fm.thumbnail}`);
  if (fm.noteUrl != null && fm.noteUrl !== "" && !/^https:\/\/note\.com\/[A-Za-z0-9_\-]+\/n\/[A-Za-z0-9]+\/?$/.test(fm.noteUrl)) err(`noteUrl の形式が不正: ${fm.noteUrl}`);
  if (fm.cta?.typeSlug && !getMasterBySlug(fm.cta.typeSlug)) err(`cta.typeSlug が不正: ${fm.cta.typeSlug}`);
  if (fm.cta?.typeMbti && !isMbtiCode(fm.cta.typeMbti)) err(`cta.typeMbti が不正: ${fm.cta.typeMbti}`);
  if (fm.cta?.partnerMbti && !isMbtiCode(fm.cta.partnerMbti)) err(`cta.partnerMbti が不正: ${fm.cta.partnerMbti}`);

  const tl = fm.title?.length ?? 0;
  if (tl && (tl < 18 || tl > 45)) warn(`タイトルは18〜45文字が目安です（現在 ${tl}文字）`);
  const dl = fm.description?.length ?? 0;
  if (dl && (dl < 70 || dl > 130)) warn(`meta description は70〜130文字が目安です（現在 ${dl}文字）`);
  if (fm.title && fm.mainKeyword && !fm.mainKeyword.split(/\s+/).every((w) => fm.title!.toLowerCase().includes(w.toLowerCase())))
    warn(`タイトルにメインキーワード「${fm.mainKeyword}」の語が含まれていません`);
  return out;
}

/** 断定・誇張・捏造につながりやすい表現 */
const BANNED: { re: RegExp; level: "error" | "warning"; message: string }[] = [
  { re: /絶対(に)?(脈あり|脈なし|好き|嫌い|冷め|うまくいく|結ばれ|成功)/, level: "error", message: "「絶対〜」の断定表現（個人の気持ちを断定しない）" },
  { re: /(100|１００)\s?[%％]/, level: "error", message: "「100%」の断定表現" },
  { re: /間違いなく(脈あり|脈なし|好き|あなたのこと)/, level: "error", message: "「間違いなく〜」の断定表現" },
  { re: /(確実に|必ず)(落とせる|付き合える|復縁できる|好きになる)/, level: "error", message: "恋愛の結果を約束する表現" },
  { re: /成功率|的中率/, level: "error", message: "成功率・的中率の表現（相性の数値と恋愛の成功率を混同させない）" },
  { re: /\d+\s?[%％]\s?の(人|男性|女性|ESTP|INFP|[A-Z]{4})/, level: "error", message: "統計・調査結果の数値（独自調査は行っていないため使用不可。出典つきの引用のみ可）" },
  { re: /(独自|当サイト|編集部)(の)?(調査|アンケート)/, level: "error", message: "存在しない独自調査・アンケートへの言及" },
  { re: /(私|筆者|僕|わたし)の(友人|友達|元彼|元カノ|体験|経験)/, level: "error", message: "体験談の創作につながる一人称のエピソード" },
  { re: /(読者|ユーザー)から(の)?(声|口コミ|体験談)/, level: "error", message: "読者の声・口コミの創作" },
  { re: /16Personalities|16パーソナリティーズ/, level: "warning", message: "外部サービス名への言及（利用規約・商標の確認が必要）" },
];

/** MBTI・ラブタイプの名称を伏せ字にした本文（MBTIの入れ替えだけの量産記事を検出するため） */
export function maskTypeNames(text: string): string {
  let t = text;
  for (const m of MBTI_CODES) t = t.replaceAll(m, "■").replaceAll(m.toLowerCase(), "■");
  for (const n of Object.values(MBTI_NICKNAMES)) t = t.replaceAll(n, "■");
  for (const l of LOVE_TYPES) t = t.replaceAll(l.name, "□").replaceAll(l.code, "□");
  return t;
}

function shingles(text: string, n = 6): Set<string> {
  const s = maskTypeNames(text).replace(/[\s#>*_|`\-、。！？!?「」（）()・:：]/g, "");
  const out = new Set<string>();
  for (let i = 0; i + n <= s.length; i++) out.add(s.slice(i, i + n));
  return out;
}

/** 2つの本文の類似度（0〜1、MBTI名を伏せた6文字単位の重なり） */
export function similarity(a: string, b: string): number {
  const A = shingles(a);
  const B = shingles(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / Math.min(A.size, B.size);
}

/** 本文の骨組み：H2見出し（タイプ名を伏せて記号を除いたもの）と、見出し・独自ブロック・表の並び */
export function structureOf(body: string): { headings: string[]; skeleton: string[] } {
  const headings: string[] = [];
  const skeleton: string[] = [];
  let inFence = false;
  let tableOpen = false;
  for (const line of body.split("\n")) {
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      if (!inFence) skeleton.push(fence[1] || "code");
      inFence = !inFence;
      tableOpen = false;
      continue;
    }
    if (inFence) continue;
    if (line.startsWith("## ")) {
      headings.push(maskTypeNames(line.slice(3)).replace(/[\s■□、。！？!?「」『』（）()・:：｜|〜~\-]/g, ""));
      skeleton.push("h2");
    } else if (line.startsWith("### ")) skeleton.push("h3");
    if (/^\|.+\|$/.test(line)) {
      if (!tableOpen) skeleton.push("table");
      tableOpen = true;
    } else tableOpen = false;
  }
  return { headings, skeleton };
}

function bigramDice(a: string, b: string): number {
  if (a === b) return 1;
  const grams = (s: string) => {
    const m = new Map<string, number>();
    for (let i = 0; i + 2 <= s.length; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) ?? 0) + 1);
    return m;
  };
  const A = grams(a);
  const B = grams(b);
  let inter = 0;
  let total = 0;
  for (const [g, n] of A) inter += Math.min(n, B.get(g) ?? 0);
  for (const n of A.values()) total += n;
  for (const n of B.values()) total += n;
  return total ? (2 * inter) / total : 0;
}

function lcsLength(a: string[], b: string[]): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

/**
 * 2つの記事の構成の似かより（0〜1）。
 * headings: H2見出しのうち、相手にほぼ同じ見出し（文字の重なり70%以上）がある割合
 * skeleton: 見出し・ブロック・表の並び順の一致度
 */
export function structureSimilarity(a: string, b: string): { headings: number; skeleton: number } {
  const A = structureOf(a);
  const B = structureOf(b);
  let matched = 0;
  for (const h of A.headings) if (B.headings.some((x) => bigramDice(h, x) >= 0.7)) matched++;
  const headings = A.headings.length && B.headings.length ? matched / Math.min(A.headings.length, B.headings.length) : 0;
  const longer = Math.max(A.skeleton.length, B.skeleton.length);
  const skeleton = longer ? lcsLength(A.skeleton, B.skeleton) / longer : 0;
  return { headings, skeleton };
}

export const STRUCTURE_HEADING_WARN = 0.5;
export const STRUCTURE_SKELETON_WARN = 0.9;

export const SIMILARITY_ERROR = 0.35;
export const SIMILARITY_WARN = 0.2;

export interface QualityInput {
  fm: Partial<ColumnFrontmatter>;
  body: string;
  file: string;
}

/**
 * 品質チェック。others には他の記事（重複・言い換え記事の検出用）を渡す。
 * 結果は frontmatter の quality に保存される（npm run columns:check -- --write）。
 */
export function checkQuality(target: QualityInput, others: QualityInput[] = [], now = new Date()): { issues: ColumnIssue[]; quality: ColumnQuality } {
  const issues = validateFrontmatter(target.fm, target.file);
  const err = (message: string) => issues.push({ level: "error", message });
  const warn = (message: string) => issues.push({ level: "warning", message });
  const { fm, body } = target;

  // ---- 分量・構成 ----
  const len = countChars(body);
  if (len < 2000) err(`本文が短すぎます（${len}文字 / 2000文字以上）`);
  else if (len < 2500) warn(`本文がやや短めです（${len}文字）。検索意図に十分答えているか確認してください`);
  if (len > 9000) warn(`本文が長すぎます（${len}文字）。水増しになっていないか確認してください`);
  const h2 = body.match(/^## .+/gm) ?? [];
  if (h2.length < 3) err(`見出し（##）が少なすぎます（${h2.length}個 / 3個以上）`);
  if (/^# /m.test(body)) err("本文に # 見出しは使えません（H1 はタイトルで自動表示されます）");
  if (fm.mainKeyword && !body.includes(fm.mainKeyword.split(/\s+/)[0])) warn(`本文にメインキーワードの語「${fm.mainKeyword.split(/\s+/)[0]}」が出てきません`);

  // ---- 具体性（会話例・ポイント・表） ----
  const blocks = (lang: string) => (body.match(new RegExp("^```" + lang + "$", "gm")) ?? []).length;
  if (blocks("line") + blocks("talk") === 0) err("LINE・会話の具体例（```line / ```talk ブロック）がありません");
  if (blocks("point") === 0) warn("ポイントボックス（```point）がありません");
  if (!/^\|.+\|$/m.test(body)) warn("比較表（Markdown の表）がありません");
  if (blocks("case") > 2) warn(`よくある相談例（\`\`\`case）が多すぎます（${blocks("case")}個）。必要な場面だけに絞ってください`);

  // ---- 個人差の明記・断定表現 ----
  if (!/個人差|人それぞれ|一人ひとり|ひとりひとり/.test(body)) err("個人差があることの明記がありません（「個人差」「一人ひとり」等）");
  for (const b of BANNED) {
    const m = body.match(b.re) ?? fm.title?.match(b.re) ?? fm.description?.match(b.re);
    if (m) issues.push({ level: b.level, message: `${b.message}：「${m[0]}」` });
  }

  // ---- 心理学的な説明には出典 ----
  const psych = body.match(/(心理学|研究|実験|理論|効果|論文)(で|によると|では|によれば)/);
  if (psych && !(fm.sources?.length)) err(`心理学的な説明（「${psych[0]}」）がありますが、sources に出典がありません`);
  if (fm.sources?.length && !/^## .*(出典|参考)/m.test(body) && !/\[\^?\d+\]|（出典|※出典/.test(body)) {
    // 出典は記事末尾に自動表示されるため警告のみ
  }

  // ---- 内部リンク ----
  const generalArticle = /-summary$|^hub-/.test(fm.theme ?? "") || fm.category === "psychology" || fm.category === "lovetype";
  if (!generalArticle && !fm.mbti?.length && !fm.cta?.typeSlug) warn("関連MBTIもCTAのタイプ指定もありません（本サイトへの導線が一般的なページになります）");

  // ---- 重複・言い換え記事 ----
  for (const o of others) {
    if (o.fm.slug === fm.slug) continue;
    if (o.fm.id && o.fm.id === fm.id) err(`id が重複しています: ${fm.id}（${o.file}）`);
    if (o.fm.mainKeyword && o.fm.mainKeyword === fm.mainKeyword) err(`メインキーワードが ${o.file} と重複しています（検索意図の重複）`);
    if (fm.theme && o.fm.theme === fm.theme && sameSet(o.fm.mbti, fm.mbti)) err(`同じテーマ×同じMBTIの記事が既にあります: ${o.file}`);
    const sim = similarity(body, o.body);
    if (sim >= SIMILARITY_ERROR) err(`${o.file} と本文が似すぎています（類似度 ${(sim * 100).toFixed(0)}%。MBTI名の入れ替え・言い換えだけの記事は不可）`);
    else if (sim >= SIMILARITY_WARN) warn(`${o.file} と本文の重なりがやや多めです（類似度 ${(sim * 100).toFixed(0)}%）`);
    const st = structureSimilarity(body, o.body);
    if (st.headings >= STRUCTURE_HEADING_WARN)
      warn(`${o.file} と見出しの半分以上がほぼ同じです（${(st.headings * 100).toFixed(0)}%）。タイプ名だけ違う同じ構成に見えないよう、見出しを記事ごとに変えてください`);
    else if (st.skeleton >= STRUCTURE_SKELETON_WARN && st.headings > 0)
      warn(`${o.file} と見出し・ブロックの並びがほぼ同じです（${(st.skeleton * 100).toFixed(0)}%）。構成の順番や見せ方を変えてください`);
  }

  const errors = issues.filter((i) => i.level === "error").map((i) => i.message);
  const warnings = issues.filter((i) => i.level === "warning").map((i) => i.message);
  return {
    issues,
    quality: {
      passed: errors.length === 0,
      score: Math.max(0, 100 - errors.length * 25 - warnings.length * 5),
      checkedAt: now.toISOString(),
      errors,
      warnings,
    },
  };
}

function sameSet(a?: string[], b?: string[]) {
  if (!a || !b || a.length !== b.length || a.length === 0) return false;
  const s = new Set(a);
  return b.every((x) => s.has(x));
}
