/**
 * 恋愛コラムの読み込み（ビルド時・サーバー側）。
 * content/columns/{slug}.md を置くだけでサイトに反映される（プログラム修正不要）。
 * 先頭が「_」のファイル・フォルダ（設定・企画・ログ・統計）は記事として扱わない。
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { COLUMN_DIR, COLUMN_RULES, columnPreviewEnabled } from "@config/columns";
import { validateFrontmatter } from "./quality";
import { plainText } from "./markdown";
import type { Column, ColumnFrontmatter, ColumnSummary } from "./types";

const ROOT = process.cwd();
export const COLUMNS_PATH = path.join(ROOT, COLUMN_DIR);

/** YAML の日付（Date 型になる）を ISO 文字列にそろえる */
function normalizeDates<T extends Record<string, unknown>>(o: T): T {
  const out: Record<string, unknown> = { ...o };
  for (const [k, v] of Object.entries(out)) if (v instanceof Date) out[k] = v.toISOString();
  return out as T;
}

export interface RawColumn {
  fm: Partial<ColumnFrontmatter>;
  body: string;
  file: string;
}

export function readColumnFiles(dir = COLUMNS_PATH): RawColumn[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .sort()
    .map((f) => {
      const file = path.join(dir, f);
      const parsed = matter(fs.readFileSync(file, "utf8"));
      return { fm: normalizeDates(parsed.data) as Partial<ColumnFrontmatter>, body: parsed.content.trim(), file: `${COLUMN_DIR}/${f}` };
    });
}

function toColumn(r: RawColumn): Column {
  const fm = r.fm as ColumnFrontmatter;
  const length = plainText(r.body).length;
  return {
    ...fm,
    relatedKeywords: fm.relatedKeywords ?? [],
    relatedIds: fm.relatedIds ?? [],
    sources: fm.sources ?? [],
    cta: fm.cta ?? {},
    body: r.body,
    file: r.file,
    length,
    readMinutes: Math.max(1, Math.round(length / 500)),
  };
}

/**
 * 公開予約（scheduled）で予定日時を過ぎた記事は、ビルド時に「公開済み」として扱う。
 * 定期実行の仕組み（GitHub Actions 等）は使わず、次にサイトがビルドされた時点で自動的に公開される。
 */
export function resolveStatus<T extends Pick<ColumnFrontmatter, "status" | "publishAt" | "publishedAt">>(c: T, now = new Date()): T {
  const passed = (c as Partial<ColumnFrontmatter>).quality?.passed !== false;
  if (c.status === "scheduled" && passed && c.publishAt && Date.parse(c.publishAt) <= now.getTime())
    return { ...c, status: "published", publishedAt: c.publishAt };
  return c;
}

/** 現時点でサイトに表示する記事か */
export function isVisible(c: Pick<ColumnFrontmatter, "status" | "publishAt" | "publishedAt">, preview: boolean, now = new Date()): boolean {
  const r = resolveStatus(c, now);
  if (r.status === "published") return !!r.publishedAt && Date.parse(r.publishedAt) <= now.getTime();
  return preview && (r.status === "review" || r.status === "scheduled");
}

let cache: Column[] | null = null;

/** 表示対象の記事（新しい順）。形式エラーのある記事はビルドを止めずに除外する */
export function getColumns(): Column[] {
  if (cache) return cache;
  const preview = columnPreviewEnabled();
  const list: Column[] = [];
  for (const r of readColumnFiles()) {
    const errors = validateFrontmatter(r.fm, r.file).filter((i) => i.level === "error");
    if (errors.length) {
      console.warn(`[columns] ${r.file} は形式エラーのため表示しません: ${errors.map((e) => e.message).join(" / ")}`);
      continue;
    }
    if (isVisible(r.fm as ColumnFrontmatter, preview)) list.push(toColumn({ ...r, fm: resolveStatus(r.fm as ColumnFrontmatter) }));
  }
  cache = list.sort((a, b) => dateOf(b).localeCompare(dateOf(a)) || a.slug.localeCompare(b.slug));
  return cache;
}

