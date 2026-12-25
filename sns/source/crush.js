// V={bg,ray,up,ask,k:[4つのキー]}  FX[キー]={w,n,c,a,b,f0,f1,cue,fr}
const P=2.55,L=6,T0=2.5,S=Math.sin,rnd=i=>{const x=S(i*127.1+3)*43758.5;return x-Math.floor(x)};
const im=(k,w,s)=>`<img src="an/${k}.webp" style="width:${w*s}px;left:${-w*s/2}px">`;
const heart=c=>`<svg viewBox="0 0 24 22" width=100% style="display:block"><path fill="${c}" d="M12 21C4 15 1 11 1 6.8 1 3.4 3.600 1 6.700 1 9 1 11 2.300 12 4.300 13 2.300 15 1 17.300 1 20.400 1 23 3.400 23 6.800 23 11 20 15 12 21z"/></svg>`;
const star=c=>`<svg viewBox="-10 -10 20 20" width=100% style="display:block"><path fill="${c}" d="M0-10L2.200-2.200 10 0 2.200 2.200 0 10-2.200 2.200-10 0-2.200-2.200z"/></svg>`;
const rep=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const set=(el,x,y,r=0,sx=1,sy=sx)=>el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`;
const popAt=(v,z,d=.28)=>back(cl((v-z)/d));
const chips=(a,x,y,dy)=>a.map((t,i)=>`<div class=ch style="left:${Array.isArray(x)?x[i]:x}px;top:${Array.isArray(y)?y[i]:y+i*dy}px">${t}</div>`).join('');
const FX={
lape:{w:572,n:'キャプテンライオン',c:['#22335c','#ee6a2c'],a:'「全部<br>まかせろ」',b:'急に<br>過保護になる',cue:[.3,.75,1.2,1.65],
 f1:chips(['寒くない？','荷物持つよ','水のむ？','家まで送る'],[20,780,20,790],[800,890,1240,1330]),
 fr(v,g){$$('.ch',g).forEach((e,i)=>e.style.transform=`scale(${popAt(v,.3+i*.45)}) rotate(${(i%2?4:-4)+S(v*6+i)*2}deg)`);const h=Math.max(0,1-((v-.3)%.45+.45)%.45/.3)*(v>.3&&v<2.1);return{x:(Math.floor((v-.3)/.45)%2?1:-1)*24*h,y:-34*h,r:S(v*4)*2,s:.95}}},
lapo:{w:524,n:'パーフェクトカメレオン',c:['#2b5d58','#ffd23d'],a:'「趣味は<br>読書かな」',b:'「サッカー<br>大好き！」',cue:[.2,.9,1.6,2.3],
 f1:rep(3,i=>`<div class=bl style="width:150px"><svg viewBox="-50 -50 100 100"><circle r=46 fill=#fff stroke=#222 stroke-width=4 /><path fill=#222 d="M0-17L16-5 10 14H-10L-16-5zM-9-45H9L0-34zM43-16L34-8 40 8zM-43-16L-34-8-40 8zM26 37L18 26 34 24zM-26 37L-18 26-34 24z"/></svg></div>`),
 fr(v,g,m){m.style.filter=`hue-rotate(${v*150}deg) drop-shadow(0 0 5px #fff) drop-shadow(0 14px 14px #0005)`;$$('.bl',g).forEach((e,i)=>{const p=v*1.5+i*.33;set(e,[60,850,870][i]+S(v*2+i)*20,1320-Math.abs(S(p*Math.PI))*[380,300,520][i],v*200,popAt(v,.1+i*.12))});return{y:-Math.abs(S(v*6))*30,r:S(v*6)*4,s:.97}}},
lare:{w:640,n:'カリスマバランサー',c:['#3a2c5a','#8b5cf0'],a:'「何ごとも<br>バランス」',b:'予定が全部<br>あの人に傾く',cue:[.25,.55,.85,1.15,1.45],
 f1:chips(['月　あの人','火　あの人','水　あの人','木　あの人','金　あの人'],770,740,112),
 fr(v,g){$$('.ch',g).forEach((e,i)=>e.style.transform=`translateX(${(1-popAt(v,.25+i*.3))*420}px) rotate(${S(v*3+i)*1.5}deg)`);const p=eio(cl((v-.2)/1.6));return{x:-150,r:13*p+S(v*5)*2*p,s:.86}}},
