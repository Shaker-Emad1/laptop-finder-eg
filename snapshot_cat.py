"""Daily snapshot of category offer prices (phones, tablets, parts...) so price history can accrue: data/cat_prices/<date>.json.gz = {offer url: price}. In-stock offers only."""
import json,gzip,os,datetime
day=json.load(open('site/data.json'))['updated']
o={}
for k in('phone','tablet','part','spare','acc'):
    for x in json.load(open(f'site/cat_{k}.json'))['items']:
        for f in x.get('of',[]):
            if not f.get('ns'):o[f['u']]=f['p']
os.makedirs('data/cat_prices',exist_ok=True)
json.dump(o,gzip.open(f'data/cat_prices/{day}.json.gz','wt'),separators=(',',':'))
print(day,len(o))
