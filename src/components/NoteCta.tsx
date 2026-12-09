"use client";

import { track } from "@/lib/analytics";
import type { NoteLink } from "@/lib/content/types";

/**
 * 有料note への誘導枠。
 * note が「公開済み」かつ URL が正しい場合のみ購入ボタンを表示する（呼び出し側で null を渡せば非表示）。
 * 不安をあおる表現は使わない。クリック数は購入数ではない。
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
      <section aria-label="もっと詳しく知りたい方へ" className="card bg-gradient-to-br from-white to-lavender-50 p-5 text-center">
        <p className="text-sm font-bold text-lavender-600">好きな相手について、もっと詳しく知りたい方へ</p>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">
          {typeLabel}専用の解説note（脈ありサイン・LINE・デートなど）を準備中です。公開までもう少しお待ちください。
        </p>
      </section>
    );
  }
  return (
    <section aria-label="実践ガイド（有料note）" className="card overflow-hidden">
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
          onClick={() => track("note_click", { type_id: typeId, source })}
          className="btn-primary mt-4 w-full sm:w-auto"
        >
          noteで詳しく見る{note.price ? `（${note.price.toLocaleString()}円）` : ""}
        </a>
        <p className="mt-2 text-[0.75rem] text-ink-soft">外部サイト（note）に移動します。内容は恋愛の結果を保証するものではありません。</p>
      </div>
    </section>
  );
}
