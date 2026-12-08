import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompatResult } from "@/components/compat/CompatResult";
import { getAllSummaries } from "@/lib/content/loader";
import { buildMetadata } from "@/lib/seo";

/** 結果ページは入力条件ごとに内容が変わるため noindex（全65,536通りはブラウザ内で計算） */
export const metadata = buildMetadata({
  title: "相性チェック結果",
  description: "MBTI×ラブタイプの2人の相性チェック結果。8つの分類軸の一致度や共通点・違い、関係を深めるヒントを表示します。",
  path: "/compatibility/result/",
  noindex: true,
});

export default function CompatResultPage() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/compatibility/", label: "相性チェック" }, { href: "/compatibility/result/", label: "結果" }]} />
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <Suspense fallback={<div className="card h-[600px] animate-pulse" />}>
          <CompatResult summaries={getAllSummaries()} />
        </Suspense>
      </div>
    </>
  );
}
