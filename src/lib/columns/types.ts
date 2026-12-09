import type { ColumnStatus } from "@config/columns";

export interface ColumnSource {
  title: string;
  url: string;
  /** 発行元・著者など */
  publisher?: string;
}

export interface ColumnQuality {
  passed: boolean;
  /** 100点満点（エラー -25 / 警告 -5） */
  score: number;
  checkedAt: string;
  errors: string[];
  warnings: string[];
}

/** 記事の検索意図に合わせた構成パターン（目次ラベル・要約ボックスの見せ方が変わる） */
export const COLUMN_FORMATS = ["checklist", "guide", "examples", "comparison", "qa"] as const;
export type ColumnFormat = (typeof COLUMN_FORMATS)[number];

/** content/columns/{slug}.md の frontmatter */
export interface ColumnFrontmatter {
  id: string;
  slug: string;
  title: string;
  /** 一覧カードやOGPで使う短い見出し（省略時は title） */
  shortTitle?: string;
  mainKeyword: string;
  relatedKeywords: string[];
  description: string;
  category: string;
  mbti: string[];
  loveTypes: string[];
  format: ColumnFormat;
  /** 企画時のテーマ（例: love-signs）。同テーマ×同MBTIの重複防止に使う */
  theme?: string;
  /** 冒頭の「この記事でわかること」 */
  points?: string[];
  thumbnail: string;
  thumbnailAlt: string;
  sources: ColumnSource[];
  relatedIds: string[];
  /** 本サイトへの導線。typeSlug（例: estp-lape）があれば個別ページ、無ければMBTI別一覧へ */
  cta: { typeMbti?: string; typeSlug?: string; partnerMbti?: string };
  /** 関連する有料noteのURL（公開・確認済みのときのみ表示） */
  noteUrl?: string | null;
  createdAt: string;
  publishAt?: string | null;
  publishedAt?: string | null;
  updatedAt: string;
  status: ColumnStatus;
  quality?: ColumnQuality | null;
}

export interface Column extends ColumnFrontmatter {
  body: string;
  file: string;
  /** 本文の文字数（記号・空白を除く概算） */
  length: number;
  /** 目安の読了時間（分） */
  readMinutes: number;
}

/** 一覧・検索用の軽量データ（クライアントに渡す） */
export interface ColumnSummary {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  mbti: string[];
  loveTypes: string[];
  thumbnail: string;
  thumbnailAlt: string;
  publishedAt: string;
  updatedAt: string;
  status: ColumnStatus;
  keywords: string[];
}
