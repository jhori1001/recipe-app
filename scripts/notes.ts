/**
 * 有料note管理データ（content/notes/notes.json）をスプレッドシートとやり取りする。
 *
 *   npm run notes:export                       … reports/notes.csv に全256件を書き出す
 *   npm run notes:import -- <CSVファイル>      … 変更内容を確認するだけ（ファイルは書き換えない）
 *   npm run notes:import -- <CSVファイル> --write … 検証エラーが0件なら notes.json に反映する
 *
 * CSV の列（1行目は見出し。順不同・不要な列は省略可。id 列は必須）:
 *   id（固有ID 例: ENFP_LCRO）, mbti, loveType, loveTypeName, title, url, price, status, urlVerified, verifiedAt, memo
 * CSV に含まれる行・列だけを上書きします（含まれない行はそのまま）。
 * 空欄の title / url / verifiedAt は null、空欄の price は 500 として扱います。
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, NOTES_FILE, rel, printIssues, C } from "./lib";
import { validateNotes, isNotePurchasable, type NoteEntry, type NotesRegistry } from "../src/lib/notes";
import { NOTE_DEFAULT_PRICE } from "../config/status";

const COLUMNS = ["id", "mbti", "loveType", "loveTypeName", "title", "url", "price", "status", "urlVerified", "verifiedAt", "memo"] as const;
type Column = (typeof COLUMNS)[number];

const [cmd, ...rest] = process.argv.slice(2);
const write = rest.includes("--write");
const inputs = rest.filter((a) => !a.startsWith("--"));

const today = () => new Date().toISOString().slice(0, 10);
const readRegistry = (): NotesRegistry => JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));

function csvEscape(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** RFC 4180 準拠の最小限の CSV パーサー（引用符・改行を含むセルに対応） */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function parseBool(v: string): boolean | null {
  const s = v.trim().toLowerCase();
  if (["true", "1", "yes", "済", "確認済み"].includes(s)) return true;
  if (["false", "0", "no", "", "未", "未確認"].includes(s)) return false;
  return null;
}

if (cmd === "export") {
  const reg = readRegistry();
  const lines = [COLUMNS.join(",")].concat(reg.items.map((e) => COLUMNS.map((c) => csvEscape(e[c as keyof NoteEntry])).join(",")));
  const out = path.join(ROOT, "reports/notes.csv");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, "﻿" + lines.join("\n") + "\n");
  console.log(C.green(`${rel(out)} に ${reg.items.length} 件を書き出しました`));
} else if (cmd === "import") {
  if (inputs.length !== 1) {
    console.log("使い方: npm run notes:import -- <CSVファイル> [--write]");
    process.exit(1);
  }
  const rows = parseCsv(fs.readFileSync(path.resolve(inputs[0]), "utf8"));
  const header = (rows.shift() ?? []).map((h) => h.trim());
  const unknown = header.filter((h) => !COLUMNS.includes(h as Column));
  if (!header.includes("id")) {
    console.log(C.red("見出し行に id 列がありません"));
    process.exit(1);
  }
  if (unknown.length) console.log(C.yellow(`未対応の列は無視します: ${unknown.join(", ")}`));

  const reg = readRegistry();
  const byId = new Map(reg.items.map((e, i) => [e.id, i]));
  const inputErrors: string[] = [];
  const changed: { id: string; diff: string[]; before: NoteEntry; after: NoteEntry }[] = [];

  rows.forEach((cells, n) => {
    const get = (c: Column) => {
      const i = header.indexOf(c);
      return i < 0 ? undefined : (cells[i] ?? "").trim();
    };
    const id = (get("id") ?? "").toUpperCase().replace("-", "_");
    const idx = byId.get(id);
    if (idx == null) {
      inputErrors.push(`${n + 2}行目: 未登録の固有IDです: ${id || "(空欄)"}`);
      return;
    }
    const before = reg.items[idx];
    const after: NoteEntry = { ...before };
    for (const c of COLUMNS) {
      const v = get(c);
      if (v === undefined || c === "id") continue;
      if (c === "price") {
        const p = v === "" ? NOTE_DEFAULT_PRICE : Number(v.replace(/[,円]/g, ""));
        if (!Number.isInteger(p)) inputErrors.push(`${n + 2}行目 [${id}]: price が整数ではありません: ${v}`);
        else after.price = p;
      } else if (c === "urlVerified") {
        const b = parseBool(v);
        if (b === null) inputErrors.push(`${n + 2}行目 [${id}]: urlVerified は true / false で入力してください: ${v}`);
        else after.urlVerified = b;
      } else if (c === "title" || c === "url" || c === "verifiedAt") {
        after[c] = v === "" ? null : v;
      } else if (c === "memo" || c === "loveTypeName") {
        if (v === "") delete after[c];
        else after[c] = v;
      } else {
        (after as unknown as Record<string, string>)[c] = c === "status" ? v.toLowerCase() : v.toUpperCase();
      }
    }
    if (after.urlVerified && !before.urlVerified && !after.verifiedAt) after.verifiedAt = today();
    const diff = COLUMNS.filter((c) => JSON.stringify(before[c as keyof NoteEntry] ?? null) !== JSON.stringify(after[c as keyof NoteEntry] ?? null)).concat(
      before.verifiedAt !== after.verifiedAt && !header.includes("verifiedAt") ? ["verifiedAt"] : [],
    );
    if (diff.length) {
      reg.items[idx] = after;
      changed.push({ id, diff: [...new Set(diff)], before, after });
    }
  });

  const { issues } = validateNotes(reg);
  const changedIds = new Set(changed.map((c) => c.id));
  const relevant = issues.filter((i) => !i.id || changedIds.has(i.id));
  const errors = relevant.filter((i) => i.level === "error");

  console.log(C.bold(`\n■ 有料note管理データの取り込み（${rel(path.resolve(inputs[0]))}）`));
  console.log(`  読み込み ${rows.length} 行 / 変更 ${changed.length} 件`);
  for (const c of changed) {
    const was = isNotePurchasable(c.before);
    const now = isNotePurchasable(c.after);
    const btn = was === now ? "" : now ? C.green(" → 購入ボタンを表示") : C.yellow(" → 購入ボタンを非表示（準備中）");
    console.log(`  ${c.id}: ${c.diff.join(", ")}${btn}`);
  }
  for (const m of inputErrors) console.log(`  ${C.red("ERROR")} ${m}`);
  if (relevant.length) printIssues(relevant.map((i) => ({ level: i.level, message: `${i.id ? `[${i.id}] ` : ""}${i.message}` })));

  if (inputErrors.length || errors.length) {
    console.log(C.red(`\n  エラーがあるため反映しません（エラー ${inputErrors.length + errors.length}件）\n`));
    process.exit(1);
  }
  if (!changed.length) {
    console.log("\n  変更はありません\n");
  } else if (!write) {
    console.log(C.yellow("\n  確認のみ（ファイルは変更していません）。反映するには末尾に --write を付けて再実行してください\n"));
  } else {
    reg.updatedAt = today();
    fs.writeFileSync(NOTES_FILE, JSON.stringify(reg, null, 2) + "\n");
    console.log(C.green(`\n  ${rel(NOTES_FILE)} に ${changed.length} 件を反映しました。サイトへの反映には再ビルドが必要です\n`));
  }
} else {
  console.log("使い方: npm run notes:export / npm run notes:import -- <CSVファイル> [--write]");
  process.exit(1);
}
