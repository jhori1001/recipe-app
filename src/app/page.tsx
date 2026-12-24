import Link from "next/link";
import { SITE } from "@config/site";
// キャッチコピーは config/site.ts の SITE.catchCopy と同じ文言（改行位置調整のため分割表示）
import { MBTI_GROUPS } from "@config/mbti";
import { SearchTabs } from "@/components/SearchTabs";
import { TypeIllustration } from "@/components/TypeIllustration";
import { loveTypeImagePath } from "@/lib/illustration";
import { TypeCard } from "@/components/TypeCard";
import { GROUP_CLASSES } from "@/components/GroupBadge";
import { getAllSummaries } from "@/lib/content/loader";
import { HomeColumns } from "@/components/column/HomeColumns";
import { getColumnSummaries, popularColumns } from "@/lib/columns/loader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: `${SITE.name}｜MBTI×ラブタイプ 256通りの恋愛タイプ分析`,
  description: SITE.description,
  path: "/",
});

const HERO_CHARS: [string, string][] = [
  ["ENFP", "LCRO"],
  ["INFP", "FCPE"],
  ["ISTJ", "LARE"],
  ["ESTP", "LAPE"],
];

/** 背景のハート：[横位置%, 大きさ, 開始の遅れ秒] */
const HEARTS: [number, string, number][] = [
  [6, "1rem", 0],
  [18, "0.75rem", 3.5],
  [31, "1.25rem", 6.2],
  [52, "0.875rem", 1.8],
  [68, "1.125rem", 4.6],
  [82, "0.75rem", 7.4],
  [93, "1rem", 2.7],
];

export default function Home() {
  const summaries = getAllSummaries();
  const ready = summaries.filter((s) => s.displayable).slice(0, 8);
  // カテゴリ切り替え用に新しい順で最大30件（各カテゴリの最新が入るよう余裕を持たせる）
  const columns = getColumnSummaries().slice(0, 30);
  const popular = popularColumns(5);
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "ja",
  };

  return (
    <>
      <section className="bg-dots relative overflow-hidden">
        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-pink-100 opacity-70 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-lavender-100 opacity-70 blur-3xl" />
        <div className="hero-hearts pointer-events-none absolute inset-0" aria-hidden="true">
          {HEARTS.map(([left, size, delay], i) => (
            <span key={i} style={{ left: `${left}%`, fontSize: size, animationDelay: `${delay}s` }}>
              ♡
            </span>
          ))}
        </div>
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-8 text-center sm:pt-12">
          <p className="chip mx-auto animate-fade-up bg-white text-pink-600 ring-1 ring-pink-200">MBTI × ラブタイプ ｜ 全256タイプ</p>
          <h1 className="mt-4 animate-fade-up text-[1.625rem] font-bold leading-snug tracking-wide text-ink [animation-delay:0.1s] min-[400px]:text-[1.75rem] sm:text-4xl">
            <span className="inline-block">自分を知る。</span>
            <span className="inline-block">好きな人を知る。</span>
            <br />
            <span className="bg-gradient-to-r from-pink-500 to-lavender-600 bg-clip-text text-transparent">
              <span className="inline-block">2人の恋愛を、</span>
              <span className="inline-block">もっと知ろう。</span>
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl animate-fade-up text-[0.8125rem] [animation-delay:0.2s] leading-relaxed text-ink-soft sm:text-sm">
            MBTIとラブタイプを選ぶだけ。あなたや好きな人の性格・恋愛傾向、2人の相性を無料でチェックできます。
          </p>
          <div className="mt-5 flex items-end justify-center gap-1 sm:gap-4" aria-hidden="true">
            {HERO_CHARS.map(([m, l], i) => (
              <div key={m + l} className="animate-char-in" style={{ animationDelay: `${0.3 + i * 0.12}s` }}>
                <div className="animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                  <TypeIllustration mbti={m} loveTypeCode={l} image={loveTypeImagePath(l)} alt="" size={i % 2 ? 64 : 76} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative mx-auto -mt-2 max-w-2xl px-4" aria-label="タイプを選んで分析する">
        <SearchTabs />
      </section>

      <section className="mx-auto mt-12 max-w-4xl px-4">
        <h2 className="text-center text-xl font-bold">使い方はかんたん3ステップ</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ["タイプを選ぶ", "自分や好きな人のMBTIとラブタイプを選びます。"],
            ["分析を読む", "性格や恋愛傾向、すれ違いやすい場面をチェック。"],
            ["相性を見る", "2人の共通点や違い、関係を深めるヒントがわかります。"],
          ].map(([t, d], i) => (
            <li key={t} className="card flex items-start gap-3 p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pink-400 text-sm font-bold text-white">{i + 1}</span>
              <div>
                <p className="font-bold">{t}</p>
                <p className="text-[0.8125rem] leading-relaxed text-ink-soft">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {ready.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl px-4">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-bold">読めるタイプ分析</h2>
            <Link href="/types/" className="text-sm font-bold text-pink-600">すべて見る ›</Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ready.map((t) => (
              <TypeCard key={t.slug} t={t} />
            ))}
          </div>
        </section>
      )}

      {columns.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl px-4" aria-labelledby="home-column">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2 id="home-column" className="text-xl font-bold">恋愛コラム</h2>
              <p className="text-[0.8125rem] text-ink-soft">あの人の気持ちを、もう少し深く。</p>
            </div>
            <Link href="/column/" className="shrink-0 text-sm font-bold text-pink-600">すべて見る ›</Link>
          </div>
          <HomeColumns latest={columns} popular={popular} />
        </section>
      )}

      <section className="mx-auto mt-12 max-w-4xl px-4">
        <h2 className="text-center text-xl font-bold">MBTIの4グループ</h2>
        <p className="mt-1 text-center text-xs text-ink-soft">本サイトでは4つのグループを色分けして表示しています</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.values(MBTI_GROUPS).map((g) => (
            <div key={g.key} className={`rounded-3xl p-4 text-center ${GROUP_CLASSES[g.key].bg}`}>
              <p className={`text-lg font-bold ${GROUP_CLASSES[g.key].text}`}>{g.key}</p>
              <p className="text-xs text-ink-soft">{g.label.replace(/（.*）/, "")}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/types/" className="btn-secondary">256タイプ一覧</Link>
          <Link href="/compatibility/" className="btn-secondary">詳しい相性チェック</Link>
          <Link href="/method/" className="btn-secondary">分析方法について</Link>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
    </>
  );
}
