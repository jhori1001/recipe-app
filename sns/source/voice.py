import sys;sys.path.insert(0,'.')
from tts import *
SR=44100
def syn(text,speed=1.18):
    q=json.load(O.open(u.Request(f'{B}/audio_query?speaker=8&text='+p.quote(yomi(text)),method='POST')));k=q['kana']
    n=k.replace("ヒトニ'","ヒト'ニ").replace("ニタクナラ'","ニタクナ'ラ").replace("カエシヤス'イ/ハズ'","カエシヤス'イハズ")
    if re.match(r'\b[EI][NS][TF][JP]',text):
        h,t=n.split('、',1);h=h.replace("'","").replace('ジエエ','ジェエ');h=re.sub('ジェエワ$',"ジェ'エワ",h);h=re.sub('ピイワ$',"ピ'イワ",h);n=h+'、'+t
    if n!=k:q['accent_phrases']=json.load(O.open(u.Request(f'{B}/accent_phrases?speaker=8&is_kana=true&text='+p.quote(n),method='POST')))
    q.update(speedScale=speed,intonationScale=1.25,prePhonemeLength=.03,postPhonemeLength=.08,outputSamplingRate=SR)
    w=wave.open(io.BytesIO(O.open(u.Request(f'{B}/synthesis?speaker=8',data=json.dumps(q).encode(),headers={'Content-Type':'application/json'})).read()))
    return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768,n
S[1][1]=(S[1][1][0],'悩んで、送ったのはゼロ通')
for i,a in enumerate(S):
    c=[(.1,HOOK)]+[(2.6+5.6*j+d,t) for j,(x,y) in enumerate(a) for d,t in((.15,x),(3.6 if 'INFP' in x else 3.35,y))]+[(25.1,'あなたは、どうする？コメントで教えてね！'),(28.1,'続きは、次の動画で！' if i<3 else 'これで、全タイプ！')]
    o=np.zeros(int(30.2*SR));end=0
    for t,s in c:
        x,k=syn(s);e=t+len(x)/SR
        if t<end:print('!! OVERLAP',end-t,s)
        b=2.6+5.6*max(0,int((t-2.6)//5.6)+1) if t>=2.6 and t<25 else 2.6 if t<2.6 else 30
        if e>b+.02:print('!! OVER',round(e-b,2),s)
        x*=.8/np.abs(x).max();j=int(t*SR);o[j:j+len(x)]+=x;end=e
        if 1:print(i+1,round(t,2),round(e,2),s,k)
    np.save(f's{i+1}.voice.npy',o)
