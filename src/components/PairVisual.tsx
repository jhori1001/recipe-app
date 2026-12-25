import type { PairImages } from "@/lib/content/types";

/* 人物の絵＝MBTI、動物の絵＝ラブタイプ。必ず2つ並べて「組み合わせ」として見せる */

/** 一覧用：丸い絵で「人物×動物」 */
export function PairCircles({ pair, image, alt, size = 66 }: { pair: PairImages; image: string; alt: string; size?: number }) {
  return (
    <span role="img" aria-label={alt} className="flex items-center justify-center gap-1">
      {/* 静的書き出しのため next/image の最適化は使わない */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pair.thumb} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" loading="lazy" />
      <span className="font-bold text-pink-400">×</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" loading="lazy" />
    </span>
  );
}

/** タイプページの一番上：人物を大きく、動物を手前に */
export function PairHero({ pair, alt, children }: { pair: PairImages; alt: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <div role="img" aria-label={alt} className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pair.hero} alt="" width={952} height={793} className="block h-auto w-full sm:rounded-b-3xl" fetchPriority="high" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pair.character}
          alt=""
          className="absolute -bottom-16 right-2 h-32 w-auto max-w-[9.5rem] animate-pop object-contain object-bottom drop-shadow-[0_0_2px_#fff] min-[380px]:h-36 sm:h-44"
        />
      </div>
      <div className="flex min-h-[4.75rem] items-center py-3 pl-3 pr-32">{children}</div>
    </div>
  );
}
