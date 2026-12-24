import Link from "next/link";
import { TypeIllustration } from "./TypeIllustration";
import { PairCircles } from "./PairVisual";
import { groupClasses } from "./GroupBadge";
import type { TypeSummary } from "@/lib/content/types";

export function TypeCard({ t, href }: { t: TypeSummary; href?: string }) {
  const g = groupClasses(t.mbti);
  return (
    <Link
      href={href ?? `/types/${t.slug}/`}
      className="card group flex flex-col items-center p-3 text-center transition hover:-translate-y-0.5 hover:ring-pink-200"
    >
      {t.pair && t.image ? (
        <PairCircles pair={t.pair} image={t.image} alt={`${t.label}のイラスト`} />
      ) : (
        <TypeIllustration mbti={t.mbti} loveTypeCode={t.loveTypeCode} image={t.image} alt={`${t.label}のイラスト`} size={72} />
      )}
      {/* 絵はラブタイプのキャラクターなので、必ず「MBTI×ラブタイプ」の組み合わせで名前を出す */}
      <p className={`mt-2 w-full rounded-2xl px-1 py-1.5 text-[0.75rem] font-bold leading-snug ${g.bg} ${g.text}`}>
        <span className="inline-block">{t.mbti}×</span>
        <span className="inline-block tracking-tight">{t.loveTypeName}</span>
      </p>
      {t.displayable ? (
        <p className={`mt-1 line-clamp-2 text-[0.75rem] leading-snug ${g.text}`}>{t.catchCopy}</p>
      ) : (
        <p className="mt-1 text-[0.75rem] text-ink-soft">記事準備中</p>
      )}
    </Link>
  );
}
