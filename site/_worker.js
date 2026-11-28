import{handleAlerts}from"./alerts.js";
// Cloudflare Pages worker: /api/chat = guided interview (code-driven flow) + Workers AI for understanding free text and warm acknowledgements.
// Rules: prices/specs come only from data.json; the AI never writes prices; ranking is code.
const MODEL="@cf/meta/llama-3.1-8b-instruct-fast";
let DATA=null,DATA_AT=0;
async function getData(env,url){if(DATA&&Date.now()-DATA_AT<300000)return DATA;const r=await env.ASSETS.fetch(new Request(new URL("/data.json",url)));DATA=await r.json();try{MEDS=medOf(DATA)}catch(e){}DATA_AT=Date.now();return DATA}
async function llm(env,messages,max=200,t=0.4){const r=await env.AI.run(env.MODEL||MODEL,{messages,max_tokens:max,temperature:t});const o=r.response!=null?r.response:(r.choices&&r.choices[0]&&r.choices[0].message?r.choices[0].message.content:"");return typeof o==="string"?o:(o==null?"":JSON.stringify(o))}
const AR="٠١٢٣٤٥٦٧٨٩";
const FRANCO={"talib":"طالب","talb":"طالب","taleb":"طالب","kolleya":"كليه","kolleyet":"كليه","koleya":"كليه","koleyet":"كليه","kolia":"كليه","handasa":"هندسه","handasah":"هندسه","tegara":"تجاره","tigara":"تجاره","7asabat":"حاسبات","hasabat":"حاسبات","tb":"طب","moza2ra":"مذاكره","mozakra":"مذاكره","mozakera":"مذاكره","laptop":"لابتوب","labtop":"لابتوب","games":"العاب","gaming":"العاب","gamez":"العاب","gamer":"العاب","alf":"الف","alaf":"الف","3ayez":"عايز","3ayz":"عايز","3ayza":"عايزه","ayez":"عايز","3awez":"عايز","3ayez":"عايز","sho8l":"شغل","shoghl":"شغل","shughl":"شغل","sheghl":"شغل","barmaga":"برمجه","bargama":"برمجه","montage":"مونتاج","msh":"مش","mesh":"مش","a3raf":"اعرف","aaraf":"اعرف","gdn":"جدا","gedan":"جدا","geddan":"جدا","ah":"اه","aywa":"ايوه","ayowa":"ايوه","la":"لا","la2":"لا","lenovo":"lenovo","dell":"dell","hp":"hp","mac":"ماك","fe":"في","fi":"في","ana":"","el":"","w":"و","wala":"ولا","kebeer":"كبير","kbeer":"كبير","so3'ayar":"صغير","so8ayar":"صغير","sghir":"صغير","5afeef":"خفيف","khafif":"خفيف","gded":"جديد","gedid":"جديد","mosta3mal":"مستعمل","mosta3mel":"مستعمل","3adi":"عادي","3ady":"عادي","edara":"ادارة","fanon":"فنون","alsun":"السن","tarbeya":"تربيه","e3lam":"اعلام","ma3had":"معهد","ma3hed":"معهد","fany":"فني","fani":"فني","seha":"صحي","se7a":"صحي","m3rafsh":"مش عارف","ma3rfsh":"مش عارف","m3rftsh":"معرفتش","darsa":"دراسه","gam3a":"جامعه","gama3a":"جامعه","sana":"سنه","sanah":"سنه","floos":"فلوس","mablagh":"مبلغ","raye7":"رايح","3alaptop":"","laptop":"لابتوب"};
// franco/arabizi -> arabic letters (best effort, only used when the result is a known word)
const FR2=[["th","ث"],["sh","ش"],["kh","خ"],["gh","غ"],["ch","ش"],["3","ع"],["7","ح"],["5","خ"],["2","ق"],["9","ص"],["6","ط"],["8","غ"],["4","غ"],["a","ا"],["b","ب"],["c","ك"],["d","د"],["e","ي"],["f","ف"],["g","ج"],["h","ه"],["i","ي"],["j","ج"],["k","ك"],["l","ل"],["m","م"],["n","ن"],["o","و"],["p","ب"],["q","ق"],["r","ر"],["s","س"],["t","ت"],["u","و"],["v","ف"],["w","و"],["x","كس"],["y","ي"],["z","ز"]];
function fr2ar(w){let o="";for(let i=0;i<w.length;){let hit=null;for(const [k,v] of FR2){if(w.startsWith(k,i)){hit=[k,v];break}}if(!hit){i++;continue}o+=hit[1];i+=hit[0].length}return o}
Object.assign(FRANCO,{"ezayak":"ازيك","ezayek":"ازيك","ezayko":"ازيك","ezay":"ازيك","3amel":"عامل","3amla":"عامله","3amal":"عامل","sabah":"صباح","sab7":"صباح","masa2":"مساء","masa":"مساء","el5er":"الخير","elkheir":"الخير","kheir":"خير","a5barak":"اخبارك","akhbarak":"اخبارك","a5bar":"اخبار","tmam":"تمام","tamam":"تمام","shokran":"شكرا","shukran":"شكرا","thx":"شكرا","7abibi":"حبيبي","7abiby":"حبيبي","wa7shteny":"وحشتني","ta3ban":"تعبان","ta3bana":"تعبانه","zah2an":"زهقان","zah2ana":"زهقانه","m7tag":"محتاج","m7taga":"محتاجه","3andy":"عندي","3andak":"عندك","momken":"ممكن","law":"لو","sama7t":"سمحت","beta3":"بتاع","keda":"كده","kda":"كده","eh":"ايه","enta":"انت","enti":"انتي","howa":"هو","heya":"هيا","feen":"فين","emta":"امتى","leh":"ليه","leih":"ليه","3ashan":"عشان","3alashan":"عشان","bas":"بس","khalas":"خلاص","yalla":"يلا","akeed":"اكيد","mazboot":"مظبوط","gamed":"جامد","3asl":"عسل","7elw":"حلو","we7esh":"وحش","gedid":"جديد","gded":"جديد","mosta3mal":"مستعمل","so8ayar":"صغير","kbeer":"كبير","khafif":"خفيف","floos":"فلوس","mizanya":"ميزانيه","budget":"ميزانيه","price":"سعر","specs":"مواصفات","compare":"قارن","cheap":"ارخص","gaming":"العاب","games":"العاب","design":"تصميم","programming":"برمجة","coding":"برمجة","study":"مذاكره","student":"طالب","office":"شغل","photoshop":"فوتوشوب","montage":"مونتاج","3ayz":"عايز","3ayza":"عايزه","3ayez":"عايز","lazem":"لازم","shakl":"شكل","kaman":"كمان","tany":"تاني","awel":"اول","akher":"اخر","sana":"سنه","faculty":"كليه","koleya":"كليه","handasa":"هندسه","se7a":"صحي","fany":"فني","ma3had":"معهد","thanaweya":"ثانويه","sanawy":"ثانوي","mobile":"موبايل","phone":"موبايل","laptop":"لابتوب","labtop":"لابتوب","tab":"تابلت","ram":"رام","storage":"تخزين","battery":"بطاريه","screen":"شاشه","camera":"كاميرا","processor":"معالج","warranty":"ضمان","used":"مستعمل","new":"جديد"});
function fmap(w){const a=fr2ar(w);if(!a||!/^[\u0600-\u06FF]+$/.test(a))return w;if(VOC.has(a))return a;
 let best=null,multi=0;for(const v of VOC){if(Math.abs(v.length-a.length)>1)continue;if(!d1(a,v))continue;if(best!==null&&best!==v){multi=1;break}best=v}
 return (best!==null&&!multi)?best:w}
const TENS={"عشره":10,"عشرين":20,"ثلاثين":30,"تلاتين":30,"اربعين":40,"خمسين":50,"ستين":60,"سبعين":70,"ثمانين":80,"تمانين":80,"تسعين":90,"مئه":100,"ميه":100,"مايه":100};
const UNITS={"واحد":1,"اتنين":2,"ثلاثه":3,"تلاته":3,"اربعه":4,"خمسه":5,"خمس":5,"سته":6,"ست":6,"سبعه":7,"سبع":7,"ثمانيه":8,"تمانيه":8,"تسعه":9,"تسع":9,"عشره":10,"حداشر":11,"اتناشر":12,"تلتاشر":13,"اربعتاشر":14,"خمستاشر":15,"ستاشر":16,"سبعتاشر":17,"تمنتاشر":18,"تسعتاشر":19};
const PRE=t=>t.replace(/(^|\s)(لتب|لاتوب|لابتب|لبتوب|لابتو|لاتؤوب|لأتوب|لاب ?توب|la ?p ?top|lap ?tob|labtop)(?=\s|$)/g,"$1لابتوب").replace(/(^|\s)(موايل|مبايل|موبايلل|موأيلل|موايلل|موبيل|mobail|mobile|mobil)(?=\s|$)/g,"$1موبايل").replace(/(^|\s)(كمبي ?وتر|كبيوتر|كومبيوتر|كمبيتر)(?=\s|$)/g,"$1كمبيوتر").replace(/(^|\s)(ليننفا|لينفا|لينوف|lenvo|lenovo)(?=\s|$)/g,"$1لينوفو").replace(/xia ?omi/g,"xiaomi").replace(/ال ?سالم عليكم/g,"السلام عليكم").replace(/نفسي (ف|في) ?موت|عايز (ا|)موت|نفسي موت/g,"نفسي اموت");
const norm=s=>{let t=String(s||"").replace(/[\u064B-\u0652\u0640]/g,"").replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[أإآ]/g,"ا").replace(/[ؤئء]/g,c=>c==="ؤ"?"و":c==="ئ"?"ي":"").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase();
 t=PRE(t);
 t=t.replace(/[a-z0-9']+/g,w=>(w in FRANCO)?FRANCO[w]:(/[a-z]{3}/.test(w)?fmap(w):w));
 // number words: "خمسه وعشرين الف" -> 25 الف
 const tk=t.split(/(\s+)/);for(let i=0;i<tk.length;i++){const a=tk[i].replace(/^و/,"");if(UNITS[tk[i]]!=null&&tk[i+2]&&tk[i+2][0]==="و"&&TENS[tk[i+2].slice(1)]){tk[i]=String(UNITS[tk[i]]+TENS[tk[i+2].slice(1)]);tk[i+1]="";tk[i+2]=""}else if(TENS[tk[i]]!=null){tk[i]=String(TENS[tk[i]])}else if(UNITS[tk[i]]!=null&&/^(الف|الاف|k)$/.test(tk[i+2]||"")){tk[i]=String(UNITS[tk[i]])}}
 return REP(tk.join("").replace(/\s+/g," "))};
// ---- typo repair: map a misspelled Arabic token to the unique close domain word (edit distance <=1) ----
const VOC=new Set(("لابتوب لاب توب نوت بوك كمبيوتر محمول موبايل موبيل موبال موبايلات هاتف تليفون تلفون سمارت موب "+
"العاب لعب جيمنج جيمينج جيمنغ جيمز جيم برمجة برمجه بروجرام كودينج كود سوفتوير ديفيلوبر مبرمج بايثون فلاتر ويب "+
"مذاكرة مذاكره دراسة دراسه طالب طالبه كليه كلية جامعه جامعة مدرسه ثانويه معهد محاضرات تعليم "+
"هندسة هندسه اوتوكاد اتوكاد معمار ريفيت سوليد ماتلاب "+
"تصميم مونتاج مونتير فوتوشوب فوتشوب جرافيك ديزاين بريمير بلندر موشن ابليستريتور اليستريتور "+
"شغل مكتب اوفيس اكسل اكسيل وورد ايميل محاسب محاسبه حسابات تصفح يوتيوب اجتماعات اداري شركه "+
"لينوفو لينوفا لينفو ديل اسوس ايسوس ايسر ابل ماك سامسونج شاومي اوبو ريلمي انفينكس هونر فيفو هواوي "+
"طب صيدلة صيدله اسنان تمريض تجارة تجاره حقوق اداب اعلام تربية تربيه السن سياحة سياحه فنون عمارة عماره حاسبات علوم زراعة بيطري "+
"رام معالج بروسيسور بطارية بطاريه شاشة شاشه كيبورد ماوس هارد تخزين ويندوز شاحن كارت جرافيك "+
"جديد مستعمل مستعمله ضمان توكيل مستورد اصلي تقليد "+
"يعني الفرق فرق احسن افضل كويس وحش ليه ازاي ايه امتى فين كام ينفع يستاهل "+
"عامل اخبارك ازيك صباح مساء الخير تمام الحمد شكرا معلش باشا صاحبي معلم بسرعة مشغول غالي رخيص ميزانية ميزانيه فلوس "+
"الف جنيه ميزانيتي بحدود حدود اقل تحت "+
"الاستخدام استخدام البرامج برامج اسمي انا انت عندك محتاج عايز عايزه محتاره محتار رشحلي رشح "+
"خفيف تقيل كبير صغير متوسط "+
"تاني تالت رابع خامس اول سنه سنة دراسية دراسيه فارق ثانيه تانيه اولى تالته رابعه خامسه سادسه "+"ايوه ايوا اوك تمام حاضر ماشي طيب خلاص خمسه سته سبعه ثمانيه تسعه عشره عشرين تلاتين ثلاثين اربعين خمسين ستين سبعين تمانين ثمانين تسعين ميه مايه "+"هو هي هيا ليه ليش ازاي اذاي فين امتى امتي كام قد ايه عايز عايزه محتاج محتاجه ممكن ينفع مفيش فيه عندي عندك معايا معاك "+"بكام سعر اسعار مواصفات مميزات قارن الفرق ارخص اغلي يستاهل تستاهل عروض ضمان يا في من علي الي عن مع لو او ان لا مش بس كده دي ده دا هو هي لل ال "+
"مواصفات مواصفه مميزات عيوب مقارنة ايفون اندرويد كاميرا تصوير سيلفي ببجي فيفا فالورانت جاتا فورتنايت "+
"اسعار سعر سعرها شراء اشتري اشتريه اجيب متوفر موجود متاح تسلم").split(" ").filter(Boolean));
const NCH=new Map();
const KBR=["ضصثقفغعهخحجد","شسيبلاتنمكط","ئءؤرلاىةوزظ"];const ADJ=new Map();
KBR.forEach((row,ri)=>{for(let i=0;i<row.length;i++){const c=row[i];const s2=ADJ.get(c)||new Set();if(row[i-1])s2.add(row[i-1]);if(row[i+1])s2.add(row[i+1]);
 for(const off of [0,-1,1]){const up=KBR[ri-1]&&KBR[ri-1][i+off];const dn=KBR[ri+1]&&KBR[ri+1][i+off];if(up)s2.add(up);if(dn)s2.add(dn)}
 ADJ.set(c,s2)}});
const near=(x,y)=>x===y||(ADJ.get(x)||new Set()).has(y);
function d1(a,b){const la=a.length,lb=b.length;if(la-lb>1||lb-la>1)return false;let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
 if(i===0)return false;
 if(la===lb){if(a.slice(i+1)===b.slice(i+1))return near(a[i],b[i]);if(i+1<la&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))return true;return false}
 if(la>lb)return a.slice(i+1)===b.slice(i);
 const ins=b[i];return ins===a[i]}
function REP(t){if(!/[\u0600-\u06FF]/.test(t))return t;const c=NCH.get(t);if(c!==undefined)return c;
 const ws=t.split(" ");let ch=false;const out=new Array(ws.length);
 for(let i=0;i<ws.length;i++){const w=ws[i];
  if(w.length<4||!/^[\u0600-\u06FF]+$/.test(w)||VOC.has(w)){out[i]=w;continue}
  const col=w.replace(/(.)\1+/g,"$1");
  if(VOC.has(col)){out[i]=col;ch=true;continue}
  let best=null,multi=0;const p2=col.slice(0,2);
  for(const v of VOC){const dl=v.length-col.length;if(dl>1||dl<-1)continue;if(v.slice(0,2)!==p2)continue;if(!d1(col,v))continue;if(best!==null&&best!==v){multi=1;break}best=v}
  if(best!==null&&!multi){out[i]=best;ch=true}else out[i]=w}
 const r=ch?out.join(" "):t;if(NCH.size>400)NCH.clear();NCH.set(t,r);return r}


// ---------- games: approximate GPU tier from publishers' recommended specs (1 integrated ok, 2 GTX1650/RTX3050 class, 3 RTX4050-4060 class, 4 RTX4070+ class) ----------
const GAMES=[
["fifa|fc ?2|fc ?2[0-9]|ea fc|فيفا|اي ايه اف سي|efootball|pes|بيس",1,"FIFA/EA FC"],["valorant|فالورانت|فالورنت|(^|[^ء-ي])فالو([^ء-ي]|$)",1,"Valorant"],["cs ?2|csgo|counter|كاونتر",1,"CS2"],["league of legends|lol |ليج اوف|ليج",1,"League of Legends"],["minecraft|ماينكرافت|ماين كرافت",1,"Minecraft"],["roblox|روبلوكس",1,"Roblox"],["rocket league|روكيت",1,"Rocket League"],["free ?fire|فري فاير",1,"Free Fire"],["dota|دوتا",1,"Dota 2"],["fortnite|فورت نايت|فورتنايت",2,"Fortnite"],["pubg|ببجي|بابجي",2,"PUBG"],["gta ?5|gta ?v|gta|جتا|جي تي اي|جراند ثفت|grand theft",2,"GTA V"],["apex|ايبكس",2,"Apex"],["overwatch|اوفرواتش",2,"Overwatch 2"],["rainbow|ريمبو|r6",2,"Rainbow Six"],["warzone|call of duty|cod|كول اوف|كود",3,"Call of Duty"],["cyberpunk|سايبر",3,"Cyberpunk 2077"],["red dead|rdr|ريد ديد",3,"Red Dead 2"],["elden|ايلدن|الدن ?رينج|الدن",3,"Elden Ring"],["hogwarts|هوجورتس|هاري بوتر",3,"Hogwarts Legacy"],["witcher|ويتشر",3,"Witcher 3"],["forza|فورزا",3,"Forza"],["god of war|جود اوف وور",3,"God of War"],["spider|سبايدر",3,"Spider-Man"],["last of us|لاست اوف",3,"The Last of Us"],["black myth|wukong|وكونج",4,"Black Myth: Wukong"],["alan wake|الان ويك",4,"Alan Wake 2"],["gta ?6|gta ?vi",4,"GTA VI"]];
function findGames(t){const n=" "+norm(t)+" ";const out=[];for(const [re,tier,name] of GAMES){if(new RegExp(re).test(n))out.push({name,tier})}if(!out.length&&/خفيف|بسيط/.test(n))out.push({name:"ألعاب خفيفة",tier:1});return out}

