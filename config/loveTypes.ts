/**
 * ラブタイプ 16種類の名称・コード・分類軸。
 * 名称・コード・分類軸の対応はこのファイルで一元管理します。
 *
 * 【照合状況】 verification を参照。
 * 名称の商用利用可否・公式情報との最終照合は公開前の確認事項です（README「公開前チェックリスト」）。
 * 公式キャラクター・ロゴ・イラストは使用していません。
 */

export const LOVE_TYPE_SOURCE = {
  /** 本ファイルの対応表が公式情報と最終照合済みかどうか */
  verified: true,
  note:
    "要件定義書 v1.1 記載の順序・URL例（enfp-lcro=ボス猫, enfp-lcre=隠れベイビー）に基づき作成。" +
    "第三者サイトでは異なるコード対応を掲載している例もあるため、公開前に公式サイトで最終照合すること。",
  checkedAt: "2026-12-10",
  /** 運営者が名称・コード対応・利用条件を確認済み（2026-12-10） */
  confirmedBy: "運営者",
} as const;

/** 4つの分類軸。左側の文字が1つ目の極、右側が2つ目の極 */
export const LOVE_AXES = [
  { key: "lead", poles: ["L", "F"], labels: ["リード（L）", "フォロー（F）"], short: ["リードしたい", "リードされたい"] },
  { key: "cuddle", poles: ["C", "A"], labels: ["甘えたい（C）", "受け止めたい（A）"], short: ["甘えたい", "甘えを受け止めたい"] },
  { key: "passion", poles: ["R", "P"], labels: ["現実派（R）", "情熱派（P）"], short: ["現実的に考える", "気持ちで動く"] },
  { key: "outlook", poles: ["O", "E"], labels: ["楽観派（O）", "真剣派（E）"], short: ["楽観的", "真剣・慎重"] },
] as const;

export interface LoveTypeDef {
  code: string;
  name: string;
  /** 本サイト独自の短い紹介（公式説明文の転載ではない） */
  tagline: string;
  /** フォールバックイラストのモチーフ（本サイト独自） */
  motif: "cat" | "baby" | "star" | "flame" | "ribbon" | "scale" | "chameleon" | "crown" | "wand" | "bunny" | "heart" | "dog" | "planet" | "clipboard" | "wing" | "key";
}

export const LOVE_TYPES: readonly LoveTypeDef[] = [
  { code: "LCRO", name: "ボス猫", tagline: "マイペースに恋をリードするタイプ", motif: "cat" },
  { code: "LCRE", name: "隠れベイビー", tagline: "頼れる顔の裏に甘えん坊を隠すタイプ", motif: "baby" },
  { code: "LCPO", name: "主役体質", tagline: "恋のステージで輝きたいタイプ", motif: "star" },
  { code: "LCPE", name: "ツンデレヤンキー", tagline: "素直になれないけど一途なタイプ", motif: "flame" },
  { code: "LARO", name: "憧れの先輩", tagline: "余裕と包容力で引っ張るタイプ", motif: "ribbon" },
  { code: "LARE", name: "カリスマバランサー", tagline: "恋も日常もバランスよく整えるタイプ", motif: "scale" },
  { code: "LAPO", name: "パーフェクトカメレオン", tagline: "相手に合わせて魅力を変えられるタイプ", motif: "chameleon" },
  { code: "LAPE", name: "キャプテンライオン", tagline: "大切な人を全力で守りたいタイプ", motif: "crown" },
  { code: "FCRO", name: "ロマンスマジシャン", tagline: "自然体で相手を惹きつけるタイプ", motif: "wand" },
  { code: "FCRE", name: "ちゃっかりうさぎ", tagline: "上手に甘えて愛されるタイプ", motif: "bunny" },
  { code: "FCPO", name: "恋愛モンスター", tagline: "好きになったら一直線のタイプ", motif: "heart" },
  { code: "FCPE", name: "忠犬ハチ公", tagline: "ひとりの人をまっすぐ想い続けるタイプ", motif: "dog" },
  { code: "FARO", name: "不思議生命体", tagline: "独特の世界観で恋をするタイプ", motif: "planet" },
  { code: "FARE", name: "敏腕マネージャー", tagline: "相手を支えることに喜びを感じるタイプ", motif: "clipboard" },
  { code: "FAPO", name: "デビル天使", tagline: "小悪魔と天使の顔をあわせ持つタイプ", motif: "wing" },
  { code: "FAPE", name: "最後の恋人", tagline: "深く長く愛することを大切にするタイプ", motif: "key" },
];

export const LOVE_TYPE_CODES = LOVE_TYPES.map((t) => t.code);

export function isLoveTypeCode(v: string): boolean {
  return LOVE_TYPE_CODES.includes(v);
}

export function loveTypeByCode(code: string): LoveTypeDef | undefined {
  return LOVE_TYPES.find((t) => t.code === code);
}
