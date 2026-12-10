# 恋愛コラム 運用ガイド

Google 検索・SNS からの入口として「恋愛コラム」を置き、本サイトの 256 タイプ分析・相性チェック、さらに有料 note へとつなげる。

```
Google / SNS → 恋愛コラム（/column/…）→ タイプ分析・相性チェック → 有料note
```

## 1. ページとURL

| URL | 内容 | 検索エンジン |
|---|---|---|
| `/column/` | 一覧（キーワード・カテゴリ・MBTI・ラブタイプで絞り込み、最新、人気、ページ送り） | 公開記事が1件以上あれば登録 |
| `/column/page/2/` … | 一覧の2ページ目以降（12件ずつ） | 登録 |
| `/column/category/{カテゴリ}/` | カテゴリ別一覧（記事があるカテゴリだけ生成） | 公開記事3件以上で登録（薄いページ対策） |
| `/column/category/{カテゴリ}/page/N/` | カテゴリの2ページ目以降 | noindex |
| `/column/{slug}/` | 記事 | 公開済みのみ登録 |
| `/column/?mbti=ESTP` など | ブラウザ内の絞り込み表示 | canonical は `/column/`（重複ページを作らない） |
| `/column/index.json` | 絞り込み用の索引（ビルド時に生成） | － |

サイト全体が noindex の間（`NEXT_PUBLIC_ALLOW_INDEXING` 未設定）は、上の「登録」もすべて noindex になる。

カテゴリの slug：`signs`（脈あり・脈なし）`line`（LINE・連絡）`crush`（片思い）`compatibility`（恋愛相性）`tendency`（恋愛傾向）`approach`（アプローチ方法）`jealousy`（嫉妬・束縛）`cooling`（冷める瞬間）`breakup`（復縁・別れ）`ranking`（恋愛ランキング）`psychology`（恋愛心理）`lovetype`（ラブタイプ分析）。一覧は `config/columns.ts`。

## 2. 記事ファイル

記事は `content/columns/{slug}.md` を置くだけで追加できる（プログラムの変更は不要）。先頭が `_` のファイル・フォルダは記事として扱わない。

```yaml
---
id: "C0006"                     # 固有ID（重複不可）
slug: "enfp-jealousy"           # URL。ファイル名と一致させる
title: "…"                      # 18〜45文字目安。メインキーワードを含める
shortTitle: "主題｜補足"         # 一覧カード・サムネイル用（省略可）
mainKeyword: "ENFP 嫉妬"
relatedKeywords: ["…"]
description: "…"                # meta description（70〜130文字目安）
category: "jealousy"
mbti: ["ENFP"]                  # 関連MBTI（タグ・絞り込み・タイプページからの導線に使う）
loveTypes: ["FCPO"]             # 関連ラブタイプのコード
format: "qa"                    # checklist / guide / examples / comparison / qa（検索意図に合わせた構成）
theme: "jealousy"               # 企画テーマ（同テーマ×同MBTIの重複防止）
points: ["この記事でわかること", "…"]
thumbnail: "/images/columns/enfp-jealousy.webp"
thumbnailAlt: "…"
sources:                        # 心理学的な説明をするときは必須
  - { title: "…", url: "https://…", publisher: "…" }
relatedIds: ["C0004"]           # 関連記事（空なら自動で選ぶ）
cta: { typeMbti: "ENFP" }       # 導線先。typeSlug: "enfp-fcpo" で個別タイプページへ
noteUrl: null                   # 関連noteのURL（notes.json で公開・確認済みのものだけ表示）
createdAt: "2026-12-09T09:00:00+09:00"
publishAt: null                 # 公開予定日時（承認時に自動設定）
publishedAt: null               # 公開日時（公開時に自動設定）
updatedAt: "2026-12-09T09:00:00+09:00"
status: "draft"                 # draft 下書き / review 確認待ち / scheduled 公開予約 / published 公開済み
quality: null                   # 品質チェック結果（自動で記録）
---
```

### 本文で使える装飾

- `##` 見出し（目次に自動で載る）、`###` 小見出し。`#` は使わない（H1 はタイトル）
- 表（Markdown の表。スマホでは横スクロール）
- 記事の中ほどに「タイプ分析へのCTA」、末尾に「相性チェックへのCTA」「出典」「シェア」「関連記事」が自動で入る

````
```line
time: 21:12
them: 相手のメッセージ
me: 自分のメッセージ
note: 補足
```

