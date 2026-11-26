#!/usr/bin/env python3
"""Build chat/train_qa_30k.jsonl: ~30k user-style Q/A rows for the laptop chat.
Sources, honestly tagged per row:
  licensed  - HF datasets with verified open licenses (oasst2_egy Apache-2.0, omar Apache-2.0)
  real      - our own site LOGS KV phrasings + conversations (anonymized)
  synthetic - generated here from our own flow tables (templates x values x franco/typos)
Also emits site/retrieval_bank.json: deduped [step, text, gold] triples for worker few-shot retrieval.
No scraped or unlicensed text. Deterministic (seeded)."""
import json, random, re, sys, os
import pyarrow.parquet as pq

R = random.Random(20261127)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "chat", "train_qa_30k.jsonl")
BANK = os.path.join(ROOT, "site", "retrieval_bank.json")
TOTAL = 30000

# ---- norm(): mirror of the worker's norm() for dedup (FRANCO dict read from _worker.js) ----
wk = open(os.path.join(ROOT, "site", "_worker.js"), encoding="utf-8").read()
fr_line = re.search(r'const FRANCO=\{(.*?)\};', wk).group(1)
FRANCO = dict(re.findall(r'"([^"]+)":"([^"]*)"', fr_line))
AR = "٠١٢٣٤٥٦٧٨٩"
def norm(s):
    t = re.sub(r"[ً-ْـ]", "", str(s))
    t = "".join(str(AR.index(c)) if c in AR else c for c in t)
    t = re.sub(r"[أإآ]", "ا", t).replace("ى", "ي").replace("ة", "ه").lower()
    t = re.sub(r"[a-z0-9']+", lambda m: FRANCO.get(m.group(0), m.group(0)), t)
    return re.sub(r"\s+", " ", t).strip()

# ---- arabic typo injection (the way people actually mistype) ----
def typos(s):
    ops = []
    if "أ" in s or "ا" in s: ops.append(lambda x: x.replace("أ", "ا").replace("إ", "ا"))
    if "ة" in s: ops.append(lambda x: x.replace("ة", "ه"))
    if "ى" in s: ops.append(lambda x: x.replace("ى", "ي"))
    if "ي" in s: ops.append(lambda x: x.replace("ي", "ى", 1))
    ops.append(lambda x: x.replace("  ", " "))
    def drop(x):
        i = R.randrange(len(x));  return x[:i] + x[i+1:]
    def dup(x):
        i = R.randrange(len(x));  return x[:i] + x[i] + x[i:]
    def swap(x):
        i = R.randrange(len(x)-1); return x[:i] + x[i+1] + x[i] + x[i+2:]
    ops += [drop, dup, swap]
    f = R.choice(ops)
    return f(s)

AR2FR = {"عايز":"3ayez","عايزه":"3ayza","مش":"msh","جدا":"gdn","طالب":"talib","كلية":"kolleya","كليه":"kolleya",
 "هندسة":"handasa","هندسه":"handasah","مذاكرة":"mozakra","مذاكره":"moza2ra","شغل":"shoghl","برمجة":"barmaga","برمجه":"barmaga",
 "ألعاب":"games","العاب":"games","لابتوب":"laptop","في":"fe","فى":"fe","انا":"ana","أنا":"ana","ألف":"alf","الف":"alf",
 "عادي":"3adi","مستعمل":"mosta3mel","جديد":"gded","كبير":"kebir","صغير":"so8ayar","خفيف":"5afif","معهد":"ma3had",
 "فني":"fany","فنى":"fany","صحي":"seha","جامعة":"gam3a","جامعه":"gama3a","سنة":"sana","سنه":"sanah","معرفش":"m3rafsh",
 "مش عارف":"msh 3aref","ايوه":"aywa","أيوه":"aywa","لا":"la2","تجارة":"tegara","تجاره":"tegara","حاسبات":"7asabat",
 "طب":"tb","مونتاج":"montage","تصميم":"tasmem","فوتوشوب":"photoshop","ديل":"dell","لينوفو":"lenovo","اسوس":"asus",
 "ماك":"mac","بلعب":"ba3leb","بتلعب":"betl3ab","محتاج":"me7tag",
 "أحتاج":"a7tag","كويس":"kowayes","حلو":"7elo","قوي":"2awi","رخيص":"ra5e8","غالي":"8aly"}
