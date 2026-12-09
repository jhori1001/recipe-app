"use client";

import { track } from "@/lib/analytics";
import type { NoteLink } from "@/lib/content/types";

/**
 * 有料note への購入導線。
 * 表示する note は content/notes/notes.json（管理データ）から決まる：
 *   公開済み（status: published）かつ URL確認済み（urlVerified: true）かつ URL形式が正しい → 購入ボタン
 *   それ以外（null）→「有料記事準備中」
 * クリックは GA4 の note_click（note_id = 固有ID 例: ENFP_LCRO）で固有IDごとに計測する。クリック数は購入数ではない。
 * 不安をあおる表現は使わない。
 */
export type NoteSource = "partner_page" | "self_page_picker" | "compat_result";

export function NoteCta({
  note,
  typeId,
  typeLabel,
  source,
  isSample = false,
}: {
  note: NoteLink | null;
  typeId: string;
  typeLabel: string;
  source: NoteSource;
  isSample?: boolean;
}) {
  if (!note) {
    return (
      <section aria-label="有料記事準備中" data-note-state="preparing" className="card bg-gradient-to-br from-white to-lavender-50 p-5 text-center">
        <p className="inline-block rounded-full bg-lavender-100 px-3 py-1 text-xs font-bold text-lavender-600">有料記事準備中</p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">
          {typeLabel}専用の解説note（脈ありサイン・LINE・デートなど）を準備しています。公開までもう少しお待ちください。
        </p>
      </section>
    );
  }
  return (
    <section aria-label="実践ガイド（有料note）" data-note-state="available" data-note-id={note.id} className="card overflow-hidden">
      <div className="bg-gradient-to-r from-pink-100 to-lavender-100 px-5 py-3 text-center text-xs font-bold text-pink-700">
        好きな相手について、もっと詳しく知りたい方へ（有料note）
      </div>
      <div className="p-5 text-center">
        <p className="text-base font-bold leading-snug">{note.title}</p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">
          {typeLabel}の好きな人との恋を進めたい方向けに、脈ありのサイン・本命への態度・視線やしぐさ・LINE・デートなどを解説した{typeLabel}専用のnoteです。
          無料の分析だけでも十分に楽しめます。必要な方だけご覧ください。
        </p>
        {isSample && <p className="mt-2 rounded-xl bg-sp-soft p-2 text-xs font-bold text-sp-text">※開発確認用のサンプル表示です（リンク先は実在しません）</p>}
        <a
          href={note.url}
          target="_blank"
          rel="noopener noreferrer"
          data-note-id={note.id}
          onClick={() => track("note_click", { note_id: note.id, type_id: typeId, source, price: note.price })}
          className="btn-primary mt-4 w-full sm:w-auto"
        >
          noteで購入する（{note.price.toLocaleString()}円）
        </a>
        <p className="mt-2 text-[0.75rem] text-ink-soft">外部サイト（note）に移動します。内容は恋愛の結果を保証するものではありません。</p>
      </div>
    </section>
  );
}
