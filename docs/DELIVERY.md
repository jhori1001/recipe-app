# 納品レポート（MVP v0.1.0）

作成日：2026-12-08／更新日：2026-12-09（無料分析記事 全256通りを追加）

## 0. 役割分担（改訂後）

| 担当 | 範囲 |
|---|---|
| Claude Code | Webサイト（システム）、全256通りの無料分析記事（タイプデータ JSON・自己分析記事・相手理解記事） |
| ChatGPT | 256件の有料note記事とサムネイル |
| サイト側の管理 | 各noteの URL・タイトル・価格・公開状況のみ。未公開／URL未登録のnoteは購入ボタンを表示しない |

- 無料分析は性格分類をもとにした編集上の考察です。相性の数値は性格分類の一致度であり、恋愛の成功率とは区別しています。
- 有料note記事の制作、noteへの自動投稿、本番環境への一般公開は行っていません。権利確認と承認が済むまでは一般公開しないでください。

## 1. 概要

要件定義書 v1.1 の「18. 今回の開発範囲」を実装しました。既存リポジトリの内容（Vite製レシピアプリ）は依頼に基づき全削除し、新規に構築しています（削除前の内容は git 履歴に残っています）。

## 2. 実装済み機能一覧

| 区分 | 機能 | 実装箇所 |
|---|---|---|
| TOP | キャッチコピー、オリジナルキャラクター、3種類の検索タブ（自分／好きな人／2人の相性） | `src/app/page.tsx`, `src/components/SearchTabs.tsx` |
| TOP | 自分のタイプをローカルストレージに任意保存・削除 | `src/lib/myType.ts` |
| マスター | 全256通りのタイプマスター（固有ID・slug・URL） | `src/lib/master.ts`, `content/master/types-master.json` |
| 個別分析 | 256×2モード＝512ページの静的生成、自己分析／相手理解の切替 | `src/app/types/[slug]/` |
| 個別分析 | 基本情報・イラスト・キャッチコピー・概要・キーワード・基本データ・目次・記事セクション | `src/components/TypeDetail.tsx` |
| 個別分析 | 未制作は「準備中」（架空の分析を生成しない）、画像なしは独自の代替イラスト | 同上, `src/lib/illustration.ts` |
| 個別分析 | ページ下部導線：相性チェック・他タイプ・関連タイプ・SNS共有・note誘導枠 | 同上 |
| 一覧・検索 | 256タイプ一覧（MBTI別）、キーワード・MBTI・ラブタイプ・グループ・記事有無で検索 | `src/app/types/page.tsx`, `src/components/TypeFinder.tsx` |
| 相性 | 簡易相性チェック（8軸・MBTI・ラブタイプの一致度、共通点、違い、すれ違い場面、ヒント）全65,536通り | `src/lib/compatibility/quick.ts`, `explain.ts` |
| 相性 | 詳細相性チェック（5項目×5段階、未回答の非計算、推測回答の区別表示） | `src/lib/compatibility/detailed.ts`, `src/components/compat/CompatForm.tsx` |
| 相性 | 円形スコアグラフ・レーダーチャート・項目別比較グラフ | `src/components/compat/ScoreRing.tsx`, `Charts.tsx` |
| 相性 | 結果画像の保存・シェア（1080×1920 縦長、Instagramストーリーズ・TikTok の表示領域を避けた配置、結果に応じた見出し・共通点、表示時に自動生成、スマホは共有シートから「画像を保存」やアプリを直接選択、ハッシュタグ付き投稿文のコピー） | `src/components/compat/shareImage.ts`, `ShareImageButton.tsx` |
| SNS | 共有（OS共有シート／X／LINE／URLコピー）、共有URLへのUTM自動付与、OGP | `src/components/ShareButtons.tsx`, `src/lib/seo.ts` |
| note | 管理データ1ファイルで256件を固有ID（`ENFP_LCRO` 形式）管理：タイトル・URL・価格（500円）・公開ステータス・URL確認済みフラグ。公開済み＋URL確認済み＋正しいURLのみ購入ボタン、それ以外は「有料記事準備中」。CSVでの一括更新（確認→反映）、固有IDごとのクリック計測 | `content/notes/notes.json`, `src/lib/notes.ts`, `src/components/NoteCta.tsx`, `scripts/notes.ts` |
| コンテンツ | JSON・Markdown 管理、JSON Schema、ビルド時検証 | `content/`, `schemas/`, `src/lib/content/` |
| コンテンツ | 一括取り込み（重複ID・未登録タイプ・必須欠損・不正コード・画像・note URL・上書き確認） | `scripts/import-content.ts` |
| コンテンツ | 制作状況一覧（完成／未完成／公開数、記事とnoteを別管理、MD・CSV出力） | `scripts/content-status.ts` |
| SEO | 固有URL・title・description・canonical・OGP・サイトマップ・robots・パンくず（構造化データ）・見出し構造 | `src/lib/seo.ts`, `src/app/sitemap.ts`, `robots.ts` |
| SEO | 準備中・サンプル・相性結果は noindex＆サイトマップ除外。権利確認前は全体 noindex | 同上, `config/site.ts` |
| 解析 | GA4（ID未設定でも動作）、UTM保持、イベント：type_search / type_view / compat_check / share / note_click | `src/lib/analytics.ts` |
| ページ | 分析方法・サイトについて・プライバシーポリシー・利用上の注意・お問い合わせ・404 | `src/app/*` |
| ドキュメント | README / CONTENT_SCHEMA / 相性ロジック仕様 / タイプコード一覧 / 本レポート | ルート, `docs/` |
| 無料分析記事 | 全256通りのタイプデータ・自己分析記事・相手理解記事（計768ファイル、`status: "produced"`）。組み合わせごとに固有の内容で作成し、文単位の重複チェックで他記事との使い回しがないことを確認 | `content/types/`, `content/articles/` |
| サンプル | 取り込み例・エラー例 | `examples/` |