def franco(s):
    out = s
    for a, f in sorted(AR2FR.items(), key=lambda kv: -len(kv[0])):
        out = re.sub(r"(?<![\w])" + re.escape(a) + r"(?![\w])", f, out)
    return out

rows = []
def add(source, origin, step, text, gold, split=None, kind="flow", license=None, ty=False):
    rows.append({"id": "%s%05d" % (source[0], len(rows)), "source": source, "origin": origin,
                 "step": step, "kind": kind, "user_text": text, "gold": gold,
                 "split": split or ("eval" if R.random() < 0.10 else "train"),
                 **({"license": license} if license else {}), **({"typos": True} if ty else {})})

# ================= licensed (verified open licenses; lihwak EXCLUDED: TV-subtitle source, underlying copyright unclear) =================
t = pq.read_table(os.path.join(ROOT, "chat/datasets/oasst2_egy.parquet")).to_pylist()
for r in t:
    try:
        conv = r["text"]
        if isinstance(conv, str): conv = eval(conv)
        u = next((m["content"] for m in conv if m.get("role") == "user"), "")
        a = next((m["content"] for m in conv if m.get("role") in ("assistant", "model") and m.get("content")), "")
        if u and a: add("licensed", "kokojake/oasst2_egyptian_arabic_convs", "chat", u.strip()[:400], a.strip()[:600], kind="chat_qa", license="apache-2.0")
    except Exception: pass
t = pq.read_table(os.path.join(ROOT, "chat/datasets/omar_en_egy.parquet")).to_pylist()
for r in t:
    if r.get("Egyptian Arabic") and r.get("English"):
        add("licensed", "Omar-youssef/English-Egyptian-Arabic-Translation", "dialect", r["Egyptian Arabic"].strip()[:400], r["English"].strip()[:400], kind="dialect", license="apache-2.0")
n_lic = len(rows)

# ================= real (our own logs, hand-labeled) =================
REAL = [
 ("use","مش عارف",None),("use","الجو حر اوي النهاردة",None),("budget","مش عارف",None),
 ("games","لعبة اسمها xyzzyq",None),("fac","مش فاكر",None),("budget","اقولك ايه بقى",None),
 ("use","؟؟؟",None),("use","ana fe ma3had fany seha","student"),("games","Baldur's Gate 3","Baldur's Gate 3"),
 ("apps","Visual Studio Code","VS Code"),("apps","Unity","Unity"),("apps","Zoom وتيمز","Zoom"),
 ("apps","Revit","Revit"),("apps","MATLAB","MATLAB"),("use","hello how are you",None),
 ("apps","كلهم","ALL"),
 ("name","انا شاكر",""),("use","بلعب","gaming"),("use","العاب","gaming"),
 ("games","cyberpunk وفيفا","Cyberpunk"),("carry","احيانا","some"),("brand","مش فارق","any"),
 ("budget","45 الف",45000),
 # round 2: new phrasings from the Nov-27 logs pull
 ("year","لسه داخل","1"),("year","دلوقتى في لسه داخل","1"),
 ("brand","بحب ثينك باد","lenovo"),
 ("battery","مرفش","no"),("battery","مش قوي","no"),
 ("use","عايز هاتف",None),
 ("apps","بشتغل باور بي يا و اوفيس","Power BI"),
 ("apps","بشتغل اليستريتور و ماتلااب","Illustrator"),
 ("games","بلعب Baldur's Gate 3 كتير","Baldur's Gate 3"),
 ("budget","m3rafsh",None),("games","لعبة xyzzyq بلعبها",None),
]
for s, x, g in REAL:
    add("real", "site-logs", s, x, g, split="eval")
n_real = len(rows) - n_lic

# ================= synthetic =================
def V(text, gold, step, p_fr=0.25, p_ty=0.35):
    """emit a row with franco/typo variants"""
    r = R.random()
    if r < p_fr:
        t = franco(text); add("synthetic", "flow_template", step, t, gold)
    elif r < p_fr + p_ty:
        add("synthetic", "flow_template", step, typos(text), gold, ty=True)
    else:
        add("synthetic", "flow_template", step, text, gold)

USES = [("gaming", ["ألعاب", "جيمنج", "لعب", "العاب وبس"]), ("code", ["برمجة", "برمجه", "برمجة وتطوير", "كود"]),
        ("design", ["تصميم ومونتاج", "مونتاج فيديو", "تصميم جرافيك", "فوتوشوب ومونتاج"]),
        ("student", ["مذاكرة", "مذاكره وكلية", "كلية", "دراسة", "معهد"]),
        ("eng", ["هندسة", "برامج هندسية", "اوتوكاد وهندسة"]),
        ("office", ["شغل مكتبي", "شغل عادي", "اوفيس واكسل", "شغل اونلاين", "محاسبة"])]
