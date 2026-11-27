/* مساعد اللابتوب والموبايل - chat widget v2. Prices/specs always rendered from data.json, never from the AI. */
(()=>{
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),fmt=n=>Math.round(n).toLocaleString("en-US");
let CS=null,BUSY=false,RAW=null;
const SID=(()=>{let s=localStorage.sid;if(!s){s=Math.random().toString(36).slice(2,12)+Date.now().toString(36);localStorage.sid=s}return s})();
function post(u,b){try{fetch(u,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sid:SID,...b})})}catch(_){}}
async function api(b){const r=await fetch("/api/chat",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});if(!r.ok)throw new Error("api");return r.json()}
async function raw(){if(RAW)return RAW;const d=await fetch("data.json").then(r=>r.json());RAW=Object.fromEntries(d.items.map(x=>[x.id,x]));
 try{const ph=await fetch("cat_phone.json").then(r=>r.json());for(const x of ph.items||[]){const o=(x.of||[]).slice().sort((a,b)=>(a.p||9e9)-(b.p||9e9))[0]||{};RAW[x.id]={id:x.id,t:x.t,im:x.im,b:x.b,k:"phone",c:"new",p:o.p||0,o:0,u:o.u||"",s:o.s||"",m:x.id,cpu:"",r:x.a&&x.a.ram||"",st:x.a&&x.a.st?x.a.st+"GB":"",gpu:x.a&&x.a.net||"",sc:""}}}catch(_){}
 return RAW}