// apps/software/majors -> [regex, level 1-3, min RAM GB, GPU tier needed (0 none,2 GTX,4 RTX4060+), name] (approximate, from vendors' recommended specs; AI estimates are labeled)
const SW={
design:[["photo+shop|فوتو+شوب",2,16,0,"Photoshop"],["illustrator|اليستريتور",2,16,0,"Illustrator"],["after ?effects|افتر",3,32,2,"After Effects"],["premiere|بريمير",3,16,2,"Premiere Pro"],["davinci|دافنشي",3,32,4,"DaVinci Resolve"],["blender|بلندر",3,16,4,"Blender"],["3ds ?max|maya|مايا|زيبراش|zbrush",3,32,4,"3D (Max/Maya)"],["figma|فيجما|canva|كانفا|xd",1,8,0,"Figma/Canva"],["lightroom|لايت روم",2,16,0,"Lightroom"],["كابكات|capcut|filmora|فيلمورا",2,16,0,"CapCut/Filmora"],["indesign|انديزاين",2,16,0,"InDesign"]],
code:[["web|ويب|react|node|php|laravel|html|javascript| js |angular|vue",1,8,0,"Web"],["python|بايثون|data|داتا",2,16,0,"Python/Data"],[" ml |machine|deep| ai |ذكاء|تعلم الي|pytorch|tensorflow",3,16,4,"AI/ML"],["android|ان+درويد|flutter|فلاتر|kotlin",2,16,0,"Android/Flutter"],["docker| vm |virtual|كوبر|kubernetes",2,16,0,"Docker/VMs"],["unity|unreal|يونيتي|game dev",3,32,4,"Unity/Unreal"],["java|c\\+\\+|c#|dotnet|\\.net|جافا",1,8,0,"Java/C++/.NET"],["ios|swift|xcode",2,16,0,"iOS/Xcode"]],
eng:[["autocad|اوتوكاد",2,16,0,"AutoCAD"],["revit|ريفيت",3,32,2,"Revit"],["solidworks|سوليد",3,32,4,"SolidWorks"],["matlab|ماتلاب",2,16,0,"MATLAB"],["etabs| sap |ايتابس",2,16,0,"ETABS/SAP"],["ansys|انسيس",3,32,4,"ANSYS"],["sketchup|lumion|لوميون|سكتش",3,32,4,"SketchUp/Lumion"],["3ds ?max|ماكس",3,32,4,"3ds Max"],["office|اوفيس|word|excel",1,8,0,"Office"]],
student:[["طب|صيدل|اسنان|تمريض|علاج",1,8,0,"كلية طب/صيدلة"],["تجار|حقوق|اداب|اعلام|لغات|تربيه|محاسب",1,8,0,"كلية نظرية/تجارة"],["حاسب|computer| cs |برمج|نظم|معلومات|ذكاء",2,16,0,"حاسبات ومعلومات"],["هندس|engineering",2,16,0,"هندسة"],["عماره|معمار|فنون|تصميم|ديكور",3,32,4,"عمارة وفنون"],["ثانوي|مدرسه|اعدادي",1,8,0,"مدرسة"],["zoom|اونلاين|بحث|word",1,8,0,"عادي"]],
office:[["excel|اكسل|power ?bi|داتا|محاسب|حسابات",2,16,0,"Excel/Power BI"],["zoom|ميتينج|meetings|teams|اجتماع",1,8,0,"اجتماعات أونلاين"],["word|اوفيس|office|ايميل|email|تصفح|عادي|بسيط",1,8,0,"Office عادي"],[" sap |erp|اوراكل|نظام",2,16,0,"ERP"]]
};
function findApps(use,t,p){const n=" "+norm(t)+" ";return ((use==="student"&&p&&p.fac)?SWF[p.fac]:SW[use]||[]).filter(a=>new RegExp(a[0]).test(n)).map(a=>({name:a[4],level:a[1],ram:a[2],gpu:a[3]}))}
const CONTW=/^(كمل|كمل معايا|كمل يا باشا|اكمل|كملي|يلا|يلا بينا|تخطي|تخطى|skip|next|continue|تمام كمل|هيا|ok|اوكي)$/;
const EXAPP=[[/zoom|زوم|teams|تيمز/i,"Zoom/Teams"],[/vs ?code|فيجوال|visual/i,"VS Code"],[/revit|ريفيت/i,"Revit"]];
async function aiApps(env,use,t){const tn=norm(t).trim();if(tn.length<3||CONTW.test(tn))return[];try{const out=await llm(env,[{role:"system",content:`The person uses a laptop for "${use}" and named software/stack/major. For each item estimate: level 1-3 (1 light, 2 medium, 3 heavy), min RAM GB (8/16/32), GPU tier needed (0 none, 2 GTX1650/RTX3050 class, 4 RTX4060+). Output ONLY JSON array [{"name":"..","level":2,"ram":16,"gpu":0}]. Empty array if nothing is software/major. Real examples: "Zoom وتيمز" -> [{"name":"Zoom/Teams","level":1,"ram":8,"gpu":0}]; "Visual Studio Code" -> [{"name":"VS Code","level":1,"ram":8,"gpu":0}]; "Revit" -> [{"name":"Revit","level":3,"ram":32,"gpu":2}]`},{role:"user",content:t}],200,0);const m=out.match(/\[[\s\S]*\]/);return JSON.parse(m[0]).filter(a=>a&&[1,2,3].includes(a.level)).filter(a=>{const e=EXAPP.find(x=>x[1]===String(a.name));return !e||e[0].test(t)}).map(a=>({name:String(a.name).slice(0,30),level:a.level,ram:[8,16,32].includes(a.ram)?a.ram:16,gpu:[0,2,4].includes(a.gpu)?a.gpu:0,est:true}))}catch(e){return[]}}
const APPQ={design:"تمام  بتشتغل على أنهي برامج؟ (مثلًا Photoshop، Premiere، After Effects، Blender، DaVinci، Figma). اكتب كل البرامج اللي بتستخدمها.",code:"حلو ‍ بتشتغل بإيه؟ الـ stack أو المجال (مثلًا ويب React/Node، Python وداتا، ذكاء اصطناعي، Android/Flutter، Docker وVMs، Unity).",eng:"تمام  أنهي برامج هندسية هتشتغل عليها؟ (مثلًا AutoCAD، Revit، SolidWorks، MATLAB، ETABS، 3ds Max، Lumion).",student:"جميل  بتدرس إيه؟ اكتب الكلية أو التخصص (طب، تجارة، هندسة، حاسبات، عمارة...) وأي برامج هتحتاجها.",office:"تمام  شغلك بيعتمد على إيه أكتر؟ (Excel وPower BI، اجتماعات أونلاين، Office عادي، نظام ERP...)"};
const APPCH={design:["Photoshop","Premiere Pro","After Effects","Blender","Figma"],code:["ويب React/Node","Python وداتا","ذكاء اصطناعي ML","Android/Flutter","Docker وVMs"],eng:["AutoCAD","Revit","SolidWorks","MATLAB","3ds Max"],student:["طب/صيدلة","تجارة/حقوق","هندسة","حاسبات","عمارة/فنون"],office:["Excel وPower BI","اجتماعات أونلاين","Office عادي"]};

// faculty -> software/tools (level 1-3, minRAM, GPU tier) from typical university curricula + vendors' recommended specs (approximate; AI estimates are labeled)
const FACS=[["eng","هندسة"],["med","طب / صيدلة / أسنان / تمريض"],["agri","زراعة / بيطري"],["sci","علوم"],["comm","تجارة / إدارة / اقتصاد"],["cs","حاسبات ومعلومات"],["arch","عمارة / فنون / تصميم"],["law","حقوق / آداب / إعلام / تربية"]];
const SWF={
eng:[["autocad|اوتوكاد",2,16,0,"AutoCAD"],["revit|ريفيت",3,32,2,"Revit"],["solidworks|سوليد",3,32,4,"SolidWorks"],["matlab|ماتلاب",2,16,0,"MATLAB"],["etabs|sap|ايتابس",2,16,0,"ETABS/SAP"],["ansys|انسيس",3,32,4,"ANSYS"],["python|c\\+\\+|برمج|كود",1,8,0,"برمجة"],["proteus|بروتس|multisim|orcad|كهرب|الكترون",1,8,0,"Proteus/Multisim"],["3ds ?max|ماكس|lumion|لوميون|sketchup",3,32,4,"3ds Max/Lumion"]],
med:[["عادي|ملفات|pdf|مذاكره|zoom|انكي|anki|محاضرات",1,8,0,"PDF ومحاضرات وAnki"],["spss|احصاء|بحث",1,8,0,"SPSS وأبحاث"],["تشريح|3d|اناتومي|osirix|dicom|اشعه",2,16,0,"تشريح 3D وصور أشعة"],["فيديو|مونتاج",2,16,0,"مونتاج فيديو"]],
agri:[["arcgis|gis|qgis|خرائط",2,16,0,"ArcGIS/QGIS"],["spss|احصاء|r |تحليل",1,8,0,"SPSS/R"],["excel|اكسل",1,8,0,"Excel"],["عادي|pdf|مذاكره|بحث",1,8,0,"مذاكرة وأبحاث"]],
sci:[["spss|احصاء",1,8,0,"SPSS"],["matlab|ماتلاب",2,16,0,"MATLAB"],["python|بايثون|r |تحليل بيانات",2,16,0,"Python/R"],["chemdraw|كيمدرو|chem|جاوسيان|gaussian",2,16,0,"ChemDraw/Gaussian"],["origin|اوريجن|latex|لاتكس",1,8,0,"Origin/LaTeX"],["عادي|pdf|مذاكره",1,8,0,"مذاكرة وأبحاث"]],
comm:[["excel|اكسل",2,16,0,"Excel متقدم"],["sap|erp|اوراكل|نظم",2,16,0,"ERP/SAP"],["power ?bi|باور",2,16,0,"Power BI"],["spss|احصاء",1,8,0,"SPSS"],["محاسب|quickbooks|دفتر|حسابات",1,8,0,"برامج محاسبة"],["عادي|word|pdf|مذاكره",1,8,0,"Word وPDF"]],
cs:[["web|ويب|react|node|php|html|laravel",1,8,0,"Web"],["python|بايثون|data|داتا",2,16,0,"Python/Data"],["ml|machine|deep| ai |ذكاء|pytorch|tensorflow",3,16,4,"AI/ML"],["android|فلاتر|flutter|ان+درويد",2,16,0,"Android/Flutter"],["docker| vm |virtual|لينكس|linux",2,16,0,"Docker/VMs"],["unity|unreal|يونيتي|game",3,32,4,"Unity/Unreal"],["java|c\\+\\+|c#|جافا",1,8,0,"Java/C++"]],
arch:[["revit|ريفيت",3,32,2,"Revit"],["autocad|اوتوكاد",2,16,0,"AutoCAD"],["lumion|لوميون|enscape|vray|v-ray",3,32,4,"Lumion/V-Ray"],["sketchup|سكتش",3,32,2,"SketchUp"],["3ds ?max|ماكس|blender|بلندر|rhino|رينو",3,32,4,"3D (Max/Blender/Rhino)"],["photoshop|فوتوشوب|illustrator|اليستريتور|indesign",2,16,0,"Photoshop/Illustrator"],["after|premiere|مونتاج",3,16,2,"مونتاج"]],
law:[["عادي|word|pdf|مذاكره|بحث|zoom",1,8,0,"Word وPDF ومذاكرة"],["فوتوشوب|photoshop|premiere|مونتاج|فيديو|اعلام",2,16,0,"تصميم ومونتاج"],["spss|احصاء",1,8,0,"SPSS"]]
};
const FACQ={eng:"أنهي برامج هندسية هتحتاجها فعلًا؟ (AutoCAD، Revit، SolidWorks، MATLAB، ETABS، ANSYS...)",med:"كليات الطب غالبًا احتياجها خفيف  هتحتاج إيه غير المحاضرات وPDF؟ (SPSS للأبحاث، تشريح 3D وصور أشعة، مونتاج).",agri:"هتحتاج برامج زي ArcGIS/QGIS للخرائط، أو SPSS وR للإحصاء، ولا مذاكرة وأبحاث عادية؟",sci:"في كلية العلوم بتحتاج إيه؟ (SPSS، MATLAB، Python/R، ChemDraw/Gaussian، LaTeX...)",comm:"في التجارة بتحتاج إيه؟ (Excel متقدم، ERP/SAP، Power BI، SPSS، برامج محاسبة...)",cs:"بتشتغل بإيه في الحاسبات؟ (ويب، Python وداتا، ذكاء اصطناعي، Android، Docker/VMs، Unity...)",arch:"في العمارة والفنون البرامج تقيلة  هتستخدم إيه؟ (Revit، AutoCAD، Lumion، SketchUp، 3ds Max، Photoshop...)",law:"في كليتك غالبًا الاحتياج خفيف. هتحتاج إيه؟ (Word وPDF ومذاكرة، ولا تصميم ومونتاج؟)"};
const FACCH={eng:["AutoCAD","Revit","SolidWorks","MATLAB","ETABS/SAP","ANSYS"],med:["PDF ومحاضرات","SPSS وأبحاث","تشريح 3D وأشعة"],agri:["ArcGIS/QGIS","SPSS/R","مذاكرة وأبحاث"],sci:["SPSS","MATLAB","Python/R","ChemDraw","LaTeX"],comm:["Excel متقدم","ERP/SAP","Power BI","SPSS","برامج محاسبة"],cs:["ويب","Python وداتا","ذكاء اصطناعي","Android","Docker/VMs"],arch:["Revit","AutoCAD","Lumion","SketchUp","3ds Max","Photoshop"],law:["Word وPDF ومذاكرة","تصميم ومونتاج"]};
const FACKW=[["eng",/هندس/],["med",/طب|صحي|صيدل|اسنان|تمريض|علاج طبيعي|بيطر/],["agri",/زراع/],["cs",/(^|[^ء-ي])حاسب|معلومات|ذكاء|برمج/],["sci",/(^|[^ء-ي])علوم([^ء-ي]|$)|فيزياء|كيميا|احياء|جيولوج/],["comm",/تجار|محاسب|اقتصاد|ادار/],["arch",/عمار|فنون|تصميم|ديكور|جميل/],["law",/حقوق|اداب|اعلام|لغات|تربي|خدم|سياس/]];

