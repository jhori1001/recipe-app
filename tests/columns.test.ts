import { describe, expect, it } from "vitest";
import { checkQuality, maskTypeNames, similarity, structureSimilarity, validateFrontmatter } from "@/lib/columns/quality";
import { renderColumn } from "@/lib/columns/markdown";
import { selectDue, nextSlot, jstDay, DEFAULT_SETTINGS, mixOrder, assignSlots } from "@/lib/columns/publish";
import { isVisible, readColumnFiles, resolveStatus } from "@/lib/columns/loader";
import { pageWindow } from "@/components/column/ColumnBrowser";
import type { ColumnFrontmatter } from "@/lib/columns/types";

const baseFm = (over: Partial<ColumnFrontmatter> = {}): Partial<ColumnFrontmatter> => ({
  id: "C9999",
  slug: "test-article",
  title: "ESTPの脈ありサインを考える記事のテストタイトル",
  mainKeyword: "ESTP 脈あり",
  relatedKeywords: [],
  description: "テスト用の説明文です。".repeat(8),
  category: "signs",
  mbti: ["ESTP"],
  loveTypes: [],
  format: "checklist",
  thumbnail: "/images/columns/test-article.webp",
  thumbnailAlt: "テスト",
  sources: [],
  relatedIds: [],
  cta: {},
  createdAt: "2026-12-01T00:00:00+09:00",
  updatedAt: "2026-12-01T00:00:00+09:00",
  status: "review",
  ...over,
});

const goodBody = [
  "ESTPの脈ありは行動に出やすいと考えられます。同じタイプでも個人差があります。",
  "## 見出し1",
  "本文の段落です。".repeat(160),
  "```line\nthem: こんにちは\nme: やあ\n```",
  "## 見出し2",
  "```point\n- ポイント\n```",
  "| a | b |\n|---|---|\n| 1 | 2 |",
  "## まとめ",
  "まとめ".repeat(300),
].join("\n\n");

describe("恋愛コラム：形式チェック", () => {
  it("正しい frontmatter はエラーなし", () => {
    expect(validateFrontmatter(baseFm(), "content/columns/test-article.md").filter((i) => i.level === "error")).toEqual([]);
  });
  it("不正な値を検出する", () => {
    const errs = validateFrontmatter(baseFm({ slug: "Bad_Slug", category: "nope", mbti: ["XXXX"], status: "scheduled" }), "content/columns/x.md")
      .filter((i) => i.level === "error")
      .map((i) => i.message)
      .join("\n");
    expect(errs).toMatch(/slug/);
    expect(errs).toMatch(/category/);
    expect(errs).toMatch(/mbti/);
    expect(errs).toMatch(/publishAt/);
  });
});

describe("恋愛コラム：品質チェック", () => {
  it("条件を満たす本文は合格", () => {
    const r = checkQuality({ fm: baseFm(), body: goodBody, file: "content/columns/test-article.md" });
    expect(r.quality.errors).toEqual([]);
    expect(r.quality.passed).toBe(true);
  });
  it("断定表現・創作の統計・個人差の欠落・会話例なしを検出", () => {
    const body = goodBody.replace("同じタイプでも個人差があります。", "").replace(/```line[\s\S]*?```/, "") + "\n\nこれは絶対に脈ありです。80%の人が当てはまります。";
    const msgs = checkQuality({ fm: baseFm(), body, file: "content/columns/test-article.md" }).quality.errors.join("\n");
    expect(msgs).toMatch(/個人差/);
    expect(msgs).toMatch(/絶対/);
    expect(msgs).toMatch(/統計/);
    expect(msgs).toMatch(/LINE・会話/);
  });
  it("心理学的な説明に出典がなければエラー", () => {
    const r = checkQuality({ fm: baseFm(), body: goodBody + "\n\n心理学の研究によると〜と言われます。", file: "content/columns/test-article.md" });
    expect(r.quality.errors.join()).toMatch(/出典/);
  });
  it("MBTI名だけ入れ替えた記事を重複として検出", () => {
    const other = goodBody.replaceAll("ESTP", "INFP");
    expect(maskTypeNames("ESTPとINFP")).toBe("■と■");
    expect(similarity(goodBody, other)).toBeGreaterThan(0.9);
    const r = checkQuality(
      { fm: baseFm(), body: goodBody, file: "content/columns/test-article.md" },
      [{ fm: baseFm({ slug: "other", id: "C0002", mainKeyword: "INFP 脈あり", mbti: ["INFP"] }), body: other, file: "content/columns/other.md" }],
    );
    expect(r.quality.errors.join()).toMatch(/似すぎ/);
  });
  it("収録記事はすべて品質チェックに合格し、互いに似すぎていない", () => {
    const all = readColumnFiles();
    expect(all.length).toBeGreaterThanOrEqual(5);
    for (const c of all) {
      const r = checkQuality(c, all);
      expect(r.quality.errors, c.file).toEqual([]);
    }
    // 記事数に比例して総当たりの類似度計算が増えるため、余裕を持たせる
  }, 60_000);
});

