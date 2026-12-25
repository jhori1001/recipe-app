# SNS動画

Instagram（リール）とTikTokに出す動画の置き場です。サイトの公開ページには出ません。

- `posts.json` … 投稿の一覧。投稿文・動画のURL・順番・投稿済みかどうか
- `ideas.md` … 動画の一覧と、これから作る案（人が読む用）
- `videos/` … できあがった動画（縦 1080×1920）
- `source/` … 動画を作るためのファイル

ブランチは `claude/gracious-goodall-6aoe9o` です（`main` には入っていません）。

## 投稿を任せるAI（Museなど）への手順

1. `posts.json` を読み、`status` が `ready` で、投稿先の `posted` が `null` のものから、`order` が一番小さい1本を選ぶ
   - `post_from`・`post_until` があるものは、その期間（日本時間）だけ投稿できる。期間中なら `order` に関係なく先に選ぶ。期間外なら飛ばす
2. `video_url` の動画を、`caption` の文をそのまま使って投稿する
3. 投稿できたら、`posted.instagram` か `posted.tiktok` に投稿日時（日本時間）を書いて保存する。両方に出たら `status` を `posted` にする
4. 失敗したら何も書きかえず、理由を持ち主に伝えて止まる。同じ動画を続けて投稿し直さない

守ること

- 1つのSNSにつき1日1本まで。目安は20〜22時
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
