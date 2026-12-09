{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const su=s=>esc(s).replace(/[♣♠♥♦]/g,m=>`<span class="s${'♥♦'.includes(m)?' r':''}">${m}︎</span>`);
const chip=(b,c='')=>`<span class="bid ${c}">${su(b)}</span>`;
const seq=s=>s.split('–').map(b=>chip(b)).join('');
const link=bids=>'tool.html#'+encodeURIComponent(JSON.stringify(bids));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- 路線圖 ---------- */
const ROAD=[
 ['#s1','骨架：開叫範圍與接力入口','約 1 天。兩張表遮住右欄都能說對。'],
 ['#s2','四個模板：GAR、Gazilli、模糊逆叫、單加叫','約 4 天。GAR、Gazilli 各一天，模糊逆叫和單加叫一天，能說出每個模板的原則和 1♥／1♠ 哪裡不同。'],
 ['#s3','差異卡','每天 10 分鐘，直到全部勾成「記住了」。'],
 ['#s4','主動回想','每天 10–15 分鐘，熟練的叫序超過一半就算過關。'],
 ['#s5','發牌對叫','每週一次和搭檔，叫不下去的記進待確認清單。'],
];
const done=store.get('gdp-ln-road',[]);
$('#roadList').innerHTML=ROAD.map(([h,t,d],i)=>`<li><input type="checkbox" id="rd${i}" ${done[i]?'checked':''} aria-label="完成第 ${i+1} 步"><b><a href="${h}">${i+1} · ${esc(t)}</a></b><span>${esc(d)}</span></li>`).join('');
$('#roadList').addEventListener('change',e=>{const i=+e.target.id.slice(2);done[i]=e.target.checked;store.set('gdp-ln-road',done)});

/* ---------- 第一步：骨架 ---------- */
const OPEN=[
 ['1♣','3(2)+ ♣，12–21（偶爾只有 2 張）'],
 ['1♦','4+ ♦，12–21'],
 ['1♥／1♠','5+ 張（第三、四家 4+），12–21'],
 ['1NT','15–17，無 5 張高花'],
 ['2♣','20–24 均型，或 GF 單套，或 5+-4 雙套'],
 ['2♦','25+ 均型，或 GF 三套、GF 5-5，或剛好 9 墩的長高花'],
 ['2♥／2♠','7–11 弱二'],
 ['2NT','兩低花 5-5，7–11 或 GF'],
 ['3NT','四線低花阻塞'],
];
const ENTRY=[
 ['1♣–2♣','邀請以上的人工接力；開叫者 2♦ 後，2♥ = 滿貫傾向接力、2♠ = 無滿貫 GF 接力'],
 ['1♣–1♦–2♥','模糊逆叫（自然 16+ 或各種 17+）；下一級 2♠ = GF 接力'],
 ['1♦–2♣','同 1♣–2♣ 的結構，主花色換成方塊'],
 ['1♦–1M–2♣','1♦ 版的 Gazilli；2♦ = 弱牌接力，再高一級 = 強接力'],
 ['1M–2♣','GAR：9–11 建設性、限制性梅花單套，或任何 GF'],
 ['1M–1NT–2♣','Gazilli：自然低限 11–15 或各種 16(+)+；應叫者 2♦ = 7+ 點接力'],
 ['1M–2M','5–8 單加叫；開叫者下一級問短門'],
 ['1NT–2♣','Stayman；之後 2♠ 是範圍／牌型接力'],
 ['1X–1Y–1Z','本隊 XYZ：2♣ = Puppet 到 2♦，2♦ = GF'],
];
const fill=(id,rows)=>$(id+' tbody').innerHTML=rows.map(([a,b])=>`<tr class="hid"><td>${seq(a)}</td><td tabindex="0" role="button" aria-label="顯示答案">${su(b)}</td></tr>`).join('');
fill('#tOpen',OPEN);fill('#tEntry',ENTRY);
document.querySelectorAll('.ln-mask').forEach(t=>{
 const tog=e=>{const td=e.target.closest('td:last-child');if(!td)return;const tr=td.parentElement;tr.classList.toggle('hid');td.setAttribute('aria-label',tr.classList.contains('hid')?'顯示答案':'答案')};
 t.addEventListener('click',tog);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(e)}});
});
document.querySelectorAll('[data-mask]').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('.ln-mask tbody tr').forEach(tr=>tr.classList.toggle('hid',b.dataset.mask==='on'))));

