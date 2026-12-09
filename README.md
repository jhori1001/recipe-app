# 恋のタイプ分析室

> 自分を知る。好きな人を知る。2人の恋愛を、もっと知ろう。

MBTI 16タイプ × ラブタイプ 16タイプ＝**全256通り**の性格・恋愛タイプ分析と、**全65,536通り**の相性チェックを無料で提供するWebサービスの基盤（MVP）です。

- システム（このリポジトリ）とコンテンツ（JSON / Markdown）を分離しています。
- **役割分担**
  - Claude Code：Webサイト（システム）と、全256通りの**無料分析記事**（タイプデータ・自己分析・相手理解）
  - ChatGPT：256件の**有料note記事**とそのサムネイル
  - サイトで管理するのは、各noteの URL・タイトル・価格・公開状況のみ（`content/notes/notes.json`）。公開済みかつURL確認済みのnoteだけ購入ボタンを表示し、それ以外は「有料記事準備中」と表示します。
- 無料分析は性格分類をもとにした**編集上の考察**です。相性の数値は性格分類の一致度であり、恋愛の成功率ではありません。
- 記事データ（JSON / Markdown）を追加するだけでサイトに反映されます。仕様は **[CONTENT_SCHEMA.md](CONTENT_SCHEMA.md)** を参照。

> ⚠️ **公開前の注意**：MBTI・ラブタイプの名称・商標の商用利用条件を確認するまでは**ローカル開発用**です。一般公開しないでください（既定で全ページ noindex・robots.txt で全拒否）。

---

## 技術構成

| 項目 | 採用 |
|---|---|
| フレームワーク | Next.js 16（App Router）・静的書き出し（`output: "export"`） |
| 言語 | TypeScript |
| スタイル | Tailwind CSS v4、フォント Zen Maru Gothic（@fontsource で同梱・外部通信なし） |
| グラフ | Recharts（レーダー・棒）、SVG（円形スコア） |
| コンテンツ | JSON・Markdown（gray-matter / marked）、JSON Schema（ajv）で検証 |
| テスト | Vitest（ロジック・データ）、Playwright（画面・操作の確認スクリプト） |
| 解析 | Google Analytics 4（任意・IDが無くても動作） |

サーバー・データベース・会員機能は不要。`out/` を静的ホスティング（GitHub Pages / Cloudflare Pages / Netlify など無料枠あり）に置くだけで動きます。

---

## 起動方法

必要環境：Node.js 20 以上

```bash
npm install
```

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開きます。開発モードでは「制作済み」「確認済み」の記事もプレビュー表示されます。

## ビルド方法

```bash
npm run build
```

`out/` に静的サイトが書き出されます（約530ページ）。ローカルで確認するには：

```bash
npm start
```

## 品質チェック

```bash
npm run check
```

内容：コンテンツ検証 → 型チェック → Lint → ユニットテスト → ビルド。個別には次の通りです。

| コマンド | 内容 |
|---|---|
| `npm run content:validate` | content/ の全データを検証（エラーで終了コード1） |
| `npm run typecheck` | TypeScript 型チェック |
| `npm run lint` | ESLint |
| `npm test` | Vitest（全65,536通りの相性計算を含む） |
| `npm run e2e` | ビルド済み out/ をブラウザで巡回（画面幅320〜1280px、操作フロー、リンク切れ） |
| `npm run e2e:shots` | 上記＋画面キャプチャを reports/screenshots/ に保存 |

---

## Cloudflare Pages への載せ方

Cloudflare ダッシュボード → Workers & Pages → 作成 → Pages → 「Git に接続」で、このリポジトリを選びます。

| 項目 | 値 |
|---|---|
| 本番ブランチ | サイトを置くブランチ（例 `main`） |
| フレームワーク プリセット | なし（None） |
| ビルドコマンド | `npm run build` |
| ビルド出力ディレクトリ | `out` |
| Node.js | `.node-version`（22）で自動指定 |

環境変数（設定 → 変数とシークレット）：

