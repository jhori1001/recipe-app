"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TypeSelect } from "../TypeSelect";
import { AnswerScale } from "./AnswerScale";
import { DETAILED_QUESTIONS } from "@config/detailedQuestions";
import { isMbtiCode } from "@config/mbti";
import { getMasterBySlug, makeSlug } from "@/lib/master";
import { decodeAnswers, encodeAnswers, type Answer, type PartnerAnswerSource } from "@/lib/compatibility/detailed";
import { loadMyType, saveMyType, clearMyType } from "@/lib/myType";

export function CompatForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [selfMbti, setSelfMbti] = useState("");
  const [selfLove, setSelfLove] = useState("");
  const [pMbti, setPMbti] = useState("");
  const [pLove, setPLove] = useState("");
  const [selfAns, setSelfAns] = useState<Answer[]>(() => decodeAnswers(sp.get("sa")));
  const [partnerAns, setPartnerAns] = useState<Answer[]>(() => decodeAnswers(sp.get("pa")));
  const [source, setSource] = useState<PartnerAnswerSource>(sp.get("ps") === "guess" ? "guess" : "partner");
  const [remember, setRemember] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [showDetailed, setShowDetailed] = useState(!!(sp.get("sa") || sp.get("pa")));

  useEffect(() => {
    const s = getMasterBySlug(sp.get("self") ?? "");
    const p = getMasterBySlug(sp.get("partner") ?? "");
    const saved = loadMyType();
    /* eslint-disable react-hooks/set-state-in-effect -- URL・ローカルストレージからの初期値復元 */
    if (s) {
      setSelfMbti(s.mbti);
      setSelfLove(s.loveTypeCode);
    } else if (saved) {
      setSelfMbti(saved.mbti);
      setSelfLove(saved.loveTypeCode);
    }
    if (saved) {
      setHasSaved(true);
      setRemember(true);
    }
    if (p) {
      setPMbti(p.mbti);
      setPLove(p.loveTypeCode);
    } else if (isMbtiCode(sp.get("pm")?.toUpperCase() ?? "")) {
      // コラムからの遷移：相手のMBTIだけ選択済みにする（ラブタイプは選んでもらう）
      setPMbti(sp.get("pm")!.toUpperCase());
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [sp]);

  const ready = !!(selfMbti && selfLove && pMbti && pLove);
  const setAt = (arr: Answer[], i: number, v: Answer) => arr.map((a, j) => (j === i ? v : a));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    if (remember) saveMyType({ mbti: selfMbti, loveTypeCode: selfLove });
    const q = new URLSearchParams({ self: makeSlug(selfMbti, selfLove), partner: makeSlug(pMbti, pLove) });
    if (showDetailed && selfAns.some((a) => a != null)) q.set("sa", encodeAnswers(selfAns));
    if (showDetailed && partnerAns.some((a) => a != null)) {
      q.set("pa", encodeAnswers(partnerAns));
      q.set("ps", source);
    }
    router.push(`/compatibility/result/?${q.toString()}`);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-base font-bold text-pink-600">STEP 1　2人のタイプを選ぶ</h2>
        <div className="space-y-3">
          <p className="text-sm font-bold">あなた</p>
          <TypeSelect idPrefix="cf-self" label="自分" mbti={selfMbti} love={selfLove} onMbti={setSelfMbti} onLove={setSelfLove} />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-pink-500" />
              自分のタイプをこのブラウザに保存する
            </label>
            {hasSaved && (
              <button type="button" className="font-bold text-pink-600 underline" onClick={() => { clearMyType(); setHasSaved(false); setRemember(false); }}>
                保存したタイプを削除
              </button>
            )}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-bold">相手</p>
          <TypeSelect idPrefix="cf-partner" label="相手" mbti={pMbti} love={pLove} onMbti={setPMbti} onLove={setPLove} />
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-pink-600">STEP 2　恋愛の価値観を比べる（任意）</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">5つの質問に1〜5で答えると、回答の近さから詳しい一致度を計算します。答えたくない項目は未回答のままでOKです。</p>
          </div>
          <button type="button" onClick={() => setShowDetailed((v) => !v)} aria-expanded={showDetailed} className="btn-secondary shrink-0 px-4 text-xs">
            {showDetailed ? "閉じる" : "回答する"}
          </button>
        </div>
        {showDetailed && (
          <div className="mt-5 space-y-6">
            <fieldset className="rounded-2xl bg-lavender-50 p-3">
              <legend className="sr-only">相手の回答について</legend>
              <p className="text-xs font-bold text-lavender-600">相手の回答はどうやって入力しますか？</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs font-bold">
                {([["partner", "相手に聞いて入力"], ["guess", "わたしの推測で入力"]] as const).map(([v, l]) => (
                  <label key={v} className={`flex min-h-10 cursor-pointer items-center justify-center rounded-xl px-2 text-center ring-1 ${source === v ? "bg-white text-lavender-600 ring-lavender-400" : "text-ink-soft ring-lavender-100"}`}>
                    <input type="radio" name="ps" value={v} checked={source === v} onChange={() => setSource(v)} className="sr-only" />
                    {l}
                  </label>
                ))}
              </div>
              {source === "guess" && <p className="mt-2 text-[0.75rem] text-ink-soft">推測で入力した回答は、結果画面で「推測」と表示されます。実際の相手の気持ちとは異なる場合があります。</p>}
            </fieldset>
            {DETAILED_QUESTIONS.map((q, i) => (
              <div key={q.key} className="border-t border-pink-100 pt-5 first:border-0 first:pt-0">
                <p className="text-sm font-bold">
                  <span className="mr-1.5 text-pink-400">Q{i + 1}.</span>
                  {q.label}
                </p>
                <p className="mt-0.5 text-[0.8125rem] text-ink-soft">{q.question}</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <AnswerScale name={`sa-${q.key}`} legend="あなたの回答" value={selfAns[i]} onChange={(v) => setSelfAns((a) => setAt(a, i, v))} anchors={q.anchors} />
                  <AnswerScale
                    name={`pa-${q.key}`}
                    legend={source === "guess" ? "相手の回答（推測）" : "相手の回答"}
                    value={partnerAns[i]}
                    onChange={(v) => setPartnerAns((a) => setAt(a, i, v))}
                    anchors={q.anchors}
                    tone="lavender"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <button type="submit" disabled={!ready} className="btn-primary w-full">
        2人の相性をチェックする（無料）
      </button>
      {!ready && <p className="-mt-3 text-center text-xs text-ink-soft">2人のタイプを選ぶとチェックできます</p>}
      <p className="text-center text-[0.75rem] text-ink-soft">入力内容はサーバーに送信されず、ブラウザ内だけで計算されます。</p>
    </form>
  );
}
