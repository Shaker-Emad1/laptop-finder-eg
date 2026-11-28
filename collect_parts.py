"""PC parts and prebuilt desktops from stores with open product feeds (Shopify products.json, WooCommerce Store API).
Same rules as pipeline.py: bot user agent, rate limited, no anti-bot bypass."""
import json,glob,re,urllib.request,time,csv,gzip,os,sys,datetime,collections,html
from concurrent.futures import ThreadPoolExecutor
import concurrent.futures as cf
UA="Mozilla/5.0 (compatible; LaptopDatasetResearchBot/0.1)"
DAY=datetime.date.today().isoformat()
S=[]
for f in glob.glob("cache/*.json"):
    r=json.load(open(f))["r"]
    if r.get("plat") in("shopify","woocommerce") and r.get("home")==200: S.append(r)
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=12).read(30000000).decode("utf8","ignore")
    except Exception: return ""
CATS=[("phone",r"\b(iphone\s?\d+|galaxy\s?[sazm]\d+|smart ?phone|mobile phone|موبايل|redmi|poco|realme|infinix|tecno|honor|oppo|vivo|xiaomi\s?\d|pixel \d|nokia|itel)\b.*(\d+\s?gb|5g|4g)|\b(iphone|galaxy (s|a|z)|redmi note)\b"),("laptop",r"laptop|notebook|لاب\s?توب|macbook"),
("gpu",r"geforce|radeon|\brtx\s?\d{3,4}|\bgtx\s?\d{3,4}|graphics card|كارت شاشة|\bvga\b.*(gddr|\d+gb)|rx\s?\d{4}"),
("motherboard",r"motherboard|mainboard|مازر|\b[abhxzq]\d{2,3}[0-9a-z]?m?\b.*(am[45]|lga ?\d{4}|socket)|\b(am[45]|lga ?1[0-9]{3})\b.*(wifi|ddr[45]|atx)"),
("cpu",r"(processor|cpu|معالج)|\b(ryzen\s?[3579]\s?\d{4}\w*|core\s?i[3579][- ]\d{4,5}\w*|core ultra [3579] \d{3}\w*)\b.*(box|tray|am[45]|lga|processor)"),
("ram",r"\bddr[345]\b.*(\d+\s?gb|kit|dimm)|(desktop|so-?dimm|dimm)\s?(ram|memory)|ram kit|ذاكرة عشوائية"),
("ssd_hdd",r"\bnvme\b|\bm\.2\b|\bssd\b|\bhdd\b|hard (disk|drive)|هارد"),
("psu",r"power supply|\bpsu\b|80\s?\+|\bباور\b"),
("case",r"\b(pc |computer |gaming )?case\b|chassis|كيس|tower"),
("cooler",r"cpu cooler|\baio\b|liquid cooler|air cooler|مروحة معالج"),
("monitor",r"\bmonitor\b|شاشة\s?(جيمنج|كمبيوتر)|\b(144|165|240)\s?hz\b.*(ips|va)"),
("prebuilt_pc",r"gaming pc|desktop pc|prebuilt|pre-built|\bpc build|تجميعة|all[- ]in[- ]one|\bmini pc\b")]
SPARE=r"laptop (ssd|ram|memory|battery|charger|screen|keyboard|fan)|battery|بطارية|شاحن لاب|charger|adapter|screen replacement|lcd|palmrest|hinge|laptop fan|power adapter|so-?dimm"
ACC=r"keyboard|mouse|headset|headphone|sleeve|bag\b|backpack|cable|stand\b|webcam|speaker|controller|gamepad|mousepad|mouse pad|\bpad\b|hub\b|dock|usb|flash|ماوس|كيبورد|حقيبة|شنطة|سماعة|cooling pad|printer|router"
def cat(t,pt=""):
    tx=t+" "+pt
    if re.search(SPARE,tx,re.I): return "spare_part"
    if re.search(ACC,tx,re.I) and not re.search(r"graphics card|motherboard|geforce|radeon",tx,re.I): return "accessory"
    for k,v in CATS:
        if re.search(v,tx,re.I): return k
def shop(r):
    b=r["base"];out=[]
    for pg in range(1,20):
        t=get(f"{b}/products.json?limit=250&page={pg}")
        try: ps=json.loads(t)["products"]
        except: break
        if not ps: break
        for p in ps:
            c=cat(p["title"],p.get("product_type",""))
            if not c or c=="laptop": continue
            vs=p["variants"];av=[x for x in vs if x.get("available")]
            def _pv(x):
                try: return float(x["price"])
                except: return 1e12
            v=min(av,key=_pv) if av else min(vs,key=_pv)
            try: pr=float(v["price"])
            except: continue
            if pr<100: continue
            out.append((r["domain"],c,html.unescape(p["title"]),pr,v.get("compare_at_price"),1 if v.get("available") else 0,f"{b}/products/{p['handle']}",p["images"][0]["src"] if p["images"] else ""))
        time.sleep(0.2)
    return out
def woo(r):
    b=r["base"];out=[]
    for pg in range(1,25):
        t=get(f"{b}/wp-json/wc/store/v1/products?per_page=100&page={pg}")
        try: ps=json.loads(t)
        except: break
        if not ps: break
        for p in ps:
            cats=" ".join(c["name"] for c in p.get("categories",[]));n=re.sub("<.*?>","",p["name"])
            c=cat(n,cats)
            if not c or c=="laptop": continue
            pr_=p.get("prices",{})
            try: pr=int(pr_.get("price","0"))/10**int(pr_.get("currency_minor_unit",2))
            except: continue
            if pr<100: continue
            out.append((r["domain"],c,html.unescape(n),pr,None,1 if p.get("is_in_stock") else 0,p["permalink"],p["images"][0]["src"] if p.get("images") else ""))
        time.sleep(0.2)
    return out
ex=ThreadPoolExecutor(20);fs={ex.submit(shop if r["plat"]=="shopify" else woo,r):r["domain"] for r in S}
done,_=cf.wait(fs,timeout=float(os.environ.get("DEADLINE","100")))
rows=[];per=collections.defaultdict(collections.Counter);status={}
for f,d in fs.items():
    if f in done:
        try:
            for x in f.result(): rows.append(x);per[d][x[1]]+=1
            status[d]="ok"
        except Exception as e: status[d]="error"
    else: status[d]="timeout"
seen=set();ded=[]
for x in rows:
    k=(x[0],x[6])
    if k not in seen: seen.add(k);ded.append(x)
os.makedirs("data/parts",exist_ok=True)
with gzip.open(f"data/parts/parts_{DAY}.csv.gz","wt",newline="",encoding="utf-8") as f:
    w=csv.writer(f);w.writerow(["store","category","title","price_egp","compare_at","in_stock","url","image"]);w.writerows(ded)
print(len(ded),"parts rows from",sum(1 for d in per if sum(per[d].values())>0),"of",len(S),"feed stores; status",collections.Counter(status.values()))
tot=collections.Counter()
for d,c in per.items(): tot.update(c)
print(dict(tot))
for d,c in sorted(per.items(),key=lambda x:-sum(x[1].values()))[:15]: print(d,sum(c.values()),dict(c))
sys.stdout.flush();os._exit(0)
