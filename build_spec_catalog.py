"""Spec-only phone catalog from open data. Sources: Wikidata (CC0), InnoReviews open device data (CC BY 4.0), Wikimedia Commons image licenses via API.
Output: site/specs.json. No prices. Images only when Commons says the license is CC0/PD/CC-BY/CC-BY-SA, with author + license kept for credit."""
import csv,gzip,json,re,urllib.parse,urllib.request,os,time,html
UA="LaptopFinderEG-bot/1.0 (spec catalog; https://laptop-finder-eg.pages.dev)"
def norm(n):return re.sub(r'[^a-z0-9]','',n.lower())
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=30).read()
D={}
def rec(name,brand=''):
    k=norm(name)
    if k not in D:D[k]={'n':name.strip(),'b':brand}
    r=D[k]
    if brand and not r['b']:r['b']=brand
    return r
for x in csv.DictReader(open('data/open/ranking-phones.csv',encoding='utf8')):
    r=rec(x['name'],x['brand']);r['u']=x['url']
    for f,k in(('inno_score','sc'),('score_performance','sp'),('score_display','sd'),('score_camera','sca'),('score_battery','sb')):
        if x[f]:r[k]=float(x[f])
    if x['release_date']:r['rd']=x['release_date']
    if x['launch_price_usd']:r['lp']=float(x['launch_price_usd'])
for x in csv.DictReader(open('data/open/phone-batteries.csv',encoding='utf8')):
    r=rec(x['name'],x['brand']);r['u']=r.get('u') or x['url']
    for f,k in(('battery_mah','bat'),('wired_charging_w','chg'),('weight_g','wt'),('thickness_mm','th')):
        if x[f]:r[k]=float(x[f])
    if x['release_date'] and 'rd' not in r:r['rd']=x['release_date']
wd=list(csv.DictReader(gzip.open('data/phones/wikidata_phones.csv.gz','rt')))
BR=r'^(samsung|apple|xiaomi|redmi|poco|oppo|realme|honor|huawei|vivo|infinix|tecno|nokia|motorola|oneplus|google|sony|lg|htc|asus|zte|lenovo|nothing|itel|meizu|blackberry)\b'
for x in wd:
    nm=x['name']
    if not re.search(BR,nm,re.I) and norm(nm) not in D:continue
    m=re.match(BR,nm,re.I);b=m.group(1).title() if m else ''
    r=rec(nm,b);r['wd']=x['qid']
    if x['release'] and 'rd' not in r:r['rd']=x['release'][:10]
    if x['mass'] and 'wt' not in r:
        try:
            w=float(x['mass']);r['wt']=w if w<1000 else None
            if r['wt'] is None:del r['wt']
        except:pass
    if x['image']:r['img']=urllib.parse.unquote(x['image'].rsplit('/',1)[1])
# Commons license check
files=sorted({r['img'] for r in D.values() if r.get('img')})
LIC={}
cache='data/open/commons_licenses.json'
if os.path.exists(cache):LIC=json.load(open(cache))
todo=[f for f in files if f not in LIC]
for i in range(0,len(todo),40):
    chunk=todo[i:i+40]
    u="https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=400&titles="+urllib.parse.quote("|".join("File:"+f for f in chunk))
    try:j=json.loads(get(u))
    except Exception as e:print('api fail',e);continue
    norm_t={}
    for n in j['query'].get('normalized',[]):norm_t[n['to']]=n['from']
    for p in j['query']['pages'].values():
        t=p['title'][5:];src=norm_t.get(p['title'],p['title'])[5:]
        ii=(p.get('imageinfo') or [None])[0]
        if not ii:LIC[src]=None;continue
        m=ii.get('extmetadata',{})
        LIC[src]={'lic':(m.get('LicenseShortName') or {}).get('value',''),'by':re.sub(r'<[^>]+>','',html.unescape((m.get('Artist') or {}).get('value','')))[:80],'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl')}
    time.sleep(1)
json.dump(LIC,open(cache,'w'))
OK=re.compile(r'^(CC0|Public domain|PDM|CC BY(?:-SA)? \d|CC BY(?:-SA)?-\d|CC BY(?:-SA)?$)',re.I)
out=[];ni=0
for k,r in D.items():
    if r.get('img'):
        l=LIC.get(r['img'])
        if l and OK.match(l['lic']) and l.get('thumb'):r['im']=l['thumb'];r['il']=l['lic'];r['ia']=l['by'] or 'Wikimedia Commons';r['ip']=l['page'];ni+=1
        r.pop('img',None)
    if not r['b']:continue
    if 'rd' not in r and not any(f in r for f in('bat','sc','wt')):continue  # need at least one real spec or date
    out.append(r)
out.sort(key=lambda r:(-(r.get('sc') or 0),r['n']))
json.dump({'items':out,'src':{'wikidata':'CC0','innoreviews':'CC BY 4.0','images':'Wikimedia Commons, per-file license'}},open('site/specs.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print('total',len(out),'with image',sum(1 for r in out if r.get('im')),'battery',sum(1 for r in out if 'bat' in r),'weight',sum(1 for r in out if 'wt' in r),'score',sum(1 for r in out if 'sc' in r),'date',sum(1 for r in out if 'rd' in r))
print(collections.Counter(l['lic'] for l in LIC.values() if l).most_common(8),'files',len(files))
