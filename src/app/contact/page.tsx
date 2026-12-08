import { StaticPage, Block } from "@/components/StaticPage";
import { SITE } from "@config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "お問い合わせ",
  description: "恋のタイプ分析室へのお問い合わせはこちらから。",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <StaticPage title="お問い合わせ" path="/contact/">
      <Block title="お問い合わせ方法">
        {SITE.contactFormUrl ? (
          <>
            <p>ご意見・ご感想・不具合のご報告は、以下のフォームからお送りください。</p>
            <p>
              <a href={SITE.contactFormUrl} target="_blank" rel="noopener noreferrer" className="btn-primary no-underline">
                お問い合わせフォームを開く
              </a>
            </p>
          </>
        ) : (
          <p>お問い合わせフォームは現在準備中です。公開までもう少しお待ちください。</p>
        )}
        <p>※個人を特定できる情報（氏名・住所・学校名・電話番号など）は記入しないでください。</p>
        <p>※恋愛相談への個別の回答は行っておりません。</p>
      </Block>
    </StaticPage>
  );
}
