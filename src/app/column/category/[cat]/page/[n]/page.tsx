import { notFound } from "next/navigation";
import { columnCategory } from "@config/columns";
import { ColumnListPage, columnPages } from "@/components/column/ColumnListPage";
import { categoryCounts } from "@/lib/columns/loader";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  const out = [...categoryCounts().keys()].flatMap((cat) =>
    Array.from({ length: columnPages(cat) - 1 }, (_, i) => ({ cat, n: String(i + 2) })),
  );
  return out.length ? out : [{ cat: "_none", n: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ cat: string; n: string }> }) {
  const { cat, n } = await params;
  const c = columnCategory(cat);
  if (!c) return {};
  return buildMetadata({
    title: `${c.label}の恋愛コラム（${n}ページ目）`,
    description: `「${c.label}」に関する恋愛コラムの一覧（${n}ページ目）です。`,
    path: `/column/category/${cat}/page/${n}/`,
    noindex: true,
  });
}

export default async function ColumnCategoryPaged({ params }: { params: Promise<{ cat: string; n: string }> }) {
  const { cat, n } = await params;
  const page = Number(n);
  if (!columnCategory(cat) || !Number.isInteger(page) || page < 2 || page > columnPages(cat)) notFound();
  return <ColumnListPage page={page} category={cat} />;
}