// ---- coverage expansion (approximate, from vendors' recommended specs / typical curricula; same format [regex, level, minRAM, gpuTier, name]) ----
const X_SWF={
eng:[["primavera|بريمافيرا|ms ?project|ميكروسوفت بروجكت",1,8,0,"Primavera/MS Project"],["staad|ستاد|safe|csi",2,16,0,"STAAD/SAFE"],["plaxis|بلاكسيس|geo ?studio",2,16,0,"Plaxis/GeoStudio"],["hysys|هايسس|aspen|اسبن",2,16,0,"HYSYS/Aspen"],["labview|لاب فيو|simulink|سيميولينك",2,16,0,"LabVIEW/Simulink"],["pspice|ltspice|altium|التيوم|kicad|eagle",2,16,0,"Altium/PSpice"],["civil ?3d|سيفيل|arcgis|qgis|gis",2,16,0,"Civil 3D/GIS"],["fusion|catia|كاتيا|inventor|انفنتور|nx |creo",3,32,2,"CATIA/Inventor/Fusion"],["abaqus|ابكوس|comsol|كومسول|fluent|فلونت",3,32,4,"Abaqus/COMSOL/Fluent"]],
med:[["amboss|uptodate|ابتودات|medscape|osmosis",1,8,0,"UpToDate/Amboss"],["endnote|zotero|mendeley|ريفرنس",1,8,0,"EndNote/Zotero"],["graphpad|جراف باد|prism|r studio|rstudio",1,8,0,"GraphPad/R"],["imaging|radiant|ct|mri|3d slicer|slicer",2,16,2,"Radiant/3D Slicer"],["dental|cad ?cam|exocad|ايكسوكاد|3shape",3,32,4,"Exocad/3Shape (أسنان)"],["osce|محاكاه|vr|واقع",2,16,2,"محاكاة/VR"]],
agri:[["farm|ري|irrigation|cropwat|كروب وات",1,8,0,"CropWat/ري"],["remote|استشعار|envi|erdas|google earth",2,16,0,"استشعار عن بعد"],["minitab|مينيتاب|sas|ساس",1,8,0,"Minitab/SAS"],["drone|درون|pix4d|dronedeploy",3,16,2,"Pix4D/Drone mapping"]],
sci:[["origin|orca|chemdraw",1,8,0,"Origin/ChemDraw"],["lammps|vasp|quantum espresso|محاكاه جزيئيه|molecular",3,32,2,"محاكاة جزيئية"],["geology|جيولوجيا|petrel|surfer|rockworks|سيرفر",2,16,0,"Surfer/Petrel (جيولوجيا)"],["mathematica|ماثماتيكا|maple|ميبل|geogebra",2,16,0,"Mathematica/Maple"],["bioinformatics|blast|بيوانفورماتكس|cell ?profiler|imagej",2,16,0,"BLAST/ImageJ"]],
comm:[["tableau|تابلو|looker|qlik",2,16,0,"Tableau/Qlik"],["eviews|ايفيوز|stata|ستاتا",2,16,0,"EViews/Stata"],["odoo|اودو|zoho|زوهو|dynamics",1,8,0,"Odoo/Dynamics"],["canva|كانفا|photoshop|تصميم|ماركتنج|marketing|facebook ads",1,8,0,"تصميم تسويق"],["python|sql|داتا|data",2,16,0,"SQL/Python للتحليل"]],
cs:[["cuda|opencv|yolo|computer vision|رؤيه حاسوبيه",3,16,4,"CUDA/OpenCV/YOLO"],["unreal|blender|3d|رسوميات|opengl|vulkan|graphics",3,32,4,"Graphics (OpenGL/Vulkan)"],["cyber|security|kali|wireshark|اختراق|امن معلومات|packet tracer|ccna",2,16,0,"Cyber/Kali/Packet Tracer"],["spark|hadoop|big data|داتا ضخمه|kafka",2,16,0,"Spark/Hadoop"],["embedded|arduino|raspberry|ايمبدد|esp32|keil|stm32",1,8,0,"Embedded/Arduino"],["sql|database|قواعد بيانات|oracle|mysql|postgres|mongodb",1,8,0,"SQL/Databases"],["flutter|react native|swift|xcode|ios",2,16,0,"Mobile (iOS/RN)"]],
arch:[["rhino|رينو|grasshopper|جراسهوبر",3,32,4,"Rhino/Grasshopper"],["twinmotion|توينموشن|d5|enscape|انسكيب",3,32,4,"Twinmotion/D5/Enscape"],["archicad|ارشيكاد|vectorworks",3,32,2,"ArchiCAD/Vectorworks"],["procreate|بروكريت|illustrator|اليستريتور|coreldraw|كورل",2,16,0,"Illustrator/Corel"],["substance|zbrush|زيبراش|cinema ?4d|c4d|houdini",3,32,4,"ZBrush/C4D/Houdini"],["unreal|unity|vr|واقع افتراضي",3,32,4,"Unreal/Unity (عرض VR)"]],
law:[["endnote|zotero|مراجع|ورقه بحثيه|turnitin|اقتباس",1,8,0,"Zotero/EndNote (بحث)"],["premiere|davinci|capcut|مونتاج|اخراج|اذاعه|تلفزيون|بودكاست|audition|اديشن",2,16,0,"مونتاج صوت وفيديو"],["indesign|انديزاين|canva|كانفا|جرافيك",2,16,0,"InDesign/Canva"],["nvivo|atlas|تحليل نوعي|maxqda",1,8,0,"NVivo (تحليل نوعي)"],["ترجمه|trados|memoq|cat tool",1,8,0,"Trados/MemoQ (ترجمة)"]]
};
Object.entries(X_SWF).forEach(([k,v])=>{SWF[k]=(SWF[k]||[]).concat(v)});
const COMMON_APPS=[["power ?bi|باور ?بي",2,16,0,"Power BI"],["excel|اكسل|اكسيل",1,8,0,"Excel"],["word|وورد|(^|[^ء-ي])ورد([^ء-ي]|$)|pdf",1,8,0,"Word/PDF"],["illustrator|اليستريتور|ابليستريتور|اليستريتر",2,16,2,"Illustrator"],["after ?effects|افتر ?افكت|افتر ?ايفكت",3,32,2,"After Effects"],["zoom|زوم|ز وم|teams|تيمز|ميتينج|اجتماع",1,8,0,"Zoom/Teams"],["spss|اس بي اس اس|ا سبي اس اس|سبي اس|احصاء",1,8,0,"SPSS"],["vs ?code|في اس كود|visual studio",1,8,0,"VS Code"],["matlab|ماتلاب",2,16,0,"MATLAB"],["photoshop|فوتو ?شوب",2,16,2,"Adobe Photoshop"],["figma|فيجما",1,8,0,"Figma"],["python|بايثون",2,16,0,"Python"],["ويب|web|فرونت|frontend|باك ?اند",1,8,0,"Web"],["unity|يونيتي",3,16,4,"Unity"],["3ds ?max|ثري ?دي ?ماكس|3d ?max|لوميون|lumion",3,16,4,"3ds Max/Lumion"],["solidworks|سوليد ?و? ?وركس|سوليدو ?ركس",3,16,4,"SolidWorks"],["android ?studio|اندرويد ?ستوديو|اندرويد",3,16,0,"Android Studio"]];
Object.keys(SWF).forEach(k=>{for(const e of COMMON_APPS){if(!SWF[k].some(x=>x[4]===e[4]))SWF[k]=SWF[k].concat([e])}});
// new faculties: put before the general 'law' catch-all
const X_FAC={edu:["edu","تربية / تعليم",[["smart ?board|سمارت|kahoot|كاهوت|zoom|تيمز|teams|google classroom",1,8,0,"أدوات تدريس أونلاين"],["powerpoint|بوربوينت|canva|كانفا|عرض",1,8,0,"PowerPoint/Canva"],["premiere|مونتاج|فيديو|تسجيل شرح|obs",2,16,0,"تسجيل شروحات ومونتاج"],["spss|بحث|احصاء|ماجستير|دكتوراه",1,8,0,"SPSS/بحث"]],"edu",/تربي|تعليم|رياض اطفال|طفوله/],
lang:["lang","ألسن / لغات",[["ترجمه|trados|memoq|subtitle|ترجمه فوريه",1,8,0,"Trados/ترجمة"],["word|pdf|عادي|مذاكره",1,8,0,"Word/PDF"],["premiere|مونتاج|دبلجه|audition|صوت",2,16,0,"دبلجة ومونتاج"]],"lang",/السن|لغات|ترجم/],
mass:["mass","إعلام / فنون جميلة",[["premiere|davinci|مونتاج|فيديو|اخراج|تصوير",2,16,0,"Premiere/DaVinci"],["after ?effects|افتر|motion|موشن",3,32,2,"After Effects/Motion"],["photoshop|illustrator|indesign|جرافيك|تصميم",2,16,0,"Photoshop/Illustrator"],["audition|logic|fl studio|صوت|بودكاست",2,16,0,"مونتاج صوت"],["blender|3d|نحت|zbrush",3,32,4,"3D/نحت"]],"mass",/اعلام|فنون جميله|فنون تطبيقيه|سينما|مسرح/],
tour:["tour","سياحة وفنادق",[["opera|اوبرا|fidelio|pms|فنادق|حجز|amadeus|اماديوس|sabre",1,8,0,"Opera/Amadeus (فنادق وطيران)"],["canva|كانفا|تصميم|ماركتنج",1,8,0,"Canva/تسويق"],["excel|word|عادي",1,8,0,"Office"]],"tour",/سياحه|فنادق|ضيافه/]};
Object.values(X_FAC).forEach(([k,label,sw,_k,re])=>{if(!SWF[k]){SWF[k]=sw;FACS.splice(FACS.length-1,0,[k,label]);FACQ[k]="في "+label+" بتحتاج برامج معينة غير المذاكرة؟ اكتبها (أو اختار).";FACCH[k]=sw.slice(0,4).map(a=>a[4]);FACKW.unshift([k,re])}});
// extra general software groups
const X_SW={design:[["canva pro|كانفا برو|affinity|افينيتي|coreldraw|كورل",1,8,0,"Affinity/Corel"],["procreate|clip studio|كليب ستوديو|krita|رسم رقمي|wacom",2,16,0,"رسم رقمي"],["cinema ?4d|c4d|houdini|substance|marvelous|vray|keyshot",3,32,4,"C4D/Houdini/KeyShot"],["premiere|davinci|capcut|مونتاج 4k|4k",3,32,2,"مونتاج 4K"]],
code:[["rust|go |golang|جو لانج|c\\+\\+ game|vulkan",2,16,0,"Rust/Go"],["blockchain|solidity|web3|بلوك تشين",2,16,0,"Blockchain"],["devops|ci/cd|jenkins|ansible|terraform|aws|azure|cloud",2,16,0,"DevOps/Cloud"],["data science|jupyter|pandas|spark|kaggle|scikit",2,16,0,"Data Science"],["llm|llama|stable diffusion|comfyui|local ai|ollama|fine ?tun",3,32,4,"Local LLM/Stable Diffusion"],["cyber|kali|pentest|هكر|wireshark",2,16,0,"Cyber/Pentest"]],
eng:[["catia|inventor|fusion|creo|nx |solid edge",3,32,2,"CATIA/Inventor"],["civil ?3d|primavera|staad|plaxis",2,16,0,"Civil 3D/Primavera"],["labview|simulink|pspice|altium",2,16,0,"LabVIEW/Simulink"],["fluent|abaqus|comsol|openfoam",3,32,4,"CFD/FEA (Fluent/Abaqus)"]],
office:[["power ?automate|vba|macro|ماكرو",1,8,0,"VBA/Power Automate"],["tableau|looker|qlik|sql|access",2,16,0,"SQL/Tableau"],["sap|odoo|dynamics|oracle|erp",2,16,0,"ERP (SAP/Odoo)"],["photoshop|canva|premiere|تصميم|مونتاج",2,16,0,"تصميم ومونتاج للشغل"]],
student:[["python|matlab|spss|r studio|بحث|رساله|ماجستير",2,16,0,"أبحاث وتحليل بيانات"],["مونتاج|premiere|photoshop|تصميم",2,16,0,"تصميم ومونتاج"],["ألعاب|games|gaming|لعب",2,16,3,"ألعاب (بجانب الدراسة)"]]};
Object.entries(X_SW).forEach(([k,v])=>{SW[k]=(SW[k]||[]).concat(v)});
// ---- games dataset: PCGameBenchmarks (CC BY 4.0, https://pcgamebenchmarks.com) estimated FPS at 1080p high on reference desktop GPUs ----
let GM=null;async function getGames(env){if(GM)return GM;try{const r=await env.ASSETS.fetch(new Request(new URL("/games.json",globalThis.__url)));GM=(await r.json()).map(g=>({n:g[0],l:g[0].toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/ +/g," ").trim(),f:g[2]}))}catch(e){GM=[]}return GM}
function tierFromFps(f){const [iris,g1650,r3060,r4060,r4070]=f;const ok=v=>v!=null&&v>=60;if(ok(iris))return 1;if(ok(g1650)&&(r3060||0)>=120)return 1;if(ok(g1650)||ok(r3060))return 3;return 4}
async function lookupGames(env,text){const GL=await getGames(env);const items=String(text).split(/[,،\n+\/]| و |&/).map(s=>s.toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/ +/g," ").trim()).filter(s=>s.length>=3);const out=[];for(const it of items){let hit=GL.find(g=>g.l===it);if(!hit){const c=GL.filter(g=>g.l.startsWith(it)||(" "+g.l+" ").includes(" "+it+" "));if(c.length)hit=c.sort((a,b)=>a.l.length-b.l.length)[0]}if(hit&&!out.some(o=>o.name===hit.n)){const t=tierFromFps(hit.f);out.push({name:hit.n,tier:t,need:t>=4?5:t===3?4:0,src:"pcgb"})}}return out}
// ---------- few-shot retrieval: real + synthetic user phrasings (chat/train_qa_30k.jsonl -> site/retrieval_bank.json) ----------
let BANK=null;
async function getBank(env){if(BANK)return BANK;try{const r=await env.ASSETS.fetch(new Request(new URL("/retrieval_bank.json",globalThis.__url)));BANK=(await r.json()).map(([s,t,g])=>({s,t,g,tk:new Set(norm(t).split(" ").filter(w=>w.length>1))}))}catch(e){BANK=[]}return BANK}
function fsTop(bank,step,text,k=4){const tk=new Set(norm(text).split(" ").filter(w=>w.length>1));if(!tk.size)return[];const out=[];for(const b of bank){if(b.s!==step)continue;let inter=0;for(const w of b.tk)if(tk.has(w))inter++;if(!inter)continue;const sc=inter/Math.min(tk.size,b.tk.size);if(sc>=0.5)out.push([sc,b.t,b.g])}return out.sort((a,b)=>b[0]-a[0]).slice(0,k)}
// ---------- steps ----------
const O=(v,l)=>({v,l});
const CH=(k,p)=>{const c=STEPS[k].chips;return typeof c==="function"?c(p):c};
const STEPS={
 device:{q:()=>"عايز لابتوب ولا موبايل؟",chips:[O("laptop"," لابتوب"),O("phone"," موبايل")]},
 mbrand:{q:()=>"ماركة معينة في دماغك؟ ولو مش فارق قولّي.",chips:[O("any","مش فارق"),O("apple","Apple"),O("samsung","Samsung"),O("xiaomi","Xiaomi"),O("realme","Realme"),O("oppo","Oppo"),O("infinix","Infinix"),O("honor","Honor"),O("vivo","Vivo")]},
 mstorage:{q:()=>"مساحة التخزين اللي محتاجها؟ (صور وفيديوهات كتير = خد أكبر)",chips:[O("128","128 جيجا"),O("256","256 جيجا"),O("512","512 جيجا"),O("any","مش فارق")]},
 mnet:{q:()=>"مهم يبقى 5G؟",chips:[O("5g","أيوه، 5G"),O("any","مش شرط")]},
 mprio:{q:()=>"أهم حاجة في الموبايل بالنسبالك؟",chips:[O("camera"," الكاميرا"),O("gaming"," الألعاب"),O("battery"," البطارية"),O("bal","متوازن لكل حاجة")]},
 mbudget:{q:()=>"آخر سؤال: ميزانيتك للموبايل تقريبًا كام؟ اكتب الرقم أو اختار.",chips:[O("8000","8 آلاف"),O("12000","12 ألف"),O("18000","18 ألف"),O("25000","25 ألف"),O("40000","40 ألف")]},
 name:{q:()=>"أهلًا بيك!  أنا مساعدك في اختيار اللابتوب المناسب، وهسألك كام سؤال بسيط عشان أرشحلك بالظبط اللي يناسبك. تحب أناديك بإيه؟",chips:[O("skip","مش مهم")]},
 use:{q:p=>`هتستخدم اللابتوب في إيه أكتر حاجة؟ لو أكتر من استخدام قولّي الأهم.`,chips:[O("student"," مذاكرة وكلية"),O("office"," شغل مكتبي"),O("code","‍ برمجة"),O("design"," تصميم ومونتاج"),O("eng"," هندسة (أوتوكاد وغيره)"),O("gaming"," ألعاب")]},
 games:{q:()=>"حلو!  بتلعب إيه بالظبط؟ اكتب أسماء الألعاب (مثلًا FIFA، GTA، Valorant، Cyberpunk) وأنا هبص على متطلباتها وأختار الكارت المناسب.",chips:[O("g:FIFA","FIFA"),O("g:GTA V","GTA V"),O("g:Valorant","Valorant"),O("g:PUBG","PUBG"),O("g:Call of Duty","Call of Duty"),O("g:Cyberpunk","Cyberpunk")]},
 fac:{q:p=>`حلو${p.name?" يا "+p.name:""}!  إنت في أنهي كلية؟ اختار أقرب واحدة، ولو كليتك مش موجودة اكتبها.`,chips:()=>FACS.map(([v,l])=>O(v,l))},
 year:{q:()=>"وفي أنهي سنة دراسية؟ ده بيفرق، لأن برامج التخصص غالبًا بتبدأ من سنة تانية أو تالتة.",chips:()=>[O("1","سنة أولى"),O("2","تانية"),O("3","تالتة"),O("4","رابعة"),O("5","خامسة+"),O("pg","دراسات عليا")]},
 apps:{q:p=>(p.use==="student"&&FACQ[p.fac])||APPQ[p.use]||"بتشتغل على إيه بالظبط؟",chips:p=>[...((p.use==="student"?FACCH[p.fac]:APPCH[p.use])||[]).map(x=>O("g:"+x,x)),O("g:عادي","مش عارف / عادي")]},
 screen:{q:()=>"حجم الشاشة اللي مريحك إيه؟",chips:[O("s13","صغيرة 13-14 بوصة"),O("s15","متوسطة 15-16"),O("s17","كبيرة 17+"),O("any","مش فارق")]},
 carry:{q:()=>"هتشيله معاك كتير (جامعة، شغل، سفر) ولا هيفضل غالبًا في مكانه؟ الوزن مهم هنا.",chips:[O("yes","هشيله كتير، عايزه خفيف"),O("some","أحيانًا"),O("no","هيفضل في مكانه")]},
 battery:{q:()=>"البطارية مهمة معاك؟ يعني تشتغل ساعات من غير شاحن؟",chips:[O("yes","أيوه مهمة جدًا"),O("no","لا، دايمًا جنب الفيشة")]},
 brand:{q:()=>"عندك ماركة بتفضلها أو مش بتحبها؟ ولو مش فارق قولّي مش فارق.",chips:[O("any","مش فارق"),O("lenovo","Lenovo"),O("hp","HP"),O("dell","Dell"),O("asus","Asus"),O("apple","Apple"),O("msi","MSI"),O("acer","Acer")]},
 cond:{q:()=>"جديد بس ولا مستعمل بحالة كويسة ممكن يعجبك لو أرخص؟",chips:[O("new","جديد بس"),O("used","مستعمل مقبول"),O("any","مش فارق")]},
 budget:{q:()=>"آخر سؤال: ميزانيتك تقريبًا كام؟ اكتب الرقم أو اختار.",chips:[O("15000","15 ألف"),O("25000","25 ألف"),O("35000","35 ألف"),O("50000","50 ألف"),O("80000","80 ألف")]}
};
const ORDER_PRE=["name","use"];
function nextStep(p){
  if(!p.device&&!p.use)return"device";
  if(p.device==="phone"){for(const k of ["mbrand","mstorage","mnet","mprio","mbudget"])if(!p[k])return k;return null}
  if(!p.use)return"use";if(p.use==="student"&&!p.fac)return"fac";if(p.use==="student"&&!p.year)return"year";
  if(p.use==="gaming"&&!p.games)return"games";if(p.use!=="gaming"&&!p.apps)return"apps";
  for(const k of ["screen","carry","battery","brand","cond","budget"])if(!p[k]&&p[k]!==0)return k;return null;
}
const TOTAL=8;const totalOf=p=>p.device==="phone"?6:(p.use==="student"?10:8)+1;function progress(p){const keys=p.device==="phone"?["device","mbrand","mstorage","mnet","mprio","mbudget"]:["device","use",...(p.use==="student"?["fac","year"]:[]),p.use==="gaming"?"games":"apps","screen","carry","battery","brand","cond","budget"];return keys.filter(k=>p[k]||p[k]===0).length}
// ---------- answer parsing ----------
function parseBudget(t){const n=norm(t).replace(/,/g,"");const m=n.match(/(\d+(?:\.\d+)?)\s*(الف|k|ألف)?/);if(!m)return null;let v=parseFloat(m[1]);if(m[2]||(v<1000&&v>=5))v*=1000;if(/مليون/.test(n))v*=1000;return v>=3000&&v<=500000?Math.round(v):null}
const USEKW=[[/لعب|العاب|جيمنج|جيمينج|جيمنغ|جيمز|جيم|gaming|games?|بلاي ?ستيشن|فيفا|ببجي|fifa|pubg|valorant|فالورانت|فالو|warzone|فورتنايت|fortnite/,"gaming"],[/برمج|بروجرام|كودينج|كود|coding|\bcode\b|developer|programming|ويب ?ديف|باك ?اند|فرونت ?اند|فلاتر|flutter|بايثون|python|سكريبت|software|سوفتوير|ديفيلوبر|بطور|مواقع|رياكت|react|ابلكيشن|تطبيقات/,"code"],[/مذاكر|ذاكر|زاكر|طالب|كليه|كلية|دراس|مدرس|جامع|ثانويه|معهد|student|محاضرات|دروس|تعليم|مناهج|بدرس|بذاكر/,"student"],[/هندس|اوتوكاد|اتوكاد|autocad|معمار|ريفيت|سوليد|solidworks|ثري ?دي ?مكس|3d ?max|رسم هندسي|تصميم هندسي|(^| )eng( |$)/,"eng"],[/تصميم|مونتاج|مونتير|فوتوشوب|فوتشوب|جرافيك|فيديو|design|ديزاين|premiere|بريمير|blender|بلندر|موشن|ابليستريتور|3d|بصمم|اصمم|بوستات|سوشيال/,"design"],[/شغل|مكتب|اوفيس|office|اكسل|وورد|ايميل|عادي|بسيط|محاسب|حسابات|شركه|تصفح|يوتيوب بس|داتا ?انتري|زوم|اجتماعات|اداري|فواتير|بنك|موظف/,"office"]];
async function aiPick(env,question,options,text,key){try{let ex="";if(key){const top=fsTop(await getBank(env),key,text);if(top.length)ex="\nReal examples from this site's users (message -> correct value): "+top.map(([s,t,v])=>`"${t}" -> ${v}`).join("; ")}
 const out=await llm(env,[{role:"system",content:`The user writes Egyptian Arabic or Franco-Arabic (Arabic in Latin letters, e.g. 3ayez, ana talib), with typos and slang. Map the answer to exactly one option value. Question: ${question}\nOptions: ${options.map(o=>o.v+" = "+o.l).join("; ")}\nOutput ONLY JSON like {"v":"<value or null>"}. Use null if the answer does not clearly match.${ex}`},{role:"user",content:text}],40,0);const m=out.match(/\{[\s\S]*\}/);const v=m&&JSON.parse(m[0]).v;return options.some(o=>o.v===v)?v:null}catch(e){return null}}
async function aiGameTier(env,names){try{const out=await llm(env,[{role:"system",content:`For each PC game name, estimate the laptop GPU level needed for 1080p smooth play: 1=integrated graphics ok (esports/light), 2=GTX1650/RTX3050 class, 3=RTX4050-4060 class, 4=RTX4070 or better. Output ONLY JSON array like [{"name":"..","tier":2}]. If a name is not a game, use tier null. Real examples: "Baldur's Gate 3" -> [{"name":"Baldur's Gate 3","tier":4}]; "Elden Ring" -> [{"name":"Elden Ring","tier":4}]; "Hogwarts Legacy" -> [{"name":"Hogwarts Legacy","tier":4}]; "Helldivers 2" -> [{"name":"Helldivers 2","tier":4}]; "Starfield" -> [{"name":"Starfield","tier":4}]; "Red Dead Redemption 2" -> [{"name":"Red Dead Redemption 2","tier":4}]; "Palworld" -> [{"name":"Palworld","tier":3}]; "Hades" -> [{"name":"Hades","tier":1}]; "Stardew Valley" -> [{"name":"Stardew Valley","tier":1}]; "Among Us" -> [{"name":"Among Us","tier":1}]; "لعبة اسمها xyzzyq" -> []`},{role:"user",content:names}],150,0);const m=out.match(/\[[\s\S]*\]/);return JSON.parse(m[0]).filter(g=>g&&[1,2,3,4].includes(g.tier)).map(g=>({name:String(g.name).slice(0,30),tier:g.tier,est:true}))}catch(e){return[]}}

