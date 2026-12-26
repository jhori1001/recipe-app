/**
 * 無料分析記事（Markdown）の見出し定義。
 * Markdown内の「## 見出し」はこの title と完全一致させる必要があります。
 * 並び順もこの順番で表示されます。CONTENT_SCHEMA.md と同期させること。
 */

export type ArticleMode = "self" | "partner";

export interface SectionDef {
  key: string;
  title: string;
  required: boolean;
  /** 目安文字数（スクリプトで警告表示に使用） */
  minChars: number;
  maxChars: number;
  /** 箇条書きの件数指定（あるある10選など） */
  listItems?: number;
}

export const ARTICLE_SECTIONS: Record<ArticleMode, SectionDef[]> = {
  self: [
    { key: "basicPersonality", title: "基本性格", required: true, minChars: 120, maxChars: 800 },
    { key: "loveTendency", title: "恋愛傾向", required: true, minChars: 120, maxChars: 800 },
    { key: "loveAruaru", title: "恋愛あるある10選", required: true, minChars: 120, maxChars: 1200, listItems: 10 },
    { key: "strengths", title: "恋愛における長所", required: true, minChars: 60, maxChars: 600 },
    { key: "weaknesses", title: "恋愛における短所", required: true, minChars: 60, maxChars: 600 },
    { key: "values", title: "恋愛で大切にする価値観", required: true, minChars: 60, maxChars: 600 },
    { key: "behaviorsTowardCrush", title: "好きな人に対して出やすい行動", required: true, minChars: 60, maxChars: 700 },
    { key: "student", title: "学生の場合", required: false, minChars: 50, maxChars: 400 },
    { key: "worker", title: "社会人の場合", required: false, minChars: 50, maxChars: 400 },
    { key: "afterDating", title: "付き合ってからの変化", required: false, minChars: 50, maxChars: 400 },
    { key: "worries", title: "恋愛で悩みやすいこと", required: true, minChars: 60, maxChars: 600 },
    { key: "hints", title: "自分らしい恋愛のヒント", required: true, minChars: 60, maxChars: 700 },
  ],
  partner: [
    { key: "basicPersonality", title: "相手の基本性格", required: true, minChars: 120, maxChars: 800 },
    { key: "loveTendency", title: "相手の恋愛傾向", required: true, minChars: 120, maxChars: 800 },
    { key: "values", title: "大切にしている価値観", required: true, minChars: 60, maxChars: 600 },
    { key: "attractedTo", title: "好きになりやすい相手の傾向", required: true, minChars: 60, maxChars: 600 },
    { key: "distance", title: "恋愛における距離感", required: true, minChars: 60, maxChars: 600 },
    { key: "affection", title: "愛情表現の傾向", required: true, minChars: 60, maxChars: 600 },
    { key: "student", title: "学生の場合", required: false, minChars: 50, maxChars: 400 },
    { key: "worker", title: "社会人の場合", required: false, minChars: 50, maxChars: 400 },
    { key: "lowEnergy", title: "元気がないときの様子", required: false, minChars: 50, maxChars: 400 },
    { key: "misunderstandings", title: "すれ違いやすい場面", required: true, minChars: 60, maxChars: 700 },
    { key: "hints", title: "相手を理解するためのヒント", required: true, minChars: 60, maxChars: 700 },
  ],
};

export const MODE_LABEL: Record<ArticleMode, string> = {
  self: "自己分析モード",
  partner: "相手理解モード",
};
