// Learning timer. Runs while a course page is open, on screen and being used, and keeps each day's seconds in this browser.
// In the private app the seconds are kept in its database instead, and a link carries the minutes per day to the owner's dashboard.
// On the website, someone who opens a private #connect link can also have their own minutes per day sent to their own dashboard. Nobody else's time is sent anywhere.
{
const $=i=>document.getElementById(i),SITE=window.COURSE_SITE,IDLE=5*60e3,ASK=[3*60e3,4*36e5],T='aicourse-time:';
const mem={},ls={get(k){try{return localStorage.getItem(k)??mem[k]??null}catch{return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch{}},del(k){delete mem[k];try{localStorage.removeItem(k)}catch{}},
  keys(){try{return[...new Set([...Object.keys(localStorage),...Object.keys(mem)])]}catch{return Object.keys(mem)}}};
const json=k=>{try{return JSON.parse(ls.get(k))}catch{return null}},hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
const me=/^[0-9a-f]{16}$/.test(ls.get('aicourse-device'))?ls.get('aicourse-device'):hex(8),tab=hex(4);ls.set('aicourse-device',me);
const dayOf=t=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const okDays=o=>o&&typeof o==='object'?Object.fromEntries(Object.entries(o).filter(([d,s])=>/^\d{4}-\d\d-\d\d$/.test(d)&&s>0&&s<=86400)):{};

// Time not yet written, by day. Every write reads first, so two open tabs add up instead of overwriting each other.
let wait={},written=0;
const APP=!!SITE.app,rows=()=>[...SITE.api?.S||[]].filter(([k])=>k.startsWith('time-')).map(([k,v])=>[k.slice(5),v]);
const all=()=>APP?Object.fromEntries(rows().map(([k,v])=>[k,okDays(v.days)])):Object.fromEntries(ls.keys().filter(k=>k.startsWith(T)).map(k=>[k.slice(T.length),okDays(json(k))]));
const add=(day,s)=>{wait[day]=(wait[day]||0)+s};
function write(){written=Date.now();if(!Object.keys(wait).length||APP&&!SITE.api.ready())return;const d={...okDays(APP?SITE.api.get('time-'+me).days:json(T+me))};for(const k in wait)d[k]=Math.min(86400,Math.round((d[k]||0)+wait[k]));wait={};APP?SITE.api.save('time-'+me,{days:d}):ls.set(T+me,JSON.stringify(d))}
function days(){const o={...wait};for(const d of Object.values(all()))for(const k in d)o[k]=(o[k]||0)+d[k];return o}
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const say=s=>{const m=Math.floor(s/60),h=Math.floor(m/60);return h?`${h} h${m%60?` ${m%60} min`:''}`:`${m} min`};
const clock=s=>{s=Math.floor(s);const p=n=>String(n).padStart(2,'0');return(s>=3600?`${Math.floor(s/3600)}:${p(Math.floor(s/60)%60)}`:Math.floor(s/60))+':'+p(s%60)};

// Counting. Only the tab used last counts, and a long gap is never counted without asking.
let prev=Date.now(),used=prev,running=false,away=null,sentAt=0;
const use=()=>{used=Date.now();if(ls.get('aicourse-tab')!==tab)ls.set('aicourse-tab',tab)};
for(const e of['pointerdown','pointermove','keydown','input','wheel','scroll','touchstart'])addEventListener(e,use,{passive:true,capture:true});
const should=()=>!document.body.classList.contains('home')&&document.visibilityState==='visible'&&Date.now()-used<IDLE&&ls.get('aicourse-tab')===tab;
function tick(){const now=Date.now(),dt=now-prev;prev=now;const on=should();
  if(running&&dt>=5000){running=false;stop()} // the device slept
  if(on&&!running){const last=+ls.get('aicourse-last'),gap=now-last;if(last&&gap>=ASK[0]&&gap<=ASK[1]){away??={};const d=dayOf(last);away[d]=(away[d]||0)+gap/1000;ask()}}
  if(on&&running&&dt>0&&dt<5000)add(dayOf(now),dt/1000);
  if(on)mark=now;
  if(running&&!on||on&&now-written>(APP?45e3:1e4))stop();
  if(on&&!running)ls.set('aicourse-last',now);
  if(running!==on){running=on;if(!on)send()}
  if(on&&now-sentAt>5*60e3)send();
  show()}
let mark=0;
function stop(){if(mark)ls.set('aicourse-last',mark);write()}
function leave(){if(running){tick();running=false}stop();send();show()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){use();tick()}else leave()});
addEventListener('pagehide',leave);
setInterval(tick,1000);