const KW={
 year:[["pg",/عليا|ماجستير|دكتوراه/],["4",/اخر سنه|اخر|تخرج|رابع|4/],["1",/لسه داخل|طازه|مستجد|اول|1|أول/],["2",/تاني|ثاني|2/],["3",/تالت|ثالث|3/],["4",/رابع|4/],["5",/خامس|سادس|5|6|امتياز/]],
 screen:[["any",/فارق|اي حجم|اي واحد/],["s17",/17|18|كبير/],["s13",/13|14|صغير|خفيف/],["s15",/15|16|متوسط|عادي/]],
 carry:[["no",/^لا|لا خالص|لا يا|مكان|بيت|البيت|ثابت|مش هشيل|مش هشيله|مش كتير|نادرا|قليل|مش هتحرك|هيفضل/],["some",/احيان|ساعات|شويه|نص نص|(^| )عادي( |$)|بيت وشغل/],["yes",/ايوه|ايوا|اه|اكيد|كتير|دايما|خفيف|اشيل|هشيل|سفر|جامع|كليه|شغل|اوي|بسافر|هسافر/]],
 battery:[["no",/(^لا )|(^لا$)|(^لأ )|(^لأ$)|مش مهم|الفيشه|مش فارق|مش مشكله|شاحن جنب|الشاحن هيبق|هيبق.*جنب|مش لازم|ملهاش لازمه|مش قوي|مش اوي|جنب الكهربا|الشاحن دايما|الشاحن معايا/],["yes",/ايوه|ايوا|اه|اكيد|مهم|جدا|ساعات|ايوة|نعم|yes|قويه|قوية|تعيش|تدوم|لازم بطاريه|بقطع كهربا|كهربا كتير/]],
 cond:[["new",/مش مستعمل|مش عايز مستعمل|جديد|زيرو|بكر|new/],["used",/مستعمل|استيراد|يوزد|used/],["any",/فارق|الاتنين|اللي موجود|(^|[^ء-ي])اي([^ء-ي]|$)/]]
};
const DK=/مش بيفرق|مش بيفرقش|مش عارف|معرفش|مش متاكد|مش فاكر|مرفش|عارفش|عرفش|ماعرفش|ميفرقش|هيفرق|يفرقش|مش فاهم|اي حاجه|اي واحد|اي حاجة|مش مهم|مش فارق|ولا اعرف|مفيش|ماليش|م3arf|ma3rf|msh 3arf|mesh 3aref|msh 3aref|msh fakr|mesh faker|لا اعرف|لست متاكد/;
const DKDEF={screen:"any",carry:"some",battery:"no",brand:"any",cond:"any"};
function kwPick(key,t){const n=norm(t);if(DKDEF[key]&&DK.test(n)&&!/(ايوه|اه|اكيد)/.test(n))return DKDEF[key];for(const [v,re] of (KW[key]||[]))if(re.test(n))return v;return null}
async function absorb(env,key,p,text,value){
  const st={chips:CH(key,p)},t=String(text||"").trim();
  if(key==="name"){p.name="";harvest(p,t);return true}
  if(key==="device"){let v=value;if(!v){const n=norm(t);if(/لابتوب|لاب توب|لابتو+ب|laptop|lab(top|tob)?|notebook|نوت ?بوك|كمبيوتر (شخصي )?محمول|(^| )لاب( |$)|ل[ا]?ب+ت?و?ب|لابتب|اكتب عليها/.test(n))v="laptop";else if(/موبا+يل|موبيل|موبال|مبوايل|هاتف|تليفون|تلفون|(^| )موب( |$)|(^| )فون|سمارت ?فون|mobile|mobaile|mobl|phone|ايفون|سامسونج|اندرويد|مب?ا+يل|موب+ا+يل/.test(n))v="phone";else if(/الاتنين|مش عارف|مش فارق/.test(n))v=null}if(!v)v=await aiPick(env,"laptop or mobile phone",st.chips,t,"device");if(!v)return false;p.device=v;return true}
  if(key==="mbrand"){let v=value;if(!v){const n=norm(t);for(const [re,k] of PBR)if(re.test(n)){v=k;break}if(!v&&(DK.test(n)||/فارق|اي ماركه/.test(n)))v="any"}if(!v)v=await aiPick(env,"preferred phone brand",st.chips,t,"mbrand");if(!v)return false;p.mbrand=v;return true}
  if(key==="mstorage"){let v=value;if(!v){const n=norm(t);const m=n.match(/(64|128|256|512|1 ?تيرا|1024)/);if(m)v=m[1].replace(/\D/g,"")==="1"?"1024":m[1].replace(/\D/g,"");if(!v){if(/(100|مي[هة]) ?و?تماني[هة] ?و?عشرين/.test(n))v="128";else if(/ميتين ?و?ست[هة] ?و?خمسين|متين ?و?ست[هة] ?و?خمسين|ميتين ?و?ستين|متين ?و?ستين/.test(n))v="256";else if(/خمسمي[هة] ?و?اتناشر/.test(n))v="512";else if(/اربع[هة] ?و?ستين/.test(n))v="64"}if(!v&&(DK.test(n)||/فارق|اي مساحه|اكبر مساح|اعلي مساح|اكبر حجم/.test(n)))v="any"}if(!v)return false;p.mstorage=v;return true}
  if(key==="mnet"){let v=value;if(!v){const n=norm(t);if(/5\s?(جي|g)|(جي|g)\s?5|فايف|خمسه ?جي/.test(n))v="5g";else if(/^(ايوه|ايوا|اه([^ء-ي]|$)|نعم|اكيد|yes)/.test(n.trim())&&!/مش |لا |لأ |مش$|لا$/.test(n))v="5g";else if(DK.test(n)||/مش شرط|فارق|4g|4 ?جي|لا/.test(n))v="any"}if(!v)return false;p.mnet=v;return true}
  if(key==="mprio"){let v=value;if(!v){const n=norm(t);if(/كاميرا|تصوير|سيلفي|صور|camera/.test(n))v="camera";else if(/لعب|العاب|جيمنج|ببجي|جيم|gaming|أداء/.test(n))v="gaming";else if(/بطاريه|بطارية|شحن|battery/.test(n))v="battery";else if(/متوازن|كل حاجه|كله|عادي|متوسط|الكل|اي حاجه|اي حاجة|مفيش حاجه|مفيش حاجة/.test(n)||DK.test(n))v="bal"}if(!v)v=await aiPick(env,"most important in a phone",st.chips,t,"mprio");if(!v)return false;p.mprio=v;return true}
  if(key==="mbudget"){const b2=parseBudget(value||t);if(!b2)return false;p.mbudget=b2;return true}
  if(key==="use"){let v=value;if(!v){const n=norm(t);for(const [re,u] of USEKW)if(re.test(n)){v=u;break}}if(!v)v=await aiPick(env,"what will the laptop be used for",st.chips,t,"use");if(!v)return false;p.use=v;return true}
  if(key==="games"){let names=value&&value.startsWith("g:")?value.slice(2):t;if(/^(كلهم|كل دول|كلهن|الكل)$/.test(norm(names).trim()))names=st.chips.filter(c=>c.v.startsWith("g:")).map(c=>c.v.slice(2)).join("، ");const toNeed=t=>t>=4?5:t===3?4:t===2?2:0;let g=findGames(names).map(x=>({...x,need:toNeed(x.tier)}));const ds=await lookupGames(env,names);for(const d of ds){const dk=d.name.toLowerCase().replace(/[^a-z0-9]/g,"");const i=g.findIndex(x=>{const xk=x.name.toLowerCase().replace(/[^a-z0-9]/g,"");return xk.startsWith(dk.slice(0,4))||dk.startsWith(xk.slice(0,4))});if(i>=0)g.splice(i,1);g.push(d)}if(!g.length&&names.length>1){g=(await aiGameTier(env,names)).map(x=>({...x,need:toNeed(x.tier)}))}if(!g.length)return false;p.games=g;p.level=Math.max(...g.map(x=>x.tier));p.gpuNeed=Math.max(...g.map(x=>x.need));return true}
  if(key==="fac"){let v=value;if(!v){const n=norm(t);for(const [f,re] of FACKW)if(re.test(n)){v=f;break}}if(!v)v=await aiPick(env,"university faculty",FACS.map(([a,b])=>O(a,b)),t,"fac");if(!v||!SWF[v])return false;p.fac=v;return true}
  if(key==="apps"){let nm=value&&value.startsWith("g:")?value.slice(2):t;if(/^(كلهم|كل دول|كلهن|الكل|كل البرامج)$/.test(norm(nm).trim()))nm=st.chips.filter(c=>c.v.startsWith("g:")&&c.v!=="g:عادي").map(c=>c.v.slice(2)).join("، ");if(nm==="عادي"||CONTW.test(norm(nm).trim())||/استخدام عادي|برامج عادي|كله شويه|كله شوية/.test(norm(nm))||DK.test(norm(nm))&&nm.length<25){p.apps=[{name:"استخدام عادي",level:1,ram:8,gpu:0}]}else{let a=findApps(p.use,nm,p);if(!a.length)a=await aiApps(env,p.use==='student'?'university faculty '+p.fac:p.use,nm);if(!a.length)return false;p.apps=a}p.level=Math.max(...p.apps.map(x=>x.level));p.ramMin=Math.max(...p.apps.map(x=>x.ram));p.gpuNeed=Math.max(...p.apps.map(x=>x.gpu));return true}
  if(key==="budget"){const b=parseBudget(value||t);if(!b)return false;p.budget=b;return true}
  if(key==="brand"){let v=value;if(!v){const n=norm(t);const BS=[["dell",/ديل|dell/],["lenovo",/لينوفو|لينفو|لينوفا|lenovo|thinkpad|ثينك ?باد/],["hp",/اتش ?بي|اتشبي|\bhp\b|هيوليت/],["asus",/اسوس|ايسوس|asus|(^|[^ء-ي])روج([^ء-ي]|$)|\brog\b|\btuf\b/],["apple",/ابل|ماك|apple|macbook|ماكبوك/],["msi",/ام اس اي|ايم اس اي|\bmsi\b/],["acer",/ايسر|acer|نيترو|nitro/]];const hb=BS.find(([k,re])=>re.test(n));v=hb?hb[0]:(DK.test(n)||/فارق|اي ماركه|كله عندي/.test(n)?"any":null);if(!v){const hit=st.chips.find(c=>c.v!=="any"&&n.includes(c.v));v=hit?hit.v:null}if(!v)v=await aiPick(env,"preferred brand",st.chips,t,"brand");if(v==="any"&&!DK.test(n)&&!/فارق|كله عندي/.test(n))v=null}if(!v)return false;p.brand=v;return true}
  let v=value,src=value?"chip":"";if(!v){v=kwPick(key,t);if(v)src="kw"}const nn=norm(t);if(!v){v=await aiPick(env,key,st.chips,t,key);src="ai"}if(!v)return false;if(src==="ai"&&(v==="any"||DKDEF[key]===v)&&!DK.test(nn)&&!/فارق|الاتنين/.test(nn))return false;if(!st.chips.some(c=>c.v===v))return false;p[key]=v;return true;
}

// ---- opportunistic slot filling: use clear signals in any message to fill other empty slots ----
function harvest(p,t){const n=norm(t);
 if(!p.device&&!p.use){if(/موبا+يل|موبيل|موبال|مبوايل|هاتف|تليفون|تلفون|mobile|mobaile|mobl|phone|ايفون|سامسونج/.test(n))p.device="phone";else if(/لابتوب|لاب توب|لابتو+ب|laptop|notebook|نوت ?بوك/.test(n))p.device="laptop"}
 if(!p.use&&p.device!=="phone"){for(const [re,u] of USEKW)if(re.test(n)){p.use=u;break}}
 if(!p.budget&&p.device!=="phone"&&/(ميزاني|حدود|بحدود|فلوس|ادفع|\d\s*(الف|k)|الف|(تحت|لحد|اقل من)\s*\d)/.test(n)){const b=parseBudget(t);if(b)p.budget=b}
 if(!p.brand){const BS=[["dell",/ديل|\bdell\b/],["lenovo",/لينوفو|لينفو|لينوفا|lenovo|thinkpad|ثينك ?باد/],["hp",/اتش ?بي|\bhp\b/],["asus",/اسوس|asus/],["apple",/ابل|ماك بوك|macbook/],["msi",/ام اس اي|ايم اس اي|\bmsi\b/],["acer",/ايسر|acer|نيترو|nitro/],["asus2",/(^|[^ء-ي])روج([^ء-ي]|$)|\brog\b|\btuf\b/]];const h=BS.find(([k,re])=>re.test(n));if(h)p.brand=h[0]==="asus2"?"asus":h[0]}
 if(p.device==="phone"){if(!p.mbrand){for(const [re,k] of PBR)if(re.test(n)){p.mbrand=k;break}}if(!p.mbudget&&/(تحت|حدود|بحدود|ميزاني|لحد|اقل من|الف|k)/.test(n)&&/\d/.test(n)){const b=parseBudget(t);if(b)p.mbudget=b}}
 if(!p.cond){if(/مستعمل|يوزد/.test(n))p.cond="used";else if(/جديد|زيرو/.test(n))p.cond="new"}
 if(!p.fac&&p.use==="student"){for(const [f,re] of FACKW)if(re.test(n)){p.fac=f;break}}}
const UL={student:"مذاكرة وكلية",office:"شغل مكتبي",code:"برمجة",design:"تصميم ومونتاج",eng:"هندسة",gaming:"ألعاب"};
function recap(p){const a=[];if(p.name)a.push("اسمك "+p.name);if(p.use)a.push("الاستخدام: "+UL[p.use]);if(p.fac)a.push("الكلية: "+((FACS.find(f=>f[0]===p.fac)||[,""])[1].split(" /")[0]));if(p.year)a.push("السنة: "+({pg:"دراسات عليا"}[p.year]||p.year));if(p.games)a.push("الألعاب: "+p.games.map(g=>g.name).join("، "));if(p.apps)a.push("البرامج: "+p.apps.map(g=>g.name).join("، "));if(p.screen)a.push("الشاشة: "+({s13:"صغيرة",s15:"متوسطة",s17:"كبيرة",any:"أي حجم"}[p.screen]));if(p.brand)a.push("الماركة: "+(p.brand==="any"?"مش فارق":p.brand));if(p.cond)a.push("الحالة: "+({new:"جديد",used:"مستعمل",any:"مش فارق"}[p.cond]));if(p.budget)a.push("الميزانية: "+Math.round(p.budget/1000)+" ألف");return a}
const CLAR={device:"لابتوب ولا موبايل؟ اكتبها أو اختار من الزراير.",mbrand:"اكتب اسم الماركة (سامسونج، شاومي، ايفون...) أو دوس مش فارق.",mstorage:"اختار مساحة التخزين: 128، 256، 512 جيجا، أو مش فارق.",mnet:"5G ولا مش شرط؟",mprio:"إيه أهم حاجة: الكاميرا، الألعاب، البطارية، ولا موبايل متوازن؟",mbudget:"اكتب الميزانية كده: 15 ألف، أو اختار من الزراير.",name:"تحب أناديك بإيه؟ (أو دوس مش مهم)",use:"هتستخدم اللابتوب في إيه أكتر حاجة؟ مثلًا مذاكرة، شغل، برمجة، تصميم، ألعاب.",games:"اكتب اسم لعبة أو اتنين زي ما بتتكتب (FIFA، GTA V، Valorant...) أو اختار من تحت.",fac:"اكتب اسم كليتك أو اختار أقرب واحدة من تحت (هندسة، طب، تجارة، حاسبات...).",year:"إنت في سنة كام؟ اكتب رقم من 1 لـ5.",budget:"اكتب الرقم كده: 30 ألف، أو اختار من تحت. ولو مش عارف ابدأ بـ 25 ألف وأنا أوريك إيه المتاح.",apps:"اكتب اسم برنامج أو اتنين (أو اختار من تحت)، ولو مش عارف دوس عادي."};
const FR_POOL=["ههه كلامك وصلني، ولسه مركز معاك عشان نوصل لأحسن جهاز.","تمام يا صاحبي، خلينا نرجع لموضوعنا عشان أطلعلك أحسن اختيار.","حلو الكلام ده! وخلينا نكمل اختيار جهازك عشان ماتضيعش وقتك.","ماشي يا باشا، وأنا هنا لو عايز رأي في أي جهاز."];
const FR_BAD=/(مفهمتش|مش فاهم|مش متاكد اني فهمت|مش متأكد إني فهمت|مش قادر أقرأ|آسف|اسف|لا استطيع فهم|لم افهم|sorry)/;
const FSTAT=[
 [/^(ه{3,}|ههه+ ?ه*|lol|haha+|hehe+|😂+|🤣+)$/,["ههههه حلو، ضحكتني معاك! ","هههه ربنا يديم الضحكة! "]],
 [/^(ok|okay|اوك|اوكي|ماشي|تمام|طيب|حاضر|yalla|tmam|خلاص|اكيد|حلو|جميل|جامد|عظيم)( يا (باشا|صاحبي|معلم|عم))?$/,["تمام يا باشا ","ماشي يا صاحبي ","حلو كده "]],
 [/(منور|نورت|نورتنا|يا مرحب)/,["الله ينور عليك! ","نورك يا باشا! "]],
 [/(بحبك|انت (جامد|حلو|شاطر|عسل|جميل|رائع|ذكي)|الموقع حلو|عجبني|الاسم حلو|تصميم الموقع)/,["تسلم يا باشا، كلامك يفرحني! ","ده من ذوقك! أنا بحاول أكون صاحب كويس ليك. "]],
 [/^(انت )?(غبي|حمار)|ايه الغباء|انت وحش|بطل رغي|الموقع وحش/,["معلش لو ضايقتك، قولي إيه اللي مش مظبوط وأظبطه فورًا. ","حقك عليا يا باشا، هركز معاك أكتر. "]],
 [/^(انا )?(زهقان|مضايق|تعبان|زعلان|حزين)/,["ألف سلامة عليك، ربنا يفرحك! ","معلش يا صاحبي، الدنيا بتهدى. "]],
 [/(جعان|عايز انام|نعسان|اكل ايه|كشري ولا فول|بتاكل ايه|بتنام)/,["هههه أنا أكلي كله بيانات وسيستمات، بس كلها لابتوبات! ","أنا مبآكلش ولا بنام، بشتغل عليك طول اليوم! "]],
 [/(ايه الدنيا|ايه الاخبار|اخبارك|عامل ايه|ازيك|عاملين ايه)/,["الحمد لله تمام، أنا هنا عشان أساعدك! ","تمام الحمد لله، وإنت عامل إيه؟ "]],
];
function fstat(n,text){if(n.length>45)return null;for(const [re,arr] of FSTAT)if(re.test(n)){let h=0;for(const c of String(text))h=(h*31+c.charCodeAt(0))>>>0;return arr[h%arr.length]}return null}
// ---- read the person: style/mood signals (session only, never saved) ----
const SGR={
 angry:/(زفت|وحش|غلط|مش عاجبني|انت مش فاهم|مش فاهم حاجه|بطل رغي|حرام عليك|كفايه|كفاية|قرف|سيء|بيخنق|تعبني|مش شغال خالص|استغفر الله|يعني ايه الهبل|هبل|مش نافع|فاشل|بضان|مش مفيد|مش بتفهم|مش فهمان|كلامك مش|مش عاجب)/,
 rush:/(بسرع|مشغول|علي السريع|ع السريع|باختصار|اختصر|مستعجل|معايا دقيقتين|مش فاضي|يلا قولي|قولي بسرع|عايزها سريع|سريع لو سمحت)/,
 polite:/(لو سمحت|من فضلك|معلش|شكرا|متشكر|الله يكرمك|لو تكرمت|بعد اذنك|اسف علي الازعاج|تعبتك)/,
 chatty:/(بصراحه|انا كنت|عندي سؤال|استفسار|بقالي|الموضوع ان|حكايه|مش عارف ابدا منين|هقولك حاجه|خليني اقولك)/,
 slang:/(يا باشا|ياض|يا معلم|يا صاحبي|جامد|عسل|فحل|علي الاخر|ع الاخر|عالمي|بتاع|هرد|فشيخ|يا بيه)/,
 techie:/(بروسيسور|كارت الشاشه|كارت شاشه|كارت|nvme|ssd|i[3579]|ryzen|هرتز|hz|معالج|كاش|core|رام|ddr|جيجاهرتز|تيرابايت)/,
 parent:/(لابني|لابنتي|بنتي|ابني|عيالي|الاولاد|مدرسه|ابتدائي|اعدادي|مراتي|جوزي)/
};
const JMARK=/ههه|هههه|😂|🤣|نكت|ضحك|بهزر|مزح|هزار|كوميدي/;
function styleOf(p,text){const n=norm(text||"");const f={};for(const k in SGR)if(SGR[k].test(n))f[k]=1;
 let tone=f.angry?"angry":f.rush?"rush":f.polite?"polite":(f.chatty||f.slang)?"chatty":"neutral";
 if(tone==="neutral"&&p&&p._t&&p._t!=="neutral"&&n.length<40)tone=p._t;
 if(p){p._t=tone;p._f=Object.keys(f).join(",")}
 return{tone,f,hum:!(f.angry||f.rush)}}
