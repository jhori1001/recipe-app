import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateTypeContent, parseArticle } from "@/lib/content/validate";

const ROOT = path.resolve(__dirname, "..");
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

describe("タイプデータの検証", () => {
  it("同梱サンプルはエラーなし", () => {
    for (const f of fs.readdirSync(path.join(ROOT, "content/types"))) {
      const issues = validateTypeContent(readJson(`content/types/${f}`), { file: `content/types/${f}` });
      expect(issues.filter((i) => i.level === "error"), f).toEqual([]);
    }
  });

  it("不正なタイプコード・必須項目欠損・note URL を検出する", () => {
    const base = readJson("content/types/enfp-lcro.json");
    const bad1 = { ...base, loveTypeCode: "ZZZZ" };
    expect(validateTypeContent(bad1).some((i) => i.level === "error")).toBe(true);
    const bad2 = { ...base };
    delete bad2.catchCopy;
    expect(validateTypeContent(bad2).some((i) => i.message.includes("catchCopy"))).toBe(true);
    const bad3 = { ...base, noteStatus: "published", noteUrl: "https://example.com/x", noteTitle: "タイトルです", notePrice: 500 };
    expect(validateTypeContent(bad3).some((i) => i.message.includes("noteUrl"))).toBe(true);
    const bad4 = { ...base, slug: "enfp-lcre" };
    expect(validateTypeContent(bad4).some((i) => i.message.includes("slug"))).toBe(true);
    const bad5 = { ...base, loveTypeName: "忠犬ハチ公" };
    expect(validateTypeContent(bad5).some((i) => i.message.includes("loveTypeName"))).toBe(true);
  });

  it("未制作（unproduced）は本文項目が無くても登録できる", () => {
    const d = { id: "ISFP-FARO", slug: "isfp-faro", mbti: "ISFP", loveTypeCode: "FARO", loveTypeName: "不思議生命体", status: "unproduced", updatedAt: "2026-12-08", contentVersion: "1.0.0" };
    expect(validateTypeContent(d).filter((i) => i.level === "error")).toEqual([]);
  });

  it("画像の存在確認（無ければ警告）", () => {
    const base = { ...readJson("content/types/enfp-lcro.json"), imagePath: "/images/types/enfp-lcro.webp" };
    const issues = validateTypeContent(base, { imageExists: () => false });
    expect(issues.some((i) => i.level === "warning" && i.message.includes("画像"))).toBe(true);
  });
});

describe("記事 Markdown の解析", () => {
  it("サンプル記事は全セクションを正しく読み込む", () => {
    const raw = fs.readFileSync(path.join(ROOT, "content/articles/self/enfp-lcro.md"), "utf8");
    const { article, issues } = parseArticle(raw, { expectedId: "ENFP-LCRO", expectedMode: "self" });
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(article?.sections).toHaveLength(9);
    expect(article?.sections[0].title).toBe("基本性格");
  });

  it("未定義の見出し・必須見出しの欠損・ID不一致を検出する", () => {
    const raw = "---\nid: ENFP-LCRO\nmode: self\ncontentVersion: 1.0.0\nupdatedAt: 2026-12-08\n---\n\n## 好きな食べ物\n\nりんご\n";
    const { article, issues } = parseArticle(raw, { expectedId: "ENFP-LCRE" });
    expect(article).toBeNull();
    expect(issues.some((i) => i.message.includes("未定義の見出し"))).toBe(true);
    expect(issues.some((i) => i.message.includes("必須の見出し"))).toBe(true);
    expect(issues.some((i) => i.message.includes("id がファイル名"))).toBe(true);
  });

  it("HTMLスクリプトを含む記事はエラー", () => {
    const raw = fs.readFileSync(path.join(ROOT, "content/articles/self/enfp-lcro.md"), "utf8").replace("## 恋愛傾向\n", "## 恋愛傾向\n<script>alert(1)</script>\n");
    expect(parseArticle(raw).issues.some((i) => i.message.includes("HTML"))).toBe(true);
  });
});

