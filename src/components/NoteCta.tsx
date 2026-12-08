"use client";

import { track } from "@/lib/analytics";
import type { NoteLink } from "@/lib/content/types";

/**
 * 有料note への誘導枠。
 * note が「公開済み」かつ URL が正しい場合のみ購入ボタンを表示する（呼び出し側で null を渡せば非表示）。
 * 不安をあおる表現は使わない。クリック数は購入数ではない。
 */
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
  source: "partner_page" | "self_page" | "compat_result";
  isSample?: boolean;
}) {
  if (!note) {
    return (
      <section aria-label="もっと詳しく知りたい方へ" className="card bg-gradient-to-br from-white to-lavender-50 p-5 text-center">
        <p className="text-sm font-bold text-lavender-600">もっと詳しく知りたい方へ</p>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
          {typeLabel}さんとの距離の縮め方をまとめた実践ガイドを準備中です。公開までもう少しお待ちください。
        </p>
      </section>
    );
  }
  return (
    <section aria-label="実践ガイド（有料note）" className="card overflow-hidden">
      <div className="bg-gradient-to-r from-pink-100 to-lavender-100 px-5 py-3 text-center text-xs font-bold text-pink-700">
        もっと具体的に知りたい方へ（有料note）
      </div>
      <div className="p-5 text-center">
        <p className="text-base font-bold leading-snug">{note.title}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
          状況別のLINE例文やデートの誘い方など、{typeLabel}さんとの関係を進めたいときの実践ガイドです。
          無料記事だけでも十分に楽しめます。必要な方だけご覧ください。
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
        <p className="mt-2 text-[11px] text-ink-soft">外部サイト（note）に移動します。内容は恋愛の結果を保証するものではありません。</p>
      </div>
    </section>
  );
}