function tOpen(st){if(!st)return"";return st.tone==="angry"?"حقك عليا لو حسيت إني مش معاك. ":st.tone==="polite"?"ربنا يكرمك. ":""}
function terse(s){return String(s||"").replace(/[!✔️😄📱💻]/g,".").replace(/حلو ده|حلو|جميل|ربنا يوفقك|فرصة سعيدة|اختيار حلو/g,"").replace(/\s+/g," ").replace(/\.\s*\./g,".").trim()}
function depthLine(p,st){if(!st||!st.f)return"";if(st.f.parent)return " وهنختار حاجة عملية تتحمل الاستخدام اليومي.";
 if(st.f.techie){if(p.use==="gaming")return " هراعي الكارت والرام قبل أي حاجة.";if(p.use==="design")return " هراعي الرام والكارت للأدوبي.";if(p.use==="code")return " هراعي الرام والمعالج.";if(p.use==="eng")return " هراعي المعالج والرام للبرامج الهندسية."}
 return""}

const SYS_FRIEND=`You are "مساعد اخترنالك", a friendly knowledgeable techy friend for Egyptians choosing laptops and phones. Reply to whatever the person wrote (slang, small talk, random message, joke, typo, anything) in casual EGYPTIAN Arabic (masri), warm and a little funny, in at most 2 short sentences. Answer naturally if you can. NEVER say you did not understand, never apologize, never ask them to rephrase. Do not ask a question yourself (a question follows your reply). Do not give prices or invent specs. If harmful, decline politely in one sentence. If it is off-topic, answer briefly or react like a friend, then say you are best at laptops and phones. Examples of the style: "ازيك؟" -> "الحمد لله تمام يا باشا، وإنت؟"; "انا زهقان" -> "ألف سلامة عليك، خلينا نفرفشك بجهاز حلو!"; "بحبك" -> "تسلم يا صاحبي، وأنا كمان بحبك في الله!"; "الطقس حر" -> "حر فعلًا! وأنا ما بحسش بيه، بس لو فاضي نشوفلك لابتوب بتبريد حلو."; "ايه رايك في الاهلي" -> "كورة وحماس! أنا أحسن في اللابتوبات والموبايلات يا كابتن." Output only the Arabic reply.`;
function frPick(text){let h=0;for(const c of String(text))h=(h*31+c.charCodeAt(0))>>>0;return FR_POOL[h%FR_POOL.length]}
const OFFR="ده برا اختصاصي، أنا مساعد اخترنالك للابتوبات والموبايلات وقطعها وأسعارها في المحلات وإزاي تستخدم الموقع.";
const SITEV=/لابتوب|لاب|موبايل|موبيل|تليفون|هاتف|ايفون|سامسونج|شاومي|اوبو|ريلمي|هواوي|انفنكس|ديل|لينوفو|اتش بي|(^|[^a-z])hp([^a-z]|$)|اسوس|ايسر|msi|ماك|رام|ram|ssd|هارد|معالج|كارت|شاشه|بطاريه|سعر|اسعار|بكام|ميزانيه|جنيه|الف|رخيص|ارخص|اغلي|مواصفات|قارن|مقارنه|فرق|ضمان|محل|محلات|متجر|متاجر|موقع|اخترنالك|تنبيه|قطع|شاحن|اكسسوار|تابلت|جيمنج|العاب|لعبه|برمجه|مذاكره|كليه|مونتاج|تصميم|شغل|جهاز|اجهزه|كمبيوتر|(^|[^a-z])pc([^a-z]|$)|laptop|phone|price|ترشيح|رشح|اختار|اختيار|عايز|محتاج|ساعدني|مساعده|استخدم|ازاي|اتصل|رقم|\d/i;
const SMALL=/ازيك|عامل ايه|اهلا|مرحبا|هلا|صباح|مساء|سلام|هاي|هالو|hello|hi([^a-z]|$)|شكرا|تسلم|متشكر|مين انت|اسمك|مين صنعك|زهقان|تعبان|حزين|فرحان|تمام|ok|اوكي|باي|هههه|ههه|نكته|نكت|يا باشا|يا غالي|حبيبي|لو سمحت|من فضلك|(^|[^ء-ي])(طيب|ماشي|اه|لا|ايوه|ايوا)([^ء-ي]|$)/i;
async function friendly(env,text,st){const t=String(text||"").trim();const nn=norm(t);if(!SITEV.test(nn)&&!SMALL.test(nn)){if(/(^|[^ء-ي])(ايه|اي|مين|ازاي|كام|ليه|هل|فين|امتي|احكي|اكتب|اعمل|شغل|علم|انصح|نصح|رشح|ترجم|احسب|قول|اشرح)/.test(nn)||nn.length>=25)return OFFR;return frPick(t)}if(!/[\u0600-\u06FFa-z0-9]/i.test(t)||t.length<2)return"ابعتلي رسالتك بالكلمات وأنا معاك، تحب نكمل اختيار جهازك؟";const TONE=!st?"":st.tone==="angry"?"\nTone: the person sounds annoyed. Be calm and warm, no jokes, one short sentence, no questions.":st.tone==="rush"?"\nTone: the person is in a hurry. Reply in one very short sentence, no jokes, no questions.":st.tone==="polite"?"\nTone: polite person, be warm and appreciative, light humor ok.":"\nTone: relaxed, light Egyptian humor is welcome.";
try{const o=(await llm(env,[{role:"system",content:SYS_FRIEND+TONE},{role:"user",content:t.slice(0,300)}],140,0.5)).trim();if(o&&o.length<320&&/[\u0600-\u06FF]/.test(o)&&!FR_BAD.test(o)&&!/\?|؟/.test(o))return o}catch(e){}return frPick(t)}
function graceful(p,key,text,fl,st){const r=recap(p);const s=st||styleOf(p,text);const head=s.tone==="angry"?"معلش، هركز معاك: ":s.tone==="rush"?"":(fl||frPick(text));const rec=(s.tone==="rush"||s.tone==="angry")?"":(r.length?` لحد دلوقتي معايا: ${r.join("، ")}.`:"");return head+rec+`\n${CLAR[key]||"كمّل معايا أو اختار من الاختيارات تحت."}`}
// ---------- ranking (code only) ----------
const WS=/precision|zbook|thinkpad p\d|workstation|quadro|rtx ?a\d{3,4}|mobile workstation/i;
function cpuTier(c){c=(c||"").toLowerCase();if(/apple m[1-9]/.test(c))return /pro|max/.test(c)?5:4;if(/ultra 9|i9|ryzen 9/.test(c))return 5;if(/ultra 7|i7|ryzen 7/.test(c))return 4;if(/ultra 5|i5|ryzen 5|core 5/.test(c))return 3;if(/i3|ryzen 3/.test(c))return 2;return 1}
function gpuTier(g){g=(g||"").toUpperCase();const m=g.match(/RTX(\d{4})/);if(m){const n=+m[1];return n>=5070||(n>=4070&&n<5000)?5:n>=4060?4:3}if(/GTX16|GTX 16|GTX/.test(g))return 2;if(/MX/.test(g))return 1;return 0}
function rank(items,p,k=5){
  const g=p.use==="gaming",lvl=p.level||1,need=g?(p.gpuNeed!=null?p.gpuNeed:(lvl>=4?5:lvl===3?4:lvl===2?2:0)):0;
  const cand=items.filter(x=>x.p<=p.budget&&x.cpu&&x.r&&(x.g!==""||/apple/i.test(x.b))).filter(x=>{
    const gt=gpuTier(x.gpu);
    if(g){if(WS.test(x.t)||WS.test(x.gpu||""))return false;if(gt<need&&!(need===0))return false;if(lvl>=2&&gt===0&&!/apple/i.test(x.b))return false}
    if(!g){const gt2=/apple m/i.test(x.cpu)?4:gt;if((p.gpuNeed||0)>0&&gt2<p.gpuNeed)return false;if((p.ramMin||0)>=16&&(+x.r||0)<16)return false;if(p.use!=="design"&&p.use!=="eng"&&WS.test(x.t)&&(p.level||1)<3)return false}
    if(p.cond==="new"&&/used/.test(x.c))return false;
    return true});
  const sc=x=>{let s=0;const ct=cpuTier(x.cpu),gt=gpuTier(x.gpu),r=+x.r||0,sz=parseFloat(x.sc)||0,u=/used/.test(x.c);
    if(g){s+=gt*14+ct*4+Math.min(r,32)/4;if(lvl<=2&&gt>=4)s-=3}
    else{const hv=p.level||1;s+=ct*(4+hv*2)+Math.min(r,32)/4*(1+hv);if((p.gpuNeed||0)>0||p.use==="design")s+=gt*2*hv;if(WS.test(x.t)&&p.use!=="design"&&p.use!=="eng")s-=12}
    if(x.g&&x.g>=11)s+=4;if(x.g&&x.g<8)s-=10;if(r&&r<8)s-=10;
    if(p.screen==="s13"){s+=sz&&sz<=14.5?10:sz>=16?-10:0}else if(p.screen==="s15"){s+=sz>=15&&sz<=16.5?8:sz&&sz<14.5?-4:0}else if(p.screen==="s17"){s+=sz>=17?12:-6}
    if(p.carry==="yes"){s+=sz&&sz<=14.5?8:0;if(g)s-=2}if(p.carry==="no"&&sz>=15)s+=2;
    if(p.battery==="yes"){s+=/apple/i.test(x.b)?10:0;s-=Math.max(0,gt-2)*3;if(/ultra|ryzen \d 8|ryzen ai/i.test(x.cpu))s+=3}
    if(p.brand&&p.brand!=="any"){s+=(x.b||"").toLowerCase().includes(p.brand)?14:0}
    if(p.cond==="used"&&!u)s-=8;if(u)s-=6;
    s+=Math.min(s/(x.p/10000),6)*1.5;s-=Math.max(0,x.p-p.budget*0.95)/1000*0.5;
    return s};
  const seen=new Set(),res=[];cand.map(x=>({x,s:sc(x)})).sort((a,b)=>b.s-a.s).forEach(o=>{const kk=o.x.m+"|"+o.x.cpu+"|"+o.x.gpu+"|"+o.x.r;if(res.length<k&&!seen.has(o.x.m)&&!seen.has(kk)){seen.add(o.x.m);seen.add(kk);res.push(o)}});return res}
// ---------- budget feasibility check (real data: cheapest device meeting hard needs) ----------
async function budgetCheck(env,p,url){const d=await getData(env,url);const g=p.use==="gaming";
 const items=d.items.filter(x=>x.cpu&&x.p>3000&&x.r&&(x.g!==""||/apple/i.test(x.b)));
 const ok=items.filter(x=>{if(p.cond==="new"&&/used/.test(x.c))return false;
  if(p.brand&&p.brand!=="any"&&!(x.b||"").toLowerCase().includes(p.brand))return false;
  const gt=/apple m/i.test(x.cpu)?4:gpuTier(x.gpu);
  if(g){if((p.gpuNeed||0)>0&&gt<p.gpuNeed)return false;if((p.level||1)>=2&&gt===0&&!/apple/i.test(x.b))return false}
  else{if((p.ramMin||0)>=16&&(+x.r||0)<16)return false;if((p.gpuNeed||0)>0&&gt<p.gpuNeed)return false}
  return true});
 if(!ok.length)return null;return{min:Math.min(...ok.map(x=>x.p)),n:ok.length}}
// ---------- per-model median price (suspicious-ad detection) ----------
let MEDS=null;
function medOf(d){const g={};for(const x of d.items){if(x.p>3000&&x.cpu)(g[x.m]=g[x.m]||[]).push(x.p)}const M={};for(const k in g){const arr=g[k].sort((x,y)=>x-y);M[k]=arr[arr.length>>1]}return M}
function suspOf(x){return !!(MEDS&&MEDS[x.m]&&x.p<0.72*MEDS[x.m])}
// ---------- phones (cat_phone.json: real store offers; attrs sparse - camera/battery labeled approximate) ----------
let PH=null;
async function getPhones(env){if(PH)return PH;try{const r=await env.ASSETS.fetch(new Request(new URL("/cat_phone.json",globalThis.__url)));const d=await r.json();PH=(d.items||[]).map(x=>{const o=(x.of||[]).slice().sort((a,b)=>(a.p||9e9)-(b.p||9e9))[0]||{};return{id:x.id,t:String(x.t||""),im:x.im||"",b:x.b||"",st:x.a&&x.a.st||0,net:x.a&&x.a.net||"",ram:(x.a&&x.a.ram&&x.a.ram<=24)?x.a.ram:0,sc:x.a&&x.a.sc||0,mp:x.a&&x.a.mp||0,p:o.p||0,u:o.u||"",s:o.s||""}}).filter(x=>x.p>1000)}catch(e){PH=[]}return PH}
const PBR=[[/ابل|ايفون|iphone|apple|ماك/,"apple"],[/سامسونج|samsung|جالاكسي|galaxy/,"samsung"],[/شاومي|xiaomi|ريدمي|redmi|بوكو|poco/,"xiaomi"],[/ريلمي|realme/,"realme"],[/اوبو|اوببو|oppo/,"oppo"],[/انفينكس|انفنكس|infinix/,"infinix"],[/هونر|honor/,"honor"],[/فيفو|vivo/,"vivo"]];
function rankPhones(items,p){let L=items.filter(x=>x.p<=p.mbudget*1.05);
 if(p.mbrand&&p.mbrand!=="any"){const f=L.filter(x=>x.b===p.mbrand);if(f.length)L=f}
 if(p.mstorage&&p.mstorage!=="any"){const f=L.filter(x=>!x.st||x.st>=+p.mstorage);if(f.length)L=f}
 if(p.mnet==="5g"){const f=L.filter(x=>x.net==="5G");if(f.length)L=f}
 const pro=/pro|ultra|max|plus|gt | edge|note ?\d/i;
 const sc=x=>{const pr=x.p/10000;
  if(p.mprio==="camera")return(pro.test(x.t)?3:0)+pr*0.5+x.mp/50;
  if(p.mprio==="gaming")return(x.ram||4)*1.2+pr*0.3+(pro.test(x.t)?2:0);
  if(p.mprio==="battery")return pr*0.4+(x.ram&&x.ram<=6?1:0);
  return(x.ram||4)+x.st/64+(x.net==="5G"?1.5:0)-pr*0.4};
 L.sort((a,b)=>sc(b)-sc(a));const seen=new Set(),out=[];for(const x of L){const k=x.t.slice(0,25);if(!seen.has(k)){seen.add(k);out.push(x)}if(out.length>=5)break}return out}
function phoneReason(x,p,i){const b=[],f0=n=>Math.round(n).toLocaleString("en-US");
 if(i===0)b.push("الأنسب لإجاباتك");
 if(x.st)b.push("تخزين "+x.st+" جيجا");if(x.ram)b.push("رام "+x.ram+" جيجا");if(x.net)b.push(x.net);
 if(p.mbrand&&p.mbrand!=="any"&&x.b===p.mbrand)b.push("من الماركة اللي اخترتها");
 const left=p.mbudget-x.p;if(left>=500)b.push("أقل من ميزانيتك بحوالي "+f0(left/1000)+" ألف");
 if(p.mprio==="camera")b.push(x.mp?"كاميرا "+x.mp+" ميجابكسل (من صفحة المحل)":"كاميرا الفئة السعرية دي عادة كويسة");
 return b.join("، ")+"."}
async function quizStep(env,url,val,p){
 const nx=(chips,done)=>({key:"quiz",q:"",chips,done,total:3});
 if(val==="start"||val==="quiz:start")return Response.json({profile:p,reply:"تمام، 3 أسئلة سريعين ونرشحلك الأنسب على ميزانيتك. أول حاجة: لابتوب ولا موبايل؟",next:nx([O("quiz:dev:laptop"," لابتوب"),O("quiz:dev:phone"," موبايل")],0)});
 if(val.startsWith("quiz:dev:")){p.qdev=val.slice(9);
  const buds=p.qdev==="phone"?[[8000,"حوالي 8 آلاف"],[12000,"حوالي 12 ألف"],[16000,"حوالي 16 ألف"],[25000,"حوالي 25 ألف"],[40000,"فوق 40 ألف"]]:[[15000,"حوالي 15 ألف"],[25000,"حوالي 25 ألف"],[40000,"حوالي 40 ألف"],[60000,"فوق 60 ألف"]];
  return Response.json({profile:p,reply:"جميل. ميزانيتك كام تقريبًا؟",next:nx(buds.map(([v,l])=>O("quiz:bud:"+v," "+l)),1)})}
 if(val.startsWith("quiz:bud:")){p.qbudget=parseInt(val.slice(9),10)||0;
  const uses=p.qdev==="phone"?[["camera"," كاميرا"],["gaming"," ألعاب"],["battery"," بطارية"],["bal"," استخدام عادي"]]:[["student"," مذاكرة وكلية"],["dev"," برمجة"],["gaming"," تصميم وألعاب"],["office"," شغل أوفيس عادي"]];
  return Response.json({profile:p,reply:"آخر سؤال: أهم استخدام ليك إيه؟",next:nx(uses.map(([v,l])=>O("quiz:use:"+v,l)),2)})}
 if(val.startsWith("quiz:use:")){const use=val.slice(9);const bud=p.qbudget||0;
  if(p.qdev==="phone"){
   const PH2=await getPhones(env);const pr={mbudget:bud||1e7,mbrand:"any",mstorage:"any",mnet:"any",mprio:["camera","gaming","battery","bal"].includes(use)?use:"bal"};
   const L=rankPhones(PH2,pr).slice(0,5);if(!L.length)return null;
   const approx=use==="battery"?"\nملحوظة صريحة: مفيش بيانات بطارية من المحلات، فترتيب البطارية تقريبي بالفئة السعرية.":"";
   const picks=L.map((x,i)=>({id:x.id,reason:phoneReason(x,pr,i),ai:false}));
   picks.forEach(q=>{q.why=q.reason.split("،").slice(0,2).join("،")});
   return Response.json({profile:p,reply:`خلصنا! دي أنسب 5 موبايلات ليك بأسعار المحلات الحقيقية النهاردة، والسعر على كل كارت من أرخص محل عندنا.${approx}`,picks,next:{key:"done",q:"",chips:[O("restart"," شات جديد")],done:3,total:3}})}
  const d=await getData(env,url);
  const apps=use==="dev"?[{name:"برمجة",level:2,ram:16,gpu:0}]:use==="gaming"?[{name:"تصميم",level:3,ram:16,gpu:2}]:[{name:"عادي",level:1,ram:8,gpu:0}];
  const pr={use:use==="student"?"student":"work",fac:"comm",apps,level:apps[0].level,ramMin:apps[0].ram,gpuNeed:apps[0].gpu,screen:"any",carry:"some",battery:"some",brand:"any",cond:"any",budget:bud||1e7};
  const top=rank(d.items,pr,5);if(!top.length)return null;
  const picks=top.map((o,i)=>{const x=o.x;return{id:x.id,reason:(i===0?"الأنسب ليك: ":"")+[`رام ${x.r} جيجا ومعالج ${x.cpu}`,x.sc?`شاشة ${x.sc} بوصة`:"",bud&&(bud-x.p)>=1000?`أقل من ميزانيتك بحوالي ${Math.round((bud-x.p)/1000)} ألف`:""].filter(Boolean).join("، ")+".",ai:false}});
  picks.forEach(q=>{q.why=q.reason.split(/[.!؟]/)[0].slice(0,150)});
  return Response.json({profile:p,reply:"خلصنا! دي أنسب 5 لابتوبات ليك بأسعار المحلات الحقيقية النهاردة، والسعر على كل كارت من أرخص محل عندنا.",picks,next:{key:"done",q:"",chips:[O("restart"," شات جديد")],done:3,total:3}})}
 return null}
