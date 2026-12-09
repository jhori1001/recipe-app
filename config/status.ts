/** 無料記事・有料noteの制作状況（別々に管理） */

export const ARTICLE_STATUSES = ["unproduced", "produced", "reviewed", "published"] as const;
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];
export const ARTICLE_STATUS_LABEL: Record<ArticleStatus, string> = {
  unproduced: "未制作",
  produced: "制作済み",
  reviewed: "確認済み",
  published: "公開済み",
};

export const NOTE_STATUSES = ["unproduced", "produced", "url_registered", "published"] as const;
export type NoteStatus = (typeof NOTE_STATUSES)[number];
export const NOTE_STATUS_LABEL: Record<NoteStatus, string> = {
  unproduced: "未制作",
  produced: "制作済み",
  url_registered: "URL登録済み",
  published: "公開済み",
};

/** 有料noteの標準販売価格（円） */
export const NOTE_DEFAULT_PRICE = 500;

/** note管理データの固有ID形式（例: ENFP_LCRO）。サイト内のタイプID（ENFP-LCRO）とは区切り文字が異なる */
export const NOTE_ID_PATTERN = /^[A-Z]{4}_[A-Z]{4}$/;

/** note の URL 形式（https://note.com/ユーザー名/n/記事ID） */
export const NOTE_URL_PATTERN = /^https:\/\/note\.com\/[A-Za-z0-9_\-]+\/n\/[A-Za-z0-9]+\/?(\?.*)?$/;

/** 現在のコンテンツデータ仕様バージョン（CONTENT_SCHEMA.md と一致させる） */
export const CONTENT_SCHEMA_VERSION = "1.0.0";