function ask(){let e=$('away');if(!e){e=document.createElement('div');e.id='away';e.setAttribute('role','status');document.body.append(e)}
  e.innerHTML=`<p>You were away for ${say(sum(away))}. Were you working on the course?</p><button class="btn main" data-away="1">Add ${say(sum(away))}</button><button class="btn" data-away="0">No</button>`}

// The clock sits under the day number in a lesson, and under the heading on the other pages.
function show(){if(document.body.classList.contains('home'))return;let e=$('clock');if(!e){e=document.createElement('div');e.id='clock';e.innerHTML='<b role="timer"></b><span></span>'}
  const home=document.body.dataset.view==='today'?$('vessel'):document.querySelector('.top>div');if(e.parentNode!==home)home.append(e);
  const d=days(),t=d[dayOf(Date.now())]||0,put=(n,s)=>{if(n.textContent!==s)n.textContent=s};
  e.classList.toggle('on',running);put(e.firstChild,clock(t));put(e.lastChild,`today${running?'':', paused'}. ${say(sum(d))} in total`)}

// A private link looks like #connect=<address and code>. It is taken off the address straight away, and nothing is sent until the visitor agrees.
let offer=null,note='';
function readLink(){if(APP)return;const m=/^#connect=([\w-]+)$/.exec(location.hash);if(!m)return;let v;try{v=JSON.parse(atob(m[1].replaceAll('-','+').replaceAll('_','/')))}catch{}
  let u;try{u=new URL(v.u)}catch{}
  const good=u&&(u.protocol==='https:'||['localhost','127.0.0.1'].includes(u.hostname))&&/^[0-9a-f]{64}$/.test(v.k);
  offer=good?{u:u.href,k:v.k}:null;note=good?'':'That link is incomplete. Copy it again from your dashboard.';history.replaceState(null,'','#log')}
readLink();addEventListener('hashchange',readLink);
const link=()=>APP?null:json('aicourse-link'),saveLink=l=>ls.set('aicourse-link',JSON.stringify(l));
let busy=false;
// Private app: minutes for each day, on a link to the dashboard. The app's own browsers count as one, and time brought from the website keeps its own id.
function trip(){const from=dayOf(Date.now()-89*864e5),s={};if(running)write();for(const[k,v]of rows()){const id=v.site?k:'00000000000000aa',o=s[id]??={},d=okDays(v.days);for(const x in d)if(x>=from)o[x]=(o[x]||0)+d[x]}
  const out={};for(const id in s){const r={};for(const x in s[id]){const m=Math.floor(s[id][x]/60);if(m)r[x]=m}if(Object.keys(r).length)out[id]=r}
  return Object.keys(out).length?SITE.dash+'/projects#course='+btoa(JSON.stringify(out)).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''):''}
