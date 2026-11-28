// unit test of the sync retry-later behavior in site/index.html (stubs fetch/localStorage/DOM). Usage: node eval/sync_ui_test.js
const fs=require("fs");const h=fs.readFileSync("site/index.html","utf8");
const a=h.indexOf("const SYNCBAD"),b=h.indexOf("function mergeIn");const c=h.indexOf("async function mkCode"),d=h.indexOf("async function useCode");
const src=h.slice(a,b)+h.slice(c,d);
let fails=0;const ok=(n,v)=>{console.log((v?"PASS ":"FAIL ")+n);if(!v)fails++};
(async()=>{
 for(const mode of ["busy503","network","ok"]){
  const store={},sess={},els={scmsg:{textContent:""}};let FV=[],FP={},AL={},SC="abcdefghjkmn",favs=()=>{},intervals=[];
  const localStorage={getItem:k=>store[k],setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k],get sc(){return store.sc},set sc(v){store.sc=v},get syncPending(){return store.syncPending},set syncPending(v){store.syncPending=v},removeItem(k){delete store[k]}};
  const sessionStorage=sess;const $=s=>els[s.slice(1)];const setInterval=f=>intervals.push(f);const SD=()=>({fv:FV,fp:FP,al:AL});
  const fetch=async()=>{if(mode==="network")throw new Error("net");if(mode==="busy503")return{ok:false,status:503,json:async()=>({ok:false,error:"busy",retry:true})};return{ok:true,status:200,json:async()=>({ok:true,code:"newcodenewco"})}};
  const f=new Function("localStorage","sessionStorage","$","setInterval","SD","fetch","favs","let SC="+JSON.stringify(SC)+";"+src+";return{sync,mkCode,get SC(){return SC}}")(localStorage,sessionStorage,$,setInterval,SD,fetch,favs);
  await f.sync();
  if(mode==="ok"){ok("ok: lastSync set, no pending",!!sess.lastSync&&!store.syncPending)}
  else{ok(mode+": pending flag set",store.syncPending==="1");ok(mode+": lastSync NOT set (will retry)",!sess.lastSync)}
  if(mode==="busy503"){ok("busy: message shown",els.scmsg.textContent.includes("اتحفظ على جهازك"))}
  const store2={};
  const r=await f.mkCode();
  if(mode==="ok")ok("ok: mkCode true",r===true);else ok(mode+": mkCode false + message",r===false&&/محفوظة على جهازك/.test(els.scmsg.textContent));
 }
 console.log(fails?"SYNC-UI FAIL "+fails:"SYNC-UI PASS");process.exit(fails?1:0);
})();
