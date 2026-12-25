import sys,os,json,re,hashlib,numpy as np
from vlib import *
SET2=os.environ.get('SET')=='2'
if SET2:from c3 import *;from c4 import *
else:from c1 import *;from c2 import *
PAL=[('#ff4f8b','#ff6fa1','#ff8fb3','#5a0f2c'),('#7a4be0','#8d62ea','#b794ff','#2a1160'),('#1593cf','#36aae0','#7fd0f5','#0b3350'),('#f2761b','#ff9138','#ffb866','#5a2500'),('#12977f','#2cae96','#6fd6c2','#063c33'),('#d6336c','#e2547f','#ff9dbd','#4d0b24'),('#3b3f98','#4e53b3','#8f95f0','#15173f'),('#e0a100','#efb626','#ffd75e','#4a3300'),('#a1307f','#b64994','#f08fd0','#3d0b2e'),('#2f6fdb','#4a86ec','#8db8ff','#0c2657'),('#c8442f','#dc5f49','#ff9a80','#4a120a'),('#46892f','#5fa147','#a5dc8a','#173309')]
PATS=['rays','dots','bars','grid'];MUS=['v1','a36','a38','a39','a37','n13','n24','n48','b34','v4','v5','s2']
KO='五四三二一'
def clean(s):return re.sub(r'<br>','',s)
def spk(s):
    s=clean(s);s=re.sub(r'[（）「」]','、',s).strip('、');s=re.sub(r'、+','、',s).replace('…','、').replace('？？','？');s=re.sub('[！!]+','！',s);s=s.replace('、。','。')
    for a,b in RD:s=s.replace(a,b)
    s=re.sub('(?<![恋大別本何友主美達名職個他老一二三四五0-9])人(?![気数生形間物類格前])','ひと',s)
    return s
RD=[('素の','すの'),('じっくり型','じっくりがた'),('空なの','からなの'),('行こ','いこ'),('1行','いちぎょう'),('飯、','めし、'),('仕こむ','しこむ'),('返しかた','かえしかた'),('いちばん話','いちばん、はなし'),('何色','なにいろ'),('た色','たいろ'),('角を','かどを'),('る型','るがた'),('込み型','こみがた'),('会お会お会お','会お、会お、会お'),('TOP5','トップファイブ'),('MBTI','エムビーティーアイ'),('OK','オーケー'),('そっち','そっち')]
os.makedirs('k/v',exist_ok=True);LOG=open('k/kana.log','a')
def tts(s,sp=1.24):
    s=spk(s);f=f'k/v/{hashlib.md5(f"{s}{sp}".encode()).hexdigest()}.npy'
    if not os.path.exists(f):
        x,k=syn(s,sp);x=x*.8/np.abs(x).max();np.save(f,x.astype('f4'));LOG.write(f'{s}\t{k}\n');LOG.flush()
    return np.load(f)
class B:
    def __init__(s):s.t=0;s.seg=[];s.v=[]
    def say(s,at,txt,sp=1.24):
        x=tts(txt,sp);s.v.append((s.t+at,x));return at+len(x)/SR
    def add(s,d,**g):
        d=round(d*10+.49)/10;s.seg.append(dict(t=round(s.t,2),d=d,**g));s.t=round(s.t+d,2)
LIST=[]
def L(kind,data,i,gi=0,idea=0):LIST.append((kind,data,i,gi,idea))
for i,q in enumerate(QZ):L('quiz',q,i,0,q[4] if len(q)>4 else 0)
for i,q in enumerate(PT):L('test',q,i,0,q[3] if len(q)>3 else 0)
for i,q in enumerate(RL):L('roul',q,i)
for i,q in enumerate(RA):L('ranka',q,i,0,q[5])
for i,q in enumerate(RM):L('rankm',q,i)
for i,q in enumerate(RE):
    for g in range(4):L('react',q,i,g,q[4]+g if len(q)>4 and q[4] else 0)
for i,q in enumerate(RB):
    for g in range(4):L('reacta',q,i,g)
# 似た型が続かないように、種類ごとに順番に並べる
from collections import defaultdict,deque
D=defaultdict(deque);[D[x[0]].append(x) for x in LIST];ORD=[('素の','すの'),];tot={k:len(v) for k,v in D.items()}
while any(D.values()):
    last=ORD[-1][0] if ORD else ''
    k=max((k for k in D if D[k] and (k!=last or sum(map(bool,D.values()))==1)),key=lambda k:len(D[k])/tot[k]);ORD.append(D[k].popleft())
