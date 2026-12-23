"""Build site catalog files (phones, tablets, parts, spares, accessories) from the daily parts snapshot.
Prices come only from store pages. Grouping across stores is approximate (title-derived key)."""
import csv,gzip,re,json,glob,hashlib,collections,sys
src=sorted(glob.glob('data/parts/parts_*.csv.gz'))[-1]
rows=list(csv.DictReader(gzip.open(src,'rt',encoding='utf-8')))
_ex=sorted(glob.glob('data/parts/extra_*.csv.gz'))
if _ex:
    _seen={(r['store'],r['url']) for r in rows}
    rows+=[r for r in csv.DictReader(gzip.open(_ex[-1],'rt',encoding='utf-8')) if (r['store'],r['url']) not in _seen]
ACC=re.compile(r'case|cover|protector|glass|charger|cable|adapter|holder|stand|strap|band|skin|lens|film|power ?bank|earbud|headphone|airpods|watch|pencil|keyboard|mount|grip|wallet|sleeve|magsafe|magclick|dock|hub|pouch|bag|ring|tripod|speaker|mouse|stylus|uniq|nillkin|defender|spigen|laut|ringke|otterbox|حافظة|جراب|كفر|شاحن',re.I)
# a video game is not a PC case, a spare part or an accessory
GAME=re.compile(r'\b(?:ps[345]|playstation|xbox|nintendo|joy-?con|switch 2|switch oled|steam deck|game ?pass|vr case files|video ?game|pc game|digital (?:code|key|download)|gift card)\b|(?<!ga)game\b',re.I)
PHX=re.compile(r'\bfor\b|compatible|kick|dbramante|elevation|bundle accessories|replacement|housing|motherboard|refurb',re.I)
PHB=[('apple',r'iphone|apple'),('samsung',r'samsung|galaxy'),('xiaomi',r'xiaomi|redmi|poco|mi \d'),('oppo',r'oppo'),('realme',r'realme'),('honor',r'honor'),('vivo',r'vivo'),('infinix',r'infinix'),('tecno',r'tecno'),('huawei',r'huawei'),('nokia',r'nokia'),('motorola',r'motorola|moto '),('oneplus',r'oneplus'),('google',r'pixel'),('itel',r'itel'),('nothing',r'nothing phone')]
COL=r'\b(black|white|blue|red|green|pink|gold|silver|grey|gray|purple|titanium|natural|desert|midnight|starlight|graphite|sage|lilac|burgundy|yellow|orange|teal|ultramarine|lavender|cream|beige|brown|space|sky|stellar|parrot|mist|cosmic|polar|pebble|charcoal|obsidian|onyx|violet|mint|coral)\b'
PARTOK={'gpu':r'rtx|gtx|radeon|\brx ?\d|geforce|\barc\b|quadro|firepro|\bgt ?\d|graphics card','cpu':r'ryzen|core|intel|athlon|pentium|celeron|xeon|\bi[3579]\b|\bi[3579]-?\d|threadripper','ram':r'ddr|so-?dimm|dimm','ssd_hdd':r'ssd|hdd|nvme|m\.2|sata|hard ?drive|\bhd\b|هارد','psu':r'\d{3,4} ?w\b|watt|psu|power supply|باور','motherboard':r'\b[abhzxq]\d{2,3}\b|motherboard|mainboard|am[45]\b|lga|مذر','monitor':r'monitor|\d+ ?hz|inch|"|شاشة|display','case':r'case|chassis|tower|كيس','cooler':r'cool|fan|aio|heatsink|مروحة','prebuilt_pc':r'.'}
def brand(t,table):
    for b,re_ in table:
        if re.search(re_,t,re.I):return b
    return ''
def stor(t):
    m=re.findall(r'(\d{2,4})\s*(gb|tb)',t,re.I)
    out=[(int(a)*(1024 if u.lower()=='tb' else 1),u) for a,u in m]
    return out
def key(t):
    t=re.sub(r'(?i)^(mobile-.*?\d+\s?(?:gb|tb))\b.*$',r'\1',t)
    s=re.sub(r'\(.*?\)','',t.lower());s=re.sub(COL,'',s)
    s=re.sub(r'mobile[- ]|smartphone|dual sim|phone|\b[45]g\b|5g|4g|[-/,|]',' ',s)
    s=re.sub(r'(?:\d{1,2}\s*gb\s*ram)','',s);s=re.sub(r'\s+',' ',s).strip()
    return ' '.join(s.split()[:7])
def pnum(x):
    try:return float(x)
    except:return 0
def mk(x,k,b=''):
    return {'s':x['store'],'u':x['url'],'t':x['title'].strip()[:140],'p':pnum(x['price_egp']),'o':pnum(x['compare_at']),'im':x['image'],'k':k,'b':b}
