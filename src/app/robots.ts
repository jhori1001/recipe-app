import type { MetadataRoute } from "next";
import { SITE } from "@config/site";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** 権利確認が完了するまで（NEXT_PUBLIC_ALLOW_INDEXING !== "true"）は全ページのクロールを拒否 */
export default function robots(): MetadataRoute.Robots {
  if (!SITE.allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/compatibility/result/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
