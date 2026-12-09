"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { COLUMN_CATEGORIES, COLUMN_RULES } from "@config/columns";
import { MBTI_CODES, mbtiGroupOf } from "@config/mbti";
import { LOVE_TYPES } from "@config/loveTypes";
import { GROUP_CLASSES } from "../GroupBadge";
import { ColumnCard } from "./ColumnCard";
import { track } from "@/lib/analytics";
import type { ColumnSummary } from "@/lib/columns/types";

interface Filters {
  q: string;
  category: string;
  mbti: string;
  love: string;
}
const EMPTY: Filters = { q: "", category: "", mbti: "", love: "" };

function matches(c: ColumnSummary, f: Filters) {
  const k = f.q.trim().toLowerCase();
  return (
    (!f.category || c.category === f.category) &&
    (!f.mbti || c.mbti.includes(f.mbti)) &&
    (!f.love || c.loveTypes.includes(f.love)) &&
    (!k ||
      k
        .split(/\s+/)
        .every((w) => `${c.title} ${c.description} ${c.keywords.join(" ")} ${c.mbti.join(" ")}`.toLowerCase().includes(w)))
  );
}

/**
 * コラム一覧の検索・絞り込み。
 * 絞り込みなし：サーバーで書き出した「最新記事（このページ分）」とページ送りを表示（検索エンジン向けの静的HTML）。
 * 絞り込みあり：全記事の索引（/column/index.json）を読み込んでブラウザ内で絞り込む。
 * 絞り込み結果は URL の ?mbti= 等で共有できるが、canonical は /column/ のまま（重複ページを作らない）。
 */
