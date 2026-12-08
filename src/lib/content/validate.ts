/**
 * コンテンツデータの検証（ビルド時の読み込み・取り込みスクリプト・テストで共通利用）。
 */
import Ajv, { type ErrorObject } from "ajv";
import addFormats from "ajv-formats";
import matter from "gray-matter";
import typeSchema from "../../../schemas/type.schema.json";
import articleSchema from "../../../schemas/article-frontmatter.schema.json";
import { getMasterById, makeId, makeSlug } from "../master";
import { loveTypeByCode } from "@config/loveTypes";
import { ARTICLE_SECTIONS, type ArticleMode } from "@config/articleSections";
import { NOTE_URL_PATTERN } from "@config/status";
import type { TypeContent, ArticleFrontmatter, ParsedArticle } from "./types";

export interface Issue {
  level: "error" | "warning";
  file?: string;
  message: string;
}

const ajv = new Ajv({ allErrors: true, strict: false, useDefaults: false });
addFormats(ajv);
const validateTypeSchema = ajv.compile(typeSchema);
const validateArticleSchema = ajv.compile(articleSchema);

function ajvMessages(errors: ErrorObject[] | null | undefined): string[] {
  return (errors ?? [])
    .filter((e) => e.keyword !== "if")
    .map((e) => {
      const where = e.instancePath || "(ルート)";
      if (e.keyword === "required") return `必須項目がありません: ${(e.params as { missingProperty: string }).missingProperty}`;
      if (e.keyword === "additionalProperties") return `未定義の項目です: ${(e.params as { additionalProperty: string }).additionalProperty}`;
      if (e.keyword === "enum") return `${where} は許可された値ではありません（${(e.params as { allowedValues: unknown[] }).allowedValues.join(", ")}）`;
      return `${where} ${e.message}`;
    });
}

export interface ValidateTypeOptions {
  file?: string;
  /** 画像の存在確認（public/ からの相対パスを受け取る） */
  imageExists?: (publicPath: string) => boolean;
}

export function validateTypeContent(data: unknown, opts: ValidateTypeOptions = {}): Issue[] {
  const file = opts.file;
  const issues: Issue[] = [];
  const err = (message: string) => issues.push({ level: "error", file, message });
  const warn = (message: string) => issues.push({ level: "warning", file, message });

  if (!validateTypeSchema(data)) {
    ajvMessages(validateTypeSchema.errors).forEach(err);
  }
  if (typeof data !== "object" || data === null) return issues;
  const d = data as Partial<TypeContent>;

  // タイプコードの整合性
  if (d.id && !getMasterById(d.id)) err(`未登録のタイプIDです: ${d.id}`);
  if (d.mbti && d.loveTypeCode) {
    const expectedId = makeId(d.mbti, d.loveTypeCode);
    const expectedSlug = makeSlug(d.mbti, d.loveTypeCode);
    if (d.id && d.id !== expectedId) err(`id が mbti/loveTypeCode と一致しません（期待値: ${expectedId}）`);
    if (d.slug && d.slug !== expectedSlug) err(`slug が mbti/loveTypeCode と一致しません（期待値: ${expectedSlug}）`);
    const lt = loveTypeByCode(d.loveTypeCode);
    if (lt && d.loveTypeName && lt.name !== d.loveTypeName) err(`loveTypeName が loveTypeCode と一致しません（期待値: ${lt.name}）`);
  }
  if (file && d.slug && !file.replace(/\\/g, "/").endsWith(`/${d.slug}.json`) && file.endsWith(".json") && file.includes("content/types")) {
    err(`ファイル名は ${d.slug}.json にしてください`);
  }

  // note
  if (d.noteUrl) {
    if (!NOTE_URL_PATTERN.test(d.noteUrl)) err(`noteUrl の形式が正しくありません（https://note.com/ユーザー名/n/記事ID）: ${d.noteUrl}`);
  }
  if (d.noteStatus === "published" && !d.noteUrl) err("noteStatus が published ですが noteUrl がありません");
  if (d.noteUrl && (!d.noteStatus || d.noteStatus === "unproduced" || d.noteStatus === "produced")) {
    warn("noteUrl が設定されていますが noteStatus が url_registered / published ではありません（購入ボタンは表示されません）");
  }

  // 画像
  if (d.imagePath && opts.imageExists && !opts.imageExists(d.imagePath)) {
    warn(`画像ファイルが見つかりません: public${d.imagePath}（代替イラストを表示します）`);
  }
  if (d.status === "published" && d.isSample) err("サンプル記事（isSample: true）は status を published にできません");

  // 関連タイプ
  for (const s of d.relatedSlugs ?? []) {
    if (!getMasterById(s.toUpperCase())) err(`relatedSlugs に未登録のタイプがあります: ${s}`);
  }
  return issues;
}