describe("恋愛コラム：構成の似かより", () => {
  it("タイプ名だけ違う同じ見出しは高く、切り口の違う見出しは低い", () => {
    const a = "## ESTPの脈ありサイン【行動編】\n本文\n## ESTPの脈ありサイン【LINE編】\n```line\nthem: a\n```\n## まとめ：ESTPの好意\n";
    const b = "## INFPの脈ありサイン【行動編】\n本文\n## INFPの脈ありサイン【LINE編】\n```line\nthem: a\n```\n## まとめ：INFPの好意\n";
    const c = "## 段階1 気になり始めた頃\n```case\nx\n```\n## 段階2 意識している頃\n| a | b |\n|---|---|\n## 段階ごとの接し方\n";
    expect(structureSimilarity(a, b).headings).toBe(1);
    expect(structureSimilarity(a, c).headings).toBe(0);
    expect(structureSimilarity(a, c).skeleton).toBeLessThan(0.9);
  });
});

describe("恋愛コラム：本文の変換", () => {
  it("未公開のコラムへのリンクは文字だけにする", () => {
    const md = "## A\n[公開済み](/column/a/)と[未公開](/column/b/)と[外部](https://example.com)";
    const html = renderColumn(md, { isLinkableColumn: (s) => s === "a" }).sections[0].html;
    expect(html).toContain('href="/column/a/"');
    expect(html).not.toContain('href="/column/b/"');
    expect(html).toContain("未公開");
    expect(html).toContain('href="https://example.com"');
  });
  it("よくある相談例ボックスには実在の人物ではない旨が入る", () => {
    const html = renderColumn("## A\n```case\n同じサークルの人が…\n```\n").sections[0].html;
    expect(html).toContain("box-case");
    expect(html).toContain("よくある相談例");
    expect(html).toContain("実在の人物ではなく");
  });
  it("## でセクション分割し、独自ブロックと表を描画、生HTMLは無効化", () => {
    const r = renderColumn("導入<script>alert(1)</script>\n\n## A\n```line\nthem: やあ\nme: こんにちは\n```\n\n## B\n| x | y |\n|---|---|\n| 1 | 2 |\n```talk\nあなた: ね\n相手: うん\n```");
    expect(r.introHtml).not.toContain("<script>");
    expect(r.sections.map((s) => s.id)).toEqual(["sec-1", "sec-2"]);
    expect(r.sections[0].html).toContain("chat-them");
    expect(r.sections[0].html).toContain("chat-me");
    expect(r.sections[1].html).toContain("table-wrap");
    expect(r.sections[1].html).toContain("talk-right");
  });
  it("コードブロック内の ## は見出しにしない", () => {
    expect(renderColumn("## A\n```point\n## 中\n```\n").sections).toHaveLength(1);
  });
});

