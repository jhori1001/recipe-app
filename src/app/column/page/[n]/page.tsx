import { notFound } from "next/navigation";
import { ColumnListPage, columnPages } from "@/components/column/ColumnListPage";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  const total = columnPages();
  // 2ページ目以降が無い場合も書き出しが失敗しないよう、表示されないダミーを返す
  return total > 1 ? Array.from({ length: total - 1 }, (_, i) => ({ n: String(i + 2) })) : [{ n: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  return buildMetadata({
    title: `恋愛コラム一覧（${n}ページ目）`,
    description: `MBTIとラブタイプから恋愛のすれ違いを考察するコラムの一覧（${n}ページ目）です。`,
    path: `/column/page/${n}/`,
  });
}

export default async function ColumnPaged({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const page = Number(n);
  if (!Number.isInteger(page) || page < 2 || page > columnPages()) notFound();
  return <ColumnListPage page={page} />;
}
