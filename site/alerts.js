// Anonymous sync code + Web Push price alerts. Stores only product ids, target prices and push endpoints under a random code (no personal data).
const enc=new TextEncoder();
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const sha=async s=>b64u(await crypto.subtle.digest("SHA-256",enc.encode(s)));
const CODE=/^[A-Za-z0-9]{12}$/,PID=/^[A-Za-z0-9_.\-]{2,80}$/;
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
function newCode(){const a=crypto.getRandomValues(new Uint8Array(12)),c="abcdefghjkmnpqrstuvwxyz23456789";return[...a].map(x=>c[x%c.length]).join("")}
function cleanData(d){d=d||{};const ids=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&PID.test(x)).slice(0,200):[];
 const nums=o=>{const r={};if(o&&typeof o==="object")for(const k of Object.keys(o).slice(0,200)){const v=+o[k];if(PID.test(k)&&v>0&&v<1e8)r[k]=Math.round(v)}return r};
 return{fv:ids(d.fv),fp:nums(d.fp),al:nums(d.al)}}
async function vapidJwt(env,aud){const k=await crypto.subtle.importKey("jwk",JSON.parse(env.VAPID_PRIVATE),{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
 const h=b64u(enc.encode(JSON.stringify({typ:"JWT",alg:"ES256"}))),c=b64u(enc.encode(JSON.stringify({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:"https://laptop-finder-eg.pages.dev"})));
 const s=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},k,enc.encode(h+"."+c));return h+"."+c+"."+b64u(s)}
async function push(env,sub){const u=new URL(sub.endpoint);const jwt=await vapidJwt(env,u.origin);
 return fetch(sub.endpoint,{method:"POST",headers:{Authorization:"vapid t="+jwt+", k="+env.VAPID_PUBLIC,TTL:"86400",Urgency:"normal","Content-Length":"0"}})}
const short=t=>String(t||"").split(/\s+/).slice(0,6).join(" ");
async function prices(env,url){const r=await env.ASSETS.fetch(new Request(new URL("/prices.json",url)));return r.ok?r.json():{}}
async function check(rec,P){const n=rec.n||{},hits=[];
 for(const[id,t]of Object.entries(rec.al||{})){const q=P[id];if(q&&q[0]<=t&&n[id]!==q[0])hits.push({id,p:q[0],t:q[1],why:"وصل سعرك"})}
 for(const[id,f]of Object.entries(rec.fp||{})){const q=P[id];if(q&&q[0]<f*0.98&&n[id]!==q[0]&&!hits.some(h=>h.id===id)&&(rec.fv||[]).includes(id))hits.push({id,p:q[0],t:q[1],why:"نزل"})}
 return hits}
export async function handleAlerts(req,env,url){
 const path=url.pathname;if(!env.LOGS)return J({ok:false,error:"no storage"},503);
 if(path==="/api/sync"){
  if(req.method==="GET"){const code=url.searchParams.get("code")||"";if(!CODE.test(code))return J({ok:false},400);const r=await env.LOGS.get("s:"+code,"json");return r?J({ok:true,fv:r.fv,fp:r.fp,al:r.al,push:(r.subs||[]).length}):J({ok:false,error:"unknown"},404)}
  if(req.method!=="POST")return J({ok:false},405);
  let b;try{b=await req.json()}catch(e){return J({ok:false},400)}
  let code=b.code;const d=cleanData(b.data);
  if(code){if(!CODE.test(code))return J({ok:false},400);const old=await env.LOGS.get("s:"+code,"json");if(!old)return J({ok:false,error:"unknown"},404);{const nw={...old,...d};const strip=o=>JSON.stringify({fv:o.fv,fp:o.fp,al:o.al});if(strip(nw)===strip(old))return J({ok:true,code,same:true});await env.LOGS.put("s:"+code,JSON.stringify({...nw,t:Date.now()}),{expirationTtl:31536000})}return J({ok:true,code})}
  code=newCode();await env.LOGS.put("s:"+code,JSON.stringify({...d,subs:[],n:{},t:Date.now()}),{expirationTtl:31536000});return J({ok:true,code,created:true})}
 if(path==="/api/push/key")return J({key:env.VAPID_PUBLIC||""});
 if(path==="/api/push/sub"&&req.method==="POST"){
  let b;try{b=await req.json()}catch(e){return J({ok:false},400)}
  if(!CODE.test(b.code||""))return J({ok:false},400);const rec=await env.LOGS.get("s:"+b.code,"json");if(!rec)return J({ok:false,error:"unknown"},404);
  const e=b.sub&&b.sub.endpoint;if(typeof e!=="string"||!/^https:\/\//.test(e)||e.length>600)return J({ok:false},400);
  const had=(rec.subs||[]).some(s=>s.endpoint===e);if(!b.off&&had)return J({ok:true,push:rec.subs.length,same:true});if(b.off&&!had)return J({ok:true,push:(rec.subs||[]).length,same:true});
  rec.subs=(rec.subs||[]).filter(s=>s.endpoint!==e);if(b.off)rec.subs=rec.subs;else rec.subs.push({endpoint:e});rec.subs=rec.subs.slice(-5);
  await env.LOGS.put("s:"+b.code,JSON.stringify(rec),{expirationTtl:31536000});return J({ok:true,push:rec.subs.length})}
 if(path==="/api/push/msg"){const k=url.searchParams.get("k")||"";if(!/^[A-Za-z0-9_\-]{20,60}$/.test(k))return J({},400);const m=await env.LOGS.get("m:"+k,"json");return J(m||{title:"اخترنالك · تنبيه سعر",body:"في تغيير في أسعار منتجاتك",url:"/#/fav"})}
 if(path==="/api/push/run"&&req.method==="POST"){
  const day=new Date().toISOString().slice(0,10),cursor=url.searchParams.get("cursor")||"";
  if(!cursor){if(await env.LOGS.get("run:"+day))return J({ok:true,skipped:"already ran today"});try{await env.LOGS.put("run:"+day,"1",{expirationTtl:172800})}catch(e){return J({ok:false,error:"busy",retry:true},503)}}
  const P=await prices(env,req.url),l=await env.LOGS.list({prefix:"s:",limit:8,cursor:cursor||undefined});let sent=0,checked=0;
  let stopped=false;for(const k of l.keys){if(stopped)break;try{const rec=await env.LOGS.get(k.name,"json");if(!rec||!(rec.subs||[]).length)continue;checked++;
   const hits=await check(rec,P);if(!hits.length)continue;
   rec.n=rec.n||{};hits.forEach(h=>{rec.n[h.id]=h.p});
   const m=hits.length===1?{title:"اخترنالك · تنبيه سعر",body:short(hits[0].t)+" "+hits[0].why+" "+hits[0].p+" جنيه",url:"/#/p/"+hits[0].id}:{title:"اخترنالك · تنبيه سعر",body:hits.length+" منتجات في قائمتك سعرها اتغير",url:"/#/fav"};
   const keep=[];for(const s of rec.subs){const h=await sha(s.endpoint);await env.LOGS.put("m:"+h,JSON.stringify(m),{expirationTtl:172800});
    try{const r=await push(env,s);if(r.status===404||r.status===410)continue;if(r.ok)sent++}catch(e){}keep.push(s)}
   rec.subs=keep;await env.LOGS.put(k.name,JSON.stringify(rec),{expirationTtl:31536000})}catch(e){stopped=true}}
  return J({ok:!stopped,checked,sent,stopped:stopped||undefined,next:stopped?null:(l.list_complete?null:l.cursor)})}
 return null}
export const endpointHash=sha;