/* ---------- 第二步：模板 ---------- */
/* rows: [叫品, 意義, 子層 rows?] */
const TPL=[
 {t:'GAR：1M–2♣ 之後的人工接力',sub:'應叫 2♣ = 9–11 建設性、限制性梅花單套，或任何 GF。之後「下一級」是成局逼叫的人工接力（Game-forcing Artificial Relay），開叫者照固定階梯交代牌型。',
  rules:[
   '接力永遠是「下一級」，但 1M–2♣–2♦ 之後叫回 2M 是 9–11 不逼叫，所以 1♥ 的接力是 2♠，1♠ 的接力是 2♥。',
   '範圍已知時，回答由低到高是「單套或 5-5 → 5-4 → 6-4 → 5422 均型」。',
   '範圍未知時（開叫者先表示了另一門高花），第一級固定是低限 11–15，其餘都是高限描述。這和北歐 54Pick-up「牌力變寬時第 1 級表示低限」的做法一樣。',
   '5-4 高限再分「短門中性／高／低」，就是 Sidestep B 的前三級。',
  ],
  parts:[
   {h:'① 開叫者第一次再叫',rows:[
     ['2♦','11–15，否認剛好 4 張另一門高花（1♥ 時否認 4♠，1♠ 時否認 4♥）'],
     ['2♥','1♥ 開叫：剛好 4♠，任何力量。1♠ 開叫：剛好 4♥，任何力量'],
     ['2♠','16+，有 4 張低花（1♥ 和 1♠ 都一樣）'],
     ['2NT','1♠ 開叫：16+ 單套。1♥ 開叫：原文未定義'],
     ['三線','1♠ 開叫：3♣／3♦／3♥ = 16+ 的 5-5，3♠ = 15–16 好的 6+ 張。1♥ 開叫：原文未定義'],
    ],where:[['1♥','2♣','2♦'],['1♠','2♣']]},
   {h:'② 1♥–2♣–2♦ 之後',intro:'應叫者 2♥ = 9–11(-)、2–3♥、不逼叫；2NT = 邀請、0–1♥；3♥ = 限制性 3♥-4♠。2♠ 才是 GF 接力，開叫者回答：',rows:[
     ['2NT','單套或 5-5',[['3♣','接力',[['3♦','單套（3♥ 問長度：3♠ = 6 張，3NT = 5332）'],['3♥','5♥-5♣'],['3♠','5♥-5♦'],['4 線','好的 6♥，扣叫']]],['3♠','為紅心扣叫']]],
     ['3♣','5♥-4♣，可能也有 4♦（3♦ = GAR；3♥ = GAR 並同意其中一門）'],
     ['3♦','5♥-4♦ 非均型（3♥ 問單張高／低：塌縮的 Sidestep B）'],
     ['3♥','6♥-4+♣（4♣ = 為紅心扣叫）'],
     ['3♠','6♥-4+♦'],
     ['3NT','5♥-4♦-2-2'],
    ],where:[['1♥','2♣','2♦','2♠']]},
   {h:'③ 1♠–2♣–2♦ 之後',intro:'應叫者 2♠ = 9–11、2–3♠、不逼叫；2NT = 9–11、0–1♠；3♣ = 6+♣ 限制性。2♥ 才是 GF 接力，開叫者回答（注意第一級和 1♥ 不同）：',rows:[
     ['2♠','有 4 張低花',[['2NT','接力：3♣ = 5♠-4♣、3♦ = 5♠-4♦ 非均型、3♥ = 6♠-4♣、3♠ = 6♠-4♦、3NT = 5♠-4♦-2-2'],['3♣','6+♣ GF（不是半穩固套）']]],
     ['2NT','單套',[['3♣','問梅花：3♦ = 無梅花配合；3♥ = 5332 有梅花配合；其他 = 6♠-3♣'],['3♦','問止張或 6♠：3♥ = 5♠ 有紅心止張；3♠ = 6♠'],['3♥／4♣','為黑桃扣叫']]],
     ['3♣／3♦','5-5（接力問短門高／低：簡化版 Sidestep C）'],
     ['3♥','5♠-5♥（3♠ = 設定紅心，其他 = 為黑桃扣叫）'],
    ],where:[['1♠','2♣','2♦','2♥']]},
   {h:'④ 範圍未知：開叫者先叫了另一門高花',intro:'1♥–2♣–2♥（4♠）和 1♠–2♣–2♥（4♥）都是任何力量，所以 GAR 的第一級先分出低限。',rows:[
     ['1♥ 版','1♥–2♣–2♥–2♠ 之後',[['2NT','11–15'],['3♣','5440'],['3♦','6-4 高限'],['3♥／3♠／3NT','5-4 高限，短門中性／高／低（Sidestep B）']]],
     ['1♠ 版','1♠–2♣–2♥–2♠ 之後',[['2NT','11–15'],['3♣','16+，有缺門（3♦ 問範圍：3♥ = 低限，再 3♠ 問缺門高／低）'],['3♦','16+，6-4'],['3♥／3♠／3NT','16+，5-4，短門中性／高／低（Sidestep B）']]],
    ],note:'不接力的叫品：1♥–2♣–2♥ 之後 2NT = 邀請、3♥／3♠ = 9–10 限制性；1♠–2♣–2♥ 之後 3♥ = 9–11 限制性、3♠ = 9–11 的 3–4 張加叫。',
    where:[['1♥','2♣','2♥','2♠'],['1♠','2♣','2♥','2♠']]},
   {h:'⑤ 開叫者直接表示 16+',rows:[
     ['1♥–2♣–2♠','16+，有 4 張低花；2NT 問哪一門，回答同②的 3♣～3NT：3♣ = 5♥-4♣、3♦ = 5♥-4♦ 非均型、3♥ = 6♥-4♣、3♠ = 6♥-4♦、3NT = 5♥-4♦-2-2'],
     ['1♠–2♣–2NT','16+ 單套：3♣ 問梅花（3♦ = 無梅花配合；3NT = 無梅花配合、無方塊止張）；3♦ = 不問梅花的接力（3♥ = 5332，3♠ = 6♠）；3♠ = 9–11、2–3♠；4♣ 以上為黑桃扣叫'],
     ['1♠–2♣–3♦','16+，5♠-5♦：3♥ = GAR；3♠ = GAR 並設定黑桃（開叫者 3NT = 短門高、4♣ 以上 = 短門低並扣叫）'],
    ],where:[['1♥','2♣','2♠'],['1♠','2♣','2NT'],['1♠','2♣','3♦']]},
   {h:'⑥ 同一個概念在低花和 Gazilli 裡',intro:'GAR 不只出現在 1M–2♣。看到「下一級、GF、問牌型」就是它：',rows:[
     ['1♣–2♣–2♥','5+♣-4♥ 任何力量；2♠ = GAR：2NT = 5440 或 6-5，3♣ = 12–15，其他 = 高限依牌型分級'],
     ['1♣–2♣–2♠','5+♣-4♠ 任何力量；2NT = GAR：3♣ = 12–15，其他 = 高限依牌型分級'],
     ['1♦–2♣–2♥','5+♦-4♥ 任何力量；2♠ = GAR 沒有紅心配合，2NT = GAR 有紅心配合'],
     ['1♦–2♣–2♦–2♠–3♦','♦-♣ 16+；3♥ = GAR'],
     ['1♦–1♠–2♣–2♥','強接力後 2♠ = 5+♦-4+♣ 14–16（2NT = GAR），2NT = 5+♦-4+♣ 17+（3♣ = GAR）'],
     ['1♦–1♥–2♣–2♠','強接力後 2NT = 16+ 5+♦-4+♣（3♦ = GAR，設定方塊）'],
    ],note:'低花版的 GAR 也是第一級先表示低限（3♣ = 12–15），和④的範圍未知情況同一個邏輯。',
    where:[['1♣','2♣','2♥'],['1♣','2♣','2♠'],['1♦','2♣','2♥'],['1♦','1♠','2♣']]},
  ]},
 {t:'Gazilli：開叫者再叫 2♣',sub:'1M–1NT 或 1♥–1♠ 之後，開叫者 2♣ = 自然低限 11–15，或各種 16(+)+ 強牌。應叫者先決定要不要問；問了之後，開叫者只有一個叫品表示低限，其他都是強牌描述。',
  rules:[
   '應叫者 2♦ = 7+ 點接力；叫回 2M = 很弱、不逼叫，有時只有 1 張；其他叫品 = 自然弱牌。',
   '2♦ 之後，開叫者的低限只有一個叫品（1♥ 時 2♥ = ♥-♣ 11–15；1♠–1NT 時 2♠ = 5♠-4+♣ 11–15），其餘都是 16+。',
   '1♠–1NT–2♣–2♦–2♥ 是 16+ 的 5♠-4+♥，不是低限，這是 1♥ 和 1♠ 最容易記混的地方。',
   '1♦–1M–2♣ 是 1♦ 版的 Gazilli（自然 14–16 或任何 16(+)+），但有兩種接力：2♦ = 弱牌接力，再高一級 = 強接力。',
  ],
  parts:[
   {h:'① 1♥–1♠–2♣',rows:[
     ['2♦','任何 7+ 點，開叫者：',[
       ['2♥','11–15 ♥-♣（之後 2♠ = 邀請以上接力：3♣ = 5-5 低限、3♥ = 6♥ 低限、3NT = 高限無配合；2NT = 邀請有梅花；3♣ = 止叫）'],
       ['2♠','17+，3♠ 或有 4 張低花（2NT 接力：3♣ = 5-4♣、3♦ = 5-4♦、3♥ = 6♥-3♠）'],
       ['2NT','16–17 均型（應叫者 3♠ = 5+♠ 逼叫）'],
       ['3♣','5-4♣（應叫者 3♥ = 設定紅心）'],
       ['3♦','5-4♦（應叫者 4♣ = 為紅心扣叫）'],
       ['3♥','6+♥，16+'],
       ['3♠','為黑桃的某種 splinter'],
       ['3NT','18–19 均型']]],
     ['2♥','很弱、不逼叫，有時只有 1 張：開叫者 2NT = 19+ 均型；3♣／3♦ = 19+ 該花 4 張；3♥ = 6+♥ 邀請'],
     ['2♠','弱、自然（開叫者 3♥ = 自然邀請）'],
     ['3♥／3♠','自然邀請'],
    ],where:[['1♥','1♠','2♣']]},
   {h:'② 1♥–1NT–2♣',rows:[
     ['2♦','7+ 點接力：2♥ = ♥-♣ 11–15；2NT = 16–17 均型；3♥ = 16+ 自然'],
     ['2♥','很弱、不逼叫'],
     ['2NT','一門長的弱低花'],
    ],where:[['1♥','1NT','2♣']]},
   {h:'③ 1♠–1NT–2♣',rows:[
     ['2♦','7+ 點接力，開叫者：',[
       ['2♥','5♠-4+♥，16+（應叫者 2♠ = 偏自然 GF；3m = 自然 GF）'],
       ['2♠','5♠-4+♣，11–15 低限（應叫者 3m = 止叫）'],
       ['2NT','16–17 均型，不逼叫'],
       ['三線','自然，16+']]],
     ['2♥','5+♥ 弱牌（開叫者 3♥ = 邀請；3m = 自然 GF）'],
     ['2♠','1–2♠、弱、少於 5♥（開叫者 2NT = 18–19 均型；3m = 自然 GF；3♠ = 強邀請）'],
     ['2NT','原文未定義'],
     ['3m','弱、自然'],
    ],where:[['1♠','1NT','2♣']]},
   {h:'④ 1♦ 版：1♦–1M–2♣',intro:'2♣ = 自然 14–16，或任何 16(+)+。',rows:[
     ['1♦–1♥–2♣',' ',[
       ['2♦','弱牌接力：開叫者 2♠ = 人工逼叫、2NT = 邀請、3♦ = 6♦ 16–18、3♥ = 18–19 均型 4♥、3NT = 穩固方塊、4♣ = 為紅心 splinter'],
       ['2♥','弱牌，5+♥'],
       ['2♠','強接力：2NT = 16+ 5+♦-4+♣（3♦ = GAR）、3♣ = 14–16 兩低花、3♦ = 16+ 單套、3♠／3NT = 18–19 均型 4♥'],
       ['2NT','2N Transfer']]],
     ['1♦–1♠–2♣',' ',[
       ['2♦','弱牌，想打 2♦：開叫者 2♥ = 人工逼叫、2♠ = 3–4♠ 非均型邀請、3♠ = 4+♠ GF'],
       ['2♥','強接力：2♠ = 5+♦-4+♣ 14–16、2NT = 同 17+、3♦ = 16+ 單套、3♥ = 梅花 splinter 支持黑桃、3♠ = 自然逆叫'],
       ['2♠','弱牌不逼叫（開叫者 2NT = 16–17 不逼叫；3♠ = 邀請）'],
       ['2NT','2N Transfer']]],
    ],note:'記法：最低的 2♦ 是「我很弱」的接力，再高一級（1♥ 時 2♠，1♠ 時 2♥）才是「我有力量」的接力。',
    where:[['1♦','1♥','2♣'],['1♦','1♠','2♣']]},
  ]},
 {t:'模糊逆叫：1♣ 開叫者的逆叫',sub:'1♣ 開叫後的逆叫可能是自然 16+，也可能是各種 17+ 強牌（1♣–1♥–2♦ 還包含強力加叫紅心）。應叫者用「下一級」GF 接力分流，其餘叫品大多是弱牌。',
  rules:[
   '模糊逆叫有三個：1♣–1♦–2♥、1♣–1♥–2♦、1♣–1♠–2♦。另一個逆叫 1♣–1♦–2♠、1♣–1♠–2♥ 是自然逆叫（16(+)+）。',
   '不管模糊還是自然，下一級都是 GF 接力；其他叫品大多是弱牌。例外：1♣–1♥–2♦–3♥ = 好套 GF，1♣–1♠–2♦–3♥ = 5-5。',
   '接力後的第一級通常是「5♣-4 張逆叫花色」，第二級 3♣ 是梅花單套。1♣–1♠–2♦ 例外：第一級 2♠ 先表示 16+ 的 1444。',
   '強牌不用急著跳叫：先逆叫，等同伴接力再說明是哪一種。',
  ],
  parts:[
   {h:'① 1♣–1♦–2♥',rows:[
     ['2♠','GF 接力，開叫者：',[
       ['2NT','5♣-4♥（3♣ 再問：3♥ = 2-4-2-5）'],
       ['3♣','梅花單套，之後應叫者：',[['3♦','自然（開叫者 4♣ = 梅花極強，定王後開始扣叫）'],['3♥／3♠','問該花色止張'],['4♣','設定梅花']]]]],
     ['2NT','弱牌，有 4♥（開叫者 3♦ = 自然；不逼叫的好加叫）'],
     ['3♣','弱牌，止叫'],
     ['3♦','弱牌，止叫'],
    ],where:[['1♣','1♦','2♥']]},
   {h:'② 1♣–1♥–2♦',intro:'這個模糊逆叫也包含各種強力加叫紅心。',rows:[
     ['2♥','弱牌，不逼叫'],
     ['2♠','GF 接力，開叫者：',[
       ['2NT','5+♣-4♦'],['3♣','梅花單套'],['3♦','5♦-6♣'],['3♥','任何強的 splinter 加叫'],['3NT','4 張均型加叫']]],
     ['2NT','弱牌，無配合'],
     ['3♥','好套，GF'],
    ],where:[['1♣','1♥','2♦']]},
   {h:'③ 1♣–1♠–2♦',rows:[
     ['2♥','GF 接力，開叫者：',[
       ['2♠','16+ 的 1444（2NT 不逼叫）'],['2NT','5♣-4♦'],['3♣／3♦','自然']]],
     ['2♠／3♣','弱牌'],
     ['3♥','5-5'],
    ],where:[['1♣','1♠','2♦']]},
   {h:'④ 自然逆叫：1♣–1♦–2♠、1♣–1♠–2♥',intro:'結構一樣，下一級是 GF 接力。',rows:[
     ['1♣–1♦–2♠','16(+)+：2NT = GF 接力（3♣ = 5♣-4♠，3♦ 再問：3♥ = 紅花各 2 張）；3♣ = 弱牌止叫'],
     ['1♣–1♠–2♥','16(+)+：3♦ = 5-5；3♠ = GF、好黑桃；4♦ = 為紅心扣叫'],
    ],where:[['1♣','1♦','2♠']]},
  ]},
 {t:'單加叫：加叫之後問短門',sub:'加叫之後，加叫者的同伴用「下一級」問短門。最便宜的回答把均型和低限的短門放在一起，高限才把短門叫清楚。',
  rules:[
   '1M–2M = 5–8 單加叫。開叫者下一級問：1♥ 時 2♠，1♠ 時 2NT。',
   '第一級是「大籃子」：均型，或低限的短門。高限的短門才各自有叫品。',
   '1m–1M–2M（開叫者單加應叫者的高花）之後，應叫者用下一級問；回答先分「有沒有短門」，再分 3 張／4 張與高低限。',
   '和 Splinter 接力不同：這裡的回答同時帶高低限，而且低限的短門不一定問得出在哪一門。',
  ],
  parts:[
   {h:'① 1♥–2♥–2♠',rows:[
     ['2NT','均型，或低限方塊短，或任何黑桃短'],
     ['3♣','梅花短'],
     ['3♦','高限方塊短'],
     ['4♥','高限，但沒有可以扣叫的'],
    ],note:'3♥、3♠、3NT 原文沒寫。'},
   {h:'② 1♠–2♠–2NT',rows:[
     ['3♣','均型，或低限的梅花／紅心短'],
     ['3♦','方塊短'],
     ['3♥','高限，紅心短'],
     ['3♠','高限，梅花短'],
    ]},
   {h:'③ 1m–1M–2M 之後',intro:'1♣ 開叫者單加應叫花色是一般加叫（跳加 = 13–15 非均型 4 張加叫；3NT = 18+ 的 4441、單張在應叫花色）。應叫者下一級問：',rows:[
     ['第 1 級','有短門'],
     ['第 2 級','3 張，低限'],
     ['第 3 級','3 張，高限'],
     ['第 4 級','4 張均型，低限'],
     ['第 5 級','4 張均型，高限'],
    ],note:'例：1♣–1♠–2♠–2NT 之後，依階梯是 3♣ = 有短門、3♦ = 3 張低限、3♥ = 3 張高限、3♠ = 4 張均型低限、3NT = 4 張均型高限（原文只寫級數，具體叫品是推算的）。有短門之後怎麼問原文沒寫。'},
   {h:'④ 其他加叫',rows:[
     ['1♥–3♥','3 張限制加叫'],
     ['1♠–3♠','(9)10–11，3–4 張限制加叫'],
     ['1♥–3♠','成局 splinter（3♠／4♣／4♦）；1♥–2♠ = 任何限制或滿貫 splinter'],
     ['1♠–2NT','任何限制或滿貫 splinter'],
     ['競叫中','2NT = limit+ 加叫（不用扣叫）；單純加叫都是競叫或阻塞性的；1M–(叫品)–3NT = GF 加叫'],
    ]},
  ]},
];
const ladder=rows=>`<ul class="ln-ladder">${rows.map(([a,b,k])=>`<li><span class="lv">${su(a)}</span><span>${su(b.trim())}${k?ladder(k):''}</span></li>`).join('')}</ul>`;
$('#tpl').innerHTML=TPL.map((x,ti)=>`<div class="ln-tpl"><h3>${su(x.t)}</h3><p class="sub">${su(x.sub)}</p>
<aside class="tip"><strong>原則</strong><ul class="plain">${x.rules.map(r=>`<li>${su(r)}</li>`).join('')}</ul></aside>
${x.parts.map((p,pi)=>`<details class="ln-part"${p.open||(pi===0&&ti<4)?' open':''}><summary>${su(p.h)}</summary>
${p.intro?`<p>${su(p.intro)}</p>`:''}${ladder(p.rows)}${p.note?`<p class="ln-note">${su(p.note)}</p>`:''}
${p.where?`<div class="ln-where">${p.where.map(w=>`<a href="${link(w)}">${w.map(b=>chip(b)).join('')}</a>`).join('')}</div>`:''}</details>`).join('')}</div>`).join('');

