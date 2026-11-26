/* Motion layer. Loads GSAP, ScrollTrigger and Lenis lazily, only on capable devices.
   Skipped entirely for prefers-reduced-motion, Save-Data, or low-end phones (<=4 cores or <=2GB RAM).
   Without it the site still works: CSS reveals + hover states remain. */
(function(){
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowEnd=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2||(navigator.connection&&navigator.connection.saveData);
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
window.MOTION={on:false,lite:lowEnd};
if(rm){document.documentElement.classList.add("rm");return}
function load(src){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
const idle=window.requestIdleCallback||(f=>setTimeout(f,400));
// light tier (all non-reduced devices): CSS-only micro-interactions
document.documentElement.classList.add("mo-lite");
if(lowEnd)return;
idle(()=>{import("./vendor/auto-animate.min.js").then(x=>{window.AA=x.default;window.aaApply&&aaApply()}).catch(()=>{})});
idle(async()=>{
 try{await load("vendor/gsap.min.js");await load("vendor/ScrollTrigger.min.js")}catch(e){return}
 gsap.registerPlugin(ScrollTrigger);window.MOTION.on=true;document.documentElement.classList.add("mo-full");
 if(fine){try{await load("vendor/lenis.min.js");const L=new Lenis({lerp:.09,smoothWheel:true});window.LENIS=L;L.on("scroll",ScrollTrigger.update);gsap.ticker.add(t=>L.raf(t*1000));gsap.ticker.lagSmoothing(0)}catch(e){}}
 window.motionView=function(){
  const m=document.querySelector("#m");if(!m||!window.gsap)return;
  ScrollTrigger.getAll().forEach(t=>t.kill());
  // view enter
  gsap.fromTo(m.children,{opacity:0,y:16},{opacity:1,y:0,duration:.55,ease:"power3.out",stagger:.06,clearProps:"transform,opacity"});
  // hero parts
  const h=m.querySelector(".hero");
  if(h){
   gsap.from(h.querySelectorAll("h1,p,.pills .pill"),{y:22,opacity:0,duration:.7,ease:"power3.out",stagger:.07,delay:.05});
   const art=h.querySelector(".hart");if(art){gsap.from(art,{opacity:0,scale:.92,rotate:-2,duration:1,ease:"expo.out"});gsap.to(art.querySelectorAll(".fl"),{y:"random(-9,9)",x:"random(-6,6)",duration:"random(2.2,3.6)",repeat:-1,yoyo:true,ease:"sine.inOut",stagger:.2});
     gsap.to(art,{yPercent:-12,ease:"none",scrollTrigger:{trigger:h,start:"top top",end:"bottom top",scrub:.6}})}
   h.querySelectorAll(".pill b").forEach(b=>{const t=b.textContent.replace(/,/g,"");if(/^\d+$/.test(t)){const o={v:0},n=+t;gsap.to(o,{v:n,duration:1.4,ease:"power2.out",onUpdate:()=>{b.textContent=Math.round(o.v).toLocaleString("en-US")}})}});
  }
  // scroll reveals
  m.querySelectorAll("section.rv").forEach(s=>{s.classList.add("in");gsap.from(s.children,{opacity:0,y:28,duration:.7,ease:"power3.out",stagger:.08,scrollTrigger:{trigger:s,start:"top 86%",once:true}})});
  m.querySelectorAll(".cats .cat").forEach((c,i)=>gsap.from(c,{opacity:0,y:34,scale:.96,duration:.7,ease:"back.out(1.4)",delay:i*.07,scrollTrigger:{trigger:c,start:"top 92%",once:true}}));
  if(fine){
   m.querySelectorAll(".btn:not(.s)").forEach(b=>{if(b.dataset.mg)return;b.dataset.mg=1;b.addEventListener("pointermove",ev=>{const r=b.getBoundingClientRect();gsap.to(b,{x:(ev.clientX-r.left-r.width/2)*.18,y:(ev.clientY-r.top-r.height/2)*.28,duration:.3,ease:"power2.out"})});b.addEventListener("pointerleave",()=>gsap.to(b,{x:0,y:0,duration:.6,ease:"elastic.out(1,.5)"}))});
  }
  ScrollTrigger.refresh();
 };
 if(window.__afterMotion)window.__afterMotion();
});
// card tilt (fine pointers, non-reduced)
if(fine){document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card,.pk,.cat");if(!c||!document.documentElement.classList.contains("mo-lite"))return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty("--rx",(-y*4).toFixed(2)+"deg");c.style.setProperty("--ry",(x*5).toFixed(2)+"deg");c.style.setProperty("--mx",(x+.5)*100+"%");c.style.setProperty("--my",(y+.5)*100+"%")},{passive:true});document.addEventListener("pointerout",e=>{const c=e.target.closest&&e.target.closest(".card,.pk,.cat");if(c){c.style.removeProperty("--rx");c.style.removeProperty("--ry")}},{passive:true})}
})();
