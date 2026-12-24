import { illustrationSvg } from "@/lib/illustration";

/**
 * タイプ別イラスト。個別イラスト画像があれば表示し、無ければオリジナルの代替キャラクターを表示する。
 */
export function TypeIllustration({
  mbti,
  loveTypeCode,
  image,
  alt,
  size = 160,
  className = "",
  showPendingLabel = false,
  shape = "circle",
}: {
  mbti: string;
  loveTypeCode: string;
  image?: string | null;
  alt: string;
  size?: number;
  className?: string;
  showPendingLabel?: boolean;
  /** 個別イラスト画像の切り抜き方。全身を見せたい大きい表示では card を使う */
  shape?: "circle" | "card";
}) {
  if (image) {
    // 静的書き出しのため next/image の最適化は使わない
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={alt} width={size} height={size} className={`${shape === "card" ? "rounded-3xl" : "rounded-full"} object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div className={`relative inline-block ${className}`} style={{ width: size, height: size }}>
      <span
        role="img"
        aria-label={alt}
        className="block h-full w-full [&>svg]:h-full [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: illustrationSvg(mbti, loveTypeCode) }}
      />
      {showPendingLabel && (
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/95 px-2 py-0.5 text-[0.75rem] font-bold text-ink-soft ring-1 ring-pink-100">
          イラスト準備中
        </span>
      )}
    </div>
  );
}
