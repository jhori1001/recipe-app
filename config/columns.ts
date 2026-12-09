/**
 * 恋愛コラム機能の設定（カテゴリ・状態・表示件数・公開ルール）。
 * 記事そのものは content/columns/*.md に置く（コード変更なしで追加できる）。
 */

export const COLUMN_DIR = "content/columns";

/** 記事の状態。公開されるのは published のみ（プレビュー環境では review / scheduled も確認用に表示） */
export const COLUMN_STATUSES = ["draft", "review", "scheduled", "published"] as const;
export type ColumnStatus = (typeof COLUMN_STATUSES)[number];
export const COLUMN_STATUS_LABEL: Record<ColumnStatus, string> = {
  draft: "下書き",
  review: "確認待ち",
  scheduled: "公開予約",
  published: "公開済み",
};

export interface ColumnCategory {
  slug: string;
  label: string;
  /** カード・タグの絵文字アイコン */
  icon: string;
  /** サムネイルの配色（パステル2色） */
  colors: [string, string];
}

/** カテゴリ。slug は URL（/column/category/{slug}/）に使うため変更しない */
export const COLUMN_CATEGORIES: readonly ColumnCategory[] = [
  { slug: "signs", label: "脈あり・脈なし", icon: "💓", colors: ["#ffe3ec", "#fff2f6"] },
  { slug: "line", label: "LINE・連絡", icon: "💬", colors: ["#dcf5e7", "#effbf4"] },
  { slug: "crush", label: "片思い", icon: "🌷", colors: ["#ffe3ec", "#f6f2ff"] },
  { slug: "compatibility", label: "恋愛相性", icon: "💞", colors: ["#ece4ff", "#fff2f6"] },
  { slug: "tendency", label: "恋愛傾向", icon: "🔍", colors: ["#e8f3fd", "#f6f2ff"] },
  { slug: "approach", label: "アプローチ方法", icon: "🎀", colors: ["#fff6dc", "#fff2f6"] },
  { slug: "jealousy", label: "嫉妬・束縛", icon: "🔥", colors: ["#ffe3ec", "#fff6dc"] },
  { slug: "cooling", label: "冷める瞬間", icon: "🧊", colors: ["#e8f3fd", "#effbf4"] },
  { slug: "breakup", label: "復縁・別れ", icon: "🌙", colors: ["#ece4ff", "#e8f3fd"] },
  { slug: "ranking", label: "恋愛ランキング", icon: "👑", colors: ["#fff6dc", "#ece4ff"] },
  { slug: "psychology", label: "恋愛心理", icon: "🧠", colors: ["#f1ebff", "#e7f7ee"] },
  { slug: "lovetype", label: "ラブタイプ分析", icon: "🐾", colors: ["#fff2f6", "#e7f7ee"] },
];

export function columnCategory(slug: string): ColumnCategory | undefined {
  return COLUMN_CATEGORIES.find((c) => c.slug === slug);
}

export const COLUMN_RULES = {
  /** 一覧1ページあたりの件数 */
  perPage: 12,
  /** トップページに表示する最新記事数 */
  homeLatest: 6,
  /** カテゴリページを検索エンジンに登録する最低記事数（これ未満は noindex：薄いページ対策） */
  categoryIndexMin: 3,
  /** 人気記事を表示する最低件数（実測データがこれ未満なら人気記事欄は出さない） */
  popularMin: 3,
  /** 関連記事の表示数 */
  related: 4,
  /** slug の形式（英小文字・数字・ハイフン） */
  slugPattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
} as const;

/** 運営者表記（架空の人物は作らない） */
export const COLUMN_AUTHOR = {
  name: "恋のタイプ分析室 編集部",
  description:
    "MBTIとラブタイプの組み合わせから、恋愛のすれ違いや気持ちの伝え方を考察しています。記事は性格分類をもとにした編集部の考察で、心理学的な説明には出典を記載しています。",
  url: "/about/",
} as const;

/** 本番として扱うブランチ（Cloudflare Pages の本番ブランチ） */
export const PRODUCTION_BRANCH = "claude/gracious-goodall-6aoe9o";

/**
 * 公開前の記事（確認待ち・公開予約）をプレビュー表示するか。
 * - NEXT_PUBLIC_SHOW_DRAFTS=true、または開発サーバー
 * - Cloudflare Pages の本番以外のブランチ（プレビューデプロイ）
 * 本番ブランチでは常に「公開済み」だけが表示される。下書き（draft）はどこにも表示しない。
 */
export function columnPreviewEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_SHOW_DRAFTS === "true" || process.env.NODE_ENV === "development") return true;
  const branch = process.env.CF_PAGES_BRANCH;
  return !!branch && branch !== PRODUCTION_BRANCH;
}
