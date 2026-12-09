/**
 * Google Analytics 4 のイベント送信。
 * 測定ID（NEXT_PUBLIC_GA_ID）が未設定、または gtag が読み込まれていない場合は何もしない。
 *
 * 送信するイベント（GA4 の探索レポートで集計）:
 *  - type_search    : 検索タブからの遷移   { mode: self|partner|compat, mbti, love_type, type_id }
 *  - type_view      : 個別分析ページ表示   { mode, mbti, love_type, type_id }
 *  - compat_check   : 相性チェック実行     { self_type, partner_type, pair, kind: quick|detailed }
 *  - share          : 共有機能の利用       { method: native|x|line|copy|image_native|image_save|caption_copy, content_type, item_id }
 *  - note_click     : note購入ボタンのクリック { note_id（固有ID 例: ENFP_LCRO）, type_id, source: partner_page|self_page_picker|compat_result, price }
 *                     → GA4 で note_id をカスタムディメンションに登録すると、固有IDごとのクリック数を集計できる
 *  - column_view    : 恋愛コラム表示       { column: slug, category, mbti, status }
 *  - column_cta_click : コラム内導線のクリック { column: slug, target: type|compat|note|column, position: middle|bottom, href }
 *                     → column_view に対する column_cta_click(target=type / compat / note) の割合が各遷移率
 *  - column_filter  : コラム一覧の絞り込み   { category | mbti | love }
 * ※ note_click はサイト内のクリック数であり、note上の購入数ではありません。
 */
import { SITE } from "@config/site";

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function getUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(SITE.storageKeys.utm) || "{}");
  } catch {
    return {};
  }
}

/** 流入時の UTM パラメータをセッション中保持（イベントに付与して SNS 別の行動を分析） */
export function captureUtm(): void {
  if (typeof window === "undefined") return;
  const p = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const v = p.get(k);
    if (v) utm[k] = v.slice(0, 64);
  }
  if (Object.keys(utm).length) {
    try {
      sessionStorage.setItem(SITE.storageKeys.utm, JSON.stringify(utm));
    } catch {
      /* プライベートモード等では保存しない */
    }
  }
}

export function track(event: string, params: Params = {}): void {
  if (typeof window === "undefined" || !SITE.gaId || typeof window.gtag !== "function") return;
  const utm = getUtm();
  window.gtag("event", event, {
    ...params,
    ...(utm.utm_source ? { first_utm_source: utm.utm_source } : {}),
  });
}

/** 共有URLに付与する UTM（SNS 別に流入を識別） */
export function withUtm(url: string, source: string, medium = "social", campaign = "share"): string {
  const u = new URL(url);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", medium);
  u.searchParams.set("utm_campaign", campaign);
  return u.toString();
}
