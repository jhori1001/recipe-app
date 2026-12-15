import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { validateNotes, isNotePurchasable, purchasableNotes, type NotesRegistry } from "@/lib/notes";
import { noteIdOf, TYPE_MASTER } from "@/lib/master";

const ROOT = path.resolve(__dirname, "..");
const loadLive = (): NotesRegistry => JSON.parse(fs.readFileSync(path.join(ROOT, "content/notes/notes.json"), "utf8"));
/** 実データの登録状況に左右されないよう、全行を「未制作」に戻した管理データで検証する */
const load = (): NotesRegistry => {
  const reg = loadLive();
  for (const e of reg.items) Object.assign(e, { title: null, url: null, status: "unproduced", urlVerified: false, verifiedAt: null });
  return reg;
};
const row = (reg: NotesRegistry, id: string) => reg.items.find((e) => e.id === id)!;

describe("有料note管理データ", () => {
  it("同梱データは256件・固有IDが一意・エラーなし・価格500円", () => {
    const reg = loadLive();
    const { entries, issues } = validateNotes(reg);
    expect(issues.filter((i) => i.level === "error")).toEqual([]);
    expect(entries.size).toBe(256);
    expect(new Set(reg.items.map((e) => e.id)).size).toBe(256);
    expect(reg.items.every((e) => e.price === 500)).toBe(true);
    expect(TYPE_MASTER.every((m) => entries.has(noteIdOf(m.id)))).toBe(true);
  });

  it("固有IDはタイプIDのハイフンをアンダースコアにしたもの", () => {
    expect(noteIdOf("ENFP-LCRO")).toBe("ENFP_LCRO");
  });

  it("購入ボタンは 公開済み・URL確認済み・URL形式OK・タイトルあり の場合のみ", () => {
    const ok = { status: "published" as const, urlVerified: true, url: "https://note.com/a/n/n123", title: "タイトル" };
    expect(isNotePurchasable(ok)).toBe(true);
    expect(isNotePurchasable({ ...ok, status: "url_registered" })).toBe(false);
    expect(isNotePurchasable({ ...ok, urlVerified: false })).toBe(false);
    expect(isNotePurchasable({ ...ok, url: "http://note.com/a/n/n123" })).toBe(false);
    expect(isNotePurchasable({ ...ok, url: "https://note.com/a" })).toBe(false);
    expect(isNotePurchasable({ ...ok, title: "  " })).toBe(false);
  });

  it("不正な行はエラーになり、その行だけ準備中扱い", () => {
    const reg = load();
    Object.assign(row(reg, "ENFP_LCRO"), { status: "published", urlVerified: true, url: "https://example.com/x", title: "t" });
    Object.assign(row(reg, "INTJ_FAPE"), { mbti: "INFJ" }); // ID と MBTI の不一致
    Object.assign(row(reg, "INFP_FCPE"), { status: "published", urlVerified: true, url: null, title: "t" });
    Object.assign(row(reg, "ESTP_FCRO"), { status: "published", urlVerified: true, url: "https://note.com/a/n/n1", title: "ok" });
    const { entries, issues } = validateNotes(reg);
    const errIds = new Set(issues.filter((i) => i.level === "error").map((i) => i.id));
    expect([...errIds].sort()).toEqual(["ENFP_LCRO", "INFP_FCPE", "INTJ_FAPE"]);
    expect(entries.has("ENFP_LCRO")).toBe(false);
    const shown = purchasableNotes(entries);
    expect([...shown.keys()]).toEqual(["ESTP-FCRO"]);
    expect(shown.get("ESTP-FCRO")).toEqual({ id: "ESTP_FCRO", url: "https://note.com/a/n/n1", title: "ok", price: 500 });
  });

  it("重複ID・未知の項目・不正なステータスを検出し、URL未確認の公開は警告", () => {
    const reg = load();
    reg.items.push({ ...row(reg, "ENFP_LCRO") });
    Object.assign(row(reg, "INTJ_LCRO"), { status: "public" });
    (row(reg, "INTJ_LCRE") as unknown as Record<string, unknown>).foo = 1;
    Object.assign(row(reg, "ISFJ_FARE"), { status: "published", urlVerified: false, url: "https://note.com/a/n/n2", title: "t" });
    const { issues } = validateNotes(reg);
    expect(issues.some((i) => i.level === "error" && i.message.includes("重複"))).toBe(true);
    expect(issues.some((i) => i.level === "error" && i.id === "INTJ_LCRO")).toBe(true);
    expect(issues.some((i) => i.level === "error" && i.id === "INTJ_LCRE" && i.message.includes("foo"))).toBe(true);
    expect(issues.some((i) => i.level === "warning" && i.id === "ISFJ_FARE" && i.message.includes("未確認"))).toBe(true);
  });

  it("行が欠けていれば警告（準備中扱い）", () => {
    const reg = load();
    reg.items = reg.items.slice(1);
    const { issues } = validateNotes(reg);
    expect(issues.some((i) => i.level === "warning" && i.message.includes("1 件"))).toBe(true);
  });
});
