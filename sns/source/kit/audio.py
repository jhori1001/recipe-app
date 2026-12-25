import numpy as np,json,sys,wave
from numpy import pi
import os
SR=44100;D=float(os.environ.get('DUR','30'))+.2;N=int(SR*D);rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def env(n,a,d):
    t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def tone(m,L,kind,d=.3,a=.004):
    n=int(L*SR);t=np.arange(n)/SR;w=2*pi*f(m)*t
    if kind=='pluck':x=np.sin(w)+.45*np.sin(2*w)*np.exp(-t*9)+.25*np.sin(3*w)*np.exp(-t*16)+.12*np.sin(5*w)*np.exp(-t*30)
    elif kind=='ep':x=np.sin(w+1.4*np.exp(-t*5)*np.sin(w))+.25*np.sin(4*w)*np.exp(-t*20)
    elif kind=='bell':x=np.sin(w)+.5*np.sin(2.76*w)*np.exp(-t*8)+.25*np.sin(5.4*w)*np.exp(-t*15)
    elif kind=='bass':x=np.tanh(1.6*(np.sin(w)+.3*np.sin(2*w)))
    elif kind=='saw':x=sum(np.sin(k*w*(1+dd))/k*np.exp(-k*t*2.0) for k in range(1,9) for dd in(-.003,.003))*.5
    elif kind=='pad':x=sum(np.sin(w*k*(1+dd))/k**1.7 for k in(1,2,3,4) for dd in(-.004,0,.004))/3
    e=np.minimum(1,t/a)*np.exp(-t/d) if kind!='pad' else np.minimum(1,t/.25)
    return x*e*np.minimum(1,(L-t)/.02).clip(0)
def noise(L,d,hp=True):
    n=int(L*SR);x=rng.standard_normal(n)
    if hp:x=np.diff(x,prepend=0)
    return x*env(n,.001,d)
def kick():
    t=np.arange(int(.3*SR))/SR;return np.sin(2*pi*(48*t+ (1-np.exp(-t*32))*4.2))*np.exp(-t/.11)
def snare():n=int(.2*SR);t=np.arange(n)/SR;return .5*noise(.2,.05)+.5*np.sin(2*pi*190*t)*np.exp(-t/.05)
def clap():
    x=np.zeros(int(.25*SR))
    for o in(0,.011,.023):
        s=noise(.2,.05 if o>.02 else .008);i=int(o*SR);x[i:i+len(s)]+=s[:len(x)-i]
    return x*.6
def sweep(f0,f1,L,d):
    n=int(L*SR);fr=np.geomspace(f0,f1,n);return np.sin(2*pi*np.cumsum(fr)/SR)*env(n,.003,d)
def filt_noise(L):
    n=int(L*SR);x=np.convolve(rng.standard_normal(n),np.ones(18)/18,'same');t=np.linspace(0,1,n);return x*np.sin(pi*t)**2
def seqs(ms,step,k,d):
    x=np.zeros(int((step*len(ms)+d*4)*SR))
    for i,m in enumerate(ms):
        s=tone(m,d*4,k,d);j=int(i*step*SR);x[j:j+len(s)]+=s[:len(x)-j]
    return x