```talk
あなた: セリフ（1人目が左）
相手: セリフ（2人目が右）
```

```point
title: 見出し
- 箇条書き
```

```caution
- 注意したいこと
```

```check
title: チェックリスト
- 項目
```

```case
title: よくある相談例
よくある状況を、特定の人物にならない形で書く
```
````

`case` ブロックの下には「※実在の人物ではなく、よくある状況をもとにした例です」が自動で表示されます。体験談の代わりではないので、実在の人の投稿を言い換えて載せたり、「私の友人が」のように書いたりはしません。全記事に入れず、具体例があると理解しやすい記事にだけ使います（1記事に3個以上は警告）。

## 3. 状態と公開の流れ

```
① 企画 → ② 重複チェック → ③〜⑥ 下書き生成 → ⑦ 関連記事 → ⑧ 品質チェック → ⑨ 下書き保存
   → 〔人が内容を確認〕 → 確認待ち → 〔人が承認〕 → 公開予約 → ⑩ 予定日時を過ぎた最初のビルドで公開 → ⑪ サイトマップ（自動）→ ⑫ ログ
```

| 状態 | どこに表示されるか |
|---|---|
| 下書き（draft） | どこにも表示しない |
| 確認待ち（review） | プレビュー環境のみ（「プレビュー表示」の帯つき・noindex） |
| 公開予約（scheduled） | 予定日時まではプレビュー環境のみ。予定日時を過ぎた後のビルドで本番に公開済みとして表示 |
| 公開済み（published） | 本番。サイトマップに載る |

プレビュー環境 = Cloudflare Pages の本番以外のブランチ（例 `claude/love-column`）のデプロイ、または `NEXT_PUBLIC_SHOW_DRAFTS=true`。本番ブランチ（`claude/gracious-goodall-6aoe9o`）では公開済みだけが表示される。

**生成と公開は別の処理**。AI が作った記事は必ず「下書き」になり、人が確認して承認しない限り公開されない。

## 4. コマンド

| コマンド | 内容 |
|---|---|
| `npm run columns:status` | 状態ごとの件数と公開予定 |
| `npm run columns:check [-- slug] [-- --write]` | 形式・品質チェック（`--write` で結果を記事に記録） |
| `npm run columns:queue [-- --seed N] [-- --from YYYY-MM-DD]` | 確認待ちの記事の公開順をランダムに偏りなく並べ、`_plan/publish-queue.json` に保存（記事は変更しない）。入口記事が最初、同じカテゴリ・同じMBTIは続けない |
| `npm run columns:queue -- --approve` | 保存したキューどおりに公開予約へ切り替える（権利確認・承認のあとで実行。過去の日時が含まれる場合は `--from` で作り直す） |
| `npm run columns:thumbs [-- slug] [-- --force]` | サムネイル生成（オリジナル。WebP＋OGP用PNG） |
| `npm run columns:approve -- slug [--at 日時]` | 確認済み記事を公開予約にする（空き枠を自動割り当て） |
| `npm run columns:publish [-- --dry-run]` | （任意）予定日時を過ぎた公開予約の記事ファイルを「公開済み」に書き換えて記録 |
| `npm run columns:plan` | キーワード企画（5テーマ×16MBTI＝80件）の進み具合 |
| `npm run columns:generate [-- --count 3]` | 企画からAI用プロンプトを書き出す（下記） |
| `npm run columns:import -- file.md` | AIの出力を下書きとして取り込む |
| `npm run columns:link [-- --write]` | 関連記事IDの候補を設定 |
| `npm run columns:stats -- --ga ga.csv [--gsc gsc.csv]` | 実測データから人気記事・リライト候補 |

設定は `content/columns/_settings.json`：`publishPerDay`（1日の公開上限、既定3）、`generatePerDay`（1回に書き出すプロンプト数、既定3）、`publishTimes`、`minQualityScore`。

操作ログは `content/columns/_log/YYYY-MM.jsonl`（承認・公開・取り込み・生成。失敗も記録）。二重実行はロックファイルで防ぐ（30分で自動解除）。

## 5. 記事の作り方（AI・API不要）

基本は Claude Code のセッション内で Claude が直接記事を書く（外部API・追加料金なし）。「次の記事を3本書いて」と頼めば、企画リスト（`_plan/keywords.json`）から未着手のものを選んで執筆・サムネイル生成・品質チェックまで行い、確認待ちの状態で push する。

別のAI（ChatGPT など）で書く場合は、次の手順でプロンプトを書き出して取り込める。

