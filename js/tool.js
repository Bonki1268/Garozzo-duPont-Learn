{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const su=s=>esc(s).replace(/[♣♠♥♦]/g,m=>`<span class="s${'♥♦'.includes(m)?' r':''}">${m}\ufe0e</span>`);
const chip=(b,c='')=>`<span class="bid ${c}">${su(b)}</span>`;
let st={ri:Math.max(0,R.findIndex(r=>r.s==='1♦–1♠–2♣')),path:[]};
try{const v=JSON.parse(localStorage.getItem('gdp-ex')||'null');if(v&&R[v.ri])st=v}catch(e){}
const nodeAt=(ri,path)=>{let n={c:R[ri].c};for(const i of path){n=n.c[i];if(!n)return null}return n};
if(!nodeAt(st.ri,st.path))st.path=[];
const save=()=>{try{localStorage.setItem('gdp-ex',JSON.stringify(st))}catch(e){}};
function render(){
  const r=R[st.ri];let n={c:r.c},bids=r.s.split('–'),last=null;
  for(const i of st.path){n=n.c[i];bids.push(n.b);last=n}
  $('#auction').innerHTML=bids.map((b,i)=>chip(b,i===bids.length-1?'now':'')).join('<span class="arrow" aria-hidden="true">›</span>');
  $('#here').innerHTML=last?`${su(last.m)}<small>${esc(r.g)} · ${su(r.s)}${r.n?'（'+su(r.n)+'）':''}</small>`:`${su(r.n||r.s)}<small>${esc(r.g)} · 下一步可能的叫品</small>`;
  $('#back').disabled=!st.path.length;$('#reset').disabled=!st.path.length;
  $('#opts').innerHTML=n.c.length?n.c.map((o,i)=>o.c.length
    ?`<li><button class="opt" type="button" data-i="${i}">${chip(o.b||'—')}<span>${su(o.m)}</span><span class="more">${o.c.length} 個後續 ›</span></button></li>`
    :`<li><div class="opt leaf">${chip(o.b||'—')}<span>${su(o.m)}</span><span class="more"></span></div></li>`).join('')
    :'<li><div class="opt leaf"><span></span><span>這裡已是這棵樹的最後一層。</span><span></span></div></li>';
  document.querySelectorAll('.rb').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ri===st.ri));
  save();
}
function roots(){
  const g={};R.forEach((r,i)=>(g[r.g]=g[r.g]||[]).push(i));
  $('#roots').innerHTML=Object.entries(g).map(([k,v])=>`<div class="grp"><h3>${su(k)}</h3><div>${v.map(i=>`<button class="rb" type="button" data-ri="${i}" aria-pressed="false" title="${esc(R[i].n)}"><span class="seqc">${R[i].s.split('–').map(b=>chip(b)).join('')}</span></button>`).join('')}</div></div>`).join('');
}
const IDX=[];
R.forEach((r,ri)=>{const walk=(ns,path,bids)=>ns.forEach((n,i)=>{const p=path.concat(i),b=bids.concat(n.b);IDX.push({ri,path:p,bids:b,m:n.m});walk(n.c,p,b)});IDX.push({ri,path:[],bids:r.s.split('–'),m:r.n});walk(r.c,[],r.s.split('–'))});
const comp=s=>s.replace(/[\s–\-]/g,'').replace(/NT/g,'N');
function norm(q){q=q.trim();if(/^[1-7cdhsnt\s\-–♣♦♥♠\/／]+$/i.test(q)){return{bid:comp(q.toUpperCase().replace(/C/g,'♣').replace(/D/g,'♦').replace(/H/g,'♥').replace(/S/g,'♠').replace(/T/g,''))}}return{text:q.toLowerCase()}}
function search(q){
  const box=$('#roots');if(!q.trim()){roots();
try{const h=decodeURIComponent(location.hash.slice(1));if(h){openPath(JSON.parse(h));history.replaceState(null,'',location.pathname)}}catch(e){}
render();return}
  const k=norm(q);let hits=IDX.filter(x=>k.bid?comp(x.bids.join('')).startsWith(k.bid):(x.bids.join('–')+' '+x.m).toLowerCase().includes(k.text));
  hits=hits.slice(0,40);
  box.innerHTML=hits.length?`<div class="res">${hits.map((h,i)=>`<button type="button" data-h="${i}">${h.bids.map(b=>chip(b)).join('')}<small>${su(h.m||R[h.ri].n||'')}</small></button>`).join('')}</div>`:'<p class="empty">找不到符合的叫序。試試只打開頭幾個叫品，例如 1d1s。</p>';
  box._hits=hits;
}
$('#roots').addEventListener('click',e=>{
  const rb=e.target.closest('.rb');if(rb){st={ri:+rb.dataset.ri,path:[]};render();return}
  const h=e.target.closest('[data-h]');if(h){const x=$('#roots')._hits[+h.dataset.h];st={ri:x.ri,path:x.path};render()}
});
$('#opts').addEventListener('click',e=>{const b=e.target.closest('button.opt');if(!b)return;st.path=st.path.concat(+b.dataset.i);render();$('#opts button')?.focus()});
$('#back').addEventListener('click',()=>{st.path=st.path.slice(0,-1);render()});
$('#reset').addEventListener('click',()=>{st.path=[];render()});
$('#q').addEventListener('input',e=>search(e.target.value));
function openPath(bids){
  let best=null;
  R.forEach((r,ri)=>{const base=r.s.split('–');if(base.length>bids.length||base.some((b,i)=>b!==bids[i]))return;let n={c:r.c},path=[];for(const b of bids.slice(base.length)){const j=n.c.findIndex(c=>c.b===b);if(j<0)return;path.push(j);n=n.c[j]}if(!best||base.length>best.l)best={ri,path,l:base.length}});
  if(best){st={ri:best.ri,path:best.path};$('#q').value='';roots();render()}
}
roots();
try{const h=decodeURIComponent(location.hash.slice(1));if(h){openPath(JSON.parse(h));history.replaceState(null,'',location.pathname)}}catch(e){}
render();
}
