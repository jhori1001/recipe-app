import Link from "next/link";
import { MBTI_GROUPS, MBTI_NICKNAMES, type MbtiCode } from "@config/mbti";
import { loveTypeByCode } from "@config/loveTypes";
import { ARTICLE_SECTIONS, MODE_LABEL, type ArticleMode } from "@config/articleSections";
import { SITE } from "@config/site";
import { Breadcrumbs } from "./Breadcrumbs";
import { TypeIllustration } from "./TypeIllustration";
import { PairHero } from "./PairVisual";
import { MbtiBadge, LoveBadge, groupClasses } from "./GroupBadge";
import { ShareButtons } from "./ShareButtons";
import { NoteCta } from "./NoteCta";
import { PartnerNotePicker } from "./PartnerNotePicker";
import { TrackView } from "./TrackView";
import { TypeCard } from "./TypeCard";
import { ColumnCard } from "./column/ColumnCard";
import { columnsForType } from "@/lib/columns/loader";
import { loadArticle, getRelated, toSummary, publishedNotes } from "@/lib/content/loader";
import { renderMarkdown } from "@/lib/content/markdown";
import { absoluteUrl } from "@/lib/seo";
import type { TypeView } from "@/lib/content/types";

export function typePath(slug: string, mode: ArticleMode) {
  return `/types/${slug}/${mode === "partner" ? "partner/" : ""}`;
}

function TypeBadges({ mbti, name, code }: { mbti: string; name: string; code: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="rounded-full bg-white p-0.5"><MbtiBadge mbti={mbti} size="md" /></span>
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span className="text-pink-300">×</span>
        <span className="rounded-full bg-white p-0.5"><LoveBadge name={name} code={code} size="md" /></span>
      </span>
    </div>
  );
}

