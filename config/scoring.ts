/**
 * 相性の一致度を計算するための設定値（編集上の設定）。
 *
 * 一致度は「性格分類・回答がどれだけ似ているか」を表す参考指標で、恋愛の成功率ではありません。
 * 次の考え方で、0%・100% のような極端な値になりにくい、きめ細かな数値にしています。
 *  - 同じ分類でも人によって程度の差があるため、分類が同じ軸も「完全に同じ」とはみなさない（AXIS_SIMILARITY.same < 1）
 *  - 分類が違っても、共通する部分は残るため 0 にはしない（AXIS_SIMILARITY.different > 0）
 *  - 軸によって恋愛の場面への影響の大きさが違うとみなし、重みを付ける（AXIS_WEIGHTS）
 *  - 詳細チェックの各項目には、関連するタイプの軸の近さも一部反映する（DETAILED_AXIS_SHARE）
 * 値を変えた場合は docs/COMPATIBILITY_LOGIC.md と /method/ の説明も更新してください。
 */

/** 1つの分類軸の近さ（0〜1） */
export const AXIS_SIMILARITY = { same: 0.9, different: 0.3 } as const;

/** 分類軸の重み（大きいほど一致度への影響が大きい） */
export const AXIS_WEIGHTS: Record<string, number> = {
  mbti_energy: 0.9, // エネルギーの向き：違いが役割分担として働くことも多い
  mbti_perception: 1.2, // ものの見方：会話のかみ合い方に影響しやすい
  mbti_judgement: 1.1, // 判断の仕方：意見が分かれたときの決め方に影響しやすい
  mbti_lifestyle: 1.0, // 生活のスタイル
  love_lead: 0.9, // 恋のリード：違いが役割分担として働くことも多い
  love_cuddle: 1.0, // 甘え方
  love_passion: 1.1, // 恋の進め方
  love_outlook: 1.2, // 恋への向き合い方：恋愛観の土台に近い
};

/** 詳細チェック：回答の差（0〜4）ごとの近さ（0〜1）。同じ回答でも感じ方の幅があるため 1 にはしない */
export const ANSWER_SIMILARITY = [0.96, 0.8, 0.58, 0.36, 0.15] as const;

/** 詳細チェック：各項目に反映する、関連する分類軸の近さの割合（残りは回答の近さ） */
export const DETAILED_AXIS_SHARE = 0.2;

/** 詳細チェックの各項目に関連する分類軸 */
export const DETAILED_RELATED_AXES: Record<string, string[]> = {
  values: ["love_outlook", "mbti_judgement"],
  conversation: ["mbti_energy", "mbti_perception"],
  distance: ["love_cuddle", "mbti_energy"],
  affection: ["love_passion", "mbti_judgement"],
  frequency: ["love_cuddle", "mbti_lifestyle"],
};
