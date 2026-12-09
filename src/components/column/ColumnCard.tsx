import Link from "next/link";
import { columnCategory } from "@config/columns";
import { MbtiBadge } from "../GroupBadge";
import { formatColumnDate } from "@/lib/columns/format";
import type { ColumnSummary } from "@/lib/columns/types";

/** 恋愛コラムのカード（サムネイル・カテゴリ・タイトル・公開日・関連MBTI） */
export function ColumnCard({ c, priority = false, compact = false }: { c: ColumnSummary; priority?: boolean; compact?: boolean }) {
  const cat = columnCategory(c.category);
  // 「主題｜補足」形式の短いタイトルは2段で表示
  const [main, sub] = c.shortTitle.split("｜");
  return (
    <Link
      href={`/column/${c.slug}/`}
      className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:ring-pink-200"
      data-column-card={c.slug}
    >
      <div className="relative aspect-[1200/630] overflow-hidden bg-pink-50">
        {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため最適化済み WebP をそのまま表示 */}
        <img
          src={c.thumbnail}
          alt={c.thumbnailAlt}
          width={1200}
          height={630}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {c.status !== "published" && (
          <span className="absolute bottom-1.5 right-1.5 rounded-full bg-ink/75 px-2 py-0.5 text-[0.5625rem] font-bold text-white">プレビュー</span>
        )}
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "p-2.5" : "p-3 sm:p-4"}`}>
        {cat && (
          <span className="text-[0.6875rem] font-bold text-pink-600">
            <span aria-hidden="true">{cat.icon} </span>
            {cat.label}
          </span>
        )}
        <h3 className={`mt-1 line-clamp-4 font-bold leading-snug text-ink group-hover:text-pink-700 ${compact ? "text-[0.8125rem]" : "text-[0.8125rem] sm:text-[0.9375rem]"}`}>
          {main}
          {sub && <span className="mt-0.5 block text-[0.75rem] font-medium leading-snug text-ink-soft">{sub}</span>}
        </h3>
        <div className="mt-auto flex flex-wrap items-center gap-1 pt-2">
          {c.mbti.slice(0, 2).map((m) => (
            <MbtiBadge key={m} mbti={m} />
          ))}
          <time dateTime={c.publishedAt} className="ml-auto text-[0.6875rem] text-ink-soft">
            {formatColumnDate(c.publishedAt)}
          </time>
        </div>
      </div>
    </Link>
  );
}