async function quickAnswer(env,url,kind,p){
 if(kind==="quiz")return quizStep(env,url,"start",p);
 const f0=n=>Math.round(n).toLocaleString("en-US");
 const nx=()=>({key:"device",q:"تحب أظبطلك اختيار على مقاسك بكام سؤال سريعين؟",chips:CH("device",p),done:0,total:totalOf(p)});
 const fin=(picks,reply)=>{picks.forEach(q=>{if(!q.why)q.why=String(q.reason).split(/[.!؟]/)[0].slice(0,150)});return Response.json({profile:p,reply,picks,next:nx()})};
 if(kind==="ph10"||kind==="ph1216"||kind==="phstrong"){
  const PH2=await getPhones(env);
  if(kind==="phstrong"){const L=rankPhones(PH2,{mbudget:1e7,mbrand:"any",mstorage:"any",mnet:"any",mprio:"gaming"}).slice(0,5);
   if(L.length)return fin(L.map((x,i)=>({id:x.id,reason:(i===0?"الأقوى عندنا دلوقتي: ":"")+["رام "+(x.ram||"?")+" جيجا",x.net||"",x.mp?"كاميرا "+x.mp+" ميجابكسل":"",x.st?"تخزين "+x.st+" جيجا":""].filter(Boolean).join("، ")+".",ai:false})),"أقوى الموبايلات المتاحة عندنا حاليًا (بالرام والفئة والكاميرا)، بأسعار المحلات النهاردة:");return null}
  const pr={mbudget:kind==="ph10"?10000:16000,mbrand:"any",mstorage:"any",mnet:"any",mprio:"bal"};
  let L=rankPhones(PH2,pr);if(kind==="ph1216")L=L.filter(x=>x.p>=11000);L=L.slice(0,5);
  if(!L.length)return null;
  const reply=kind==="ph10"?"دي أحسن موبايلات تحت 10,000 جنيه عندنا النهاردة بأسعار المحلات الحقيقية:":"أحسن موبايلات في فئة 12 لـ 16 ألف جنيه، بأسعار المحلات النهاردة:";
  return fin(L.map((x,i)=>({id:x.id,reason:phoneReason(x,pr,i),ai:false})),reply)}
 if(kind==="lapstudy"){const d=await getData(env,url);const pr={use:"student",fac:"comm",apps:[{name:"استخدام عادي",level:1,ram:8,gpu:0}],level:1,ramMin:8,gpuNeed:0,screen:"any",carry:"some",battery:"yes",brand:"any",cond:"any",budget:25000};
  const top=rank(d.items,pr,5);if(!top.length)return null;
  return fin(top.map((o,i)=>{const x=o.x;return{id:x.id,reason:(i===0?"الأنسب للمذاكرة: ":"")+[`رام ${x.r} جيجا ومعالج ${x.cpu} كافيين للمذاكرة والمحاضرات أونلاين`,x.sc?`شاشة ${x.sc} بوصة`:"",(25000-x.p)>=1000?`أقل من 25 ألف بحوالي ${f0((25000-x.p)/1000)} ألف`:""].filter(Boolean).join("، ")+".",ai:false}}),"أحسن لابتوبات للمذاكرة والمحاضرات عندنا (على ميزانية 25 ألف كمثال - قولّي ميزانيتك وأظبطهالك):")}
 return null}
const withTimeout=(pr,ms)=>Promise.race([pr,new Promise(r=>setTimeout(()=>r(null),ms))]);
// ---------- two-sentence reasons via AI (validated; template fallback) ----------
async function aiReasons(env,p,top){try{
 const facts=top.map((o,i)=>{const x=o.x;return`${i+1}) ${String(x.t).slice(0,70)} | معالج ${x.cpu} | رام ${x.r||"?"} جيجا | تخزين ${x.st||"?"} | كارت ${x.gpu||"مدمج"} | شاشة ${x.sc||"?"} بوصة | حالة ${x.c}`});
 const use=p.use==="gaming"?("يلعب: "+(p.games||[]).map(g=>g.name).join("، ")):p.apps?("برامجه: "+p.apps.map(a=>a.name).join("، ")):(p.use||"استخدام عام");
 const out=await llm(env,[{role:"system",content:SYS2},{role:"user",content:`الشخص: ${use}. تفضيلاته: شاشة ${p.screen||"مش فارق"}، شيل ${p.carry||"عادي"}، ماركة ${p.brand||"مش فارق"}. اكتب سبب الترشيح لكل جهاز بالترتيب:\n`+facts.join("\n")}],430,0.5);
 const m=out.match(/\[[\s\S]*\]/);const arr=m&&JSON.parse(m[0]);
 if(!Array.isArray(arr)||arr.length!==top.length)return null;
 const clean=arr.map(t=>String(t).replace(/\s+/g," ").trim());
 if(clean.some(t=>t.length<30||t.length>420||/\d[\d,\.]*\s*(جنيه|ج\.م|الف)/.test(t)||/لابتوب رقم|جهاز رقم/.test(t)))return null;
 if(new Set(clean.map(t=>t.slice(0,12))).size<Math.min(3,clean.length))return null;
 return clean}catch(e){return null}}

// ---------- warm, specific reactions (templated: reliable Egyptian Arabic, no AI invention) ----------
const BR={lenovo:"Lenovo",hp:"HP",dell:"Dell",asus:"Asus",apple:"Apple",msi:"MSI",acer:"Acer",microsoft:"Microsoft",gigabyte:"Gigabyte",huawei:"Huawei"};
function ack(p,key,st){const n=p.name?" يا "+p.name:"";
 const T={
  use:{gaming:`ألعاب؟ حلو ده${n}! `,code:`برمجة، جميل${n}! ‍ الجهاز لازم يتحمل شغلك.`,design:`تصميم ومونتاج!  ده شغل محتاج جهاز قوي ومظبوط${n}.`,eng:`هندسة${n}،  برامجها بتحتاج جهاز مش هين.`,student:`مذاكرة وكلية${n}،  ربنا يوفقك.`,office:`شغل مكتبي${n}،  يعني الاعتماد والراحة أهم حاجة.`}[p.use],
  fac:`${(FACS.find(f=>f[0]===p.fac)||[,""])[1].split(" /")[0]}${n}، حلو! `,
  year:{1:"سنة أولى، بداية جميلة! غالبًا برامج التخصص لسه مبدأتش، فهراعي إن الجهاز يكمل معاك السنين الجاية.",2:"سنة تانية، التخصص بيبدأ يسخن ",3:"سنة تالتة، يعني البرامج الحقيقية بدأت.",4:"سنة رابعة، قربت تخلّص!  ومشروع التخرج محتاج جهاز مريح.",5:"سنين كتير جامعة، ربنا يوفقك! ",pg:"دراسات عليا، ربنا يعينك  الأبحاث محتاجة جهاز يعتمد عليه."}[p.year],
  screen:{s13:"شاشة صغيرة، يعني الأهم الوزن الخفيف ✔️",s15:"15 أو 16 بوصة، الحجم المريح لأغلب الناس ",s17:`شاشة كبيرة${n}، هتبقى مساحة ممتعة `,any:"تمام، مش هنقيّد نفسنا بحجم معين."}[p.screen],
  carry:{yes:"طبعًا، لو هتشيله كتير الوزن بيفرق، هركز على الأخف.",some:"تمام، هراعي إنه ميبقاش تقيل أوي.",no:"حلو، كده نقدر نختار جهاز أقوى براحتنا."}[p.carry],
  battery:{yes:"فاهمك، ساعات من غير شاحن مريحة. (ملحوظة صريحة: المحلات مبتكتبش عمر البطارية، فهراعيها بشكل تقريبي من نوع الجهاز.)",no:"تمام، يبقى نركز على القوة بدل البطارية."}[p.battery],
  brand:p.brand==="any"?"حلو، كده الاختيار أوسع.":`${BR[p.brand]||p.brand}؟ ماشي، هديله أولوية.`,
  cond:{new:"جديد بس، أمان أكتر ✔️",used:"المستعمل بحالة كويسة ممكن يوفر كتير، وهنبهك تتأكد من المحل.",any:"تمام، هنقارن الاتنين."}[p.cond]
 };
 const bd=key==="budget"&&p.budget?`ميزانية ${Math.round(p.budget/1000)} ألف جنيه، سجلتها عندي `:null;
 const g=p.games&&key==="games"?`${p.games.map(x=>x.name).join(" و")}، اختيار حلو${n}! `:null;
 const a=key==="apps"&&p.apps?`${p.apps.map(x=>x.name).join(" و")}، كده فهمت شغلك${n} `:null;
 const core=bd||g||a||T[key]||"تمام ";return (st&&st.tone==="rush"?terse(String(core).split(/[،؟!.]/)[0])+". ":tOpen(st)+core)+depthLine(p,st)}
const SYS2=`You write short reasons for laptop picks, in casual friendly EGYPTIAN Arabic dialect (masri, not fusha), speaking to the person as "إنت". For each laptop exactly 2 sentences: sentence 1 links it to what the person asked for (their games, apps, screen size, weight); sentence 2 states its two strongest points honestly (cpu, ram, gpu, screen, condition). Vary your openings; never start two reasons the same way. NEVER state or guess prices or battery life, never invent specs. If condition is used or unconfirmed, say honestly to confirm with the store. Example style: "ده هيجري معاك فيفا وفالورانت من غير ما يخنق، والكارت RTX 3050 مستحمل ألعاب أتقل كمان. والرام 16 جيجا مع SSD يعني سرعة وفتح برامج في ثواني." Output ONLY a JSON array of strings, one per laptop in order.`;

// ---------- small talk, safety, data lookup ("tools") ----------
const SMX=[
 [/(انتحر|اقتل نفسي|اموت نفسي|نفسي اموت|مش عايز اعيش|نفسي اخلص|زهقت من حياتي|زهقت من الدنيا)/,"حاسس بيك، وده كلام مهم. كلم حد قريب منك أو متخصص دلوقتي، مش لازم تشيل لوحدك. أنا هنا لو حبيت نرجع للابتوب بعدين."],
 [/(قنبل|متفجرات|اخترق|هاك |(^|[^ء-ي])هاك([^ء-ي]|$)|هاكر|اسرق|فيروس|هكر|سرقه|سرقة|مخدرات|كراك|crack|باسورد حد|اذي حد|اقتل|سلاح|بيع حساب)/,"للأسف مقدرش أساعد في ده. أنا بس بساعدك تختار لابتوب أو موبايل مناسب."],
 [/^(هاي|هلو|مرحبا|اهلا|اهلين|سلام|السلام عليكم|صباح الخير|مساء الخير|ازيك|ازيكو|عامل ايه|عامله ايه|عاملين ايه|ايه الاخبار|hi|hello|hey|yo)( .{0,12})?$/,"أهلًا بيك! أنا تمام الحمد لله."],
 [/(شكرا|تسلم|متشكر|thanks|thx|ميرسي|الله يكرمك)/,"العفو، دي مهمتي! "],
 [/(انت مين|انتي مين|انت ايه|اسمك ايه|بتعمل ايه|مين عملك|انت روبوت|انت بشر)/,"أنا مساعد الموقع، ذكاء اصطناعي بيساعدك تختار لابتوب مناسب من أسعار المحلات الحقيقية. مش بكتب أسعار من عندي، والأسعار بتيجي من المحلات بس."],
 [/(نكته|نكتة|هزار|اضحكني)/,"هههه، نكتتي الوحيدة: اللابتوب اللي بيسخن بيقولك أنا بشتغل بجد! بس خليني في اللي بعرفه."],
 [/(مع السلامه|اشوفك|(^|[^ء-ي])باي([^ء-ي]|$)|سلام عليكم ورحمه|(^|[^a-z])bye([^a-z]|$)|تصبح علي خير|تصبحوا علي خير|تصبحي علي خير|ليله سعيده|نتكلم بعدين|يلا سلام)/,"في رعاية الله! ارجعلي في أي وقت."],[/ضمان|كفاله|كفالة/,"الضمان والكفالة من المحل اللي هتشتري منه مباشرة، راجع شروطهم على صفحة المنتج عندهم قبل الشراء."],
 [/(طقس|ماتش|الاهلي|الزمالك|برجي|انتخابات|سياسه|(^|[^ء-ي])رئيس([^ء-ي]|$)|(^|[^ء-ي])دين([^ء-ي]|$)|وصفه|طبخ|فيلم|مسلسل|اغنيه|(^|[^ء-ي])برج([^ء-ي]|$)|حظي|دولار|ذهب|عمله|بيتكوين|كورة|امريكا|ريي?س|قصيده|شعر|معادله|ترجم|اخبار|رياضه|كوره|سياس|حكومه|مدرسه|حل سؤال|واجب|رواتب|نكتب|اكتب لي|اكتبلي|وصفات|مرض|الجو|درجه الحراره|دهب|الدولار|dolar|dollar|rais|amrika|ahly|احسب|لاعب|مطعم|مطاعم|صلاه|صداع|علاج|اذاكر|عاصمه|فرنسا|ميسي|رونالدو|صلاة|حكم ال|بيت شعر)/,OFFR+" "],
];
const BRM=[[/لينوفو|lenovo|ثينك ?باد|thinkpad|ايديا ?باد|ideapad|لينوفا/,"lenovo"],[/اتش ?بي|\bhp\b|هيولت|بافيليون|pavilion|اومن|omen|elitebook/,"hp"],[/ديل|(^|[^ء-ي])دل([^ء-ي]|$)|dell|لاتيتيود|latitude|اليين ?وير|alienware|xps/,"dell"],[/اسوس|asus|ايسوس|(^|[^ء-ي])روج([^ء-ي]|$)|rog|(^|[^ء-ي])تاف([^ء-ي]|$)|tuf|زين ?بوك/,"asus"],[/ابل|apple|ماك ?بوك|macbook|ماك/,"apple"],[/ام ?اس ?اي|\bmsi\b/,"msi"],[/ايسر|acer|نيترو|nitro|ابسرون/,"acer"],[/مايكروسوفت|microsoft|surface|سيرفس/,"microsoft"],[/جيجابايت|gigabyte|aorus|اورس/,"gigabyte"],[/هواوي|huawei|ميت ?بوك|matebook/,"huawei"]];
// ---- tech Q&A: curated friendly answers first (reliable, free), LLM fallback second ----
const TECHTERM=/(ssd|hdd|هارد|(^|[^ء-ي])(ال)?رام([^ء-ي]|$)|\bram\b|\bi[3579]\b|core ?i|كور ?i|رايزن|ryzen|انتل|intel|\bamd\b|rtx|gtx|كارت شاشه|كارت الشاشه|جرافيك|معالج|بروسيسور|processor|بطاريه|سخن|سخون|بيسخن|هنج|بيهنج|تقيل|مستورد|رسمي|توكيل|اصلي|oled|ips|هرتز|hz|ويندوز|windows|لينكس|linux|ماك ?بوك|m[1-4]\b|تاتش|touch|تبريد|مروحه|معجون|باتش|درايفر|بايوس|bios|usb|type ?c|hdmi|ويفاي|wifi|بلوتوث|رام ?ddr|ddr[45]|nvme|تيرا|جيجا|كاميرا|شحن|امولد|amoled|بيكسل|snapdragon|سنابدراجون|ميديا ?تك|mediatek|exynos|a1[5-9]|تخزين|اسطوانه|الصوت|كيبورد|ماوس|ويفي|فورمات|باك ?اب|شاحن|باور ?بنك|جلاس|كفر|مش شغال|اتكسر|مش بيفتح|بيفصل|حمايه|بروجكتر|موبايلي|لابتوبي|جهازي|ضمان المحل|ضمان التوكيل)/;
const TECHCUE=/(ايه|يعني|فرق|ولا |كفايه|كويس|حلو|وحش|ليه|ازاي|احسن|افضل|يستاهل|يشغل|هتفرق|بتفرق|يلحق|مناسب|ينفع|اعرف|[؟?]|مشكله|كام|حل|واطي|وقف|مش شغال|اتكسر|مش بيفتح|بيفصل|ضروري|اشتري|اعمل|سخن|سخون|هنج|بطي|بيفصل)/;
const TKB=[
 [/(ssd|هارد|nvme|hdd|اسطوانه)/,/(ssd|hdd|هارد)/,"الـ SSD بيفتح الويندوز والبرامج في ثواني وبيستحمل الخبط أكتر، والـ HDD أرخص في المساحة بس أبطأ بكتير. اللابتوب الحديث أنا أنصح إن الـ SSD يكون موجود (يفضل NVMe)، ومساحته 256 كحد أدنى و512 أريح."],
 [/(رام|\bram\b|ddr)/,null,"الرام هي ذاكرة الشغل: كل ما تفتح برامج وتابات أكتر محتاجها أكتر. 8 جيجا بتكفي مذاكرة وتصفح وأوفيس خفيف، 16 جيجا هي النقطة المريحة للبرمجة والتصميم والألعاب، و32 للشغل التقيل (مونتاج 4K، 3D). وياريت تبقى قابلة للترقية لو أمكن."],
 [/(\bi[3579]\b|core ?i|كور ?i|رايزن|ryzen|انتل|intel|\bamd\b|معالج|بروسيسور)/,null,"الأرقام (i3/i5/i7 أو Ryzen 3/5/7) بتدل على قوة المعالج داخل نفس الجيل: 5 كفاية جدًا لمعظم الناس، و7 للشغل التقيل. الأهم من الرقم هو الجيل (الأحدث أحسن) وحرف الآخر: U لتوفير البطارية، H أقوى وبيسخن أكتر. وانتل وAMD الاتنين ممتازين حاليًا، الفرق في الموديل نفسه مش في الاسم."],
 [/(rtx|gtx|كارت شاشه|كارت الشاشه|جرافيك|كارت منفصل|كارت مدمج)/,null,"الكارت المنفصل (RTX/GTX) مهم للألعاب والمونتاج والـ 3D، أما للمذاكرة والأوفيس والبرمجة العادية فالكارت المدمج كفاية وهيوفر في السعر والبطارية. RTX 3050 بتشغل أغلب الألعاب على 1080p بإعدادات متوسطة، ولو عايز ألعاب أتقل ابحث عن 4060 فما فوق."],
 [/(الصوت|كيبورد|ماوس|ويفي|wifi|مش بيفتح|بيفصل|مش شغال|اتكسر|فورمات|باك ?اب|بروجكتر)/,null,"لو المشكلة في ملحق (ماوس، كيبورد، صوت) جرب تفصله وتوصله تاني وتعمل ريستارت، وراجع التعريفات (درايفر) من إعدادات الويندوز. ولو الشاشة اتكسرت أو الجهاز مش بيفتح خده لصيانة فاحصة بدل ما تجرب بنفسك. وأي حاجة مهمة اعمل لها نسخة احتياطية الأول."],
 [/(بيسخن|سخن|حراره|تبريد|مروحه|معجون|بيهنج|هنج|تقيل|بطاريه|شحن)/,null,"السخونة غالبًا من تراكم تراب في المروحة أو معجون حراري قديم أو برامج شغالة في الخلفية. نضف المروحة، وقلل البرامج اللي بتشتغل مع الويندوز، وماتستخدمش اللابتوب على سرير أو مخدة. وفي حالة البطارية: خفف سطوع الشاشة وراجع صحة البطارية من إعدادات الويندوز. ولو المشكلة فضلت، خده لصيانة فاحصة."],
 [/(مستورد|رسمي|توكيل|اصلي|ضمان المحل|ضمان التوكيل)/,null,"الرسمي (توكيل) ليه ضمان من الوكيل في مصر وخدمة معروفة، والمستورد غالبًا أرخص بس الضمان بيبقى من المحل اللي بتشتري منه، فاسأل عن مدته وشروطه قبل الشراء. وللتأكد إنه أصلي: اتأكد من السيريال على موقع الشركة، وافحص الجهاز قدامك قبل ما تدفع."],
 [/(oled|ips|هرتز|hz|amoled|شاشه)/,null,"IPS شاشة عملية وألوانها كويسة وبتناسب الأغلب، وOLED ألوانها وتباينها أحلى بس أغلى وممكن تحرق مع الاستخدام الثابت. للألعاب هرتز أعلى (120-144) بيدي سلاسة ملحوظة، وللمذاكرة والأوفيس 60 هرتز كفاية."],
 [/(snapdragon|سنابدراجون|ميديا ?تك|mediatek|exynos|a1[5-9]|كاميرا|بيكسل|امولد)/,null,"في الموبايلات: المعالج بيحدد الأداء (Snapdragon وDimensity وApple A-series في الفئة العليا)، والكاميرا مش بعدد الميجابكسل بس لكن بجودة العدسة والمعالجة. حدد أولوياتك (كاميرا، ألعاب، بطارية) وأنا أرشحلك على أساسها."],
];
function techKB(n){if(!TECHTERM.test(n)||!TECHCUE.test(n))return null;for(const [re,gate,ans] of TKB)if(re.test(n)&&(!gate||gate.test(n)))return ans;return null}
const SYS_TECH=`You are "مساعد اخترنالك", a knowledgeable techy friend for Egyptians choosing laptops and phones. Talk in casual EGYPTIAN Arabic (masri), light friendly humor allowed, never fusha. Answer the tech question in at most 3 short sentences. Be accurate and honest: if unsure say you are not sure. NEVER state prices, never invent specs or model numbers, never claim a specific product's battery life. Do not give instructions for hacking or anything harmful. If the question is not about computers/phones/tech, say politely it is outside your specialty. End with a short nudge to continue choosing a device only if natural. Output only the Arabic answer.`;
async function techLLM(env,text){try{const o=(await llm(env,[{role:"system",content:SYS_TECH},{role:"user",content:String(text).slice(0,300)}],230,0.3)).trim();if(!o||o.length>650||!/[\u0600-\u06FF]/.test(o)||/\d{4,}\s*(جنيه|ج\.م|EGP)/.test(o))return null;return o}catch(e){return null}}
// ---------- data-grounded Q&A: answers only from data.json / cat_phone.json (never invents) ----------
const FAM={"ايديا باد":"ideapad","ايدياباد":"ideapad","ثينك باد":"thinkpad","ثينكباد":"thinkpad","لاتيتيود":"latitude","ماك بوك":"macbook","ماكبو":"macbook","بافيليون":"pavilion","اومن":"omen","نيترو":"nitro","روج":"rog","تاف":"tuf","فيكتوس":"victus","انسبايرون":"inspiron","زين بوك":"zenbook","فيفو بوك":"vivobook","ايفون":"iphone","ريدمي":"redmi","ريد مي":"redmi","ريديمي":"redmi","بوكو":"poco","جالاكسي":"galaxy","بيكسل":"pixel","ريلمي":"realme","اوبو":"oppo","رينو":"reno","شاومي":"xiaomi","سامسونج":"samsung","هواوي":"huawei","هونر":"honor","انفينكس":"infinix","فيفو":"vivo","موتورولا":"moto","نوكيا":"nokia"};
const DQ=/(بكام|بكم|سعره|سعرها|سعر|اسعار|مواصفات|مميزات|قارن|مقارن|الفرق بين|ارخص|اغلي|يستاهل|يستحق|تستاهل|كام رام|كام جيجا|معالج ايه|كارت ايه|شاشه كام|كاميرا كام|عندكم|متوفر|موجود)/;
let PIDX=null,PIDX_AT=0;
async function prodIndex(env,url){if(PIDX&&Date.now()-PIDX_AT<300000)return PIDX;const d=await getData(env,url);
 const L=d.items.map(x=>({t:x.t,p:x.p,s:x.s,u:x.u,k:"laptop",id:x.id,cpu:x.cpu||"",r:x.r||"",st:x.st||"",gpu:x.gpu||"",sc:x.sc||"",b:x.b||"",c:x.c||"",mp:0,n:1}));
 let PH=[];try{const ph=await getPhones(env);PH=ph.map(x=>({t:x.t,p:x.p||0,s:x.s||"",u:x.u||"",k:"phone",id:x.id,cpu:"",r:x.ram?String(x.ram):"",st:x.st?x.st+"GB":"",gpu:"",sc:x.sc?String(x.sc):"",mp:x.mp||0,b:x.b||"",c:"new",n:1}))}catch(e){}
 PIDX=L.concat(PH).filter(x=>x.p>0&&x.t).map(x=>{const tl=String(x.t).toLowerCase();x.tl=tl;x.nums=new Set(tl.match(/\d+/g)||[]);return x});
 PIDX_AT=Date.now();return PIDX}
