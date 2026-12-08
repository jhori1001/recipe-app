"use client";

import { useMemo, useState } from "react";
import { MBTI_CODES, MBTI_GROUPS, type MbtiGroupKey } from "@config/mbti";
import { LOVE_TYPES } from "@config/loveTypes";
import { TypeCard } from "./TypeCard";
import type { TypeSummary } from "@/lib/content/types";

export function TypeFinder({ all }: { all: TypeSummary[] }) {
  const [q, setQ] = useState("");
  const [mbti, setMbti] = useState("");
  const [love, setLove] = useState("");
  const [group, setGroup] = useState<MbtiGroupKey | "">("");
  const [onlyReady, setOnlyReady] = useState(false);
  const [mode, setMode] = useState<"self" | "partner">("self");

  const results = useMemo(() => {
    const k = q.trim().toLowerCase();
    return all.filter(
      (t) =>
        (!mbti || t.mbti === mbti) &&
        (!love || t.loveTypeCode === love) &&
        (!group || t.mbtiGroup === group) &&
        (!onlyReady || t.displayable) &&
        (!k || `${t.label} ${t.id} ${t.catchCopy ?? ""}`.toLowerCase().includes(k)),
    );
  }, [all, q, mbti, love, group, onlyReady]);

  const reset = () => {
    setQ("");
    setMbti("");
    setLove("");
    setGroup("");
    setOnlyReady(false);
  };

  return (
    <div className="mt-5">
      <div className="card space-y-3 p-4 sm:p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">キーワード</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="例：ENFP、ボス猫、うさぎ"
            className="min-h-12 w-full rounded-2xl border-2 border-pink-100 px-4 text-base focus:border-pink-300 focus:outline-none focus:ring-4 focus:ring-pink-100"
          />
        </label>
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-bold">MBTI</span>
            <select className="select-cute" value={mbti} onChange={(e) => setMbti(e.target.value)}>
              <option value="">すべて</option>
              {MBTI_CODES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-bold">ラブタイプ</span>
            <select className="select-cute" value={love} onChange={(e) => setLove(e.target.value)}>
              <option value="">すべて</option>
              {LOVE_TYPES.map((t) => (
                <option key={t.code} value={t.code}>{t.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="グループ">
          {(["", "NT", "NF", "SJ", "SP"] as const).map((g) => (
            <button
              key={g || "all"}
              type="button"
              aria-pressed={group === g}
              onClick={() => setGroup(g)}
              className={`chip min-h-9 px-4 ring-1 ${group === g ? "bg-pink-400 text-white ring-pink-400" : "bg-white text-ink-soft ring-pink-100"}`}
            >
              {g ? MBTI_GROUPS[g].label.replace(/グループ/, "") : "すべて"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={onlyReady} onChange={(e) => setOnlyReady(e.target.checked)} className="h-4 w-4 accent-pink-500" />
            記事が読めるタイプのみ
          </label>
          <div className="flex gap-1 rounded-full bg-pink-50 p-1 text-xs font-bold" role="group" aria-label="表示モード">
            {(["self", "partner"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-9 rounded-full px-3 py-1.5 ${mode === m ? "bg-white text-pink-600 shadow-sm" : "text-ink-soft"}`}>
                {m === "self" ? "自分として見る" : "相手として見る"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <p aria-live="polite"><span className="font-bold text-pink-600">{results.length}</span> 件</p>
        <button type="button" onClick={reset} className="min-h-9 px-2 text-xs font-bold text-ink-soft underline">条件をリセット</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {results.slice(0, 96).map((t) => (
          <TypeCard key={t.slug} t={t} href={`/types/${t.slug}/${mode === "partner" ? "partner/" : ""}`} />
        ))}
      </div>
      {results.length > 96 && <p className="mt-3 text-center text-xs text-ink-soft">条件を絞り込むと残りの {results.length - 96} 件も表示できます</p>}
      {results.length === 0 && <p className="card mt-3 p-6 text-center text-sm text-ink-soft">条件に合うタイプが見つかりませんでした</p>}
    </div>
  );
}
