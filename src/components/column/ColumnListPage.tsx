import { COLUMN_CATEGORIES, COLUMN_RULES, columnCategory } from "@config/columns";
import Link from "next/link";
import { Breadcrumbs, type Crumb } from "../Breadcrumbs";
import { ColumnBrowser } from "./ColumnBrowser";
import { ColumnCard } from "./ColumnCard";
import { getColumnSummaries, popularColumns, categoryCounts } from "@/lib/columns/loader";

export function columnPages(category?: string): number {
  const n = getColumnSummaries().filter((c) => !category || c.category === category).length;
  return Math.max(1, Math.ceil(n / COLUMN_RULES.perPage));
}

/** /column/・/column/page/N/・/column/category/X/ 共通の一覧画面 */
export function ColumnListPage({ page, category }: { page: number; category?: string }) {
  const all = getColumnSummaries();
  const list = all.filter((c) => !category || c.category === category);
  const totalPages = Math.max(1, Math.ceil(list.length / COLUMN_RULES.perPage));
  const initial = list.slice((page - 1) * COLUMN_RULES.perPage, page * COLUMN_RULES.perPage);
  const cat = category ? columnCategory(category) : undefined;
  const popular = page === 1 ? popularColumns().filter((c) => !category || c.category === category) : [];
  const counts = categoryCounts();
  const base = cat ? `/column/category/${cat.slug}/` : "/column/";
  const crumbs: Crumb[] = [{ href: "/column/", label: "恋愛コラム" }];
  if (cat) crumbs.push({ href: base, label: cat.label });
  if (page > 1) crumbs.push({ href: `${base}page/${page}/`, label: `${page}ページ目` });

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-4">
        <header className="text-center">
          <p className="chip mx-auto bg-white text-pink-600 ring-1 ring-pink-200">♡ 恋愛コラム</p>
          <h1 className="mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
            {cat ? (
              <>
                <span aria-hidden="true">{cat.icon} </span>
                {cat.label}の恋愛コラム
              </>
            ) : (
              "恋愛コラム"
            )}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">あの人の気持ちを、もう少し深く。</p>
          <p className="mx-auto mt-2 max-w-xl text-[0.75rem] leading-relaxed text-ink-soft">
            MBTIとラブタイプから、恋愛のサインやLINEのクセ、すれ違いやすい場面を考察します。記事は性格分類をもとにした編集部の考察で、同じタイプでも個人差があります。
          </p>
        </header>

        {all.length > 0 && (
          <nav aria-label="カテゴリ" className="-mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center">
            <Link href="/column/" aria-current={!cat ? "page" : undefined} className={`chip min-h-9 shrink-0 whitespace-nowrap px-3.5 ${!cat ? "bg-pink-400 text-white" : "bg-white text-ink-soft ring-1 ring-pink-100"}`}>
              ✨ すべて
            </Link>
            {COLUMN_CATEGORIES.filter((c) => counts.get(c.slug)).map((c) => (
              <Link
                key={c.slug}
                href={`/column/category/${c.slug}/`}
                aria-current={cat?.slug === c.slug ? "page" : undefined}
                className={`chip min-h-9 shrink-0 whitespace-nowrap px-3.5 ${cat?.slug === c.slug ? "bg-pink-400 text-white" : "bg-white text-ink-soft ring-1 ring-pink-100"}`}
              >
                <span aria-hidden="true" className="mr-1">{c.icon}</span>
                {c.label}
                <span className="ml-1 opacity-60">{counts.get(c.slug)}</span>
              </Link>
            ))}
          </nav>
        )}

        <div className="mt-5">
          {all.length === 0 ? (
            <p className="card p-8 text-center text-sm text-ink-soft">恋愛コラムは現在準備中です。公開までもう少しお待ちください。</p>
          ) : (
            <ColumnBrowser
              initial={initial}
              page={page}
              totalPages={totalPages}
              usedCategories={[...counts.keys()]}
              usedMbti={[...new Set(all.flatMap((c) => c.mbti))]}
              usedLove={[...new Set(all.flatMap((c) => c.loveTypes))]}
              lockedCategory={cat?.slug}
            />
          )}
        </div>

        {popular.length > 0 && (
          <section className="mt-10" aria-labelledby="popular">
            <h2 id="popular" className="text-lg font-bold"><span aria-hidden="true">👑 </span>よく読まれている記事</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {popular.map((c) => (
                <ColumnCard key={c.slug} c={c} />
              ))}
            </div>
          </section>
        )}

        <section className="card mt-10 bg-gradient-to-br from-pink-50 to-lavender-50 p-5 text-center">
          <p className="font-bold">気になるあの人のタイプ、調べてみる？</p>
          <p className="mt-1 text-[0.8125rem] text-ink-soft">MBTI×ラブタイプ 全256タイプの恋愛傾向と、2人の相性を無料でチェックできます。</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Link href="/types/" className="btn-secondary">256タイプ一覧</Link>
            <Link href="/compatibility/" className="btn-primary">相性をチェックする</Link>
          </div>
        </section>
      </div>
    </>
  );
}
