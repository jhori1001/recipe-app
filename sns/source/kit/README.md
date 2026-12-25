# 100本をまとめて作る道具

- `c1.py`・`c2.py` … 台本（クイズ、心理テスト、画面を止めて、TOP5、タイプ別の反応）
- `c3.py`・`c4.py` … 3か月分の追加236本の台本。作るときは `SET=2 python3 gen.py [番号…]`
- `gen.py` … 台本から声・時間・画面（html）・投稿文を作る。VOICEVOX を起動してから `python3 gen.py [番号…]`
- `one.sh` … 1本を書き出す（`sh one.sh k051`）
- `kit.js`・`kit.css` … 画面の動きと見た目。`../lib.js` と `../an/` も同じ場所に置いて使う
- `smp.js`・`smp.py` … 確認用の一覧画像を作る