/* ---------- 第三步：差異卡 ---------- */
const CARDS=[
 ['開叫','1♣ 和 1♦ 各保證幾張？','1♣ 只保證 3 張（偶爾 2 張），1♦ 保證 4 張。很多後續叫序都建立在這個分工上。'],
 ['開叫','2♣ 開叫和一般制度最大的差別？','除了 20–24 均型，也包含 GF 單套和 5+-4 雙套；25+ 均型改走 2♦。'],
 ['開叫','2NT 開叫是什麼？','兩低花 5-5，7–11 或 GF。之後 3m 止叫、3♥ 接力、4M 止叫。'],
 ['1♣','1♣–1♥，應叫者只有 4 張紅心時表示什麼？','否認 4♦。紅花 4-4 要應叫 1♦，不跳過方塊。'],
 ['1♣','1♣–1♦–2♥ 是什麼？下一步怎麼叫？','模糊逆叫：自然 16+ 或各種 17+。應叫者 2♠ = GF 接力；2NT = 弱牌有 4♥；3♣／3♦ = 弱牌止叫。',['1♣','1♦','2♥']],
 ['1♣','1♣–1♦–2♠ 和 1♣–1♦–2♥ 差在哪？','2♠ 是自然逆叫（16(+)+），2♥ 是模糊逆叫。兩者的下一級都是 GF 接力。',['1♣','1♦','2♠']],
 ['1♣','1♣–2♣–2♦ 之後，2♥ 和 2♠ 哪個是滿貫傾向？','2♥ = 滿貫傾向接力（應叫者 15+）；2♠ = 沒有滿貫興趣的 GF 接力；2NT = 邀請均型。',['1♣','2♣','2♦']],
 ['1♦','1♦–1M–2♣ 之後的兩種接力？','最低的 2♦ 是「我很弱」的接力；再高一級（1♥ 時 2♠，1♠ 時 2♥）才是「我有力量」的接力。',['1♦','1♥','2♣']],
 ['1♦','1♦–2♣ 比 1♣–2♣ 多了什麼？','開叫者可以有 444-1♣：3NT = 16–17，4♦ = 18+。3♣ = 16+、6+♦ 非均型單套。',['1♦','2♣','2♦']],
 ['1♦','1♦–1M–2♦–2oM（本隊）是什麼？','GF，不保證方塊。開叫者依回答表描述張數，例如 1♦–1♠–2♦–2♥ 之後 2♠ = 3 張黑桃。',['1♦','1♠','2♦','2♥']],
 ['高花','1♥–2♣–2♦ 之後，應叫者 2♥ 是接力嗎？','不是。2♥ = 9–11(-)、2–3 張紅心、不逼叫；GF 接力是 2♠。',['1♥','2♣','2♦']],
 ['高花','1♠–2♣–2♦ 之後的 GF 接力是哪一個？','2♥（下一級）。2♠ = 9–11、2–3 張黑桃、不逼叫。',['1♠','2♣','2♦']],
 ['高花','1♥–2♣–2♥ 和 1♠–2♣–2♥ 各表示什麼？','1♥–2♣–2♥ = 剛好 4♠；1♠–2♣–2♥ = 剛好 4♥。兩者都是任何力量。',['1♥','2♣','2♥']],
 ['高花','1♥ 開叫的跳應叫 2NT、3♣ 是什麼？','「往上錯一級」：2NT = GF 6+♠ 或 5♠-5 低花；3♣ = GF 6+♣ 或兩低 5-5。'],
 ['高花','1♠ 開叫時應叫 2NT、3♥ 是什麼？','2NT = 任何限制或滿貫 splinter；3♥ = GF 集中的紅心單套。'],
 ['高花','1♥–3♥ 和 1♠–3♠ 一樣嗎？','不一樣。1♥–3♥ = 3 張限制加叫；1♠–3♠ = (9)10–11、3–4 張限制加叫。'],
 ['高花','1♠–2♥ 逼叫到成局嗎？','不是，是 2/1 GF 的例外：自然 F1，可以只有 5 張紅心的邀請牌。'],
 ['高花','Gazilli 2♣ 之後，應叫者叫回 2M 表示什麼？','很弱、不逼叫，有時只有 1 張。7+ 點就叫 2♦ 接力。',['1♥','1NT','2♣']],
 ['高花','1♠–1NT–2♣–2♦ 之後開叫者 2♠ 是什麼？','5♠-4+♣，11–15 的低限；2♥ = 5♠-4+♥ 16+。',['1♠','1NT','2♣']],
 ['工具','GAR 階梯由低到高的順序？','單套或 5-5 → 5-4 → 6-4 → 均型（5422 = 最高的 3NT）。',['1♥','2♣','2♦','2♠']],
 ['工具','1♠–2♣–2♦–2♥（GF 接力）之後，第一級 2♠ 是什麼？','有 4 張低花，2NT 再問是哪一門；1♥ 版的第一級 2NT 則是單套或 5-5。',['1♠','2♣','2♦','2♥']],
 ['工具','GAR 範圍未知時（1M–2♣–2♥–2♠），第一級 2NT 是什麼？','11–15 低限。範圍未知時第一級先分出低限，其餘都是高限描述。',['1♥','2♣','2♥','2♠']],
 ['工具','1♣–2♣–2♥–2♠（GAR）之後 3♣ 和 2NT？','3♣ = 12–15 低限；2NT = 5440 或 6-5；其他 = 高限依牌型分級。',['1♣','2♣','2♥']],
 ['高花','Gazilli 2♦ 接力之後，1♥ 和 1♠ 的 2♥ 有什麼不同？','1♥–1NT–2♣–2♦–2♥ = ♥-♣ 11–15 低限；1♠–1NT–2♣–2♦–2♥ = 5♠-4+♥ 16+，1♠ 的低限是 2♠。',['1♠','1NT','2♣']],
 ['高花','1♥–1♠–2♣–2♦ 之後開叫者 2♠ 是什麼？','17+，3♠ 或有 4 張低花；應叫者 2NT 接力，3♣ = 5-4♣、3♦ = 5-4♦、3♥ = 6♥-3♠。',['1♥','1♠','2♣']],
 ['高花','1♥–1♠–2♣–2♥（應叫者示弱）之後開叫者 2NT？','19+ 均型。3♣／3♦ = 19+ 該花 4 張，3♥ = 6+♥ 邀請。',['1♥','1♠','2♣']],
 ['1♣','1♣–1♠–2♦ 的 GF 接力是哪一個？第一級是什麼？','2♥ 是 GF 接力；第一級 2♠ = 16+ 的 1444（2NT 不逼叫），2NT = 5♣-4♦。',['1♣','1♠','2♦']],
 ['1♣','1♣–1♥–2♦–2♠ 之後開叫者 3♥ 和 3NT？','3♥ = 任何強的 splinter 加叫；3NT = 4 張均型加叫。這個模糊逆叫也包含強力加叫紅心。',['1♣','1♥','2♦']],
 ['工具','1♥–2♥–2♠ 問短門，2NT 包含哪些牌？','均型、低限方塊短，或任何黑桃短。3♣ = 梅花短；3♦ = 高限方塊短；4♥ = 高限無可扣。'],
 ['工具','1♠–2♠–2NT 之後 3♥ 和 3♠？','3♥ = 高限紅心短；3♠ = 高限梅花短。3♣ = 均型或低限 ♣／♥ 短，3♦ = 方塊短。'],
 ['工具','1m–1M–2M 之後應叫者下一級問，回答的級數順序？','有短門 → 3 張低限 → 3 張高限 → 4 張均型低限 → 4 張均型高限。'],
 ['工具','接力叫序裡怎麼設定王牌？','第一個非接力的級數設定低花；直接開始扣叫設定高花。重扣同一門 = 確認第一輪控制。'],
 ['工具','1♠–2♠–2NT 問短門，3♣ 是什麼？','均型，或低限的 ♣／♥ 短。3♦ = 方塊短；3♥ = 高限紅心短；3♠ = 高限梅花短。'],
 ['工具','1X–1Y–1Z 之後的 2♦（本隊 XYZ）？','GF。邀請走 2♣（Puppet 到 2♦），2NT 是 Puppet 到 3♣。',['1X','1Y','1Z']],
 ['1NT','1NT 之後轉移叫有什麼特別？','特殊牌時可以沒有該高花；不做 superaccept。4♣／4♦ 是 Texas 轉移。'],
 ['其他','2♠ 弱二之後 3♣、3♥ 是什麼？','互換：3♣ = 紅心，3♥ = 梅花。3♦ 才是自然逼叫，很容易漏看。'],
 ['競叫','開叫者第一次再叫時的賭倍是什麼？','Card-showing double：任何 16+、無主要配合。不賭倍而叫品 = 純競叫。'],
 ['競叫','G-dP 用 support double 嗎？','不用。改用 1NT 自由叫表示 3 張支持（不論有無止張）。'],
 ['競叫','1y–(X)–XX 和 Pass 分別是什麼？','XX = 剛好 9–11 無配合；Pass = 弱牌或任何 12+（之後用 card-showing double）。'],
 ['競叫','1♦–(1♥)–X 表示什麼？','否認黑桃。有 4+♠ 叫 1♠；2NT = 剛好 5♠ GF。'],
 ['競叫','競叫中的 2NT 加叫？','limit+ 加叫（不用扣叫），對開叫和蓋叫都一樣；單純加叫都是競叫或阻塞性的。'],
];
const known=store.get('gdp-ln-cards',{});
let cat='全部',hideKnown=false;
const cats=['全部',...new Set(CARDS.map(c=>c[0]))];
function drawFilter(){
 $('#cardFilter').innerHTML=cats.map(c=>`<button type="button" data-cat="${esc(c)}" aria-pressed="${c===cat}">${su(c)}</button>`).join('')+`<label><input type="checkbox" id="hideKnown" ${hideKnown?'checked':''}> 隱藏已記住</label>`;
}
function drawCards(){
 const list=CARDS.map((c,i)=>({c,i})).filter(({c,i})=>(cat==='全部'||c[0]===cat)&&!(hideKnown&&known[i]));
 const n=CARDS.filter((c,i)=>known[i]).length;
 $('#cardCount').textContent=`已記住 ${n} / ${CARDS.length} 張，目前顯示 ${list.length} 張。`;
 $('#cards').innerHTML=list.map(({c:[g,q,a,p],i})=>`<div class="ln-card${known[i]?' done':''}"><button class="face" type="button" data-flip="${i}" aria-expanded="false"><span class="tag">${su(g)}</span><span class="q">${su(q)}</span><span class="a" hidden>${su(a)}</span><span class="hint">點一下翻面</span></button><div class="bar"><label><input type="checkbox" data-known="${i}" ${known[i]?'checked':''}> 記住了</label>${p?`<a href="${link(p)}">看叫序 ›</a>`:''}</div></div>`).join('');
}
$('#cardFilter').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;cat=b.dataset.cat;drawFilter();drawCards()});
$('#cardFilter').addEventListener('change',e=>{if(e.target.id==='hideKnown'){hideKnown=e.target.checked;drawCards()}});
$('#cards').addEventListener('click',e=>{const b=e.target.closest('[data-flip]');if(!b)return;const a=b.querySelector('.a'),open=a.hidden;a.hidden=!open;b.setAttribute('aria-expanded',open);b.querySelector('.hint').textContent=open?'再點一下蓋回去':'點一下翻面'});
$('#cards').addEventListener('change',e=>{const k=e.target.dataset.known;if(k==null)return;known[k]=e.target.checked;store.set('gdp-ln-cards',known);drawCards()});
drawFilter();drawCards();

