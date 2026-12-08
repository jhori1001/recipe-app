/** 自分のタイプをブラウザ内（localStorage）にだけ保存する。サーバーには送信しない。 */
import { SITE } from "@config/site";

export interface SavedType {
  mbti: string;
  loveTypeCode: string;
}

export function loadMyType(): SavedType | null {
  try {
    const v = JSON.parse(localStorage.getItem(SITE.storageKeys.myType) || "null");
    return v && typeof v.mbti === "string" && typeof v.loveTypeCode === "string" ? v : null;
  } catch {
    return null;
  }
}

export function saveMyType(t: SavedType): void {
  try {
    localStorage.setItem(SITE.storageKeys.myType, JSON.stringify({ mbti: t.mbti, loveTypeCode: t.loveTypeCode }));
  } catch {
    /* 保存できない環境では何もしない */
  }
}

export function clearMyType(): void {
  try {
    localStorage.removeItem(SITE.storageKeys.myType);
  } catch {
    /* noop */
  }
}