laro:{w:531,n:'憧れの先輩',c:['#4a6b3d','#1d2645'],a:'いつも余裕の<br>ほほえみ',b:'帰り道で<br>ひとり反省会',cue:[.7,1.6],hit:'soft',
 f0:`<div style="left:800px;top:700px;width:170px;height:170px;border-radius:50%;background:#ffe9a3;box-shadow:0 0 90px #ffe9a3aa"></div>`+rep(16,i=>`<div class=ns style="width:${14+i%3*8}px;left:${20+rnd(i)*1040}px;top:${680+rnd(i+20)*520}px">${star('#fff')}</div>`),
 f1:chips(['さっきの返事…','変だったかな…'],[30,660],[850,960]),
 fr(v,g){$$('.ns',g).forEach((e,i)=>e.style.opacity=.4+.6*Math.abs(S(v*2+i)));$$('.ch',g).forEach((e,i)=>e.style.transform=`scale(${popAt(v,.7+i*.9)}) rotate(${i?3:-3}deg)`);const p=eio(cl(v/1));return{r:-7*p+S(v*1.5)*1.5,s:.72,q:1-.05*p+S(v*2)*.012,f:'saturate(.65) brightness(.85)'}}},
fape:{w:461,n:'最後の恋人',c:['#a97c8b','#ff9dbf'],a:'「ゆっくりで<br>いいよ」',b:'心の中では<br>もう結婚式',cue:[],ding:[.35,1.1,1.85],
 f0:`<svg viewBox="0 0 1080 1920"><path d="M170 1480V1010a370 370 0 0 1 740 0v470" fill="none" stroke="#fff" stroke-width=44 /><path d="M170 1480V1010a370 370 0 0 1 740 0v470" fill="none" stroke="#ff5c93" stroke-width=26 stroke-dasharray="8 60" stroke-linecap=round /></svg>`,
 f1:rep(26,i=>`<div class=pt style="width:${26+i%3*12}px;height:${20+i%3*8}px;border-radius:60% 10% 60% 20%;background:${['#fff','#ffe3ec','#ff5c93'][i%3]}"></div>`),
 fr(v,g){$('.f0',g).style.display='';$$('.pt',g).forEach((e,i)=>{const f=(v*.33+rnd(i))%1;set(e,rnd(i+50)*1040+S(f*8+i)*40,620+f*1100,v*120+i*40,cl(v*4))});return{r:S(v*2.2)*4,y:-Math.abs(S(v*2.2))*12,s:.94}}},
fapo:{w:632,n:'デビル天使',c:['#4a2a52','#8a35c9'],a:'「ふふ、どう<br>しよっかな」',b:'返信がないと<br>そわそわ',cue:[.6,1.2,1.8,2.4],
 f1:chips(['返信まだ？','あれ？','あれ？？'],[24,880,24],[740,740,1060]),
 fr(v,g){$$('.ch',g).forEach((e,i)=>e.style.transform=`scale(${popAt(v,.5+i*.7)}) rotate(${(i%2?5:-5)+S(v*20+i)*2}deg)`);const w=v*2.6,d=Math.cos(w)>0?-1:1;return{x:S(w)*80,y:-Math.abs(S(v*13))*16,r:S(v*13)*2.5,s:.84,d}}},
fare:{w:471,n:'敏腕マネージャー',c:['#24405f','#2f8fd8'],a:'「効率が<br>いちばん」',b:'デートの予定<br>分きざみ',cue:[.25,.65,1.05,1.45,1.85],
 f1:chips(['10:00　集合','10:07　カフェ','10:41　ほめる','10:42　照れる','10:43　反省'],660,760,118),
 fr(v,g){$$('.ch',g).forEach((e,i)=>e.style.transform=`scale(${popAt(v,.25+i*.4)})`);const h=Math.max(0,1-((v-.25)%.4+.4)%.4/.2)*(v>.25&&v<2.2);return{x:-220,y:-14*h,r:4*h,s:.88}}},
