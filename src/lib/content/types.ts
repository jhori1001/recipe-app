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
  /** @deprecated 有料noteは content/notes/notes.json で管理（この値はサイトに使われない） */
  noteUrl?: string | null;
  /** @deprecated 同上 */
  noteTitle?: string | null;
  /** @deprecated 同上 */
  notePrice?: number | null;
  /** @deprecated 同上 */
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

/** 購入ボタンを表示してよい有料note（content/notes/notes.json の1行から生成） */
export interface NoteLink {
  /** 管理データの固有ID（例: ENFP_LCRO）。クリック計測のキー */
  id: string;
  url: string;
  title: string;
  price: number;
}

/** 人物（MBTI）と動物（ラブタイプ）を並べて見せるための画像 */
export interface PairImages {
  /** 人物2人の大きい絵 */
  hero: string;
  /** 人物2人の丸用の絵 */
  thumb: string;
  /** 背景なしの動物 */
  character: string;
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
  /** 人物と動物の画像がそろっているときだけ入る */
  pair: PairImages | null;
  /** 管理データで「公開済み・URL確認済み・URL形式が正しい」場合のみ。それ以外は null（有料記事準備中） */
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
  pair: PairImages | null;
  compatibilityHints: string[];
  note: NoteLink | null;
}
