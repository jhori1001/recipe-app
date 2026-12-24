import Link from "next/link";
import { TypeIllustration } from "@/components/TypeIllustration";
import { loveTypeImagePath } from "@/lib/illustration";

export const metadata = { title: "ページが見つかりません", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <TypeIllustration mbti="INFP" loveTypeCode="FARO" image={loveTypeImagePath("FARO")} alt="迷子のキャラクター" size={140} className="mx-auto animate-float" />
      <h1 className="mt-4 text-2xl font-bold">ページが見つかりません</h1>
      <p className="mt-2 text-sm text-ink-soft">お探しのページは移動または削除された可能性があります。</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">TOPへ戻る</Link>
        <Link href="/types/" className="btn-secondary">タイプ一覧</Link>
      </div>
    </div>
  );
}
