"use client";

import { useState } from "react";
import { track, withUtm } from "@/lib/analytics";

/**
 * 共有ボタン群。スマホでは OS の共有シート（Instagram / TikTok / LINE 等）を優先。
 * 共有URLには utm_source を付与し、SNS別の流入を識別できるようにする。
 */
export function ShareButtons({
  url,
  text,
  contentType,
  itemId,
}: {
  url: string;
  text: string;
  contentType: "type" | "compatibility" | "page" | "column";
  itemId: string;
}) {
  const [copied, setCopied] = useState(false);
  const shareUrl = (src: string) => {
    try {
      return withUtm(url, src);
    } catch {
      return url;
    }
  };

  const native = async () => {
    track("share", { method: "native", content_type: contentType, item_id: itemId });
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text, url: shareUrl("share_sheet") });
      } catch {
        /* キャンセル */
      }
    } else {
      void copy();
    }
  };
  const copy = async () => {
    track("share", { method: "copy", content_type: contentType, item_id: itemId });
    try {
      await navigator.clipboard.writeText(shareUrl("copy"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("URLをコピーしてください", shareUrl("copy"));
    }
  };
  const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl("x"))}`;
  const line = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl("line"))}`;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" onClick={native} className="btn-secondary">
        <ShareIcon /> シェアする
      </button>
      <a href={x} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { method: "x", content_type: contentType, item_id: itemId })} className="btn-secondary">
        Xでポスト
      </a>
      <a href={line} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { method: "line", content_type: contentType, item_id: itemId })} className="btn-secondary">
        LINEで送る
      </a>
      <button type="button" onClick={copy} className="btn-secondary" aria-live="polite">
        {copied ? "コピーしました ✓" : "URLをコピー"}
      </button>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M13 3a3 3 0 1 1-2.8 4.1L7.7 8.5a3 3 0 0 1 0 3l2.5 1.4a3 3 0 1 1-.7 1.3L7 12.8a3 3 0 1 1 0-5.6l2.5-1.4A3 3 0 0 1 13 3z" />
    </svg>
  );
}