describe("恋愛コラム：公開ルール", () => {
  const now = new Date("2026-12-10T03:00:00Z"); // 日本時間 12:00
  const item = (slug: string, status: ColumnFrontmatter["status"], at?: string) => ({
    slug,
    status,
    publishAt: status === "scheduled" ? at : null,
    publishedAt: status === "published" ? at : null,
  });

  it("下書き・確認待ちは本番に出ない／公開日時前の公開済みも出ない", () => {
    expect(isVisible({ status: "draft", publishedAt: null }, true)).toBe(false);
    expect(isVisible({ status: "review", publishedAt: null }, false)).toBe(false);
    expect(isVisible({ status: "review", publishedAt: null }, true)).toBe(true);
    expect(isVisible({ status: "published", publishedAt: "2099-01-01T00:00:00Z" }, false)).toBe(false);
  });

  it("公開予約は予定日時を過ぎたビルドで自動的に公開済みになる（定期実行なし）", () => {
    const due = { status: "scheduled" as const, publishAt: "2026-12-10T07:00:00+09:00", publishedAt: null };
    const future = { status: "scheduled" as const, publishAt: "2026-12-11T07:00:00+09:00", publishedAt: null };
    expect(resolveStatus(due, now)).toMatchObject({ status: "published", publishedAt: due.publishAt });
    expect(resolveStatus(future, now).status).toBe("scheduled");
    expect(isVisible(due, false, now)).toBe(true);
    expect(isVisible(future, false, now)).toBe(false);
    expect(isVisible(future, true, now)).toBe(true);
  });

  it("予定時刻を過ぎた公開予約だけを、1日の上限まで選ぶ", () => {
    const items = [
      item("a", "published", "2026-12-10T00:30:00+09:00"),
      item("b", "scheduled", "2026-12-10T07:00:00+09:00"),
      item("c", "scheduled", "2026-12-10T08:00:00+09:00"),
      item("d", "scheduled", "2026-12-10T09:00:00+09:00"),
      item("e", "scheduled", "2026-12-10T20:00:00+09:00"),
      item("f", "review"),
    ];
    const r = selectDue(items, now, { ...DEFAULT_SETTINGS, publishPerDay: 3 });
    expect(r.publishedToday).toBe(1);
    expect(r.due.map((x) => x.slug)).toEqual(["b", "c"]);
    expect(r.deferred.map((x) => x.slug)).toEqual(["d"]);
  });

  it("公開済みは二重に選ばれない（再実行しても同じ結果）", () => {
    const items = [item("a", "published", "2026-12-10T07:00:00+09:00")];
    expect(selectDue(items, now, DEFAULT_SETTINGS).due).toEqual([]);
  });

  it("承認時は上限に空きがある最初の枠を割り当てる", () => {
    const items = [
      item("a", "scheduled", "2026-12-10T20:00:00+09:00"),
      item("b", "published", "2026-12-10T07:00:00+09:00"),
      item("c", "published", "2026-12-10T08:00:00+09:00"),
    ];
    expect(nextSlot(items, now, DEFAULT_SETTINGS)).toBe("2026-12-11T07:00:00+09:00");
    expect(jstDay("2026-12-10T15:30:00Z")).toBe("2026-12-11");
  });
});

describe("恋愛コラム：ページ送り", () => {
  it("多数のページでも番号を省略して表示", () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(10, 250)).toEqual([1, 0, 8, 9, 10, 11, 12, 0, 250]);
  });
});

describe("恋愛コラム：公開キュー", () => {
  const items = [
    { slug: "hub", category: "lovetype", mbti: [], theme: "hub-guide" },
    { slug: "a1", category: "signs", mbti: ["INFP"] },
    { slug: "a2", category: "signs", mbti: ["INTJ"] },
    { slug: "b1", category: "line", mbti: ["INFP"] },
    { slug: "b2", category: "line", mbti: ["ENFP"] },
    { slug: "c1", category: "cooling", mbti: ["ISTP"] },
    { slug: "d1", category: "compatibility", mbti: ["INTJ", "ENFP"] },
  ];
  it("入口記事が最初で、同じカテゴリが連続しない。シードが同じなら同じ並び", () => {
    const o = mixOrder(items, 42);
    expect(o[0].slug).toBe("hub");
    expect(o).toHaveLength(items.length);
    for (let i = 1; i < o.length; i++) expect(o[i].category).not.toBe(o[i - 1].category);
    expect(mixOrder(items, 42).map((x) => x.slug)).toEqual(o.map((x) => x.slug));
  });
  it("1日3本ずつ枠を割り当てる", () => {
    const slots = assignSlots(4, "2027-01-05", DEFAULT_SETTINGS);
    expect(slots).toEqual(["2027-01-05T07:00:00+09:00", "2027-01-05T12:00:00+09:00", "2027-01-05T20:00:00+09:00", "2027-01-06T07:00:00+09:00"]);
  });
});

describe("恋愛コラム：反映が遅れたときの公開", () => {
  it("前日分の反映が遅れても、当日の枠を食いつぶさない", () => {
    const mk = (slug: string, publishAt: string) => ({ slug, status: "scheduled" as const, publishAt, publishedAt: null });
    const items = [
      mk("y1", "2026-12-10T07:00:00+09:00"), mk("y2", "2026-12-10T12:00:00+09:00"), mk("y3", "2026-12-10T20:00:00+09:00"),
      mk("t1", "2026-12-11T07:00:00+09:00"), mk("t2", "2026-12-11T12:00:00+09:00"),
    ];
    const { due, deferred } = selectDue(items, new Date("2026-12-11T09:30:00+09:00"), DEFAULT_SETTINGS);
    expect(due.map((d) => d.slug)).toEqual(["y1", "y2", "y3", "t1"]);
    expect(deferred).toHaveLength(0);
  });
});
