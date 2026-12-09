"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { TypeSelect } from "./TypeSelect";
import { makeSlug, getMaster } from "@/lib/master";
import { loadMyType, saveMyType, clearMyType, type SavedType } from "@/lib/myType";
import { track } from "@/lib/analytics";

type Tab = "self" | "partner" | "compat";

const TABS: { key: Tab; label: string; emoji: string }[] = [
  { key: "self", label: "自分を知りたい", emoji: "🪞" },
  { key: "partner", label: "好きな人を知りたい", emoji: "💌" },
  { key: "compat", label: "2人の相性を知りたい", emoji: "💞" },
];

export function SearchTabs({ initialTab = "self" }: { initialTab?: Tab }) {
  const router = useRouter();
  const uid = useId();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [selfMbti, setSelfMbti] = useState("");
  const [selfLove, setSelfLove] = useState("");
  const [pMbti, setPMbti] = useState("");
  const [pLove, setPLove] = useState("");
  const [remember, setRemember] = useState(false);
  const [saved, setSaved] = useState<SavedType | null>(null);

  useEffect(() => {
    const s = loadMyType();
    if (s && getMaster(s.mbti, s.loveTypeCode)) {
      // ローカルストレージ（外部ストア）からの初期値復元
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaved(s);
      setSelfMbti(s.mbti);
      setSelfLove(s.loveTypeCode);
      setRemember(true);
    }
  }, []);

  const persist = () => {
    if (remember && selfMbti && selfLove) {
      saveMyType({ mbti: selfMbti, loveTypeCode: selfLove });
    }
  };

  const onDelete = () => {
    clearMyType();
    setSaved(null);
    setRemember(false);
  };

  const go = () => {
    if (tab === "self") {
      if (!selfMbti || !selfLove) return;
      persist();
      track("type_search", { mode: "self", mbti: selfMbti, love_type: selfLove, type_id: `${selfMbti}-${selfLove}` });
      router.push(`/types/${makeSlug(selfMbti, selfLove)}/`);
    } else if (tab === "partner") {
      if (!pMbti || !pLove) return;
      track("type_search", { mode: "partner", mbti: pMbti, love_type: pLove, type_id: `${pMbti}-${pLove}` });
      router.push(`/types/${makeSlug(pMbti, pLove)}/partner/`);
    } else {
      if (!selfMbti || !selfLove || !pMbti || !pLove) return;
      persist();
      track("type_search", { mode: "compat", type_id: `${selfMbti}-${selfLove}__${pMbti}-${pLove}` });
      router.push(`/compatibility/result/?self=${makeSlug(selfMbti, selfLove)}&partner=${makeSlug(pMbti, pLove)}`);
    }
  };

  const ready =
    tab === "self" ? !!(selfMbti && selfLove) : tab === "partner" ? !!(pMbti && pLove) : !!(selfMbti && selfLove && pMbti && pLove);
  const buttonLabel =
    tab === "self" ? "私の恋愛タイプを見る（無料）" : tab === "partner" ? "好きな人の恋愛タイプを見る（無料）" : "2人の相性をチェックする（無料）";

  return (
    <div className="card overflow-hidden">
      <div role="tablist" aria-label="分析メニュー" className="grid grid-cols-3 gap-1 bg-pink-50 p-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            id={`${uid}-tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`${uid}-panel`}
            onClick={() => setTab(t.key)}
            className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 py-2 text-[0.75rem] font-bold leading-tight transition min-[400px]:text-xs sm:flex-row sm:gap-1.5 sm:text-sm ${
              tab === t.key ? "bg-white text-pink-600 shadow-sm ring-1 ring-pink-200" : "text-ink-soft hover:bg-white/60"
            }`}
          >
            <span aria-hidden="true" className="text-lg sm:text-base">{t.emoji}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div key={tab} role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tab}`} className="animate-fade-up space-y-5 p-5 sm:p-7">
        {(tab === "self" || tab === "compat") && (
          <div className="space-y-3">
            {tab === "compat" && <p className="text-sm font-bold text-pink-600">あなた</p>}
            <TypeSelect idPrefix={`${uid}-self`} label="自分" mbti={selfMbti} love={selfLove} onMbti={setSelfMbti} onLove={setSelfLove} />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-ivory px-3 py-2 text-xs text-ink-soft">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-pink-500" />
                自分のタイプをこのブラウザに保存する
              </label>
              {saved && (
                <button type="button" onClick={onDelete} className="rounded-full px-2 py-1 font-bold text-pink-600 underline underline-offset-2">
                  保存したタイプを削除
                </button>
              )}
            </div>
          </div>
        )}
        {tab === "compat" && <div className="mx-auto w-fit animate-heartbeat text-center text-2xl text-pink-300" aria-hidden="true">♡</div>}
        {(tab === "partner" || tab === "compat") && (
          <div className="space-y-3">
            {tab === "compat" && <p className="text-sm font-bold text-lavender-600">相手</p>}
            <TypeSelect idPrefix={`${uid}-partner`} label="相手" mbti={pMbti} love={pLove} onMbti={setPMbti} onLove={setPLove} />
          </div>
        )}
        <button type="button" onClick={go} disabled={!ready} className="btn-primary w-full text-[0.9375rem] sm:text-base">
          {buttonLabel}
        </button>
        {!ready && <p className="-mt-2 text-center text-xs text-ink-soft">タイプを選ぶとボタンが押せるようになります</p>}
      </div>
    </div>
  );
}