def group(items,keyf):
    g=collections.OrderedDict()
    for it in items:g.setdefault(keyf(it),[]).append(it)
    out=[]
    for k,v in g.items():
        v.sort(key=lambda z:(z.get('ns',0),z['p']));f=v[0]
        seen=set();offers=[]
        for z in v:
            kk=z['s']  # one offer per store per product (list is sorted in-stock first, then cheapest)
            if kk in seen:continue
            seen.add(kk);offers.append({'s':z['s'],'u':z['u'],'p':z['p'],'o':z['o'],**({'ns':1} if z.get('ns') else {})})
        out.append({'id':hashlib.md5(k.encode()).hexdigest()[:10],'t':f['t'],'im':next((z['im'] for z in v if z['im']),''),'k':f['k'],'b':f['b'],'a':f.get('a',{}),'of':offers[:8],'n':len(offers),**({'na':1} if all(z.get('ns') for z in v) else {})})
    return out
def attrs(t):
    a={};s=stor(t)
    if s:a['st']=max(v for v,_ in s)
    m=re.search(r'(\d{1,2})\s*gb\s*ram|(\d{1,2})\s*g\s*[-/ ]\s*\d{2,4}\s*gb|(\d{1,2})\s*gb\s*[+/]\s*\d{2,4}\s*gb',t,re.I)
    if m:a['ram']=int(next(g for g in m.groups() if g))
    elif len(s)>=2:
        small=min(v for v,_ in s)
        if small<=24:a['ram']=small
    if re.search(r'\b5g\b',t,re.I):a['net']='5G'
    elif re.search(r'\b4g\b',t,re.I):a['net']='4G'
    m=re.search(r'(\d\.\d{1,2})\s*(?:"|inch|”|in\b)',t,re.I)
    if m:a['sc']=float(m.group(1))
    m=re.search(r'(\d{2,3})\s*mp',t,re.I)
    if m:a['mp']=int(m.group(1))
    return a
phones=[];tabs=[];parts=[];spares=[];accs=[]
PHONEACC=re.compile(r'(case|cover|جراب|كفر)\b.*\b(iphone|samsung|galaxy|oppo|vivo|redmi|xiaomi|realme|infinix|honor|tecno|poco|huawei|nokia|itel|pixel|motorola|ipad|a\d{2}|s\d{2})\b|\b(tpu|silicone|leather|magsafe)\b.*\bcase\b|\bcase\b.*\b(tpu|silicone|leather|magsafe)\b',re.I)
SPACC=re.compile(r'power ?bank|wireless|magsafe|car charger|iphone|galaxy|redmi|xiaomi|oppo|vivo|realme|infinix|earbud|headphone|speaker|\bhdmi|cable|\bgan\b|\bpd\b|type-c|bluetooth|dongle|usb adapter|wireless adapter|network adapter|wi-?fi adapter|displayport|\bdvi\b|\bvg[ae]\b|card reader|usb hub|باور ?بانك|شاحن (موبايل|سيارة|لاسلكي)',re.I)
LAPW=re.compile(r'laptop|notebook|macbook|لاب|thinkpad|ideapad|vivobook|zenbook|latitude|inspiron|probook|elitebook|thinkbook|predator|hinge|palmrest|so-?dimm|\b(dell|hp|lenovo|asus|acer|msi|toshiba|fujitsu|surface)\b|\b19(.5)?v\b|4.5 ?mm|7.4 ?mm',re.I)
PARTCATS={'cpu','gpu','motherboard','ssd_hdd','psu','ram','case','monitor','prebuilt_pc','cooler'}
for x in rows:
    ns=x['in_stock']!='1'
    if ns and x['category']!='phone':continue
    t=x['title'];p=pnum(x['price_egp']);c=x['category']
    if GAME.search(t):continue  # games are not hardware
    if p<=0:continue
    isacc=bool(ACC.search(t))
    # phone cases are not PC cases; chargers/adapters/cables not meant for laptops are accessories, not laptop spare parts
    if c=='case' and PHONEACC.search(t):c='accessory'
    if c=='spare_part' and SPACC.search(t) and not LAPW.search(t):c='accessory'
    if re.search(r'\bipad\b|galaxy tab|\btablet\b|\btab [a-z]?\d|lenovo tab|xiaomi pad|redmi pad|matepad',t,re.I) and not isacc and p>=2500 and not ns:
        it=mk(x,'tablet',brand(t,PHB+[('apple',r'ipad')]));it['a']=attrs(t);tabs.append(it);continue
    if c=='phone' and not isacc and p>=3000 and not PHX.search(t):
        b=brand(t,PHB)
        if not b or not (stor(t) or re.search(r'\b[45]g\b',t,re.I)):continue
        it=mk(x,'phone',b);it['a']=attrs(t);it['ns']=1 if ns else 0;phones.append(it);continue
    if ns:continue
    if c in PARTCATS:
        if PARTOK.get(c) and not re.search(PARTOK[c],t,re.I):continue
        if re.search(r'holder|bracket|support|riser|backplate|water ?block|cable|sleeve|extension|adapter|stand\b|screw|thermal|paste|bag|poster|keychain',t,re.I) and c in('gpu','cpu','ram','ssd_hdd','motherboard','psu'):continue
        parts.append(mk(x,c,''))
    elif c=='spare_part':spares.append(mk(x,'spare'))
    elif c=='accessory' or (c=='phone' and isacc):accs.append(mk(x,'acc'))