| 変数 | 値 | 意味 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://koi-type-lab.com`（未設定でも本番ビルドではこの値） | canonical・OGP・サイトマップ・シェア画像のURL |
| `NEXT_PUBLIC_SHOW_DRAFTS` | `true` | 確認前（`produced`）の記事も表示する。人による確認が済んだら外す |
| `NEXT_PUBLIC_ALLOW_INDEXING` | 設定しない | 未設定の間は全ページ noindex・robots.txt で全拒否（検索に出ない） |
| `NEXT_PUBLIC_GA_ID` | 任意 | GA4 の測定ID |

> URLを知っている人は誰でも閲覧できます。検索エンジンに載せる（`NEXT_PUBLIC_ALLOW_INDEXING=true`）のは、MBTI・ラブタイプの名称の権利確認が済んでからにしてください。

### 独自ドメイン（koi-type-lab.com）

ドメインはムームードメインで取得し、DNS は Cloudflare で管理します。

1. Cloudflare →「ドメインを追加」→ `koi-type-lab.com`（Free プラン）→ 表示された2つのネームサーバーを控える
2. ムームー → ドメイン管理 → ネームサーバ設定変更 →「GMOペパボ以外のネームサーバを使用する」→ 1 の2つを入力（反映まで数時間〜1日）
3. Cloudflare → Workers & Pages → プロジェクト → カスタムドメイン → `koi-type-lab.com` と `www.koi-type-lab.com` を追加
4. （任意）`www` 付きを `koi-type-lab.com` へ転送：Cloudflare → `koi-type-lab.com` → ルール → リダイレクトルール

サイト側の URL（canonical・OGP・サイトマップ・シェア画像）は、本番ビルドでは自動で `https://koi-type-lab.com` になります（`NEXT_PUBLIC_SITE_URL` で上書き可）。

---

## 記事の追加方法

詳細は [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md)。概要：

1. CONTENT_SCHEMA.md に従って `{slug}.json`・記事 Markdown を用意する（全256通りは制作済み。改稿や差し替え時の手順です）。
2. 受け取ったファイルを任意のフォルダ（例 `inbox/`）に置く。
3. 確認：

```bash
npm run content:import -- inbox --dry-run
```

4. 取り込み（既存ファイルは上書き前に確認されます）：

```bash
npm run content:import -- inbox
```

5. `npm run dev` で表示を確認し、問題なければ `status` を `reviewed` → `published` に更新。
6. 制作状況の一覧を更新：

```bash
npm run content:status
```

→ `reports/content-status.md` / `.csv`（256件の完成数・未完成数・公開数）

イラストは `public/images/types/{slug}.webp`（800×800px推奨）に置き、JSON の `imagePath` に設定します。

### note（有料記事）の購入導線

管理データ `content/notes/notes.json` に、固有ID（例 `ENFP_LCRO`）ごとに note記事タイトル・公開URL・販売価格（500円）・公開ステータス・URL確認状況を登録します。
`status` が `published`、`urlVerified` が `true`、URL が `https://note.com/…/n/…` 形式のときだけ購入ボタンを表示し、それ以外は「有料記事準備中」と表示します。
管理データを更新して再ビルドするだけで反映されます。スプレッドシートでまとめて更新する場合は `npm run notes:export` → 編集 → `npm run notes:import -- reports/notes.csv --write`（CONTENT_SCHEMA.md §9）。
購入ボタンのクリックは GA4 の `note_click`（`note_id` = 固有ID）で固有IDごとに計測します。

---

## 設定変更方法

### 環境変数（`.env.local` を作成。見本は `.env.example`）

