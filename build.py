import json,glob,re,html,sqlite3,hashlib,datetime,sys,os
DB="laptops.db";_a=[a for a in sys.argv[1:] if not a.startswith("--")];today=_a[0] if _a else datetime.date.today().isoformat()
rows=[]
for f in glob.glob("cache/*.json"):
    j=json.load(open(f))
    for x in j["rows"] or []: rows.append(x)
BIZ=re.compile(r"latitude|thinkpad|elitebook|probook|precision|zbook|thinkbook|vostro|expertbook|travelmate|dynabook|probook",re.I)
def cpu_gen(cpu):
    c=cpu.lower()
    m=re.search(r"i[3579][- ]?(\d{4,5})",c)
    if m:
        n=m.group(1);return int(n[:2]) if (len(n)==5 or n[:2] in('10','11')) else int(n[0])
    return None
def parse_specs(t):
    d={}
    m=re.search(r"(core\s?ultra\s?[3579]\s?\d{3}\w*|core\s?[3579]\s?\d{3}\w*|i[3579][- ]?\d{4,5}\w*|i[3579][- ]?(?:\d{1,2})(?:th|st|nd|rd)|i[3579]\b|ryzen\s?[3579]\s?\w*|apple\s?m[1-5]\w*|(?<!core )(?<!core\s)(?<!core-)\bm[1-5]\b(?: pro| max)?|celeron\s?\w*|snapdragon\s?\w+|pentium\s?\w*)",t,re.I)
    d["cpu"]=m.group(1).strip() if m else ""
    g=re.search(r"(\d{1,2})\s?(?:th|st|nd|rd)\s?gen|جيل\s?(\d{1,2})|\b(\d{1,2})th\b",t,re.I)
    d["gen_text"]=int([x for x in g.groups() if x][0]) if g else None
    ram=None
    for m in re.finditer(r"(\d{1,3})\s?(?:GB|G|جيجا\w*|جيجا)\b(?!\s?(?:SSD|NVMe|PCIe|M\.2|HDD|هارد|VRAM))|(?:رام|ram|ذاكرة\w*)\s?(\d{1,3})",t,re.I):
        v=int([x for x in m.groups() if x][0])
        if v in(4,6,8,12,16,24,32,48,64,128): ram=v;break
    d["ram_gb"]=ram
    m=re.search(r"(\d+(?:\.\d)?)\s?(TB|T|GB|G|جيجا|تيرا)\s?[.\-]?\s?(?:SSD|NVMe|PCIe|M\.2|HDD|eMMC|هارد)|(?:SSD|NVMe|هارد|M\.2)\s?(\d{3,4}|1|2)\s?(TB|T|GB|G|جيجا)?",t,re.I)
    st=""
    if m:
        a=m.group(1) or m.group(3);u=(m.group(2) or m.group(4) or "").upper()
        if a:
            if u in("T","TB","تيرا") or (a in("1","2") and not u): st=a+"TB"
            else: st=a+"GB"
    if not st:
        m=re.search(r"(\d{3,4})\s?(?:GB|جيجا)",t,re.I)
        if m and int(m.group(1)) in(128,256,512,1024,2048): st=m.group(1)+"GB"
    d["storage"]=st
    return d
def clean(t):
    t=html.unescape(t);t=re.sub(r"\s+"," ",t).strip();return t
def gpu(t):
    m=re.search(r"(RTX\s?\d{3,4}\w*|GTX\s?\d{3,4}\w*|MX\s?\d{3}|Quadro\s?\w+|Radeon\s?RX\s?\d+\w*|Arc\s?\w*\d*)",t,re.I)
    return re.sub(r"\s+","",m.group(1)).upper() if m else ""
def classify(x):
    t=x["title"];tl=t.lower();b=x["condition"]
    if re.search(r"مستعمل|\bused\b|refurb|renewed|open ?box|كسر ?زيرو|pre-?owned",tl): return "used","explicit_title"
    if b=="used_or_kasr_zero": basis="store_tag"
    else: basis=None
    if b=="used_or_kasr_zero": return "used","store_tag_or_collection"
    if re.search(r"\bA1[0-9]{3}\b",t) and re.search(r"macbook|imac",tl): return "likely_used","inferred_old_apple_model_number"
    g0=cpu_gen(x["cpu"]);yr=re.search(r"\((?:mid\s)?\(?(20[01]\d)\)?\)|\b(20[01]\d)\b",t)
    if (g0 and g0<=9) or (yr and int(yr.group(1) or yr.group(2))<=2020): return "likely_used","inferred_old_cpu_or_year"
    if BIZ.search(t):
        g=cpu_gen(x["cpu"])
        if g and g<=11 and float(x["price_egp"])<30000: return "likely_used","inferred_old_business_model"
    if re.search(r"\b\d{2}-?[a-z]{2}\d{4}(dx|nr|cl|wm|tu|ca)\b|\bdx\b|\busa\b|us version|imported|استيراد",tl) or x["condition"]=="imported": return "imported_new","model_code_or_title"
    return "new","default_assumed"