SFX={'pop':lambda:.55*sweep(420,980,.12,.04),'hit':lambda:.8*kick()+np.pad(.35*clap(),(0,int(.05*SR)))[:int(.3*SR)],'whoosh':lambda:1.5*filt_noise(.42),'page':lambda:1.1*filt_noise(.25),
'ding':lambda:.4*seqs([84,91],.07,'bell',.3),'right':lambda:.45*seqs([79,84,88,91],.06,'bell',.3),'tick':lambda:.5*tone(88,.08,'pluck',.02),'send':lambda:.45*sweep(600,1200,.1,.05),'recv':lambda:.4*seqs([81,86],.06,'pluck',.08),
'soft':lambda:.25*tone(72,.3,'ep',.12),'key':lambda:.22*tone(76,.05,'pluck',.012)+.1*noise(.05,.008)[:int(.05*SR)],'tap':lambda:.6*sweep(1400,500,.06,.02),'boing':lambda:.3*sweep(240,620,.2,.09),'buzz':lambda:.35*np.sign(np.sin(2*pi*150*np.arange(int(.45*SR))/SR))*(np.sin(2*pi*9*np.arange(int(.45*SR))/SR)>-.3)*.5}
CH={'v1':(128,[[60,64,67,71],[57,60,64,67],[65,69,72,76],[67,71,74,77]]),'v2':(78,[[57,60,64,67,71],[53,57,60,64,67],[60,64,67,71,74],[55,59,62,65,69]]),'v3':(140,[[57,60,64],[53,57,60],[60,64,67],[55,59,62]]),'v4':(112,[[60,64,67],[57,60,64],[62,65,69],[67,71,74]]),'v5':(118,[[65,69,72,76],[67,71,74],[64,67,71,74],[69,72,76]])}
CH['v6']=(84,[[65,69,72,76,79],[64,67,71,74,76],[62,65,69,72,76],[58,62,65,69,72]]);CH['v7']=(132,[[62,65,69,72],[58,62,65,69],[65,69,72,77],[60,64,67,72]]);CH['v8']=(64,[[57,60,64,71],[53,57,60,67],[60,64,67,71],[55,59,62,69]])
CH['s1']=(124,[[57,60,64,67],[62,65,69,72],[55,59,62,65],[60,64,67,71]]);CH['s2']=(108,[[60,64,67],[65,69,72],[57,60,64],[67,71,74]]);CH['s3']=(116,[[62,66,69,73],[59,62,66,69],[67,71,74,78],[69,73,76,79]]);CH['s4']=(136,[[60,64,67,70],[65,69,72,75],[67,71,74,77],[60,64,67,70]])
CH['n13']=(120,[[62,67,69],[57,62,64],[60,64,69],[62,67,71]]);CH['n24']=(100,[[60,64,67],[65,69,72],[62,65,69],[67,71,74]]);CH['n30']=(140,[[57,60,64],[57,60,64],[53,57,60],[52,56,59]]);CH['n40']=(72,[[65,69,72,76,79],[64,67,71,74,76],[62,65,69,72,76],[60,64,67,71,74]]);CH['n48']=(144,[[60,64,67,71],[57,60,64,67],[62,65,69,72],[67,71,74,77]])
ST={'n13':'v4','n24':'v4','n30':'v3','n40':'v2','n48':'v1','v6':'v2','v7':'v1','s1':'v1','s2':'v4','s3':'v1','s4':'v1'}
CH['b34']=(136,[[65,69,72,76],[64,67,71,74],[62,65,69,72],[67,71,74,77]]);ST['b34']='v1'
CH['b33']=(112,[[57,60,64,67],[53,57,60,64],[62,65,69,72],[52,56,59,62]]);ST['b33']='v5'
CH['b35']=(82,[[57,60,64,67,71],[53,57,60,64,67],[60,64,67,71,74],[55,59,62,65,69]]);ST['b35']='v2'
CH['a36']=(124,[[62,65,69,72],[67,71,74,77],[60,64,67,71],[57,60,64,67]]);ST['a36']='v5'
CH['a38']=(116,[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]);ST['a38']='v4'
CH['a39']=(140,[[65,69,72,76],[67,71,74,77],[64,67,71,74],[69,72,76,79]]);ST['a39']='v1'
CH['a37']=(132,[[60,64,67,71],[57,60,64,67],[65,69,72,76],[67,71,74,77]]);ST['a37']='v1'
def music(v):
    v=os.environ.get('MUS',v)
    bpm,ch=CH[v];v0=v;v=ST.get(v,v);b=60/bpm;x=np.zeros((2,N+SR*3))
    def put(s,t,g=1,p=0):
        i=int(t*SR)
        if i>=N or i<0:return
        s=s[:x.shape[1]-i];x[0,i:i+len(s)]+=s*g*(1-max(0,p));x[1,i:i+len(s)]+=s*g*(1+min(0,p))
    bars=int(D/(4*b))+1
    for B in range(bars):
        T=B*4*b;c=ch[B%4];r=c[0]-24
        if v=='v1':
            for q in range(4):put(kick(),T+q*b,.55);put(noise(.06,.018),T+(q+.5)*b,.13,.2)
            put(clap(),T+b,.4);put(clap(),T+3*b,.4)
            for k,s in enumerate((0,1.5,2,3,3.5)):put(tone(r+(12 if k==2 else 0),.35,'bass',.2),T+s*b,.32)
            for s in(.5,1.5,2.5,3.5):[put(tone(n,.25,'saw',.1),T+s*b,.085,(i-1.5)*.3) for i,n in enumerate(c)]
            for k,n in enumerate([c[2],c[1],c[2],c[3],c[2],c[3]]):put(tone(n+12,.3,'pluck',.12),T+[0,.75,1.5,2,2.75,3.5][k]*b,.13,.3)
        if v=='v2':
            [put(tone(n,3.8*b,'ep',1.4),T+i*.02,.09,(i-2)*.2) for i,n in enumerate(c)]
            put(kick(),T,.45);put(kick(),T+2.5*b,.35);put(snare(),T+b,.2);put(snare(),T+3*b,.2)
            for q in range(8):put(noise(.05,.014),T+(q*.5+(.08 if q%2 else 0))*b,.06,.3)
            put(tone(r+12,2*b,'bass',.7),T,.2);put(tone(r+12,b,'bass',.4),T+2.5*b,.16)
            for k,n in enumerate([c[4],c[2],c[3]]):put(tone(n+12,1.5,'bell',.5),T+[1.5,2.5,3.25][k]*b,.035,-.4 if k%2 else .4)
        if v=='v3':
            for q in range(4):put(kick(),T+q*b,.6)
            put(snare(),T+b,.28);put(snare(),T+3*b,.28)
            for q in range(16):put(noise(.03,.01),T+q*b/4,.1 if q%4==2 else .05,.3)
            for q in range(8):put(tone(r+12*(q%2),.2,'bass',.12),T+q*b/2,.3)
            for q in range(16):put(tone((c*3)[[0,1,2,1][q%4]]+12*(q%8>3)+12,.16,'saw',.06),T+q*b/4,.075,np.sin(q))
        if v=='v4':
            for q in range(4):
                put(tone(r+(7 if q%2 else 0)+12,.4,'pluck',.16),T+q*b,.26)
                [put(tone(n+12,.25,'pluck',.07),T+(q+.5)*b+i*.008,.085,(i-1)*.4) for i,n in enumerate(c)]
            mel=[[76,79,84,79,76],[72,76,81,76,72],[77,81,84,81,77],[79,83,86,83,79]][B%4]
            for k,n in enumerate(mel):put(tone(n,.6,'bell',.18),T+[0,.5,1,2,3][k]*b,.10,.2)
            for q in(1,3):put(clap(),T+q*b,.14)
            for q in range(8):put(noise(.04,.012),T+q*b/2,.05)
        if v=='v5':
            [put(tone(n,4*b,'pad'),T,.05,(i-1.5)*.4) for i,n in enumerate(c)]
            if B>=1:
                for q in range(4):put(kick(),T+q*b,.45);put(noise(.05,.02),T+(q+.5)*b,.09)
                put(clap(),T+b,.25);put(clap(),T+3*b,.25)
            for s in(.5,1.5,2.5,3.5):put(tone(r+12,.3,'bass',.2),T+s*b,.25)
            for q in range(8):put(tone((c+c)[q%len(c)]+12,.5,'pluck',.16),T+q*b/2,.11,np.sin(q*1.3)*.5)
        if v=='v8':
            [put(tone(n-12,4*b,'pad'),T,.03,(i-1.5)*.5) for i,n in enumerate(c)]
            put(tone(r+12,4*b,'pluck',1.6),T,.22)
            for q,k in enumerate([0,2,1,3,2,1,3,2]):put(tone(c[k]+(12 if q in(3,6) else 0),2.2,'pluck',.7),T+q*b/2+rng.uniform(0,.015),.15+.03*(q==0),(k-1.5)*.35)
            if T>19:
                for q,n in enumerate([c[2]+12,c[3]+12]):put(tone(n,2.5,'bell',.8),T+(q*2+1)*b,.05)
    d=int(.75*b*SR)
    if v!='v3':
        for k in(1,2):x[0,d*k:]+=x[1,:-d*k]*.14/k;x[1,d*k:]+=x[0,:-d*k]*.10/k
    if v=='v8':
        rn=np.convolve(rng.standard_normal(x.shape[1]),np.ones(5)/5,'same');x/=np.abs(x).max();tt=np.arange(x.shape[1])/SR;x+=rn*.035*np.clip((22-tt)/2.5,.0,1)
    return x[:,:N]
