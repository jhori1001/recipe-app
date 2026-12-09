/**
 * content/ 以下のデータをすべて検証する。
 *   npm run content:validate
 * エラーがあれば終了コード 1（ビルド前チェックに使用）。
 */
import { scanContent, printIssues, C, TYPE_MASTER } from "./lib";
import { isNotePurchasable } from "../src/lib/notes";

const ids = new Set(TYPE_MASTER.map((t) => t.id));
const slugs = new Set(TYPE_MASTER.map((t) => t.slug));
if (TYPE_MASTER.length !== 256 || ids.size !== 256 || slugs.size !== 256) {
  console.log(C.red(`タイプマスターが不正です（件数 ${TYPE_MASTER.length} / ID ${ids.size} / slug ${slugs.size}）`));
  process.exit(1);
}

const { issues, types, articles, notes } = scanContent();
const errors = issues.filter((i) => i.level === "error");
const warnings = issues.filter((i) => i.level === "warning");

console.log(C.bold("\n■ コンテンツ検証"));
console.log(`  タイプマスター: 256件（重複なし）`);
console.log(`  タイプデータ: ${types.size}件 / 自己分析記事: ${articles.self.size}件 / 相手理解記事: ${articles.partner.size}件`);
console.log(`  有料note管理データ: ${notes.size}件（購入ボタン表示 ${[...notes.values()].filter(isNotePurchasable).length}件）`);
if (issues.length) {
  console.log("");
  printIssues(issues);
}
console.log(
  `\n  ${errors.length ? C.red(`エラー ${errors.length}件`) : C.green("エラー 0件")} / ${warnings.length ? C.yellow(`警告 ${warnings.length}件`) : "警告 0件"}\n`,
);
process.exit(errors.length ? 1 : 0);
