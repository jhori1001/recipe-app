import json,urllib.request as u,urllib.parse as p,wave,io,sys,re,os
import numpy as np
O=u.build_opener(u.ProxyHandler({}));B='http://127.0.0.1:50021'
L=dict(E='イー',I='アイ',N='エヌ',S='エス',T='ティー',F='エフ',J='ジェー',P='ピー')
yomi=lambda s:re.sub(r'\b[EI][NS][TF][JP]\b',lambda m:''.join(L[c] for c in m[0]),s,flags=re.A)
def say(text,speed=1.18):
    q=json.load(O.open(u.Request(f'{B}/audio_query?speaker=8&text='+p.quote(yomi(text)),method='POST')))
    q.update(speedScale=speed,intonationScale=1.25,pitchScale=0.0,prePhonemeLength=.03,postPhonemeLength=.08,outputSamplingRate=48000,volumeScale=1.0)
    w=wave.open(io.BytesIO(O.open(u.Request(f'{B}/synthesis?speaker=8',data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()))
    x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    return x,q['kana'],w.getframerate()
END='あなたは、どうする？タイプを、コメントで教えてね！'
S=[[('INTJは、返しやすく直す。','二択なら、返しやすいはず'),('INTPは、途中で忘れる。','あれ？返事もらってたっけ'),('ENTJは、どんどん決める。','迷ってるなら、決めるのを手伝う'),('ENTPは、ネタにする。','笑ってるけど、少し傷ついてる')],
[('INFJは、相手の心配をする。','ぜんぜん大丈夫じゃない'),('INFPは、書いて、消す。','三時間なやんで、送ったのはゼロ通'),('ENFJは、逃げ道を作る。','ほんとは、ふたりがいい'),('ENFPは、別の話で戻る。','ごはんの返事が聞きたいだけ')],
[('ISTJは、決めた日まで待つ。','三日は待つ、と決めていた'),('ISFJは、トークを読み返す。','わたし、何かしちゃったかな'),('ESTJは、はっきり聞く。','ダメなら、そう言ってほしい'),('ESFJは、友だちに緊急連絡。','本人以外には、ぜんぶ話した')],
[('ISTPは、そのまま放置。','気にしてない。たぶん'),('ISFPは、写真で気持ちを出す。','見てほしいのは、ひとりだけ'),('ESTPは、すぐ電話する。','待つより、動いたほうが早い'),('ESFPは、スタンプ連打。','さみしい、をかわいく言う')]]
HOOK='好きな人に、既読スルーされたら？'
