"""site/history.json: {product id: {date: lowest price across its offers that day}} from the daily snapshots in data/prices (real recorded prices only)."""
import csv,gzip,glob,json,os,collections
L={x['id']:x['url'] for x in csv.DictReader(gzip.open('data/listings.csv.gz','rt',encoding='utf-8'))}
U2D=collections.defaultdict(dict)
for f in sorted(glob.glob('data/prices/*.csv.gz')):
    d=os.path.basename(f)[:-7]
    for r in csv.DictReader(gzip.open(f,'rt',encoding='utf-8')):
        if r.get('in_stock','1')=='0':continue
        u=L.get(r['listing_id'])
        if u:U2D[u][d]=float(r['price'])
for f in sorted(glob.glob('data/cat_prices/*.json.gz')):
    d=os.path.basename(f)[:-8]
    for u,p in json.load(gzip.open(f,'rt')).items():U2D[u][d]=float(p)
def grp(urls):
    h={}
    for u in urls:
        for d,p in U2D.get(u,{}).items():
            if d not in h or p<h[d]:h[d]=p
    return h
out={}
dd=json.load(open('site/data.json'))['items'];g=collections.defaultdict(list)
for x in dd:
    if x.get('cpu') and x['p']>=2000:g[x['m']].append(x['u'])
for m,us in g.items():
    h=grp(us)
    if len(h)>=2:out['l'+m]=h
for k in('phone','tablet','part','spare','acc'):
    for x in json.load(open(f'site/cat_{k}.json'))['items']:
        if x.get('na') or not x.get('of'):continue
        h=grp([o['u'] for o in x['of']])
        if len(h)>=2:out['c'+x['id']]=h
json.dump(out,open('site/history.json','w'),separators=(',',':'))
print(len(out),'products with >=2 days')
