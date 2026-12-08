import { StaticPage, Block } from "@/components/StaticPage";
import { SITE } from "@config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "利用上の注意",
  description: "恋のタイプ分析室をご利用いただく際の注意事項です。",
  path: "/terms/",
});

export default function TermsPage() {
  return (
    <StaticPage title="利用上の注意" path="/terms/">
      <Block title="分析結果について">
        <ul>
          <li>{SITE.disclaimer}</li>
          <li>性格分類だけで、相手の気持ちや考えを決めつけないようにしましょう。</li>
          <li>相性の数値は参考指標です。数値の高い・低いで関係の良し悪しが決まるわけではありません。</li>
        </ul>
      </Block>
      <Block title="相手のことを大切に">
        <ul>
          <li>相手の意思や気持ちを尊重してください。相手が望まない連絡やアプローチは控えましょう。</li>
          <li>相手のタイプを無理に聞き出したり、結果を押しつけたりしないようにしましょう。</li>
          <li>結果を共有するときは、相手の名前など個人が特定できる情報を載せないよう注意してください。</li>
        </ul>
      </Block>
      <Block title="悩みがつらいときは">
        <p>恋愛や人間関係の悩みで気持ちがつらいときは、ひとりで抱え込まず、信頼できる家族や友人、学校の先生、専門の相談窓口に相談してください。</p>
      </Block>
      <Block title="その他">
        <p>{SITE.unofficialNotice}</p>
        <p>掲載内容は予告なく変更・削除する場合があります。本サイトの利用により生じたいかなる損害についても責任を負いかねます。</p>
      </Block>
    </StaticPage>
  );
}
