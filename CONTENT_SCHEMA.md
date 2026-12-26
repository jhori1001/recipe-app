# CONTENT_SCHEMA.md — 恋のタイプ分析室 コンテンツデータ仕様書

| 項目 | 内容 |
|---|---|
| 仕様バージョン | **1.0.0**（`config/status.ts` の `CONTENT_SCHEMA_VERSION` と同じ） |
| 最終更新日 | 2026-12-08 |
| 対象 | Claude Code（システム・無料分析記事）／ ChatGPT（有料note記事・サムネイル） |
| 正式な機械可読定義 | `schemas/*.schema.json`（JSON Schema draft-07） |

この文書は、記事・データを**プログラムを変更せずに**サイトへ反映するための正式な基準です。

> **役割分担（2026-12 改訂）**
> - 無料分析記事（`content/types/*.json`・`content/articles/self|partner/*.md`）：全256通りを Claude Code が制作済み（`status: "produced"`）。
> - 有料note記事・サムネイル：ChatGPT が制作。サイト側では管理データ `content/notes/notes.json` で、固有ID（例 `ENFP_LCRO`）ごとにタイトル・URL・価格・公開ステータス・URL確認状況だけを管理します（§9）。
> - 無料分析は編集上の考察です。相性の数値は性格分類の一致度で、恋愛の成功率とは区別します（§10）。
ここに書かれたルールに従ったファイルを所定のフォルダに置き、検証スクリプトでエラーが出なければ、サイトに反映されます。

---

## 目次

