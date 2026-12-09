/**
 * 全256通り（MBTI16 × ラブタイプ16）のタイプマスター。
 * 設定ファイルから決定的に生成するため、記事データが無くても全256件が存在します。
 */
import { MBTI_CODES, type MbtiCode, isMbtiCode, mbtiGroupOf, type MbtiGroupKey } from "@config/mbti";
import { LOVE_TYPES, isLoveTypeCode } from "@config/loveTypes";

export interface TypeMaster {
  /** 例: "ENFP-LCRO" */
  id: string;
  /** 例: "enfp-lcro"（URL: /types/enfp-lcro/） */
  slug: string;
  mbti: MbtiCode;
  mbtiGroup: MbtiGroupKey;
  loveTypeCode: string;
  loveTypeName: string;
  /** 例: "ENFP×ボス猫" */
  label: string;
  /** 0〜255 の通し番号（MBTI順 × ラブタイプ順） */
  index: number;
}

export function makeId(mbti: string, loveCode: string): string {
  return `${mbti.toUpperCase()}-${loveCode.toUpperCase()}`;
}

/** note管理データの固有ID（例: "ENFP-LCRO" → "ENFP_LCRO"） */
export function noteIdOf(typeId: string): string {
  return typeId.toUpperCase().replace("-", "_");
}

export function makeSlug(mbti: string, loveCode: string): string {
  return `${mbti.toLowerCase()}-${loveCode.toLowerCase()}`;
}

export const TYPE_MASTER: readonly TypeMaster[] = MBTI_CODES.flatMap((mbti, mi) =>
  LOVE_TYPES.map((lt, li) => ({
    id: makeId(mbti, lt.code),
    slug: makeSlug(mbti, lt.code),
    mbti,
    mbtiGroup: mbtiGroupOf(mbti),
    loveTypeCode: lt.code,
    loveTypeName: lt.name,
    label: `${mbti}×${lt.name}`,
    index: mi * LOVE_TYPES.length + li,
  })),
);

const BY_SLUG = new Map(TYPE_MASTER.map((t) => [t.slug, t]));
const BY_ID = new Map(TYPE_MASTER.map((t) => [t.id, t]));

export function getMasterBySlug(slug: string): TypeMaster | undefined {
  return BY_SLUG.get(slug.toLowerCase());
}

export function getMasterById(id: string): TypeMaster | undefined {
  return BY_ID.get(id.toUpperCase());
}

export function getMaster(mbti: string, loveCode: string): TypeMaster | undefined {
  return BY_ID.get(makeId(mbti, loveCode));
}

/** "ENFP-LCRO" / "enfp-lcro" のどちらでも検証 */
export function isValidTypeKey(key: string): boolean {
  const m = key.toUpperCase().match(/^([A-Z]{4})-([A-Z]{4})$/);
  return !!m && isMbtiCode(m[1]) && isLoveTypeCode(m[2]);
}
