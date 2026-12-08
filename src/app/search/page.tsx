import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TypeFinder } from "@/components/TypeFinder";
import { getAllSummaries } from "@/lib/content/loader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "タイプ検索｜MBTI×ラブタイプ",
  description: "MBTI・ラブタイプ・グループ・キーワードから、全256通りの恋愛タイプを検索できます。",
  path: "/search/",
});

export default function SearchPage() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/search/", label: "タイプ検索" }]} />
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-4">
        <h1 className="text-2xl font-bold">タイプ検索</h1>
        <p className="mt-1 text-sm text-ink-soft">MBTI・ラブタイプ・キーワードで256通りから探せます。</p>
        <TypeFinder all={getAllSummaries()} />
      </div>
    </>
  );
}
