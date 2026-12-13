import { SITE } from "@config/site";

/** GA4 の gtag.js（Google 推奨のスニペット）。全ページの <head> に1回だけ出力する */
export function GoogleTag() {
  if (!SITE.gaId) return null;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${SITE.gaId}',{anonymize_ip:true});`,
        }}
      />
    </>
  );
}
