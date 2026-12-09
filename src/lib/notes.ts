/**
 * 有料note記事の管理データ（content/notes/notes.json）の検証と表示判定。
 * ビルド時のローダー・検証スクリプト・CSV取り込み・テストで共通利用する（ファイル読み込みは行わない）。
 *
 * 購入ボタンを表示する条件（すべて満たす場合のみ）:
 *   - status が "published"（公開済み）
 *   - urlVerified が true（URLを開いて記事・価格を確認済み）
 *   - url が https://note.com/ユーザー名/n/記事ID の形式
 *   - title が設定されている
 *   - その行に検証エラーがない
 * それ以外はすべて「有料記事準備中」として扱う。
 */
import Ajv from "ajv";
import notesSchema from "../../schemas/notes.schema.json";
import { NOTE_URL_PATTERN, NOTE_DEFAULT_PRICE, type NoteStatus } from "@config/status";
import { loveTypeByCode } from "@config/loveTypes";
import { TYPE_MASTER, getMaster, noteIdOf } from "./master";
import type { NoteLink } from "./content/types";

export interface NoteEntry {
  /** 固有ID（例: ENFP_LCRO） */
  id: string;
  mbti: string;
  /** ラブタイプのコード（例: LCRO） */
  loveType: string;
  loveTypeName?: string;
  title: string | null;
  url: string | null;
  price: number;
  status: NoteStatus;
  urlVerified: boolean;
  verifiedAt?: string | null;
  memo?: string;
}

export interface NotesRegistry {
  $schema?: string;
  schemaVersion: string;
  updatedAt: string;
  note?: string;
  items: NoteEntry[];
}

export interface NoteIssue {
  level: "error" | "warning";
  /** 行の固有ID（ファイル全体の問題なら undefined） */
  id?: string;
  message: string;
}

const ajv = new Ajv({ allErrors: true, strict: false });
const validateSchema = ajv.compile(notesSchema);

export function isValidNoteUrl(url: string | null | undefined): boolean {
  return !!url && NOTE_URL_PATTERN.test(url);
}

/** 1行が購入ボタンの表示条件を満たすか（行の検証エラーは別途 validateNotes で判定） */
export function isNotePurchasable(e: Pick<NoteEntry, "status" | "urlVerified" | "url" | "title">): boolean {
  return e.status === "published" && e.urlVerified === true && isValidNoteUrl(e.url) && !!e.title?.trim();
}

/**
 * 管理データ全体を検証する。
 * 戻り値の entries には「エラーのない行」だけが入る（エラーのある行は準備中扱い）。
 */
export function validateNotes(data: unknown): { entries: Map<string, NoteEntry>; issues: NoteIssue[] } {
  const issues: NoteIssue[] = [];
  const entries = new Map<string, NoteEntry>();
  const err = (message: string, id?: string) => issues.push({ level: "error", id, message });
  const warn = (message: string, id?: string) => issues.push({ level: "warning", id, message });

  const items = (data as { items?: unknown })?.items;
  if (typeof data !== "object" || data === null || !Array.isArray(items)) {
    err("items（配列）がありません");
    return { entries, issues };
  }

  // スキーマ違反を行ごとに振り分ける
  const badRows = new Set<number>();
  if (!validateSchema(data)) {
    for (const e of validateSchema.errors ?? []) {
      const m = /^\/items\/(\d+)/.exec(e.instancePath);
      const row = m ? Number(m[1]) : null;
      const id = row != null ? String((items[row] as { id?: unknown })?.id ?? `${row + 1}行目`) : undefined;
      if (row != null) badRows.add(row);
      const where = row != null ? e.instancePath.replace(/^\/items\/\d+\/?/, "") || "(行)" : e.instancePath || "(ルート)";
      const detail =
        e.keyword === "required"
          ? `必須項目がありません: ${(e.params as { missingProperty: string }).missingProperty}`
          : e.keyword === "additionalProperties"
            ? `未定義の項目です: ${(e.params as { additionalProperty: string }).additionalProperty}`
            : e.keyword === "enum"
              ? `${where} は許可された値ではありません（${(e.params as { allowedValues: unknown[] }).allowedValues.join(", ")}）`
              : `${where} ${e.message}`;
      err(detail, id);
    }
  }

  const seen = new Set<string>();
  items.forEach((raw, row) => {
    const e = raw as NoteEntry;
    const id = typeof e?.id === "string" ? e.id : `${row + 1}行目`;
    let ok = !badRows.has(row);
    const rowErr = (m: string) => {
      ok = false;
      err(m, id);
    };
    if (typeof e !== "object" || e === null) return;

    if (seen.has(id)) rowErr(`固有IDが重複しています: ${id}`);
    seen.add(id);
    if (typeof e.mbti === "string" && typeof e.loveType === "string") {
      const master = getMaster(e.mbti, e.loveType);
      if (!master) rowErr(`未登録のタイプです: ${e.mbti} × ${e.loveType}`);
      else if (id !== noteIdOf(master.id)) rowErr(`固有IDが mbti/loveType と一致しません（期待値: ${noteIdOf(master.id)}）`);
      const lt = loveTypeByCode(e.loveType);
      if (lt && e.loveTypeName && lt.name !== e.loveTypeName) rowErr(`loveTypeName が loveType と一致しません（期待値: ${lt.name}）`);
    }
    if (e.url && !isValidNoteUrl(e.url)) rowErr(`url の形式が正しくありません（https://note.com/ユーザー名/n/記事ID）: ${e.url}`);
    if (e.status === "published" && !e.url) rowErr("status が published ですが url がありません");
    if (e.status === "published" && !e.title?.trim()) rowErr("status が published ですが title がありません");
    if (e.urlVerified === true && !e.url) rowErr("urlVerified が true ですが url がありません");

    if (ok) {
      if (e.status === "published" && e.urlVerified !== true) warn("公開済みですが URL 未確認（urlVerified: false）のため、購入ボタンは表示されません", id);
      if (e.url && (e.status === "unproduced" || e.status === "produced")) warn("url が登録されていますが status が url_registered / published ではありません（購入ボタンは表示されません）", id);
      entries.set(id, e);
    }
  });

  const missing = TYPE_MASTER.filter((m) => !seen.has(noteIdOf(m.id)));
  if (missing.length) warn(`管理データに無いタイプが ${missing.length} 件あります（準備中として表示）: ${missing.slice(0, 5).map((m) => noteIdOf(m.id)).join(", ")}${missing.length > 5 ? " ほか" : ""}`);

  return { entries, issues };
}

/** 購入ボタンを表示してよい行だけを サイト内タイプID（ENFP-LCRO）→ NoteLink で返す */
export function purchasableNotes(entries: Map<string, NoteEntry>): Map<string, NoteLink> {
  const out = new Map<string, NoteLink>();
  for (const m of TYPE_MASTER) {
    const e = entries.get(noteIdOf(m.id));
    if (e && isNotePurchasable(e)) out.set(m.id, { id: e.id, url: e.url as string, title: (e.title as string).trim(), price: e.price });
  }
  return out;
}

/** 全256件の空の管理データ（初期化・不足行の補完用） */
export function emptyEntry(typeId: string): NoteEntry {
  const m = TYPE_MASTER.find((t) => t.id === typeId)!;
  return {
    id: noteIdOf(m.id),
    mbti: m.mbti,
    loveType: m.loveTypeCode,
    loveTypeName: m.loveTypeName,
    title: null,
    url: null,
    price: NOTE_DEFAULT_PRICE,
    status: "unproduced",
    urlVerified: false,
    verifiedAt: null,
  };
}
