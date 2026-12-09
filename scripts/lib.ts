/** スクリプト共通処理 */
import fs from "node:fs";
import path from "node:path";
import Ajv from "ajv";
import { validateTypeContent, parseArticle, type Issue } from "../src/lib/content/validate";
import { TYPE_MASTER, getMasterById, getMasterBySlug } from "../src/lib/master";
import type { TypeContent } from "../src/lib/content/types";
import { ALL_AXES } from "../config/axes";
import { validateNotes, type NoteEntry } from "../src/lib/notes";

export const ROOT = path.resolve(__dirname, "..");
export const rel = (p: string) => path.relative(ROOT, p).replace(/\\/g, "/");
export const publicExists = (p: string) => fs.existsSync(path.join(ROOT, "public", p.replace(/^\//, "")));

export const C = {
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
};

export function printIssues(issues: Issue[]) {
  for (const i of issues) {
    const tag = i.level === "error" ? C.red("ERROR") : C.yellow("WARN ");
    console.log(`  ${tag} ${i.file ? C.dim(i.file) + " " : ""}${i.message}`);
  }
}

export function listFiles(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f));
}

export interface ScanResult {
  issues: Issue[];
  types: Map<string, TypeContent>;
  articles: { self: Set<string>; partner: Set<string> };
  /** 有料note管理データのうちエラーのない行（固有ID → 行） */
  notes: Map<string, NoteEntry>;
}

export const NOTES_FILE = path.join(ROOT, "content/notes/notes.json");

/** 有料note管理データ（content/notes/notes.json）を検証 */
export function scanNotes(): { issues: Issue[]; notes: Map<string, NoteEntry> } {
  const file = rel(NOTES_FILE);
  if (!fs.existsSync(NOTES_FILE)) return { issues: [{ level: "error", file, message: "有料noteの管理データがありません" }], notes: new Map() };
  try {
    const { entries, issues } = validateNotes(JSON.parse(fs.readFileSync(NOTES_FILE, "utf8")));
    return { notes: entries, issues: issues.map((i) => ({ level: i.level, file, message: `${i.id ? `[${i.id}] ` : ""}${i.message}` })) };
  } catch (e) {
    return { issues: [{ level: "error", file, message: `JSONの構文エラー: ${(e as Error).message}` }], notes: new Map() };
  }
}

/** content/ 全体を検証 */
export function scanContent(): ScanResult {
  const issues: Issue[] = [];
  const types = new Map<string, TypeContent>();
  const seenIds = new Map<string, string>();

  for (const file of listFiles(path.join(ROOT, "content/types"), ".json")) {
    let data: TypeContent;
    try {
      data = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      issues.push({ level: "error", file: rel(file), message: `JSONの構文エラー: ${(e as Error).message}` });
      continue;
    }
    issues.push(...validateTypeContent(data, { file: rel(file), imageExists: publicExists }));
    if (data.id) {
      const prev = seenIds.get(data.id);
      if (prev) issues.push({ level: "error", file: rel(file), message: `IDが重複しています: ${data.id}（${prev} と重複）` });
      else seenIds.set(data.id, rel(file));
    }
    const slugFromName = path.basename(file, ".json");
    if (!getMasterBySlug(slugFromName)) issues.push({ level: "error", file: rel(file), message: `ファイル名が未登録のタイプです: ${slugFromName}` });
    if (data.slug) types.set(data.slug, data);
  }

  const articles = { self: new Set<string>(), partner: new Set<string>() };
  for (const mode of ["self", "partner"] as const) {
    for (const file of listFiles(path.join(ROOT, "content/articles", mode), ".md")) {
      const slug = path.basename(file, ".md");
      const master = getMasterBySlug(slug);
      if (!master) {
        issues.push({ level: "error", file: rel(file), message: `ファイル名が未登録のタイプです: ${slug}` });
        continue;
      }
      const { article, issues: is } = parseArticle(fs.readFileSync(file, "utf8"), { file: rel(file), expectedId: master.id, expectedMode: mode });
      issues.push(...is);
      if (article) articles[mode].add(slug);
      if (!types.has(slug)) issues.push({ level: "warning", file: rel(file), message: `対応するタイプデータ content/types/${slug}.json がないため、記事は表示されません` });
    }
  }

  // 相性分析用データ
  const ajv = new Ajv({ allErrors: true, strict: false });
  for (const [name, schema] of [
    ["axes", "compatibility-axes"],
    ["scenes", "compatibility-scenes"],
    ["detailed", "compatibility-detailed"],
  ]) {
    const file = path.join(ROOT, "content/compatibility", `${name}.json`);
    try {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      const v = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "schemas", `${schema}.schema.json`), "utf8")));
      if (!v(data)) for (const e of v.errors ?? []) issues.push({ level: "error", file: rel(file), message: `${e.instancePath || "(ルート)"} ${e.message}` });
      if (name === "axes") {
        for (const [k, ax] of Object.entries<{ same: Record<string, string> }>(data.axes ?? {})) {
          const def = ALL_AXES.find((a) => a.key === k);
          if (!def) issues.push({ level: "error", file: rel(file), message: `未定義の分類軸です: ${k}` });
          else for (const p of def.poles) if (!ax.same?.[p]) issues.push({ level: "error", file: rel(file), message: `${k}.same.${p} がありません` });
        }
      }
    } catch (e) {
      issues.push({ level: "error", file: rel(file), message: `読み込めません: ${(e as Error).message}` });
    }
  }
  const n = scanNotes();
  issues.push(...n.issues);
  return { issues, types, articles, notes: n.notes };
}

export { TYPE_MASTER, getMasterById, getMasterBySlug };