describe("ローダー（ファイル追加で反映・準備中・note表示条件）", () => {
  let tmp: string;
  const cwd = process.cwd();
  let loader: typeof import("@/lib/content/loader");

  beforeAll(async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ktl-"));
    fs.cpSync(path.join(ROOT, "content"), path.join(tmp, "content"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "public/images/types"), { recursive: true });
    // 新しいタイプデータと記事を「追加」する（プログラム修正なし）
    const added = {
      ...readJson("content/types/enfp-lcro.json"),
      id: "ISFJ-FARE", slug: "isfj-fare", mbti: "ISFJ", loveTypeCode: "FARE", loveTypeName: "敏腕マネージャー",
      status: "published", isSample: false, imagePath: "/images/types/isfj-fare.png",
      noteStatus: "published", noteUrl: "https://note.com/someone/n/n1234abcd", noteTitle: "テストnote", notePrice: 500,
    };
    fs.writeFileSync(path.join(tmp, "content/types/isfj-fare.json"), JSON.stringify(added));
    fs.writeFileSync(path.join(tmp, "public/images/types/isfj-fare.png"), "x");
    const md = fs.readFileSync(path.join(ROOT, "content/articles/self/enfp-lcro.md"), "utf8").replace("id: ENFP-LCRO", "id: ISFJ-FARE");
    fs.writeFileSync(path.join(tmp, "content/articles/self/isfj-fare.md"), md);
    // 片方の記事だけがある状態を再現する（相手理解記事を外す）
    fs.rmSync(path.join(tmp, "content/articles/partner/isfj-fare.md"), { force: true });
    // note URL登録済み（未公開）とサンプルの検証用データ
    const reg = { ...readJson("content/types/intj-fape.json"), noteStatus: "url_registered", noteUrl: "https://note.com/someone/n/n9999", noteTitle: "未公開のnote", notePrice: 500 };
    fs.writeFileSync(path.join(tmp, "content/types/intj-fape.json"), JSON.stringify(reg));
    const sample = { ...readJson("content/types/enfp-lcro.json"), isSample: true, status: "reviewed" };
    fs.writeFileSync(path.join(tmp, "content/types/enfp-lcro.json"), JSON.stringify(sample));
    fs.rmSync(path.join(tmp, "content/types/istj-lcro.json"), { force: true });
    fs.rmSync(path.join(tmp, "content/articles/self/istj-lcro.md"), { force: true });
    process.chdir(tmp);
    vi.resetModules();
    loader = await import("@/lib/content/loader");
  });

  afterAll(() => {
    process.chdir(cwd);
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it("追加した JSON・Markdown が反映され、公開済みは index 対象", () => {
    const v = loader.getTypeView("isfj-fare")!;
    expect(v.displayable).toBe(true);
    expect(v.indexable).toBe(true);
    expect(v.image).toBe("/images/types/isfj-fare.png");
    expect(loader.loadArticle("isfj-fare", "self")?.sections.length).toBe(9);
    expect(loader.loadArticle("isfj-fare", "partner")).toBeNull();
  });

  it("未制作の記事は準備中（表示不可・noindex）で、架空の本文を返さない", () => {
    const v = loader.getTypeView("istj-lcro")!;
    expect(v.content).toBeNull();
    expect(v.displayable).toBe(false);
    expect(v.indexable).toBe(false);
    expect(loader.loadArticle("istj-lcro", "self")).toBeNull();
  });

  it("note は公開済み＋正しいURLの場合のみ表示", () => {
    expect(loader.getTypeView("isfj-fare")!.note?.url).toBe("https://note.com/someone/n/n1234abcd");
    expect(loader.getTypeView("intj-fape")!.note).toBeNull(); // url_registered
    expect(loader.getTypeView("enfp-lcro")!.note).toBeNull(); // unproduced
  });

  it("サンプルは表示されるが index されない／画像が無ければ代替表示", () => {
    const v = loader.getTypeView("enfp-lcro")!;
    expect(v.displayable).toBe(true);
    expect(v.isSample).toBe(true);
    expect(v.indexable).toBe(false);
    expect(v.image).toBeNull();
  });

  it("全256件のビューが作れる", () => {
    expect(loader.getAllTypeViews()).toHaveLength(256);
  });
});
