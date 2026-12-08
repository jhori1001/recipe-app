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
    title: ready && v.content!.title ? v.content!.title : `${v.master.label}の性格と恋愛傾向（準備中）`,
    description: ready && v.content!.description ? v.content!.description : `${v.master.label}タイプの性格・恋愛傾向の分析ページです（現在準備中）。`,
    path: `/types/${slug}/`,
    noindex: !v.indexable || !hasArticle(slug, "self"),
    image: v.image,
  });
}

export default async function TypeSelfPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = getTypeView(slug);
  if (!view) notFound();
  return <TypeDetail view={view} mode="self" />;
}
