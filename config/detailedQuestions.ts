/**
 * 詳細相性チェックの5項目（各5段階）。
 * 回答は 1〜5 の整数。両端の説明は anchors に記載。
 * 「良い/悪い」の方向はなく、2人の回答の近さだけを比べます。
 */
export interface DetailedQuestion {
  key: "values" | "conversation" | "distance" | "affection" | "frequency";
  label: string;
  question: string;
  anchors: readonly [string, string];
}

export const DETAILED_QUESTIONS: readonly DetailedQuestion[] = [
  { key: "values", label: "価値観", question: "恋愛と自分の時間（趣味・友達・勉強や仕事）、どちらを優先したい？", anchors: ["自分の時間を優先", "恋愛を優先"] },
  { key: "conversation", label: "会話のスタイル", question: "2人で話すとき、どんなスタイルが心地いい？", anchors: ["じっくり聞き役", "たくさん話したい"] },
  { key: "distance", label: "恋愛の距離感", question: "付き合っている相手との距離感は？", anchors: ["ひとりの時間も大切", "いつも一緒にいたい"] },
  { key: "affection", label: "愛情表現", question: "好きな気持ちはどう伝えたい？", anchors: ["態度でさりげなく", "言葉でたくさん"] },
  { key: "frequency", label: "会う頻度", question: "理想の会う頻度は？", anchors: ["月1〜2回で十分", "できれば毎日"] },
];

export const SCALE_VALUES = [1, 2, 3, 4, 5] as const;
