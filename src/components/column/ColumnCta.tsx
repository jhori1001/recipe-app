"use client";

import Link from "next/link";
import { track } from "@/lib/analytics";

export type ColumnCtaTarget = "type" | "compat" | "note" | "column";

/**
 * コラムから本サイト・noteへの導線リンク。
 * GA4 の column_cta_click { column: slug, target: type|compat|note|column, position: middle|bottom|… } で遷移率を計測する。
 */
export function ColumnCtaLink({
  href,
  slug,
  target,
  position,
  className,
  external = false,
  children,
}: {
  href: string;
  slug: string;
  target: ColumnCtaTarget;
  position: string;
  className?: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  const onClick = () => track("column_cta_click", { column: slug, target, position, href });
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick} data-cta={target}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={className} onClick={onClick} data-cta={target}>
      {children}
    </Link>
  );
}