def pk(z):
    k=key(z['t']);st=z.get('a',{}).get('st','');return k+'|'+str(st)
def tk(z):return re.sub(r'\s+',' ',re.sub(r'[^a-z0-9 ]',' ',z['t'].lower()))[:80]
ACCK=[('other',r'bluetooth|wi-?fi|network adapter|usb adapter|usb to |dongle|displayport|\bdvi\b|\bvg[ae]\b|card reader|usb hub|hub adapter'),('headphones',r'headphone|earbud|airpods|headset|earphone|buds|سماعة'),('chargers',r'charger|adapter|power ?bank|شاحن'),('cables',r'cable|كابل|hub|dock'),('cases',r'case|cover|protector|glass|screen|film|حافظة|جراب'),('watches',r'watch|band|strap|ساعة'),('mouse_keyboard',r'mouse|keyboard|ماوس|كيبورد'),('speakers',r'speaker|soundbar'),('bags',r'bag|backpack|sleeve|شنطة')]
SPK=[('battery',r'batter|بطاري'),('screen',r'screen|display|lcd|شاشة'),('keyboard',r'keyboard|كيبورد'),('charger',r'charger|adapter|شاحن'),('fan',r'fan|cooling|مروحة'),('memory',r'\bram\b|ssd|hdd|nvme|ذاكرة|هارد'),('other','.')]
def sub(items,table):
    for z in items:
        for name,r_ in table:
            if re.search(r'(?i)'+r_,z['t']):z['k']=name;break
        else:z['k']='other'
sub(accs,ACCK);sub(spares,SPK)
out={'phone':group(phones,pk),'tablet':group(tabs,pk),'part':group(parts,tk),'spare':group(spares,tk),'acc':group(accs,tk)}
try:
    from title_ar import ar_title
except Exception:  # display helper only
    def ar_title(*a, **k): return ''
for _k,_lst in out.items():
    for _g in _lst:
        try: _g['ta']=ar_title(_g.get('t',''),_g.get('b',''),_k,_g.get('k',''))
        except Exception: _g['ta']=''
import os,json as _j
_ps=_j.load(open('data/phones/page_specs.json')) if os.path.exists('data/phones/page_specs.json') else {}
for g in out['phone']:
    for k,v in _ps.get(g['id'],{}).items():
        g['a'].setdefault(k,v)

# spec sanity: drop store-derived chips that contradict the phone (a wrong spec is worse than none)
APPLE_CHIP={'11':'A13','12':'A14','13':'A15','14':'A15','15':'A16','16':'A18'}
APPLE_PRO={'14':'A16','15':'A17','16':'A18'}
def _chipfix(g):
    a=g['a'];c=a.get('chip')
    if not c:return
    t=g['t'].lower();cl=c.lower();br=(g.get('b') or '').lower()
    isap='iphone' in t
    if re.search(r'\ba\d{2}\b|bionic',cl) and not isap:del a['chip'];return
    if isap:
        m=re.search(r'iphone\s*(1[1-6])\b',t)
        if m:
            n=m.group(1);pro=bool(re.search(r'\b(pro|max)\b',t[m.end():m.end()+12]))
            exp=(APPLE_PRO.get(n) if pro and n in APPLE_PRO else APPLE_CHIP.get(n))
            if n in('11','12','13'):exp=APPLE_CHIP[n]
            if exp and exp.lower() not in cl.replace(' ',''):del a['chip'];return
    if 'exynos' in cl and 'samsung' not in br and 'samsung' not in t:del a['chip'];return
    if 'kirin' in cl and not re.search(r'huawei|honor',br+t):del a['chip']
for g in out['phone']:_chipfix(g)
upd=re.search(r'parts_(.*)\.csv',src).group(1)
for k,v in out.items():
    if k=='acc':v=sorted(v,key=lambda g:-g['n'])[:14000]
    elif k=='spare':v=[g for g in v][:6000]
    json.dump({'updated':upd,'items':v},open(f'site/cat_{k}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(k,len(v),'groups; multi-store:',sum(1 for g in v if g['n']>1))
