"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { COLUMN_CATEGORIES, COLUMN_RULES } from "@config/columns";
import { ColumnCard } from "./ColumnCard";
import type { ColumnSummary } from "@/lib/columns/types";

/** トップページの恋愛コラムエリア（カテゴリ切り替え・最新記事・人気記事） */
export function HomeColumns({ latest, popular }: { latest: ColumnSummary[]; popular: ColumnSummary[] }) {
  const [cat, setCat] = useState("");
  const cats = useMemo(() => COLUMN_CATEGORIES.filter((c) => latest.some((l) => l.category === c.slug)), [latest]);
  const shown = latest.filter((c) => !cat || c.category === cat).slice(0, COLUMN_RULES.homeLatest);

  return (
    <>
      {cats.length > 1 && (
        <div role="tablist" aria-label="コラムのカテゴリ" className="-mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[{ slug: "", label: "すべて", icon: "✨" }, ...cats].map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={cat === c.slug}
              onClick={() => setCat(c.slug)}
              className={`chip min-h-9 shrink-0 whitespace-nowrap px-3.5 transition ${
                cat === c.slug ? "bg-pink-400 text-white shadow-sm" : "bg-white text-ink-soft ring-1 ring-pink-100 hover:text-pink-600"
              }`}
            >
              <span aria-hidden="true" className="mr-1">{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>
      )}
      <div key={cat} className="mt-4 grid animate-fade-up grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {shown.map((c, i) => (
          <ColumnCard key={c.slug} c={c} priority={i < 2} />
        ))}
      </div>

      {popular.length > 0 && (
        <div className="mt-6">
          <h3 className="text-base font-bold">
            <span aria-hidden="true">👑 </span>よく読まれている記事
          </h3>
          <ol className="mt-2 space-y-2">
            {popular.map((c, i) => (
              <li key={c.slug}>
                <Link href={`/column/${c.slug}/`} className="card flex items-center gap-3 p-2.5 hover:ring-pink-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pink-400 text-xs font-bold text-white">{i + 1}</span>
                  <span className="line-clamp-2 text-[0.8125rem] font-bold leading-snug">{c.shortTitle}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-6 text-center">
        <Link href="/column/" className="btn-secondary">
          恋愛コラムをすべて見る
        </Link>
      </div>
    </>
  );
}
