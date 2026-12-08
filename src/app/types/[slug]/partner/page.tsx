import { notFound } from "next/navigation";
import { TYPE_MASTER } from "@/lib/master";
import { getTypeView, hasArticle } from "@/lib/content/loader";
import { TypeDetail } from "@/components/TypeDetail";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return TYPE_MASTER.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getTypeView(slug);
  if (!v) return {};
  const ready = v.displayable && v.content;
  return buildMetadata({
    title: `好きな人が${v.master.label}なら｜恋愛傾向と理解のヒント${ready ? "" : "（準備中）"}`,
    description: ready && v.content!.description ? v.content!.description : `${v.master.label}タイプの好きな人を理解するためのページです（現在準備中）。`,
    path: `/types/${slug}/partner/`,
    noindex: !v.indexable || !hasArticle(slug, "partner"),
    image: v.image,
  });
}

export default async function TypePartnerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = getTypeView(slug);
  if (!view) notFound();
  return <TypeDetail view={view} mode="partner" />;
}
