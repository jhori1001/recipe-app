import type { MetadataRoute } from "next";
import { getAllTypeViews, hasArticle } from "@/lib/content/loader";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** 公開済み（サンプル以外）のタイプページのみ掲載。準備中・サンプルは含めない */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["/", "/types/", "/search/", "/compatibility/", "/method/", "/about/", "/privacy/", "/terms/", "/contact/"];
  const types = getAllTypeViews().filter((v) => v.indexable);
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
  ];
}
