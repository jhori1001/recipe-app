const K=(t,x)=>[t,'me',x],H=(t,x)=>[t,'th',x],D=(t,x)=>[t,'dv',x],Y=(t,x,e)=>[t,'ty',x,e];
const ALL=[
{c:['#8f7bf0','#a08ff5','#2b2147','#dcd6f7','#a9e88f','#6a4be0'],t:[
['INTJ','返しやすく直す',[D(1.3,'次の日'),K(1.9,'急がなくて大丈夫'),K(2.7,'土曜と日曜、どっちが楽？')],'二択なら、返しやすいはず'],
['INTP','途中で忘れる',[D(1.3,'3日後'),K(1.9,'クラゲって心臓ないらしい'),H(2.8,'急にどうしたw')],'あれ、返事もらってたっけ？'],
['ENTJ','どんどん決める',[D(1.3,'次の日'),K(1.9,'お店の候補、3つ送るね'),K(2.7,'金曜19時、行けそう？')],'迷ってるなら、決めるのを手伝う'],
['ENTP','ネタにする',[D(1.3,'3時間後'),K(1.9,'【速報】既読3時間を突破'),H(2.8,'ごめんってw')],'笑ってるけど、少し傷ついてる']]},
{c:['#3fb98a','#58c99c','#143c31','#d3f0e3','#ffe27a','#11875c'],t:[
['INFJ','相手の心配をする',[D(1.3,'その日の夜'),K(1.9,'忙しかったらごめんね'),K(2.7,'返事、いつでも大丈夫🍀')],'ぜんぜん大丈夫じゃない'],
['INFP','書いて、消す',[D(1.2,'3時間後'),Y(1.7,'もしかして嫌だったかな…',2.55),Y(2.8,'さっきのは忘れて！',3.45)],'3時間悩んで、送ったのは0通'],
['ENFJ','逃げ道を作る',[D(1.3,'次の日'),K(1.9,'みんなで行くのもアリ！'),K(2.7,'無理しないでね😊')],'ほんとは、ふたりがいい'],
['ENFP','別の話で戻る',[D(1.3,'次の日'),[1.9,'pic'],K(2.5,'見て！この雲、犬！🐶')],'ごはんの返事が聞きたいだけ']]},
{c:['#4aa3e8','#62b3f0','#15304a','#d3e8f8','#ffd0a1','#1b70b8'],t:[
['ISTJ','決めた日まで待つ',[D(1.3,'3日後'),K(1.9,'ごはんの件、どうかな？'),K(2.7,'難しければ言ってね')],'3日は待つ、と決めていた'],
['ISFJ','トークを読み返す',[D(1.3,'読み返して2時間'),K(1.9,'変なこと言ってたらごめんね💦'),K(2.7,'さっきのは気にしないで！')],'わたし、何かしちゃったかな'],
['ESTJ','はっきり聞く',[D(1.3,'次の日'),K(1.9,'昨日のLINE、見た？'),K(2.7,'行けるかだけ教えて！')],'ダメなら、そう言ってほしい'],
['ESFJ','友だちに緊急連絡',[K(.35,'既読ついて5時間😭'),K(1.3,'これってどういう意味！？'),H(2.1,'落ち着いてw'),K(2.8,'むり！！')],'本人以外には、ぜんぶ話した','友だちグループ']]},
{c:['#ff9a3d','#ffac5c','#46240c','#ffe8cd','#a8dcff','#d95a00'],t:[
['ISTP','そのまま放置',[D(1.3,'1週間後'),H(1.9,'返事おそくなってごめん！'),K(2.8,'おけ')],'気にしてない。……たぶん'],
['ISFP','写真で気持ちを出す',[D(1.3,'次の日'),[1.8,'sky'],H(2.8,'この空きれい！どこ？')],'見てほしいのは、ひとりだけ'],
['ESTP','すぐ電話する',[D(1.3,'10分後'),K(1.9,'📞 応答なし'),K(2.6,'今近くにいるんだけど！')],'待つより、動いたほうが早い'],
['ESFP','スタンプ連打',[D(1.3,'1時間後'),[1.8,'st'],H(3.0,'わかったってw')],'さみしい、をかわいく言う']]}];
const P=ALL[PART-1],T0=2.6,L=5.6,E0=T0+4*L,names=a=>a.t.map(x=>x[0]);
['--bg','--dot','--ink','--wall','--me','--ac'].forEach((k,i)=>document.body.style.setProperty(k,P.c[i]));document.body.style.background=P.c[0];
const dog=`<svg width=360 height=180 viewBox="0 0 360 180"><rect width="360" height="180" fill="#8ecdf5"/><g fill="#fff"><ellipse cx="185" cy="112" rx="78" ry="34"/><circle cx="105" cy="80" r="36"/><ellipse cx="78" cy="92" rx="24" ry="15"/><ellipse cx="122" cy="62" rx="13" ry="28" transform="rotate(28 122 62)"/><rect x="125" y="118" width="20" height="44" rx="10"/><rect x="222" y="118" width="20" height="44" rx="10"/><ellipse cx="270" cy="82" rx="12" ry="32" transform="rotate(38 270 82)"/></g></svg>`;
const sky=`<svg width=360 height=180 viewBox="0 0 360 180"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#5b5fb8"/><stop offset=".55" stop-color="#f48fa0"/><stop offset="1" stop-color="#ffcf87"/></linearGradient></defs><rect width="360" height="180" fill="url(#g)"/><circle cx="250" cy="128" r="24" fill="#fff3cf"/><path d="M0 150Q90 125 180 150T360 146V180H0z" fill="#40386b"/></svg>`;
const row=(m,i)=>{const[t,k,x]=m;if(k=='dv')return`<div class=dv data-a=${t}>${x}</div>`;if(k=='ty')return'';
 if(k=='st')return`<div class="r st">${[0,1,2].map(j=>`<i data-a=${t+j*.28}>${ILL3.ESFP}</i>`).join('')}</div>`;
 if(k=='pic'||k=='sky')return`<div class="r me pic"><div class=b data-a=${t}>${k=='pic'?dog:sky}</div></div>`;
 return`<div class="r ${k}">${k=='me'&&i==0?`<span class=k data-a=${t+.45}>既読</span>`:''}<div class=b data-a=${t}>${x}</div></div>`};