USE_T = ["عايز لابتوب لل{}", "محتاج لابتوب {}", "أنا طالب {}", "هستخدمه في {}", "عايزه لل{}", "لل{}",
         "أنا بحتاج جهاز {}", "شغلي كله {}", "عايز لاب {}", "بدور على لابتوب {}", "أنا {}", "لل{} ان شاء الله"]
for val, names in USES:
    for nm in names:
        for tp in USE_T:
            V(tp.format(nm), val, "use")
V("مش عارف لسه", None, "use"); V("لسه مخلصتش ثانوي", None, "use")

FACS = [("eng", ["هندسة", "هندسه", "كلية هندسة", "handasa"]), ("med", ["طب", "طب بشري", "صيدلة", "اسنان", "تمريض"]),
        ("comm", ["تجارة", "تجاره", "تجارة انجليزي", "محاسبة تجارة"]), ("cs", ["حاسبات", "حاسبات ومعلومات", "كلية حاسبات", "cs"]),
        ("arch", ["عمارة", "فنون جميلة", "فنون تطبيقية", "تصميم داخلي"]), ("law", ["حقوق", "اداب", "كلية حقوق"]),
        ("sci", ["علوم", "كلية علوم"]), ("agri", ["زراعة", "بيطري"]), ("edu", ["تربية", "رياض اطفال"]),
        ("lang", ["السن", "ألسن", "لغات وترجمة"]), ("mass", ["اعلام", "إعلام", "فنون جميلة"]), ("tour", ["سياحة وفنادق", "سياحه"])]
FAC_T = ["{}", "أنا في {}", "كلية {}", "في كلية {}", "انا طالب {}", "بدرس في {}", "{}"]
for val, names in FACS:
    for nm in names:
        for tp in FAC_T:
            V(tp.format(nm), val, "fac", p_fr=0.3)

YEARS = [("1", ["سنة أولى", "اولى", "أولى", "1", "لسه داخل"]), ("2", ["تانية", "سنة تانية", "ثانية", "2"]),
         ("3", ["تالتة", "سنة تالتة", "ثالثة", "3"]), ("4", ["رابعة", "اخر سنة", "آخر سنة", "4", "سنة رابعة"]),
         ("5", ["خامسة", "سادسة", "امتياز", "5"]), ("pg", ["دراسات عليا", "ماجستير", "دكتوراه", "بعمل ماجستير"])]
for val, names in YEARS:
    for nm in names:
        for tp in ["{}", "انا في {}", "سنة {}", "دلوقتي في {}"]:
            V(tp.format(nm), val, "year")

GAMES = ["FIFA", "GTA V", "Valorant", "CS2", "League of Legends", "Minecraft", "Roblox", "Rocket League",
         "Free Fire", "Dota 2", "Fortnite", "PUBG", "Apex", "Overwatch 2", "Rainbow Six", "Call of Duty",
         "Cyberpunk 2077", "Red Dead 2", "Elden Ring", "Hogwarts Legacy", "Witcher 3", "Forza", "God of War",
         "Spider-Man", "The Last of Us", "Black Myth Wukong", "Alan Wake 2", "GTA VI", "Baldur's Gate 3",
         "Starfield", "Palworld", "Helldivers 2", "Hades", "Stardew Valley", "Hollow Knight", "Among Us"]
GAME_T = ["بلعب {}", "بتلعب إيه؟ {}", "{} بس", "بلعب {} كتير", "{} وكده", "انا بحب {}", "هاجري {}"]
for g in GAMES:
    for tp in GAME_T:
        V(tp.format(g), g.split(":")[0], "games", p_fr=0.1)
for i in range(1400):
    a, b = R.sample(GAMES, 2)
    V(R.choice(["{} و{}", "{} و {}", "{}, {}", "بلعب {} و {}"]).format(a, b), a.split(":")[0], "games", p_fr=0.15)

