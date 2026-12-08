/**
 * 簡易相性チェックで使う8つの分類軸（MBTI 4軸 + ラブタイプ 4軸）。
 * index はタイプコード内の文字位置。
 */
import { LOVE_AXES } from "./loveTypes";

export type AxisSource = "mbti" | "love";

export interface AxisDef {
  key: string;
  source: AxisSource;
  index: number;
  name: string;
  poles: readonly [string, string];
  poleLabels: readonly [string, string];
}

export const MBTI_AXES: AxisDef[] = [
  { key: "mbti_energy", source: "mbti", index: 0, name: "エネルギーの向き", poles: ["E", "I"], poleLabels: ["外向（E）", "内向（I）"] },
  { key: "mbti_perception", source: "mbti", index: 1, name: "ものの見方", poles: ["S", "N"], poleLabels: ["感覚（S）", "直観（N）"] },
  { key: "mbti_judgement", source: "mbti", index: 2, name: "判断の仕方", poles: ["T", "F"], poleLabels: ["思考（T）", "感情（F）"] },
  { key: "mbti_lifestyle", source: "mbti", index: 3, name: "生活のスタイル", poles: ["J", "P"], poleLabels: ["計画（J）", "柔軟（P）"] },
];

const LOVE_AXIS_NAMES: Record<string, string> = {
  lead: "恋のリード",
  cuddle: "甘え方",
  passion: "恋の進め方",
  outlook: "恋への向き合い方",
};

export const LOVE_AXIS_DEFS: AxisDef[] = LOVE_AXES.map((a, i) => ({
  key: `love_${a.key}`,
  source: "love" as const,
  index: i,
  name: LOVE_AXIS_NAMES[a.key],
  poles: a.poles,
  poleLabels: a.labels,
}));

export const ALL_AXES: AxisDef[] = [...MBTI_AXES, ...LOVE_AXIS_DEFS];
