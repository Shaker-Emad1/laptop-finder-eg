// Guided AI chat widget. Prices/specs always rendered from data.json (D), never from the AI.
let CS=null,BUSY=false;const SID=(()=>{let s=localStorage.sid;if(!s){s=Math.random().toString(36).slice(2,12)+Date.now().toString(36);localStorage.sid=s}return s})();
function post(u,b){try{fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sid:SID+(CS&&CS.run||''),...b})})}catch(_){}}
const SAVE=()=>{try{sessionStorage.cs=JSON.stringify({profile:CS.profile,step:CS.step,next:CS.next,log:CS.log})}catch(_){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function cwRender(){const w=$("#cw");if(!w)return;
 w.innerHTML=`<div class="chead"><div class="av">🤖</div><div class="ct"><b>مساعد اللابتوب</b><small>بسألك شوية أسئلة وبرشحلك الأنسب</small></div><button class="rs" onclick="cwRestart()" title="ابدأ من جديد">↻</button></div><div class="pbar"><i id="pb"></i></div><div class="pt" id="pt"></div><div id="log" class="log"></div><div class="qc" id="qc"></div><form class="comp" onsubmit="return cwSend(event)"><input id="msg" placeholder="اكتب ردك هنا..." autocomplete="off"><button class="btn">ابعت</button></form><div class="sub" style="margin-top:8px">الأسعار والمواصفات من المحلات بس. بنحفظ إجاباتك بدون اسمك أو أي بيانات تعريف (90 يوم) عشان نحسّن الشات.</div>`;}
function addMsg(r,t,anim){const l=$("#log");if(!l)return null;const d=document.createElement("div");d.className="b "+r;if(r==="a"){d.innerHTML=`<span class="mini">🤖</span><span class="tx"></span>`;}else d.innerHTML=`<span class="tx"></span>`;l.appendChild(d);const tx=d.querySelector(".tx");
 if(anim&&r==="a"){return typeInto(tx,t,d)}tx.textContent=t;d.scrollIntoView({block:"end",behavior:"smooth"});return Promise.resolve()}
async function typeInto(tx,t,d){tx.innerHTML='<span class="dots"><i></i><i></i><i></i></span>';d.scrollIntoView({block:"end",behavior:"smooth"});await sleep(450+Math.min(t.length*6,700));tx.textContent="";const step=Math.max(1,Math.ceil(t.length/60));for(let i=0;i<t.length;i+=step){tx.textContent=t.slice(0,i+step);await sleep(16);}d.scrollIntoView({block:"end",behavior:"smooth"})}
function pickCards(picks){const h=picks.map((p,i)=>{const x=D.find(y=>y.id==p.id);if(!x)return"";const old=+x.o>x.p*1.05?`<span class="old">${fmt(+x.o)}</span>`:"";
 const sp=[x.cpu,x.r?x.r+" جيجا رام":"",x.st,x.gpu||"",x.sc?x.sc+'"':""].filter(Boolean).map(s=>`<span class="sp2">${e(s)}</span>`).join("");
 return `<div class="pk" style="animation-delay:${i*120}ms"><div class="rk">${i+1}</div><div class="im" style="background-image:url('${e(x.im)}')">${x.im?"":"💻"}</div><div class="pb2"><h3>${e(x.t.slice(0,70))}</h3><div class="row">${cond(x.c)}<span class="tag">${e(x.s.replace(/\.(com|eg|store|net).*$/,""))}</span></div><div class="sps">${sp}</div><div class="why">💬 ${e(p.reason)}</div><div class="row" style="justify-content:space-between"><div class="pr">${fmt(x.p)}${old}</div><a class="btn sm" target="_blank" rel="noopener" href="${e(x.u)}">افتح في المحل</a></div></div></div>`}).join("");
 return `<div class="picks2">${h}</div>`}
function fbv(v,el){post('/api/fb',{v,picks:(CS.log.filter(m=>m.r==='p').slice(-1)[0]||{picks:[]}).picks.map(p=>p.id)});el.parentNode.innerHTML='<span class="sub">شكرًا على رأيك 🙏</span>'}
function addPicks(picks){const l=$("#log");const d=document.createElement("div");d.className="pw";d.innerHTML=pickCards(picks)+'<div class="fb"><span>الترشيحات دي مناسبة؟</span><button class="ib" onclick="fbv(1,this)">👍</button><button class="ib" onclick="fbv(-1,this)">👎</button></div>';l.appendChild(d);d.scrollIntoView({block:"start",behavior:"smooth"})}
function setChips(next){const q=$("#qc");if(!q)return;q.innerHTML="";const pt=$("#pt"),pb=$("#pb");
 if(next&&next.key!=="done"&&next.key!=="name"){pt.textContent=`سؤال ${Math.min(next.done+1,next.total)} من ${next.total}`;pb.style.width=(next.done/next.total*100)+"%"}
 else if(next&&next.key==="done"){pt.textContent="اتمّت الترشيحات ✅";pb.style.width="100%"}else{pt.textContent="";pb.style.width="4%"}
 (next&&next.chips||[]).forEach((c,i)=>{const b=document.createElement("button");b.className="chip";b.style.animationDelay=(i*50)+"ms";b.textContent=c.l;b.onclick=()=>cwAnswer(c.l,c.v);q.appendChild(b)})}
async function api(body){const r=await fetch("/api/chat",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});return r.json()}
async function cwHandle(j){CS.profile=j.profile||CS.profile;if(j.reply){CS.log.push({r:"a",t:j.reply});await addMsg("a",j.reply,true)}
 if(j.picks&&j.picks.length){CS.log.push({r:"p",picks:j.picks});addPicks(j.picks);post('/api/save',{profile:CS.profile,turns:CS.log.filter(m=>m.r==='u').map(m=>m.t),picks:j.picks.map(p=>p.id)})}
 if(j.next&&j.next.q&&!(j.picks&&j.picks.length)){CS.log.push({r:"a",t:j.next.q});await addMsg("a",j.next.q,true)}
 if(j.next){CS.step=j.next.key==="done"?null:j.next.key;CS.next=j.next}setChips(j.next);SAVE()}
async function cwAnswer(label,value){if(BUSY)return;if(value==="restart")return cwRestart();BUSY=true;$("#qc").innerHTML="";CS.log.push({r:"u",t:label});await addMsg("u",label);
 try{const j=await api({profile:CS.profile,step:CS.step||(CS.next&&CS.next.key==="done"?"budget":null),text:label,value});await cwHandle(j)}catch(err){await addMsg("a","النت أو الشات واقف شوية 😅 جرب تاني.",false);setChips(CS.next)}BUSY=false}
function cwSend(ev){ev.preventDefault();const i=$("#msg"),t=i.value.trim();if(!t)return false;i.value="";cwAnswer(t,undefined);return false}
async function cwRestart(){if(BUSY)return;CS={profile:{},step:"name",next:null,log:[]};sessionStorage.removeItem("cs");cwRender();BUSY=true;try{const j=await api({start:true});await cwHandle(j)}catch(e){await addMsg("a","الشات مش متاح دلوقتي.",false)}BUSY=false}
function initChat(){const w=$("#cw");if(!w)return;let s=null;try{s=JSON.parse(sessionStorage.cs||"null")}catch(_){}
 if(!s||!s.log||!s.log.length)return cwRestart();CS=s;CS.log=s.log;cwRender();CS.log.forEach(m=>{if(m.r==="p")addPicks(m.picks);else addMsg(m.r,m.t,false)});setChips(CS.next);const l=$("#log");}
