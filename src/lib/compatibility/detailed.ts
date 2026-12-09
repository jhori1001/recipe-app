/**
 * 詳細相性チェック（恋愛価値観5項目の回答比較）。
 *
 * 回答の近さ   = 回答の差（0〜4）に応じて 0.96 / 0.80 / 0.58 / 0.36 / 0.15（config/scoring.ts）
 * 項目別一致度 = 100 × (0.8 × 回答の近さ ＋ 0.2 × 関連する分類軸の近さ)（整数に四捨五入）
 *               ※タイプが分からない場合は 100 × 回答の近さ
 * 総合一致度   = 5項目すべてに双方が回答している場合のみ、項目別一致度の平均（整数に四捨五入）
 *
 * 未回答（null）は計算に含めず、0点扱いもしません。相手の回答を推測で補うこともしません。
 */
import { DETAILED_QUESTIONS, type DetailedQuestion } from "@config/detailedQuestions";
import { ALL_AXES } from "@config/axes";
import { ANSWER_SIMILARITY, AXIS_SIMILARITY, DETAILED_AXIS_SHARE, DETAILED_RELATED_AXES } from "@config/scoring";

type TypeCodes = { mbti: string; loveTypeCode: string };

export type Answer = 1 | 2 | 3 | 4 | 5 | null;
export type PartnerAnswerSource = "partner" | "guess";

export interface DetailedItemResult {
  question: DetailedQuestion;
  self: Answer;
  partner: Answer;
  /** 双方回答済みのときのみ数値。未回答を含む場合は null */
  score: number | null;
  diff: number | null;
}

export interface DetailedResult {
  items: DetailedItemResult[];
  answeredBoth: number;
  /** 5項目すべて双方回答済みのときのみ数値 */
  overall: number | null;
  partnerSource: PartnerAnswerSource;
}

/** 関連する分類軸の近さ（0〜1）。2人のタイプが分からなければ null */
export function relatedAxisSimilarity(key: string, pair?: { self: TypeCodes; partner: TypeCodes }): number | null {
  if (!pair) return null;
  const keys = DETAILED_RELATED_AXES[key] ?? [];
  const axes = ALL_AXES.filter((a) => keys.includes(a.key));
  if (!axes.length) return null;
  const pole = (t: TypeCodes, i: number, src: string) => (src === "mbti" ? t.mbti : t.loveTypeCode)[i];
  const sum = axes.reduce(
    (s, a) => s + (pole(pair.self, a.index, a.source) === pole(pair.partner, a.index, a.source) ? AXIS_SIMILARITY.same : AXIS_SIMILARITY.different),
    0,
  );
  return sum / axes.length;
}

export function itemScore(a: Answer, b: Answer, axisSimilarity: number | null = null): number | null {
  if (a == null || b == null) return null;
  const answer = ANSWER_SIMILARITY[Math.abs(a - b)];
  const v = axisSimilarity == null ? answer : (1 - DETAILED_AXIS_SHARE) * answer + DETAILED_AXIS_SHARE * axisSimilarity;
  return Math.round(v * 100);
}

export function computeDetailed(
  self: Answer[],
  partner: Answer[],
  partnerSource: PartnerAnswerSource = "partner",
  pair?: { self: TypeCodes; partner: TypeCodes },
): DetailedResult {
  const items = DETAILED_QUESTIONS.map((q, i) => {
    const s = self[i] ?? null;
    const p = partner[i] ?? null;
    const score = itemScore(s, p, relatedAxisSimilarity(q.key, pair));
    return { question: q, self: s, partner: p, score, diff: score == null ? null : Math.abs((s as number) - (p as number)) };
  });
  const scored = items.filter((i) => i.score != null);
  const overall =
    scored.length === DETAILED_QUESTIONS.length
      ? Math.round(scored.reduce((sum, i) => sum + (i.score as number), 0) / scored.length)
      : null;
  return { items, answeredBoth: scored.length, overall, partnerSource };
}

/** URL用エンコード: 回答を "35_24" のように1文字ずつ（未回答は "_"） */
export function encodeAnswers(ans: Answer[]): string {
  return DETAILED_QUESTIONS.map((_, i) => (ans[i] == null ? "_" : String(ans[i]))).join("");
}

export function decodeAnswers(s: string | null | undefined): Answer[] {
  return DETAILED_QUESTIONS.map((_, i) => {
    const c = s?.[i];
    const n = c ? Number(c) : NaN;
    return n >= 1 && n <= 5 && Number.isInteger(n) ? (n as Answer) : null;
  });
}