nid=141 if SET2 else 51;ITEMS=[]
for n,x in enumerate(ORD):
    i=x[4]
    if not i:i=nid;nid+=1
    ITEMS.append((i,n)+x[:4])
def build(it):
    id_,n,kind,q,i,gi=it;b=B();c=PAL[(n*5)%12];V=dict(c=c[:3],ink=c[3],pat=PATS[(n*3+n//4)%4]);N='独自の考察で、個人差があります'
    ak=[A[(n*7+j*5)%16] for j in range(5)];mk=[sum(G,())[(n*3+j*5)%16] for j in range(5)]
    if kind=='quiz':
        d=b.say(.05,f'{q[0]}。脈ありは、どれ？');b.add(max(2,d+.3),type='hook',pre='3問クイズ',h=q[0],big='脈あり？',art=ak[:3])
        for j,(m,v,w) in enumerate(q[2]):
            r=round(b.say(.35,m)+1.65,2);d=b.say(r+.05,{'o':'脈ありかも！','m':'まだ、わからない。','x':'脈なし、かも。'}[v]+w);b.add(d+.45,type='quiz',m=m,v=v,w=w,r=r,a=ak[j],**({'from':'こんなとき'} if m[0]=='（' else {}))
        ask=q[3];art=ak[:3];cap=f"{clean(q[0])}、これ脈あり？🤔\n何問わかった？コメントで教えてね";tag='#恋愛 #脈あり #脈ありサイン #恋愛あるある #好きな人';ttl=f"これ脈あり？ {clean(q[0])}"
    elif kind=='test':
        d=b.say(.05,f'直感テスト！{q[0]}が、わかる。');b.add(max(2,d+.3),type='hook',pre='直感テスト',h=q[0],big='がわかる',art=mk[:3])
        d=b.say(.05,q[1]);b.say(d+.35,'直感で、選んでね。');b.add(max(4.6,d+2.7),type='pick',q=re.sub('([？。、])(?=.)',r'\1<br>',q[1]) if len(q[1])>11 else q[1],o=[o[:2] for o in q[2]])
        for j,o in enumerate(q[2]):
            d=b.say(.1,f"{'エー ビー シー ディー'.split()[j]}を選んだ人は、{o[2]}。{o[3]}。");b.add(d+.45,type='res',j=j,e=o[0],ti=o[2],x=o[3],a=('fcpe','lcro','fcre','lare')[j] if '動物に' in q[1] else ak[j])
        ask='どれを<br>選んだ？';art=ak[:4];N='お楽しみ用です。結果には個人差があります';cap=f"直感で選んでね👀 {clean(q[0])}がわかる心理テスト\nどれを選んだ？コメントで教えてね";tag='#心理テスト #恋愛心理テスト #恋愛 #診断 #直感テスト';ttl=f"心理テスト {clean(q[0])}"
    elif kind=='roul':
        d=b.say(.05,f'画面を止めて！{q[1]}、{q[0]}。');b.add(max(2.2,d+.3),type='hook',pre=q[1],h=q[0],big='止めて！',art=(ak if q[4]=='a' else mk)[:3])
        b.say(.5,'今だ、と思ったら、止めてね。');b.say(4.8,'まだ止めてない人、今！');b.add(9.6,type='roul',o=q[2],a=list(dict.fromkeys(ak+[A[(n+j)%16] for j in range(16)]))[:12] if q[4]=='a' else list(sum(G,()))[:12])
        ask=q[3];art=(ak if q[4]=='a' else mk)[:3];N='お楽しみ用です';cap=f"画面を止めてね✋ {q[1]}、{clean(q[0])}\n何が出たかコメントで教えて！";tag='#恋愛 #恋愛運 #診断 #画面を止めて #恋愛あるある';ttl=f"画面を止めて {clean(q[0])}"
    elif kind[:4]=='rank':
        V['scene']=q[2];ks=[k for k,_ in q[3]];d=b.say(.05,f'{q[0]}、トップファイブ！');b.add(max(2.1,d+.35),type='hook',pre='ラブタイプ別' if kind=='ranka' else 'MBTI別',h=q[0],big='TOP5',sub=q[1],art=[k for k in (A if kind=='ranka' else sum(G,())) if k not in ks][n%7:n%7+3])
        for j,(k,x) in enumerate(q[3]):
            r=round(max(1.0,b.say(.08,KO[j]+'位は？')+.3),2);d=b.say(r+.08,f"{k if kind=='rankm' else ANN[k]}。{x}。");b.add(d+.5,type='rank',i=j,a=k,x=x,r=r)
        ask=q[4];art=ks;N='順位は独自の考察で、個人差があります';h=clean(q[0]);cap=f"{h}{'タイプ' if kind=='ranka' else 'MBTI'} TOP5👑\n{clean(ask)}コメントで教えてね";tag='#恋愛 #恋愛あるある '+('#ラブタイプ #恋愛診断 #好きな人' if kind=='ranka' else '#MBTI #mbtiあるある #MBTI恋愛');ttl=f"{h} TOP5（{'ラブタイプ' if kind=='ranka' else 'MBTI'}）"
    else:
        ks=(G if kind=='react' else H)[gi];V['sit']=q[0];act=q[2];d=b.say(.05,f'{q[1]}');b.add(max(1.9,d+.35),type='hook',pre='MBTI別' if kind=='react' else 'ラブタイプ別',h=q[1],sub='・'.join(ks) if kind=='react' else 'あの人は、こうなる',art=list(ks))
        for j,k in enumerate(ks):
            m,h=q[3][k];e=b.say(.1,f'{k}。' if kind=='react' else ANN[k]+'。');e=b.say(e+.05,m);r=round(e-len(tts(m))/SR,2);d=b.say(e+.3,h);b.add(d+.5,type='react',a=k,m=m,h=h,r=r,r2=round(e+.25,2),k=j+gi,act=act,c=PAL[(n+j*3)%12][0])
        ask='あなたは<br>どのタイプ？' if gi%2==0 else 'いちばん好きなのは<br>だれ？';art=list(ks);nm=[k if kind=='react' else ANN[k] for k in ks];cap=f"{q[0]}とき、どうなる？👀\n{'・'.join(nm)}\n{clean(ask)}コメントで教えてね";cap=cap.replace('やくととき','やいたとき').replace('日とき','日').replace('朝とき','朝').replace('夜とき','夜').replace('」とき','」が来たとき');tag='#恋愛 #恋愛あるある '+('#MBTI #mbtiあるある '+' '.join('#'+k for k in ks) if kind=='react' else '#ラブタイプ #恋愛診断 #好きな人');ttl=f"{clean(q[1])} {gi+1}/4（{'・'.join(nm)}）"
    d=b.say(.1,f'{ask}コメントで、教えて！');b.add(max(3.2,d+.7),type='end',q=ask,art=art,n=N);V['seg']=b.seg;D=round(b.t,1)
    o=np.zeros(int((D+.2)*SR))
    for t,x in b.v:
        j=int(t*SR);x=x[:len(o)-j];o[j:j+len(x)]+=x
    v=f'k{id_:03d}';np.save(f'{v}.voice.npy',o)
    open(f'{v}.html','w').write('<!doctype html><meta charset=utf8><link rel=stylesheet href=base.css><link rel=stylesheet href=n.css><link rel=stylesheet href=kit.css><body><script src=lib.js></script><script>const V='+json.dumps(V,ensure_ascii=False)+'</script><script src=kit.js></script>')
    json.dump(dict(id=id_,n=n,kind=kind,title=ttl,hook=clean(q[1] if kind[:5]=='react' else q[0]),seconds=D,caption=cap+'\n\nタイプ別の恋愛は「恋のタイプ分析室」で無料で読めます\n※'+N+'\nVOICEVOX:春日部つむぎ\n\n'+tag,mus=MUS[n%12]),open(f'k/{v}.json','w'),ensure_ascii=False);return v,D
s=open('kit.js').read();ANN=dict(re.findall(r"(\w{4}):\['([^']+)',\d+\]",s))
if __name__=='__main__':
    w=[int(a) for a in sys.argv[1:]]
    for it in ITEMS:
        if not w or it[0] in w:print(*build(it),it[2],flush=True)
