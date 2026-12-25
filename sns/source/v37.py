from vlib import *
c=[(.05,'好きな人の前だと、こうなる！')]
T=[('ツンデレヤンキー。ふだんは、別に待ってねえし。','本当は、一時間前からいた。'),('主役体質。ふだんから、いつでも主役。','目が合った瞬間、さらに輝く。'),('隠れベイビー。ふだんは、クールで頼れる。','ねえ、かまって。'),('ボス猫。ふだんは、興味ない。','なのに、いつも、となりにいる。')]
for i,(a,b) in enumerate(T):c+=[(2.6+6*i,a),(2.5+6*i+2.85,b)]
c+=[(26.6,'好きな人は、どのタイプ？コメントで教えて！')]
o=np.zeros(int(30.2*SR));end=0
for t,s in c:
    x,k=syn(s,1.38 if t>2 and s[:2] in('ツン','隠れ','主役') else 1.2);e=t+len(x)/SR;print(f'{t:.2f}-{e:.2f}',k,'!!' if t<end or e>29.95 else '')
    x*=.8/np.abs(x).max();j=int(t*SR);x=x[:len(o)-j];o[j:j+len(x)]+=x;end=e
np.save('a37.voice.npy',o)
