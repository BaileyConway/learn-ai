// The course's design and pages. app.js calls these. Both the public website and the private app use this file; private.js adds what only the app has.
{
const $=i=>document.getElementById(i);
const PARTS=n=>SITE.api.steps(n),DONE={recall:'Finish recall',learn:'Finish learning',build:'Finish this part',explain:'Finish explaining'};
// The day number fills like water: a wavy line, level 0 to 100.
const wave=v=>{const p=[];for(let i=0;i<=36;i++)p.push(`${(i/.36).toFixed(1)}% ${(100-v+(v>0&&v<100?Math.sin(i/9*Math.PI)*2.2:0)).toFixed(2)}%`);return`polygon(${p.join(',')},100% 101%,0% 101%)`};
function water(n,v,text){const e=$('vessel');if(e.dataset.n!=n){e.dataset.n=n;e.innerHTML=`<div aria-hidden="true" class="${n>9?'two':''}"><span>${n}</span><span></span></div><p></p>`;const w=e.querySelectorAll('span')[1];w.textContent=n;w.style.clipPath=wave(v);}
  e.querySelectorAll('span')[1].style.clipPath=wave(v);e.querySelector('p').textContent=text}
let open=null,openDay=0,fresh='';
const SITE=window.COURSE_SITE={
title:'Learn AI by doing client work',
sub:'A free 25-day course. Solve real business cases by building AI assistants, websites, apps and agents.',
homeY:0,
show(home){const b=document.body;if(b.classList.contains('home')&&!home)SITE.homeY=SITE.leftAt??scrollY;SITE.leftAt=undefined;b.classList.toggle('home',home)},
keepHTML:field=>`<section><h2>Save a copy</h2><p>Copy your progress and keep it somewhere safe, such as a note. It includes everything you've written here.</p><button class="btn main" id="backup">Copy my progress</button></section><section><h2>Restore a copy</h2><p>This replaces any matching progress in this browser.</p>${field('f-restore','Paste your saved copy','')}<button class="btn" id="restore">Restore</button><p class="err" id="restoreerr" aria-live="polite"></p></section>`,
bar(v){const got=v.filter(x=>x[1]!=null),best=got.length?Math.max(...got.map(x=>x[1])):0;return`<div class="meter${best===3?' full':''}" role="img" aria-label="${got.length?`Best score ${best} of 3`:'Not tested yet'}"><i style="width:${best/3*100}%"></i></div>`},
planHTML(){const{isDone,current,GATES,esc}=SITE.api,now=current();
  return`<section class="plain"><p>Three hours finishes a day. If you have more time, start the next one: nothing here waits for tomorrow except your real clients' replies. The focus days (4, 7, 11, 14, 16 and 22) are a change of pace between builds.</p></section>`+WEEKS.map(([t,a,b])=>`<section class="plain"><h2>${esc(t)}</h2><ol class="cal list">${PLAN.slice(a-1,b).map((p,i)=>{const n=a+i,d=isDone(n);return`<li class="${MILES.includes(n)?'m ':''}${d?'done ':''}${n===now&&!d?'now':''}"><button data-day="${n}"><b>${n}</b><span>${esc(p[0])}<small>${d?'Finished':n===now?'Up next':LESSONS[n]?esc(levelText(n)):'Outline only for now'}</small></span></button></li>`}).join('')}</ol></section>`).join('')+`<section class="plain"><h2>Five levels</h2><p>Each level relies on the one below it. Judgement and business aren't levels, because you need both from the start.</p><ol class="lv">${LEVELS.map(([t,x,c,u,d],i)=>`<li><b>${i+1}</b><h3>${esc(t)}</h3><p>${esc(x)}</p><p class="note">Optional: <a href="${u}" target="_blank" rel="noopener">${esc(c)}</a>. ${esc(d)}</p></li>`).join('')}</ol></section>`},
after(v){document.body.dataset.view=v;$('case').hidden=v!=='today';
  if(v!=='today')return;const n=SITE.api.day();const c=$('case');c.src=`img/day-${n}.webp`;c.alt='';
  SITE.top(n);
  const fin=SITE.api.isDone(n);water(n,fin?100:0,fin?'Finished':'');if($('tick-'+PARTS(n)[0]))deck(n);SITE.paint()},
top(n){
  $('title').textContent=PLAN[n-1][0];
  $('sub').innerHTML=`<b>Day ${n}<span id="count"></span></b><span>${levelText(n)}</span><span class="more">You make: ${SITE.api.esc(PLAN[n-1][1])}. You learn: ${SITE.api.esc(PLAN[n-1][2])}.${LESSONS[n]?.parts?` About ${SITE.api.say(LESSONS[n].parts.reduce((a,p)=>a+p.mins,0))}.`:''}</span>`;},
paint(){const dk=$('deck');if(!dk||!$('finish'))return;const n=SITE.api.day(),d=SITE.api.get('day-'+n),P=PARTS(n),N=P.length,k=P.filter(p=>d[p]).length,done=SITE.api.isDone(n);
  if(!$('count'))SITE.top(n);const redo=done&&k<N;$('count').textContent=redo?`, ${k} of ${N} new parts done`:done?', finished':`, ${k} of ${N} parts done`;water(n,done&&!redo?100:k/N*100,redo?`${k} of ${N} new parts done`:done?'Finished':k===N?'All parts done':`${k} of ${N} parts done`);
  for(const s of dk.querySelectorAll('.s')){const p=s.dataset.part,o=open===p,ok=!!d[p];if(p==='tutor'){s.hidden=!s.querySelector('#tutorslot').childElementCount}
    s.classList.toggle('on',o);s.classList.toggle('ok',ok);s.classList.toggle('new',fresh===p);const b=s.querySelector('.bar');b.setAttribute('aria-expanded',o);b.querySelector('span').innerHTML=ok?'Done<i class="tk"></i>':s.dataset.mins;s.querySelector('.in').hidden=!o;
    const f=s.querySelector('[data-finish]');if(f){f.textContent=ok?'Go to the next part':p===P.at(-1)?done?'Finish the new parts':`Finish day ${n}`:DONE[p]||'Finish this part';s.querySelector('[data-undo]').hidden=!ok}}
  const f=$('finish');f.hidden=k<N&&!(done&&!redo);f.classList.toggle('fin',done)}};

// Turns the lesson's sections into five cards, one open at a time, with the extras as closed panels underneath.
function deck(n){
  const main=$('main'),L=LESSONS[n],d=SITE.api.get('day-'+n),dk=document.createElement('div'),into={};dk.id='deck';
  if(openDay!==n){openDay=n;open=PARTS(n).find(p=>!d[p])||null;fresh=''}
  const card=(p,title,mins)=>{const s=document.createElement('section');s.className='s'+(PARTS(n).includes(p)?'':' extra');s.dataset.part=p;s.dataset.mins=mins;s.innerHTML=`<h2><button class="bar" data-open="${p}" aria-controls="in-${p}">${title}<span></span></button></h2><div class="in" id="in-${p}"></div>`;into[p]=s.lastElementChild;return s};
  const secs=[...main.children];main.append(dk);const find=q=>secs.find(s=>s.querySelector(q)||s.matches(q));
  const fill=(p,s,title)=>{const h=s.querySelector('h2'),m=s.querySelector('.mins'),c=card(p,title||h.textContent,m?m.textContent.split('.')[0].replace(/,.*/,''):'');if(m&&m.textContent.includes('. '))m.textContent=m.textContent.split('. ').slice(1).join('. ');else m?.remove();h.remove();into[p].append(...s.childNodes);if(s.id){c.id=s.id}s.remove();dk.append(c);return c};
  for(const p of PARTS(n)){fill(p,find('#tick-'+p));$('tick-'+p).closest('label').hidden=true}
  const test=$('test');if(test&&!L.parts)into[L.test.first?'recall':'build'].append(test);
  for(const q of L.parts?[]:['[data-copy=client],#client','#runbench']){const s=find(q);if(s)into.build.append(s)}
  for(const p of PARTS(n))into[p].insertAdjacentHTML('beforeend',`<div class="end"><button class="btn main" data-finish="${p}"></button><button class="btn" data-undo="${p}">Mark as not done</button></div>`);
  dk.append($('finish'));
  const t=card('tutor','Stuck? Ask a tutor','');into.tutor.append($('tutorslot'));dk.append(t);
  fill('real',find('#f-real-'+n));fill('stretch',find('#stretch'))}

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const go=e=>e&&scrollTo({top:e.getBoundingClientRect().top+scrollY-(innerWidth<=760?$('vessel').offsetHeight+12:20),behavior:calm?'instant':'smooth'});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{open:o,finish:f,undo:u}=b.dataset;
  if(o){open=open===o?null:o;fresh='';SITE.paint();if(open)go(b.closest('.s'))}
  else if(f){const c=$('tick-'+f);if(!c.checked){c.checked=true;fresh=f;c.dispatchEvent(new Event('change',{bubbles:true}))}
    const d=SITE.api.get('day-'+SITE.api.day());open=PARTS(SITE.api.day()).find(p=>!d[p])||null;
    if(!open&&$('done')&&!$('done').disabled)$('done').click();SITE.paint();
    const next=open?document.querySelector(`.s[data-part=${open}]`):$('finish');go(next);(next.querySelector('.bar')||next.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}
  else if(u){const c=$('tick-'+u);c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))}
});
// Runs before app.js's own handler, so the stretch panel is open when the page scrolls to it.
document.addEventListener('click',e=>{if(e.target.closest('#tostretch')){open='stretch';SITE.paint()}if(e.target.closest('#undo'))open=PARTS(SITE.api.day()).at(-1)},true);
}