faro:{w:685,n:'不思議生命体',c:['#6a78c9','#17113f'],a:'いつも<br>ふわふわ',b:'急に宇宙の<br>話をはじめる',cue:[],ding:[.4,1.6],
 f0:rep(40,i=>`<div class=ns style="width:${12+i%4*10}px;left:${rnd(i)*1070}px;top:${640+rnd(i+60)*1240}px">${star(['#fff','#ffe98a','#9fe8ff'][i%3])}</div>`)+`<div class=pl style="width:210px"><svg viewBox="-60 -60 120 120"><circle r=34 fill="#ffb84d"/><path d="M-32-12A34 34 0 0 1 32-12z" fill="#ffd58a"/><ellipse rx=56 ry=14 fill=none stroke="#fff" stroke-width=7 transform="rotate(-18)" stroke-dasharray="118 60" stroke-dashoffset="-2"/></svg></div><div class=pl style="width:130px"><svg viewBox="-60 -60 120 120"><circle r=50 fill="#5fd6c8"/><circle cx=-14 cy=-12 r=12 fill="#3bb3a5"/><circle cx=18 cy=16 r=9 fill="#3bb3a5"/></svg></div>`,
 f1:chips(['銀河って知ってる？'],[310],[1500]),
 fr(v,g){$$('.ns',g).forEach((e,i)=>e.style.opacity=.3+.7*Math.abs(S(v*2.5+i)));$$('.pl',g).forEach((e,i)=>{const a=v*1.1+i*3.1;set(e,(i?475:435)+Math.cos(a)*410,1000+S(a)*250,v*20,popAt(v,.2+i*.2))});$('.ch',g).style.transform=`scale(${popAt(v,1.6)}) rotate(-4deg)`;return{y:-70-S(v*2)*45,r:S(v*1.4)*7,s:.88}}},
fcpe:{w:551,n:'忠犬ハチ公',c:['#7a5330','#2bb3a3'],a:'いつも<br>いい子で待つ',b:'名前を呼ばれて<br>全力ダッシュ',cue:[],whoosh:[.05,.75,1.45],ding:[2.15],
 f1:rep(8,i=>`<div class=ds style="width:80px;height:80px;border-radius:50%;background:#fffc"></div>`)+rep(7,i=>`<div class=ln style="width:${200+i%3*90}px;height:10px;border-radius:9px;background:#fff9"></div>`),
 fr(v,g){const f=(v/.7)%1,n=Math.floor(v/.7),d=n%2?-1:1,last=n>=3;let x=d*(-820+1640*f);if(last)x=0;const h=Math.abs(S(v*14));$$('.ds',g).forEach((e,i)=>{const q=(v*3+i/8)%1;set(e,500+x-d*(170+q*230)+(i%3)*14,1420-q*70-i%2*30,0,last?0:(1-q)*(.4+i%3*.3))});$$('.ln',g).forEach((e,i)=>set(e,400+x-d*(330+i%3*60),820+i*85,0,last?0:1));return{x,y:-h*(last?70:50),r:last?S(v*14)*5:d*9,s:.84,d}}},
fcpo:{w:763,n:'恋愛モンスター',c:['#7a2f6b','#ffd23d'],a:'いつも元気<br>いっぱい',b:'頭の中ぜんぶ<br>あの人',cue:[.4,.7,1,1.3,1.6,1.9],
 f0:rep(12,i=>`<img class=cl src="an/fcpo.webp" style="width:250px">`),
 f1:rep(20,i=>`<div class=hh style="width:${46+i%4*20}px">${heart(['#ff3d7f','#fff','#ff7a3d'][i%3])}</div>`),
 fr(v,g){const Q=[[-30,1180],[860,1180],[-50,900],[880,900],[60,1390],[770,1390],[415,1440],[200,1560],[640,1560],[-20,1600],[850,1600],[420,1660]];$$('.cl',g).forEach((e,i)=>set(e,Q[i][0],Q[i][1]-Math.abs(S(v*7+i))*30,S(v*6+i)*8,popAt(v,.4+i*.15)));$$('.hh',g).forEach((e,i)=>{const f=(v*.5+rnd(i))%1;set(e,rnd(i+9)*1000,1750-f*1000,S(f*6+i)*18,cl(v*3)*S(f*Math.PI))});return{y:-Math.abs(S(v*7))*36,r:S(v*7)*4,s:lerp(.75,.9,eo(cl(v/.4)))}}},
