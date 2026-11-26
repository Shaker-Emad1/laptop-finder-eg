"""Builds the static site data: joins listings with the newest prices, adds price history from data/prices/*.csv.gz."""
import csv,gzip,glob,json,os,collections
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
    out.append({"id":i,"s":x["store"],"u":x["url"],"t":x["title"],"b":x["brand"],"m":x["model_id"],"c":x["condition"],"cpu":x["cpu"],"g":x["cpu_gen"],"r":x["ram_gb"],"st":x["storage"],"gpu":x["gpu"],"sc":x["screen_in"],"p":float(r["price"]),"o":r["compare_at"],"im":x["image"],"h":hist[i]})
os.makedirs("site",exist_ok=True)
json.dump({"updated":os.path.basename(days[-1])[:-7],"items":out},open("site/data.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(out),"items for site, days",len(days))