export function ColumnBrowser({
  initial,
  page,
  totalPages,
  usedCategories,
  usedMbti,
  usedLove,
  lockedCategory,
}: {
  initial: ColumnSummary[];
  page: number;
  totalPages: number;
  usedCategories: string[];
  usedMbti: string[];
  usedLove: string[];
  /** カテゴリページではカテゴリを固定 */
  lockedCategory?: string;
}) {
  const [f, setF] = useState<Filters>({ ...EMPTY, category: lockedCategory ?? "" });
  const [index, setIndex] = useState<ColumnSummary[] | null>(null);
  const [limit, setLimit] = useState<number>(COLUMN_RULES.perPage);
  const active = !!(f.q.trim() || f.mbti || f.love || (f.category && f.category !== lockedCategory));

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const init = {
      q: sp.get("q")?.slice(0, 50) ?? "",
      category: lockedCategory ?? sp.get("category") ?? "",
      mbti: sp.get("mbti")?.toUpperCase() ?? "",
      love: sp.get("love")?.toUpperCase() ?? "",
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL からの初期値復元
    if (init.q || init.mbti || init.love || init.category !== (lockedCategory ?? "")) setF(init);
  }, [lockedCategory]);

  useEffect(() => {
    if (!active || index) return;
    let cancelled = false;
    fetch("/column/index.json")
      .then((r) => r.json())
      .then((d: { items: ColumnSummary[] }) => !cancelled && setIndex(d.items))
      .catch(() => !cancelled && setIndex([]));
    return () => {
      cancelled = true;
    };
  }, [active, index]);

  // 絞り込み条件を URL に反映（履歴は増やさない）
  useEffect(() => {
    const sp = new URLSearchParams();
    if (f.q.trim()) sp.set("q", f.q.trim());
    if (f.category && f.category !== lockedCategory) sp.set("category", f.category);
    if (f.mbti) sp.set("mbti", f.mbti);
    if (f.love) sp.set("love", f.love);
    const qs = sp.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [f, lockedCategory]);

  const results = useMemo(() => (active && index ? index.filter((c) => matches(c, f)) : []), [active, index, f]);

  const set = (patch: Partial<Filters>) => {
    setF((prev) => ({ ...prev, ...patch }));
    setLimit(COLUMN_RULES.perPage);
    if (patch.mbti || patch.category || patch.love) track("column_filter", { ...patch });
  };

  const cats = COLUMN_CATEGORIES.filter((c) => usedCategories.includes(c.slug));
  const loves = LOVE_TYPES.filter((l) => usedLove.includes(l.code));
  const base = lockedCategory ? `/column/category/${lockedCategory}/` : "/column/";

  return (
    <div>
      <div className="card space-y-3 p-4 sm:p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">キーワードで探す</span>
          <input
            type="search"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="例：脈ありサイン、LINE、INFP"
            maxLength={50}
            className="min-h-12 w-full rounded-2xl border-2 border-pink-100 px-4 text-base focus:border-pink-300 focus:outline-none focus:ring-4 focus:ring-pink-100"
          />
        </label>
        <div className={`grid grid-cols-1 gap-3 ${lockedCategory ? "" : "min-[400px]:grid-cols-2"}`}>
          {!lockedCategory && (
            <label className="block">
              <span className="mb-1 block text-sm font-bold">カテゴリ</span>
              <select className="select-cute" value={f.category} onChange={(e) => set({ category: e.target.value })}>
                <option value="">すべて</option>
                {cats.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="block">
            <span className="mb-1 block text-sm font-bold">ラブタイプ</span>
            <select className="select-cute" value={f.love} onChange={(e) => set({ love: e.target.value })}>
              <option value="">すべて</option>
              {loves.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend className="mb-1 text-sm font-bold">MBTI</legend>
          <div className="flex flex-wrap gap-1.5">
            {MBTI_CODES.map((m) => {
              const g = GROUP_CLASSES[mbtiGroupOf(m)];
              const on = f.mbti === m;
              const has = usedMbti.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  disabled={!has}
                  onClick={() => set({ mbti: on ? "" : m })}
                  className={`chip min-h-8 px-2.5 transition disabled:opacity-35 ${on ? `${g.solid} text-white` : `${g.bg} ${g.text}`}`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </fieldset>
        {active && (
          <button type="button" onClick={() => set({ ...EMPTY, category: lockedCategory ?? "" })} className="text-sm font-bold text-pink-600 underline underline-offset-2">
            条件をクリア
          </button>
        )}
      </div>

      {active ? (
        <section aria-live="polite" className="mt-6">
          <h2 className="text-lg font-bold">
            検索結果 <span className="text-sm font-normal text-ink-soft">{index ? `${results.length}件` : "読み込み中…"}</span>
          </h2>
          {index && results.length === 0 && (
            <p className="card mt-3 p-6 text-center text-sm text-ink-soft">条件に合う記事はまだありません。条件を変えてお試しください。</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {results.slice(0, limit).map((c) => (
              <ColumnCard key={c.slug} c={c} />
            ))}
          </div>
          {results.length > limit && (
            <div className="mt-5 text-center">
              <button type="button" className="btn-secondary" onClick={() => setLimit((l) => l + COLUMN_RULES.perPage)}>
                もっと見る
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="mt-6" aria-labelledby="latest-heading">
          <h2 id="latest-heading" className="text-lg font-bold">
            {page > 1 ? `最新の記事（${page}ページ目）` : "最新の記事"}
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {initial.map((c, i) => (
              <ColumnCard key={c.slug} c={c} priority={i < 2} />
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="ページ送り" className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              {page > 1 && (
                <Link href={page === 2 ? base : `${base}page/${page - 1}/`} className="chip min-h-10 bg-white px-4 text-pink-600 ring-1 ring-pink-200" rel="prev">
                  ‹ 前へ
                </Link>
              )}
              {pageWindow(page, totalPages).map((n, i) =>
                n === 0 ? (
                  <span key={`gap${i}`} className="px-1 text-ink-soft" aria-hidden="true">…</span>
                ) : (
                <Link
                  key={n}
                  href={n === 1 ? base : `${base}page/${n}/`}
                  aria-current={n === page ? "page" : undefined}
                  className={`chip min-h-10 min-w-10 justify-center ${n === page ? "bg-pink-400 text-white" : "bg-white text-ink-soft ring-1 ring-pink-100"}`}
                >
                  {n}
                </Link>
                ),
              )}
              {page < totalPages && (
                <Link href={`${base}page/${page + 1}/`} className="chip min-h-10 bg-white px-4 text-pink-600 ring-1 ring-pink-200" rel="next">
                  次へ ›
                </Link>
              )}
            </nav>
          )}
        </section>
      )}
    </div>
  );
}

/** ページ番号の表示範囲（1 … 現在±2 … 最終）。0 は省略記号 */
export function pageWindow(page: number, total: number): number[] {
  const set = new Set([1, total]);
  for (let n = page - 2; n <= page + 2; n++) if (n >= 1 && n <= total) set.add(n);
  const nums = [...set].sort((a, b) => a - b);
  const out: number[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push(0);
    out.push(n);
  });
  return out;
}
