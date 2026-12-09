"use client";

import { useEffect, useRef, useState } from "react";
import { renderShareImage, type ShareImageInput } from "./shareImage";
import { track } from "@/lib/analytics";

/**
 * 相性結果の画像保存・シェア。
 * 結果が画面に近づいた時点で画像を作っておき、ボタン1回で保存・共有シートを開けるようにする
 * （iPhone の共有シートでは「画像を保存」や Instagram・TikTok を直接選べる）。
 */
export function ShareImageButton({ input, itemId, caption }: { input: ShareImageInput; itemId: string; caption: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [canShareFile, setCanShareFile] = useState(false);
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(input);

  // 画面に近づいたら画像を作る（結果が変われば作り直す）
  useEffect(() => {
    let cancelled = false;
    let made: string | null = null;
    const el = box.current;
    if (!el) return;
    const run = async () => {
      try {
        const blob = await renderShareImage(JSON.parse(key) as ShareImageInput);
        if (cancelled) return;
        const f = new File([blob], `aisho-${itemId.toLowerCase()}.png`, { type: "image/png" });
        made = URL.createObjectURL(blob);
        setFile(f);
        setUrl(made);
        setCanShareFile(!!navigator.canShare?.({ files: [f] }));
      } catch {
        if (!cancelled) setError("画像を作成できませんでした。ページを再読み込みしてお試しください。");
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void run();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      if (made) URL.revokeObjectURL(made);
    };
  }, [key, itemId]);

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
      track("share", { method: "image_native", content_type: "compatibility", item_id: itemId });
    } catch {
      /* キャンセル */
    }
  };

  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track("share", { method: "caption_copy", content_type: "compatibility", item_id: itemId });
    } catch {
      /* コピー不可の環境では何もしない（文章は画面に表示している） */
    }
  };

  return (
    <div ref={box} className="text-center">
      <div className="mx-auto flex aspect-[9/16] w-44 items-center justify-center overflow-hidden rounded-2xl bg-pink-50 shadow-lg ring-1 ring-pink-100 sm:w-52">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="相性結果の画像（ストーリーズ・TikTok向けの縦長サイズ）" className="h-full w-full object-cover" />
        ) : (
          <span className="animate-pulse text-xs text-ink-soft">{error || "画像を作成中…"}</span>
        )}
      </div>

      <div className="mt-4 flex flex-col items-center gap-2">
        {canShareFile ? (
          <>
            <button type="button" onClick={share} disabled={!file} className="btn-primary w-full max-w-xs">
              画像を保存・シェアする
            </button>
            <a
              href={url ?? undefined}
              download={file?.name}
              onClick={() => track("share", { method: "image_save", content_type: "compatibility", item_id: itemId })}
              className={`text-xs font-bold text-pink-600 underline underline-offset-2 ${url ? "" : "pointer-events-none opacity-50"}`}
            >
              ファイルとしてダウンロード
            </a>
          </>
        ) : (
          <a
            href={url ?? undefined}
            download={file?.name}
            onClick={() => track("share", { method: "image_save", content_type: "compatibility", item_id: itemId })}
            className={`btn-primary w-full max-w-xs ${url ? "" : "pointer-events-none opacity-50"}`}
          >
            画像を保存する
          </a>
        )}
      </div>

      <ol className="mx-auto mt-4 max-w-xs space-y-1 text-left text-[0.75rem] leading-relaxed text-ink-soft">
        <li>① {canShareFile ? "「画像を保存・シェアする」から「画像を保存」、またはInstagram・TikTokを選ぶ" : "「画像を保存する」で保存"}</li>
        <li>② Instagramのストーリーズ、TikTokのフォト投稿で保存した画像を選ぶ</li>
        <li>③ 下の投稿文をコピーして貼り付ける</li>
      </ol>
      <p className="mt-2 text-[0.75rem] text-ink-soft">保存できないときは、画像を長押しして保存してください。</p>

      <div className="mx-auto mt-4 max-w-sm rounded-2xl bg-ivory p-3 text-left">
        <p className="whitespace-pre-line break-all text-[0.75rem] leading-relaxed text-ink">{caption}</p>
        <button type="button" onClick={copyCaption} className="btn-secondary mt-2 w-full">
          {copied ? "コピーしました" : "投稿文をコピー"}
        </button>
      </div>
    </div>
  );
}