### 計測イベント（GA4 の探索で集計）

| 要件 | 計測方法 |
|---|---|
| サイト全体のPV | GA4 標準の page_view |
| SNS別の流入数 | GA4 標準の参照元／UTM（共有URLに `utm_source=x|line|share_sheet|copy` を自動付与） |
| 人気のMBTI／ラブタイプ／組み合わせ | `type_view` の `mbti` / `love_type` / `type_id`、`compat_check` の `pair` |
| 自己分析・相手分析・相性チェックの利用回数 | `type_search`（mode）、`type_view`（mode）、`compat_check` |
| シェア機能の利用回数 | `share`（method） |
| 購入ボタンのクリック数（固有IDごと） | `note_click` の `note_id`（例 `ENFP_LCRO`）。遷移率は ÷ 同 type_id の `type_view` |

※ GA4 でカスタムディメンション（mode, mbti, love_type, type_id, note_id, pair, method, source）の登録が必要です。`note_click` は購入数ではありません。

## 3. テスト結果

実行日 2026-12-09（無料分析記事 256通り追加後）。

| 項目 | コマンド | 結果 |
|---|---|---|
| コンテンツ検証 | `npm run content:validate` | タイプデータ256件・自己分析記事256件・相手理解記事256件、エラー0件・警告0件 |
| 型チェック | `npm run typecheck` | 問題なし |
| Lint | `npm run lint` | 問題なし |
| ユニットテスト | `npm test` | 30件すべて成功（note管理データの検証・購入ボタン表示条件を含む） |
| ビルド | `npm run build` | 成功（526ページ生成） |
| ブラウザ確認 | `npm run e2e` | 21項目すべて成功（`reports/e2e-result.txt`）。全256ページの購入導線が管理データと一致することを確認。購入ボタン表示とクリック計測（固有IDごとの `note_click`）は、一時的に1件を公開済みにしたビルドで確認（管理データは元に戻し済み） |

### 要件19「動作確認」との対応

| 確認項目 | 結果 | 確認方法 |
|---|---|---|
| 全256通りが重複なく登録 | ✅ | test: タイプマスター |
| 全256通りを選択できる | ✅ | test（16×16の全組み合わせ）、e2e（選択→遷移） |
| 選択したタイプのURLへ遷移 | ✅ | e2e（自分／好きな人／相性の3タブ） |
| 全65,536通りで相性計算が動作 | ✅ | test（全件ループ） |
| 数値が0〜100 | ✅ | test（全件） |
| 同じ条件で同じ結果 | ✅ | test（決定性） |
| 自分と相手を入れ替えても一致度が不変 | ✅ | test（全件） |
| 未回答項目を誤って計算しない | ✅ | test、e2e（4/5回答で総合非表示） |
| 未制作記事が準備中と表示 | ✅ | test、e2e |
| note未公開時に購入ボタン非表示 | ✅ | test、e2e（url_registered で非表示／published で表示） |
| JSON・Markdown追加で記事反映 | ✅ | test（一時フォルダにファイルを追加して反映を確認） |
| 画像なしで代替表示 | ✅ | test、画面キャプチャ |

### 要件19「デザイン確認」との対応

