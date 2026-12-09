import Link from "next/link";
import { MBTI_CODES, MBTI_NICKNAMES, mbtiGroupOf } from "@config/mbti";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GROUP_CLASSES } from "@/components/GroupBadge";
import { getAllSummaries } from "@/lib/content/loader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "全256タイプ一覧｜MBTI×ラブタイプ",
  description: "MBTI16タイプ×ラブタイプ16タイプ、全256通りの組み合わせの一覧です。気になるタイプを選んで性格や恋愛傾向をチェックしましょう。",
  path: "/types/",
});

/** 長いラブタイプ名を、単語の区切りでだけ折り返すための区切り位置 */
const NAME_BREAKS = ["ツンデレ", "カリスマ", "パーフェクト", "キャプテン", "ロマンス", "ちゃっかり", "恋愛", "不思議", "敏腕"];
function splitName(name: string): string[] {
  const head = NAME_BREAKS.find((b) => name.startsWith(b) && name.length > b.length);
  return head ? [head, name.slice(head.length)] : [name];
}

export default function TypesPage() {
  const all = getAllSummaries();
  const readyCount = all.filter((s) => s.displayable).length;
  return (
    <>
      <Breadcrumbs items={[{ href: "/types/", label: "タイプ一覧" }]} />
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-4">
        <h1 className="text-2xl font-bold">全256タイプ一覧</h1>
        <p className="mt-1 text-sm text-ink-soft">
          MBTI 16タイプ × ラブタイプ 16タイプ。記事が読めるタイプは <span className="font-bold text-pink-600">♡</span> 付き（現在 {readyCount} / 256）
        </p>
        <nav aria-label="MBTIで絞り込む" className="mt-4 flex flex-wrap gap-1.5">
          {MBTI_CODES.map((m) => {
            const g = GROUP_CLASSES[mbtiGroupOf(m)];
            return (
              <a key={m} href={`#${m.toLowerCase()}`} className={`chip ${g.bg} ${g.text} min-h-8 px-3`}>
                {m}
              </a>
            );
          })}
        </nav>
        <div className="mt-6 space-y-4">
          {MBTI_CODES.map((m) => {
            const g = GROUP_CLASSES[mbtiGroupOf(m)];
            const items = all.filter((s) => s.mbti === m);
            return (
              <section key={m} id={m.toLowerCase()} className="card scroll-mt-20 overflow-hidden">
                <h2 className={`flex items-baseline gap-2 px-4 py-3 ${g.bg}`}>
                  <span className={`text-lg font-bold ${g.text}`}>{m}</span>
                  <span className="text-xs text-ink-soft">{MBTI_NICKNAMES[m]}</span>
                </h2>
                <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 sm:p-4">
                  {items.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={`/types/${t.slug}/`}
                        className={`flex h-full min-h-14 flex-col items-center justify-center rounded-2xl px-3 py-2 text-center leading-snug transition hover:bg-pink-50 ${
                          t.displayable ? "bg-pink-50/60 text-pink-700 ring-1 ring-pink-200" : "bg-ivory text-ink-soft"
                        }`}
                      >
                        <span className="text-sm font-bold break-keep sm:text-[0.9375rem]">
                          {splitName(t.loveTypeName).map((part, i) => (
                            <span key={i}>{i > 0 && <wbr />}{part}</span>
                          ))}
                        </span>
                        <span className="mt-0.5 text-xs font-medium tracking-wider text-ink-soft">
                          {t.displayable && <span className="mr-1 text-pink-400" aria-label="記事あり">♡</span>}
                          {t.loveTypeCode}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
