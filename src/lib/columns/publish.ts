/**
 * 公開予約・自動公開のルール（純粋関数。スクリプトとテストで共通）。
 *
 * 流れ: 下書き(draft) → 確認待ち(review) → 〔人が承認〕公開予約(scheduled) → 〔予定日時後の最初のビルドで自動〕公開済み(published)
 * 定期実行の仕組みや外部APIは使わない。サイトは push・Cloudflare での再デプロイのたびにビルドされる
 * - 自動公開されるのは「人が承認して公開予約にした」記事だけ。下書き・確認待ちは公開されない
 * - 承認時に品質チェックを行い、合格した記事だけが公開予約になる（ビルド時も合格記録がない記事は公開しない）
 * - 1日の公開数は settings.publishPerDay まで（日本時間の暦日で数える）
 * - 何度実行しても同じ記事を二重に公開しない（公開済みは対象外）
 */
import type { ColumnFrontmatter } from "./types";

export interface ColumnSettings {
  /** 1日に公開する最大記事数 */
  publishPerDay: number;
  /** 1日に生成（下書き作成）する最大記事数 */
  generatePerDay: number;
  /** 承認時に割り当てる公開時刻（日本時間 HH:MM） */
  publishTimes: string[];
  /** 公開に必要な品質スコア */
  minQualityScore: number;
}

export const DEFAULT_SETTINGS: ColumnSettings = {
  publishPerDay: 3,
  generatePerDay: 3,
  publishTimes: ["07:00", "12:00", "20:00"],
  minQualityScore: 70,
};

const JST = 9 * 3600 * 1000;
/** 日本時間の日付（YYYY-MM-DD） */
export function jstDay(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Date(d.getTime() + JST).toISOString().slice(0, 10);
}

type Item = Pick<ColumnFrontmatter, "slug" | "status" | "publishAt" | "publishedAt">;

/** 今回公開する記事を選ぶ（公開予約で予定時刻を過ぎたもの。今日の残り枠まで） */
/**
 * 公開対象を選ぶ。公開予約の日時（publishAt）を過ぎた記事が対象。
 * 1日の上限は「公開予約の日」ごとに数える（前日分の反映が遅れても、当日の枠を食いつぶさない）。
 */
export function selectDue<T extends Item>(items: T[], now: Date, settings: ColumnSettings): { due: T[]; deferred: T[]; publishedToday: number } {
  const today = jstDay(now);
  const perDay = new Map<string, number>();
  for (const c of items) if (c.status === "published" && c.publishedAt) perDay.set(jstDay(c.publishedAt), (perDay.get(jstDay(c.publishedAt)) ?? 0) + 1);
  const publishedToday = perDay.get(today) ?? 0;
  const ready = items
    .filter((c) => c.status === "scheduled" && c.publishAt && Date.parse(c.publishAt) <= now.getTime())
    .sort((a, b) => Date.parse(a.publishAt!) - Date.parse(b.publishAt!) || a.slug.localeCompare(b.slug));
  const due: T[] = [];
  const deferred: T[] = [];
  for (const c of ready) {
    const day = jstDay(c.publishAt!);
    const used = perDay.get(day) ?? 0;
    if (used < settings.publishPerDay) {
      due.push(c);
      perDay.set(day, used + 1);
    } else deferred.push(c);
  }
  return { due, deferred, publishedToday };
}

/** 承認時の公開予定日時：今より後で、1日の上限に空きがある最初の枠 */
export function nextSlot(items: Item[], now: Date, settings: ColumnSettings): string {
  const taken = new Map<string, number>();
  for (const c of items) {
    const at = c.status === "published" ? c.publishedAt : c.status === "scheduled" ? c.publishAt : null;
    if (at) taken.set(jstDay(at), (taken.get(jstDay(at)) ?? 0) + 1);
  }
  const times = [...settings.publishTimes].sort();
  for (let d = 0; d < 366; d++) {
    const day = jstDay(new Date(now.getTime() + d * 86400000));
    const used = taken.get(day) ?? 0;
    if (used >= settings.publishPerDay) continue;
    for (const t of times.slice(used)) {
      const iso = `${day}T${t}:00+09:00`;
      if (Date.parse(iso) > now.getTime()) return iso;
    }
  }
  throw new Error("公開枠が見つかりません（設定を確認してください）");
}

export interface MixItem {
  slug: string;
  category: string;
  mbti: string[];
  theme?: string;
}

/** シード付きの疑似乱数（同じシードなら同じ並びになる） */
function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/**
 * 公開順をランダムに、偏りなく並べる。
 * - 解説の入口（theme が hub-）は最初
 * - 直前2本と同じカテゴリ・同じMBTIが続かないようにする（無理なときだけ条件をゆるめる）
 */
export function mixOrder(items: MixItem[], seed: number): MixItem[] {
  const rand = seeded(seed);
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out: MixItem[] = [];
  const hub = pool.findIndex((x) => x.theme?.startsWith("hub-"));
  if (hub >= 0) out.push(...pool.splice(hub, 1));
  const clash = (a: MixItem, b: MixItem, strict: boolean) =>
    a.category === b.category || (strict && a.mbti.some((m) => b.mbti.includes(m)));
  while (pool.length) {
    const recent = out.slice(-2);
    let idx = pool.findIndex((x) => recent.every((r) => !clash(x, r, true)));
    if (idx < 0) idx = pool.findIndex((x) => !out.length || !clash(x, out[out.length - 1], true));
    if (idx < 0) idx = pool.findIndex((x) => !out.length || !clash(x, out[out.length - 1], false));
    if (idx < 0) idx = 0;
    out.push(...pool.splice(idx, 1));
  }
  return out;
}

/** 公開枠（1日 publishPerDay 本、publishTimes の時刻）を from の日から順に割り当てる */
export function assignSlots(count: number, fromDay: string, settings: ColumnSettings): string[] {
  const times = [...settings.publishTimes].sort().slice(0, settings.publishPerDay);
  const start = Date.parse(`${fromDay}T00:00:00+09:00`);
  const out: string[] = [];
  for (let d = 0; out.length < count; d++) {
    const day = jstDay(new Date(start + d * 86400000 + 12 * 3600000));
    for (const t of times) if (out.length < count) out.push(`${day}T${t}:00+09:00`);
  }
  return out;
}
