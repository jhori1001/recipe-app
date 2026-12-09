import { ColumnListPage } from "@/components/column/ColumnListPage";
import { getColumnSummaries } from "@/lib/columns/loader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "恋愛コラム｜MBTI×ラブタイプで読み解く、あの人の気持ち",
  description:
    "脈ありサイン、LINEの返し方、冷める瞬間、距離の縮め方など、MBTIとラブタイプから恋愛のすれ違いを考察するコラム一覧です。キーワード・カテゴリ・MBTIで記事を探せます。",
  path: "/column/",
  // 公開済みの記事が無いうちは空ページを検索エンジンに登録しない
  noindex: !getColumnSummaries().some((c) => c.status === "published"),
});

export default function ColumnIndexPage() {
  return <ColumnListPage page={1} />;
}
