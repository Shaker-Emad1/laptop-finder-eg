import json,hashlib,re,html,sys
def txt(h):
    h=re.sub(r'<(script|style|nav|header|footer)\b.*?</\1>','',h,flags=re.S|re.I);h=re.sub(r'<br\s*/?>|</(p|li|tr|div|h\d)>',' | ',h,flags=re.I)
    h=re.sub(r'<[^>]+>',' ',h);return re.sub(r'\s+',' ',html.unescape(h))
def own(h):
    out=[]
    for m in re.finditer(r'<script[^>]*ld\+json[^>]*>(.*?)</script>',h,flags=re.S):
        try:j=json.loads(m.group(1))
        except:continue
        for n in (j if isinstance(j,list) else j.get('@graph',[j])):
            if isinstance(n,dict) and n.get('@type') in('Product',['Product']) :out.append(str(n.get('description','')))
    for m in re.finditer(r'<meta[^>]+(?:og:description|name="description")[^>]+content="([^"]*)"',h):out.append(html.unescape(m.group(1)))
    return ' '.join(out)
CHIP=r'(snapdragon[\w\s+\-]{0,18}?(?:gen\s?\d|elite|\d{3,4}\w*)|dimensity\s?\d{3,5}\w*|helio\s?\w\d{2,3}\w*|exynos\s?\d{3,4}|unisoc\s?\w+|tiger\s?\w+|kirin\s?\d+\w*|apple\s?a\d{2}\s?(?:pro|bionic)?|\ba\d{2}\s?(?:pro|bionic)\s?chip|\ba\d{2}\s?chip|bionic\s?\d*|tensor\s?g\d)'
def parse(t):
    r={}
    m=re.search(r'(?i)(?:chipset|processor(?: name)?|cpu)[: ]+([A-Za-z][^|]{3,45})',t)
    c=re.search(CHIP,t,re.I)
    if c:r['chip']=re.sub(r'\s+',' ',c.group(1)).strip()
    elif m and re.search(r'(?i)snap|dimen|helio|exynos|unisoc|kirin|bionic|tensor|mediatek|qualcomm|apple',m.group(1)):r['chip']=m.group(1).strip()
    b=re.findall(r'(\d{4,5})\s?mah',t,re.I)
    if b:r['bat']=int(b[0])
    cams=re.findall(r'(\d{1,3})\s?(?:mp|ميجا)',t,re.I)
    if cams:r['mp']=max(int(x) for x in cams if int(x)<=250) if any(int(x)<=250 for x in cams) else None
    s=re.search(r'(\d(?:\.\d{1,2})?)\s?(?:-|\s)?(?:inch|inches|"|”|بوصة)',t,re.I)
    if s and 3<float(s.group(1))<10:r['sc']=float(s.group(1))
    return {k:v for k,v in r.items() if v}
if __name__=='__main__':
    import os
    d=json.load(open('site/cat_phone.json'))['items'];res=json.load(open('data/phones/page_specs.json')) if os.path.exists('data/phones/page_specs.json') else {}
    for x in d:
        o=x['of'][0];f='cache/phonepages/'+hashlib.md5(o['u'].encode()).hexdigest()+'.html'
        if not os.path.exists(f):continue
        h=open(f,encoding='utf8',errors='ignore').read()
        t=own(h)
        if 'smartshop' in o['s'] or 'isupport' in o['s']:
            i=t.find('')
            body=txt(h);k=body.find('Specifications');t+=' '+(body[k:k+2500] if k>=0 else '')
        elif 'tradeline' in o['s'] or 'switchplus' in o['s']:
            body=txt(h);k=body.find('Description');t+=' '+(body[k:k+2500] if k>=0 else '')
        res[x['id']]=parse(t)
    json.dump(res,open('data/phones/page_specs.json','w'))
    n=len(d)
    for f in('chip','bat','mp','sc'):print(f,sum(1 for v in res.values() if f in v),'/',n)
    import itertools
    for x in d[:0]:pass
    
