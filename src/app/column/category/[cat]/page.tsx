import { notFound } from "next/navigation";
import { COLUMN_RULES, columnCategory } from "@config/columns";
import { ColumnListPage } from "@/components/column/ColumnListPage";
import { categoryCounts, getColumnSummaries } from "@/lib/columns/loader";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

/** 記事があるカテゴリだけページを作る（空のカテゴリページは作らない） */
export function generateStaticParams() {
  const cats = [...categoryCounts().keys()];
  return cats.length ? cats.map((cat) => ({ cat })) : [{ cat: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  const c = columnCategory(cat);
  if (!c) return {};
  const published = getColumnSummaries().filter((s) => s.category === cat && s.status === "published").length;
  return buildMetadata({
    title: `${c.label}の恋愛コラム｜MBTI×ラブタイプ`,
    description: `「${c.label}」に関する恋愛コラムの一覧です。MBTIとラブタイプの組み合わせから、恋愛の気持ちや行動の傾向を考察します。`,
    path: `/column/category/${cat}/`,
    // 記事が少ないカテゴリは薄いページになるため検索エンジンに登録しない
    noindex: published < COLUMN_RULES.categoryIndexMin,
  });
}

export default async function ColumnCategoryPage({ params }: { params: Promise<{ cat: string }> }) {
  const { cat } = await params;
  if (!columnCategory(cat) || !categoryCounts().get(cat)) notFound();
  return <ColumnListPage page={1} category={cat} />;
}