CODE=re.compile(r"\b(\d{2}-?[a-z]{2}\d{3,4}\w{0,3}|[a-z]{1,3}\d{3,4}[a-z]{1,3}(?:-[a-z0-9]+)?|\d{2}[a-z]{3,4}\d?|8[0-9][a-z0-9]{6,8}|[a-z]\d{4}[a-z]{2})\b",re.I)
def mkey(x,cond):
    t=x["title"].lower();b=x["brand"] or "x"
    t2=re.sub(r"\b(i[3579]-?\d{4,5}\w*|\d+\s?gb|\d+\s?tb|ssd|ram|ddr\d|nvme|fhd|wuxga|inch|win\w*|windows\s?\d*)\b","",t)
    m=re.search(r"(latitude|thinkpad|elitebook|probook|precision|zbook|ideapad|vivobook|zenbook|inspiron|pavilion|victus|omen|legion|loq|nitro|aspire|predator|tuf|rog|katana|thinkbook|macbook\s?(?:air|pro)?)\s?([a-z]?\d{3,4}\w?|\w{1,3}\d?)?",t2)
    fam=(m.group(1)+" "+(m.group(2) or "")).strip() if m else ""
    code=""
    for c in CODE.findall(x["title"]):
        cl=c.lower()
        if re.match(r"^(i[3579]|rtx|gtx|ddr|mx)\d",cl) or re.match(r"^\d+(gb|tb)",cl): continue
        code=cl.split("-")[0] if not re.match(r"\d{2}-",cl) else cl;break
    cpu=re.sub(r"\W","",x["cpu"].lower())
    group="used" if cond in("used","likely_used") else "newish"
    key=f"{b}|{fam or code}|{cpu}|{x['ram_gb']}|{x['storage']}|{gpu(x['title'])}|{group}"
    return hashlib.md5(key.encode()).hexdigest()[:12],key
if os.path.exists(DB) and "--fresh" in sys.argv: os.remove(DB)
db=sqlite3.connect(DB)
db.executescript("""create table if not exists listings(id text primary key,store text,url text,title text,brand text,model_id text,model_key text,condition text,cond_basis text,cpu text,cpu_gen int,ram_gb int,storage text,screen_in real,gpu text,image text,first_seen text,price_flag text,age_known int);
create table if not exists prices(listing_id text,date text,price real,compare_at real,in_stock int,primary key(listing_id,date));""")
n=0;seen=set()
for x in rows:
    try: p=float(x["price_egp"])
    except: continue
    if p<6000 or p>500000: continue
    x["title"]=clean(x["title"])
    if re.search(r"motherboard|مازربورد|\bAM[45]\b|\bLGA\b|graphics card|power supply|\bpsu\b|keyboard|mouse",x["title"],re.I): continue
    ps=parse_specs(x["title"])
    x["cpu"]=ps["cpu"] or x["cpu"]
    if ps["ram_gb"]: x["ram_gb"]=str(ps["ram_gb"])
    if ps["storage"]: x["storage"]=ps["storage"]
    if not x["cpu"] and not re.search(r"macbook|apple",x["title"],re.I): continue
    lid=hashlib.md5(x["url"].encode()).hexdigest()[:14]
    if lid in seen: continue
    seen.add(lid)
    cond,basis=classify(x);mid,key=mkey(x,cond)
    ram=int(x["ram_gb"]) if str(x["ram_gb"]).isdigit() else None
    if ram and ram>128: ram=None
    sc=float(x["screen_in"]) if x["screen_in"] else None
    db.execute("insert or ignore into listings values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",(lid,x["store"],x["url"],x["title"],x["brand"],mid,key,cond,basis,x["cpu"],cpu_gen(x["cpu"]) or ps['gen_text'],ram,x["storage"],sc,gpu(x["title"]),x["image"],today,"",1 if (cpu_gen(x["cpu"]) or ps['gen_text'] or re.search(r'apple|ultra|core [3579] \d{3}|ryzen',x['cpu'],re.I)) else 0))
    try: ca=float(x["compare_at"]) if x["compare_at"] else None
    except: ca=None
    db.execute("insert or replace into prices values(?,?,?,?,?)",(lid,today,p,ca,1 if str(x["in_stock"]) in("True","1","true") else 0));n+=1
import statistics,collections
def norm(c): return re.sub(r"\W","",(c or "").lower())
rows2=db.execute("select l.id,l.brand,l.cpu,l.ram_gb,l.storage,l.condition,p.price from listings l join prices p on p.listing_id=l.id and p.date=?",(today,)).fetchall()
grp=collections.defaultdict(list)
for i,b,c,r,st,cond,pr in rows2:
    if re.search(r"\d{3}|apple|ultra|ryzen",c or "",re.I) and r and st: grp[(norm(c),r,st,cond in("used","likely_used"))].append(pr)
flag=collections.Counter()
for i,b,c,r,st,cond,pr in rows2:
    f=""
    g=grp.get((norm(c),r,st,cond in("used","likely_used")),[])
    if re.search(r"apple|\bm[1-5]\b",c or "",re.I) and cond=="new" and pr<30000: f="low_outlier_apple_floor"
    elif len(g)>=3:
        m=statistics.median(g)
        if pr<0.45*m: f="low_outlier"
        elif pr>2.5*m: f="high_outlier"
    if f: db.execute("update listings set price_flag=? where id=?",(f,i));flag[f]+=1
db.commit()
print("price flags:",dict(flag))
print(today,"listings priced:",n)
for q in["select count(*) from listings","select count(distinct model_id) from listings","select count(*) from (select model_id from listings group by model_id having count(distinct store)>1)","select condition,count(*) from listings group by 1","select cond_basis,count(*) from listings group by 1","select count(*) from listings where cpu='' or ram_gb is null"]:
    print(q,db.execute(q).fetchall())