P.t.forEach(p=>{if(p[0]!='ESFJ')p[2].unshift(K(.35,'今度ごはん行かない？'))});
const nx=ALL[PART%4];
document.body.insertAdjacentHTML('afterbegin',`<div id=bg></div>
<div class=sc data-t="0,${T0}"><div class="abs c o" style="top:290px;width:1080px;font-size:112px;line-height:1.3"><div data-in="-.2,fade,.03">好きな人に</div><div class=pul data-in="-.2,fade,.03" data-sfx=hit style="font-size:158px;color:#ffe95c">既読スルー</div><div data-in="-.2,fade,.03">されたら？</div></div>
<div class="abs c" style="top:860px;width:1080px"><div data-in="-.2,fade,.03">${names(P).map(n=>`<span class="chip hc">${n}</span>`).join('')}</div><div data-in="-.2,fade,.03" style="margin-top:34px;font-size:54px"><span style="background:var(--ink);color:#fff;border-radius:20px;padding:12px 40px">16タイプ別LINE　${PART}/4</span></div></div></div>
${P.t.map((p,i)=>`<div class="sc pn" data-t="${T0+i*L},${T0+(i+1)*L}" data-sfx=whoosh><div class=pan><div class=av>${ILL3[p[0]]}</div><div class="type o"><div data-in=".05,pop,.35">${p[0]}</div></div><div class=act>${p[1]}</div><div class=ph><div class=hd><b>‹</b>${p[4]||'好きな人'}</div><div class=log>${p[2].map(row).join('')}</div><div class=in><div></div></div></div><div class=hn data-in="${p[0]=='INFP'?3.6:3.3},pop,.35" data-sfx=ding><small>心の声</small>${p[3]}</div></div></div>`).join('')}
<div class=sc data-t="${E0},30.2" data-sfx=whoosh><div class="abs c o" style="top:270px;width:1080px;font-size:118px;line-height:1.3"><div data-in=".05,pop,.35" data-sfx=hit>あなたは<br><span style="color:#ffe95c">どうする？</span></div></div>
<div class="abs c" style="top:620px;width:1080px;font-size:56px"><div data-in=".6,pop,.3" data-sfx=pop><span style="background:var(--ink);color:#fff;border-radius:60px;padding:14px 44px">タイプをコメントで教えて</span></div></div>
<div class="abs c" style="left:80px;right:80px;top:770px"><div data-in="1.1,up,.35" style="background:#fff;border:9px solid var(--ink);border-radius:44px;padding:26px 10px 30px;font-size:48px;line-height:1.5"><span style="color:var(--ac)">${PART<4?'次の動画はこのタイプ':'ほかの12タイプは1/4〜3/4で'}</span><div style="font-size:${PART<4?66:52}px;line-height:1.35">${PART<4?names(nx).slice(0,2).join('・')+'<br>'+names(nx).slice(2).join('・'):'シリーズ全4本、そろいました'}</div></div></div>
<div class="abs c" style="left:80px;right:80px;top:${PART<4?1118:1040}px;font-size:44px;line-height:1.35"><div data-in="1.7,up,.35" data-sfx=ding style="background:#fff;border:9px solid var(--ink);border-radius:44px;padding:20px 10px 24px">タイプ別の恋愛を無料で読める<div style="font-size:72px">恋のタイプ分析室</div>koi-type-lab.com</div></div>
<div class="abs c" style="top:${PART<4?1400:1370}px;width:1080px;font-size:29px;line-height:1.5"><div data-in="1.7,fade" style="display:inline-block;background:var(--ink);color:#fff;border-radius:18px;padding:8px 26px">※会話は再現イメージです　音声 VOICEVOX:春日部つむぎ<br>性格分類をもとにした独自の考察で、個人差があります</div></div></div>`);
init();P.t.forEach((p,i)=>p[2].forEach(m=>{const t=T0+i*L+m[0];if(m[1]=='ty')for(let q=0;q<6;q++)CUES.push([t+q*.09,'key']);else if(m[1]=='st')[0,1,2].forEach(j=>CUES.push([t+j*.28,'send']));else CUES.push([t,{dv:'tick',th:'recv'}[m[1]]||'send'])}));
[0,1,2,3].forEach(i=>CUES.push([.6+i*.3,'pop']));const pn=$$('.pn');
window.frame=t=>{$('#bg').style.transform=`translate(${(t*16)%130}px,${(t*16)%130}px)`;
 if(t<T0){$('.pul').style.transform=`scale(${1+.09*Math.sin(cl(t/.35)*Math.PI)})`;$$('.hc').forEach((e,i)=>e.style.transform=`translateY(${-26*Math.sin(cl((t-.6-i*.3)/.3)*Math.PI)}px)`)}
 pn.forEach((s,k)=>{const u=t-T0-k*L;if(u<0||u>=L)return;$('.pan',s).style.transform=`translateX(${(1-eo(cl(u/.3)))*1100}px)`;$('.av',s).style.transform=`rotate(${Math.sin(t*5)*4}deg)`;
 $$('[data-a]',s).forEach(e=>{const v=u-+e.dataset.a;e.style.opacity=v<0?0:1;e.style.transform=`scale(${v<0?0:lerp(.6,1,back(cl(v/.28)))})`});
 let x='';P.t[k][2].forEach(m=>{if(m[1]!='ty')return;const n=m[2].length;if(u>=m[0]&&u<m[3]+.3)x=m[2].slice(0,u<m[3]?Math.ceil(cl((u-m[0])/.55)*n):Math.floor((1-cl((u-m[3])/.25))*n))});
 $('.in div',s).innerHTML=(x||'<em>メッセージを入力</em>')+(x&&u%.6<.35?'<u></u>':'')})};
