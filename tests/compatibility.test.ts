import { describe, it, expect } from "vitest";
import { TYPE_MASTER } from "@/lib/master";
import { computeQuick } from "@/lib/compatibility/quick";
import { computeDetailed, itemScore, encodeAnswers, decodeAnswers, type Answer } from "@/lib/compatibility/detailed";
import { explainQuick, detailedComment } from "@/lib/compatibility/explain";

describe("簡易相性チェック（全65,536通り）", () => {
  it("全組み合わせで計算でき、範囲内の整数・入れ替えで不変", { timeout: 60000 }, () => {
    let n = 0;
    for (const a of TYPE_MASTER) {
      for (const b of TYPE_MASTER) {
        const r = computeQuick(a, b);
        const r2 = computeQuick(b, a);
        expect(r.overall).toBeGreaterThanOrEqual(0);
        expect(r.overall).toBeLessThanOrEqual(100);
        expect(r.mbti).toBeGreaterThanOrEqual(0);
        expect(r.mbti).toBeLessThanOrEqual(100);
        expect(r.love).toBeGreaterThanOrEqual(0);
        expect(r.love).toBeLessThanOrEqual(100);
        expect(Number.isInteger(r.overall)).toBe(true);
        expect(r.overall).toBeGreaterThanOrEqual(30);
        expect(r.overall).toBeLessThanOrEqual(90);
        expect(r.matchCount).toBe(r.mbtiMatchCount + r.loveMatchCount);
        expect(r2.overall).toBe(r.overall);
        expect(r2.mbti).toBe(r.mbti);
        expect(r2.love).toBe(r.love);
        n++;
      }
    }
    expect(n).toBe(65536);
  });

  it("同じ入力なら同じ結果（決定的）", () => {
    const [a, b] = [TYPE_MASTER[7], TYPE_MASTER[200]];
    expect(JSON.stringify(computeQuick(a, b))).toBe(JSON.stringify(computeQuick(a, b)));
    expect(JSON.stringify(explainQuick(computeQuick(a, b)))).toBe(JSON.stringify(explainQuick(computeQuick(a, b))));
  });

  it("同タイプでも100%にならず、正反対でも0%にならない（重み付きの近さ）", () => {
    const g = (id: string) => TYPE_MASTER.find((t) => t.id === id)!;
    const same = computeQuick(g("ENFP-LCRO"), g("ENFP-LCRO"));
    expect(same.matchCount).toBe(8);
    expect(same.overall).toBe(90);
    const opposite = computeQuick(g("ENFP-LCRO"), g("ISTJ-FAPE"));
    expect(opposite.matchCount).toBe(0);
    expect(opposite.overall).toBe(30);
    // ものの見方（N）だけ一致：(1.2×0.9 + 7.2×0.3) ÷ 8.4 = 38.6 → 39
    const r = computeQuick(g("ENFP-LCRO"), g("INTJ-FAPE"));
    expect(r.overall).toBe(39);
    expect(r.mbti).toBe(47);
    expect(r.love).toBe(30);
  });

  it("値がきめ細かく分かれる（切りのいい数字ばかりにならない）", { timeout: 30000 }, () => {
    const values = new Set<number>();
    for (const a of TYPE_MASTER) for (const b of TYPE_MASTER) values.add(computeQuick(a, b).overall);
    expect(values.size).toBeGreaterThan(30);
  });

  it("全組み合わせで解説文が生成でき、場面が必ず1件以上ある", () => {
    for (let i = 0; i < 256; i += 3) {
      for (let j = 0; j < 256; j += 5) {
        const e = explainQuick(computeQuick(TYPE_MASTER[i], TYPE_MASTER[j]));
        expect(e.scenes.length).toBeGreaterThan(0);
        expect(e.commons.length + e.differences.length).toBe(8);
        for (const c of e.commons) expect(c.text).toBeTruthy();
        for (const d of e.differences) expect(d.text).toBeTruthy();
      }
    }
  });
});

describe("詳細相性チェック", () => {
  it("項目別一致度：回答の近さ（＋関連する分類軸の近さ2割）", () => {
    expect(itemScore(1, 5)).toBe(15);
    expect(itemScore(2, 4)).toBe(58);
    expect(itemScore(3, 4)).toBe(80);
    expect(itemScore(5, 5)).toBe(96);
    expect(itemScore(5, 5, 0.9)).toBe(95); // 0.8×0.96 + 0.2×0.9
    expect(itemScore(5, 5, 0.3)).toBe(83); // 0.8×0.96 + 0.2×0.3
    for (const a of [1, 2, 3, 4, 5] as const) for (const b of [1, 2, 3, 4, 5] as const) {
      expect(itemScore(a, b)).toBe(itemScore(b, a));
      expect(itemScore(a, b)).toBeGreaterThan(0);
      expect(itemScore(a, b)).toBeLessThan(100);
    }
  });

  it("2人のタイプを渡すと、関連する分類軸の近さが反映され、入れ替えても同じ", () => {
    const g = (id: string) => TYPE_MASTER.find((t) => t.id === id)!;
    const [e, i] = [g("ENFP-LCRO"), g("INTJ-FAPE")];
    const r = computeDetailed([3, 3, 3, 3, 3], [3, 3, 3, 3, 3], "partner", { self: e, partner: i });
    expect(r.items.map((x) => x.score)).toEqual([83, 89, 83, 83, 83]); // 会話のスタイルは N が一致
    expect(r.overall).toBe(84);
    const r2 = computeDetailed([3, 3, 3, 3, 3], [3, 3, 3, 3, 3], "partner", { self: i, partner: e });
    expect(r2.items.map((x) => x.score)).toEqual(r.items.map((x) => x.score));
  });

  it("未回答は計算しない・0点扱いしない・総合は全項目回答時のみ", () => {
    const self: Answer[] = [3, 3, null, 3, 3];
    const partner: Answer[] = [3, 3, 1, 3, 3];
    const r = computeDetailed(self, partner);
    expect(r.items[2].score).toBeNull();
    expect(r.answeredBoth).toBe(4);
    expect(r.overall).toBeNull();
    expect(detailedComment(r.items[2])).toContain("未回答");

    const full = computeDetailed([1, 2, 3, 4, 5], [1, 2, 3, 4, 1]);
    expect(full.overall).toBe(Math.round((96 * 4 + 15) / 5));
  });

  it("推測回答は区別して保持される", () => {
    expect(computeDetailed([3, 3, 3, 3, 3], [3, 3, 3, 3, 3], "guess").partnerSource).toBe("guess");
  });

  it("URL エンコード／デコード", () => {
    const a: Answer[] = [5, null, 1, 3, null];
    expect(encodeAnswers(a)).toBe("5_13_");
    expect(decodeAnswers("5_13_")).toEqual(a);
    expect(decodeAnswers("9x0")).toEqual([null, null, null, null, null]);
    expect(decodeAnswers(null)).toEqual([null, null, null, null, null]);
  });
});

describe("相性結果の深掘り文", () => {
  it("一致・不一致のどの組み合わせでも8軸すべてに文がある", () => {
    for (const a of TYPE_MASTER) {
      for (const b of [TYPE_MASTER[0], TYPE_MASTER[255], a]) {
        const items = explainQuick(computeQuick(a, b)).deep.flatMap((g) => g.items);
        expect(items).toHaveLength(8);
        for (const i of items) expect(i.text?.length ?? 0).toBeGreaterThan(40);
      }
    }
  });
});
