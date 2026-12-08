import Link from "next/link";
import { StaticPage, Block } from "@/components/StaticPage";
import { SITE } from "@config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "サイトについて",
  description: `${SITE.name}は、MBTI×ラブタイプ全256通りの性格・恋愛タイプを無料で分析できる独自考察サイトです。`,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <StaticPage title="サイトについて" path="/about/">
      <Block title={`${SITE.name}とは`}>
        <p>{SITE.description}</p>
        <p>「自分を知る」「好きな人を知る」「2人の関係を知る」ための、やさしいヒントをお届けすることを目指しています。基本機能はすべて無料でご利用いただけます。</p>
      </Block>
      <Block title="公式サービスとの関係">
        <p>{SITE.unofficialNotice}</p>
        <p>MBTI®は The Myers-Briggs Company の登録商標です。ラブタイプの名称は各権利者に帰属します。本サイトのキャラクターイラストやデザインはすべて本サイト独自のものです。</p>
      </Block>
      <Block title="コンテンツについて">
        <p>掲載している分析は、性格分類をもとにした独自の考察です。科学的に検証された心理分析ではありません。</p>
        <p>将来的に、より具体的な実践ガイドを有料note（外部サイト）でご案内する場合があります。サイト内の基本機能は引き続き無料です。</p>
        <p>
          詳しくは<Link href="/method/">分析方法について</Link>・<Link href="/terms/">利用上の注意</Link>をご覧ください。
        </p>
      </Block>
    </StaticPage>
  );
}