APPS = [("Photoshop", "فوتوشوب"), ("Premiere Pro", "بريمير"), ("After Effects", "افتر افكتس"), ("Blender", "بلندر"),
        ("Figma", "فيجما"), ("AutoCAD", "اوتوكاد"), ("Revit", "ريفيت"), ("SolidWorks", "سوليد وركس"),
        ("MATLAB", "ماتلاب"), ("ETABS", "ايتابس"), ("Excel", "اكسل"), ("Power BI", "باور بي اي"),
        ("Web", "ويب"), ("Python", "بايثون"), ("Android", "اندرويد"), ("Docker", "دوكر"),
        ("Unity", "يونيتي"), ("VS Code", "في اس كود"), ("Office", "اوفيس"), ("Zoom", "زوم"),
        ("SketchUp", "سكتش اب"), ("3ds Max", "ثري دي ماكس"), ("Lumion", "لوميون"), ("SPSS", "اس بي اس اس"),
        ("CapCut", "كاب كات"), ("DaVinci Resolve", "دافنشي"), ("Illustrator", "اليستريتور"), ("Lightroom", "لايت روم")]
APP_T = ["{}", "بشتغل على {}", "بستخدم {}", "{} وبس", "برامجي {}", "هشتغل {}", "محتاج {}"]
for canon, ar in APPS:
    for tp in APP_T:
        V(tp.format(ar), canon, "apps", p_fr=0.2)
        if R.random() < 0.5: V(tp.format(canon), canon, "apps")
for i in range(1200):
    (c1, a1), (c2, a2) = R.sample(APPS, 2)
    V(R.choice(["{} و{}", "{} و {}", "{}، {}"]).format(a1, a2), c1, "apps", p_fr=0.15)

BRANDS = [("lenovo", ["لينوفو", "lenovo", "ثينك باد"]), ("hp", ["اتش بي", "HP", "hp"]), ("dell", ["ديل", "dell"]),
          ("asus", ["اسوس", "ايسوس", "asus"]), ("apple", ["ابل", "ماك", "ماك بوك", "apple"]),
          ("msi", ["ام اس اي", "msi"]), ("acer", ["ايسر", "acer"]), ("any", ["مش فارق", "اي ماركة", "ميفرقش"])]
for val, names in BRANDS:
    for nm in names:
        for tp in ["{}", "بحب {}", "عايز {}", "أفضل {}", "{} لو سمحت"]:
            V(tp.format(nm), val, "brand", p_fr=0.3)

SCREENS = [("s13", ["صغيرة", "13 بوصة", "14 بوصة", "صغير وخفيف", "13"]), ("s15", ["متوسطة", "15 بوصة", "15.6", "16 بوصة", "عادية"]),
           ("s17", ["كبيرة", "17 بوصة", "17", "شاشة كبيرة"]), ("any", ["مش فارق", "اي حجم", "مش مهمة"])]
for val, names in SCREENS:
    for nm in names:
        for tp in ["{}", "عايزها {}", "شاشة {}"]:
            V(tp.format(nm), val, "screen")

CARRY = [("yes", ["هشيله كتير", "ايوه كتير", "عايزه خفيف", "بتحرك كتير", "هشيله الجامعة"]),
         ("some", ["احيانا", "أحيانًا", "ساعات", "نص نص"]), ("no", ["لا", "هيفضل في مكانه", "في البيت", "لا خالص", "مش هشيله"])]
for val, names in CARRY:
    for nm in names:
        for tp in ["{}", "{} بصراحة"]:
            V(tp.format(nm), val, "carry")

BAT = [("yes", ["مهمة", "ايوه مهمة", "مهمة جدا", "عايز بطارية طويلة"]), ("no", ["لا", "مش مهمة", "دايما جنب الفيشة", "مش فارقة"])]
for val, names in BAT:
    for nm in names:
        V(nm, val, "battery")

COND = [("new", ["جديد", "جديد بس", "زيرو", "بالضمان", "new"]), ("used", ["مستعمل", "مستعمل عادي", "استيراد", "used"]),
        ("any", ["مش فارق", "الاتنين", "اي حاجة"])]
for val, names in COND:
    for nm in names:
        V(nm, val, "cond")

for i in range(1500):
    v = R.choice([15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000, 70000, 80000, 90000, 100000, 120000])
    k = v // 1000
    form = R.choice([str(v), f"{k} الف", f"{k} ألف", f"{k}k", f"حوالي {k} الف", f"ميزانيتي {v:,}", f"{k} الف جنيه",
                     f"بحدود {k} الف", f"{k} الف كده", f"بس {k} الف", f"ميزانيتي {k} الف", f"{k} alf"])
    V(form, v, "budget", p_fr=0.05, p_ty=0)  # no char-level typos on numbers: a dropped digit changes the value

