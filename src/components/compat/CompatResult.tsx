"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getMasterBySlug } from "@/lib/master";
import { computeQuick } from "@/lib/compatibility/quick";
import { computeDetailed, decodeAnswers } from "@/lib/compatibility/detailed";
import { explainQuick, detailedComment, DETAILED_GUESS_NOTE } from "@/lib/compatibility/explain";
import { track, withUtm } from "@/lib/analytics";
import { LOVE_AXES } from "@config/loveTypes";
import { absoluteUrl } from "@/lib/seo";
import { SITE } from "@config/site";
import { formatScore } from "@/lib/format";
import { ScoreRing } from "./ScoreRing";
import { AnswersRadar, ItemScoreBars } from "./Charts";
import { ShareImageButton } from "./ShareImageButton";
import { siteHost } from "./shareImage";
import { TypeIllustration } from "../TypeIllustration";
import { PairCircles } from "../PairVisual";
import { MbtiBadge, LoveBadge } from "../GroupBadge";
import { ShareButtons } from "../ShareButtons";
import { NoteCta } from "../NoteCta";
import type { TypeSummary } from "@/lib/content/types";

function Section({ title, children, emoji }: { title: string; children: React.ReactNode; emoji?: string }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        {emoji && <span aria-hidden="true">{emoji}</span>}
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function CompatResult({ summaries }: { summaries: TypeSummary[] }) {
  const sp = useSearchParams();
  const selfSlug = sp.get("self") ?? "";
  const partnerSlug = sp.get("partner") ?? "";
  const self = getMasterBySlug(selfSlug);
  const partner = getMasterBySlug(partnerSlug);
  const sa = sp.get("sa");
  const pa = sp.get("pa");
  const partnerSource = sp.get("ps") === "guess" ? "guess" : "partner";

  const bySlug = useMemo(() => new Map(summaries.map((s) => [s.slug, s])), [summaries]);
  const quick = useMemo(() => (self && partner ? computeQuick(self, partner) : null), [self, partner]);
  const explanation = useMemo(() => (quick ? explainQuick(quick) : null), [quick]);
  const detailed = useMemo(
    () => (sa || pa ? computeDetailed(decodeAnswers(sa), decodeAnswers(pa), partnerSource, self && partner ? { self, partner } : undefined) : null),
    [sa, pa, partnerSource, self, partner],
  );

  useEffect(() => {
    if (self && partner) {
      track("compat_check", {
        self_type: self.id,
        partner_type: partner.id,
        pair: `${self.id}__${partner.id}`,
        kind: detailed ? "detailed" : "quick",
      });
    }
  }, [self, partner, detailed]);

  if (!self || !partner || !quick || !explanation) {
    return (
      <div className="card p-8 text-center">
        <p className="text-3xl" aria-hidden="true">🔍</p>
        <h1 className="mt-2 text-lg font-bold">タイプが選ばれていません</h1>
        <p className="mt-2 text-sm text-ink-soft">2人のMBTIとラブタイプを選んで、相性をチェックしましょう。</p>
        <Link href="/compatibility/" className="btn-primary mt-4">相性チェックへ</Link>
      </div>
    );
  }

  const sSum = bySlug.get(self.slug);
  const pSum = bySlug.get(partner.slug);
  const isGuess = detailed?.partnerSource === "guess";
  const partnerAnsLabel = isGuess ? "相手（推測）" : "相手";
  const pageUrl = absoluteUrl(`/compatibility/result/?self=${self.slug}&partner=${partner.slug}`);
  // シェア画像に載せる共通点（一致した分類の短いラベル）
  const shareCommons = quick.axes
    .filter((a) => a.match)
    .map((a) => {
      const i = a.axis.poles.indexOf(a.selfPole as never);
      return a.axis.source === "love" ? LOVE_AXES[a.axis.index].short[i] : a.axis.poleLabels[i];
    });
  // 画像と一緒に投稿する文章（URLは本番URLが設定されている場合のみ）
  const host = siteHost();
  const captionUrl = host ? withUtm(pageUrl, "image_caption") : null;
  const shareCaption = [
    `${self.label} と ${partner.label} の相性をチェックしたら、性格分類の一致度は${formatScore(quick.overall)}%でした♡`,
    captionUrl ? `あなたも相性をチェックしてみてね ▶ ${captionUrl}` : `あなたも「${SITE.name}」で相性をチェックしてみてね`,
    `#${SITE.name} #MBTI #ラブタイプ #MBTI相性 #${self.mbti} #${partner.mbti}`,
  ].join("\n");
  const editHref = `/compatibility/?${sp.toString()}`;

  return (
    <div className="space-y-5">
      {/* ヘッダー */}
      <section className="card overflow-hidden text-center">
        <div className="bg-gradient-to-br from-pink-50 via-white to-lavender-50 px-4 pb-6 pt-6">
          <p className="text-xs font-bold text-pink-500">2人の相性チェック結果</p>
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            {[
              { m: self, s: sSum, who: "あなた" },
              null,
              { m: partner, s: pSum, who: "相手" },
            ].map((x, i) =>
              x ? (
                <div key={i} className="flex flex-col items-center">
                  {x.s?.pair && x.s.image ? (
                    <PairCircles pair={x.s.pair} image={x.s.image} alt={`${x.m.label}のイラスト`} size={56} />
                  ) : (
                    <TypeIllustration mbti={x.m.mbti} loveTypeCode={x.m.loveTypeCode} image={x.s?.image} alt={`${x.m.label}のイラスト`} size={88} />
                  )}
                  <p className="mt-1 text-[0.75rem] font-bold text-ink-soft">{x.who}</p>
                  <div className="mt-1 flex flex-wrap justify-center gap-1">
                    <MbtiBadge mbti={x.m.mbti} />
                    <LoveBadge name={x.m.loveTypeName} />
                  </div>
                </div>
              ) : (
                <span key={i} className="mt-8 animate-heartbeat text-3xl text-pink-300" aria-hidden="true">♡</span>
              ),
            )}
          </div>
          <h1 className="sr-only">{self.label}と{partner.label}の相性</h1>
        </div>

        <div className="px-4 pb-6 pt-2">
          <div className="flex justify-center">
            <ScoreRing value={quick.overall} label="8つの分類軸の一致度" sub={`${quick.matchCount} / 8 軸が一致`} />
          </div>
          <div className="mt-3 flex justify-center gap-6">
            <ScoreRing value={quick.mbti} label="MBTI分類" size={96} color="#b69cf0" track="#f1ebff" sub={`${quick.mbtiMatchCount}/4`} />
            <ScoreRing value={quick.love} label="ラブタイプ分類" size={96} sub={`${quick.loveMatchCount}/4`} />
            {detailed?.overall != null && (
              <ScoreRing value={detailed.overall} label={isGuess ? "価値観（推測含む）" : "価値観の回答"} size={96} color="#8fd4ae" track="#e7f7ee" />
            )}
          </div>
          <p className="mx-auto mt-4 max-w-md rounded-2xl bg-ivory p-3 text-[0.75rem] leading-relaxed text-ink-soft">
            この数値は<strong className="text-ink">性格分類がどれだけ似ているか</strong>を表す参考指標です。恋愛の成功率や相手の気持ちを示すものではありません。
            似ていても違っていても、それぞれに良さがあります。
            <Link href="/method/" className="ml-1 font-bold text-pink-600 underline">計算方法</Link>
          </p>
          <div className="mt-4 text-center">
            <a href="#share" className="btn-secondary">📸 結果を画像で保存</a>
          </div>
        </div>
      </section>

      {/* 8軸 */}
      <Section title="8つの分類軸のくらべっこ" emoji="🧭">
        <ul className="space-y-2">
          {quick.axes.map((a) => {
            const lbl = (p: string) => a.axis.poleLabels[a.axis.poles.indexOf(p)];
            return (
              <li key={a.axis.key} className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl px-3 py-2 text-center text-[0.75rem] ${a.match ? "bg-pink-50" : "bg-ivory"}`}>
                <span className="font-bold">{lbl(a.selfPole)}</span>
                <span className="flex min-w-20 flex-col items-center">
                  <span className="text-[0.75rem] text-ink-soft">{a.axis.source === "mbti" ? "MBTI" : "ラブタイプ"}・{a.axis.name}</span>
                  <span className={`text-xs font-bold ${a.match ? "text-pink-600" : "text-lavender-600"}`}>{a.match ? "♡ 同じ" : "⇄ ちがう"}</span>
                </span>
                <span className="font-bold">{lbl(a.partnerPole)}</span>
              </li>
            );
          })}
        </ul>
      </Section>

      {explanation.commons.length > 0 && (
        <Section title="2人の共通点" emoji="🤝">
          <ul className="space-y-3">
            {explanation.commons.map((c) => (
              <li key={c.axisName} className="text-[0.875rem] leading-relaxed">
                <span className="chip mb-1 bg-pink-50 text-pink-700">{c.axisName}</span>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {explanation.differences.length > 0 && (
        <Section title="違いを理解するための解説" emoji="🌈">
          <ul className="space-y-3">
            {explanation.differences.map((d) => (
              <li key={d.axisName} className="text-[0.875rem] leading-relaxed">
                <span className="chip mb-1 bg-lavender-50 text-lavender-600">
                  {d.axisName}：あなた {d.selfLabel} ／ 相手 {d.partnerLabel}
                </span>
                <p>{d.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {explanation.deep.map((g) => (
        <Section key={g.title} title={g.title} emoji={g.emoji}>
          <ul className="space-y-3">
            {g.items.map((d) => (
              <li key={d.axisName} className="text-[0.875rem] leading-relaxed">
                <span className={`chip mb-1 ${d.match ? "bg-pink-50 text-pink-700" : "bg-lavender-50 text-lavender-600"}`}>
                  {d.axisName}：{d.match ? "同じ" : "ちがう"}
                </span>
                <p>{d.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      ))}

      <Section title="すれ違いが起きやすいかもしれない場面" emoji="💭">
        <ul className="space-y-3">
          {explanation.scenes.map((s) => (
            <li key={s.id} className="rounded-2xl bg-ivory p-4 text-[0.875rem] leading-relaxed">
              <p className="font-bold text-ink">{s.title}</p>
              <p className="mt-1 text-ink-soft">{s.text}</p>
              <p className="mt-2 rounded-xl bg-white p-2.5 text-[0.8125rem]"><span className="font-bold text-mint-600">ヒント：</span>{s.hint}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="関係を深めるヒント" emoji="🌷">
        <ul className="space-y-2 text-[0.875rem] leading-relaxed">
          {explanation.hints.map((h) => (
            <li key={h} className="flex gap-2"><span className="text-pink-400" aria-hidden="true">♡</span>{h}</li>
          ))}
        </ul>
        {[{ s: sSum, who: "あなた" }, { s: pSum, who: "相手" }].map(({ s, who }) =>
          s && s.compatibilityHints.length > 0 ? (
            <div key={who} className="mt-4 rounded-2xl bg-mint-50 p-3 text-[0.8125rem]">
              <p className="font-bold text-mint-600">{who}（{s.label}）のタイプ分析より</p>
              <ul className="mt-1 space-y-1">
                {s.compatibilityHints.map((h) => <li key={h}>・{h}</li>)}
              </ul>
            </div>
          ) : null,
        )}
      </Section>

      {/* 詳細相性チェック */}
      <Section title="恋愛の価値観くらべ（詳細チェック）" emoji="📊">
        {detailed ? (
          <>
            {isGuess && <p className="mb-3 rounded-xl bg-sp-soft p-2.5 text-xs font-bold text-sp-text">{DETAILED_GUESS_NOTE}</p>}
            <div className="text-center">
              {detailed.overall != null ? (
                <p className="text-sm">
                  総合一致度 <span className="text-2xl font-bold text-pink-600">{formatScore(detailed.overall)}%</span>
                  {isGuess && <span className="ml-1 text-xs text-ink-soft">（推測を含む）</span>}
                </p>
              ) : (
                <p className="text-xs text-ink-soft">5項目すべてに2人が回答すると総合一致度が表示されます（現在 {detailed.answeredBoth} / 5 項目）</p>
              )}
            </div>
            <AnswersRadar result={detailed} partnerLabel={partnerAnsLabel} />
            <h3 className="mt-2 text-sm font-bold">項目別の一致度</h3>
            <ItemScoreBars result={detailed} />
            <ul className="mt-2 space-y-2">
              {detailed.items.map((i) => (
                <li key={i.question.key} className="rounded-2xl bg-ivory p-3 text-[0.8125rem] leading-relaxed">
                  <p className="font-bold">
                    {i.question.label}
                    <span className="ml-2 text-xs font-normal text-ink-soft">
                      あなた {i.self ?? "未回答"} ／ {partnerAnsLabel} {i.partner ?? "未回答"}
                    </span>
                  </p>
                  <p className="mt-0.5 text-ink-soft">{detailedComment(i)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-3 text-center">
              <Link href={editHref} className="btn-secondary">回答を変更する</Link>
            </div>
          </>
        ) : (
          <div className="text-center">
            <p className="text-[0.8125rem] leading-relaxed text-ink-soft">
              「価値観・会話・距離感・愛情表現・会う頻度」の5項目に2人が答えると、レーダーチャートと項目別の比較グラフが表示されます。
            </p>
            <Link href={`/compatibility/?self=${self.slug}&partner=${partner.slug}&sa=_____`} className="btn-primary mt-3">
              詳しい相性チェックに答える
            </Link>
          </div>
        )}
      </Section>

      {/* シェア */}
      <section id="share" className="card scroll-mt-20 p-5 text-center sm:p-6">
        <h2 className="text-lg font-bold">結果を画像で保存・シェア</h2>
        <p className="mt-1 text-xs text-ink-soft">Instagramのストーリーズや TikTok に投稿しやすい縦長画像です</p>
        <div className="mt-4">
          <ShareImageButton
            itemId={`${self.id}__${partner.id}`}
            caption={shareCaption}
            input={{
              selfLabel: self.label,
              partnerLabel: partner.label,
              selfMbti: self.mbti,
              selfLove: self.loveTypeCode,
              partnerMbti: partner.mbti,
              partnerLove: partner.loveTypeCode,
              selfImage: sSum?.image ?? null,
              partnerImage: pSum?.image ?? null,
              quick: quick.overall,
              mbti: quick.mbti,
              love: quick.love,
              detailed: detailed?.overall ?? null,
              detailedIsGuess: isGuess,
              matchCount: quick.matchCount,
              commons: shareCommons,
            }}
          />
        </div>
        <div className="mt-5">
          <ShareButtons url={pageUrl} text={`${self.label}と${partner.label}の相性をチェックしたよ｜${SITE.name}`} contentType="compatibility" itemId={`${self.id}__${partner.id}`} />
        </div>
      </section>

      <NoteCta note={pSum?.note ?? null} typeId={partner.id} typeLabel={partner.label} source="compat_result" isSample={!!pSum?.isSample} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href={`/types/${partner.slug}/partner/`} className="card p-4 text-center text-sm font-bold text-pink-600 hover:ring-pink-200">
          相手（{partner.label}）を詳しく知る ›
        </Link>
        <Link href={`/types/${self.slug}/`} className="card p-4 text-center text-sm font-bold text-pink-600 hover:ring-pink-200">
          自分（{self.label}）を詳しく知る ›
        </Link>
      </div>
      <div className="text-center">
        <Link href="/compatibility/" className="btn-secondary">別の組み合わせを調べる</Link>
      </div>
    </div>
  );
}