fcre:{w:408,n:'ちゃっかりうさぎ',c:['#b0604f','#ff9fb6'],a:'「自分で<br>できるよ」',b:'「これ<br>開けて？」',cue:[.35],ding:[1.4],
 f1:`<div id=bt style="width:210px;left:770px;top:960px"><svg viewBox="0 0 60 140"><rect x=21 y=4 width=18 height=13 rx=3 fill="#fff" stroke=#2a1622 stroke-width=3 /><path d="M23 18H37V30Q52 38 52 54V126Q52 136 42 136H18Q8 136 8 126V54Q8 38 23 30z" fill="#bfeaff" stroke=#2a1622 stroke-width=3 /><rect x=8 y=66 width=44 height=32 fill="#4aa8ff"/></svg></div>`+rep(10,i=>`<div class=sk style="width:${34+i%3*20}px">${star(['#fff','#fff04d'][i%2])}</div>`),
 fr(v,g){$('#bt').style.transform=`scale(${popAt(v,.35)}) rotate(${12+S(v*5)*7}deg)`;$$('.sk',g).forEach((e,i)=>set(e,[70,220,120,60,250,640,700,960,1000,640][i],[760,860,1010,1180,1330,780,900,820,900,1010][i],v*60,Math.abs(S(v*4+i*1.7))*cl(v*3)));const p=eio(cl((v-.3)/.4));return{x:-120*p,r:9*p+S(v*4)*4*p,y:-Math.abs(S(v*4))*14,s:.94}}},