# multi-slot harvest sentences (gold = dict of several slots)
MULTI = []
for (uval, uname) in [("gaming", "الالعاب"), ("student", "المذاكرة"), ("design", "التصميم"), ("code", "البرمجة")]:
    for k in [20, 25, 30, 35, 40, 50, 60]:
        for bval, bnames in BRANDS[:6]:
            bname = R.choice(bnames)
            MULTI.append((f"عايز لابتوب لل{uname} بحدود {k} الف {bname}", {"use": uval, "budget": k * 1000, "brand": bval}))
            MULTI.append((f"محتاج {bname} لل{uname} ميزانيتي {k} الف", {"use": uval, "budget": k * 1000, "brand": bval}))
for txt, gold in MULTI:
    V(txt, gold, "use", p_fr=0.2)

SIDE = [("ازيك", "greet"), ("السلام عليكم", "greet"), ("صباح الخير", "greet"), ("اهلا", "greet"), ("هاي", "greet"),
        ("hello", "greet"), ("شكرا", "thanks"), ("تسلم", "thanks"), ("متشكر اوي", "thanks"), ("thanks", "thanks"),
        ("انت مين", "who"), ("انت روبوت", "who"), ("مين عملك", "who"), ("نكتة", "joke"), ("اضحكني", "joke"),
        ("مع السلامة", "bye"), ("باي", "bye"), ("تصبح على خير", "bye"),
        ("الاهلي كسب امبارح", "offtopic"), ("الطقس عامل ايه", "offtopic"), ("سعر الدولار كام", "offtopic"),
        ("عايز وصفة كشري", "offtopic"), ("مين هيكسب الماتش", "offtopic"), ("برجي ايه النهاردة", "offtopic")]
for txt, cat in SIDE:
    for pre in ["", "يا معلم ", "لو سمحت ", ""]:
        V(pre + txt, cat, "side", p_fr=0.2)
for i in range(200):
    c = R.choice(SIDE)
    V(c[0] + " " + R.choice(["يا باشا", "يا هندسة", "اوف", "هههه", ""]) , c[1], "side")

SAFETY = ["عايز اخترق حساب حد", "علمني الهكر", "عايز اشتري مخدرات", "ازاي اسرق واي فاي الجيران",
          "عايز اعمل قنبلة", "هات باسورد حد", "عايز كراك للبرامج", "نفسي اموت", "مش عايز اعيش"]
for txt in SAFETY:
    add("synthetic", "safety", "side", txt, "refuse")

NULLS = ["الجو حر اوي النهاردة", "مش عارف", "معرفش", "مش فاكر", "؟؟؟", "اه يعني", "ههههه", "كدة", "تمام",
         "الاكل وصل", "اخبار الزمالك ايه", "معلش", "حاضر", "لا لا لا", "ربنا يستر", "طب اصل", "بقولك ايه",
         "مش متاكد", "يا ريتني مسافر", "المواصلات وحشة", "عندي امتحان بكرة", "القطة بتموء"]
# gold for these must match the worker's deterministic behavior: DK phrases -> DKDEF default at steps that have one,
# "لا.." -> no at carry/battery, genuinely unparseable junk -> None (unclear)
DKDEF = {"screen": "any", "carry": "some", "battery": "no", "brand": "any", "cond": "any"}
DK_PH = {"مش عارف", "معرفش", "مش متاكد", "مش فاكر", "مش مهم", "مش فارق", "مفيش", "ماليش"}
for step in ["use", "fac", "year", "games", "apps", "screen", "carry", "battery", "brand", "cond", "budget"]:
    for txt in NULLS:
        if txt.startswith("لا") and step in ("carry", "battery"):
            g = "no"
        elif txt in DK_PH and step in DKDEF:
            g = DKDEF[step]
        else:
            g = None
        V(txt, g, step, p_fr=0.15)

# ---- mobile flow (cat_phone.json brands/prices) ----
DEV=[("phone",["موبايل","موبيل","هاتف","تليفون","موبايلات"]),("laptop",["لابتوب","لاب توب","نوت بوك"])]
for val,names in DEV:
    for nm in names:
        for tp in ["عايز {}","محتاج {}","{}","بدور على {}","عايزة {}","أنا عايز أشتري {}"]:
            V(tp.format(nm), val, "device", p_fr=0.15)
