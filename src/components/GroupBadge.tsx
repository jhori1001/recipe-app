import { MBTI_GROUPS, mbtiGroupOf, type MbtiCode } from "@config/mbti";

export const GROUP_CLASSES = {
  NT: { bg: "bg-nt-soft", text: "text-nt-text", ring: "ring-nt", solid: "bg-nt" },
  NF: { bg: "bg-nf-soft", text: "text-nf-text", ring: "ring-nf", solid: "bg-nf" },
  SJ: { bg: "bg-sj-soft", text: "text-sj-text", ring: "ring-sj", solid: "bg-sj" },
  SP: { bg: "bg-sp-soft", text: "text-sp-text", ring: "ring-sp", solid: "bg-sp" },
} as const;

export function groupClasses(mbti: string) {
  return GROUP_CLASSES[mbtiGroupOf(mbti as MbtiCode)];
}

export function MbtiBadge({ mbti, size = "sm" }: { mbti: string; size?: "sm" | "md" }) {
  const g = mbtiGroupOf(mbti as MbtiCode);
  const c = GROUP_CLASSES[g];
  return (
    <span className={`chip ${c.bg} ${c.text} ${size === "md" ? "px-3.5 py-1.5 text-sm" : ""}`} title={MBTI_GROUPS[g].label}>
      {mbti}
    </span>
  );
}

export function LoveBadge({ name, code, size = "sm" }: { name: string; code?: string; size?: "sm" | "md" }) {
  return (
    <span className={`chip bg-pink-50 text-pink-700 ${size === "md" ? "px-3.5 py-1.5 text-sm" : ""}`}>
      {name}
      {code && <span className="ml-1 hidden font-normal opacity-60 sm:inline">{code}</span>}
    </span>
  );
}