1. [全体像](#1-全体像)
2. [ディレクトリ構成](#2-ディレクトリ構成)
3. [ファイル命名規則](#3-ファイル命名規則)
4. [タイプコード一覧](#4-タイプコード一覧)
5. [タイプデータ JSON の構造](#5-タイプデータ-json-の構造)
6. [記事 Markdown の構造](#6-記事-markdown-の構造)
7. [制作状況（ステータス）の管理](#7-制作状況ステータスの管理)
8. [画像の仕様](#8-画像の仕様)
9. [有料note の管理データ（購入ボタンの表示）](#9-有料note-の管理データ購入ボタンの表示)
10. [記事制作ルール（表現ガイドライン）](#10-記事制作ルール表現ガイドライン)
11. [相性分析用データの定義](#11-相性分析用データの定義)
12. [データの追加方法](#12-データの追加方法)
13. [一括取り込み方法](#13-一括取り込み方法)
14. [エラー発生時の確認方法](#14-エラー発生時の確認方法)
15. [サンプル（正常に取り込めるデータ）](#15-サンプル正常に取り込めるデータ)
16. [記事制作の依頼テンプレート（改稿・差し替え用）](#16-記事制作の依頼テンプレート改稿差し替え用)
17. [バージョン管理と後方互換性](#17-バージョン管理と後方互換性)

---

## 1. 全体像

1つの組み合わせ（例：ENFP×ボス猫）につき、最大3つのファイルを作ります。

| ファイル | 役割 | 必須 |
|---|---|---|
| `content/types/enfp-lcro.json` | 基本データ（タイトル・キャッチコピー・キーワード・ステータス等）。**自己分析と相手理解で共通** | ページに何かを表示するなら必須 |
| `content/articles/self/enfp-lcro.md` | 自己分析モードの本文（「自分のこととして読む」） | 任意（無ければそのモードは「準備中」） |
| `content/articles/partner/enfp-lcro.md` | 相手理解モードの本文（「好きな人のこととして読む」） | 任意（無ければそのモードは「準備中」） |
| `public/images/types/enfp-lcro.webp` | オリジナルイラスト | 任意（無ければ本サイト独自の代替キャラクターを表示） |

- 全256通りの「マスター」はシステム側で自動生成済みです。**JSONが無い組み合わせは自動的に「準備中」**と表示されます。
- 記事が存在しないときに、システムが文章を自動生成して表示することはありません。

---

## 2. ディレクトリ構成

```
content/
├── types/                    … 256通りのタイプデータ（JSON）       ← Claude Code が作成（制作済み）
├── articles/
│   ├── self/                 … 自己分析記事（Markdown）           ← Claude Code が作成（制作済み）
│   └── partner/              … 相手理解記事（Markdown）           ← Claude Code が作成（制作済み）
├── compatibility/            … 相性分析用の解説データ（JSON）     ← 改稿する場合のみ
│   ├── axes.json             … 8つの分類軸ごとの解説
│   ├── scenes.json           … すれ違いやすい恋愛場面とヒント
│   └── detailed.json         … 詳細チェック5項目のコメント
└── master/types-master.json  … 256通りの一覧（自動生成・参照用。編集しない）
public/images/types/          … タイプ別イラスト                   ← イラスト担当が配置
config/                       … タイプ名称・分類軸・表示設定（システム担当）
schemas/                      … JSON Schema（自動生成。編集しない）
scripts/                      … 検証・取り込み・制作状況スクリプト
examples/                     … 取り込みサンプル（正常／エラー）
docs/TYPE_CODES.md            … 全256通りのID・slug一覧（自動生成）
reports/content-status.md     … 制作状況一覧（自動生成）
```

---

## 3. ファイル命名規則

| 種類 | 規則 | 例 |
|---|---|---|
| ID（`id`） | `MBTI大文字-ラブタイプコード大文字` | `ENFP-LCRO` |
| slug（`slug`・ファイル名・URL） | `mbti小文字-ラブタイプコード小文字` | `enfp-lcro` |
| タイプデータ | `content/types/{slug}.json` | `content/types/enfp-lcro.json` |
| 自己分析記事 | `content/articles/self/{slug}.md` | `content/articles/self/enfp-lcro.md` |
| 相手理解記事 | `content/articles/partner/{slug}.md` | `content/articles/partner/enfp-lcro.md` |
| イラスト | `public/images/types/{slug}.webp`（png/jpg も可） | `public/images/types/enfp-lcro.webp` |
| URL（自己分析） | `/types/{slug}/` | `/types/enfp-lcro/` |
| URL（相手理解） | `/types/{slug}/partner/` | `/types/enfp-lcro/partner/` |

- 文字コードは **UTF-8**、改行は LF 推奨（CRLF でも読み込めます）。
- ファイル名に日本語・スペース・大文字は使いません。
- 一括取り込み（§13）を使う場合、**取り込み元のファイル名は自由**です（中身の `id`・`mode` から保存先を自動決定します）。

---

## 4. タイプコード一覧

### MBTI（16種類）

| グループ | コード | サイト内配色 |
|---|---|---|
| NT（分析家） | INTJ / INTP / ENTJ / ENTP | パープル |
| NF（理想家） | INFJ / INFP / ENFJ / ENFP | グリーン |
| SJ（堅実家） | ISTJ / ISFJ / ESTJ / ESFJ | ブルー |
| SP（探検家） | ISTP / ISFP / ESTP / ESFP | イエロー |

### ラブタイプ（16種類）

分類軸：**L（リード）/ F（フォロー）**、**C（甘えたい）/ A（受け止めたい）**、**R（現実派）/ P（情熱派）**、**O（楽観派）/ E（真剣派）**

| コード | 名称 | コード | 名称 |
|---|---|---|---|
| LCRO | ボス猫 | FCRO | ロマンスマジシャン |
| LCRE | 隠れベイビー | FCRE | ちゃっかりうさぎ |
| LCPO | 主役体質 | FCPO | 恋愛モンスター |
| LCPE | ツンデレヤンキー | FCPE | 忠犬ハチ公 |
| LARO | 憧れの先輩 | FARO | 不思議生命体 |
| LARE | カリスマバランサー | FARE | 敏腕マネージャー |
| LAPO | パーフェクトカメレオン | FAPO | デビル天使 |
| LAPE | キャプテンライオン | FAPE | 最後の恋人 |

> ⚠️ ラブタイプの名称・コード対応は `config/loveTypes.ts` で一元管理しています。公式情報との最終照合は公開前の確認事項です（照合結果により対応表が変わった場合は、仕様バージョンを上げて告知します）。
> `loveTypeName` は上表と**一字一句同じ**表記にしてください（例：「忠犬ハチ公」の「公」、「パーフェクトカメレオン」の長音）。

全256通りの ID・slug は [`docs/TYPE_CODES.md`](docs/TYPE_CODES.md) または `content/master/types-master.json` を参照してください。

---

## 5. タイプデータ JSON の構造

### 5-1. 項目一覧

凡例：**必須** = 常に必須／**制作時必須** = `status` が `produced`・`reviewed`・`published` のとき必須

| 項目 | 型 | 必須 | 文字数・件数の目安 | 説明 |
|---|---|---|---|---|
| `$schema` | string | 任意 | – | エディタ補完用。`"../../schemas/type.schema.json"` |
| `schemaVersion` | string | 任意（推奨） | `1.0.0` | 準拠する仕様バージョン |
| `id` | string | **必須** | `ENFP-LCRO` 形式 | 組み合わせID |
| `slug` | string | **必須** | `enfp-lcro` 形式 | URL・ファイル名。ファイル名と一致させる |
| `mbti` | string | **必須** | 16種のいずれか | MBTIコード |
| `loveTypeCode` | string | **必須** | 16種のいずれか | ラブタイプコード |
| `loveTypeName` | string | **必須** | §4の名称 | ラブタイプ名称（コードと一致すること） |
| `title` | string | 制作時必須 | 8〜40文字 | ページタイトル（検索結果に表示）。例：「ENFP×ボス猫の性格と恋愛傾向」 |
| `description` | string | 制作時必須 | 50〜160文字 | 検索結果の説明文（meta description）。概要（`summary`）が無いときは本文冒頭にも表示 |
| `catchCopy` | string | 制作時必須 | 6〜40文字 | タイプのキャッチコピー。「」は不要（自動で付きます） |
| `summary` | string | 任意（推奨） | 80〜400文字 | 性格の概要。ページ上部に表示 |
| `imagePath` | string | 任意 | `/images/types/{slug}.webp` | イラストのパス（`public` からの相対） |
| `imageAlt` | string | 任意 | 〜80文字 | イラストの代替テキスト |
| `selfArticlePath` | string | 任意 | – | 自己分析記事の場所。省略時 `content/articles/self/{slug}.md` |
| `partnerArticlePath` | string | 任意 | – | 相手理解記事の場所。省略時 `content/articles/partner/{slug}.md` |
| `coreTraits` | string[] | 制作時必須 | 3〜6件・各2〜30文字 | 性格のキーワード（「#」付きタグで表示） |
| `relationshipValues` | string[] | 制作時必須 | 3〜6件・各2〜40文字 | 恋愛で大切にする価値観 |
| `strengths` | string[] | 制作時必須 | 3〜6件・各2〜40文字 | 恋愛における長所 |
| `challenges` | string[] | 制作時必須 | 3〜6件・各2〜40文字 | 恋愛でつまずきやすい点 |
| `communicationTraits` | string[] | 制作時必須 | 3〜6件・各2〜40文字 | コミュニケーションの特徴 |
| `compatibilityHints` | string[] | 制作時必須 | 2〜5件・各2〜80文字 | 相性結果ページに表示するヒント |
| `relatedSlugs` | string[] | 任意 | 0〜6件 | 関連タイプの slug。省略時は同じMBTI・同じラブタイプから自動選択 |
| `noteUrl`・`noteTitle`・`notePrice`・`noteStatus` | — | 旧項目 | — | **使われません**。有料noteは `content/notes/notes.json` で管理します（§9）。値を入れると検証で警告が出ます |
| `status` | string | **必須** | §7 | 無料記事の制作状況 |
| `isSample` | boolean | 任意 | – | 開発確認用サンプルなら `true`（常に noindex・「サンプル」表示）。本番データでは書かない／`false` |
| `updatedAt` | string | **必須** | `YYYY-MM-DD` | 最終更新日 |
| `contentVersion` | string | **必須** | `1.0.0` 形式 | このデータ自体の版。改稿のたびに上げる（例：誤字修正 1.0.1、大きな改稿 1.1.0） |

- 上記以外の項目を追加するとエラーになります（タイプミス防止のため）。
- 配列の各要素は、句点「。」なしの短いフレーズを推奨（`compatibilityHints` は文でOK）。

### 5-2. 最小構成（未制作の枠だけ登録する場合）

```json
{
  "id": "ISFP-FARO",
  "slug": "isfp-faro",
  "mbti": "ISFP",
  "loveTypeCode": "FARO",
  "loveTypeName": "不思議生命体",
  "status": "unproduced",
  "updatedAt": "2026-12-08",
  "contentVersion": "0.0.1"
}
```

### 5-3. 完全な例

```json
{
  "$schema": "../../schemas/type.schema.json",
  "schemaVersion": "1.0.0",
  "id": "ENFP-LCRO",
  "slug": "enfp-lcro",
  "mbti": "ENFP",
  "loveTypeCode": "LCRO",
  "loveTypeName": "ボス猫",
  "title": "ENFP×ボス猫の性格と恋愛傾向",
  "description": "ENFP×ボス猫タイプの性格・恋愛傾向・好きな人への行動を、独自の考察としてまとめました。自分らしい恋愛のヒントも紹介します。",
  "catchCopy": "自由気ままに恋を楽しむ、ひらめき系リーダー",
  "summary": "好奇心いっぱいで、気になったことにはすぐ飛び込んでいく行動派。恋愛でも自分のペースを大切にしながら、楽しい雰囲気で相手をリードしやすいタイプです。",
  "imagePath": "/images/types/enfp-lcro.webp",
  "imageAlt": "ENFP×ボス猫のオリジナルイラスト",
  "coreTraits": ["好奇心旺盛", "マイペース", "ムードメーカー", "直感で動く"],
  "relationshipValues": ["一緒にいて楽しいこと", "お互いの自由を尊重すること", "新しい体験を共有すること"],
  "strengths": ["場を明るくできる", "相手の良いところを見つけるのが得意", "思いついたらすぐ誘える行動力"],
  "challenges": ["気分で予定を変えてしまうことがある", "束縛を感じると距離を置きたくなる", "飽きっぽく見られやすい"],
  "communicationTraits": ["テンポのいい会話が好き", "思ったことを素直に言葉にする", "スタンプや絵文字で気持ちを表現しがち"],
  "compatibilityHints": [
    "自由に動きたい気持ちを、予定の共有でカバーすると安心感が生まれやすいかも。",
    "ひらめきを話すときは、相手のペースも聞いてみると会話がもっと弾むかも。"
  ],
  "noteUrl": null,
  "noteTitle": null,
  "notePrice": null,
  "noteStatus": "unproduced",
  "status": "published",
  "updatedAt": "2026-12-08",
  "contentVersion": "1.0.0"
}
```

---

## 6. 記事 Markdown の構造

### 6-1. 全体の形

```markdown
---
id: ENFP-LCRO
mode: self
contentVersion: 1.0.0
updatedAt: 2026-12-08
---

## 基本性格

本文……

## 恋愛傾向

本文……
```

1. 先頭に `---` で囲んだ **YAML（frontmatter）** を書きます。
2. 本文は **`## 見出し`（見出し2）で区切ったセクション**の集まりです。見出しの文言は下表と**完全一致**させてください（記号・スペースの追加不可）。
3. 見出しの順番は自由ですが、表示は下表の順に並び替えられます。
4. `# 見出し1` は使いません（ページタイトルは自動表示）。最初の `##` より前の文章は表示されません。

### 6-2. frontmatter（YAML）

| 項目 | 型 | 必須 | 説明 |
|---|---|---|---|
| `id` | string | **必須** | 組み合わせID（例 `ENFP-LCRO`）。ファイル名の slug と一致 |
| `mode` | `self` \| `partner` | **必須** | `self`＝自己分析、`partner`＝相手理解。保存フォルダと一致 |
| `contentVersion` | string | **必須** | `1.0.0` 形式 |
| `updatedAt` | string | **必須** | `YYYY-MM-DD` |
| `title` | string | 任意 | 予備項目（現在は未使用） |
| `author` | string | 任意 | 制作者メモ（表示しない） |

### 6-3. 自己分析モード（`mode: self`）の見出し

| 見出し（完全一致） | 必須 | 文字数の目安 | 内容 |
|---|---|---|---|
| `## 基本性格` | 必須 | 120〜800 | 性格の全体像 |
| `## 恋愛傾向` | 必須 | 120〜800 | 恋愛での全体的な傾向 |
| `## 恋愛あるある10選` | 必須 | 150〜1200 | **番号付きリスト（`1.`〜`10.`）でちょうど10件** |
| `## 恋愛における長所` | 必須 | 60〜600 | |
| `## 恋愛における短所` | 必須 | 60〜600 | 責める表現にしない |
| `## 恋愛で大切にする価値観` | 必須 | 60〜600 | |
| `## 好きな人に対して出やすい行動` | 必須 | 60〜700 | 箇条書き可 |
| `## 学生の場合` | 任意 | 50〜400 | 学校生活の中での恋。有料noteで扱う題材（脈ありのサイン・LINE・デートなど）は書かない |
| `## 社会人の場合` | 任意 | 50〜400 | 仕事との両立。同上 |
| `## 付き合ってからの変化` | 任意 | 50〜400 | 慣れてからの変化と工夫 |
| `## 恋愛で悩みやすいこと` | 必須 | 60〜600 | |
| `## 自分らしい恋愛のヒント` | 必須 | 60〜700 | 前向きなアドバイス |

### 6-4. 相手理解モード（`mode: partner`）の見出し

| 見出し（完全一致） | 必須 | 文字数の目安 | 内容 |
|---|---|---|---|
| `## 相手の基本性格` | 必須 | 120〜800 | 「好きな人が〇〇タイプなら」という視点 |
| `## 相手の恋愛傾向` | 必須 | 120〜800 | |
| `## 大切にしている価値観` | 必須 | 60〜600 | |
| `## 好きになりやすい相手の傾向` | 必須 | 60〜600 | |
| `## 恋愛における距離感` | 必須 | 60〜600 | |
| `## 愛情表現の傾向` | 必須 | 60〜600 | |
| `## 学生の場合` | 任意 | 50〜400 | 学校での過ごし方・人柄。有料noteで扱う題材（脈ありのサイン・LINE・デートなど）は書かない |
| `## 社会人の場合` | 任意 | 50〜400 | 職場での働き方・人柄。同上 |
| `## 元気がないときの様子` | 任意 | 50〜400 | 疲れたときの変化と寄り添い方 |
| `## すれ違いやすい場面` | 必須 | 60〜700 | 箇条書き可 |
| `## 相手を理解するためのヒント` | 必須 | 60〜700 | 相手の意思を尊重する一文を含める |

- 文字数は記号・空白を除いた概算です。範囲外は**警告**（取り込みは可能）、必須見出しの欠落・未定義見出し・重複見出しは**エラー**（取り込み不可）です。
- 見出しの一覧は `config/articleSections.ts` と同期しています。

### 6-5. 本文で使える書式

| 書式 | 書き方 | 表示 |
|---|---|---|
| 段落 | 空行で区切る | 通常の段落 |
| 改行 | そのまま改行 | 改行される |
| 箇条書き | `- 項目` | ♡ 付きリスト |
| 番号リスト | `1. 項目` | ピンクの番号付きカード |
| 強調 | `**文字**` | ピンクの太字 |
| 小見出し | `### 小見出し` | セクション内の小見出し |
| リンク | `[文字](/types/infp-fcpe/)` | サイト内リンク推奨。外部は https のみ |

- **HTMLタグ（`<div>` 等）は表示されず文字として出ます**。`<script>`・`<iframe>`・`javascript:` を含むとエラーです。
- 画像の埋め込み（`![]()`）は使えません（イラストは JSON の `imagePath` で指定）。

---

## 7. 制作状況（ステータス）の管理

無料記事と有料noteは**別々に**管理します。

### 7-1. 無料記事 `status`

| 値 | 表示名 | サイトでの扱い |
|---|---|---|
| `unproduced` | 未制作 | 「準備中」表示・noindex |
| `produced` | 制作済み | 本番では「準備中」。開発時（`npm run dev` または `NEXT_PUBLIC_SHOW_DRAFTS=true`）のみプレビュー表示 |
| `reviewed` | 確認済み | 同上（人による確認が完了した状態） |
| `published` | 公開済み | 表示・検索エンジン登録対象（サイト全体のインデックス許可後）・サイトマップ掲載 |

- `isSample: true` のデータは、ステータスに関係なく表示されますが、常に noindex・サイトマップ対象外で「サンプル」と明記されます。サンプルを `published` にするとエラーです。
- 記事ファイル（self / partner）が片方しか無い場合、無いほうのモードは「準備中」・noindex になります。

### 7-2. 有料note の公開ステータス（`content/notes/notes.json` の `status`）

| 値 | 表示名 | 購入ボタン |
|---|---|---|
| `unproduced` | 未制作 | 表示しない（「有料記事準備中」） |
| `produced` | 制作済み | 表示しない（「有料記事準備中」） |
| `url_registered` | URL登録済み | 表示しない（URLだけ先に登録できる） |
| `published` | 公開済み | **`urlVerified: true` かつ URL が正しい形式の場合のみ表示** |

### 7-3. 制作状況の確認

```bash
npm run content:status
```

`reports/content-status.md`（集計＋256件一覧）と `reports/content-status.csv`（スプレッドシート用）が生成されます。
完成＝「タイプデータあり・自己/相手の両記事あり・status が reviewed 以上」。

---

## 8. 画像の仕様

| 項目 | 推奨 |
|---|---|
| 形式 | **WebP**（PNG / JPG も可） |
| サイズ | **800×800px**（正方形）。最低 400×400px |
| 容量 | 150KB 以下を目安 |
| 構図 | キャラクターを中央に、上下左右に10%程度の余白。**円形に切り抜いて表示**されるため四隅に重要な要素を置かない |
| 背景 | 透過、または淡い単色 |
| ファイル名 | `public/images/types/{slug}.webp`（例 `enfp-lcro.webp`） |
| JSON | `"imagePath": "/images/types/enfp-lcro.webp"` と `imageAlt` を設定 |

- 画像が無い・パスが間違っている場合は、本サイト独自の代替キャラクター（MBTIグループ色＋ラブタイプのモチーフ）が自動表示されます（検証時は警告）。
- **公式キャラクター・ロゴ・既存作品に似せたイラストは使用不可**です。

---

## 9. 有料note の管理データ（購入ボタンの表示）

有料note記事への購入導線は、**管理データ `content/notes/notes.json` を更新して再ビルドするだけ**で反映されます（プログラムの修正は不要）。
全256件が固有ID（MBTIとラブタイプコードをアンダースコアでつないだもの。例 `ENFP_LCRO`）ごとに1行ずつ登録されています。

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | string | 固有ID（例 `ENFP_LCRO`）。`mbti`・`loveType` と一致すること |
| `mbti` | string | MBTI（例 `ENFP`） |
| `loveType` | string | ラブタイプのコード（例 `LCRO`） |
| `loveTypeName` | string | 任意。ラブタイプ名（確認用。コードと一致すること） |
| `title` | string \| null | note記事タイトル（80文字以内） |
| `url` | string \| null | note公開URL。形式：`https://note.com/{ユーザー名}/n/{記事ID}` |
| `price` | integer | 販売価格（円）。標準 `500` |
| `status` | string | 公開ステータス（§7-2） |
| `urlVerified` | boolean | URLを実際に開き、記事・タイトル・価格が正しいことを**確認済み**なら `true` |
| `verifiedAt` | string \| null | 任意。URLを確認した日（YYYY-MM-DD） |
| `memo` | string | 任意。管理用メモ（サイトには表示しない） |

**購入ボタンを表示する条件（すべて満たす場合のみ）**：`status` が `published`／`urlVerified` が `true`／`url` が正しい形式／`title` あり／その行に検証エラーなし。
それ以外は「有料記事準備中」と表示します。

### 9-1. 1件ずつ登録する（JSONを直接編集）

note で記事を公開し、URLを開いて内容と価格を確認したら、該当行を次のように変更します。

```json
{
  "id": "ENFP_LCRO",
  "mbti": "ENFP",
  "loveType": "LCRO",
  "loveTypeName": "ボス猫",
  "title": "ENFP×ボス猫の好きな人と距離を縮める実践ガイド",
  "url": "https://note.com/yourname/n/n1234567890ab",
  "price": 500,
  "status": "published",
  "urlVerified": true,
  "verifiedAt": "2026-12-09"
}
```

`npm run content:validate` でエラーが無いことを確認し、再ビルド（Cloudflare Pages なら push で自動）すると反映されます。

### 9-2. スプレッドシートでまとめて登録する（CSV）

```bash
npm run notes:export
```

`reports/notes.csv`（全256件）を書き出します。スプレッドシートで編集し、CSVで保存して取り込みます。

```bash
npm run notes:import -- reports/notes.csv
```

変更内容と「購入ボタンが表示される／非表示になる」行を表示します（この段階ではファイルは変更しません）。問題なければ `--write` を付けて反映します。

```bash
npm run notes:import -- reports/notes.csv --write
```

- CSV の見出しは `id,mbti,loveType,loveTypeName,title,url,price,status,urlVerified,verifiedAt,memo`。`id` 以外は省略でき、含まれる列・行だけを上書きします。
- `urlVerified` は `true`／`false`（`1`・`0`、`済`・`未` も可）。`false`→`true` にした行は `verifiedAt` に当日の日付が入ります。
- エラーが1件でもあれば、ファイルは変更しません。

### 9-3. 注意

- 公開前にURLだけ登録する場合は `"status": "url_registered"`（ボタンは出ません）。
- 公開済みでも URL をまだ確認していない行（`urlVerified: false`）はボタンを出しません（検証で警告）。
- `http://`・短縮URL・note以外のドメインはエラーで、その行は「有料記事準備中」になります（他の行には影響しません）。
- 購入導線は **相手理解ページ下部**、**自己分析ページの「好きな人のタイプを選ぶ」枠**、**相性結果ページ（相手のタイプのnote）**に表示されます。
- 購入ボタンのクリックは GA4 の `note_click` イベント（`note_id` = 固有ID、`type_id`、`source`、`price`）で、固有IDごとに計測します。GA4 の管理画面で `note_id` をイベントスコープのカスタムディメンションに登録してください。
- サイト内のクリック数は**購入数ではありません**。購入数は note の販売データで確認します。

---

## 10. 記事制作ルール（表現ガイドライン）

読者は10代〜20代の女性が中心です。以下を必ず守ってください。

### 必ず守ること

- 性格分析は**独自の考察・参考情報**として書く。「〜な傾向があります」「〜かもしれません」「〜しやすい」などの表現を使う。
- 記事の最後に「※性格分類にもとづく独自の考察です。」の一文を入れる（推奨）。
- 相手理解記事では、**相手の意思・気持ちを尊重する**一文を入れる。
- 長所・短所は、短所も「伸びしろ」として前向きに書く。
- **組み合わせごとに異なる内容**にする。MBTI と ラブタイプ両方の特徴が混ざり合った固有の分析にすること。タイプ名だけを差し替えた使い回し文章は不可。
- 共感できる具体的な場面（LINE・デート・学校/職場・友達との会話など）を入れる。

### 禁止事項

- 「必ず」「絶対」「〇〇なら確実に付き合える」などの**断定**。
- 相手の好意・交際できる確率・恋愛の成功率を**数値や断定で示す**こと。
- 不安をあおる表現（「このままだと一生恋人ができない」等）、有料noteの購入を急かす表現。
- 相性が悪い・別れたほうがいい等、**関係の解消を推奨**する表現。
- 科学的根拠のない心理分析を事実として書くこと。
- 公式サービスの説明文・診断結果文の**転載**、公式サービスと関係があるかのような表現。
- 個人情報（実名・学校名等）を書かせる・集める誘導。
- 性的な表現、未成年に不適切な表現、特定の性別・性的指向を前提にした決めつけ（「彼氏」「彼女」より「好きな人」「相手」を推奨）。

### 文体

- です・ます調。やわらかく親しみやすい語り口。
- 1文は60文字程度まで。1段落は2〜4文。
- 絵文字は本文では使わない（デザイン側で装飾します）。

---

## 11. 相性分析用データの定義

相性結果は、65,536通りの文章を用意するのではなく、次のデータを組み合わせて**その場で決定的に**組み立てます（乱数は使いません）。

| データ | ファイル | 使われ方 |
|---|---|---|
| 8つの分類軸の解説 | `content/compatibility/axes.json` | 一致した軸 →「2人の共通点」、異なる軸 →「違いを理解するための解説」「関係を深めるヒント」 |
| 恋愛場面別アドバイス | `content/compatibility/scenes.json` | 異なる軸に関係する場面を最大4件 →「すれ違いが起きやすいかもしれない場面」 |
| 詳細チェックのコメント | `content/compatibility/detailed.json` | 5項目それぞれの回答差に応じたコメント |
| タイプ別ヒント | 各タイプ JSON の `compatibilityHints` | 相性結果の「〇〇のタイプ分析より」に表示（公開・表示可能なタイプのみ） |

計算式は [`docs/COMPATIBILITY_LOGIC.md`](docs/COMPATIBILITY_LOGIC.md) と サイト内「分析方法について」に公開しています。

### 11-1. axes.json

```json
{
  "schemaVersion": "1.0.0", "contentVersion": "1.0.0", "updatedAt": "2026-12-08",
  "axes": {
    "mbti_energy": {
      "same": { "E": "2人とも外向のときの文", "I": "2人とも内向のときの文" },
      "sameCaution": "似ているからこその注意点",
      "different": { "understanding": "違うときの解説", "hint": "違うときのヒント" },
      "deep": {
        "same": { "E": "2人とも外向のときの深掘り文", "I": "2人とも内向のときの深掘り文" },
        "different": { "E": "あなたが外向・相手が内向のときの文", "I": "あなたが内向・相手が外向のときの文" }
      }
    }
  }
}
```

軸キーと `same` に必要な文字：

| 軸キー | 内容 | `same` のキー |
|---|---|---|
| `mbti_energy` | エネルギーの向き | `E` / `I` |
| `mbti_perception` | ものの見方 | `S` / `N` |
| `mbti_judgement` | 判断の仕方 | `T` / `F` |
| `mbti_lifestyle` | 生活のスタイル | `J` / `P` |
| `love_lead` | 恋のリード | `L` / `F` |
| `love_cuddle` | 甘え方 | `C` / `A` |
| `love_passion` | 恋の進め方 | `R` / `P` |
| `love_outlook` | 恋への向き合い方 | `O` / `E` |

### 11-2. scenes.json

```json
{
  "scenes": [
    { "id": "contact", "title": "LINEや連絡の頻度", "axes": ["mbti_energy", "love_cuddle"],
      "whenDifferent": "axes のどれかが2人で違うときに表示する説明", "hint": "その場面のヒント" }
  ],
  "sameAll": { "title": "似ている2人だからこそ", "text": "全軸一致のときの文", "hint": "ヒント" }
}
```

- `id` は英小文字・数字・ハイフン。`axes` は 11-1 の軸キー。
- 異なる軸を多く含む場面ほど優先表示されます（同数なら記載順）。

### 11-3. detailed.json

`items.{values|conversation|distance|affection|frequency}` に `close`（差0〜1）・`middle`（差2）・`far`（差3〜4）の3文、`unanswered`（未回答時の文）、`guessNote`（推測入力時の注意書き）を設定します。

> 相性データでも §10 のルールを守ってください。特に「相性が良い／悪い」と断定せず、違いを理解するための表現にします。

---

## 12. データの追加方法

### 方法A：ファイルを直接置く（少数のとき）

1. `content/types/{slug}.json` を作成（§5）。
2. 必要に応じて `content/articles/self/{slug}.md`・`content/articles/partner/{slug}.md` を作成（§6）。
3. イラストがあれば `public/images/types/{slug}.webp` に配置（§8）。
4. 検証：`npm run content:validate`
5. 確認：`npm run dev` → `http://localhost:3000/types/{slug}/`
6. 制作状況を更新：`npm run content:status`

### 方法B：一括取り込み（多数のとき）→ §13

---

## 13. 一括取り込み方法

改稿・差し替え用のファイルを任意のフォルダ（例 `inbox/`）にまとめて置き、次を実行します。

```bash
# まず確認だけ（書き込みなし）
npm run content:import -- inbox --dry-run

# 取り込み（既存ファイルがある場合は1件ずつ上書き確認）
npm run content:import -- inbox

# 既存ファイルをすべて上書き
npm run content:import -- inbox --yes

# 既存ファイルはスキップして新規だけ取り込む
npm run content:import -- inbox --skip-existing
```

### 取り込めるファイル形式

| 形式 | 内容 |
|---|---|
| `*.json`（1件） | §5 のオブジェクト1つ |
| `*.json`（配列） | `[ {...}, {...} ]` 複数タイプ分 |
| `*.json`（まとめ） | `{ "types": [ {...}, {...} ] }` |
| `*.md` | §6 の記事。frontmatter の `id`・`mode` から保存先を自動決定 |

### 取り込み時のチェック

- 重複ID（取り込みデータ内）／未登録タイプ／不正なタイプコード／名称とコードの不一致
- 必須項目の欠損・データ型・文字数・未定義項目
- 画像ファイルの存在（無ければ警告）
- note URL の形式
- 記事の見出し構成・箇条書き件数・禁止HTML
- 既存データの上書き前確認（`--yes` なしの場合）

エラーのあるファイルは取り込まれず、エラーの無いファイルだけが保存されます。取り込み後は自動で制作状況一覧が更新されます。

---

## 14. エラー発生時の確認方法

```bash
npm run content:validate
```

出力例：

```
  ERROR content/types/enfp-lcro.json 必須項目がありません: catchCopy
  WARN  content/articles/self/enfp-lcro.md 「恋愛あるある10選」の箇条書きは10件にしてください（現在 9件）
```

| メッセージ | 原因と対処 |
|---|---|
| `JSONの構文エラー` | カンマ忘れ・最後の要素の後ろのカンマ・全角の `"` 等。JSONチェッカーで確認 |
| `必須項目がありません: ○○` | §5-1 の必須項目を追加。`status` が `produced` 以上だと本文項目も必須 |
| `未定義の項目です: ○○` | 項目名のタイプミス。§5-1 の名前に合わせる |
| `/loveTypeCode は許可された値ではありません` | §4 のコードを使う |
| `loveTypeName が loveTypeCode と一致しません` | 名称の表記ゆれ。§4 の表記に合わせる |
| `id / slug が mbti/loveTypeCode と一致しません` | id・slug・ファイル名・コードをそろえる |
| `noteUrl の形式が正しくありません` | `https://note.com/ユーザー名/n/記事ID` の形式にする |
| `[ENFP_LCRO] url の形式が正しくありません`（notes.json） | 同上。エラーの行は「有料記事準備中」になる |
| `公開済みですが URL 未確認`（notes.json・警告） | URLを開いて確認後、`urlVerified` を `true` にする |
| `画像ファイルが見つかりません`（警告） | `public/images/types/` にファイルを置くか、`imagePath` を修正。置くまでは代替イラスト表示 |
| `未定義の見出しです` | §6-3／§6-4 の見出しと完全一致させる（全角・半角スペースに注意） |
| `必須の見出しがありません` | 見出しが欠けている |
| `先頭の YAML（frontmatter）を読み込めません` | `---` の位置・コロンの後のスペースを確認 |
| `id がファイル名と一致しません` | frontmatter の `id` とファイル名の slug をそろえる |
| `mode がディレクトリと一致しません` | `self` の記事を `partner` フォルダに置いていないか確認 |
| `対応するタイプデータがないため、記事は表示されません`（警告） | 先に `content/types/{slug}.json` を作成 |

ビルド時（`npm run build`）にもエラーのあるファイルは「準備中」扱いとなり、コンソールに `[content] ...` と表示されます。

---

## 15. サンプル（正常に取り込めるデータ）

| ファイル | 内容 |
|---|---|
| `content/types/enfp-lcro.json` | 完全な例（画像未配置→代替イラスト表示の確認） |
| `content/types/estp-lape.json` | 基本データのみ（記事本文「準備中」の確認用） |
| `content/articles/self/enfp-lcro.md` | 自己分析記事の完全な例 |
| `content/articles/partner/enfp-lcro.md` | 相手理解記事の完全な例 |
| `content/articles/self/infp-fcpe.md` | 自己分析記事の例 |
| `content/articles/partner/intj-fape.md` | 相手理解記事の例 |
| `examples/import/esfj-lare.json` | 一括取り込みで正常に取り込める例 |
| `examples/broken/*` | わざとエラーを含む例（エラーメッセージ確認用） |

上記サンプルはすべて `isSample: true`（開発確認用）です。本番データに差し替える際は `isSample` を削除（または `false`）し、`status` を設定してください。

---

## 16. 記事制作の依頼テンプレート（改稿・差し替え用）

```
あなたは「恋のタイプ分析室」のコンテンツ制作担当です。
添付の CONTENT_SCHEMA.md（仕様バージョン 1.0.0）に厳密に従い、次の組み合わせのデータを作成してください。

対象：ENFJ×ボス猫（id: ENFJ-LCRO / slug: enfj-lcro）
作成物：
1. content/types/enfj-lcro.json（§5。status は "produced"）
2. content/articles/self/enfj-lcro.md（§6-3 の9見出し。あるあるは10件の番号リスト）
3. content/articles/partner/enfj-lcro.md（§6-4 の8見出し）

条件：
- §10 の表現ガイドラインを守る（断定しない・不安をあおらない・相手の意思を尊重）
- ENFJ の特徴とボス猫（LCRO：リード・甘えたい・現実派・楽観派）の特徴が混ざった固有の内容にする
- 各ファイルを個別のコードブロックで出力する
```

---

## 17. バージョン管理と後方互換性

- 仕様バージョンは `MAJOR.MINOR.PATCH`。
  - **PATCH**：説明の修正のみ（データ変更不要）
  - **MINOR**：任意項目の追加など、既存データがそのまま使える変更
  - **MAJOR**：必須項目の追加・名称変更など、既存データの修正が必要な変更（移行手順を併記）
- 既存データが読めなくなる変更は極力行いません。項目を廃止する場合も、しばらくは読み込み可能にしてから削除します。
- 仕様を変えたら、この文書の冒頭・`config/status.ts` の `CONTENT_SCHEMA_VERSION`・`schemas/`（`npx tsx scripts/build-schemas.ts` で再生成）を同時に更新します。

### 変更履歴

| バージョン | 日付 | 内容 |
|---|---|---|
| 1.0.0 | 2026-12-08 | 初版 |
