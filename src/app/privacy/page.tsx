import { StaticPage, Block } from "@/components/StaticPage";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "プライバシーポリシー",
  description: "恋のタイプ分析室のプライバシーポリシーです。",
  path: "/privacy/",
});

export default function PrivacyPage() {
  return (
    <StaticPage title="プライバシーポリシー" path="/privacy/" lead="最終更新日：2026年12月8日（公開前の草案です。公開前に内容を確認してください）">
      <Block title="取得しない情報">
        <p>本サイトでは、氏名・住所・学校名・電話番号・メールアドレスなど、個人を特定する情報の入力を求めません。会員登録やログインの機能もありません。</p>
      </Block>
      <Block title="ブラウザ内に保存する情報">
        <p>「自分のタイプを保存する」を選んだ場合のみ、選択したMBTIとラブタイプをお使いのブラウザ（ローカルストレージ）に保存します。この情報はサーバーに送信されません。保存したタイプは、検索画面の「保存したタイプを削除」からいつでも削除できます。</p>
        <p>相性チェックの計算はすべてブラウザ内で行われ、入力内容がサーバーに送信されることはありません。</p>
      </Block>
      <Block title="アクセス解析について">
        <p>本サイトでは、サービス改善のためにGoogle Analytics 4を利用する場合があります。Google Analyticsはクッキー等を使用して、閲覧ページ・流入元・利用した機能などの情報を匿名で収集します。個人を特定する情報は含まれません。</p>
        <p>収集を望まない場合は、ブラウザの設定でクッキーを無効にするか、Googleが提供するオプトアウトアドオンをご利用ください。</p>
      </Block>
      <Block title="外部サイトへのリンク">
        <p>本サイトには、note等の外部サイトへのリンクが含まれます。リンク先での個人情報の取り扱いについては、各サイトのポリシーをご確認ください。</p>
      </Block>
      <Block title="お問い合わせ">
        <p>本ポリシーに関するお問い合わせは、お問い合わせページからご連絡ください。</p>
      </Block>
    </StaticPage>
  );
}