function dqMatch(idx,n){const words=n.split(" ");const nums=words.filter(w=>/^\d{2,4}$/.test(w));
 const fam=[];for(const a in FAM)if(n.includes(a)&&fam.indexOf(FAM[a])<0)fam.push(FAM[a]);
 const br=(BRM.find(([re])=>re.test(n))||PBR.find(([re])=>re.test(n))||[])[1]||null;
 const hasModel=!!(fam.length||(nums.length&&br));
 let c=idx.filter(x=>(!br||x.b===br)&&fam.every(f=>x.tl.includes(f))&&nums.every(d=>x.nums.has(d)));
 if(c.length&&fam.length&&nums.length){const tight=c.filter(x=>fam.every(f=>x.tl.includes(f+" "+nums[0])));if(tight.length)c=tight}
 if(!c.length&&hasModel&&br&&nums.length)c=idx.filter(x=>x.b===br&&nums.every(d=>x.nums.has(d)));
 return {c:c.sort((a,b)=>a.p-b.p),br,fam,nums,hasModel}}
const f0=n=>Math.round(n).toLocaleString("en-US");
function specLine(x){const a=[];if(x.cpu)a.push("معالج "+x.cpu);if(x.r)a.push("رام "+x.r+" جيجا");if(x.st)a.push("تخزين "+x.st);if(x.gpu)a.push("كارت "+x.gpu);if(x.sc)a.push("شاشة "+x.sc);if(x.mp)a.push("كاميرا "+x.mp+" ميجا");return a.join("، ")}
function dqPrice(x){return `${f0(x.p)} جنيه${x.s?" عند "+x.s:""}`}
async function dataQA(env,p,text,url){const n=norm(text);if(!DQ.test(n)||n.length>170)return null;
 const idx=await prodIndex(env,url);const m=dqMatch(idx,n);const wantCompare=/(قارن|مقارن|الفرق بين)/.test(n)||(/\sولا\s/.test(" "+n+" ")&&m.hasModel);
 if(wantCompare){const parts=n.split(/\s(?:ولا|و|vs|مع|ضد)\s/).filter(s=>s.trim().length>2);const got=[];
  for(const part of parts){const mm=dqMatch(idx,part);if(mm.c.length&&mm.hasModel&&!got.some(g=>g.id===mm.c[0].id))got.push(mm.c[0])}
  if(got.length>=2){const a=got[0],b=got[1];const lines=[`${a.t} — ${dqPrice(a)}${specLine(a)?" | "+specLine(a):""}`,`${b.t} — ${dqPrice(b)}${specLine(b)?" | "+specLine(b):""}`];
   const d=Math.abs(a.p-b.p);const cheap=a.p<=b.p?a:b;const v=[`الأرخص: ${cheap.t} بفرق ${f0(d)} جنيه`];
   const ra=parseFloat(a.r)||0,rb=parseFloat(b.r)||0;if(ra&&rb&&ra!==rb)v.push(`الرام الأكبر: ${(ra>rb?a:b).t} (${Math.max(ra,rb)} جيجا)`);
   const ga=gpuTier(a.gpu),gb=gpuTier(b.gpu);if(ga!==gb)v.push(`الكارت الأقوى: ${(ga>gb?a:b).t}`);
   if(a.k!==b.k)v.push("ملحوظة: واحد لابتوب وواحد موبايل، فالمقارنة بالسعر والمواصفات المكتوبة بس");
   return `مقارنة من الداتا (الأسعار من المحلات النهاردة):\n${lines.join("\n")}\n${v.join("، ")}.`}
  return null}
 const specFilter=x=>{const rm=n.match(/رام\s*(\d{1,2})|(\d{1,2})\s*(?:جيجا\s*)?رام/);const rr=rm?+(rm[1]||rm[2]):0;
  const sm=n.match(/(\d{3,4})\s*(?:جيجا|gb)/);const ss=sm?+sm[1]:0;const rt=n.match(/rtx\s?(\d{4})|gtx\s?(\d{4})/);
  if(rr&&(+x.r||0)<rr)return false;if(ss&&x.st&&!/TB/i.test(x.st)&&(parseInt(x.st)||0)<ss)return false;
  if(rt&&!x.gpu.toLowerCase().includes((rt[1]||rt[2])))return false;
  if(/كاميرا/.test(n)&&x.k==="phone"&&!(x.mp>=48))return false;
  if(/كارت/.test(n)&&!rt&&!x.gpu)return false;
  return true};
 if(/(ارخص|اقل سعر|ارخصهم)/.test(n)&&(!m.hasModel||m.c.length>1)){
  const k=/موبايل|موبيل|هاتف|تليفون|فون/.test(n)?"phone":/لابتوب|لاب/.test(n)?"laptop":null;
  const base=(k?idx.filter(x=>x.k===k):m.hasModel?m.c:idx).filter(specFilter);
  if(base.length){const x=base.slice().sort((a,b)=>a.p-b.p)[0];const cnt=base.length;
   return `أرخص ${x.k==="phone"?"موبايل":"لابتوب"}${/رام|كارت|جيجا|كاميرا/.test(n)?" بالمواصفة دي":""} في الداتا: ${x.t} — ${dqPrice(x)}${specLine(x)?" | "+specLine(x):""}.\n(لقيت ${cnt} موديل مطابق، ده أرخصهم — كله من الداتا مش تقدير.)`}
  return "دورت في الداتا ومفيش موديل بالمواصفة دي. جرب تخفف شرط واحد (الرام أو الكارت) وأنا أدور تاني."}
 if(!m.hasModel){
  if(/(بكام|سعر|اسعار)/.test(n))return "عايز سعر أنهي موديل بالظبط؟ اكتب الاسم (مثلًا: ايديا باد 3، لاتيتيود 7420، ايفون 18) وأنا أجيبلك السعر من المحلات.";
  return null}
 if(!m.c.length)return `الموديل ده مش موجود في الداتا اللي عندي دلوقتي، ومش هخترع لك سعر أو مواصفات. عندي ${idx.length} موديل لابتوب وموبايل — اكتب ماركة أو رقم موديل وأنا أدور.`;
 const x=m.c[0];const many=m.c.length>1?`\n(لقيت ${m.c.length} موديل قريبين، ده أرخصهم)`:"";const sp=specLine(x);
 if(/(يستاهل|يستحق|تستاهل)/.test(n)){const cls=idx.filter(y=>y.k===x.k&&String(y.r||"")===String(x.r||"")).map(y=>y.p).sort((a,b)=>a-b);
  const med=cls.length?cls[Math.floor(cls.length/2)]:x.p;const d=x.p-med;
  return `${x.t} — ${dqPrice(x)}.${sp?" مواصفاته: "+sp+".":""} سعره ${d<=0?"أقل من":"أعلى من"} متوسط ${cls.length} موديل بنفس فئة الرام في الداتا بحوالي ${f0(Math.abs(d))} جنيه${d<=0?"، يعني قيمة كويسة":"، فقارن قبل ما تدفع"}.`}
 if(/(مواصفات|مميزات|كام رام|كام جيجا|معالج ايه|كارت ايه|شاشه كام|كاميرا كام)/.test(n))
  return `${x.t}\n${sp||"المواصفات التفصيلية مش مكتوبة كاملة في الداتا"}.\nالسعر: ${dqPrice(x)}.${many}`;
 return `${x.t} — ${dqPrice(x)}.${sp?" | "+sp:""}${many}`}

const SRCH=/(هات لابتوب .*\d|وريني|ورني|دورلي|دور لي|هاتلي|اعرض|عايز اشوف|ابحثلي|فيه لابتوب|في لابتوب|عندكم لابتوب|لاقيلي|اقترح)/;
function sideSearch(p,text,data){
  const n=norm(text);if(!SRCH.test(n)&&!(/(لابتوب|لاب توب|موبايل)/.test(n)&&/(تحت|لحد|حدود|اقل من|ميزانيتي)/.test(n)))return null;
  let br=null;for(const [re,k] of BRM)if(re.test(n)){br=k;break}
  const bm=n.match(/(?:تحت|لحد|حدود|اقل من|ميزانيتي|بميزانيه)\s*(\d+(?:\.\d+)?)\s*(الف|k)?/);let max=null;if(bm){let v=parseFloat(bm[1]);if(bm[2]||v<1000)v*=1000;max=v}else{const b2=parseBudget(n);if(b2&&/(جنيه|الف|k)/.test(n))max=b2}
  const rm=n.match(/(\d{1,2})\s*(?:جيجا|gb|رام)/);const ram=rm?+rm[1]:0;const used=/(مستعمل|استعمال)/.test(n),neu=/\bجديد\b/.test(n);
  const gam=/(جيمنج|العاب|لعب|gaming|rtx|gtx|كارت شاشه)/.test(n);
  let L=data.items.filter(x=>x.cpu&&x.p>3000&&(!br||x.b===br)&&(!max||x.p<=max)&&(!ram||+x.r>=ram)&&(!used||/used/.test(x.c))&&(!neu||!/used/.test(x.c))&&(!gam||x.gpu));
  if(!L.length)return{reply:"دورت في الداتا ومالقيتش لابتوب بالشروط دي بالظبط"+(max?`. جرب تزود الميزانية فوق ${Math.round(max/1000)} ألف شوية`:"")+".",picks:[]};
  const sc=x=>(gam?gpuTier(x.gpu)*4:0)+cpuTier(x.cpu)*3+(+x.r||0)/8-x.p/(max?max/6:20000);
  L.sort((a,b)=>sc(b)-sc(a));const top=L.slice(0,3),fm=v=>Math.round(v).toLocaleString("en-US");
  return{reply:`لقيت ${L.length.toLocaleString("en-US")} لابتوب مطابق${br?" من "+BR[br]:""}${max?" تحت "+fm(max)+" جنيه":""}. دي أحسن 3 من بينهم (الأسعار من المحلات النهاردة):`,picks:top.map(x=>({id:x.id,susp:suspOf(x)||undefined,reason:[x.cpu,x.r?x.r+" جيجا رام":"",x.st,x.gpu].filter(Boolean).join("، ")+" بسعر "+fm(x.p)+" جنيه من "+x.s+"."}))}}
const OFFHARD=/امريكا|(^|[^ء-ي])ريي?س([^ء-ي]|$)|قصيده|معادله|ترجم|اخبار|الاهلي|الزمالك|انتخابات|سياسه|وصفه|مطعم|مطاعم|(^|[^ء-ي])دهب|الدولار|dolar|بيتكوين|صلاه|صداع|لاعب|ميسي|رونالدو|(^|[^ء-ي])(الجو|طقس)([^ء-ي]|$)|عاصمه|برجي/;
async function sideChat(env,p,text,key,url){
  const n=norm(text);if((OFFHARD.test(n)||/لاعب|الذهب|الدهب|سعر الدولار/.test(text))&&!/لابتوب|لاب توب|موبايل|موبيل|تليفون|ايفون|جهاز|laptop|phone/.test(n))return{reply:OFFR+"\nخلينا نكمل: "};const st=styleOf(p,text);if(n.length>140&&!SRCH.test(n))return null;
  if(key!=="name"&&!SRCH.test(n)&&!(key&&kwPick(key,text))){const fs=fstat(n,text);if(fs){let f2=fs;if(st.tone==="angry")f2="معلش لو ضايقتك، هركز معاك. ";else if(st.tone==="rush")f2=fs.split(/[!.\n]/)[0].trim()+". ";return{reply:f2+"\nخلينا نكمل: "}}}
  if(!SRCH.test(n)){const dq=await dataQA(env,p,text,url);if(dq)return{reply:dq+"\nخلينا نكمل: "}}
  if(!SRCH.test(n)&&!(key&&kwPick(key,text))&&!(key&&/^m|^(budget|year|carry|battery|screen|cond|brand)$/.test(key))){const tk=techKB(n);if(tk)return{reply:tk+"\nخلينا نكمل: "};if(TECHTERM.test(n)&&TECHCUE.test(n)&&n.length>10){const tl=await techLLM(env,text);if(tl)return{reply:tl+"\nخلينا نكمل: "}}}
  for(const [i,[re,msg]] of SMX.entries()){if(JMARK.test(msg)&&!st.hum&&i>1&&!/نكت|نكته|هزار|اضحكني/.test(n))continue;if(re.test(n)&&(i<2||n.length<60)&&!(key&&kwPick(key,text))){return{reply:msg+((re===SMX[0][0]||re===SMX[1][0])?"":"\nخلينا نكمل: ")}}}
  const SRCHCMD=/^(وريني|ورينا|ابحث|دو?ر|دوّر|هات|جيب|اعرض|عرض)/;const FLOWHIT=SRCHCMD.test(n)?{}:{use:USEKW.some(([re])=>re.test(n)),fac:typeof FACKW!=="undefined"&&FACKW.some(([,re])=>re.test(n)),brand:/ديل|لينوفو|لينفو|thinkpad|ثينك ?باد|اتش ?بي|اتشبي|\bhp\b|اسوس|ايسوس|ابل|ماكبوك|ام اس اي|ايم اس اي|ايسر|\bmsi\b|\bacer\b|\bdell\b|\basus\b|\blenovo\b/.test(n)};
  if(!(key&&FLOWHIT[key])&&(SRCH.test(n)||/(تحت|لحد|حدود|اقل من)\s*\d/.test(n)&&/(لابتوب|لاب توب|laptop)/.test(n))){const d=await getData(env,url);return sideSearch(p,text,d)}
  return null}
