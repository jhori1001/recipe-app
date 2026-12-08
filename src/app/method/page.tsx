import { StaticPage, Block } from "@/components/StaticPage";
import { ALL_AXES } from "@config/axes";
import { DETAILED_QUESTIONS } from "@config/detailedQuestions";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "分析方法について",
  description: "恋のタイプ分析室の分析・相性チェックの計算方法を公開しています。数値は性格分類上の一致度であり、恋愛の成功率ではありません。",
  path: "/method/",
});

export default function MethodPage() {
  return (
    <StaticPage title="分析方法について" path="/method/" lead="本サイトの分析と数値の算出方法をすべて公開しています。">
      <Block title="分析の考え方">
        <p>本サイトは、MBTIの16タイプとラブタイプの16タイプを掛け合わせた全256通りの組み合わせについて、性格や恋愛傾向を<strong>独自に考察した参考情報</strong>を掲載しています。</p>
        <p>性格分類は人を理解するためのひとつの「ものさし」にすぎません。同じタイプでも一人ひとり違いますし、科学的に検証された診断ではありません。相手の気持ちや恋愛の結果を断定するものではないことをご理解ください。</p>
        <p>記事がまだ制作されていない組み合わせは「準備中」と表示し、仮の分析結果を自動で作って表示することはありません。</p>
      </Block>
      <Block title="簡易相性チェックの計算方法">
        <p>2人のタイプを、次の8つの分類軸で比べます。</p>
        <ul>
          {ALL_AXES.map((a) => (
            <li key={a.key}>{a.source === "mbti" ? "MBTI" : "ラブタイプ"}：{a.name}（{a.poleLabels.join(" / ")}）</li>
          ))}
        </ul>
        <p><strong>一致度 ＝ 一致した分類軸の数 ÷ 8 × 100</strong></p>
        <p>MBTI分類の一致度はMBTIの4軸、ラブタイプ分類の一致度はラブタイプの4軸だけで同じように計算します（÷4×100）。</p>
        <p>この数値は「性格分類がどれだけ似ているか」を示すもので、<strong>恋愛の成功率ではありません</strong>。同じタイプだから必ずうまくいく、違うタイプだからうまくいかない、ということはありません。乱数は使っておらず、同じ組み合わせなら必ず同じ結果になり、自分と相手を入れ替えても数値は変わりません。</p>
      </Block>
      <Block title="詳細相性チェックの計算方法">
        <p>次の5項目について、2人がそれぞれ1〜5の5段階で回答します。</p>
        <ul>
          {DETAILED_QUESTIONS.map((q) => (
            <li key={q.key}>{q.label}：{q.question}（1：{q.anchors[0]} 〜 5：{q.anchors[1]}）</li>
          ))}
        </ul>
        <p><strong>項目別一致度 ＝ 100 ×（1 − 回答の差の絶対値 ÷ 4）</strong></p>
        <p>例：あなたが2、相手が4の場合、差は2なので 100 ×（1 − 2÷4）＝ 50%。（※計算例です）</p>
        <p>5項目すべてに2人とも回答した場合のみ、項目別一致度の平均を「総合一致度」として表示します。未回答の項目は計算に含めず、0点扱いにもしません。相手の回答を自動で推測することもありません。</p>
        <p>相手の回答をあなたが推測して入力した場合は、結果画面に「推測」と表示して本人の回答と区別します。</p>
      </Block>
      <Block title="数値の扱いについて">
        <ul>
          <li>表示される数値はすべて参考指標です。</li>
          <li>数値が低いことは、別れたほうがよいという意味ではありません。違いはお互いを知るきっかけになります。</li>
          <li>相手の好意や、交際できる確率を示すものではありません。</li>
          <li>入力したタイプや回答はブラウザ内だけで計算され、サーバーには送信されません。</li>
        </ul>
      </Block>
    </StaticPage>
  );
}
