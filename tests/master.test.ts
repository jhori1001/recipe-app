import { describe, it, expect } from "vitest";
import { TYPE_MASTER, getMasterBySlug, getMaster, isValidTypeKey } from "@/lib/master";
import { MBTI_CODES } from "@config/mbti";
import { LOVE_TYPES } from "@config/loveTypes";

describe("タイプマスター", () => {
  it("全256通りが重複なく登録されている", () => {
    expect(TYPE_MASTER).toHaveLength(256);
    expect(new Set(TYPE_MASTER.map((t) => t.id)).size).toBe(256);
    expect(new Set(TYPE_MASTER.map((t) => t.slug)).size).toBe(256);
    expect(new Set(TYPE_MASTER.map((t) => t.label)).size).toBe(256);
    expect(new Set(TYPE_MASTER.map((t) => t.index)).size).toBe(256);
  });

  it("MBTI16×ラブタイプ16のすべての組み合わせを選択できる", () => {
    expect(MBTI_CODES).toHaveLength(16);
    expect(LOVE_TYPES).toHaveLength(16);
    expect(new Set(LOVE_TYPES.map((t) => t.code)).size).toBe(16);
    expect(new Set(LOVE_TYPES.map((t) => t.name)).size).toBe(16);
    for (const m of MBTI_CODES) for (const l of LOVE_TYPES) {
      const t = getMaster(m, l.code);
      expect(t).toBeDefined();
      expect(getMasterBySlug(t!.slug)).toBe(t);
    }
  });

  it("要件定義書のURL例と一致する", () => {
    expect(getMasterBySlug("enfp-lcro")?.label).toBe("ENFP×ボス猫");
    expect(getMasterBySlug("enfp-lcre")?.label).toBe("ENFP×隠れベイビー");
    expect(getMasterBySlug("enfj-lcro")?.label).toBe("ENFJ×ボス猫");
    expect(getMaster("INFP", "FCPE")?.label).toBe("INFP×忠犬ハチ公");
    expect(getMaster("INTJ", "FAPE")?.label).toBe("INTJ×最後の恋人");
  });

  it("slug は URL に使える形式", () => {
    for (const t of TYPE_MASTER) expect(t.slug).toMatch(/^[a-z]{4}-[a-z]{4}$/);
    expect(isValidTypeKey("ENFP-LCRO")).toBe(true);
    expect(isValidTypeKey("enfp-xxxx")).toBe(false);
    expect(getMasterBySlug("abcd-efgh")).toBeUndefined();
  });
});
