# SNS動画

Instagram（リール）とTikTok（2つのアカウント）に出す動画の置き場です。サイトの公開ページには出ません。

- `posts.json` … 投稿の一覧。投稿文・動画のURL・順番・投稿済みかどうか
- `ideas.md` … 動画の一覧と、これから作る案（人が読む用）
- `videos/` … できあがった動画（縦 1080×1920）
- `source/` … 動画を作るためのファイル

ブランチは `claude/gracious-goodall-6aoe9o` です（`main` には入っていません）。

## 投稿を任せるAI（Museなど）への手順

投稿は2026年12月27日から2027年3月26日まで、毎日12時と19時（日本時間）の2本です。360本の動画を、2つのTikTokに180本ずつ分けて出します（同じ動画は片方だけ）。Instagramには、そのうち180本を出します。YouTubeには出しません。日時は `schedule` に、SNSごとに入っています。

1. `posts.json` を読み、`status` が `ready` で、`schedule` の時刻になったもののうち、投稿先の `posted` が `null` のものを1本選ぶ
   - 予約投稿ができるなら、`schedule` の日時で予約する
   - 遅れたときに、たまった分をまとめて出さない。いちばん新しい時刻の1本だけ出し、残りは持ち主に伝える
   - `post_until` を過ぎたものは出さない
2. `video_url` の動画を、`caption` の文をそのまま使って投稿する
3. 投稿できたら、`posted.instagram`・`posted.tiktok`・`posted.tiktok2` のうち出したものに投稿日時（日本時間）を書いて保存する。予定のSNS全部に出たら `status` を `posted` にする
4. 失敗したら何も書きかえず、理由を持ち主に伝えて止まる。同じ動画を続けて投稿し直さない

## 動画の使い分け（決まり）

- TikTokの2つのアカウント（koy_type_lab・mbti5108）には、**同じ動画を絶対に出さない**。1本の動画はどちらか片方だけ
- 「1/4〜4/4」のシリーズは、同じアカウントにまとめる
- Instagram（koi_type_lab）には、どちらのTikTokで使った動画も再利用してよい
- 新しい動画を足すときも、先にどちらのTikTokに出すかを決めて `schedule` に入れる（`tiktok` か `tiktok2` の片方だけ）

## Bufferでの予約

- 予約したものは `posts.json` の `buffer` に番号が入る。`null` のSNSはまだ予約していない。番号があるものを、もう一度予約しない
- 無料プランは、SNSごとに予約10本まで
- `source/buffer.py` の `next` で次に予約するもの、`mark` で予約の記録、`sent` で投稿済みの印。毎日19時41分に、空いた分を自動で足す

守ること

- 1つのSNSにつき1日2本まで（12時と19時）
- `status` が `idea` のものは投稿しない（動画がまだない）
- `caption` の「VOICEVOX:春日部つむぎ」と「個人差があります」を消さない
- 有料の広告や、有料サービスの申し込みはしない

## status の意味

| 値 | 意味 |
|---|---|
| idea | 案だけ。動画はまだない |
| ready | 投稿してよい |
| posted | 投稿済み |

## 動画の作り直し

`source/` のHTMLを Playwright で1コマずつ撮り、ffmpeg でつないでいます（`render.js`）。音は `audio.py`、声は `voice.py`（9〜12番）と `voice2.py`（13番以降）です。30秒以外の動画は `DUR=20` のように長さを指定します。
次のものは入れていないので、作り直すときに用意します。

- 書体：`source/fonts/` に @fontsource の zen-maru-gothic・zen-old-mincho・dela-gothic-one・yusei-magic・mochiy-pop-one
- 声：VOICEVOX ENGINE 0.25.2（`127.0.0.1:50021` で起動、春日部つむぎ＝話者8）