/** 並び順・表示に使う日付（公開日。未公開のプレビューは公開予定日→作成日） */
export function dateOf(c: Pick<ColumnFrontmatter, "publishedAt" | "publishAt" | "createdAt">): string {
  return c.publishedAt ?? c.publishAt ?? c.createdAt;
}

export function getColumn(slug: string): Column | undefined {
  return getColumns().find((c) => c.slug === slug);
}

/** 検索エンジンに登録してよい記事か（公開済みのみ。プレビュー表示の記事は noindex） */
export function isIndexableColumn(c: Column): boolean {
  return c.status === "published";
}

export function toColumnSummary(c: Column): ColumnSummary {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    shortTitle: c.shortTitle ?? c.title,
    description: c.description,
    category: c.category,
    mbti: c.mbti,
    loveTypes: c.loveTypes,
    thumbnail: c.thumbnail,
    thumbnailAlt: c.thumbnailAlt,
    publishedAt: dateOf(c),
    updatedAt: c.updatedAt,
    status: c.status,
    keywords: [c.mainKeyword, ...c.relatedKeywords],
  };
}

export function getColumnSummaries(): ColumnSummary[] {
  return getColumns().map(toColumnSummary);
}

/** 関連記事：指定ID → 同じMBTI → 同じカテゴリ → 同じラブタイプ の順に近いものを選ぶ */
export function relatedColumns(c: Column, limit: number = COLUMN_RULES.related): Column[] {
  const all = getColumns().filter((o) => o.slug !== c.slug);
  const picked = c.relatedIds.map((id) => all.find((o) => o.id === id || o.slug === id)).filter((o): o is Column => !!o);
  const scored = all
    .filter((o) => !picked.includes(o))
    .map((o) => ({
      o,
      s:
        o.mbti.filter((m) => c.mbti.includes(m)).length * 3 +
        (o.category === c.category ? 2 : 0) +
        o.loveTypes.filter((l) => c.loveTypes.includes(l)).length +
        (o.theme && o.theme === c.theme ? 1 : 0),
    }))
    .sort((a, b) => b.s - a.s || dateOf(b.o).localeCompare(dateOf(a.o)));
  return [...picked, ...scored.map((x) => x.o)].slice(0, limit);
}

/** タイプページから張る関連コラム（そのMBTIを扱う記事。ラブタイプ一致を優先） */
export function columnsForType(mbti: string, loveTypeCode?: string, limit = 3): ColumnSummary[] {
  return getColumns()
    .filter((c) => c.mbti.includes(mbti))
    .sort((a, b) => Number(b.loveTypes.includes(loveTypeCode ?? "")) - Number(a.loveTypes.includes(loveTypeCode ?? "")))
    .slice(0, limit)
    .map(toColumnSummary);
}

export function categoryCounts(): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of getColumns()) m.set(c.category, (m.get(c.category) ?? 0) + 1);
  return m;
}

export interface PopularStats {
  updatedAt: string | null;
  /** 集計元（例: GA4 2026-11-01〜2026-11-30）。実測値のみ。推定値は入れない */
  source: string | null;
  items: { slug: string; pageviews: number }[];
}

/** 人気記事（content/columns/_stats/popular.json の実測値）。件数が足りなければ空 */
export function popularColumns(limit = 5): ColumnSummary[] {
  const file = path.join(COLUMNS_PATH, "_stats", "popular.json");
  if (!fs.existsSync(file)) return [];
  let stats: PopularStats;
  try {
    stats = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
  const bySlug = new Map(getColumns().map((c) => [c.slug, c]));
  const list = (stats.items ?? [])
    .filter((i) => i.pageviews > 0 && bySlug.has(i.slug))
    .sort((a, b) => b.pageviews - a.pageviews)
    .map((i) => toColumnSummary(bySlug.get(i.slug)!));
  return list.length >= COLUMN_RULES.popularMin ? list.slice(0, limit) : [];
}
