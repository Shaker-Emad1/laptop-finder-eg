import urllib.request,urllib.robotparser,json,re,csv,time,gzip,io,collections
from concurrent.futures import ThreadPoolExecutor
UA="Mozilla/5.0 (compatible; LaptopDatasetResearchBot/0.1)"
old=[l.strip() for l in open("domains_known.txt") if l.strip()]
disc=[l.strip() for l in open("domains_discovered.txt") if l.strip()]
skip=("amazon.eg","apple.com","blog.","2b.com.eg","jumia","sigma-computer","olx","dubizzle","noon.com","egyptlaptop","compume.com","elnour-tech","top10-eg","elarabygroup","epegypt","pricena","microless","elnekhely","carrefour","b2b.kroobia","business.ahw","clickstore.clickstoreeg","egprices","qarenly","kobonatak","pricelens","incredideals","fintechgate")
doms=sorted({d.split("/")[0] for d in old+disc if not any(s in d for s in skip)})
def get(u,n=1500000,raw=False):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA,"Accept-Encoding":"identity"}),timeout=8)
        b=r.read(n)
        if b[:2]==b"\x1f\x8b": b=gzip.decompress(b)
        return r.status,b.decode("utf8","ignore")
    except urllib.error.HTTPError as e: return e.code,""
    except Exception: return 0,""
LAP=re.compile(r"laptop|notebook|macbook|thinkpad|ideapad|vivobook|zenbook|latitude|probook|elitebook|inspiron|legion|loq|nitro|predator|victus|omen|rog|tuf|swift|aspire|لاب\s?توب|لابتوب|ماك\s?بوك|thinkbook|yoga|zbook|vostro|katana|stealth|modern|pavilion",re.I)
SPEC=re.compile(r"(\b(i[3579]-?\d|ryzen|core ultra|celeron|pentium|snapdragon|apple m[1-4]|m[1-4] (pro|max)?)\b|\d+\s?GB\s?(ram|ddr|ssd|lpddr)|\bSSD\b|\d{2}(\.\d)?\s?(\"|inch|”|-inch|بوصة))",re.I)
BAD=re.compile(r"mouse|keyboard|bag\b|sleeve|charger|adapter|cooler|stand\b|backpack|headset|ماوس|كيبورد|حقيبة|شنطة|شاحن|memory|so-?dimm|monitor|desktop|\bpc\b|case|skin|screen protector|battery|بطارية|stylus|dock|hub",re.I)
def isLap(t,price): return bool(LAP.search(t) and SPEC.search(t) and not BAD.search(t) and (price or 0)>=6000)
def cond(t,extra=""):
    s=(t+" "+extra)
    if re.search(r"مستعمل|used|refurb|renewed|open ?box|كسر ?زيرو|كسر زيرو|kasr|pre-?owned|استيراد مستعمل",s,re.I): return "used_or_kasr_zero"
    if re.search(r"imported|استيراد|\busa\b|us version|\b\d{2}-?[a-z]{2}\d{3,4}(dx|nr|cl|wm)\b|\bdx\b",s,re.I): return "imported"
    return "new_or_unspecified"
def spec(t):
    d={}
    m=re.search(r"(\d+)\s?GB\s?(?:ram|ddr\d?|lpddr\d?x?|unified)?",t,re.I);d["ram_gb"]=m.group(1) if m else ""
    m=re.search(r"(\d+)\s?(TB|GB)\s?(?:SSD|NVMe|PCIe|M\.2|eMMC|HDD)",t,re.I);d["storage"]=(m.group(1)+m.group(2).upper()) if m else ""
    m=re.search(r"(core ultra [3579]\s?\d*\w*|i[3579][- ]?\d{4,5}\w*|ryzen [3579] \w+|apple m[1-4]\w*|celeron \w+|snapdragon \w+)",t,re.I);d["cpu"]=m.group(1) if m else ""
    m=re.search(r"(\d{2}(?:\.\d)?)\s?(?:\"|”|inch|-inch|بوصة)",t,re.I);d["screen_in"]=m.group(1) if m else ""
    return d
