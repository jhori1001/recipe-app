import sys;sys.path.insert(0,'.')
from tts import *
import os
SR=44100
def syn(text,speed=1.18):
    q=json.load(O.open(u.Request(f'{B}/audio_query?speaker=8&text='+p.quote(yomi(text)),method='POST')));k=q['kana']
    n=k.replace("ヒトニ'","ヒト'ニ").replace("ニタクナラ'","ニタクナ'ラ").replace("カエシヤス'イ/ハズ'","カエシヤス'イハズ")
    if re.match(r'\b[EI][NS][TF][JP]は',text):
        h,t=n.split('、',1);h=h.replace("'","").replace('ジエエ','ジェエ');h=re.sub('ジェエワ$',"ジェ'エワ",h);h=re.sub('ピイワ$',"ピ'イワ",h);n=h+'、'+t
    if n!=k:q['accent_phrases']=json.load(O.open(u.Request(f'{B}/accent_phrases?speaker=8&is_kana=true&text='+p.quote(n),method='POST')))
    q.update(speedScale=speed,intonationScale=1.25,prePhonemeLength=.03,postPhonemeLength=.08,outputSamplingRate=SR)
    w=wave.open(io.BytesIO(O.open(u.Request(f'{B}/synthesis?speaker=8',data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()))
    return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768,n
