import type { ArticleStatus, NoteStatus } from "@config/status";
import type { ArticleMode } from "@config/articleSections";
import type { TypeMaster } from "../master";

/** content/types/{slug}.json の型（schemas/type.schema.json と対応） */
export interface TypeContent {
  schemaVersion?: string;
  id: string;
  slug: string;
  mbti: string;
  loveTypeCode: string;
  loveTypeName: string;
  title?: string;
  description?: string;
  catchCopy?: string;
  summary?: string;
  imagePath?: string;
  imageAlt?: string;
  selfArticlePath?: string;
  partnerArticlePath?: string;
  coreTraits?: string[];
  relationshipValues?: string[];
  strengths?: string[];
  challenges?: string[];
  communicationTraits?: string[];
  compatibilityHints?: string[];
  relatedSlugs?: string[];
  noteUrl?: string | null;
  noteTitle?: string | null;
  notePrice?: number | null;
  noteStatus?: NoteStatus;
  status: ArticleStatus;
  isSample?: boolean;
  updatedAt: string;
  contentVersion: string;
}

export interface ArticleFrontmatter {
  id: string;
  mode: ArticleMode;
  contentVersion: string;
  updatedAt: string;
  title?: string;
  author?: string;
}

export interface ParsedArticle {
  frontmatter: ArticleFrontmatter;
  mode: ArticleMode;
  sections: { key: string; title: string; markdown: string }[];
}

export interface NoteLink {
  url: string;
  title: string;
  price: number | null;
}

/** ページ表示用にまとめたタイプ情報 */
export interface TypeView {
  master: TypeMaster;
  content: TypeContent | null;
  articleStatus: ArticleStatus;
  /** 記事本文を表示してよいか */
  displayable: boolean;
  /** 検索エンジンに登録してよいか（公開済み・非サンプル） */
  indexable: boolean;
  isSample: boolean;
  isDraftPreview: boolean;
  /** 実在する画像のパス（無ければ null → 代替イラスト） */
  image: string | null;
  imageAlt: string;
  /** 公開済みかつURLが正しい場合のみ */
  note: NoteLink | null;
}

/** クライアントに渡す軽量な概要（相性結果ページ等） */
export interface TypeSummary {
  slug: string;
  id: string;
  mbti: string;
  mbtiGroup: string;
  loveTypeCode: string;
  loveTypeName: string;
  label: string;
  displayable: boolean;
  isSample: boolean;
  catchCopy: string | null;
  image: string | null;
  compatibilityHints: string[];
  note: NoteLink | null;
}