fcro:{w:579,n:'ロマンスマジシャン',c:['#4b1a38','#c2185b'],a:'「恋は魔法さ」',b:'本番で<br>セリフをかむ',cue:[.5],buzz:[.55],
 f1:chips(['「しゅ、しゅきです」'],[480],[690])+rep(3,i=>`<div class=sw style="width:46px"><svg viewBox="0 0 20 28"><path d="M10 0Q20 14 20 19A10 9 0 0 1 0 19Q0 14 10 0z" fill="#8fe0ff" stroke="#fff" stroke-width=2 /></svg></div>`)+rep(9,i=>`<div class=sk style="width:${30+i%3*18}px">${star('#fff04d')}</div>`),
 fr(v,g){const e=$('.ch',g);e.style.transform=`scale(${popAt(v,.5)}) rotate(4deg) translateX(${S(v*60)*5*cl(1.2-v)}px)`;$$('.sw',g).forEach((e,i)=>{const f=(v*.9+i/3)%1;set(e,[190,240,820][i],760+f*260,0,v>.6?S(f*Math.PI)*1.2:0)});$$('.sk',g).forEach((e,i)=>{const f=cl((v-.55)/1.1);set(e,120+rnd(i)*840,900+f*f*620+rnd(i+7)*60,v*160,v>.5?1.2-f:0)});return{x:-110+S(v*55)*6*cl(1.6-v),r:-5+S(v*3)*2,s:.86}}}
};
const E=V.k.map(k=>({k,...FX[k]}));
document.body.innerHTML=`<div id=root></div>
<div class=sc data-t="0,2.5" style="background:${V.bg}" data-sfx=hit><svg class=abs viewBox="0 0 1080 1920" id=ray>${rep(12,i=>{const a=i*Math.PI/6,b=a+.26,r=1900;return`<path fill="${V.ray}" d="M540 1050L${540+r*Math.cos(a)} ${1050+r*S(a)}L${540+r*Math.cos(b)} ${1050+r*S(b)}z"/>`})}</svg><div class="abs c" style="top:190px;width:1080px;font-family:Pop;font-weight:400;line-height:1.22"><div data-in="-.2,fade,.03" style="font-size:108px"><div class=up1>${V.up}</div>好きな人の<br>前だと</div><div data-in=".75,stamp,.3" data-sfx=hit style="font-size:160px;color:#fff04d;-webkit-text-stroke:14px #2a1622;paint-order:stroke fill;margin-top:8px">こうなる</div></div><div id=hk></div></div>
<div class=sc data-t="26.5,30" style="background:${V.bg}" data-sfx=whoosh><div class="abs c" style="top:220px;width:1080px;font-family:Pop;font-weight:400;font-size:124px;line-height:1.25"><div data-in=".05,pop,.3" data-sfx=hit>${V.ask[0]}<br><span style="color:#fff04d;-webkit-text-stroke:12px #2a1622;paint-order:stroke fill">${V.ask[1]}</span></div></div><div class="abs c" style="top:565px;width:1080px"><div data-in=".6,pop,.3" data-sfx=pop style="font-size:60px"><span style="background:#2a1622;border-radius:60px;padding:14px 44px">コメントで教えて</span></div></div><div id=ek></div>
<div class="abs c" style="top:1255px;width:1080px"><div data-in="1,up,.3" data-sfx=ding style="font-size:44px;line-height:1.4">タイプ別の恋愛を無料で読める<div style="font-size:78px">恋のタイプ分析室</div>koi-type-lab.com</div></div><div class="abs c nt" style="top:1500px;width:1080px">※独自の考察です　音声 VOICEVOX:春日部つむぎ</div></div>`;
$('#root').innerHTML=E.map((e,i)=>`<div class=sc data-t="${T0+i*L},${T0+i*L+L}" id=g${i}><div class=bg style="background:${e.c[0]}"></div><div class="bg b2" style="background:${e.c[1]}"></div>
<div class="fx f0">${e.f0||''}</div><div class=nm><div data-in="0,pop,.25" style="${e.n.length>10?'font-size:80px':''}">${e.n}</div></div>
<div class=st><div data-in=".15,pop,.25" data-out="${P-.35}" data-sfx=pop><span style="background:#fff;color:#333">ふだん</span></div></div><div class=st><div data-in="${P},pop,.25"><span style="background:#fff04d;color:#c81d55">好きな人の前</span></div></div>
<div class=say><div data-in=".35,up,.3" data-out="${P-.35}">${e.a}</div></div><div class=say><div data-in="${P+.1},stamp,.25">${e.b}</div></div>
<div class=sh></div><div class=an>${im(e.k,e.w,.94)}</div><div class="fx f1">${e.f1||''}</div><div class=fl></div></div>`).join('');
const row=(ys,m)=>E.map((e,i)=>`<div class=an style="left:${[160,410,670,920][i]}px;top:${ys[i%2]}px">${im(e.k,e.w,Math.min(m,300/e.w))}</div>`).join('');
$('#hk').innerHTML=row([1500,1430],.58);$('#ek').innerHTML=row([1225,1225],.52);
E.forEach((e,i)=>{const a=T0+i*L;CUES.push([a,'whoosh'],[a+P,e.hit||'hit']);for(const[k,q]of[['cue','pop'],['ding','ding'],['whoosh','whoosh'],['buzz','boing']])(e[k]||[]).forEach(z=>CUES.push([a+P+z,q]))});
init();
window.frame=t=>{
 $('#ray').style.transform=`rotate(${t*9}deg)`;$('#ray').style.transformOrigin='540px 1050px';
 $$('#hk .an img').forEach((m,i)=>{const p=back(cl((t+.12-i*.05)/.3)),b=Math.abs(S(t*7+i*1.3));set(m,0,(1-p)*260-b*26,S(t*5+i)*3,1+.03*(1-b),1-.04*(1-b))});
 $$('#ek .an img').forEach((m,i)=>{const u=t-26.5,p=back(cl((u-.15-i*.08)/.35)),b=Math.abs(S(t*6+i*1.1));set(m,0,(1-p)*500-b*24,S(t*4+i)*3)});
 const i=Math.floor((t-T0)/L);if(i<0||i>3)return;const u=t-T0-i*L,v=u-P,g=$('#g'+i),m=$('.an img',g),sh=$('.sh',g),on=v>=0;
 $('.b2',g).style.opacity=on?1:0;$('.fl',g).style.opacity=on?cl(1-v/.22)*.9:0;$$('.fx',g).forEach(f=>f.style.display=on?'':'none');m.style.filter='';
 if(!on){const ent=back(cl((u+.05)/.35));set(m,0,(1-ent)*600,S(u*1.6)*1.2,.88,.88*(1+S(u*3)*.012));sh.style.transform=`scale(${.88*ent})`;return}
 const o={x:0,y:0,r:0,s:.95,q:1,d:1,...E[i].fr(v,g,m)},k=eo(cl(v/.18)),s=lerp(.88,o.s,k);if(o.f)m.style.filter=o.f;
 set(m,o.x*k,o.y*k,o.r*k,s*o.d,s*o.q);sh.style.transform=`translateX(${o.x*k}px) scale(${s*Math.max(.5,1+o.y/400)})`};
