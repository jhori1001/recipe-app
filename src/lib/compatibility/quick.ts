/**
 * 簡易相性チェック（分類軸の一致度）。
 *
 * 各軸の近さ = 同じ分類なら 0.9、違う分類なら 0.3（config/scoring.ts）
 * 一致度 = 各軸の近さを軸の重みで加重平均して × 100（整数に四捨五入）
 * MBTI分類・ラブタイプ分類の一致度は、それぞれの4軸だけで同じように計算
 *
 * これは「性格分類上の似ている度合い」であり、恋愛の成功率ではありません。
 * 乱数は使わず、同じ入力なら必ず同じ結果になります。自分と相手を入れ替えても結果は同じです。
 */
import { ALL_AXES, type AxisDef } from "@config/axes";
import { AXIS_SIMILARITY, AXIS_WEIGHTS } from "@config/scoring";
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
  /** 30〜90 の整数（config/scoring.ts の設定による） */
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
  const score = (src: "mbti" | "love" | "all") => {
    const list = axes.filter((a) => src === "all" || a.axis.source === src);
    const w = list.reduce((sum, a) => sum + AXIS_WEIGHTS[a.axis.key], 0);
    const v = list.reduce((sum, a) => sum + AXIS_WEIGHTS[a.axis.key] * (a.match ? AXIS_SIMILARITY.same : AXIS_SIMILARITY.different), 0);
    return Math.round((v / w) * 100);
  };
  const matchCount = count("all");
  const mbtiMatchCount = count("mbti");
  const loveMatchCount = count("love");
  return {
    axes,
    matchCount,
    overall: score("all"),
    mbtiMatchCount,
    mbti: score("mbti"),
    loveMatchCount,
    love: score("love"),
    sameType: self.mbti === partner.mbti && self.loveTypeCode === partner.loveTypeCode,
  };
}
