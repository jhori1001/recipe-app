"use client";

import { useEffect, useState } from "react";
import { renderShareImage, type ShareImageInput } from "./shareImage";
import { track } from "@/lib/analytics";

export function ShareImageButton({ input, itemId }: { input: ShareImageInput; itemId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const make = async () => {
    setBusy(true);
    setError("");
    try {
      const b = await renderShareImage(input);
      setBlob(b);
      setUrl(URL.createObjectURL(b));
      track("share", { method: "image", content_type: "compatibility", item_id: itemId });
    } catch {
      setError("画像を作成できませんでした。もう一度お試しください。");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    if (!blob) return;
    const file = new File([blob], "koi-type-aisho.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "2人の相性チェック" });
        track("share", { method: "image_native", content_type: "compatibility", item_id: itemId });
      } catch {
        /* キャンセル */
      }
    }
  };

  return (
    <div className="text-center">
      {!url ? (
        <button type="button" onClick={make} disabled={busy} className="btn-primary w-full sm:w-auto">
          {busy ? "作成中…" : "📸 シェア用画像を作る"}
        </button>
      ) : (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="相性結果のシェア用画像" className="mx-auto w-48 rounded-2xl shadow-lg ring-1 ring-pink-100 sm:w-56" />
          <div className="flex flex-wrap justify-center gap-2">
            <a href={url} download="koi-type-aisho.png" className="btn-primary">画像を保存</a>
            <button type="button" onClick={share} className="btn-secondary">画像をシェア</button>
          </div>
          <p className="text-[0.75rem] text-ink-soft">保存できない場合は、画像を長押しして保存してください（ストーリーズ向け縦長サイズ）</p>
        </div>
      )}
      {error && <p className="mt-2 text-xs text-pink-700">{error}</p>}
    </div>
  );
}
