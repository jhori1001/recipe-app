import Link from "next/link";
import { SITE } from "@config/site";

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`rounded-2xl bg-lavender-50 text-ink-soft ring-1 ring-lavender-100 ${compact ? "p-3 text-xs" : "p-4 text-[13px]"} leading-relaxed`}>
      <p>
        <span className="font-bold text-lavender-600">ご注意 </span>
        {SITE.disclaimer}
        <Link href="/method/" className="ml-1 font-bold text-lavender-600 underline underline-offset-2">分析方法について</Link>
      </p>
    </aside>
  );
}