def brand(t):
    m=re.search(r"\b(hp|dell|lenovo|asus|acer|msi|apple|macbook|microsoft|surface|huawei|samsung|lg|gigabyte|razer|infinix|honor|xiaomi)\b",t,re.I)
    b=m.group(1).lower() if m else ""
    return "apple" if b=="macbook" else b
def mk(store,plat,title,price,comp,avail,img,url,extra=""):
    d=dict(store=store,platform=plat,title=" ".join(title.split()),price_egp=price,compare_at=comp,in_stock=avail,brand=brand(title),condition=cond(title,extra),image=img,url=url);d.update(spec(title));return d
def probe(d):
    b="https://"+d;s,h=get(b,300000)
    if s==0: b="https://www."+d;s,h=get(b,300000)
    r=dict(domain=d,base=b,home=s)
    if s!=200 or re.search("Just a moment|cf-chl",h): r["plat"]="blocked" if s else "unreachable";return r
    r["plat"]="shopify" if "cdn.shopify.com" in h else "woocommerce" if "wp-content" in h else "other"
    rp=urllib.robotparser.RobotFileParser();rs,rt=get(b+"/robots.txt",100000)
    if rs==200: rp.parse(rt.splitlines())
    r["rp"]=rp if rs==200 else None;r["sm"]=re.findall(r"(?im)^sitemap:\s*(\S+)",rt) if rs==200 else []
    return r
def shop(r):
    b=r["base"];out=[]
    for pg in range(1,15):
        s,t=get(f"{b}/products.json?limit=250&page={pg}",5000000)
        try: ps=json.loads(t)["products"]
        except: break
        if not ps: break
        for p in ps:
            vs=p["variants"];av=[x for x in vs if x.get("available")]
            def _pv(x):
                try: return float(x["price"])
                except: return 1e12
            v=min(av,key=_pv) if av else min(vs,key=_pv)  # cheapest AVAILABLE variant; if none available the item is marked out of stock
            try: pr=float(v["price"])
            except: pr=0
            tags=" ".join(p["tags"]) if isinstance(p.get("tags"),list) else str(p.get("tags",""))
            if isLap(p["title"],pr) or (LAP.search(p["title"]+p.get("product_type","")) and SPEC.search(p["title"]+tags) and not BAD.search(p["title"]) and pr>=6000):
                out.append(mk(r["domain"],"shopify",p["title"],pr,v.get("compare_at_price"),v.get("available"),p["images"][0]["src"] if p["images"] else "",f"{b}/products/{p['handle']}",tags+" "+p.get("product_type","")))
        time.sleep(0.15)
    return out
def woo(r):
    b=r["base"];out=[]
    for pg in range(1,10):
        s,t=get(f"{b}/wp-json/wc/store/v1/products?search=laptop&per_page=100&page={pg}",5000000)
        try: ps=json.loads(t)
        except: return None if pg==1 else out
        if not ps: break
        for p in ps:
            pr_=p.get("prices",{});
            try: pr=int(pr_.get("price","0"))/10**int(pr_.get("currency_minor_unit",2))
            except: pr=0
            n=re.sub("<.*?>","",p["name"]);cats=" ".join(c["name"] for c in p.get("categories",[]))
            if pr>=6000 and (LAP.search(n+cats)) and not BAD.search(n) and (SPEC.search(n) or re.search("laptop|لاب",cats,re.I)):
                out.append(mk(r["domain"],"woocommerce",n,pr,None,p.get("is_in_stock"),p["images"][0]["src"] if p.get("images") else "",p["permalink"],cats))
        time.sleep(0.15)
    return out
