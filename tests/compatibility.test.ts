import { describe, it, expect } from "vitest";
import { TYPE_MASTER } from "@/lib/master";
import { computeQuick } from "@/lib/compatibility/quick";
import { computeDetailed, itemScore, encodeAnswers, decodeAnswers, type Answer } from "@/lib/compatibility/detailed";
import { explainQuick, detailedComment } from "@/lib/compatibility/explain";

describe("簡易相性チェック（全65,536通り）", () => {
  it("全組み合わせで計算でき、0〜100の範囲・入れ替えで不変・式どおり", () => {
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
        expect(r.overall).toBe((r.matchCount / 8) * 100);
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

  it("同タイプは8軸一致、正反対は0軸一致", () => {
    const enfpLcro = TYPE_MASTER.find((t) => t.id === "ENFP-LCRO")!;
    const istjFape = TYPE_MASTER.find((t) => t.id === "ISTJ-FAPE")!;
    expect(computeQuick(enfpLcro, enfpLcro).overall).toBe(100);
    expect(computeQuick(enfpLcro, istjFape).overall).toBe(0);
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
  it("項目別一致度 = 100×(1−|差|÷4)", () => {
    expect(itemScore(1, 5)).toBe(0);
    expect(itemScore(2, 4)).toBe(50);
    expect(itemScore(3, 4)).toBe(75);
    expect(itemScore(5, 5)).toBe(100);
    for (const a of [1, 2, 3, 4, 5] as const) for (const b of [1, 2, 3, 4, 5] as const) {
      expect(itemScore(a, b)).toBe(itemScore(b, a));
      expect(itemScore(a, b)).toBeGreaterThanOrEqual(0);
      expect(itemScore(a, b)).toBeLessThanOrEqual(100);
    }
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
    expect(full.overall).toBe((100 * 4 + 0) / 5);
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