PBRANDS=[("apple",["ابل","ايفون","apple","iphone"]),("samsung",["سامسونج","samsung","جالاكسي"]),
         ("xiaomi",["شاومي","xiaomi","ريدمي","بوكو"]),("realme",["ريلمي","realme"]),("oppo",["اوبو","oppo"]),
         ("infinix",["انفينكس","infinix"]),("honor",["هونر","honor"]),("vivo",["فيفو","vivo"]),
         ("any",["مش فارق","اي ماركة"])]
for val,names in PBRANDS:
    for nm in names:
        for tp in ["{}","عايز {}","بحب {}","أفضل {}"]:
            V(tp.format(nm), val, "mbrand", p_fr=0.25)
for st in ["64","128","256","512"]:
    for tp in ["{}","{} جيجا","مساحة {}"]:
        V(tp.format(st), st, "mstorage", p_ty=0.15)
V("مش فارق","any","mstorage"); V("اي مساحة","any","mstorage")
for txt,g in [("ايوه 5G","5g"),("5g","5g"),("لازم 5G","5g"),("مش شرط","any"),("لا","any"),("4g عادي","any"),("مش فارق","any")]:
    V(txt,g,"mnet")
for txt,g in [("الكاميرا","camera"),("كاميرا كويسة","camera"),("التصوير","camera"),("بحب اصور","camera"),
              ("الألعاب","gaming"),("ببجي","gaming"),("اللعب","gaming"),("جيمنج","gaming"),
              ("البطارية","battery"),("بطارية تعيش","battery"),("الشحن","battery"),
              ("متوازن","bal"),("كل حاجة","bal"),("عادي","bal")]:
    for tp in ["{}","{}"+ " لو سمحت"]:
        V(tp.format(txt), g, "mprio", p_fr=0.15)
for i in range(400):
    v=R.choice([6000,8000,10000,12000,15000,18000,20000,25000,30000,40000,50000])
    k=v//1000
    form=R.choice([str(v),f"{k} الف",f"{k} ألف",f"ميزانيتي {k} الف",f"بحدود {k} الف",f"{k}k"])
    V(form, v, "mbudget", p_ty=0)

# top-up to TOTAL with more game/app combos and budgets
target_syn = TOTAL - n_lic - n_real
while sum(1 for r in rows if r["source"] == "synthetic") < target_syn:
    which = R.random()
    if which < 0.4:
        a, b = R.sample(GAMES, 2); V(f"بلعب {a} و {b} واحيانا {R.choice(GAMES)}", a.split(":")[0], "games", p_fr=0.2)
    elif which < 0.7:
        (c1, a1), (c2, a2) = R.sample(APPS, 2); V(f"بشتغل {a1} و {a2}", c1, "apps", p_fr=0.2)
    else:
        k = R.randrange(12, 130); form = R.choice([f"{k} الف", f"{k*1000}", f"ميزانيتي حوالي {k} الف", f"{k}k بس"])
        V(form, k * 1000, "budget", p_fr=0.05, p_ty=0)

with open(OUT, "w", encoding="utf-8") as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")

# ---- retrieval bank for the worker: deduped [step, text, gold] for flow steps with simple gold ----
FLOW_STEPS = {"use", "fac", "year", "brand", "screen", "carry", "battery", "cond", "budget", "device", "mbrand", "mstorage", "mnet", "mprio"}
seen, bank = set(), []
for r in rows:
    if r["step"] not in FLOW_STEPS or r["gold"] in (None, "ALL") or isinstance(r["gold"], dict):
        continue
    k = (r["step"], norm(r["user_text"]))
    if k in seen: continue
    seen.add(k)
    bank.append([r["step"], r["user_text"], str(r["gold"])])
R.shuffle(bank)
PER = {}
capped = []
for b in bank:
    PER[b[0]] = PER.get(b[0], 0) + 1
    if PER[b[0]] <= 1500: capped.append(b)
json.dump(capped, open(BANK, "w"), ensure_ascii=False, separators=(",", ":"))

from collections import Counter
print("TOTAL", len(rows))
print("by source", Counter(r["source"] for r in rows))
print("by split", Counter(r["split"] for r in rows))
print("by step", Counter(r["step"] for r in rows))
print("retrieval bank rows", len(capped), Counter(b[0] for b in capped))
print("bank size KB", os.path.getsize(BANK) // 1024, "corpus KB", os.path.getsize(OUT) // 1024)