def ldprod(h):
    res=[]
    for m in re.finditer(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>',h,re.S|re.I):
        try: j=json.loads(m.group(1))
        except: continue
        st=[j]
        while st:
            x=st.pop()
            if isinstance(x,list): st+=x
            elif isinstance(x,dict):
                if "@graph" in x: st+=x["@graph"]
                t=x.get("@type");t=t if isinstance(t,list) else [t]
                if "Product" in t: res.append(x)
    return res
def sitemap_urls(r,cap=10):
    b=r["base"];qs=list(r["sm"]) or [b+"/sitemap.xml"];seen=set();urls=[]
    while qs and len(seen)<cap:
        u=qs.pop(0)
        if u in seen: continue
        seen.add(u);s,t=get(u,6000000)
        if not t: continue
        locs=re.findall(r"<loc>\s*(?:<!\[CDATA\[)?([^<\]\s]+)",t)
        for l in locs:
            if l.endswith(".xml") or ".xml?" in l or "sitemap" in l.lower() and l.endswith(".gz"):
                if re.search("product|prod|item",l,re.I) or len(seen)<4: qs.append(l)
            else: urls.append(l)
    return urls
def ld(r):
    urls=sitemap_urls(r)
    c=[u for u in urls if re.search(r"laptop|notebook|لاب|macbook|thinkpad|ideapad|vivobook|zenbook|latitude|probook|elitebook|inspiron|legion|loq|nitro|victus|omen|katana|aspire|thinkbook|yoga|pavilion",u,re.I) and not BAD.search(u)]
    rp=r.get("rp");out=[]
    c=[u for u in c if (rp is None or rp.can_fetch(UA,u))][:60]
    for u in c:
        s,h=get(u,800000)
        for p in ldprod(h):
            o=p.get("offers");o=o[0] if isinstance(o,list) and o else o
            if not isinstance(o,dict): continue
            try: pr=float(str(o.get("price") or o.get("lowPrice") or 0).replace(",",""))
            except: pr=0
            n=str(p.get("name",""))
            im=p.get("image");im=im[0] if isinstance(im,list) and im else im;im=im.get("url") if isinstance(im,dict) else im
            av="InStock" in str(o.get("availability",""))
            if isLap(n,pr): out.append(mk(r["domain"],"jsonld_"+r["plat"],n,pr,None,av,im or "",u))
        time.sleep(0.15)
    return out
def run(d):
    r=probe(d)
    if r["plat"] in("blocked","unreachable"): return r,None
    rows=None;meth=""
    if r["plat"]=="shopify": rows=shop(r);meth="shopify_feed"
    if r["plat"]=="woocommerce": rows=woo(r);meth="woo_feed"
    if not rows:
        rows=ld(r);meth=meth+"+jsonld" if meth else "jsonld"
    r["method"]=meth;r["n"]=len(rows or []);r.pop("rp",None);return r,rows
import os,sys,threading
os.makedirs("cache",exist_ok=True)
def cached(d):
    f="cache/"+d+".json"
    if os.path.exists(f):
        j=json.load(open(f));return j["r"],j["rows"]
    if time.time()-T0>DEADLINE: return None
    r,rows=run(d);json.dump({"r":{k:v for k,v in r.items() if k!="rp"},"rows":rows},open(f,"w"),ensure_ascii=False);return r,rows
T0=time.time();DEADLINE=int(os.environ.get('DEADLINE','25'))
ex=ThreadPoolExecutor(40);fs=[ex.submit(cached,d) for d in doms]
import concurrent.futures as cf
cf.wait(fs,timeout=int(os.environ.get('DEADLINE','25'))*2+60)
res=[f.result() if f.done() else None for f in fs]
pend=[d for d,x in zip(doms,res) if x is None];print("PENDING",pend)
res=[x for x in res if x]
allrows=[];summ=[]
for r,rows in res:
    summ.append({k:v for k,v in r.items() if k!="rp"});allrows+=rows or []
seen=set();ded=[]
for x in allrows:
    k=(x["store"],re.sub(r"\W+","",x["title"].lower()))
    if k in seen: continue
    seen.add(k);ded.append(x)
os.makedirs('out',exist_ok=True)
w=csv.DictWriter(open("out/laptops_v2.csv","w",newline="",encoding="utf-8-sig"),fieldnames=list(ded[0]));w.writeheader();w.writerows(ded)
json.dump(summ,open("out/stores_v2.json","w"),indent=1,ensure_ascii=False)
print(len(doms),"domains;",len(allrows),"raw rows;",len(ded),"deduped")
print(collections.Counter(s["plat"] for s in summ))
for s in sorted(summ,key=lambda s:-s.get("n",0)): print(s["domain"],s["plat"],s.get("method",""),s.get("n",""))
print(collections.Counter(x["condition"] for x in ded))

import os,sys;sys.stdout.flush();os._exit(0)
