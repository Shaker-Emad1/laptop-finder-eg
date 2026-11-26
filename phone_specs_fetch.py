import json,urllib.request,urllib.robotparser,urllib.parse,time,hashlib,os,sys
UA="LaptopFinderEG-bot/1.0 (price comparison; respects robots.txt)"
d=json.load(open('site/cat_phone.json'))['items']
rp={}
def ok(u):
    h=urllib.parse.urlparse(u);b=h.scheme+"://"+h.netloc
    if b not in rp:
        r=urllib.robotparser.RobotFileParser();
        try:
            req=urllib.request.Request(b+"/robots.txt",headers={"User-Agent":UA});r.parse(urllib.request.urlopen(req,timeout=15).read().decode('utf8','ignore').splitlines())
        except Exception as e: r=None
        rp[b]=r
    r=rp[b]
    return True if r is None else r.can_fetch(UA,u)
n=0;skip=0;fail=0;CAP=int(os.environ.get('CAP','150'))
import os as _o
DONE=json.load(open('data/phones/page_specs.json')) if _o.path.exists('data/phones/page_specs.json') else {}
os.makedirs('cache/phonepages',exist_ok=True)
for x in d:
    if x['id'] in DONE:continue
    for o in x['of'][:1]:
        u=o['u'];f='cache/phonepages/'+hashlib.md5(u.encode()).hexdigest()+'.html'
        if os.path.exists(f):continue
        if n>=CAP:continue
        if not ok(u): skip+=1;print('robots-blocked',u);continue
        try:
            html=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=20).read()
            open(f,'wb').write(html);n+=1
        except Exception as e: fail+=1;print('fail',u,e)
        time.sleep(1.5)
print('fetched',n,'robots-skipped',skip,'failed',fail)
