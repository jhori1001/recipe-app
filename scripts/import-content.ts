/**
 * ChatGPT で作成した JSON・Markdown を一括で取り込む。
 *
 *   npm run content:import -- <ファイルまたはフォルダ ...> [--dry-run] [--yes] [--skip-existing]
 *
 * 取り込めるファイル:
 *   - *.json : タイプデータ1件、タイプデータの配列、または { "types": [...] }
 *   - *.md   : 無料記事（先頭の YAML に id と mode が必要）
 *
 * チェック内容: 重複ID / 未登録タイプ / 必須項目の欠損 / 不正なタイプコード / 画像ファイルの存在 /
 *              note URL の形式 / 記事の見出し構成 / 既存データの上書き前確認
 * エラーが1件でもあるファイルは取り込みません。
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import matter from "gray-matter";
import { validateTypeContent, parseArticle, type Issue } from "../src/lib/content/validate";
import { ROOT, rel, publicExists, printIssues, C, getMasterById } from "./lib";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const yesAll = args.includes("--yes");
const skipExisting = args.includes("--skip-existing");
const inputs = args.filter((a) => !a.startsWith("--"));

if (!inputs.length) {
  console.log("使い方: npm run content:import -- <ファイルまたはフォルダ ...> [--dry-run] [--yes] [--skip-existing]");
  process.exit(1);
}

function collect(p: string): string[] {
  const abs = path.resolve(p);
  if (!fs.existsSync(abs)) {
    console.log(C.red(`見つかりません: ${p}`));
    return [];
  }
  if (fs.statSync(abs).isDirectory()) return fs.readdirSync(abs).flatMap((f) => collect(path.join(abs, f)));
  return /\.(json|md)$/i.test(abs) ? [abs] : [];
}

interface Planned {
  source: string;
  dest: string;
  content: string;
  label: string;
  issues: Issue[];
}

const files = inputs.flatMap(collect);
const planned: Planned[] = [];
const batchKeys = new Map<string, string>();

for (const file of files) {
  const src = rel(file);
  if (file.toLowerCase().endsWith(".json")) {
    let data: unknown;
    try {
      data = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      planned.push({ source: src, dest: "", content: "", label: src, issues: [{ level: "error", file: src, message: `JSONの構文エラー: ${(e as Error).message}` }] });
      continue;
    }
    const list: unknown[] = Array.isArray(data) ? data : data && typeof data === "object" && Array.isArray((data as { types?: unknown[] }).types) ? (data as { types: unknown[] }).types : [data];
    list.forEach((item, idx) => {
      const where = list.length > 1 ? `${src}[${idx}]` : src;
      const issues = validateTypeContent(item, { file: where, imageExists: publicExists });
      const d = item as { slug?: string; id?: string };
      const key = `type:${d.id}`;
      if (d.id && batchKeys.has(key)) issues.push({ level: "error", file: where, message: `取り込みデータ内でIDが重複しています: ${d.id}（${batchKeys.get(key)}）` });
      else if (d.id) batchKeys.set(key, where);
      const slug = d.slug ?? "";
      planned.push({ source: where, dest: path.join(ROOT, "content/types", `${slug}.json`), content: JSON.stringify(item, null, 2) + "\n", label: `タイプデータ ${d.id ?? "?"}`, issues });
    });
  } else {
    const raw = fs.readFileSync(file, "utf8");
    let fm: { id?: string; mode?: string } = {};
    try {
      fm = matter(raw).data as typeof fm;
    } catch {
      /* parseArticle がエラーにする */
    }
    const { issues } = parseArticle(raw, { file: src });
    const master = fm.id ? getMasterById(String(fm.id)) : undefined;
    if (fm.id && !master) issues.push({ level: "error", file: src, message: `未登録のタイプIDです: ${fm.id}` });
    const mode = fm.mode === "partner" ? "partner" : "self";
    const key = `article:${fm.id}:${mode}`;
    if (fm.id && batchKeys.has(key)) issues.push({ level: "error", file: src, message: `取り込みデータ内で同じ記事が重複しています: ${fm.id} (${mode})（${batchKeys.get(key)}）` });
    else if (fm.id) batchKeys.set(key, src);
    planned.push({
      source: src,
      dest: master ? path.join(ROOT, "content/articles", mode, `${master.slug}.md`) : "",
      content: raw.replace(/\r\n/g, "\n"),
      label: `${mode === "self" ? "自己分析記事" : "相手理解記事"} ${fm.id ?? "?"}`,
      issues,
    });
  }
}

async function main() {
  console.log(C.bold(`\n■ 取り込み対象: ${planned.length}件${dryRun ? "（確認のみ・書き込みなし）" : ""}\n`));
  const rl = process.stdin.isTTY && !yesAll && !dryRun ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  let ok = 0, skipped = 0, failed = 0, overwritten = 0;

  for (const p of planned) {
    const errors = p.issues.filter((i) => i.level === "error");
    if (errors.length || !p.dest) {
      failed++;
      console.log(`${C.red("✗")} ${p.label} ${C.dim(p.source)}`);
      printIssues(p.issues);
      continue;
    }
    const exists = fs.existsSync(p.dest);
    if (exists && fs.readFileSync(p.dest, "utf8") === p.content) {
      skipped++;
      console.log(`${C.dim("=")} ${p.label} ${C.dim("変更なし")}`);
      continue;
    }
    if (exists) {
      if (skipExisting) {
        skipped++;
        console.log(`${C.yellow("-")} ${p.label} ${C.dim(`既存のためスキップ: ${rel(p.dest)}`)}`);
        continue;
      }
      if (!yesAll && !dryRun) {
        if (!rl) {
          skipped++;
          console.log(`${C.yellow("-")} ${p.label} 既存ファイルがあります（上書きするには --yes を付けて実行）: ${rel(p.dest)}`);
          continue;
        }
        const ans = (await rl.question(`${C.yellow("?")} ${rel(p.dest)} は既に存在します。上書きしますか？ [y/N] `)).trim().toLowerCase();
        if (ans !== "y" && ans !== "yes") {
          skipped++;
          continue;
        }
      }
      overwritten++;
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(p.dest), { recursive: true });
      fs.writeFileSync(p.dest, p.content);
    }
    ok++;
    console.log(`${C.green("✓")} ${p.label} → ${rel(p.dest)}${exists ? C.yellow("（上書き）") : ""}`);
    printIssues(p.issues);
  }
  rl?.close();
  console.log(`\n  ${dryRun ? "取り込み可能" : "取り込み"} ${ok}件（うち上書き ${overwritten}件） / スキップ ${skipped}件 / ${failed ? C.red(`エラー ${failed}件`) : "エラー 0件"}\n`);
  if (!dryRun && ok > 0) {
    execFileSync(process.execPath, [require.resolve("tsx/cli"), path.join(__dirname, "content-status.ts")], { stdio: "inherit" });
  }
  process.exit(failed ? 1 : 0);
}

void main();
