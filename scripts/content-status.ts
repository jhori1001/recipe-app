/**
 * 全256件の制作状況一覧を生成する。
 *   npm run content:status
 * 出力: reports/content-status.md（一覧と集計） / reports/content-status.csv（スプレッドシート用）
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, scanContent, TYPE_MASTER, publicExists, C } from "./lib";
import { ARTICLE_STATUSES, ARTICLE_STATUS_LABEL, NOTE_STATUSES, NOTE_STATUS_LABEL, type ArticleStatus, type NoteStatus } from "../config/status";
import { isNotePurchasable } from "../src/lib/notes";
import { noteIdOf } from "../src/lib/master";

const { types, articles, notes } = scanContent();

const rows = TYPE_MASTER.map((m) => {
  const t = types.get(m.slug);
  const status: ArticleStatus = t?.status ?? "unproduced";
  const n = notes.get(noteIdOf(m.id));
  const noteStatus: NoteStatus = n?.status ?? "unproduced";
  const image = t?.imagePath ? publicExists(t.imagePath) : publicExists(`/images/types/${m.slug}.webp`);
  const self = articles.self.has(m.slug);
  const partner = articles.partner.has(m.slug);
  return {
    no: m.index + 1,
    id: m.id,
    slug: m.slug,
    label: m.label,
    data: !!t,
    status,
    self,
    partner,
    image,
    noteStatus,
    noteId: noteIdOf(m.id),
    noteUrl: n?.url ?? "",
    noteVerified: !!n?.urlVerified,
    noteButton: !!n && isNotePurchasable(n),
    sample: !!t?.isSample,
    complete: !!t && self && partner && (status === "reviewed" || status === "published"),
    updatedAt: t?.updatedAt ?? "",
  };
});

const count = <T,>(arr: T[], f: (x: T) => boolean) => arr.filter(f).length;
const real = rows.filter((r) => !r.sample);
const complete = count(real, (r) => r.complete);
const published = count(real, (r) => r.status === "published");

const md: string[] = [];
md.push("# コンテンツ制作状況", "", `生成日時: ${new Date().toISOString().slice(0, 16).replace("T", " ")}（npm run content:status で再生成）`, "");
md.push("## 集計（サンプルを除く）", "");
md.push("| 項目 | 件数 |", "|---|---|");
md.push(`| マスター登録数 | ${rows.length} |`);
md.push(`| 完成（データ＋自己/相手記事＋確認済み以上） | ${complete} |`);
md.push(`| 未完成 | ${rows.length - complete} |`);
md.push(`| 公開済み（無料記事） | ${published} |`);
md.push(`| 自己分析記事あり | ${count(real, (r) => r.self)} |`);
md.push(`| 相手理解記事あり | ${count(real, (r) => r.partner)} |`);
md.push(`| イラストあり | ${count(real, (r) => r.image)} |`);
md.push(`| サンプル（開発確認用） | ${count(rows, (r) => r.sample)} |`, "");
md.push("### 無料記事のステータス", "", "| ステータス | 件数 |", "|---|---|");
for (const s of ARTICLE_STATUSES) md.push(`| ${ARTICLE_STATUS_LABEL[s]}（${s}） | ${count(real, (r) => r.status === s)} |`);
md.push("", "### 有料noteのステータス", "", "| ステータス | 件数 |", "|---|---|");
for (const s of NOTE_STATUSES) md.push(`| ${NOTE_STATUS_LABEL[s]}（${s}） | ${count(real, (r) => r.noteStatus === s)} |`);
md.push(`| うち購入ボタン表示中（公開済み・URL確認済み） | ${count(real, (r) => r.noteButton)} |`);
md.push("", "## 一覧", "", "| No | ID | タイプ | データ | 無料記事 | 自己 | 相手 | 画像 | note | 購入ボタン | 備考 |", "|---|---|---|---|---|---|---|---|---|---|---|");
const o = (b: boolean) => (b ? "○" : "－");
for (const r of rows) {
  md.push(`| ${r.no} | ${r.id} | ${r.label} | ${o(r.data)} | ${ARTICLE_STATUS_LABEL[r.status]} | ${o(r.self)} | ${o(r.partner)} | ${o(r.image)} | ${NOTE_STATUS_LABEL[r.noteStatus]} | ${o(r.noteButton)} | ${r.sample ? "サンプル" : r.complete ? "完成" : ""} |`);
}

const csvHeader = ["no", "id", "slug", "label", "data", "status", "self_article", "partner_article", "image", "note_id", "note_status", "note_url", "note_url_verified", "note_button", "sample", "complete", "updated_at"];
const csv = [csvHeader.join(",")]
  .concat(rows.map((r) => [r.no, r.id, r.slug, r.label, r.data, r.status, r.self, r.partner, r.image, r.noteId, r.noteStatus, r.noteUrl, r.noteVerified, r.noteButton, r.sample, r.complete, r.updatedAt].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")))
  .join("\n");

fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "reports/content-status.md"), md.join("\n") + "\n");
fs.writeFileSync(path.join(ROOT, "reports/content-status.csv"), "﻿" + csv + "\n");
console.log(C.bold("■ 制作状況"));
console.log(`  完成 ${complete} / 未完成 ${rows.length - complete} / 公開 ${published}（全 ${rows.length}件・サンプル除く）`);
console.log(`  → reports/content-status.md, reports/content-status.csv`);
