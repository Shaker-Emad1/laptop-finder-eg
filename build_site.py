
import re as _re
def infer_screen(t,brand):
    """Screen size from model-naming conventions when the title has no size. Returns (size, inferred_flag)."""
    t=t or ""
    m=_re.search(r"\b(1[0-9]|2[0-9])(?:\.\d)?\s?(?:-?inch|\"|in\b|بوصة)",t,_re.I)
    if m and 10<=int(m.group(1))<=18: return float(m.group(1)),1
    rules=[(r"(?:Dell\s+)?(?:Pro|Pro Plus|Pro Max|Plus)\s+(1[3-8])\b",lambda g:float(g[0])),
     (r"\b(?:ThinkPad\s+)?[TXLEPZ]\s?-?(1[1-6])\b",lambda g:float(g[0])),
     (r"\bLatitude\s+\d?(\d)\d{2}\b",None),
     (r"\b(?:EliteBook|ProBook|ZBook)\s+(?:x360\s+)?(\d)(\d)\d\b",None),
     (r"\bMacBook\s+(?:Air|Pro)\b.*?\b(1[3-6])\b",lambda g:float(g[0])),
     (r"\bVostro\s+(\d)(\d)\d{2}\b",None),(r"\bInspiron\s+(\d{2})\b",lambda g:float(g[0]))]
    for pat,f in rules:
        mm=_re.search(pat,t,_re.I)
        if not mm: continue
        if f:
            v=f(mm.groups())
            if 11<=v<=18: return v,1
        else:
            if "Latitude" in pat:
                v={"3":13.3,"4":14.0,"5":15.6,"6":15.6,"7":14.0,"9":14.0}.get(mm.group(1))
                if mm.group(1) in "3": v=15.6
            elif "Vostro" in pat: v={"3":15.6,"5":15.6,"1":14.0}.get(mm.group(2))
            else: v={"3":13.3,"4":14.0,"5":15.6,"6":15.6,"7":15.6,"8":14.0}.get(mm.group(2))
            if v: return v,1
    return None,0
"""Builds the static site data: joins listings with the newest prices, adds price history from data/prices/*.csv.gz."""
import csv,gzip,glob,json,os,collections
try:
    from title_ar import ar_title
except Exception:  # display helper only: never break the daily build
    def ar_title(*a, **k): return ""
L={x["id"]:x for x in csv.DictReader(gzip.open("data/listings.csv.gz","rt",encoding="utf-8"))}
days=sorted(glob.glob("data/prices/*.csv.gz"));hist=collections.defaultdict(dict);last={}
for f in days:
    d=os.path.basename(f)[:-7]
    for r in csv.DictReader(gzip.open(f,"rt",encoding="utf-8")):
        hist[r["listing_id"]][d]=float(r["price"]);
        if d==os.path.basename(days[-1])[:-7]: last[r["listing_id"]]=r
out=[]
for i,r in last.items():
    x=L.get(i)
    if not x or x["price_flag"]: continue
    if str(r.get("in_stock","1"))=="0": continue  # sold out at the store: never shown as available
    out.append({"id":i,"s":x["store"],"u":x["url"],"t":x["title"],"ta":ar_title(x["title"],x["brand"],"laptop"),"b":x["brand"],"m":x["model_id"],"c":x["condition"],"cpu":x["cpu"],"g":x["cpu_gen"],"r":x["ram_gb"],"st":x["storage"],"gpu":x["gpu"],"sc":(x["screen_in"] if x["screen_in"] else (lambda r:r[0])(infer_screen(x["title"],x["brand"])) or ""),"sci":0 if x["screen_in"] else (1 if infer_screen(x["title"],x["brand"])[0] else 0),"p":float(r["price"]),"o":r["compare_at"],"im":x["image"],"h":hist[i]})
# drop duplicate (store,title) rows, keep the cheapest
_best={}
for x in out:
    k=(x["s"]," ".join(x["t"].lower().split()))
    if k not in _best or x["p"]<_best[k]["p"]: _best[k]=x
_keep={id(v) for v in _best.values()};out=[x for x in out if id(x) in _keep]
os.makedirs("site",exist_ok=True)
json.dump({"updated":os.path.basename(days[-1])[:-7],"items":out},open("site/data.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(out),"items for site, days",len(days))
