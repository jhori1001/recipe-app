import Link from "next/link";
import { TypeIllustration } from "./TypeIllustration";
import { MbtiBadge, groupClasses } from "./GroupBadge";
import type { TypeSummary } from "@/lib/content/types";

export function TypeCard({ t, href }: { t: TypeSummary; href?: string }) {
  const g = groupClasses(t.mbti);
  return (
    <Link
      href={href ?? `/types/${t.slug}/`}
      className="card group flex flex-col items-center p-3 text-center transition hover:-translate-y-0.5 hover:ring-pink-200"
    >
      <TypeIllustration mbti={t.mbti} loveTypeCode={t.loveTypeCode} image={t.image} alt={`${t.label}のイラスト`} size={72} />
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
        <MbtiBadge mbti={t.mbti} />
      </div>
      <p className="mt-1 text-[0.8125rem] font-bold leading-snug">{t.loveTypeName}</p>
      {t.displayable ? (
        <p className={`mt-1 line-clamp-2 text-[0.75rem] leading-snug ${g.text}`}>{t.catchCopy}</p>
      ) : (
        <p className="mt-1 text-[0.75rem] text-ink-soft">記事準備中</p>
      )}
    </Link>
  );
}
