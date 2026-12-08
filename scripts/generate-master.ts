/**
 * 全256通りのタイプマスター一覧を書き出す（ChatGPT への受け渡し・確認用）。
 *   npm run content:master
 * 出力: content/master/types-master.json, docs/TYPE_CODES.md
 * ※ サイトは config/ から直接マスターを生成するため、このファイルを編集しても表示は変わりません。
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, TYPE_MASTER } from "./lib";
import { MBTI_CODES, MBTI_NICKNAMES, MBTI_GROUPS, mbtiGroupOf } from "../config/mbti";
import { LOVE_TYPES, LOVE_AXES, LOVE_TYPE_SOURCE } from "../config/loveTypes";

const out = TYPE_MASTER.map((t) => ({
  index: t.index,
  id: t.id,
  slug: t.slug,
  mbti: t.mbti,
  mbtiGroup: t.mbtiGroup,
  loveTypeCode: t.loveTypeCode,
  loveTypeName: t.loveTypeName,
  label: t.label,
  url: `/types/${t.slug}/`,
  partnerUrl: `/types/${t.slug}/partner/`,
  typeJson: `content/types/${t.slug}.json`,
  selfArticle: `content/articles/self/${t.slug}.md`,
  partnerArticle: `content/articles/partner/${t.slug}.md`,
  image: `public/images/types/${t.slug}.webp`,
}));
fs.mkdirSync(path.join(ROOT, "content/master"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "content/master/types-master.json"), JSON.stringify({ count: out.length, generatedFrom: "config/mbti.ts, config/loveTypes.ts", types: out }, null, 2) + "\n");

const md: string[] = [
  "# タイプコード一覧",
  "",
  "`npm run content:master` で自動生成。編集は config/mbti.ts・config/loveTypes.ts で行ってください。",
  "",
  "## MBTI（16種類）",
  "",
  "| コード | グループ | 本サイトでの呼び名 |",
  "|---|---|---|",
  ...MBTI_CODES.map((m) => `| ${m} | ${MBTI_GROUPS[mbtiGroupOf(m)].label} | ${MBTI_NICKNAMES[m]} |`),
  "",
  "## ラブタイプ（16種類）",
  "",
  `> 照合状況: ${LOVE_TYPE_SOURCE.verified ? "照合済み" : "**未照合（公開前に公式情報と要照合）**"} — ${LOVE_TYPE_SOURCE.note}`,
  "",
  "分類軸: " + LOVE_AXES.map((a) => `${a.labels[0]} / ${a.labels[1]}`).join("、"),
  "",
  "| コード | 名称 | slug内表記 |",
  "|---|---|---|",
  ...LOVE_TYPES.map((t) => `| ${t.code} | ${t.name} | ${t.code.toLowerCase()} |`),
  "",
  "## 全256通り",
  "",
  "| No | ID | slug | 組み合わせ |",
  "|---|---|---|---|",
  ...out.map((t) => `| ${t.index + 1} | ${t.id} | ${t.slug} | ${t.label} |`),
  "",
];
fs.writeFileSync(path.join(ROOT, "docs/TYPE_CODES.md"), md.join("\n"));
console.log(`types-master.json（${out.length}件）と docs/TYPE_CODES.md を生成しました`);
