/**
 * note のクリエイターページから公開済み記事を読み込み、タイトル先頭の「MBTI×ラブタイプ名」で
 * content/notes/notes.json の該当行に URL・タイトル・価格を登録する。
 *
 *   npm run notes:sync -- <noteユーザー名>          … 対応づけ結果を表示するだけ
 *   npm run notes:sync -- <noteユーザー名> --write  … notes.json に反映（公開済み・URL確認済みにする）
 *
 * タイトル例: 「INFJ（提唱者）×ボス猫の本命になりたいあなたへ｜…」→ INFJ_LCRO
 * 対応づけできない記事・同じタイプが重複する記事は登録せずに一覧表示する。
 */
import fs from "node:fs";
import { NOTES_FILE, C } from "./lib";
import { validateNotes, type NotesRegistry } from "../src/lib/notes";

type Content = { name: string; noteUrl: string; price: number; status: string };

const args = process.argv.slice(2);
const user = args.find((a) => !a.startsWith("--"));
const write = args.includes("--write");
if (!user) {
  console.error("使い方: npm run notes:sync -- <noteユーザー名> [--write]");
  process.exit(1);
}

async function fetchAll(): Promise<Content[]> {
  const out: Content[] = [];
  for (let page = 1; page <= 100; page++) {
    const res = await fetch(`https://note.com/api/v2/creators/${encodeURIComponent(user!)}/contents?kind=note&page=${page}`, {
      headers: { "user-agent": "Mozilla/5.0 (notes-sync)" },
    });
    if (!res.ok) throw new Error(`note API ${res.status}（page ${page}）`);
    const j = (await res.json()) as { data: { contents: Content[]; isLastPage: boolean } };
    out.push(...j.data.contents);
    if (j.data.isLastPage) break;
  }
  return out;
}

const normalize = (name: string) =>
  name
    .trim()
    .replace(/^([A-Z]{4})\s*[（(][^）)]*[）)]/, "$1")
    .replace(/^([A-Z]{4})\s*[xX✕×]\s*/, "$1×");

async function main() {
  const reg: NotesRegistry = JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
  const keys = reg.items.map((i) => [`${i.mbti}×${i.loveTypeName}`, i] as const).sort((a, b) => b[0].length - a[0].length);
  const contents = (await fetchAll()).filter((c) => c.status === "published");
  const matched = new Map<string, Content>();
  const unmatched: string[] = [];
  const dup: string[] = [];
  for (const c of contents) {
    const hit = keys.find(([k]) => normalize(c.name).startsWith(k));
    if (!hit) unmatched.push(c.name);
    else if (matched.has(hit[1].id)) dup.push(`${hit[1].id}: ${c.name}`);
    else matched.set(hit[1].id, c);
  }
  let changed = 0;
  const today = new Date().toISOString().slice(0, 10);
  for (const i of reg.items) {
    const c = matched.get(i.id);
    if (!c) continue;
    if (i.url === c.noteUrl && i.title === c.name.trim() && i.price === c.price && i.status === "published") continue;
    Object.assign(i, { title: c.name.trim(), url: c.noteUrl, price: c.price, status: "published", urlVerified: true, verifiedAt: today });
    changed++;
  }
  console.log(`note記事 ${contents.length}件 / 対応づけ ${matched.size}件 / 新規・更新 ${changed}件`);
  unmatched.forEach((n) => console.log(`${C.yellow("対応づけできず")} ${n}`));
  dup.forEach((n) => console.log(`${C.yellow("重複（先の1件のみ採用）")} ${n}`));
  const errors = validateNotes(reg).issues.filter((x) => x.level === "error");
  if (errors.length) {
    errors.forEach((e) => console.log(`${C.red("エラー")} ${e.id ?? ""} ${e.message}`));
    process.exit(1);
  }
  if (write && changed) {
    reg.updatedAt = today;
    fs.writeFileSync(NOTES_FILE, JSON.stringify(reg, null, 2) + "\n");
    console.log(`${C.green("notes.json に反映しました")}`);
  } else if (!write) console.log("（確認のみ。反映するには --write）");
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
