"""Phones/tablets from stores without an open feed: public sitemap + schema.org JSON-LD on product pages.
Rules: identified bot UA, robots.txt checked per URL, 1 request/second per store, capped pages per store per run, no anti-bot bypass.
Stores = the 'reachable but 0 products' list in docs/BLOCKED_STORES.md (aggregators excluded). Output: data/parts/extra_<date>.csv.gz (same columns as parts_*.csv)."""
import re,json,csv,gzip,os,sys,time,datetime,html,urllib.request,urllib.robotparser,concurrent.futures as cf
UA='laptop-finder-eg/1.0 (price comparison; respects robots.txt)'
DAY=datetime.date.today().isoformat()
CAP=int(os.environ.get('CAP','100'));BUDGET=float(os.environ.get('BUDGET','100'))
SKIP={'kolasaar.com','nileshopper.com','eg.labeb.com','eg.opensooq.com','shop.halan.com'}
t=open('docs/BLOCKED_STORES.md').read().split('## Reachable but 0 products extracted')[1]
STORES=[s for s in re.findall(r'^- (\S+)$',t,re.M) if s not in SKIP]
PH=re.compile(r'iphone|galaxy|samsung|xiaomi|redmi|poco|realme|oppo|vivo|honor|infinix|tecno|itel|nokia|motorola|pixel|huawei|smartphone|mobile|موبايل|tablet|ipad',re.I)
NOT=re.compile(r'book|laptop|notebook|keyboard|lens|workstation|case|cover|glass|screen-?protector|charger|cable|adapter|battery|strap|watch|buds|airpods|headphone|speaker|stand|holder|جراب|حماية|شاحن',re.I)
T0=time.time()
def get(u,n=900000):
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=12)
        return r.read(n).decode('utf-8','ignore')
    except Exception:return ''
def ldprod(h):
    out=[]
    for m in re.finditer(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>',h,re.S|re.I):
        try:j=json.loads(m.group(1).strip())
        except Exception:continue
        st=[j]
        while st:
            x=st.pop()
            if isinstance(x,list):st+=x
            elif isinstance(x,dict):
                if x.get('@graph'):st+=x['@graph']
                ty=x.get('@type');ty=ty if isinstance(ty,list) else [ty]
                if 'Product' in ty:out.append(x)
    return out
def store(h):
    base='https://'+h;rp=urllib.robotparser.RobotFileParser()
    rb=get(base+'/robots.txt',60000)
    if not rb or '<html' in rb[:200].lower():return h,[],'no robots'
    rp.parse(rb.splitlines())
    if not rp.can_fetch(UA,base+'/'):return h,[],'disallowed'
    sm=re.findall(r'(?i)sitemap:\s*(\S+)',rb) or [base+'/sitemap.xml'];urls=[];q=list(sm[:3])
    while q and len(urls)<20000 and time.time()-T0<BUDGET:
        x=get(q.pop(0),3000000)
        for l in re.findall(r'<loc>\s*(?:<!\[CDATA\[)?([^<\]\s]+)',x):
            if '.xml' in l.split('?')[0]:
                if re.search(r'product',l,re.I) and len(q)<6:q.append(l)
            else:urls.append(l)
    c=[u for u in urls if PH.search(u) and not NOT.search(u) and rp.can_fetch(UA,u)][:CAP]
    out=[]
    for u in c:
        if time.time()-T0>BUDGET:break
        p_=ldprod(get(u))
        for p in p_[:1]:
            o=p.get('offers');o=o[0] if isinstance(o,list) and o else o
            if not isinstance(o,dict):continue
            try:pr=float(str(o.get('price') or o.get('lowPrice') or 0).replace(',',''))
            except Exception:pr=0
            n=html.unescape(str(p.get('name','')));im=p.get('image');im=im[0] if isinstance(im,list) and im else im;im=im.get('url') if isinstance(im,dict) else im
            if pr<2500 or not n or not im or NOT.search(n) or not PH.search(n):continue
            av=1 if 'InStock' in str(o.get('availability','')) else 0
            out.append((h,'phone',' '.join(n.split()),pr,'',av,u,im))
        time.sleep(1.0)
    return h,out,'ok'
with cf.ThreadPoolExecutor(24) as ex:res=list(ex.map(store,STORES))
rows=[];seen=set()
for h,o,s in res:
    for r in o:
        if (r[0],r[6]) not in seen:seen.add((r[0],r[6]));rows.append(r)
    print(h,s,len(o))
os.makedirs('data/parts',exist_ok=True)
with gzip.open(f'data/parts/extra_{DAY}.csv.gz','wt',newline='',encoding='utf-8') as f:
    w=csv.writer(f);w.writerow(['store','category','title','price_egp','compare_at','in_stock','url','image']);w.writerows(rows)
print(len(rows),'phone rows from',sum(1 for _,o,_ in res if o),'stores')
