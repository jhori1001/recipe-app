/**
 * ビルド時（サーバー側）にファイルシステムからコンテンツを読み込む。
 * content/ にファイルを追加するだけでサイトに反映されます（プログラム修正不要）。
 */
import fs from "node:fs";
import path from "node:path";
import { SITE } from "@config/site";
import { TYPE_MASTER, getMasterBySlug, type TypeMaster } from "../master";
import { validateTypeContent, parseArticle, isValidNoteUrl, type Issue } from "./validate";
import type { TypeContent, ParsedArticle, TypeView, TypeSummary } from "./types";
import type { ArticleMode } from "@config/articleSections";

export const ROOT = process.cwd();
export const CONTENT_DIR = path.join(ROOT, "content");
export const PUBLIC_DIR = path.join(ROOT, "public");

export function publicFileExists(publicPath: string): boolean {
  const p = path.join(PUBLIC_DIR, publicPath.replace(/^\//, ""));
  return p.startsWith(PUBLIC_DIR) && fs.existsSync(p);
}

export function typeJsonPath(slug: string): string {
  return path.join(CONTENT_DIR, "types", `${slug}.json`);
}

export function articlePath(slug: string, mode: ArticleMode, content?: TypeContent | null): string {
  const custom = mode === "self" ? content?.selfArticlePath : content?.partnerArticlePath;
  return path.join(ROOT, custom ?? `content/articles/${mode}/${slug}.md`);
}

const cache = new Map<string, { content: TypeContent | null; issues: Issue[] }>();

export function loadTypeContent(slug: string): { content: TypeContent | null; issues: Issue[] } {
  const hit = cache.get(slug);
  if (hit) return hit;
  const file = typeJsonPath(slug);
  let result: { content: TypeContent | null; issues: Issue[] };
  if (!fs.existsSync(file)) {
    result = { content: null, issues: [] };
  } else {
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      const issues = validateTypeContent(data, { file: path.relative(ROOT, file), imageExists: publicFileExists });
      const ok = !issues.some((i) => i.level === "error");
      if (!ok) console.warn(`[content] ${path.relative(ROOT, file)} にエラーがあるため「準備中」として扱います:\n  ${issues.map((i) => i.message).join("\n  ")}`);
      result = { content: ok ? (data as TypeContent) : null, issues };
    } catch (e) {
      const issues: Issue[] = [{ level: "error", file, message: `JSONを読み込めません: ${(e as Error).message}` }];
      console.warn(`[content] ${issues[0].message} (${file})`);
      result = { content: null, issues };
    }
  }
  cache.set(slug, result);
  return result;
}

export function loadArticle(slug: string, mode: ArticleMode): ParsedArticle | null {
  const master = getMasterBySlug(slug);
  if (!master) return null;
  const { content } = loadTypeContent(slug);
  const file = articlePath(slug, mode, content);
  if (!fs.existsSync(file)) return null;
  const { article, issues } = parseArticle(fs.readFileSync(file, "utf8"), {
    file: path.relative(ROOT, file),
    expectedId: master.id,
    expectedMode: mode,
  });
  if (!article) console.warn(`[content] ${path.relative(ROOT, file)} にエラーがあるため表示しません:\n  ${issues.map((i) => i.message).join("\n  ")}`);
  return article;
}

function buildView(master: TypeMaster): TypeView {
  const { content } = loadTypeContent(master.slug);
  const status = content?.status ?? "unproduced";
  const isSample = !!content?.isSample;
  const published = status === "published";
  const previewable = status === "produced" || status === "reviewed";
  const displayable = !!content && (published || isSample || (SITE.showDrafts && previewable));
  const image = content?.imagePath && publicFileExists(content.imagePath) ? content.imagePath : null;
  const noteVisible = !!content && content.noteStatus === "published" && isValidNoteUrl(content.noteUrl);
  return {
    master,
    content,
    articleStatus: status,
    displayable,
    indexable: displayable && published && !isSample,
    isSample,
    isDraftPreview: displayable && !published && !isSample,
    image,
    imageAlt: content?.imageAlt ?? `${master.label}のイメージイラスト`,
    note: noteVisible
      ? { url: content!.noteUrl as string, title: content!.noteTitle ?? `${master.label}の恋愛攻略note`, price: content!.notePrice ?? null }
      : null,
  };
}

export function getTypeView(slug: string): TypeView | null {
  const master = getMasterBySlug(slug);
  return master ? buildView(master) : null;
}

export function getAllTypeViews(): TypeView[] {
  return TYPE_MASTER.map(buildView);
}

export function toSummary(v: TypeView): TypeSummary {
  return {
    slug: v.master.slug,
    id: v.master.id,
    mbti: v.master.mbti,
    mbtiGroup: v.master.mbtiGroup,
    loveTypeCode: v.master.loveTypeCode,
    loveTypeName: v.master.loveTypeName,
    label: v.master.label,
    displayable: v.displayable,
    isSample: v.isSample,
    catchCopy: v.displayable ? v.content?.catchCopy ?? null : null,
    image: v.image,
    compatibilityHints: v.displayable ? v.content?.compatibilityHints ?? [] : [],
    note: v.note,
  };
}

export function getAllSummaries(): TypeSummary[] {
  return getAllTypeViews().map(toSummary);
}

/** 関連タイプ：指定があればそれを、無ければ同じMBTI・同じラブタイプから決定的に選ぶ */
export function getRelated(view: TypeView, limit = 6): TypeView[] {
  const explicit = (view.content?.relatedSlugs ?? []).map(getTypeView).filter((v): v is TypeView => !!v);
  if (explicit.length) return explicit.slice(0, limit);
  const all = getAllTypeViews().filter((v) => v.master.slug !== view.master.slug);
  const sameMbti = all.filter((v) => v.master.mbti === view.master.mbti);
  const sameLove = all.filter((v) => v.master.loveTypeCode === view.master.loveTypeCode);
  const pick = (arr: TypeView[], n: number) => {
    const ready = arr.filter((v) => v.displayable);
    const rest = arr.filter((v) => !v.displayable);
    return [...ready, ...rest].slice(0, n);
  };
  return [...pick(sameMbti, limit / 2), ...pick(sameLove, limit / 2)];
}

/** そのモードの記事が存在し、正しく読み込めるか（noindex・サイトマップ判定用） */
export function hasArticle(slug: string, mode: ArticleMode): boolean {
  return loadArticle(slug, mode) != null;
}

/** 公開済み（購入ボタンを表示してよい）noteだけを slug → note で返す */
export function publishedNotes(): Record<string, import("./types").NoteLink> {
  const out: Record<string, import("./types").NoteLink> = {};
  for (const v of getAllTypeViews()) if (v.note) out[v.master.slug] = v.note;
  return out;
}
