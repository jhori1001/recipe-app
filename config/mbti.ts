/**
 * MBTI 16タイプと分類軸・グループ定義。
 * 「MBTI」は登録商標です。本サイトは公式サービスとは無関係の独自考察サイトです。
 * 配色は本サイト独自のデザイン配色です（公式配色ではありません）。
 */

export const MBTI_CODES = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP",
] as const;

export type MbtiCode = (typeof MBTI_CODES)[number];

export type MbtiGroupKey = "NT" | "NF" | "SJ" | "SP";

export interface MbtiGroup {
  key: MbtiGroupKey;
  label: string;
  /** 本サイト独自の配色名 */
  colorName: string;
  color: { main: string; soft: string; text: string };
}

export const MBTI_GROUPS: Record<MbtiGroupKey, MbtiGroup> = {
  NT: { key: "NT", label: "分析家グループ（NT）", colorName: "パープル", color: { main: "#b69cf0", soft: "#f1ebff", text: "#5b3fa8" } },
  NF: { key: "NF", label: "理想家グループ（NF）", colorName: "グリーン", color: { main: "#8fd4ae", soft: "#e7f7ee", text: "#2f7a52" } },
  SJ: { key: "SJ", label: "堅実家グループ（SJ）", colorName: "ブルー", color: { main: "#8fc3ef", soft: "#e8f3fd", text: "#2f6593" } },
  SP: { key: "SP", label: "探検家グループ（SP）", colorName: "イエロー", color: { main: "#f6cf6b", soft: "#fff6dc", text: "#8a6510" } },
};

/** 各タイプの短い呼び名（本サイト独自の表現） */
export const MBTI_NICKNAMES: Record<MbtiCode, string> = {
  INTJ: "戦略家タイプ", INTP: "探究者タイプ", ENTJ: "統率者タイプ", ENTP: "発明家タイプ",
  INFJ: "洞察者タイプ", INFP: "夢想家タイプ", ENFJ: "応援者タイプ", ENFP: "冒険者タイプ",
  ISTJ: "誠実家タイプ", ISFJ: "守り手タイプ", ESTJ: "まとめ役タイプ", ESFJ: "世話役タイプ",
  ISTP: "職人タイプ", ISFP: "アーティストタイプ", ESTP: "行動派タイプ", ESFP: "エンターテイナータイプ",
};

export function isMbtiCode(v: string): v is MbtiCode {
  return (MBTI_CODES as readonly string[]).includes(v);
}

export function mbtiGroupOf(code: MbtiCode): MbtiGroupKey {
  const n = code[1] === "N";
  if (n) return code[2] === "T" ? "NT" : "NF";
  return code[3] === "J" ? "SJ" : "SP";
}