1. `npm run columns:generate` … 未着手の企画から3件分のプロンプトを `content/columns/_prompts/{slug}.prompt.md` に書き出す（検索意図が重複する企画は自動で除外）
2. プロンプトを ChatGPT などに貼り、出力を `xxx.md` として保存
3. `npm run columns:import -- xxx.md` … 下書きとして取り込み、品質チェック結果を表示
4. `npm run columns:thumbs` … サムネイル生成
5. 内容・出典URLを人が確認し、`status: "review"` に変更してプレビューで確認
6. `npm run columns:approve -- slug` … 公開予約（1日3件までの空き枠に公開日時を割り当て）

## 6. 品質ルール（自動チェック）

`src/lib/columns/quality.ts`。エラーがある記事は承認・公開できない。

- 本文2000文字以上（2500文字未満・9000文字超は警告）、`##` 3つ以上
- LINE・会話例（` ```line ` / ` ```talk `）が必須。ポイントボックス・比較表が無いと警告
- 「個人差」等の明記が必須
- 断定（「絶対〜」「100%」「間違いなく〜」「必ず付き合える」）、成功率・的中率、統計の数値、独自調査・アンケート、一人称の体験談、読者の声 → エラー
- 心理学・研究・理論への言及があるのに出典がない → エラー
- 他記事とメインキーワードが同じ／同テーマ×同MBTI → エラー
- **MBTI・ラブタイプ名を伏せて比べた本文の類似度** 35%以上 → エラー（名前の入れ替え・言い換え記事の防止）、20%以上 → 警告
- **構成の似かより**（警告）… H2見出しの半分以上がほかの記事とほぼ同じ、または見出し・ブロック・表の並びが90%以上同じ。タイプ名だけ違う「同じ型の記事」に見えないよう、記事ごとに切り口（段階別・場面別・2分類・Q&A など）と見出しを変える

### 量産記事と見なされないための方針

- テーマ×16タイプを機械的に全部作らない。`_plan/keywords.json` の priority 1（検索されやすいと考えられる組み合わせ）から書く
- タイプ別記事だけでなく、16タイプまとめ・相性・ラブタイプ・テーマ記事を混ぜる
- 同じテーマの記事でも、構成（切り口）を変える。構成チェックの警告は公開前に解消する
- 1日の公開本数は上限（3本）を守り、公開後は Search Console の表示回数・クリックを見て企画の優先度を見直す

機械チェックで判定できないこと（出典URLが実在し内容を裏付けているか、画像・表現の権利、Google のスパムポリシーに沿っているか）は、承認前に人が確認する。

## 7. 分析

GA4 イベント（`src/lib/analytics.ts`）

| イベント | パラメータ | 用途 |
|---|---|---|
| `column_view` | column, category, mbti, status | 記事別PV |
| `column_cta_click` | column, target（type / compat / note）, position（middle / bottom）, href | タイプ分析・相性チェック・note への遷移率 |
| `column_filter` | category / mbti / love | 一覧での絞り込み |
| `note_click` | 既存 | note購入ボタン |

- 遷移率 = `column_cta_click`（target別）÷ `column_view`（GA4 の探索で、column をカスタムディメンションに登録）
- 検索流入・キーワードの表示回数／クリック数は Search Console（`NEXT_PUBLIC_GSC_VERIFICATION` で所有権確認）
- `npm run columns:stats` に GA4（ページ別の表示回数）と Search Console（ページ別）の CSV を渡すと、`content/columns/_stats/popular.json`（人気記事欄）と `reports/columns-stats.md`（リライト候補：表示100回以上でCTR2%未満、または平均順位8〜20位）を作る。数値はすべて実測値で、推定値は使わない。人気記事欄は実測データが3件以上そろうまで表示しない。

## 8. 予約公開のしくみ（定期実行なし）

GitHub Actions などの定期実行は使わない。サイトはビルドのたびに「公開予約で予定日時を過ぎた記事」を公開済みとして書き出す。

- ビルドが走るのは、GitHub に push したとき（記事の追加・修正など）と、Cloudflare Pages の管理画面で「デプロイを再試行」を押したとき
- そのため、予定日時ちょうどではなく「予定日時を過ぎた後の最初のビルド」で公開される。たとえば毎日1回記事を追加して push すれば、その時点で予定日時を過ぎた記事がまとめて公開される
- 承認時の品質チェックに合格した記録（quality.passed）がない記事は公開されない
- 費用はかからない（Cloudflare Pages の無料枠内）