export function TypeDetail({ view, mode }: { view: TypeView; mode: ArticleMode }) {
  const { master, content } = view;
  const g = groupClasses(master.mbti);
  const group = MBTI_GROUPS[master.mbtiGroup];
  const lt = loveTypeByCode(master.loveTypeCode);
  const article = view.displayable ? loadArticle(master.slug, mode) : null;
  const related = getRelated(view).map(toSummary);
  const who = mode === "self" ? "あなた" : "好きな人";
  const columns = columnsForType(master.mbti, master.loveTypeCode, 3);
  const path = typePath(master.slug, mode);
  const other: ArticleMode = mode === "self" ? "partner" : "self";

  const facts = content && view.displayable
    ? [
        { title: mode === "self" ? "大切にしやすい価値観" : "相手が大切にしやすい価値観", items: content.relationshipValues },
        { title: "恋愛での長所", items: content.strengths },
        { title: "つまずきやすいところ", items: content.challenges },
        { title: "コミュニケーションの特徴", items: content.communicationTraits },
      ].filter((f) => f.items && f.items.length)
    : [];

  return (
    <>
      <TrackView event="type_view" params={{ mode, mbti: master.mbti, love_type: master.loveTypeCode, type_id: master.id }} />
      <Breadcrumbs
        items={[
          { href: "/types/", label: "タイプ一覧" },
          { href: `/types/${master.slug}/`, label: master.label },
          ...(mode === "partner" ? [{ href: path, label: "相手理解" }] : []),
        ]}
      />

      <article className="mx-auto max-w-3xl px-4 pb-6 pt-4">
        {view.isSample && (
          <p className="mb-3 rounded-2xl bg-sp-soft px-4 py-2 text-center text-xs font-bold text-sp-text">
            これは開発確認用のサンプル記事です（検索エンジンには登録されません）
          </p>
        )}
        {view.isDraftPreview && (
          <p className="mb-3 rounded-2xl bg-lavender-50 px-4 py-2 text-center text-xs font-bold text-lavender-600">
            プレビュー表示中：この記事はまだ公開されていません
          </p>
        )}

        {/* モード切替 */}
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-pink-50 p-1 text-[0.8125rem] font-bold" role="tablist" aria-label="表示モード">
          {(["self", "partner"] as const).map((m) => (
            <Link
              key={m}
              href={typePath(master.slug, m)}
              role="tab"
              aria-selected={m === mode}
              className={`flex min-h-10 items-center justify-center rounded-full px-2 text-center ${m === mode ? "bg-white text-pink-600 shadow-sm" : "text-ink-soft"}`}
            >
              {m === "self" ? "自分として読む" : "好きな人として読む"}
            </Link>
          ))}
        </div>

        <header className={`card overflow-hidden text-center`}>
          {view.pair ? (
            <div className={g.bg}>
              <PairHero pair={view.pair} alt={view.imageAlt}>
                <TypeBadges mbti={master.mbti} name={master.loveTypeName} code={master.loveTypeCode} />
              </PairHero>
            </div>
          ) : (
            <div className={`${g.bg} px-4 pb-5 pt-6`}>
              <TypeIllustration
                mbti={master.mbti}
                loveTypeCode={master.loveTypeCode}
                image={view.image}
                alt={view.imageAlt}
                size={view.image ? 240 : 140}
                shape="card"
                className="mx-auto animate-pop"
                showPendingLabel={!view.image}
              />
              <div className="mt-3 flex justify-center">
                <TypeBadges mbti={master.mbti} name={master.loveTypeName} code={master.loveTypeCode} />
              </div>
            </div>
          )}
          <div className="px-5 pb-6 pt-4">
            <p className="text-xs font-bold text-pink-500">{MODE_LABEL[mode]}</p>
            <h1 className="mt-1 text-[1.375rem] font-bold leading-snug sm:text-[1.625rem]">
              {mode === "partner" ? `好きな人が${master.label}なら` : `${master.label}の性格と恋愛傾向`}
            </h1>
            {view.displayable && content?.catchCopy && (
              <p className={`mt-2 text-[0.9375rem] font-bold ${g.text}`}>「{content.catchCopy}」</p>
            )}
            {view.displayable && (content?.summary || content?.description) && (
              <p className="mx-auto mt-3 max-w-xl text-left text-[0.875rem] leading-relaxed text-ink-soft sm:text-center">
                {content.summary ?? content.description}
              </p>
            )}
            {view.displayable && content?.coreTraits && (
              <ul className="mt-4 flex flex-wrap justify-center gap-1.5" aria-label="性格のキーワード">
                {content.coreTraits.map((t) => (
                  <li key={t} className={`chip ${g.bg} ${g.text}`}>#{t}</li>
                ))}
              </ul>
            )}
          </div>
        </header>

        {!view.displayable && (
          <section className="card mt-5 p-6 text-center" aria-label="準備中">
            <p className="text-3xl" aria-hidden="true">🌱</p>
            <h2 className="mt-2 text-lg font-bold">この組み合わせの分析記事は準備中です</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {master.label}の分析は現在制作中です。公開までもう少しお待ちください。
              <br />
              それまでは、MBTIとラブタイプそれぞれの特徴や、相性チェックをお楽しみください。
            </p>
            <dl className="mx-auto mt-5 grid max-w-md gap-2 text-left text-sm">
              <div className={`rounded-2xl p-3 ${g.bg}`}>
                <dt className={`font-bold ${g.text}`}>{master.mbti}（{MBTI_NICKNAMES[master.mbti as MbtiCode]}）</dt>
                <dd className="text-xs text-ink-soft">{group.label}</dd>
              </div>
              <div className="rounded-2xl bg-pink-50 p-3">
                <dt className="font-bold text-pink-700">{master.loveTypeName}（{master.loveTypeCode}）</dt>
                <dd className="text-xs text-ink-soft">{lt?.tagline}</dd>
              </div>
            </dl>
          </section>
        )}

        {facts.length > 0 && (
          <section className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="基本データ">
            {facts.map((f) => (
              <div key={f.title} className="card p-4">
                <h2 className="text-sm font-bold text-pink-600">{f.title}</h2>
                <ul className="mt-2 space-y-1 text-[0.875rem]">
                  {f.items!.map((i) => (
                    <li key={i} className="flex gap-1.5"><span className="text-pink-300" aria-hidden="true">♡</span>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {view.displayable && (
          <>
            {article ? (
              <>
                <nav aria-label="目次" className="card mt-5 p-4">
                  <p className="text-sm font-bold text-ink">もくじ</p>
                  <ol className="mt-2 grid gap-1 text-[0.8125rem] sm:grid-cols-2">
                    {article.sections.map((s, i) => (
                      <li key={s.key}>
                        <a href={`#${s.key}`} className="flex gap-1.5 rounded-xl px-2 py-1 text-ink-soft hover:bg-pink-50 hover:text-pink-600">
                          <span className="font-bold text-pink-400">{String(i + 1).padStart(2, "0")}</span>
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <div className="mt-5 space-y-4">
                  {article.sections.map((s) => (
                    <section key={s.key} id={s.key} className="card scroll-mt-20 p-5 sm:p-6">
                      <h2 className="flex items-center gap-2 text-lg font-bold">
                        <span className={`h-5 w-1.5 rounded-full ${g.solid}`} aria-hidden="true" />
                        {s.title}
                      </h2>
                      <div className="prose-article mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.markdown) }} />
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <section className="card mt-5 p-6 text-center">
                <p className="text-3xl" aria-hidden="true">✍️</p>
                <h2 className="mt-2 text-lg font-bold">{MODE_LABEL[mode]}の記事は準備中です</h2>
                <p className="mt-2 text-sm text-ink-soft">
                  {ARTICLE_SECTIONS[mode].slice(0, 3).map((s) => s.title).join("・")}などを公開予定です。
                </p>
                <Link href={typePath(master.slug, other)} className="btn-secondary mt-4">
                  {other === "self" ? "自分のこととして読む" : "好きな人のこととして読む"}
                </Link>
              </section>
            )}
          </>
        )}

        {/* ページ下部の導線 */}
        <section className="mt-8 space-y-4" aria-label="次にできること">
          <div className="card bg-gradient-to-br from-pink-50 to-lavender-50 p-5 text-center">
            <p className="text-base font-bold">{who === "あなた" ? "好きな人との相性もチェック" : "あなたとの相性もチェック"}</p>
            <p className="mt-1 text-[0.8125rem] text-ink-soft">2人の共通点や、すれ違いやすい場面がわかります</p>
            <Link
              href={`/compatibility/?${mode === "self" ? "self" : "partner"}=${master.slug}`}
              className="btn-primary mt-3 w-full sm:w-auto"
            >
              2人の相性をチェックする（無料）
            </Link>
          </div>

          {mode === "partner" ? (
            <NoteCta note={view.note} typeId={master.id} typeLabel={master.label} source="partner_page" isSample={view.isSample} />
          ) : (
            <PartnerNotePicker notes={publishedNotes()} />
          )}

          <div className="card p-5 text-center">
            <p className="text-sm font-bold">この結果をシェアする</p>
            <div className="mt-3">
              <ShareButtons
                url={absoluteUrl(path)}
                text={`${master.label}の${mode === "self" ? "性格と恋愛傾向" : "恋愛傾向"}をチェックしたよ｜${SITE.name}`}
                contentType="type"
                itemId={master.id}
              />
            </div>
          </div>

          {columns.length > 0 && (
            <div data-related-columns>
              <div className="flex items-end justify-between">
                <h2 className="text-lg font-bold">{master.mbti}の恋愛コラム</h2>
                <Link href={`/column/?mbti=${master.mbti}`} className="text-sm font-bold text-pink-600">もっと見る ›</Link>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {columns.map((c) => (
                  <ColumnCard key={c.slug} c={c} compact />
                ))}
              </div>
            </div>
          )}

          {related.length > 0 && (
            <div>
              <h2 className="text-lg font-bold">関連するタイプ</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {related.map((t) => (
                  <TypeCard key={t.slug} t={t} href={typePath(t.slug, mode)} />
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link href="/types/" className="btn-secondary">他のタイプを調べる</Link>
            <Link href="/search/" className="btn-secondary">タイプを検索する</Link>
          </div>
        </section>
      </article>
    </>
  );
}
