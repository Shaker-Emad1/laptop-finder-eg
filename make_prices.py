"""site/prices.json: {id:[min price,title]} for laptops/phones/tablets, same ids as the site (l<model>, c<id>). Used by the push alert job."""
import json
d=json.load(open('site/data.json'));g={}
for x in d['items']:
    if not x.get('cpu') or x['p']<2000:continue
    if x['m'] not in g or x['p']<g[x['m']]['p']:g[x['m']]=x
out={'l'+m:[x['p'],x['t'][:60]] for m,x in g.items()}
for k in('phone','tablet'):
    for x in json.load(open(f'site/cat_{k}.json'))['items']:
        if x.get('of') and not x.get('na'):out['c'+x['id']]=[min(o['p'] for o in x['of']),x['t'][:60]]
json.dump(out,open('site/prices.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out))