/* ---------- 第四步：主動回想 ---------- */
const POOL=[];
R.forEach((r,ri)=>{
 const base=r.s.split('–');
 if(r.n)POOL.push({k:ri+':',ri,bids:base,m:r.n});
 const walk=(ns,pk,bids)=>ns.forEach((n,i)=>{const b=bids.concat(n.b),k=pk+'.'+i;
  if(n.m&&n.b&&n.b!=='派司'&&!/^(原文)?未定義$|^未使用$/.test(n.m))POOL.push({k:ri+':'+k,ri,bids:b,m:n.m});
  walk(n.c,k,b)});
 walk(r.c,'',base);
});
const W=[16,8,4,2,1],NEW=12;
let box=store.get('gdp-ln-box',{}),cur=null,shown=false,last=null;
const groups=['全部',...new Set(R.map(r=>r.g))];
$('#qGroup').innerHTML=groups.map(g=>`<option>${esc(g)}</option>`).join('');
const sg=store.get('gdp-ln-group','全部');$('#qGroup').value=groups.includes(sg)?sg:'全部';
const pool=()=>{const g=$('#qGroup').value;return POOL.filter(x=>g==='全部'||R[x.ri].g===g)};
const wt=x=>x.k in box?W[box[x.k]]:NEW;
function stat(){const p=pool(),seen=p.filter(x=>x.k in box).length,good=p.filter(x=>(box[x.k]||0)>=3).length;$('#qStat').textContent=`這個範圍共 ${p.length} 題 · 練過 ${seen} · 熟練 ${good}`}
function next(){
 let p=pool();if(p.length>1)p=p.filter(x=>x!==last);
 let r=Math.random()*p.reduce((s,x)=>s+wt(x),0);
 cur=p.find(x=>(r-=wt(x))<0)||p[0]||null;shown=false;draw();stat();
}
function draw(){
 if(!cur){$('#qAuction').innerHTML='';$('#qMeaning').textContent='這個範圍沒有題目。';$('#qCtl').innerHTML='';return}
 $('#qAuction').innerHTML=cur.bids.map((b,i)=>chip(b,i===cur.bids.length-1?'now':'')).join('<span class="arrow" aria-hidden="true">›</span>');
 const lv=box[cur.k];
 $('#qMeaning').className='here'+(shown?'':' cover');
 $('#qMeaning').innerHTML=shown?`${su(cur.m)}<small>${su(R[cur.ri].g)} · <a href="${link(cur.bids)}">在叫序瀏覽器打開</a></small>`:`最後一個叫品（黃色）是什麼意思？先說出來再看答案。<small>${lv==null?'新題目':'熟練度 '+'●'.repeat(lv)+'○'.repeat(4-lv)}</small>`;
 $('#qCtl').innerHTML=shown?'<button type="button" data-a="0">不會</button><button type="button" class="ok" data-a="1">會了</button>':'<button type="button" class="ok" data-a="show">顯示答案</button><button type="button" data-a="skip">跳過</button>';
}
function answer(a){
 if(!cur)return;
 if(a==='show'){shown=true;draw();const b=$('#qCtl button.ok');if(b)b.focus({preventScroll:true});return}
 if(a==='skip'){last=cur;next();return}
 box[cur.k]=a==='1'?Math.min(4,(box[cur.k]||0)+1):0;store.set('gdp-ln-box',box);last=cur;next();
 const b=$('#qCtl button.ok');if(b)b.focus({preventScroll:true});
}
$('#qCtl').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)answer(b.dataset.a)});
$('#qGroup').addEventListener('change',()=>{store.set('gdp-ln-group',$('#qGroup').value);last=null;next()});
$('#qReset').addEventListener('click',()=>{box={};store.set('gdp-ln-box',box);next()});
document.addEventListener('keydown',e=>{
 if(e.target.closest&&e.target.closest('input,select,textarea,summary')||e.metaKey||e.ctrlKey||e.altKey)return;
 const r=$('#s4').getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 if(e.key===' '&&!shown){e.preventDefault();answer('show')}
 else if(shown&&(e.key==='1'||e.key==='2')){answer(e.key==='2'?'1':'0')}
});
next();