const tripHTML=()=>{const u=trip();return u?`<a class="btn main link" data-trip href="${esc(u)}" target="_blank" rel="noopener">Add to my Life dashboard</a>`:''};
for(const e of['pointerdown','keydown'])document.addEventListener(e,x=>{const a=x.target.closest?.('[data-trip]');if(a)a.href=trip()||a.href},true);
async function send(force){const l=link();if(!l||busy||l.bad&&!force)return;const from=dayOf(Date.now()-89*864e5),out={};
  for(const[id,d]of Object.entries(all())){if(!/^[0-9a-f]{16}$/.test(id))continue;const r={};for(const k in d){const m=Math.floor(d[k]/60);if(m&&k>=from)r[k]=m}if(Object.keys(r).length)out[id]=r}
  const text=JSON.stringify(out);if(text===l.sent&&!force)return;busy=true;sentAt=Date.now();
  try{const r=await fetch(l.u,{method:'POST',body:JSON.stringify({key:l.k,days:out}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}),now=link();
    if(now&&now.k===l.k)saveLink(r.ok?{u:l.u,k:l.k,sent:text,at:Date.now()}:{...now,bad:r.status===401,late:r.status!==401})}
  catch{const now=link();if(now&&now.k===l.k)saveLink({...now,late:true})}
  busy=false;if(document.body.dataset.view==='log')panel()}

// The Log page: total, each day, and the connection if there is one.
function panel(){const main=$('main');let e=$('timelog');if(!e){e=document.createElement('section');e.id='timelog'}if(main.firstChild!==e)main.prepend(e);
  const d=days(),list=Object.entries(d).filter(x=>x[1]>=60).sort((a,b)=>a[0]<b[0]?1:-1),top=Math.max(1,...list.map(x=>x[1])),l=link(),host=x=>`<b>${esc(new URL(x.u).host)}</b>`;
  const when=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}),row=([k,s])=>`<li><span>${when(k)}</span><i style="width:${Math.max(2,s/top*100)}%"></i><b>${say(s)}</b></li>`;
  e.innerHTML=(offer?`<div class="box"><p>Send the time you spend here to ${host(offer)}? It sends only the minutes for each day, never what you write.</p><button class="btn main" data-link="yes">Connect</button><button class="btn" data-link="no">Not now</button></div>`:'')
    +(note?`<p class="err" role="status">${esc(note)}</p>`:'')
    +`<h2>Time spent learning</h2><p class="big">${say(sum(d))}</p>${list.length?`<ol class="hours">${list.slice(0,7).map(row).join('')}</ol>${list.length>7?`<details><summary>Earlier days</summary><ol class="hours">${list.slice(7).map(row).join('')}</ol></details>`:''}`:''}<p class="note">The timer runs while you use the course pages. It pauses when you leave, or after five minutes without a tap or scroll. If you come back within four hours, it asks whether to add the time you were away.</p>`
    +(APP&&tripHTML()?`<h3>Send it to your Life dashboard</h3><p>This opens your dashboard with your minutes for each day. Press Add there and it logs only the time it doesn't have yet, so once at the end of each day is enough.</p>${tripHTML()}`:'')
    +(l&&!offer?`<h3>Connected to your dashboard</h3><p>${l.bad?`${host(l)} no longer accepts this link. Make a new one there and open it here.`:l.late?`${host(l)} couldn't be reached. Your time is safe here and will be sent later.`:l.at?`Your time is sent to ${host(l)}. Last sent ${new Date(l.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}, ${when(dayOf(l.at))}.`:`Sending your time to ${host(l)}.`}</p><button class="btn" data-link="now">Send now</button><button class="btn" data-link="off">Disconnect</button>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-away],[data-link]');if(!b)return;
  if(b.dataset.away){if(b.dataset.away==='1'){for(const k in away)add(k,away[k]);write();send()}away=null;$('away').remove();show();if($('timelog'))panel();return}
  const v=b.dataset.link;note='';if(v==='yes'){saveLink({u:offer.u,k:offer.k});offer=null;write();send(true)}if(v==='no')offer=null;if(v==='off')ls.del('aicourse-link');if(v==='now'){write();send(true)}panel()});

// Joins the course pages.
const after=SITE.after,paint=SITE.paint;
SITE.after=v=>{after(v);use();if(v==='log')panel();show()};
SITE.paint=()=>{paint();const n=SITE.api.day(),g=$('finish')?.querySelector('.goal');if(g&&SITE.api.isDone(n)&&!$('spent')){const s=document.createElement('span'),end=PLAN.every((_,i)=>SITE.api.isDone(i+1));s.id='spent';s.textContent=` You've spent ${say(sum(days()))} ${end?'on the whole course':'learning so far'}.`;g.append(s);if(APP)g.insertAdjacentHTML('afterend',tripHTML())}};
SITE.time=()=>{write();return all()};
SITE.addTime=o=>{for(const id in o)if(/^[0-9a-f]{16}$/.test(id)){const d={...okDays(APP?SITE.api.get('time-'+id).days:json(T+id))},n=okDays(o[id]);for(const k in n)d[k]=Math.max(d[k]||0,n[k]);APP?SITE.api.save('time-'+id,{days:d,site:true}):ls.set(T+id,JSON.stringify(d))}};
}
