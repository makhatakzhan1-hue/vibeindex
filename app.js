const $=id=>document.getElementById(id);
const paths={
 compass:'<circle cx="12" cy="12" r="9.6"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
 bookmark:'<path d="M5.3 5a2 2 0 0 1 2-2h9.4a2 2 0 0 1 2 2v16L12 16.6 5.3 21z"/>',
 moon:'<path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 site:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M3 9h18M8 9v11"/>',
 code:'<path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/>',
 pen:'<path d="m12 5 7 7-3 8-13 1 1-13zM3 21l6-6M12 5l3-3 7 7-3 3"/><circle cx="10.5" cy="13.5" r="2"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
 sort:'<path d="M4 6h16M4 12h11M4 18h6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 star:'<path d="m12 2 3.1 6.4 7 1-5.1 4.9 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-4.9 7-1z"/>',
 fork:'<circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M6 7.5v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2M12 12.5v4"/>'
};
function icon(name,size=18){return `<svg aria-hidden="true" class="ico-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" fill="none">${paths[name]}</svg>`}
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon,e.dataset.icon==='search'?21:18));
const categories=['All tools','Website builders','Coding agents','Design','Resources'];
$('categories').innerHTML=categories.map((c,i)=>`<button data-index="${i}">${icon(['grid','site','code','pen','book'][i],17)}${c}</button>`).join('');
let saved=new Set(), savedOnly=false, category=0, selected, dark=false;
try{saved=new Set(JSON.parse(localStorage.getItem('vibe-bookmarks')||'[]').filter(s=>projects.some(p=>p.slug===s)));dark=localStorage.getItem('vibe-dark')==='true'}catch{}
function theme(){
 document.documentElement.classList.toggle('dark',dark);
 $('theme').innerHTML=icon(dark?'sun':'moon',21);
 $('theme').title='Switch to '+(dark?'light':'dark')+' mode';
 $('theme').setAttribute('aria-label',$('theme').title);
}
$('theme').onclick=()=>{dark=!dark;theme();try{localStorage.setItem('vibe-dark',dark)}catch{}};
theme();
function number(n){return n<1000?String(n):+(n/1000).toFixed(1)+'k'}
function stats(p,full=false){
 const display=n=>full?n.toLocaleString('en-US'):number(n);
 return `<div class="meta"><div class="stats"><span aria-label="${p.stars} stars">${icon('star',17)}${display(p.stars)}</span><span aria-label="${p.forks} forks">${icon('fork',16)}${display(p.forks)}</span></div><span class="tag c${categories.indexOf(p.category)}">${p.category}</span></div>`
}
function logo(p){return `<img src="${p.icon}" alt="">`}
function card(p){
 const isSaved=saved.has(p.slug),action=(isSaved?'Remove from saved':'Save')+' — '+p.name;
 return `<article data-id="${p.slug}"><div class="top">${logo(p)}<div><h3><button class="open">${p.name}</button></h3><span class="owner">${p.owner}</span></div><button class="save" aria-pressed="${isSaved}" aria-label="${action}" title="${action}">${icon('bookmark',21)}</button></div><p>${p.description}</p>${stats(p)}</article>`;
}
function render(){
 const q=$('query').value.trim().toLowerCase();
 $('clear').hidden=!$('query').value;
 document.querySelector('kbd').hidden=!$('clear').hidden;
 $('count').textContent=saved.size;
 $('saved').setAttribute('aria-pressed',savedOnly);
 $('explore').setAttribute('aria-pressed',!savedOnly);
 Array.from($('categories').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===category));
 const list=projects.filter(p=>{
 const search=[p.name,p.owner,p.slug,p.description,p.language,p.category,p.guide].join(' ').toLowerCase();
 return (!savedOnly||saved.has(p.slug))&&(!category||p.category===categories[category])&&q.split(/\s+/).every(word=>search.includes(word))
 });
 const sort=$('sort').value;
 list.sort((a,b)=>sort==='alpha'?a.name.localeCompare(b.name):b[sort]-a[sort]);
 $('result').textContent=list.length+(savedOnly?' saved':'')+' tools';
 $('cards').innerHTML=list.map(card).join('');
 $('empty').hidden=!!list.length;
 const none=savedOnly&&!saved.size;
 $('empty').querySelector('h2').textContent=none?'No saved tools yet':'No matching tools';
 $('empty').querySelector('p').textContent=none?'Bookmark a project to keep it in this browser.':'Try another keyword or category.';
}
function toggle(p){
 if(saved.has(p.slug))saved.delete(p.slug);else saved.add(p.slug);
 try{localStorage.setItem('vibe-bookmarks',JSON.stringify([...saved]))}catch{}
 render()
}
function detail(p){
 selected=p;
 $('detail').innerHTML=`<div class="top">${logo(p)}<div><h2 id="dialogTitle">${p.name}</h2><span class="owner">${p.owner} / ${p.slug}</span></div></div><p>${p.description}</p>${stats(p,true)}<h3>Getting started</h3><p>${p.guide}</p><div class="actions"><a class="primary" href="https://github.com/${p.owner}/${p.slug}" target="_blank" rel="noopener noreferrer">View on GitHub</a><button id="keep" aria-pressed="${saved.has(p.slug)}">${icon('bookmark')}${saved.has(p.slug)?'Saved':'Save'}</button></div>`;
 $('keep').onclick=()=>{toggle(p);detail(p);$('keep').focus()};
 if(!$('dialog').open)$('dialog').showModal()
}
$('cards').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const slug=b.closest('article').dataset.id;
 const p=projects.find(p=>p.slug===slug);
 if(b.classList.contains('save')){
 toggle(p);
 (document.querySelector('[data-id="'+slug+'"] .save')||$('saved')).focus({preventScroll:true})
 }else detail(p)
};
$('categories').onclick=e=>{const b=e.target.closest('button');if(b){category=Number(b.dataset.index);render()}};
function view(only){savedOnly=only;category=0;$('query').value='';render()}
$('explore').onclick=$('reset').onclick=()=>view(false);
$('saved').onclick=()=>view(true);
$('query').oninput=render;
$('sort').onchange=render;
$('clear').onclick=()=>{$('query').value='';render();$('query').focus()};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!$('dialog').open&&document.activeElement!==$('query')){e.preventDefault();$('query').focus()}});
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog')){const b=$('dialog').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('dialog').close()}};
$('dialog').onclose=()=>{if(selected)(document.querySelector('[data-id="'+selected.slug+'"] .open')||$('saved')).focus({preventScroll:true});selected=null};
$('about').onclick=()=>{
 $('detail').innerHTML='<h2 id="dialogTitle">How projects are selected</h2><p>VibeIndex includes 18 public GitHub projects for building websites with AI. We started with the <a class="textlink" target="_blank" rel="noopener" href="https://github.com/topics/vibe-coding?o=desc&s=stars">vibe-coding topic</a> and added tools for particular tasks, such as turning a screenshot into code.</p><p>The default order uses GitHub stars from December 17, 2026. Open a project for its exact counts from that day, then visit GitHub for current numbers.</p><p>Bookmarks stay in this browser. Some tools require a model subscription or API key.</p>';
 $('dialog').showModal()
};
render();

