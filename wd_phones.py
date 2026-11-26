"""Smartphone models from Wikidata (CC0). Paged, small queries."""
import urllib.request,urllib.parse,json,csv,gzip,time,collections
def run(q,t=30):
    u="https://query.wikidata.org/sparql?format=json&query="+urllib.parse.quote(q)
    for a in range(2):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"LaptopDatasetResearchBot/0.1"}),timeout=t))["results"]["bindings"]
        except Exception as e: time.sleep(3)
    return []
base="?i wdt:P31 wd:Q19723451. ?i rdfs:label ?l FILTER(lang(?l)='en')"
items={}
for off in range(0,3000,1000):
    for b in run(f"SELECT ?i ?l WHERE{{{base}}} ORDER BY ?i LIMIT 1000 OFFSET {off}"):
        items[b['i']['value'].split('/')[-1]]={"name":b['l']['value']}
print("items",len(items))
props={"manufacturer":"P176","release":"P577","chipset":"P880","ram":"P2928","storage":"P2928","battery":"P2886","screen_size":"P2060","os":"P306","price":"P2284","display_width":"P2049","weight":"P2067"}
# discover usable properties by sampling counts per property with simple single-property queries
res={}
for name,p in [("manufacturer","P176"),("release","P577"),("cpu","P880"),("os","P306"),("series","P179"),("part_of","P361"),("image","P18"),("website","P856"),("height","P2048"),("width","P2049"),("mass","P2067"),("battery_cap","P2885"),("memory_cap","P2928"),("display_res","P5009")]:
    rows=run(f"SELECT ?i ?v WHERE{{{base} ?i wdt:{p} ?v}} LIMIT 5000")
    n=len({b['i']['value'] for b in rows}); res[name]=(p,n)
    for b in rows:
        k=b['i']['value'].split('/')[-1]
        if k in items: items[k].setdefault(name,b['v']['value'])
print({k:v[1] for k,v in res.items()})
rel=sorted(v["release"][:10] for v in items.values() if v.get("release"))
print("release range",rel[:1],rel[-3:],"count",len(rel))
json.dump(items,open("/tmp/wd_phones.json","w"))
