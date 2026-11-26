// Cloudflare Pages advanced-mode worker: /api/chat (Workers AI) + static assets.
// Rules: the AI only understands the person and explains picks. Prices and specs come from data.json only.
const MODEL="@cf/meta/llama-3.1-8b-instruct-fast";
let DATA=null,DATA_AT=0;
async function getData(env,url){
  if(DATA&&Date.now()-DATA_AT<300000)return DATA;
  const r=await env.ASSETS.fetch(new Request(new URL("/data.json",url)));
  const j=await r.json();DATA=j;DATA_AT=Date.now();return j;
}
const USE={student:{cpu:1,ram:1,gpu:0},office:{cpu:1,ram:1,gpu:0},code:{cpu:2,ram:2,gpu:0},design:{cpu:2,ram:2,gpu:2},gaming:{cpu:2,ram:1,gpu:3},eng:{cpu:2,ram:2,gpu:1}};
function cpuTier(c){c=(c||"").toLowerCase();if(/apple m[1-9]/.test(c))return /pro|max/.test(c)?5:4;if(/ultra 9|i9|ryzen 9/.test(c))return 5;if(/ultra 7|i7|ryzen 7/.test(c))return 4;if(/ultra 5|i5|ryzen 5|core 5/.test(c))return 3;if(/i3|ryzen 3/.test(c))return 2;return 1}
function gpuTier(g){g=(g||"").toUpperCase();const m=g.match(/RTX(\d{4})/);if(m){const n=+m[1];return n>=5070?5:n>=4060?4:3}if(/MX|GTX/.test(g))return 2;if(/QUADRO|RTXA/.test(g))return 2;return 0}
function score(x,n){
  const u=USE[n.use]||USE.office;let why=[],s=0;const ct=cpuTier(x.cpu),gt=gpuTier(x.gpu),r=+x.r||0;
  s+=ct*u.cpu*5+Math.min(r,32)/4*u.ram*3+gt*u.gpu*6;
  if(x.g&&x.g>=11)s+=6,why.push("cpu gen "+x.g);if(x.g&&x.g<8)s-=8,why.push("old cpu");
  if(r>=16)why.push(r+"GB RAM");else if(r&&r<8)s-=8;
  if(u.gpu>=2&&gt>=3)why.push("GPU "+x.gpu);if(u.gpu>=3&&!gt)s-=25;
  if(n.cond=="new"&&/used/.test(x.c))s-=100;if(n.cond=="used"&&!/used/.test(x.c))s-=15;
  if(n.brand&&n.brand.length&&n.brand.some(b=>x.b&&x.b.toLowerCase().includes(b.toLowerCase())))s+=8,why.push("brand match");
  if(n.light&&x.sc&&+x.sc<=14.5)s+=6,why.push("light/small screen "+x.sc);
  s+=Math.min(s/(x.p/10000),8)*2;if(n.budget)s-=Math.max(0,x.p-n.budget)/1000*3;
  return{s,why};
}
function pick(items,n,k=5){
  const ok=items.filter(x=>(!n.budget||x.p<=n.budget)&&x.cpu&&x.r&&(x.g!==""||/apple/i.test(x.b)));
  const seen=new Set(),res=[];
  ok.map(x=>({x,...score(x,n)})).sort((a,b)=>b.s-a.s).forEach(o=>{if(res.length<k&&!seen.has(o.x.m)){seen.add(o.x.m);res.push(o)}});
  return res;
}
function parseJSON(t){try{const m=String(t).match(/\{[\s\S]*\}/);return m?JSON.parse(m[0]):null}catch(e){return null}}
async function llm(env,messages,max=400){
  const r=await env.AI.run(MODEL,{messages,max_tokens:max,temperature:0.2});
  const o=r.response;return typeof o==="string"?o:(o==null?"":JSON.stringify(o));
}
const SYS1=`You are the understanding step of an Egyptian laptop recommendation chat. Read the conversation (Egyptian Arabic or English) and output ONLY a JSON object:
{"need":{"use":"student|office|code|design|eng|gaming|null","budget":number or null (EGP, convert "25 ألف" to 25000),"cond":"new|used|any","brand":[],"light":true|false,"notes":""},"ready":true|false,"ask":""}
ready=true only when use AND budget are known. If not ready, "ask" is ONE short friendly question in casual Egyptian Arabic about what is missing (usage first, then budget). Never mention prices of products. "light" must be false unless the person explicitly asked for a light/portable/thin laptop (خفيف، بشيله معايا، سفر). Output JSON only.`;
const SYS2=`You write short reasons for laptop picks, in casual Egyptian Arabic, 1-2 sentences each. Use ONLY the facts given for each laptop (cpu, ram, gpu, condition, screen). Never state or guess prices, never invent specs. Write in Egyptian colloquial Arabic (مصري عامية) like: 'ده مناسب ليك عشان معالجه قوي ورامه 16 جيجا، بس خد بالك إنه مستعمل'. Do not write formal Arabic. Mention how it fits the person's need and one honest caveat if the condition is used or unconfirmed. Output ONLY a JSON array of strings, one per laptop in the same order.`;
export default{
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname!=="/api/chat")return env.ASSETS.fetch(req);
    if(req.method!=="POST")return new Response("POST only",{status:405});
    let body;try{body=await req.json()}catch(e){return Response.json({error:"bad json"},{status:400})}
    const msgs=(body.messages||[]).slice(-10).map(m=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content||"").slice(0,600)}));
    if(!msgs.length||!env.AI)return Response.json({error:"no input or AI binding"},{status:400});
    const data=await getData(env,url);
    let st=null,raw="";
    try{raw=await llm(env,[{role:"system",content:SYS1},...msgs],250);st=parseJSON(raw)}catch(e){return Response.json({reply:"النظام مشغول دلوقتي، جرب كمان شوية.",picks:[],error:"ai_unavailable",detail:body.debug?String(e).slice(0,300):undefined})}
    if(body.debug&&!st)return Response.json({raw:String(raw).slice(0,400)});
    if(!st||!st.need)return Response.json({reply:"ممكن تقولي هتستخدم اللابتوب في إيه وميزانيتك كام؟",picks:[]});
    const n=st.need;if(n.use==="null")n.use=null;
    if(!st.ready||!n.use||!n.budget)return Response.json({reply:st.ask||"هتستخدم اللابتوب في إيه، وميزانيتك تقريبًا كام؟",picks:[],need:n});
    const top=pick(data.items,n,5);
    if(!top.length)return Response.json({reply:"مفيش لابتوب مناسب بالميزانية دي دلوقتي. تقدر تزود الميزانية شوية أو تقبل مستعمل؟",picks:[],need:n});
    let reasons=[];
    try{
      const facts=top.map((o,i)=>`${i+1}. cpu=${o.x.cpu}; ram=${o.x.r}GB; gpu=${o.x.gpu||"integrated"}; condition=${o.x.c}; screen=${o.x.sc||"?"}`).join("\n");
      const out=await llm(env,[{role:"system",content:SYS2},{role:"user",content:`Person: use=${n.use}, budget=${n.budget} EGP, condition=${n.cond}, notes=${n.notes||""}\nLaptops:\n${facts}`}],500);
      const m=out.match(/\[[\s\S]*\]/);if(m)reasons=JSON.parse(m[0]);
    }catch(e){}
    const picks=top.map((o,i)=>({id:o.x.id,reason:(typeof reasons[i]==="string"&&reasons[i])||("مناسب لاستخدامك: "+(o.why.join("، ")||"أفضل قيمة في الميزانية")),ai:typeof reasons[i]==="string"}));
    return Response.json({reply:"دي أفضل 5 اختيارات حسب كلامك. الأسعار والمواصفات من المحلات مباشرة، والشرح من الذكاء الاصطناعي.",picks,need:n});
  }
};