v=sys.argv[1];cues=json.load(open(f'{v}.cues.json'));m=music(v);m/=np.abs(m).max();s=np.zeros(N+SR*2);duck=np.ones(N)
for t,k in [(max(0,a),b) for a,b in cues]:
    y=SFX[k]();i=int(t*SR)
    if i<N:s[i:i+len(y)]+=y[:len(s)-i]
    if k in('hit','ding','right'):
        j=np.arange(N)/SR-t;duck=np.minimum(duck,np.where((j>=0)&(j<.5),.55+.9*j,1))
import os
if os.path.exists(f'{v}.voice.npy'):
    vo=np.load(f'{v}.voice.npy')[:N];vo=np.pad(vo,(0,N-len(vo)));e=np.convolve((np.abs(vo)>.01).astype(float),np.ones(9000)/9000,'same');e=np.minimum(1,e*2.5)
    x=m*.42*duck.clip(0,1)*(1-.62*e)+s[:N]*.30*(1-.35*e)+vo*.95
else:x=m*.62*duck.clip(0,1)+s[:N]*.55
tt=np.arange(N)/SR;x*=np.minimum(1,tt/.02)*np.minimum(1,(D-tt)/.7).clip(0);x=np.tanh(x*1.15);x*=.9/np.abs(x).max()
w=wave.open(f'{v}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x.T*32767).astype('<i2').tobytes())