/* ---------- 第五步：發牌 ---------- */
const SU=['♠','♥','♦','♣'],RK='AKQJT98765432',HV={A:4,K:3,Q:2,J:1};
const hcp=h=>h.reduce((s,c)=>s+(HV[RK[c%13]]||0),0);
function deal(){
 for(let t=0;t<5000;t++){
  const d=[...Array(52).keys()];for(let i=51;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  const hands=[0,1,2,3].map(h=>d.slice(h*13,h*13+13).sort((a,b)=>a-b));
  const [n,,s]=hands;
  if($('#dealOpen').checked&&hcp(n)<12)continue;
  if($('#dealGF').checked&&hcp(n)+hcp(s)<25)continue;
  return hands.map(h=>({h,p:hcp(h)}));
 }
 return null;
}
const fmt=h=>SU.map((s,i)=>{const c=h.filter(x=>(x/13|0)===i).map(x=>RK[x%13]).join('').replace('T','10');return `<span class="s${i===1||i===2?' r':''}">${s}︎</span>${c||'—'}`}).join('<br>');
const shape=h=>SU.map((s,i)=>h.filter(x=>(x/13|0)===i).length).join('-');
$('#deal').addEventListener('click',()=>{
 const H=deal(),N=['北（開叫者）','東','南（應叫者）','西'];
 if(!H){$('#dealBox').innerHTML='<p>條件太嚴，發不出來，請少勾一個條件。</p>';return}
 const head=i=>`<h4>${N[i]}<small>${H[i].p} 點 · ${shape(H[i].h)}</small></h4><p>${fmt(H[i].h)}</p>`;
 $('#dealBox').innerHTML=[0,2].map(i=>`<div class="ln-hand">${head(i)}</div>`).join('')+[1,3].map(i=>`<details class="ln-hand ew"><summary>${N[i]}（叫完再看）</summary>${head(i)}</details>`).join('');
});
}