/** Markdown記事を「## 見出し」ごとに分割し、定義済みセクションへ割り当てる */
export function parseArticle(raw: string, opts: { file?: string; expectedId?: string; expectedMode?: ArticleMode } = {}): { article: ParsedArticle | null; issues: Issue[] } {
  const file = opts.file;
  const issues: Issue[] = [];
  const err = (message: string) => issues.push({ level: "error", file, message });
  const warn = (message: string) => issues.push({ level: "warning", file, message });

  let parsed: matter.GrayMatterFile<string>;
  try {
    parsed = matter(raw);
  } catch (e) {
    err(`先頭の YAML（frontmatter）を読み込めません: ${(e as Error).message}`);
    return { article: null, issues };
  }
  const fm = { ...parsed.data } as Record<string, unknown>;
  // YAML が日付を Date 型にするため文字列へ戻す
  for (const k of ["updatedAt"]) if (fm[k] instanceof Date) fm[k] = (fm[k] as Date).toISOString().slice(0, 10);
  if (typeof fm.contentVersion === "number") fm.contentVersion = String(fm.contentVersion);

  if (!validateArticleSchema(fm)) ajvMessages(validateArticleSchema.errors).forEach(err);
  const front = fm as unknown as ArticleFrontmatter;
  if (front.id && !getMasterById(front.id)) err(`未登録のタイプIDです: ${front.id}`);
  if (opts.expectedId && front.id && front.id !== opts.expectedId) err(`id がファイル名と一致しません（期待値: ${opts.expectedId}）`);
  if (opts.expectedMode && front.mode && front.mode !== opts.expectedMode) err(`mode がディレクトリと一致しません（期待値: ${opts.expectedMode}）`);
  const mode: ArticleMode = front.mode === "partner" ? "partner" : "self";
  const defs = ARTICLE_SECTIONS[mode];

  // 見出しで分割
  const lines = parsed.content.replace(/\r\n/g, "\n").split("\n");
  const sections: { title: string; body: string[] }[] = [];
  const preface: string[] = [];
  let inCode = false;
  for (const line of lines) {
    if (/^```/.test(line)) inCode = !inCode;
    const m = !inCode && line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (m && !line.startsWith("###")) {
      sections.push({ title: m[1].trim(), body: [] });
    } else if (sections.length) {
      sections[sections.length - 1].body.push(line);
    } else {
      preface.push(line);
    }
  }
  if (preface.join("").trim()) warn("最初の「## 見出し」より前の文章は表示されません");
  if (/^#\s/m.test(preface.join("\n"))) warn("「# 見出し1」は使わないでください（ページ側で自動表示します）");

  const result: ParsedArticle["sections"] = [];
  const seen = new Set<string>();
  for (const s of sections) {
    const def = defs.find((d) => d.title === s.title);
    if (!def) {
      err(`未定義の見出しです: 「## ${s.title}」（使用できる見出し: ${defs.map((d) => d.title).join(" / ")}）`);
      continue;
    }
    if (seen.has(def.key)) {
      err(`見出しが重複しています: 「## ${s.title}」`);
      continue;
    }
    seen.add(def.key);
    const body = s.body.join("\n").trim();
    const chars = body.replace(/[\s#>*\-_`]/g, "").length;
    if (!body) err(`「${s.title}」の本文が空です`);
    else if (chars < def.minChars) warn(`「${s.title}」が短めです（${chars}文字 / 目安 ${def.minChars}〜${def.maxChars}文字）`);
    else if (chars > def.maxChars) warn(`「${s.title}」が長めです（${chars}文字 / 目安 ${def.minChars}〜${def.maxChars}文字）`);
    if (def.listItems) {
      const n = body.split("\n").filter((l) => /^\s*(\d+\.|[-*])\s+/.test(l)).length;
      if (n !== def.listItems) warn(`「${s.title}」の箇条書きは${def.listItems}件にしてください（現在 ${n}件）`);
    }
    if (/<script|<iframe|javascript:/i.test(body)) err(`「${s.title}」に使用できないHTMLが含まれています`);
    result.push({ key: def.key, title: def.title, markdown: body });
  }
  for (const d of defs) if (d.required && !seen.has(d.key)) err(`必須の見出しがありません: 「## ${d.title}」`);

  // 定義順に並べ替え
  result.sort((a, b) => defs.findIndex((d) => d.key === a.key) - defs.findIndex((d) => d.key === b.key));
  const hasError = issues.some((i) => i.level === "error");
  return { article: hasError ? null : { frontmatter: front, mode, sections: result }, issues };
}

export function isValidNoteUrl(url: string | null | undefined): boolean {
  return !!url && NOTE_URL_PATTERN.test(url);
}
