// Questions the page marks by itself, build steps with hints, and written tasks scored point by point.
// Lessons describe them (see the notes at the top of lessons.js); app.js supplies where answers are kept and who marks writing.
window.QUIZ=(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\n/g,'<br>');
let H; // {find(key)->question, get(key)->answer, set(key,answer), mark(key,text), copy(key), own}
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
// The same question always shows its options in the same shuffled order. Lessons put the right option first.
const mix=(n,seed)=>{let h=hash(seed),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=(h>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KIND={choice:'Choose one',predict:'Predict the result',fault:'Find the fault',match:'Match each one',order:'Put these in order',num:'Work it out',paste:'Check your work'};
const MARKED=['choice','predict','fault','match','order','num','paste'];
const good=t=>`<p class="fb ok"><b>Right.</b> ${md(t)}</p>`,bad=t=>`<p class="fb no"><b>Not quite.</b> ${md(t)}</p>`;
const startOrder=(q,key)=>{let a=mix(q.items.length,key);if(a.every((x,i)=>x===i))a.push(a.shift());return a};
const show=k=>`<button class="btn" data-qa="show">Show the answer</button>`;
function inner(key,q){const s=H.get(key)||{},id='q-'+key.replace(/\W/g,'-');let h='';
  if(q.t==='step')return`<label class="tick stp"><input type="checkbox" id="${id}" data-qa="step" ${s.ok?'checked':''}><span>${md(q.do)}</span></label>${q.code?`<div class="cp"><pre tabindex="0"><code>${esc(q.code)}</code></pre><button class="btn" data-qa="copycode">Copy</button></div>`:''}${q.see?`<p class="see"><b>You should see:</b> ${md(q.see)}</p>`:''}${q.hints?q.hints.slice(0,s.h||0).map((x,i)=>`<p class="hint"><b>Hint ${i+1}.</b> ${md(x)}</p>`).join('')+((s.h||0)<q.hints.length?`<button class="btn" data-qa="hint">${s.h?'Another hint':'Stuck? Get a hint'}</button>`:''):''}${q.more?`<details class="wy"${s.w?' open':''}><summary>Why this step?</summary><p>${md(q.more)}</p></details>`:''}${help(s,id)}`;
  if(q.t==='write')return write(key,q,s,id);
  const head=`<p class="kind">${q.kind||KIND[q.t]}</p><p class="ask">${md(q.q)}</p>${q.code?`<pre tabindex="0"><code>${esc(q.code)}</code></pre>`:''}`;
  if(q.t==='choice'||q.t==='predict'||q.t==='fault'){const F=q.t==='fault',ord=F||q.keep?q.o.map((_,i)=>i):mix(q.o.length,key),right=F?q.k:0,p=s.p||[],last=p.at(-1);
    return head+`<div class="opts${F?' lines':''}">${ord.map((i,n)=>{const c=p.includes(i)?i===right?'yes':'nope':'';return`<button class="opt ${c}" data-qa="pick" data-i="${i}" ${s.ok||p.includes(i)?'disabled':''}>${F?`<i>${n+1}</i>${q.wrap?`<span>${md(q.o[i][0])}</span>`:`<code>${esc(q.o[i][0])||' '}</code>`}`:`<i>${'ABCDEF'[n]}</i><span>${md(q.o[i][0])}</span>`}</button>`}).join('')}</div>`
      +(p.length?s.ok?good(q.o[right][1]):bad(q.o[last][1]||'Look again.')+'<p class="again">Choose again.</p>':'')}
  if(q.t==='match'){const v=s.v||[],c=s.c||[];
    h=q.items.map(([x,k,why],i)=>{const m=c[i]==null?'':c[i]===k?'yes':'nope';return`<div class="mt ${m}"><label for="${id}-${i}">${md(x)}</label><select id="${id}-${i}" data-qa="sel" data-i="${i}" ${s.ok||m==='yes'?'disabled':''}><option value="">Choose</option>${q.to.map((o,j)=>`<option value="${j}" ${v[i]===j?'selected':''}>${esc(o)}</option>`).join('')}</select>${m==='nope'&&v[i]===c[i]?`<p class="fb no">${md(why)}</p>`:''}</div>`}).join('');
    const n=c.filter((x,i)=>x===q.items[i][1]).length;
    return head+h+(s.ok?good(s.shown?'Those are the answers. Read them once more.':q.why||'All of them.'):`${c.length?`<p class="fb no"><b>${n} of ${q.items.length} right.</b> Change the others, then check again.</p>`:''}<button class="btn main" data-qa="check">Check</button>${s.n>1?show():''}`)}
  if(q.t==='order'){const v=s.v||startOrder(q,key),c=s.c;
    h=`<ol class="ord">${v.map((x,i)=>`<li class="${c?(c[i]===i?'yes':c[i]===x?'nope':''):''}"><span>${md(q.items[x])}</span>${s.ok?'':`<button class="mv" data-qa="up" data-i="${i}" ${i?'':'disabled'} aria-label="Move up: ${esc(q.items[x])}">↑</button><button class="mv" data-qa="dn" data-i="${i}" ${i<v.length-1?'':'disabled'} aria-label="Move down: ${esc(q.items[x])}">↓</button>`}</li>`).join('')}</ol>`;
    return head+h+(s.ok?good(q.why):`${c?bad(`${c.filter((x,i)=>x===i).length} of ${v.length} were in the right place. ${q.tip||''}`):''}<button class="btn main" data-qa="check">Check the order</button>${s.n>1?show():''}`)}
  if(q.t==='num'){return head+`<div class="nm"><label for="${id}">${esc(q.unit?`Your answer (${q.unit})`:'Your answer')}</label><input type="text" inputmode="decimal" id="${id}" value="${esc(s.v??'')}" ${s.ok?'disabled':''}></div>`+(s.ok?good(q.how):`${s.fb?bad(s.fb):''}<button class="btn main" data-qa="check">Check</button>${s.n>1?show():''}`)}
  if(q.t==='paste')return head+(s.ok?good(q.ok):`<label for="${id}">Paste it here</label><textarea id="${id}" class="code" spellcheck="false" placeholder="${esc(q.ph||'')}"></textarea>${s.fb?bad(s.fb):''}<button class="btn main" data-qa="check">Check it</button><p class="note">Checked on this page, not sent or saved.</p>`);
  return''}
// Help with one step, in the student's own words. The last question and answer stay with the step.
const help=(s,id)=>s.hq==null?`<button class="btn" data-qa="ask">Ask about this step</button>`:`<div class="hp"><label for="${id}-ask">What don't you understand?</label><textarea id="${id}-ask" placeholder="Such as: what is a terminal actually doing?">${esc(s.hq)}</textarea><button class="btn main" data-qa="explain">${H.own?'Copy for your AI':'Explain it to me'}</button><button class="btn" data-qa="unask">Close</button><p class="err" data-err aria-live="polite"></p><div data-help aria-live="polite">${s.ha?`<p class="say a">${esc(s.ha)}</p>`:''}</div></div>`;
const PT=['Not there yet','Partly','Got it'];
const sum=t=>t.pts.reduce((a,p)=>a+p.s,0);
function write(key,q,s,id){const tr=s.tries||[],l=tr.at(-1),max=q.points.length*2,box=q.store?H.field(q.store):id;
  return`<p class="kind">${q.kind||'Write'}</p><p class="ask">${md(q.q)}</p>${q.hide?`<p class="len">${esc(q.len)}</p>`:`<div class="pts"><b>${esc(q.len)}. It's marked on:</b><ul>${q.points.map(p=>`<li>${md(p)}</li>`).join('')}</ul></div>`}
  <label for="${box}">${l?'Improve it, then try again':'Your answer'}</label><textarea id="${box}" class="wr${q.code?' code':''}" ${q.code?'spellcheck="false"':''} placeholder="${esc(q.ph||'')}">${esc(H.text(key,q))}</textarea>
  <button class="btn main" data-qa="mark">${H.own?'Copy for marking':l?'Mark my second try'.replace('second',tr.length>1?'next':'second'):'Mark my answer'}</button><p class="err" data-err aria-live="polite"></p>
  <div data-res aria-live="polite">${l?`<p class="goal${sum(l)===max?' won':''}">${tr.length>1?`${sum(l)} of ${max} now. ${sum(tr[0])} of ${max} on your first try.`:`${sum(l)} of ${max}`}</p>${l.pts.map((p,i)=>`<div class="pt s${p.s}"><b>${PT[p.s]}</b><div><strong>${md(q.points[i])}</strong><p>${esc(p.n)}</p></div></div>`).join('')}${l.fix&&sum(l)<max?`<p class="fb no"><b>Fix this first.</b> ${esc(l.fix)}</p>`:''}`:''}
  ${q.strong&&(l||s.copied)?`<details class="strong"><summary>See a strong example</summary><p>${md(q.strong)}</p></details>`:''}</div>`}
const html=(key,q)=>`<div class="q${q.t==='step'?' step':''}" data-q="${esc(key)}">${full(key,q)}</div>`;
// The private app adds a "Not helpful" button through H.flag. Elsewhere the question stands alone.
function full(key,q,open){const h=inner(key,q);return H.flag?H.flag(key,h,open):h}
const redraw=key=>{const o=document.querySelector(`[data-q="${CSS.escape(key)}"]`),q=o&&H.find(key);if(!q)return;const f=document.activeElement,i=f&&o.contains(f)?[f.dataset.qa,f.dataset.i]:null;o.innerHTML=full(key,q,!!o.querySelector('.fd details[open]'));
  if(i){const same=[...o.querySelectorAll(`[data-qa="${i[0]}"]`)].find(x=>x.dataset.i===i[1]&&!x.disabled)||o.querySelector('button:not(:disabled),select:not(:disabled)');if(same)same.focus({preventScroll:true});else{o.tabIndex=-1;o.focus({preventScroll:true})}}};
// first: right on the first go? That decides what comes back tomorrow.
function result(key,s,ok){const n=(s.n||0)+1;H.set(key,{...s,n,ok,first:s.first??ok,at:s.at||Date.now()});redraw(key)}
const num=t=>{const m=String(t).replace(/[$,\s]/g,'').match(/^-?\d*\.?\d+/);return m?+m[0]:NaN};
function check(key,q,o){const s=H.get(key)||{};
  if(q.t==='match'){const v=q.items.map((_,i)=>s.v?.[i]??null);if(v.some(x=>x==null)){let e=o.querySelector('.need');if(!e){e=document.createElement('p');e.className='need err';o.append(e)}e.textContent='Choose an answer for every line first.';return}
    result(key,{...s,v,c:v},v.every((x,i)=>x===q.items[i][1]))}
  if(q.t==='order'){const v=s.v||startOrder(q,key);result(key,{...s,v,c:v},v.every((x,i)=>x===i))}
  if(q.t==='num'){const t=o.querySelector('input').value,x=num(t);if(!Number.isFinite(x)){H.set(key,{...s,v:t,fb:'Type a number, such as 12.5.'});return redraw(key)}
    const ok=Math.abs(x-q.k)<=(q.tol??Math.abs(q.k)*.005+1e-9);result(key,{...s,v:t,fb:ok?'':(q.near||[]).find(([w])=>Math.abs(x-w)<=(q.tol??Math.abs(w)*.005+1e-9))?.[1]||q.tip||'Check each step, then try again.'},ok)}
  if(q.t==='paste'){const t=o.querySelector('textarea').value;if(!t.trim())return;const e=/sk-ant-[\w-]{8}/.test(t)?'That contains a secret key. Remove it, and never paste a key anywhere except the place that needs it.':q.test(t);result(key,{...s,fb:e||''},!e);if(e){const a=document.querySelector(`[data-q="${CSS.escape(key)}"] textarea`);if(a)a.value=t}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-qa]'),o=b?.closest('[data-q]');if(!o||b.tagName!=='BUTTON')return;const key=o.dataset.q,q=H.find(key),s=H.get(key)||{},i=+b.dataset.i;if(!q)return;
  switch(b.dataset.qa){
    case'pick':return result(key,{...s,p:[...(s.p||[]),i]},i===(q.t==='fault'?q.k:0));
    case'up':case'dn':{const v=[...(s.v||startOrder(q,key))],j=b.dataset.qa==='up'?i-1:i+1;[v[i],v[j]]=[v[j],v[i]];H.set(key,{...s,v,c:null});redraw(key);const f=o.querySelector(`[data-qa=${b.dataset.qa}][data-i="${j}"]`);(f&&!f.disabled?f:o.querySelector(`.mv[data-i="${j}"]:not(:disabled)`))?.focus({preventScroll:true});return}
    case'check':return check(key,q,o);
    case'show':{const x={...s,shown:true,ok:true,first:false};if(q.t==='match')x.v=x.c=q.items.map(r=>r[1]);if(q.t==='order')x.v=x.c=q.items.map((_,k)=>k);if(q.t==='num')x.v=String(q.k);H.set(key,x);return redraw(key)}
    case'hint':H.set(key,{...s,h:(s.h||0)+1});return redraw(key);
    case'copycode':return navigator.clipboard.writeText(q.code).then(()=>{b.textContent='Copied'},()=>{b.textContent='Select the text and copy it'});
    case'ask':H.set(key,{...s,hq:''});redraw(key);o.querySelector('.hp textarea')?.focus();return;
    case'unask':{const{hq,ha,...x}=s;H.set(key,x);return redraw(key)}
    case'explain':return H.explain(key,q,o);
    case'mark':return H.mark(key,q,o)}});
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches?.('.wy'))return;const o=d.closest('[data-q]'),s=o&&H.get(o.dataset.q)||{};if(o&&!!s.w!==d.open)H.set(o.dataset.q,{...s,w:d.open})},true);
document.addEventListener('change',e=>{const b=e.target.closest('[data-qa]'),o=b?.closest('[data-q]');if(!o)return;const key=o.dataset.q,q=H.find(key),s=H.get(key)||{};if(!q)return;
  if(b.dataset.qa==='step')H.set(key,{...s,ok:b.checked,at:Date.now()});
  if(b.dataset.qa==='sel'){const v=q.items.map((_,i)=>s.v?.[i]??null);v[b.dataset.i]=b.value===''?null:+b.value;H.set(key,{...s,v});o.querySelector('.need')?.remove()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.nm input'))e.target.closest('[data-q]').querySelector('[data-qa=check]')?.click()});
return{init:h=>{H=h},html,redraw,MARKED,sum,esc,md}})();