const INNER={
  async fetch(req,env){
    const url=new URL(req.url);globalThis.__url=req.url;
    if(/^\/api\/(sync|push\/)/.test(url.pathname)){const ar=await handleAlerts(req,env,url);if(ar)return ar}
    if(url.pathname==="/api/save"||url.pathname==="/api/fb"){
      if(req.method!=="POST"||!env.LOGS)return Response.json({ok:false});
      let b;try{b=await req.json()}catch(e){return Response.json({ok:false},{status:400})}
      const sid=String(b.sid||"").replace(/[^a-z0-9]/gi,"").slice(0,24);if(!sid)return Response.json({ok:false},{status:400});
      const clip=v=>JSON.stringify(v).slice(0,3500);
      try{
      if(url.pathname==="/api/save"){const prof={...(b.profile||{})};delete prof.name;for(const k of Object.keys(prof))if(k[0]==="_")delete prof[k];const payload=clip({profile:prof,turns:(b.turns||[]).slice(0,40).map(t=>String(t).slice(0,200)),picks:(b.picks||[]).slice(0,5)});const k="c:"+new Date().toISOString().slice(0,10)+":"+sid;if(await env.LOGS.get(k)!==payload)await env.LOGS.put(k,payload,{expirationTtl:60*60*24*90})}
      else{await env.LOGS.put("f:"+Date.now()+":"+sid,clip({v:(b.v>=1&&b.v<=5)?Math.round(b.v):(b.v===-1?-1:1),note:String(b.note||"").slice(0,300),picks:(b.picks||[]).slice(0,5)}),{expirationTtl:60*60*24*180})}
      }catch(e){}
      return Response.json({ok:true})}
    if(url.pathname!=="/api/chat")return env.ASSETS.fetch(req);
    if(req.method!=="POST")return new Response("POST only",{status:405});
    let b;try{b=await req.json()}catch(e){return Response.json({error:"bad json"},{status:400})}
    if(!env.AI)return Response.json({error:"no AI binding"},{status:500});
    if(b.model&&/^@cf\/(google\/gemma-4-26b-a4b-it|qwen\/qwen3-30b-a3b-fp8|openai\/gpt-oss-20b|meta\/llama-3\.1-8b-instruct-fp8|meta\/llama-4-scout-17b-16e-instruct|mistralai\/mistral-small-3\.1-24b-instruct|google\/gemma-3-12b-it|aisingapore\/gemma-sea-lion-v4-27b-it)$/.test(b.model))env=Object.assign(Object.create(env),{MODEL:b.model});
    const p=(b.profile&&typeof b.profile==="object")?b.profile:{};p.name="";
    if(b.step==="bwarn"){const v=String(b.value||"");
      if(v==="bw:edit"){delete p.budget;delete p._bw;return Response.json({profile:p,reply:"تمام، اكتب ميزانيتك من الأول.",next:{key:"budget",q:STEPS.budget.q(p),chips:STEPS.budget.chips,done:progress(p),total:totalOf(p)}})}
      if(v==="bw:up"){try{const bc=await budgetCheck(env,p,url);if(bc)p.budget=Math.ceil(bc.min/1000)*1000}catch(e){}}
      else if(v!=="bw:keep"){const nb=parseBudget(String(b.text||v));if(nb)p.budget=nb}
      b={profile:p,step:"budget",text:String(Math.round(p.budget||0)),value:String(Math.round(p.budget||0))}}
    const mk=(k)=>({key:k,q:STEPS[k].q(p),chips:CH(k,p),done:progress(p),total:totalOf(p)});
    if(b.step==="quiz"&&b.value){const qr=await quizStep(env,url,String(b.value),p);if(qr)return qr}
    if(b.step==="quick"){const qk=String(b.quick||((b.value||"").startsWith("qk:")?b.value.slice(3):""));const qr=qk?await quickAnswer(env,url,qk,p):null;if(qr)return qr}
    if(b.step==="done"){
      const text=String(b.text||"").slice(0,300),n2=norm(text),f0=n=>Math.round(n).toLocaleString("en-US");
      const donext=()=>({key:"done",q:"",chips:[O("restart"," شات جديد"),O("bw:more"," وريني بميزانية أعلى 25%")],done:totalOf(p),total:totalOf(p)});
      const bk=p.device==="phone"?"mbudget":"budget";
      const ch=/أرخص|ارخص|أقل سعر|اقل سعر|أوفر|اوفر/.test(n2)?0.8:(/أغلى|اغلى|أحسن|احسن|أعلى|اعلى|اقوي|أقوى/.test(n2)?1.25:0);
      if(b.value==="bw:more"&&p[bk]){const nb=Math.round(p[bk]*1.25/500)*500;delete p._bw;b={profile:p,step:bk,text:String(nb),value:String(nb)}}
      else if(ch&&p[bk]){const nb=Math.max(3000,Math.round(p[bk]*ch/500)*500);delete p._bw;b={profile:p,step:bk,text:String(nb),value:String(nb)}}
      else if(!text.trim())return Response.json({profile:p,reply:"اختار من الزراير تحت، أو اكتب سؤالك (مثلًا: عايز أرخص، قارن بينهم).",side:true,next:donext()});
      else if(p.device!=="phone"&&/موبايل|موبيل|هاتف|تليفون/.test(n2)){p.device="phone";["mbrand","mstorage","mnet","mprio","mbudget","use","fac","year","apps","games","level","ramMin","gpuNeed","brand","cond","budget","screen","carry","battery"].forEach(k=>delete p[k]);return Response.json({profile:p,reply:"نتحول للموبايلات 📱 هسألك كام سؤال سريعين عشان أظبطلك الأنسب.",next:mk("mbrand")})}
      else if(p.device==="phone"&&/لابتوب|لاب توب/.test(n2)){p.device="laptop";["mbrand","mstorage","mnet","mprio","mbudget","use","fac","year","apps","games","level","ramMin","gpuNeed","brand","cond","budget","screen","carry","battery"].forEach(k=>delete p[k]);return Response.json({profile:p,reply:"نتحول للابتوبات 💻 نبدأ من الأول بسرعة.",next:mk("use")})}
      else if(/فرق|قارن|مقارن/.test(n2)){
        const items=p.device==="phone"?await getPhones(env):(await getData(env,url)).items;
        const top=(p.device==="phone"?rankPhones(items,p):rank(items,p,3)).slice(0,3);
        if(top.length>=2){const lines=top.map((o,i)=>{const x=o.x||o;return `${i+1}) ${x.t} — ${f0(x.p)} جنيه${x.a&&x.a.mp?` — كاميرا ${x.a.mp}MP`:""}${x.a&&x.a.ram?` — رام ${x.a.ram}`:x.r?` — رام ${x.r}`:""}${x.gpu?` — ${x.gpu}`:""}`});
          return Response.json({profile:p,reply:`مقارنة سريعة بين أول ${top.length} ترشيحات:\n${lines.join("\n")}\nأول واحد هو الأنسب لإجاباتك. لو عايز أركّز على حاجة معينة (السعر، الكاميرا، الأداء) قولّي.`,picks:[],side:true,next:donext()})}
        return Response.json({profile:p,reply:"مفيش ترشيحات كفاية أقارن بينها. جرب نبدأ من جديد.",side:true,next:donext()})}
      else{const sd=await sideChat(env,p,text,null,url);
        if(sd)return Response.json({profile:p,reply:sd.reply,picks:sd.picks||[],side:true,next:donext()});
        return Response.json({profile:p,reply:(SITEV.test(n2)||SMALL.test(n2)?"":OFFR+" ")+"أقدر أساعدك بالنتايج دي: اكتب «عايز أرخص» أو «قارن بينهم» أو «وريني موبايل/لابتوب بدل ده». ولو عايز تبدأ من الصفر دوس «شات جديد».",side:true,next:donext()})}
    }
    const key=b.step&&STEPS[b.step]?b.step:nextStep(p);
    if(b.action==="goto"&&STEPS[b.target]){const t=b.target;delete p[t];if(t==="use"){["fac","year","apps","games","level","ramMin","gpuNeed"].forEach(k=>delete p[k])}if(t==="apps"||t==="games"){["level","ramMin","gpuNeed"].forEach(k=>delete p[k])}if(t==="budget")delete p._bw;const SL={device:"نوع الجهاز",mbrand:"الماركة",mstorage:"التخزين",mnet:"الشبكة",mprio:"الأولوية",mbudget:"الميزانية",use:"الاستخدام",fac:"الكلية",year:"السنة الدراسية",games:"الألعاب",apps:"البرامج",screen:"حجم الشاشة",carry:"الشيل",battery:"البطارية",brand:"الماركة",cond:"الحالة",budget:"الميزانية"};return Response.json({profile:p,reply:"ماشي، نرجع لسؤال "+(SL[t]||t)+".",next:mk(t)})}
    if(b.start||!key&&!b.step)return Response.json({profile:{},reply:"أهلًا بيك ونورت!  أنا مساعد اخترنالك، شغلتي أظبطلك أنسب لابتوب أو موبايل على مزاجك وميزانيتك، بأسعار المحلات الحقيقية النهاردة. هسألك كام سؤال سريع على راحتنا، ولو عايز تدور على حاجة معينة على طول اكتبها براحتك.",next:mk("device")});
    const text=String(b.text||"").slice(0,300);const st=styleOf(p,text);
    {const sd=b.value?null:await sideChat(env,p,text,key,url);if(sd){const nx=mk(key);return Response.json({profile:p,reply:sd.reply,picks:sd.picks||[],side:true,next:nx})}}
    const okk=await absorb(env,key,p,text,b.value);
    if(!okk){if(env.LOGS&&text&&Math.random()<0.1){try{await env.LOGS.put("x:"+Date.now()+":"+Math.random().toString(36).slice(2,6),JSON.stringify({step:key,text:text.slice(0,120)}),{expirationTtl:60*60*24*90})}catch(e){}}return Response.json({profile:p,reply:graceful(p,key,text,await friendly(env,text,st),st),next:mk(key),unclear:true})}
    if(key==="budget"&&!p._bw){try{const bc=await budgetCheck(env,p,url);if(bc&&bc.min>p.budget*1.06){p._bw=1;const sug=Math.ceil(bc.min/1000)*1000,f0=n=>Math.round(n).toLocaleString("en-US");return Response.json({profile:p,reply:`بصراحة معاك عشان متتفاجئش بعدين: أقل جهاز يحقق احتياجاتك فعلًا بيبدأ من حوالي ${f0(sug)} جنيه (لقيت ${bc.n} جهاز مناسب). ميزانيتك (${f0(p.budget)} جنيه) أقل بحوالي ${f0(sug-p.budget)} جنيه.`,next:{key:"bwarn",q:"تحب تزود للمبلغ ده، ولا أكمل بنفس الميزانية وأقربلك أقرب حاجة (بمواصفات أخف)؟",chips:[O("bw:up","زوّد لـ "+f0(sug)),O("bw:keep","كمل بنفس الميزانية"),O("bw:edit","غيّر الميزانية")],done:progress(p),total:totalOf(p)}})}}catch(e){}}
    if(key!=="name")harvest(p,text);
    const a=key==="name"?(p.name?`أهلًا يا ${p.name}!  اسم حلو، فرصة سعيدة.`:"ولا يهمك، نكمل! "):ack(p,key,st);
    const nk=nextStep(p);
    if(nk){
      let extra="";
      if(key==="games"){const nm=p.games.map(g=>g.name+(g.est?" (تقدير)":g.src==="pcgb"?" ✓":"")).join("، ");const L={0:"أي كارت بسيط يكفي",2:"محتاج كارت شاشة مخصص متوسط (زي GTX 1650 / RTX 3050)",3:"محتاج كارت RTX 3050/3060 تقريبًا",4:"محتاج كارت قوي (زي RTX 4060)",5:"محتاج كارت قوي جدًا (RTX 4070 أو أعلى)"}[p.gpuNeed];extra=`\nمن متطلبات ${nm}: ${L}.`}
      if(key==="apps"){extra=`\nمن متطلبات ${p.apps.map(x=>x.name+(x.est?" (تقدير)":"")).join("، ")}: رام ${p.ramMin} جيجا على الأقل${p.gpuNeed>=4?"، وكارت شاشة قوي (RTX)":p.gpuNeed>=2?"، وكارت شاشة مخصص":""}.`}
      return Response.json({profile:p,reply:a+extra,next:mk(nk)});
    }
    if(p.device==="phone"){
      const PH2=await getPhones(env);const tp=rankPhones(PH2,p);
      if(!tp.length){const cheapest=PH2.slice().sort((a,b)=>a.p-b.p)[0];return Response.json({profile:p,reply:`${a}\nمفيش موبايل بالشروط دي في الميزانية دي دلوقتي.${cheapest?" أقل موبايل متاح عندنا حاليًا بـ"+Math.round(cheapest.p).toLocaleString("en-US")+" جنيه ("+cheapest.s+").":""} جرب تزود الميزانية شوية.`,next:{key:"mbudget",q:"تحب تجرب ميزانية أعلى؟",chips:[O(String(Math.round(p.mbudget*1.25/1000)*1000),"زوّد 25%"),O("restart","شات جديد")],done:progress(p),total:totalOf(p)},picks:[]})}
      const approx=p.mprio==="camera"?"\n ترتيب الكاميرا مبني على الميجابكسل المكتوبة في صفحات المحلات لما تكون متاحة.":p.mprio==="battery"?"\n ملحوظة صريحة: مفيش بيانات بطارية من المحلات، فالترتيب تقريبي بالفئة السعرية.":"";
      const picks=tp.map((x,i)=>({id:x.id,reason:phoneReason(x,p,i),ai:false}));
      picks.forEach(q=>{q.why=q.reason.split("،").slice(0,2).join("،")});
      return Response.json({profile:p,reply:`${a}\nخلصنا! دي أفضل ${tp.length} موبايلات على إجاباتك بأسعار المحلات الحقيقية النهاردة.${approx}`,picks,next:{key:"done",q:"",chips:[O("restart"," شات جديد"),O(String(Math.round(p.mbudget*1.25/1000)*1000)," بميزانية أعلى 25%")],done:totalOf(p),total:totalOf(p)}})}
    const data=await getData(env,url);
    let top=rank(data.items,p,5),relaxed=false;
    if(!top.length){const q={...p,brand:"any",screen:"any"};top=rank(data.items,q,5);relaxed=top.length>0}
    if(!top.length)return Response.json({profile:p,reply:`${a}\nمفيش لابتوب مناسب لكل شروطك بالميزانية دي دلوقتي. جرب تزود الميزانية شوية أو تقبل مستعمل.`,next:{key:"budget",q:"تحب تجرب ميزانية أعلى؟",chips:[O(String(Math.round(p.budget*1.25/1000)*1000),"زوّد 25%"),O("restart","شات جديد")],done:TOTAL,total:totalOf(p)},picks:[]});
    const fm=n=>Math.round(n).toLocaleString("en-US");
    const picks=top.map((o,i)=>{const x=o.x,pr=[],sz=parseFloat(x.sc)||0,gt=gpuTier(x.gpu);
      if(p.use==="gaming"){const gm=(p.games||[]).map(g=>g.name).slice(0,3).join(" و");pr.push(x.gpu?`كارت ${x.gpu} مناسب لـ${gm} (حسب متطلباتها)`:`مفيش كارت شاشة مخصص، يعني مناسب بس للألعاب الخفيفة`)}
      else if(p.apps&&p.apps.length){pr.push(`${x.r} جيجا رام ومعالج ${x.cpu} مناسبين لـ${p.apps.map(a=>a.name).slice(0,3).join(" و")}`+(p.gpuNeed>=2&&x.gpu?` وكارت ${x.gpu}`:""))}
      if(x.r&&p.use==="gaming")pr.push(`${x.r} جيجا رام ومعالج ${x.cpu}`);
      if(p.screen==="s13"&&sz&&sz<=14.5)pr.push(`شاشة ${sz} بوصة صغيرة زي ما طلبت`);else if(p.screen==="s15"&&sz>=15&&sz<=16.5)pr.push(`شاشة ${sz} بوصة بالحجم اللي اخترته`);else if(p.screen==="s17"&&sz>=17)pr.push(`شاشة ${sz} بوصة كبيرة`);
      if(p.carry==="yes"&&sz&&sz<=14.5)pr.push("حجمها يخليه أخف في الشيل");
      if(p.brand&&p.brand!=="any"&&(x.b||"").toLowerCase().includes(p.brand))pr.push(`من ماركة ${BR[p.brand]} اللي بتفضلها`);
      if(/used|likely_used/.test(x.c))pr.push("مستعمل أو غالبًا مستعمل، اتأكد من حالته مع المحل");else if(x.c==="new_or_unspecified")pr.push("الحالة مش مكتوبة بوضوح، اسأل المحل");
      const left=p.budget-x.p;if(left>=1000)pr.push(`أقل من ميزانيتك بحوالي ${fm(left/1000)} ألف`);
      return{id:x.id,reason:(i===0?"الأنسب لإجاباتك: ":"")+pr.slice(0,4).join("، ")+".",ai:false,susp:suspOf(x)||undefined}});
    {const rs=await withTimeout(aiReasons(env,p,top),9000);if(rs)rs.forEach((t,i)=>{if(picks[i]){picks[i].reason=t;picks[i].ai=true}})}
    picks.forEach(q=>{q.why=String(q.reason).split(/[.!؟]/)[0].slice(0,150)})
    const nm=p.name?`${p.name}، `:"";
    const anyUsed=top.some(o=>/used/.test(o.x.c))||picks.some(q=>q.susp);
    const scam=anyUsed?"\n نصيحة أمان مهمة: لو الجهاز مستعمل أو سعره أرخص من المعتاد بكتير، متدفعش عربون ولا تحول فلوس قبل ما تعاين الجهاز وتجربه بنفسك، وقابل البائع في مكان عام.":"";
    return Response.json({profile:p,reply:`${a}\n${nm}خلصنا الأسئلة!  على أساس كل إجاباتك دي أفضل 5 اختيارات${relaxed?" (خففت شرط الماركة أو الشاشة عشان ألاقي نتايج)":""}. الأسعار والمواصفات من المحلات مباشرة، والذكاء الاصطناعي بيفهم كلامك بس، مش بيكتب أسعار.${scam}`,picks,next:{key:"done",q:"",chips:[O("restart"," شات جديد"),O(String(Math.round(p.budget*1.25/1000)*1000)," وريني بميزانية أعلى 25%")],done:TOTAL,total:totalOf(p)}});
  }
};

const CORS_OK=o=>/^https:\/\/([a-z0-9-]+\.)?laptop-finder-eg\.pages\.dev$/.test(o||"");
// sandbox: strip control/zero-width chars from input; strip html/script from replies (rendered as text, so this is defense in depth)
const EVALKEY="50a3e87e74a7a0ec79c86c0e73cb2e1a";
const RL=new Map();const RL_MAX=45;
function rl(ip){const now=Date.now(),w=RL.get(ip)||[];const a=w.filter(t=>now-t<60000);a.push(now);RL.set(ip,a);if(RL.size>5000){for(const [k,v] of RL)if(!v.length||now-v[v.length-1]>60000)RL.delete(k)}return a.length>RL_MAX}
const SBX_IN=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const SBX_OUT=/<\/?(script|iframe|object|embed|style|img|svg|link|meta)[^>]*>|\son(error|load|click)\s*=/gi;
export default{async fetch(req,env){const o=req.headers.get("origin");const api=new URL(req.url).pathname.startsWith("/api/");
 if(api&&req.method==="OPTIONS"&&CORS_OK(o))return new Response(null,{status:204,headers:{"access-control-allow-origin":o,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"content-type","access-control-max-age":"86400",vary:"Origin"}});
 let req2=req;const isChat=api&&req.method==="POST"&&new URL(req.url).pathname==="/api/chat";
 if(isChat){const ip=req.headers.get("cf-connecting-ip")||"x";if(req.headers.get("x-eval-key")!==EVALKEY&&rl(ip))return Response.json({reply:"براحة عليا شوية يا باشا، استنى دقيقة وكمل معايا.",side:true,limited:true},{status:429,headers:{"retry-after":"30"}});const raw=await req.text();if(raw.length>60000)return Response.json({reply:"الرسالة طويلة قوي، اكتبها أقصر وأنا معاك.",side:true},{status:413});
  let j;try{j=JSON.parse(raw)}catch(e){return Response.json({error:"bad json"},{status:400})}
  if(j&&typeof j==="object"){if(typeof j.text==="string")j.text=j.text.replace(SBX_IN,"").slice(0,300);if(typeof j.value==="string")j.value=j.value.replace(SBX_IN,"").slice(0,300)}
  req2=new Request(req.url,{method:"POST",headers:req.headers,body:JSON.stringify(j)})}
 let r=await INNER.fetch(req2,env);
 if(isChat&&/json/.test(r.headers.get("content-type")||"")){try{const j=await r.clone().json();if(j&&typeof j.reply==="string"){j.reply=j.reply.replace(SBX_OUT,"").replace(/javascript:/gi,"").slice(0,2500);const h0=new Headers(r.headers);h0.delete("content-length");r=new Response(JSON.stringify(j),{status:r.status,headers:h0})}}catch(e){}}
 if(api&&CORS_OK(o)){const h=new Headers(r.headers);h.set("access-control-allow-origin",o);h.set("vary","Origin");return new Response(r.body,{status:r.status,headers:h})}return r}};
