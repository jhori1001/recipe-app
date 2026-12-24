const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p;
const eo=p=>1-Math.pow(1-p,3),eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const back=p=>p<=0?0:p>=1?1:1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2);
const seg=(t,a,b,e=eio)=>e(cl((t-a)/(b-a)));
const CUES=[];let SC=[];
function init(){ $$('.sc').forEach(s=>{const[a,b]=s.dataset.t.split(',').map(Number);
  const items=$$('[data-in]',s).map(el=>{const[i,k='up',d='.45']=el.dataset.in.split(',');
    if(el.dataset.sfx)CUES.push([a+ +i,el.dataset.sfx]);return{el,i:+i,k,d:+d,o:el.dataset.out?+el.dataset.out:null}});
  if(s.dataset.sfx)CUES.push([a,s.dataset.sfx]);SC.push({s,a,b,items})});}
function base(t){for(const{s,a,b,items}of SC){const on=t>=a&&t<b;s.style.display=on?'':'none';if(!on)continue;const u=t-a;
  for(const{el,i,k,d,o}of items){let p=cl((u-i)/d),op=cl((u-i)/(d*.5)),tr='';const e=eo(p);
    if(k=='pop')tr=`scale(${back(p)})`;else if(k=='up')tr=`translateY(${(1-e)*70}px)`;else if(k=='down')tr=`translateY(${-(1-e)*70}px)`;
    else if(k=='left')tr=`translateX(${-(1-back(p))*500}px)`;else if(k=='right')tr=`translateX(${(1-back(p))*500}px)`;
    else if(k=='stamp')tr=`scale(${lerp(2.6,1,eo(p))}) rotate(${lerp(-14,-5,e)}deg)`;
    if(o!=null&&u>o){const q=cl((u-o)/.3);op*=1-q;}
    if(k=='wipe'){el.style.clipPath=`inset(-20% ${(1-e)*100}% -20% 0)`;op=u>=i?op:0}
    el.style.opacity=u<i?0:op;el.style.transform=tr;}}}
window.go=t=>{base(t);window.frame&&window.frame(t)};
