/**
 * サイト全体の設定。環境変数で上書きできる値は .env.example を参照。
 */
import { PRODUCTION_BRANCH } from "./columns";

/** Cloudflare Pages のプレビュー（本番以外のブランチ）では、設定に関係なく検索エンジンに載せない */
/** GA4 の測定ID（公開値）。ビルド環境の環境変数が無くても本番ビルドでは必ず入るよう、ここに既定値として置く */
const GA_MEASUREMENT_ID = "G-YSFEL0Q7VK";

const isPreviewDeploy = !!process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== PRODUCTION_BRANCH;

export const SITE = {
  name: "恋のタイプ分析室",
  shortName: "恋のタイプ分析室",
  catchCopy: ["自分を知る。好きな人を知る。", "2人の恋愛を、もっと知ろう。"],
  description:
    "MBTI16タイプ×ラブタイプ16タイプ、全256通りの組み合わせから、あなたや好きな人の性格・恋愛傾向・2人の相性を無料で分析できる独自考察サイトです。",
  /** 公開URL。環境変数が無い場合、本番ビルドでは独自ドメイン、開発中は localhost */
  url: (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://koi-type-lab.com" : "http://localhost:3000")).replace(/\/$/, ""),
  locale: "ja_JP",
  /** GA4 測定ID。プレビューデプロイでは計測しない（本番のデータに混ぜないため） */
  gaId: isPreviewDeploy ? "" : process.env.NEXT_PUBLIC_GA_ID || (process.env.NODE_ENV === "production" ? GA_MEASUREMENT_ID : ""),
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
  /** 権利確認が終わるまでは false（全ページ noindex & robots.txt で全拒否）。プレビューデプロイでは常に false */
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" && !isPreviewDeploy,
  /** 制作済み・確認済みの記事をプレビュー表示（開発時は自動で true） */
  showDrafts: process.env.NEXT_PUBLIC_SHOW_DRAFTS === "true" || process.env.NODE_ENV === "development",
  contactFormUrl: process.env.NEXT_PUBLIC_CONTACT_FORM_URL || "",
  disclaimer:
    "本サイトの分析は、性格分類をもとにした独自の考察・参考情報です。科学的に検証された診断ではなく、恋愛の結果や相手の気持ちを保証・断定するものではありません。",
  unofficialNotice:
    "本サイトはMBTI®およびラブタイプ診断の公式サービスとは一切関係のない、非公式の独自考察サイトです。",
  /** ローカルストレージのキー */
  storageKeys: { myType: "ktl:my-type:v1", utm: "ktl:utm:v1" },
} as const;

