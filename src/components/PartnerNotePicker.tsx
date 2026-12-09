"use client";

import { useState } from "react";
import Link from "next/link";
import { TypeSelect } from "./TypeSelect";
import { NoteCta } from "./NoteCta";
import { getMaster } from "@/lib/master";
import type { NoteLink } from "@/lib/content/types";

/**
 * 自己分析ページ用：まず好きな相手のタイプを選び、その相手の分析と専用noteへ進む。
 * notes には「公開済み＆URLが正しい」noteだけが入っている（それ以外は購入ボタンを出さない）。
 */
export function PartnerNotePicker({ notes }: { notes: Record<string, NoteLink> }) {
  const [mbti, setMbti] = useState("");
  const [love, setLove] = useState("");
  const m = mbti && love ? getMaster(mbti, love) : undefined;
  return (
    <section aria-label="好きな人のタイプを選ぶ" className="card p-5 sm:p-6">
      <p className="text-center text-base font-bold">好きな人のこともチェックしよう</p>
      <p className="mt-1 text-center text-[0.8125rem] text-ink-soft">好きな人のタイプを選ぶと、その人の恋愛傾向と専用の解説noteを見られます</p>
      <div className="mt-4">
        <TypeSelect idPrefix="pnp" label="相手" mbti={mbti} love={love} onMbti={setMbti} onLove={setLove} />
      </div>
      {m && (
        <div className="mt-4 space-y-3 animate-fade-up">
          <Link href={`/types/${m.slug}/partner/`} className="btn-primary w-full">
            好きな人（{m.label}）の恋愛傾向を見る
          </Link>
          <NoteCta note={notes[m.slug] ?? null} typeId={m.id} typeLabel={m.label} source="self_page_picker" />
        </div>
      )}
    </section>
  );
}
