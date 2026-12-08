"use client";

import Script from "next/script";
import { useEffect } from "react";
import { SITE } from "@config/site";
import { captureUtm } from "@/lib/analytics";

/** GA4。NEXT_PUBLIC_GA_ID が未設定ならスクリプトを読み込まない（サイトは通常通り動作） */
export function Analytics() {
  useEffect(() => {
    captureUtm();
  }, []);
  if (!SITE.gaId) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${SITE.gaId}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
