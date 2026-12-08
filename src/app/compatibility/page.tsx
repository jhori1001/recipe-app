import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompatForm } from "@/components/compat/CompatForm";
import { Disclaimer } from "@/components/Disclaimer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "2人の相性チェック｜MBTI×ラブタイプ",
  description: "自分と相手のMBTI・ラブタイプを選ぶだけで、8つの分類軸の一致度や2人の共通点・違い、関係を深めるヒントがわかる無料の相性チェックです。",
  path: "/compatibility/",
});

export default function CompatibilityPage() {
  return (
    <>
      <Breadcrumbs items={[{ href: "/compatibility/", label: "相性チェック" }]} />
      <div className="mx-auto max-w-2xl px-4 pb-8 pt-4">
        <h1 className="text-2xl font-bold">2人の相性チェック</h1>
        <p className="mt-1 text-sm text-ink-soft">全65,536通りの組み合わせに対応。タイプを選ぶだけで、2人の共通点や違いがわかります。</p>
        <div className="mt-5">
          <Suspense fallback={<div className="card h-96 animate-pulse" />}>
            <CompatForm />
          </Suspense>
        </div>
        <div className="mt-6">
          <Disclaimer compact />
        </div>
      </div>
    </>
  );
}