| 確認項目 | 結果 |
|---|---|
| 幅 320 / 375 / 390 / 430px | ✅ 17ページで横はみ出しなし・コンソールエラーなし |
| タブレット（iPad）・PC（768 / 1280px） | ✅ |
| 文字の重なり・グラフの見切れ | ✅ 目視確認（docs/screenshots）。320pxでのモード切替の折り返し・見出しの改行位置を修正済み |
| ボタンの押しやすさ | ✅ 主要ボタンは高さ44px以上（検索画面の補助ボタンは36px） |
| 配色・コントラスト | ✅ 本文は濃いグレー（#4a3b45）、パステル色は背景・装飾中心 |
| リンク切れ | ✅ 525 HTML の内部リンクを全件確認 |
| 表示速度 | 静的HTML配信・フォントはユニコード範囲分割で必要分のみ読み込み。Lighthouse 計測は未実施 |

## 4. 画面キャプチャ

`docs/screenshots/`（スマートフォン 390px・320px、タブレット、PC 1280px、シェア画像）。全ページ・全幅のキャプチャは `npm run build && npm run e2e:shots` で `reports/screenshots/` に生成できます。

## 5. 未実装機能一覧（今回の範囲外・将来対応）

| 機能 | 状況・メモ |
|---|---|
| 有料note記事・サムネイル・オリジナルイラスト | ChatGPT／イラスト担当で制作（サイトには note の URL・タイトル・価格・公開状況のみ登録） |
| 無料記事の人による確認 | 256件とも `produced`。確認後に `reviewed` → 公開時に `published` へ更新 |
| 人気タイプランキング | GA4 データ連携が必要。ページ追加の枠組みは対応済み |
| 恋愛あるある一覧／MBTI別・ラブタイプ別比較／最新記事一覧／有料note一覧／よくある恋愛の悩み | コンテンツ蓄積後に追加（`src/app/` にページを追加するだけで拡張可能） |
| タイプ別の個別OGP画像 | 現在は共通OGP画像。`imagePath` があればその画像を使用。将来ビルド時生成を検討 |
| お問い合わせフォーム本体 | 外部フォームURLを環境変数で設定する方式（未設定時は「準備中」） |
| 管理画面 | 初期段階はスクリプト＋一覧ファイルで運用（要件どおり） |
| 会員登録・ログイン・DB・決済・AI生成・note自動投稿・本番公開 | 要件により対象外 |

## 6. 今後の開発課題

1. **権利確認**：MBTI®・ラブタイプ名称の商用利用条件の確認（確認までローカル開発のみ）。
2. **ラブタイプ対応表の最終照合**：`config/loveTypes.ts` は要件定義書の順序・URL例に基づく。第三者サイトでは異なるコード対応の掲載例もあったため、公式情報で照合し `LOVE_TYPE_SOURCE.verified` を true に更新すること。
3. **相性解説データの改稿**：`content/compatibility/*.json` は初期版（システム担当作成）。ChatGPT で表現を磨き込む。
4. プライバシーポリシー・利用上の注意の最終確認（GA4導入時のクッキー同意の要否など）。
5. GA4 のカスタムディメンション登録、Search Console 登録、本番ドメイン決定。
6. 公開記事が増えた段階で Lighthouse によるパフォーマンス計測と画像最適化（WebP・サイズ）。
7. 相性結果のタイプ別OGP画像、人気ランキング等の追加ページ。

## 7. 公開前チェックリスト

- [x] MBTI・ラブタイプの名称・商標の商用利用条件を確認した
- [x] MBTIの呼び名（建築家・論理学者など16Personalitiesの日本語名、`config/mbti.ts`）の利用条件を確認した
- [x] `config/loveTypes.ts` を公式情報と照合し `verified: true` にした
- [ ] 公式サービスとの関係を誤認させる表現がないことを確認した
- [ ] プライバシーポリシー・利用上の注意を確定した
- [x] サンプルデータ（`isSample: true`）を本番データに差し替えた（無料分析記事 256通り）
- [x] 無料分析記事 256通りを人が確認し `status` を更新した（2026-12-10 運営者の判断で全256通りを `published` に変更）
- [ ] `NEXT_PUBLIC_SITE_URL`・`NEXT_PUBLIC_GA_ID`・`NEXT_PUBLIC_CONTACT_FORM_URL` を設定した
- [x] `NEXT_PUBLIC_ALLOW_INDEXING=true` にして再ビルドした（`.env.production` で設定。2026-12-10 運営者が権利確認済みと回答）
- [ ] `npm run check` と `npm run e2e` がすべて成功した
