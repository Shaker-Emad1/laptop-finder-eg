"""Checks that every product image URL really loads (HTTP 200, image content-type). Results cached in data/images_ok.json (OK results reused 7 days, failures rechecked each run).
Writes site/badimg.json: list of URLs that failed, plus empty ones are handled client side. Products with no working image are hidden at display time (data kept)."""
import json,glob,time,sys,urllib.request,concurrent.futures as cf,os
UA="Mozilla/5.0 (compatible; LaptopFinderEG-bot/1.0)"
now=int(time.time());C={}
if os.path.exists('data/images_ok.json'):C=json.load(open('data/images_ok.json'))
U=set()
d=json.load(open('site/data.json'))
for x in d['items']:
    if x.get('im'):U.add(x['im'])
for f in glob.glob('site/cat_*.json'):
    for x in json.load(open(f))['items']:
        if x.get('im'):U.add(x['im'])
todo=[u for u in U if not(u in C and C[u][0] and now-C[u][1]<7*86400)]
def chk(u):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=12)
        ct=r.headers.get('content-type','');n=len(r.read(2000))
        return u,[1 if r.status==200 and ct.startswith('image') and n>200 else 0,now]
    except Exception as e:
        return u,[0,now]
cap=int(os.environ.get('IMGCAP','20000'))
t0=time.time();BUDGET=int(os.environ.get('BUDGET','90'))
with cf.ThreadPoolExecutor(32) as ex:
    for i in range(0,min(len(todo),cap),400):
        if time.time()-t0>BUDGET:break
        for u,v in ex.map(chk,todo[i:i+400]):C[u]=v
        json.dump(C,open('data/images_ok.json','w'),separators=(',',':'))
C={u:v for u,v in C.items() if u in U}
json.dump(C,open('data/images_ok.json','w'),separators=(',',':'))
bad=sorted(u for u in U if u in C and not C[u][0])
json.dump(bad,open('site/badimg.json','w'),separators=(',',':'))
print('urls',len(U),'pending',len([u for u in U if u not in C]),'bad',len(bad))
