import type { MetadataRoute } from "next";
import { getAllTypeViews, hasArticle } from "@/lib/content/loader";
import { absoluteUrl } from "@/lib/seo";
import { COLUMN_RULES } from "@config/columns";
import { getColumns, isIndexableColumn, dateOf } from "@/lib/columns/loader";

export const dynamic = "force-static";

/** 公開済み（サンプル以外）のタイプページのみ掲載。準備中・サンプルは含めない */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["/", "/types/", "/search/", "/compatibility/", "/method/", "/about/", "/privacy/", "/terms/", "/contact/"];
  const types = getAllTypeViews().filter((v) => v.indexable);
  // 恋愛コラム：公開済みの記事のみ（下書き・確認待ち・公開予約は載せない）
  const columns = getColumns().filter(isIndexableColumn);
  const catCount = new Map<string, number>();
  for (const c of columns) catCount.set(c.category, (catCount.get(c.category) ?? 0) + 1);
  const columnPages = [
    ...(columns.length ? [{ url: absoluteUrl("/column/"), lastModified: columns[0].updatedAt, changeFrequency: "daily" as const, priority: 0.8 }] : []),
    ...[...catCount]
      .filter(([, n]) => n >= COLUMN_RULES.categoryIndexMin)
      .map(([cat]) => ({ url: absoluteUrl(`/column/category/${cat}/`), changeFrequency: "weekly" as const, priority: 0.5 })),
    ...columns.map((c) => ({
      url: absoluteUrl(`/column/${c.slug}/`),
      lastModified: c.updatedAt ?? dateOf(c),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
  return [
    ...staticPages.map((p) => ({ url: absoluteUrl(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...types.flatMap((v) =>
      (["self", "partner"] as const)
        .filter((m) => hasArticle(v.master.slug, m))
        .map((m) => ({
          url: absoluteUrl(`/types/${v.master.slug}/${m === "partner" ? "partner/" : ""}`),
          lastModified: v.content?.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.8,
        })),
    ),
    ...columnPages,
  ];
}
