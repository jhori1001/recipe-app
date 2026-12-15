import { notFound } from "next/navigation";
import Link from "next/link";
import { COLUMN_AUTHOR, COLUMN_STATUS_LABEL, columnCategory } from "@config/columns";
import { MBTI_NICKNAMES, type MbtiCode } from "@config/mbti";
import { loveTypeByCode } from "@config/loveTypes";
import { SITE } from "@config/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MbtiBadge, LoveBadge } from "@/components/GroupBadge";
import { ShareButtons } from "@/components/ShareButtons";
import { TrackView } from "@/components/TrackView";
import { ColumnCard } from "@/components/column/ColumnCard";
import { ColumnCtaLink } from "@/components/column/ColumnCta";
import { getColumns, getColumn, isIndexableColumn, relatedColumns, toColumnSummary, dateOf } from "@/lib/columns/loader";
import { renderColumn } from "@/lib/columns/markdown";
import { formatColumnDate } from "@/lib/columns/format";
import { publishedNotes } from "@/lib/content/loader";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import type { Column, ColumnFormat } from "@/lib/columns/types";

export const dynamicParams = false;

export function generateStaticParams() {
  const list = getColumns().map((c) => ({ slug: c.slug }));
  // 記事が1件もない場合でも静的書き出しが失敗しないよう、表示されないダミーを1件返す
  return list.length ? list : [{ slug: "_none" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getColumn(slug);
  if (!c) return {};
  const meta = buildMetadata({
    title: c.title,
    description: c.description,
    path: `/column/${c.slug}/`,
    noindex: !isIndexableColumn(c),
    image: ogImageOf(c),
  });
  return {
    ...meta,
    keywords: [c.mainKeyword, ...c.relatedKeywords],
    openGraph: { ...meta.openGraph, type: "article", publishedTime: dateOf(c), modifiedTime: c.updatedAt, section: columnCategory(c.category)?.label },
  };
}

/** OGP用 PNG（SNS の互換性のため WebP と同名の .png を用意） */
function ogImageOf(c: Column) {
  return c.thumbnail.replace(/\.webp$/, ".png");
}

const TOC_LABEL: Record<ColumnFormat, string> = {
  checklist: "チェックする項目",
  guide: "この記事の流れ",
  examples: "目次",
  comparison: "比べるポイント",
  qa: "知りたいこと",
};

export default async function ColumnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getColumn(slug);
  if (!c) notFound();

  const cat = columnCategory(c.category);
  const { introHtml, sections } = renderColumn(c.body, { isLinkableColumn: (s) => !!getColumn(s) });
  const related = relatedColumns(c).map(toColumnSummary);
  const mainMbti = c.cta.typeMbti ?? c.mbti[0];
  const typeSlug = c.cta.typeSlug;
  const love = typeSlug ? loveTypeByCode(typeSlug.split("-")[1].toUpperCase()) : undefined;
  const partnerMbti = c.cta.partnerMbti ?? mainMbti;
  const typeHref = typeSlug ? `/types/${typeSlug}/partner/` : mainMbti ? `/types/#${mainMbti.toLowerCase()}` : "/types/";
  const compatHref = typeSlug ? `/compatibility/?partner=${typeSlug}` : partnerMbti ? `/compatibility/?pm=${partnerMbti}` : "/compatibility/";
  const allNotes = Object.values(publishedNotes());
  const note = c.noteUrl ? allNotes.find((n) => n.url === c.noteUrl) ?? null : null;
  // 個別指定がなければ、記事のMBTIに合う公開済みnoteを自動で出す（記事のラブタイプを優先・最大4件）
  const mbtiNotes =
    note || !mainMbti
      ? []
      : allNotes
          .filter((n) => n.id.startsWith(`${mainMbti}_`))
          .sort((a, b) => Number(c.loveTypes.includes(b.id.split("_")[1] as never)) - Number(c.loveTypes.includes(a.id.split("_")[1] as never)))
          .slice(0, 4);
  const midAt = Math.max(1, Math.ceil(sections.length / 2));
  const url = absoluteUrl(`/column/${c.slug}/`);
  const published = dateOf(c);
  const updated = c.updatedAt && c.updatedAt.slice(0, 10) !== published.slice(0, 10) ? c.updatedAt : null;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: c.title,
    description: c.description,
    image: [absoluteUrl(ogImageOf(c))],
    datePublished: published,
    dateModified: c.updatedAt,
    inLanguage: "ja",
    articleSection: cat?.label,
    keywords: [c.mainKeyword, ...c.relatedKeywords].join(","),
    author: { "@type": "Organization", name: COLUMN_AUTHOR.name, url: absoluteUrl(COLUMN_AUTHOR.url) },
    publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(c.sources.length ? { citation: c.sources.map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url })) } : {}),
  };

  const midCta = mainMbti ? (
    <aside className="cta-box my-8" aria-label="タイプ分析への案内">
      <p className="text-[0.8125rem] font-bold text-pink-600">♡ もっと具体的に知りたい人へ</p>
      <p className="mt-1 text-[0.9375rem] font-bold leading-relaxed">
        同じ{mainMbti}でも、恋愛傾向は一人ひとり違います。
      </p>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">
        MBTIとラブタイプを組み合わせることで、あの人の恋愛のクセや、気持ちの伝え方をもう少し具体的に考えられます。
      </p>
      <ColumnCtaLink href={typeHref} slug={c.slug} target="type" position="middle" className="btn-primary mt-3 w-full sm:w-auto">
        {typeSlug && love ? `${mainMbti}×${love.name}の恋愛傾向を見る` : `${mainMbti}の16種類の恋愛タイプを見る`}
      </ColumnCtaLink>
    </aside>
  ) : null;

  return (
    <>
      <TrackView event="column_view" params={{ column: c.slug, category: c.category, mbti: c.mbti.join(","), status: c.status }} />
      <Breadcrumbs
        items={[
          { href: "/column/", label: "恋愛コラム" },
          ...(cat ? [{ href: `/column/category/${cat.slug}/`, label: cat.label }] : []),
          { href: `/column/${c.slug}/`, label: c.shortTitle ?? c.title },
        ]}
      />
      <article className="mx-auto max-w-3xl px-4 pb-6 pt-4" data-column={c.slug}>
        {c.status !== "published" && (
          <p className="mb-4 rounded-2xl bg-ink/85 px-4 py-2 text-center text-xs font-bold text-white" data-column-preview>
            プレビュー表示（{COLUMN_STATUS_LABEL[c.status]}）：本番環境には表示されません
          </p>
        )}

        <header>
          <div className="overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-soft)] ring-1 ring-pink-100">
            {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため最適化済み WebP をそのまま表示 */}
            <img src={c.thumbnail} alt={c.thumbnailAlt} width={1200} height={630} fetchPriority="high" className="aspect-[1200/630] w-full object-cover" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {cat && (
              <Link href={`/column/category/${cat.slug}/`} className="chip bg-pink-50 text-pink-700 ring-1 ring-pink-100">
                <span aria-hidden="true" className="mr-1">{cat.icon}</span>
                {cat.label}
              </Link>
            )}
            {c.mbti.map((m) => (
              <Link key={m} href={`/column/?mbti=${m}`} aria-label={`${m}のコラム一覧`}>
                <MbtiBadge mbti={m} />
              </Link>
            ))}
            {c.loveTypes.map((l) => (
              <LoveBadge key={l} name={loveTypeByCode(l)?.name ?? l} />
            ))}
          </div>
          <h1 className="mt-3 text-[1.375rem] font-bold leading-snug tracking-wide sm:text-[1.75rem]">{c.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span>
              公開日 <time dateTime={published}>{formatColumnDate(published)}</time>
            </span>
            {updated && (
              <span>
                更新日 <time dateTime={updated}>{formatColumnDate(updated)}</time>
              </span>
            )}
            <span>読了目安 約{c.readMinutes}分</span>
          </div>
          <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-white/80 p-3 ring-1 ring-pink-100">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-300 to-lavender-400 text-sm text-white" aria-hidden="true">♡</span>
            <p className="text-[0.75rem] leading-snug text-ink-soft">
              <span className="font-bold text-ink">文：{COLUMN_AUTHOR.name}</span>
              <br />
              性格分類をもとにした編集部の考察です。<Link href="/method/" className="text-pink-600 underline underline-offset-2">分析方法について</Link>
            </p>
          </div>
        </header>

        <div className="prose-article prose-column mt-6" dangerouslySetInnerHTML={{ __html: introHtml }} />

        {c.points && c.points.length > 0 && (
          <aside className="box box-summary mt-5">
            <p className="box-title"><span aria-hidden="true">📝</span>この記事でわかること</p>
            <ul>
              {c.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </aside>
        )}

        {sections.length >= 3 && (
          <nav aria-label="目次" className="toc mt-6">
            <p className="toc-title">{TOC_LABEL[c.format]}</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.heading}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {sections.map((s, i) => (
          <div key={s.id}>
            <section aria-labelledby={s.id} className="mt-10">
              <h2 id={s.id} className="column-h2 scroll-mt-20" dangerouslySetInnerHTML={{ __html: s.headingHtml }} />
              <div className="prose-article prose-column" dangerouslySetInnerHTML={{ __html: s.html }} />
            </section>
            {i + 1 === midAt && midCta}
          </div>
        ))}

        <aside className="mt-8 rounded-2xl bg-lavender-50 p-4 text-[0.75rem] leading-relaxed text-ink-soft">
          この記事は、MBTIなどの性格分類をもとにした編集部の考察です。同じタイプでも気持ちや行動には大きな個人差があり、特定の人の気持ちや恋愛の結果を断定するものではありません。
        </aside>

        {/* 記事下：相性チェックへの導線 */}
        <section className="card mt-8 bg-gradient-to-br from-pink-50 to-lavender-50 p-5 text-center sm:p-6" aria-label="相性チェックへの案内">
          <p className="text-2xl" aria-hidden="true">💞</p>
          <p className="mt-1 text-lg font-bold">あなたとあの人の恋愛相性は？</p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">
            MBTIとラブタイプを選ぶだけで、2人の共通点やすれ違いやすいポイントがわかります。
          </p>
          <ColumnCtaLink href={compatHref} slug={c.slug} target="compat" position="bottom" className="btn-primary mt-4 w-full sm:w-auto">
            2人の相性を無料でチェックする
          </ColumnCtaLink>
          <p className="mt-2 text-[0.6875rem] text-ink-soft">※相性の数値は性格の傾向の近さを表す目安で、恋愛の成功率ではありません。</p>
          {mainMbti && (
            <ColumnCtaLink href={typeHref} slug={c.slug} target="type" position="bottom" className="btn-secondary mt-3 w-full sm:w-auto">
              {typeSlug && love ? `${mainMbti}×${love.name}の分析を読む` : `${mainMbti}（${MBTI_NICKNAMES[mainMbti as MbtiCode] ?? ""}）の恋愛タイプを見る`}
            </ColumnCtaLink>
          )}
        </section>

        {note && (
          <section className="card mt-4 p-5 text-center" aria-label="関連するnote">
            <p className="chip mx-auto bg-pink-50 text-pink-700">有料記事（note）</p>
            <p className="mt-2 text-sm font-bold">{note.title}</p>
            <ColumnCtaLink href={note.url} slug={c.slug} target="note" position="bottom" external className="btn-secondary mt-3">
              noteで読む（{note.price}円）
            </ColumnCtaLink>
            <p className="mt-2 text-[0.6875rem] text-ink-soft">外部サイト（note）に移動します</p>
          </section>
        )}

        {mbtiNotes.length > 0 && (
          <section className="card mt-4 p-5" aria-label="関連するnote" data-column-notes={mbtiNotes.length}>
            <p className="chip mx-auto block w-fit bg-pink-50 text-pink-700">有料記事（note）</p>
            <p className="mt-2 text-center text-sm font-bold">{mainMbti}の好きな人について、もっと詳しく</p>
            <ul className="mt-3 space-y-2">
              {mbtiNotes.map((n) => (
                <li key={n.id}>
                  <ColumnCtaLink href={n.url} slug={c.slug} target="note" position="bottom" external className="btn-secondary w-full text-left">
                    {n.title}（{n.price}円）
                  </ColumnCtaLink>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-center text-[0.6875rem] text-ink-soft">外部サイト（note）に移動します。内容は恋愛の結果を保証するものではありません。</p>
          </section>
        )}

        {c.sources.length > 0 && (
          <section className="mt-8" aria-labelledby="sources">
            <h2 id="sources" className="text-sm font-bold">出典・参考文献</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.75rem] leading-relaxed text-ink-soft">
              {c.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-pink-600">
                    {s.title}
                  </a>
                  {s.publisher && `（${s.publisher}）`}
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="card mt-8 p-5 text-center" aria-label="この記事をシェア">
          <p className="text-sm font-bold">この記事をシェアする</p>
          <div className="mt-3">
            <ShareButtons url={url} text={`${c.title}｜${SITE.name}`} contentType="column" itemId={c.slug} />
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-10" aria-labelledby="related">
            <h2 id="related" className="text-lg font-bold">あわせて読みたい</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4">
              {related.map((r) => (
                <ColumnCard key={r.slug} c={r} compact />
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href="/column/" className="btn-secondary">恋愛コラム一覧へ</Link>
          {cat && <Link href={`/column/category/${cat.slug}/`} className="btn-secondary">{cat.label}の記事</Link>}
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
    </>
  );
}
