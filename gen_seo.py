"""Static, crawlable page per product: site/m/<id>.html ("سعر X في مصر") + site/sitemap.xml. Real stored prices only, products with a working photo only."""
import json,os,html,collections,shutil
BASE=os.environ.get('SITE_URL','https://laptop-finder-eg.pages.dev').rstrip('/')
d=json.load(open('site/data.json'));upd=d['updated']
bad=set(json.load(open('site/badimg.json')))
E=html.escape
def money(v):return f"{int(round(v)):,}"
items=[]
g=collections.defaultdict(list)
for x in d['items']:
    if x.get('cpu') and x['p']>=2000:g[x['m']].append(x)
for m,a in g.items():
    a.sort(key=lambda y:y['p']);x=a[0]
    if not x.get('im') or x['im'] in bad:continue
    items.append(('l'+m,x.get('ta') or x['t'],x['im'],[(y['s'],y['u'],y['p']) for y in a],'لابتوب'))
for k,lab in(('phone','موبايل'),('tablet','تابلت')):
    for x in json.load(open(f'site/cat_{k}.json'))['items']:
        if x.get('na') or not x.get('of') or not x.get('im') or x['im'] in bad:continue
        of=sorted([o for o in x['of'] if not o.get('ns')],key=lambda o:o['p'])
        if of:items.append(('c'+x['id'],x.get('ta') or x['t'],x['im'],[(o['s'],o['u'],o['p']) for o in of],lab))
shutil.rmtree('site/m',ignore_errors=True);os.makedirs('site/m')
for id_,t,im,of,lab in items:
    t=' '.join(t.split())[:110];lo=of[0][2]
    rows=''.join(f'<li><b>{E(s.replace("www.",""))}</b> {money(p)} جنيه <a rel="nofollow noopener" href="{E(u)}">افتح عند المحل</a></li>' for s,u,p in of[:12])
    ld={"@context":"https://schema.org","@type":"Product","name":t,"image":im,"offers":{"@type":"AggregateOffer","priceCurrency":"EGP","lowPrice":lo,"highPrice":of[-1][2],"offerCount":len(of)}}
    pg=f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="alternate icon" href="/favicon.ico" sizes="48x48"><meta name="viewport" content="width=device-width,initial-scale=1"><title>سعر {E(t)} في مصر | اخترنالك</title><meta name="description" content="سعر {E(t)} في مصر من {len(of)} محل. أرخص سعر {money(lo)} جنيه. آخر تحديث {upd}."><meta property="og:site_name" content="اخترنالك"><meta property="og:title" content="سعر {E(t)} في مصر | اخترنالك"><link rel="canonical" href="{BASE}/m/{id_}"><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script><style>body{{font-family:system-ui,sans-serif;max-width:640px;margin:0 auto;padding:16px;line-height:1.8;color:#1d2b2b}}img{{max-width:240px;display:block;margin:auto}}li{{margin:6px 0}}a.b{{display:inline-block;background:#2a9d8f;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none}}</style></head><body><h1>سعر {E(t)} في مصر</h1><img src="{E(im)}" alt="{E(t)}" referrerpolicy="no-referrer"><p>أرخص سعر النهارده <b>{money(lo)} جنيه</b> ({lab}). الأسعار من المحلات وبتتحدث يوميا، آخر تحديث {upd}. الموقع بيقارن بس ومش بيبيع.</p><ul>{rows}</ul><p><a class="b" href="/#/p/{E(id_)}">شوف المواصفات والتاريخ والمقارنة</a></p><p style="font-size:13px;color:#667"><a href="/">اخترنالك</a> — مقارنة أسعار من محلات مصر. مش بنبيع.</p></body></html>'''
    open(f'site/m/{id_}.html','w',encoding='utf-8').write(pg)
sm=[f'<url><loc>{BASE}/</loc></url>',f'<url><loc>{BASE}/articles/official-vs-imported</loc></url>']+[f'<url><loc>{BASE}/m/{i[0]}</loc><lastmod>{upd}</lastmod></url>' for i in items]
open('site/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(sm)+'</urlset>')
open('site/robots.txt','w').write(f'User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n')
print(len(items),'pages')
