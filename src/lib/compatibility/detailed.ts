/**
 * 詳細相性チェック（恋愛価値観5項目の回答比較）。
 *
 * 項目別一致度 = 100 × (1 − |自分の回答 − 相手の回答| ÷ 4)
 * 総合一致度   = 5項目すべてに双方が回答している場合のみ、項目別一致度の平均
 *
 * 未回答（null）は計算に含めず、0点扱いもしません。相手の回答を推測で補うこともしません。
 */
import { DETAILED_QUESTIONS, type DetailedQuestion } from "@config/detailedQuestions";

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

export function itemScore(a: Answer, b: Answer): number | null {
  if (a == null || b == null) return null;
  return 100 * (1 - Math.abs(a - b) / 4);
}

export function computeDetailed(
  self: Answer[],
  partner: Answer[],
  partnerSource: PartnerAnswerSource = "partner",
): DetailedResult {
  const items = DETAILED_QUESTIONS.map((q, i) => {
    const s = self[i] ?? null;
    const p = partner[i] ?? null;
    const score = itemScore(s, p);
    return { question: q, self: s, partner: p, score, diff: score == null ? null : Math.abs((s as number) - (p as number)) };
  });
  const scored = items.filter((i) => i.score != null);
  const overall =
    scored.length === DETAILED_QUESTIONS.length
      ? scored.reduce((sum, i) => sum + (i.score as number), 0) / scored.length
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
