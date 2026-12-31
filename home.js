// The homepage scene: one pinned stage where the tower of day cases unwinds into a row as you scroll.
{
const home=document.getElementById('home'),$=s=>home.querySelector(s),MILE=MILES,TOP=PLAN.length-1,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone=()=>innerWidth<=760,on=()=>document.body.classList.contains('home');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let sp=null,at=0,idle=0,drag=null;
const info=n=>{at=n;const p=PLAN[n],d=n+1,done=window.COURSE_SITE.api?.isDone(d);
  $('.info').innerHTML=`<div><small>Day ${d}${MILE.includes(d)&&d<PLAN.length?', a build goes live':''}${done?', finished':''}</small><h3>${esc(p[0])}</h3><p class="lev">${levelText(d)}</p></div><div><p><strong>You make:</strong> ${esc(p[1])}.</p><p class="learn"><strong>You learn:</strong> ${esc(p[2])}.</p></div><button class="btn" data-day="${d}">${LESSONS[d]?`Open day ${d}`:`See day ${d}'s outline`}</button>`;
  home.querySelectorAll('.line li').forEach((l,i)=>{l.classList.toggle('now',i===n);l.classList.toggle('hide',i!==n&&Math.abs(i-n)<3)});const r=$('#day');r.value=d;r.setAttribute('aria-valuetext',`Day ${d}: ${p[0]}`)};
// #days marks where the row starts, so the numbers here always match the stylesheet.
const box=()=>{const e=$('.spin'),intro=$('#days').offsetTop;return{top:e.offsetTop+intro,intro,step:(e.offsetHeight-$('.stage').offsetHeight-intro)/TOP}};
const goDay=(n,smooth=true)=>{const b=box();scrollTo({top:b.top+Math.max(0,Math.min(TOP,n))*b.step,behavior:smooth&&!still?'smooth':'instant'})};
const cl=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a))),mix=(a,b,k)=>`rgb(${a.map((x,i)=>Math.round(x+(b[i]-x)*k))})`;
// The title sinks into the background as the tower unwinds, and stays there behind the days.
const paint=u=>{const g=$('.stage'),k=cl(u,.05,.8),b=$('.back'),f=$('.front');b.style.color=mix([248,234,244],phone()?[48,14,54]:[60,19,67],k);b.style.transform=f.style.transform=`scale(${1+k*.16})`;f.style.opacity=1-cl(u,.05,.45);
  const t=$('.tag');t.style.opacity=1-cl(u,.02,.3);t.style.visibility=u>.3?'hidden':'';t.style.transform=`translateY(${-60*cl(u,0,.3)}px)`;
  const l=cl(u,.72,1);g.style.setProperty('--u',l);g.querySelectorAll('.late').forEach(e=>{e.style.opacity=l;e.style.visibility=l>0?'visible':'hidden'});g.classList.toggle('days-on',u>.9)};
const move=()=>{if(!sp||!on())return;const b=box(),v=Math.max(0,Math.min(TOP,(scrollY-b.top)/b.step));sp.hero(cl(scrollY,b.top-b.intro,b.top));sp.set(still?Math.round(v):v);clearTimeout(idle);idle=setTimeout(()=>{if(!drag)sp.set(Math.round(v))},130)};
addEventListener('scroll',move,{passive:true});addEventListener('resize',move);
const flat=()=>{$('.spin').classList.add('off');$('.sheet').hidden=false};
const cal=o=>{$('.sheet').hidden=!o;$(o?'[data-close]':'[data-cal]').focus({preventScroll:true})};
async function start(){const c=$('canvas');info(0);paint(0);
  try{const{spin}=await import('./scene/spin.js');sp=await spin(c,{onDay:info,onFrame:paint,still});c.parentNode.classList.add('ready');move()}catch(e){console.warn(e);return flat()}
  c.addEventListener('webglcontextlost',()=>{sp?.stop();sp=null;flat()});
  c.addEventListener('pointerdown',e=>{const b=box();if(scrollY<b.top-40)return;drag={x:e.clientX,s:Math.max(scrollY,b.top),moved:false,id:e.pointerId}});
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();if(e.pointerType==='mouse')sp?.look((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);if(!drag)return;const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)>7){drag.moved=true;c.setPointerCapture(drag.id);c.parentNode.classList.add('drag')}
    if(drag.moved){const b=box();scrollTo({top:Math.max(b.top,Math.min(b.top+TOP*b.step,drag.s-dx/(phone()?85:150)*b.step)),behavior:'instant'})}});
  const up=e=>{if(!drag)return;const d=drag;drag=null;c.parentNode.classList.remove('drag');if(d.moved){const b=box();goDay(Math.round((scrollY-b.top)/b.step))}else if(e.type==='pointerup'&&sp){const i=sp.pick(e);if(i<0)return;i===at?$('.info .btn').click():goDay(i)}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)}
addEventListener('keydown',e=>{if(!on()||!sp)return;if(e.key==='Escape'&&!$('.sheet').hidden)return cal(false);if(e.target.id==='day'||/TEXTAREA|INPUT/.test(e.target.tagName)||!$('.sheet').hidden)return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,b=box();if(d&&scrollY<b.top+TOP*b.step+300){e.preventDefault();goDay(scrollY<b.top-40?0:at+d)}});
home.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('days' in d)sp?goDay(0):$('.sheet').scrollIntoView();else if('cal' in d)cal(true);else if('close' in d)cal(false);
  else if(d.row){if(sp){cal(false);goDay(+d.row-1,false)}else{const o=document.createElement('button');o.dataset.day=d.row;home.append(o);o.click();o.remove()}}});
home.addEventListener('click',e=>{if(e.target.closest('[data-day]'))window.COURSE_SITE.leftAt=scrollY},true);
home.addEventListener('input',e=>{if(e.target.id==='day')goDay(e.target.value-1,false)});
// Load the 3D files only when someone is on the homepage.
let begun=false;const begin=()=>{if(!begun&&on()){begun=true;start()}else if(begun)requestAnimationFrame(()=>{info(at);move()})};
begin();new MutationObserver(begin).observe(document.body,{attributeFilter:['class']});
}