const SAVE=()=>{try{sessionStorage.cs=JSON.stringify(CS)}catch(_){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CONDL={new:"جديد",likely_used:"غالبًا مستعمل",used:"مستعمل",imported_new:"جديد استيراد",new_or_unspecified:"الحالة مش واضحة"};
const SLOTO=["device","use","fac","year","games","apps","screen","carry","battery","brand","cond","budget","mbrand","mstorage","mnet","mprio","mbudget"];
const SLOT={device:"الجهاز",mbrand:"الماركة",mstorage:"التخزين",mnet:"الشبكة",mprio:"الأهم",mbudget:"الميزانية",use:"الاستخدام",fac:"الكلية",year:"السنة",games:"الألعاب",apps:"البرامج",screen:"الشاشة",carry:"الشيل",battery:"البطارية",brand:"الماركة",cond:"الحالة",budget:"الميزانية"};
const BR={lenovo:"Lenovo",hp:"HP",dell:"Dell",asus:"ASUS",apple:"Apple",msi:"MSI",acer:"Acer"};
function slotVal(p,k){if(k==="device")return{phone:"موبايل",laptop:"لابتوب"}[p.device]||p.device;
 if(k==="mbrand")return p.mbrand==="any"?"مش فارق":p.mbrand;
 if(k==="mstorage")return p.mstorage==="any"?"مش فارق":p.mstorage+" جيجا";
 if(k==="mnet")return p.mnet==="5g"?"5G":"مش شرط";
 if(k==="mprio")return{camera:"الكاميرا",gaming:"الألعاب",battery:"البطارية",bal:"متوازن"}[p.mprio]||p.mprio;
 if(k==="mbudget")return fmt(p.mbudget)+" جنيه";
 if(k==="use")return{student:"مذاكرة وكلية",office:"شغل مكتبي",code:"برمجة",design:"تصميم ومونتاج",eng:"هندسة",gaming:"ألعاب"}[p.use]||p.use;
 if(k==="fac")return{eng:"هندسة",med:"طب/صيدلة",agri:"زراعة",sci:"علوم",comm:"تجارة",cs:"حاسبات",arch:"عمارة/فنون",law:"حقوق/آداب",edu:"تربية",lang:"ألسن",mass:"إعلام",tour:"سياحة"}[p.fac]||p.fac;
 if(k==="year")return({pg:"دراسات عليا"}[p.year])||("سنة "+p.year);
 if(k==="games")return(p.games||[]).map(g=>g.name).slice(0,3).join("، ");
 if(k==="apps")return(p.apps||[]).map(g=>g.name).slice(0,3).join("، ");
 if(k==="screen")return{s13:"صغيرة",s15:"متوسطة",s17:"كبيرة",any:"أي حجم"}[p.screen]||p.screen;
 if(k==="carry")return{yes:"هشيله كتير",some:"أحيانًا",no:"هيفضل مكانه"}[p.carry]||p.carry;
 if(k==="battery")return{yes:"مهمة",no:"مش مهمة"}[p.battery]||p.battery;
 if(k==="brand")return p.brand==="any"?"مش فارق":(BR[p.brand]||p.brand);
 if(k==="cond")return{new:"جديد بس",used:"مستعمل مقبول",any:"مش فارق"}[p.cond]||p.cond;
 if(k==="budget")return fmt(p.budget)+" جنيه";
 return p[k]}
/* ---------- shell ---------- */
const CSS=`
#chat{box-shadow:0 -8px 40px rgba(20,40,38,.18)}
#chat header{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--br,#e3eae8);background:var(--card,#fff)}
#chat header .av{width:34px;height:34px;border-radius:12px;background:var(--brand,#1d7a74);color:#fff;display:grid;place-items:center;flex:none}
#chat header .ct{flex:1;min-width:0}#chat header .ct b{display:block;font-size:14.5px}#chat header .ct small{color:var(--mut,#6b7a77);font-size:11.5px}
#chat header button.hb{width:32px;height:32px;border-radius:10px;border:1px solid var(--br,#e3eae8);background:transparent;color:var(--ink,#17252e);cursor:pointer;font-size:15px;display:grid;place-items:center;flex:none}
#chat header button.hb:hover{background:var(--mist,#eef4f2)}
#chat .pbar{height:3px;background:var(--mist,#eef4f2)}#chat .pbar i{display:block;height:100%;background:var(--brand,#1d7a74);width:4%;transition:width .4s;border-radius:99px}
#chat .pt{font-size:11px;color:var(--mut,#6b7a77);padding:4px 12px 0;text-align:start}
#chat .eds{display:flex;gap:5px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;padding:5px 12px 2px;flex:none;scrollbar-width:none;-webkit-overflow-scrolling:touch}#chat .eds::-webkit-scrollbar{display:none}
#chat .eds button{font-size:11px;padding:3px 9px;border-radius:99px;border:1px dashed var(--br,#cfddda);background:transparent;color:var(--mut,#5a6b68);cursor:pointer;flex:none;white-space:nowrap}
#chat .eds button:hover{border-color:var(--brand,#1d7a74);color:var(--brand,#1d7a74)}
#chat .eds button b{color:var(--ink,#1c2b28);font-weight:600}
#chat .log{gap:10px;scroll-padding-bottom:12px;padding-bottom:6px}
#chat .m{padding:0;border-radius:0;background:none;white-space:normal;max-width:100%;align-self:stretch}
#chat .m .mini{padding:0;border:none;align-self:auto;gap:0}
#chat .m{display:flex;gap:7px;align-items:flex-end;max-width:100%}
#chat .m .mini{width:24px;height:24px;border-radius:9px;background:var(--mist,#eef4f2);color:var(--brand,#1d7a74);display:grid;place-items:center;flex:none}
#chat .m .mini .i{width:14px;height:14px}
#chat .m .tx{max-width:86%;padding:9px 13px;border-radius:16px;font-size:14px;line-height:1.75;white-space:pre-wrap;word-break:break-word}
#chat .m.a .tx{background:var(--mist,#eef4f2);color:var(--ink,#1c2b28);border-end-start-radius:5px}
#chat .m.u{justify-content:flex-end}#chat .m.u .tx{background:var(--brand,#1d7a74);color:#fff;border-end-end-radius:5px}
#chat .dots{display:inline-flex;gap:4px;padding:4px 2px}#chat .dots i{width:6px;height:6px;border-radius:50%;background:var(--mut,#8ba39e);animation:cbn 1s infinite}
#chat .dots i:nth-child(2){animation-delay:.15s}#chat .dots i:nth-child(3){animation-delay:.3s}
@keyframes cbn{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
#chat .pw{display:flex;flex-direction:column;gap:10px;align-self:stretch}
#chat .pk{display:flex;gap:10px;background:var(--card,#fff);border:1px solid var(--br,#e3eae8);border-radius:16px;padding:10px;animation:cup .35s both}
@keyframes cup{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#chat .pk .im{width:74px;height:74px;border-radius:12px;background:var(--mist,#eef4f2) center/cover no-repeat;flex:none;display:grid;place-items:center;color:var(--mut,#8ba39e)}
#chat .pk .pb2{flex:1;min-width:0}
#chat .pk h3{font-size:13px;margin:0 0 4px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#chat .pk .sps{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}
#chat .pk .sp2{font-size:10.5px;background:var(--mist,#eef4f2);color:var(--ink,#1c2b28);padding:2px 8px;border-radius:99px}
#chat .pk .why{font-size:12.5px;color:var(--mut,#4d5f5b);line-height:1.7;margin:6px 0;display:flex;gap:5px}
#chat .pk .why .i{width:14px;height:14px;flex:none;margin-top:3px;color:var(--brand,#1d7a74)}
#chat .pk .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#chat .pk .pr{font-size:16px;font-weight:800;color:var(--brand,#1d7a74);font-family:"SG","Alexandria",sans-serif}
#chat .pk .old{font-size:11.5px;color:var(--mut,#8ba39e);text-decoration:line-through;margin-inline-start:6px}
#chat .pk .tag{font-size:10.5px;background:var(--mist,#eef4f2);padding:2px 8px;border-radius:99px;color:var(--mut,#5a6b68)}
#chat .pk .warn{margin:6px 0 0;font-size:11.5px;background:#fdf3e7;color:#8a5a18;border:1px solid #f3ddb8;padding:6px 10px;border-radius:10px;line-height:1.6}
#chat .pk .acts{display:flex;gap:6px;margin-top:8px}
#chat .pk .acts .btn.sm{font-size:12px;padding:7px 12px}
#chat .pk .cmp.on{background:var(--brand,#1d7a74);color:#fff;border-color:var(--brand,#1d7a74)}
#chat .cmps{display:none;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 12px;border-top:1px solid var(--br,#e3eae8);background:var(--mist,#eef4f2)}
#chat .cmps.show{display:flex}
#chat .cmps span{font-size:12px;color:var(--ink,#1c2b28)}
#chat .cmps .btn{font-size:12px;padding:6px 12px}
#chat .cmpT{overflow-x:auto;align-self:stretch;background:var(--card,#fff);border:1px solid var(--br,#e3eae8);border-radius:14px;padding:8px}
#chat .cmpT table{border-collapse:collapse;min-width:100%;font-size:12px}
#chat .cmpT th,#chat .cmpT td{padding:7px 10px;border-bottom:1px solid var(--br,#eef2f1);text-align:start;vertical-align:top}
#chat .cmpT th{color:var(--mut,#6b7a77);font-weight:600;white-space:nowrap}
#chat .cmpT td img{width:64px;height:64px;object-fit:contain;border-radius:10px;background:var(--mist,#eef4f2)}
#chat .cmpT .best{color:var(--brand,#1d7a74);font-weight:800}
#chat .cmpT .ttl{font-size:11.5px;max-width:180px}
#chat .rate{display:flex;gap:4px;align-items:center;align-self:center;background:var(--card,#fff);border:1px solid var(--br,#e3eae8);padding:8px 14px;border-radius:99px;font-size:12.5px;color:var(--mut,#5a6b68)}
#chat .rate button{background:none;border:none;font-size:19px;cursor:pointer;color:#d5dedc;padding:0 2px;transition:transform .12s}
#chat .rate button.on{color:#f2a93b}#chat .rate button:hover{transform:scale(1.2)}
#chat .qc{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px}
#chat .qc button.chip{font-size:13px;padding:7px 13px;border-radius:99px;border:1px solid var(--br,#cfddda);background:var(--card,#fff);color:var(--ink,#1c2b28);cursor:pointer}
#chat .qc button.chip:hover{border-color:var(--brand,#1d7a74);color:var(--brand,#1d7a74)}
#chat .qc button.qkc{background:var(--mist,#eef4f2);border-style:solid;font-weight:600}
#chat .sub{font-size:10.5px;color:var(--mut,#8ba39e);padding:0 12px 8px;line-height:1.6}
@media(max-width:600px){#chat .pk .im{width:60px;height:60px}#chat .cmpT td img{width:48px;height:48px}}
`;
function shell(){const w=$("#chat");if(!w)return false;
 if(!$("#chatcss")){const st=document.createElement("style");st.id="chatcss";st.textContent=CSS;document.head.appendChild(st)}
 w.innerHTML=`<header><div class="av"><svg class="i" aria-hidden="true"><use href="#i-bot"/></svg></div><div class="ct"><b>مساعد اللابتوب والموبايل</b><small>بسألك شوية أسئلة وبرشحلك الأنسب بأسعار النهاردة</small></div><button class="hb" id="cback" title="رجوع خطوة" style="display:none">↩</button><button class="hb" id="crs" title="ابدأ من جديد">↻</button><button class="hb" id="cx" aria-label="إغلاق">✕</button></header><div class="pbar"><i id="pb"></i></div><div class="pt" id="pt"></div><div class="eds" id="eds"></div><div id="log" class="log"></div><div class="cmps" id="cmps"></div><div class="qc" id="qc"></div><form class="cin" id="cf"><input id="ci" placeholder="اكتب ردك هنا..." autocomplete="off"><button class="btn">ابعت</button></form><div class="sub">الأسعار والمواصفات من المحلات بس، والذكاء الاصطناعي بيفهم كلامك مش بيكتب أسعار. بنحفظ إجاباتك بدون اسمك (90 يوم) عشان نحسّن الشات.</div>`;
 $("#cx").onclick=()=>w.classList.remove("open");
 $("#crs").onclick=()=>cRestart(true);
 $("#cback").onclick=()=>goBack();
 $("#cf").onsubmit=e=>{e.preventDefault();const v=$("#ci").value.trim();$("#ci").value="";ans(v)};
 return true}
/* ---------- render ---------- */
let _stick=true;
function scrollLog(){const l=$("#log");if(!l)return;_stick=true;const go=()=>{l.scrollTop=l.scrollHeight};go();requestAnimationFrame(go)}
function addMsg(r,t,anim){const l=$("#log");if(!l)return Promise.resolve();const d=document.createElement("div");d.className="m "+r;
 d.innerHTML=(r==="a"?`<span class="mini"><svg class="i" aria-hidden="true"><use href="#i-bot"/></svg></span>`:"")+`<span class="tx"></span>`;
 l.appendChild(d);const tx=d.querySelector(".tx");
 if(anim&&r==="a")return typeInto(tx,t);tx.textContent=t;scrollLog();return Promise.resolve()}
async function typeInto(tx,t){tx.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';scrollLog();await sleep(420+Math.min(t.length*5,650));tx.textContent="";const step=Math.max(1,Math.ceil(t.length/55));for(let i=0;i<t.length;i+=step){tx.textContent=t.slice(0,i+step);await sleep(13)}scrollLog()}
function renderEds(){const e=$("#eds");if(!e)return;const p=CS&&CS.profile||{};const ks=SLOTO.filter(k=>(p[k]&&k!=="games"||k==="games"&&p.games&&p.games.length||k==="apps"&&p.apps&&p.apps.length)&&!(k==="budget"&&p.device==="phone"&&p.mbudget));
 e.innerHTML="";ks.forEach(k=>{const v=slotVal(p,k);if(!v)return;const b=document.createElement("button");b.innerHTML=`${SLOT[k]}: <b>${esc(String(v).slice(0,26))}</b> ✏️`;b.title="دوس لتعديل الإجابة دي";b.onclick=()=>editSlot(k);e.appendChild(b)})}
function pickHTML(pick,i){const x=RAW[pick.id];if(!x)return"";
 const old=+x.o>x.p*1.05?`<span class="old">${fmt(+x.o)}</span>`:"";
 const sp=[x.cpu,x.r?x.r+" جيجا رام":"",x.st,x.gpu||"",x.sc?x.sc+'"':""].filter(Boolean).map(t=>`<span class="sp2">${esc(t)}</span>`).join("");
 const warn=pick.susp?`<div class="warn"> السعر ده أرخص من متوسط نفس الموديل بشكل ملحوظ. اتأكد من سمعة المحل وحالة الجهاز، ومتدفعش قبل المعاينة.</div>`:(/used/.test(x.c)?`<div class="warn">جهاز مستعمل أو غالبًا مستعمل: عاينه وجربه قبل الدفع، وقابل البائع في مكان عام.</div>`:"");
 return `<div class="pk" style="animation-delay:${i*110}ms"><div class="im" style="background-image:url('${esc(x.im||"")}')">${x.im?"":'<svg class="i" aria-hidden="true"><use href="#i-lap"/></svg>'}</div><div class="pb2"><h3>${esc(x.t.slice(0,80))}</h3><div class="row"><span class="tag">${esc(CONDL[x.c]||"")}</span><span class="tag">${esc(String(x.s).replace(/^www\./,"").replace(/\.(com|eg|store|net).*$/,""))}</span></div><div class="sps">${sp}</div><div class="why"><svg class="i" aria-hidden="true"><use href="#i-se"/></svg><span>${esc(pick.reason||"")}</span></div>${warn}<div class="row" style="justify-content:space-between"><div class="pr">${fmt(x.p)} <small style="font-size:11px">جنيه</small>${old}</div></div><div class="acts"><button class="btn sm cmp" data-id="${esc(pick.id)}">⇄ قارن</button><a class="btn sm" target="_blank" rel="noopener" href="${esc(x.u)}">افتح في المحل</a><a class="btn sec sm" href="${x.k==="phone"?"#/p/"+encodeURIComponent(x.id):"#/p/l"+esc(x.m)}" onclick="document.querySelector('#chat').classList.remove('open')">في الموقع</a></div></div></div>`}
function renderPicks(picks,withRate){const l=$("#log");const d=document.createElement("div");d.className="pw";
 d.innerHTML=picks.map((p,i)=>pickHTML(p,i)).join("");
 if(withRate){d.insertAdjacentHTML("beforeend",`<div class="rate"><span>الترشيحات عجبتك؟</span>${[1,2,3,4,5].map(v=>`<button data-v="${v}" aria-label="${v} نجوم">★</button>`).join("")}</div>`)}
 l.appendChild(d);scrollLog();
 d.querySelectorAll(".cmp").forEach(b=>b.onclick=()=>toggleCmp(b.dataset.id,b));
 const rt=d.querySelector(".rate");if(rt)rt.querySelectorAll("button").forEach(b=>b.onclick=()=>{rt.querySelectorAll("button").forEach(x=>x.classList.toggle("on",+x.dataset.v<=+b.dataset.v));post('/api/fb',{v:+b.dataset.v,picks:picks.map(p=>p.id)});setTimeout(()=>rt.innerHTML='<span class="sub">شكرًا على تقييمك، بيساعدنا نحسّن </span>',350)})}
function toggleCmp(id,btn){CS.cmp=CS.cmp||[];const i=CS.cmp.indexOf(id);if(i>=0)CS.cmp.splice(i,1);else{if(CS.cmp.length>=3){CS.cmp.shift()}$CS_push(id)}
 function $CS_push(x){CS.cmp.push(x)}
 renderTray();document.querySelectorAll("#chat .cmp").forEach(b=>{const on=CS.cmp.includes(b.dataset.id);b.classList.toggle("on",on);b.textContent=on?"✓ هتقارنه":"⇄ قارن"})}
function renderTray(){const t=$("#cmps");if(!t)return;const n=(CS.cmp||[]).length;
 if(!n){t.className="cmps";t.innerHTML="";return}
 t.className="cmps show";t.innerHTML=`<span>حددت ${n} للمقارنة${n<2?" (اختار واحد كمان على الأقل)":""}</span><button class="btn" id="cmpgo" ${n<2?"disabled":""}>اعرض المقارنة</button><button class="btn sec" id="cmpclr">مسح</button>`;
 $("#cmpclr").onclick=()=>{CS.cmp=[];renderTray();document.querySelectorAll("#chat .cmp").forEach(b=>{b.classList.remove("on");b.textContent="⇄ قارن"})};
 $("#cmpgo").onclick=()=>showCmp()}
function showCmp(){const ids=(CS.cmp||[]).map(id=>RAW[id]).filter(Boolean);if(ids.length<2)return;
 const rows=[["السعر",x=>{const best=Math.min(...ids.map(y=>y.p));return`<span class="${x.p===best?"best":""}">${fmt(x.p)} جنيه</span>`}],["السعر الأصلي",x=>+x.o>x.p*1.05?`<span style="text-decoration:line-through;color:var(--mut)">${fmt(+x.o)}</span>`:"-"],["المعالج",x=>esc(x.cpu||"-")],["الرام",x=>x.r?x.r+" جيجا":"-"],["التخزين",x=>esc(x.st||"-")],["كارت الشاشة",x=>esc(x.gpu||"مدمج")],["الشاشة",x=>x.sc?x.sc+' بوصة':"-"],["الحالة",x=>esc(CONDL[x.c]||"-")],["المحل",x=>esc(String(x.s).replace(/^www\./,""))],["",x=>`<a class="btn sm" target="_blank" rel="noopener" href="${esc(x.u)}">افتح</a>`]];
 const d=document.createElement("div");d.className="cmpT";
 d.innerHTML=`<table><tr><th></th>${ids.map(x=>`<td><img src="${esc(x.im||"")}" alt="" referrerpolicy="no-referrer"><div class="ttl">${esc(x.t.slice(0,60))}</div></td>`).join("")}</tr>${rows.map(([l,f])=>`<tr><th>${l}</th>${ids.map(x=>`<td>${f(x)}</td>`).join("")}</tr>`).join("")}</table>`;
 $("#log").appendChild(d);scrollLog()}
/* ---------- flow ---------- */
function setChips(next){const q=$("#qc");if(!q)return;q.innerHTML="";const pt=$("#pt"),pb=$("#pb");
 if(next&&next.key!=="done"&&next.key!=="bwarn"){pt.textContent=`سؤال ${Math.min(next.done+1,next.total)} من ${next.total}`;pb.style.width=(next.done/next.total*100)+"%"}
 else if(next&&next.key==="done"){pt.textContent="خلصت الترشيحات ✔";pb.style.width="100%"}else{pt.textContent="";pb.style.width=(next?60:4)+"%"}
 (next&&next.chips||[]).forEach((c,i)=>{const b=document.createElement("button");b.className="chip";b.textContent=c.l;b.onclick=()=>ans(c.l,c.v);q.appendChild(b)});
 if(next&&next.key==="device"&&!CS.log.some(m=>m.r==="u")){QUICK.forEach(([k,l])=>{const b=document.createElement("button");b.className="chip qkc";b.textContent=l;b.onclick=()=>ans(l,"qk:"+k);q.appendChild(b)})}
 scrollLog()}
async function handle(j){const before=CS.step;CS.profile=j.profile||CS.profile;
 if(j.reply){CS.log.push({r:"a",t:j.reply});await addMsg("a",j.reply,true)}
 if(j.picks&&j.picks.length){await raw();CS.log.push({r:"p",picks:j.picks});renderPicks(j.picks,!!(j.next&&j.next.key==="done"));post('/api/save',{profile:{...CS.profile,name:undefined},turns:CS.log.filter(m=>m.r==="u").map(m=>m.t).slice(-40),picks:j.picks.map(p=>p.id)})}
 if(j.next&&j.next.q&&(j.side||!(j.picks&&j.picks.length))){CS.log.push({r:"a",t:j.next.q});await addMsg("a",j.next.q,true)}
 if(j.next){CS.step=j.next.key==="done"?null:j.next.key;CS.next=j.next;
  if(!j.unclear&&!j.side&&before&&before!==CS.step&&before!=="bwarn"&&j.next.key!=="bwarn"){CS.hist.push(before);if(CS.hist.length>12)CS.hist.shift()}}
 setChips(j.next);renderEds();
 const bb=$("#cback");if(bb)bb.style.display=(CS.hist.length?"grid":"none");
 SAVE()}
const QUICK=[["quiz"," ترشيح سريع في 3 أسئلة"],["ph10","أحسن موبايل تحت 10,000"],["ph1216","موبايلات من 12 لـ 16 ألف"],["phstrong","أقوى موبايل عندنا"],["lapstudy","أحسن لابتوب للمذاكرة"]];
async function ans(t,v){if(BUSY||!t&&!v)return;BUSY=true;$("#qc").innerHTML="";
 if(v==="restart"){BUSY=false;return cRestart(true)}
 CS.log.push({r:"u",t});await addMsg("u",t);
 try{const j=await api(v&&v.startsWith("qk:")?{profile:CS.profile||{},step:"quick",text:t,value:v}:{profile:CS.profile,step:CS.step||(CS.next&&CS.next.key==="done"?"budget":null),text:t,value:v});await handle(j)}
 catch(e){await addMsg("a","النت أو الشات واقف شوية  جرب تاني.");setChips(CS.next)}
 BUSY=false}
async function editSlot(k){if(BUSY)return;BUSY=true;
 try{const j=await api({profile:CS.profile,action:"goto",target:k});CS.log.push({r:"a",t:"✏️ بنعدّل: "+SLOT[k]});await addMsg("a","✏️ بنعدّل: "+SLOT[k]);await handle(j)}catch(e){await addMsg("a","حصلت مشكلة، جرب تاني.")}BUSY=false}
async function goBack(){if(BUSY||!CS.hist.length)return;const k=CS.hist.pop();BUSY=true;
 try{const j=await api({profile:CS.profile,action:"goto",target:k});CS.log.push({r:"a",t:"↩ رجعنا خطوة: "+SLOT[k]});await addMsg("a","↩ رجعنا خطوة: "+SLOT[k]);await handle(j)}catch(e){await addMsg("a","حصلت مشكلة، جرب تاني.")}BUSY=false}
async function cRestart(force){if(BUSY)return;CS={profile:{},step:null,next:null,log:[],hist:[],cmp:[]};sessionStorage.removeItem("cs");shell2();
 BUSY=true;try{const j=await api({start:true});await handle(j)}catch(e){await addMsg("a","الشات مش متاح دلوقتي، جرب بعد شوية.")}BUSY=false}
function shell2(){$("#log").innerHTML="";$("#eds").innerHTML="";renderTray();const bb=$("#cback");if(bb)bb.style.display="none";setChips(null)}
window.openChat=function(){const w=$("#chat");if(!w)return;w.classList.add("open");if(!CS)init()};
let _sbound=false;
function init(){if(!shell())return;
 if(!_sbound){_sbound=true;const ci=$("#ci");if(ci)ci.addEventListener("focus",()=>setTimeout(scrollLog,350));if(window.visualViewport)window.visualViewport.addEventListener("resize",scrollLog);window.addEventListener("resize",scrollLog);const lg=$("#log");if(lg){lg.addEventListener("scroll",()=>{_stick=lg.scrollTop+lg.clientHeight>=lg.scrollHeight-40});new ResizeObserver(()=>{if(_stick)lg.scrollTop=lg.scrollHeight}).observe(lg);new MutationObserver(()=>{if(_stick)lg.scrollTop=lg.scrollHeight}).observe(lg,{childList:true,subtree:true,characterData:true})}}
 let s=null;try{s=JSON.parse(sessionStorage.cs||"null")}catch(_){}
 if(!s||!s.log||!s.log.length){cRestart();return}
 CS={cmp:[],hist:[],...s};renderTray();
 (async()=>{try{await raw()}catch(_){}
  for(const m of CS.log){if(m.r==="p")renderPicks(m.picks,false);else await addMsg(m.r,m.t,false)}
  setChips(CS.next);renderEds();const bb=$("#cback");if(bb)bb.style.display=(CS.hist.length?"grid":"none")})()}
function bind(){const f=$("#fab"),h=$("#hchat");if(f)f.onclick=openChat;if(h)h.onclick=openChat}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();
})();
