import { formatScore } from "@/lib/format";

/** 円形のスコアグラフ（SVG）。value は 0〜100 */
export function ScoreRing({
  value,
  label,
  size = 168,
  color = "#f784a9",
  track = "#ffe3ec",
  sub,
}: {
  value: number;
  label: string;
  size?: number;
  color?: string;
  track?: string;
  sub?: string;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <figure className="flex flex-col items-center" style={{ width: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${label} ${formatScore(v)}%`}>
        <circle cx="50" cy="50" r={r} fill="none" stroke={track} strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(v / 100) * c} ${c}`}
          transform="rotate(-90 50 50)"
          className="ring-draw"
          style={{ transition: "stroke-dasharray .8s ease-out" }}
        />
        <text x="50" y="52" textAnchor="middle" fontSize="22" fontWeight="700" fill="#4a3b45">
          {formatScore(v)}
          <tspan fontSize="11">%</tspan>
        </text>
        {sub && (
          <text x="50" y="66" textAnchor="middle" fontSize="7.5" fill="#7a6873">
            {sub}
          </text>
        )}
      </svg>
      <figcaption className="mt-1 text-center text-xs font-bold text-ink-soft">{label}</figcaption>
    </figure>
  );
}
