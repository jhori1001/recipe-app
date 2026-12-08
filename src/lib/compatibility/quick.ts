/**
 * 簡易相性チェック（分類軸の一致度）。
 *
 * 一致度 = 一致した分類軸の数 ÷ 8 × 100
 * MBTI分類の一致度 = MBTI 4軸の一致数 ÷ 4 × 100
 * ラブタイプ分類の一致度 = ラブタイプ 4軸の一致数 ÷ 4 × 100
 *
 * これは「性格分類上の似ている度合い」であり、恋愛の成功率ではありません。
 * 乱数は使わず、同じ入力なら必ず同じ結果になります。自分と相手を入れ替えても結果は同じです。
 */
import { ALL_AXES, type AxisDef } from "@config/axes";
import type { TypeMaster } from "../master";

export interface AxisComparison {
  axis: AxisDef;
  selfPole: string;
  partnerPole: string;
  match: boolean;
}

export interface QuickResult {
  axes: AxisComparison[];
  matchCount: number;
  /** 0〜100 */
  overall: number;
  mbtiMatchCount: number;
  mbti: number;
  loveMatchCount: number;
  love: number;
  sameType: boolean;
}

function poleOf(t: Pick<TypeMaster, "mbti" | "loveTypeCode">, axis: AxisDef): string {
  const code = axis.source === "mbti" ? t.mbti : t.loveTypeCode;
  return code[axis.index];
}

export function computeQuick(
  self: Pick<TypeMaster, "mbti" | "loveTypeCode">,
  partner: Pick<TypeMaster, "mbti" | "loveTypeCode">,
): QuickResult {
  const axes = ALL_AXES.map((axis) => {
    const selfPole = poleOf(self, axis);
    const partnerPole = poleOf(partner, axis);
    return { axis, selfPole, partnerPole, match: selfPole === partnerPole };
  });
  const count = (src: "mbti" | "love" | "all") =>
    axes.filter((a) => a.match && (src === "all" || a.axis.source === src)).length;
  const matchCount = count("all");
  const mbtiMatchCount = count("mbti");
  const loveMatchCount = count("love");
  return {
    axes,
    matchCount,
    overall: (matchCount / 8) * 100,
    mbtiMatchCount,
    mbti: (mbtiMatchCount / 4) * 100,
    loveMatchCount,
    love: (loveMatchCount / 4) * 100,
    sameType: self.mbti === partner.mbti && self.loveTypeCode === partner.loveTypeCode,
  };
}