| 変数 | 既定 | 内容 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | 本番ビルド `https://koi-type-lab.com`／開発中 `http://localhost:3000` | 公開URL（canonical・OGP・サイトマップ・シェア画像） |
| `NEXT_PUBLIC_GA_ID` | なし | GA4 測定ID（例 `G-XXXXXXX`）。未設定なら計測スクリプトを読み込まない |
| `NEXT_PUBLIC_GSC_VERIFICATION` | なし | Search Console の所有権確認（HTMLタグ方式の content 値） |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `false` | `true` で検索エンジンへの登録を許可。**権利確認が終わるまで false** |
| `NEXT_PUBLIC_SHOW_DRAFTS` | `false` | `true` で制作済み・確認済みの記事もビルドに含めてプレビュー |
| `NEXT_PUBLIC_CONTACT_FORM_URL` | なし | お問い合わせフォーム（Googleフォーム等）のURL |

※ `NEXT_PUBLIC_*` はビルド時に埋め込まれるため、変更後は再ビルドが必要です。

### 設定ファイル（`config/`）

| ファイル | 内容 |
|---|---|
| `config/site.ts` | サイト名・キャッチコピー・注意書き・保存キー |
| `config/mbti.ts` | MBTI 16タイプ・グループ（NT/NF/SJ/SP）・グループ配色・呼び名 |
| `config/loveTypes.ts` | ラブタイプ 16種の名称・コード・分類軸・照合状況（**一元管理**） |
| `config/axes.ts` | 相性チェックの8分類軸 |
| `config/detailedQuestions.ts` | 詳細相性チェックの5項目 |
| `config/articleSections.ts` | 記事の見出し・文字数の目安 |
| `config/status.ts` | 記事・noteのステータス、note URL 形式・標準価格、データ仕様バージョン |
| `content/notes/notes.json` | 有料noteの管理データ（256件。購入ボタンの表示はここだけで決まる） |

タイプ定義を変えた場合は、次も実行してください。

```bash
npm run schemas
```

```bash
npm run content:master
```

配色は `src/app/globals.css` の `@theme`（パステルピンク／アイボリー／ラベンダー／ミント、NT=パープル・NF=グリーン・SJ=ブルー・SP=イエロー）で管理しています。

---

## ディレクトリ構成

```
config/              タイプ名称・分類軸・表示設定
content/             コンテンツ（types / articles / compatibility / master）
schemas/             JSON Schema（scripts/build-schemas.ts で生成）
scripts/             検証・一括取り込み・制作状況・マスター生成・E2E確認
src/app/             ページ（App Router）
src/components/      UI部品（compat/ は相性チェック）
src/lib/             マスター・相性ロジック・コンテンツ読込・解析・SEO
public/images/types/ タイプ別イラスト
tests/               ユニットテスト
docs/                仕様書・納品レポート・画面キャプチャ
examples/            取り込みサンプル
reports/             制作状況一覧・E2E結果（自動生成）
```

## ページ一覧

| URL | ページ |
|---|---|
| `/` | TOP（3種類の検索タブ） |
| `/types/` | 全256タイプ一覧 |
| `/search/` | タイプ検索 |
| `/types/{slug}/` | 個別分析（自己分析モード） |
| `/types/{slug}/partner/` | 個別分析（相手理解モード） |
| `/compatibility/` | 相性チェック入力 |
| `/compatibility/result/?self=…&partner=…` | 相性分析結果 |
| `/method/` `/about/` `/privacy/` `/terms/` `/contact/` | 分析方法・サイトについて・プライバシー・利用上の注意・お問い合わせ |
| `/column/` `/column/{slug}/` `/column/category/{カテゴリ}/` | 恋愛コラム（一覧・記事・カテゴリ） |
| `/sitemap.xml` `/robots.txt` | SEO |

## ドキュメント

- [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md) — コンテンツデータ仕様（記事・データの正式基準）
- [docs/COMPATIBILITY_LOGIC.md](docs/COMPATIBILITY_LOGIC.md) — 相性分析ロジック仕様
- [docs/DELIVERY.md](docs/DELIVERY.md) — 実装済み／未実装機能・テスト結果・今後の課題・公開前チェックリスト
- [docs/TYPE_CODES.md](docs/TYPE_CODES.md) — 全256通りのID・slug一覧
- [docs/COLUMNS.md](docs/COLUMNS.md) — 恋愛コラムの記事形式・公開の流れ・品質ルール・コマンド・分析
