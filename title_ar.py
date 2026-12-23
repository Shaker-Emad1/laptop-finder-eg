"""Display name in Arabic for a scraped product title.

The raw scraped string stays untouched in every data file (`t`); this module only
builds the `ta` field the site shows. Rules:
- an Arabic title is kept as it is (trimmed), because it is already readable;
- a Latin title becomes "<Arabic noun> <Brand> <Model>", keeping the model number
  that identifies the machine and never translating a brand or model name;
- when nothing can be recognised, return "" and the site falls back to the raw title.
"""
import re
import unicodedata

# brand keyword -> how it is written on the site
BRANDS = {
    'hp': 'HP', 'hewlett': 'HP', 'dell': 'Dell', 'lenovo': 'Lenovo', 'asus': 'ASUS',
    'acer': 'Acer', 'apple': 'Apple', 'msi': 'MSI', 'samsung': 'Samsung',
    'microsoft': 'Microsoft', 'gigabyte': 'Gigabyte', 'razer': 'Razer',
    'toshiba': 'Toshiba', 'fujitsu': 'Fujitsu', 'huawei': 'Huawei', 'xiaomi': 'Xiaomi',
    'redmi': 'Xiaomi', 'poco': 'Xiaomi', 'realme': 'realme', 'oppo': 'OPPO',
    'honor': 'Honor', 'infinix': 'Infinix', 'tecno': 'Tecno', 'vivo': 'vivo',
    'nokia': 'Nokia', 'motorola': 'Motorola', 'google': 'Google', 'oneplus': 'OnePlus',
    'nothing': 'Nothing', 'itel': 'itel', 'lg': 'LG', 'sony': 'Sony', 'jbl': 'JBL',
    'anker': 'Anker', 'logitech': 'Logitech', 'rapoo': 'Rapoo', 'poly': 'Poly',
    'ugreen': 'UGREEN', 'crucial': 'Crucial', 'kingston': 'Kingston',
    'corsair': 'Corsair', 'zotac': 'Zotac', 'sapphire': 'Sapphire', 'xander': 'Xander',
    'momax': 'MOMAX', 'baseus': 'Baseus', 'adata': 'ADATA', 'sandisk': 'SanDisk',
    'seagate': 'Seagate', 'wd': 'WD', 'western': 'WD', 'intel': 'Intel', 'amd': 'AMD',
    'nvidia': 'NVIDIA', 'brother': 'Brother', 'canon': 'Canon', 'epson': 'Epson',
    'hikvision': 'Hikvision', 'dahua': 'Dahua', 'tp-link': 'TP-Link',
    'tplink': 'TP-Link', 'netgear': 'Netgear', 'linksys': 'Linksys', 'devia': 'Devia',
    'benq': 'BenQ', 'xpg': 'XPG', 'antec': 'Antec', 'ldnio': 'LDNIO', 'innova': 'INNOVA',
    'ezviz': 'EZVIZ', 'uniq': 'UNIQ', 'boya': 'Boya',
    'earldom': 'Earldom', 'utopia': 'UTOPIA', 'standard': 'Standard',
}

# model family -> how it is written on the site (longest match first)
FAMILIES = [
    ('surface laptop', 'Surface Laptop'), ('surface pro', 'Surface Pro'),
    ('galaxy book', 'Galaxy Book'), ('macbook air', 'MacBook Air'),
    ('macbook pro', 'MacBook Pro'), ('ideapad gaming', 'IdeaPad Gaming'),
    ('legion', 'Legion'), ('thinkpad', 'ThinkPad'), ('thinkbook', 'ThinkBook'),
    ('ideapad', 'IdeaPad'), ('latitude', 'Latitude'), ('vostro', 'Vostro'),
    ('inspiron', 'Inspiron'), ('precision', 'Precision'), ('elitebook', 'EliteBook'),
    ('probook', 'ProBook'), ('zbook', 'ZBook'), ('pavilion', 'Pavilion'),
    ('victus', 'Victus'), ('envy', 'Envy'), ('omen', 'Omen'), ('spectre', 'Spectre'),
    ('zenbook', 'Zenbook'), ('vivobook', 'Vivobook'), ('expertbook', 'ExpertBook'),
    ('travelmate', 'TravelMate'), ('extensa', 'Extensa'), ('aspire', 'Aspire'),
    ('predator', 'Predator'), ('nitro', 'Nitro'), ('swift', 'Swift'),
    ('katana', 'Katana'), ('prestige', 'Prestige'), ('stealth', 'Stealth'),
    ('raider', 'Raider'), ('vector', 'Vector'), ('pulse', 'Pulse'), ('gram', 'Gram'),
    ('loq', 'LOQ'), ('yoga', 'Yoga'), ('xps', 'XPS'), ('tuf', 'TUF'), ('rog', 'ROG'),
    ('alienware', 'Alienware'), ('galaxy', 'Galaxy'), ('redmi', 'Redmi'),
    ('poco', 'Poco'), ('iphone', 'iPhone'), ('reno', 'Reno'), ('pixel', 'Pixel'),
    ('spark', 'Spark'), ('hot', 'Hot'),
]

SUFFIX = {'fe', 'se', 'pro', 'plus', 'max', 'ultra', 'lite', 'air', 'note', 'touch',
          'flip', 'duo', 'go'}

STOP = {
    'laptop', 'laptops', 'notebook', 'gaming', 'business', 'workstation', 'ultrabook',
    'intel', 'amd', 'ryzen', 'core', 'celeron', 'pentium', 'athlon', 'ultra', 'arc',
    'nvidia', 'geforce', 'radeon', 'graphics', 'iris', 'uhd', 'quadro', 'vega',
    'gb', 'tb', 'mb', 'ssd', 'hdd', 'nvme', 'ram', 'ddr3', 'ddr4', 'ddr5', 'emmc',
    'inch', 'in', 'fhd', 'hd', 'ips', 'oled', 'led', 'touch', 'touchscreen',
    'windows', 'win10', 'win11', 'win', 'dos', 'free', 'new', 'used', 'refurbished',
    'black', 'white', 'grey', 'gray', 'silver', 'gold', 'blue', 'red', 'green',
    'with', 'and', 'for', 'the', 'gen', 'edition', 'series', 'model', 'mobile',
    'smartphone', 'dual', 'sim', 'phone', 'tablet', 'screen', 'display', 'backlit',
    'mechanical', 'wireless', 'wired', 'anc', 'usb', 'usb-a', 'usb-c', 'bt',
    'charger', 'keyboard', 'mouse', 'headphone', 'headphones', 'headset', 'cable',
    'case', 'cover', 'adapter', 'tower', 'only', 'warranty', 'day', 'days',
}

PRIORITY = [
    (r'case fan|cooling fan|\bfans?\b|heatsink|مروحة', 'مروحة'),
    (r'motherboard|mainboard|مازربورد', 'مازربورد'),
    (r'graphics card|geforce|\brtx ?\d|\bgtx ?\d|radeon rx|كارت شاشة', 'كارت شاشة'),
    (r'\bssd\b|nvme|hard disk|\bhdd\b|هارد', 'هارد/SSD'),
    (r'keyboard|كيبورد', 'كيبورد'),
    (r'\bmouse\b|ماوس', 'ماوس'),
    (r'headphone|headset|earbud|هيدست', 'هيدست'),
    (r'speaker|partybox|سبيكر', 'سبيكر'),
    (r'charger|شاحن', 'شاحن'),
    (r'battery|بطارية', 'بطارية'),
    (r'\bwatch\b|smart ?watch|ساعة', 'ساعة'),
    (r'\bcase\b|cover|جراب|حافظة', 'جراب'),
    (r'power supply|\bpsu\b|باور', 'باور سبلاي'),
    (r'processor|\bcpu\b|معالج', 'معالج'),
    (r'\bram\b|ddr[345]|memory|رام', 'رام'),
    (r'monitor|شاشة', 'شاشة'),
    (r'cable|كابل', 'كابل'),
]

NOUN = {
    'laptop': 'لاب توب', 'phone': 'موبايل', 'tablet': 'تابلت', 'monitor': 'شاشة',
    'server': 'سيرفر', 'part': 'قطعة كمبيوتر', 'spare': 'قطعة غيار', 'acc': 'إكسسوار',
}
# sub-category -> (arabic noun, keyword that must appear in the title)
SUB = {
    'mouse_keyboard': ('كيبورد/ماوس', r'keyboard|mouse|كيبورد|ماوس'),
    'headphones': ('هيدست', r'headphone|headset|earbud|هيدست|سماعة'),
    'speakers': ('سبيكر', r'speaker|سبيكر'),
    'cables': ('كابل', r'cable|كابل'),
    'chargers': ('شاحن', r'charger|adapter|شاحن'),
    'charger': ('شاحن', r'charger|adapter|شاحن'),
    'bags': ('شنطة', r'bag|backpack|sleeve|شنطة'),
    'cases': ('جراب', r'case|cover|جراب|حافظة'),
    'watches': ('ساعة', r'watch|ساعة'),
    'battery': ('بطارية', r'battery|بطارية'),
    'screen': ('شاشة غيار', r'screen|lcd|display|شاشة'),
    'keyboard': ('كيبورد', r'keyboard|كيبورد'),
    'memory': ('رام', r'ram|ddr|memory|رام'),
    'ram': ('رام', r'ram|ddr|memory|رام'),
    'fan': ('مروحة', r'fan|cooler|مروحة'),
    'ssd_hdd': ('هارد/SSD', r'ssd|hdd|nvme|hard|هارد'),
    'gpu': ('كارت شاشة', r'rtx|gtx|radeon|geforce|graphics card|كارت'),
    'cpu': ('معالج', r'processor|cpu|ryzen|core i|معالج'),
    'motherboard': ('مازربورد', r'motherboard|mainboard|مازربورد'),
    'psu': ('باور سبلاي', r'power supply|psu|باور'),
    'case': ('كيس', r'case|chassis|tower|كيس'),
    'cooler': ('تبريد', r'cooler|fan|تبريد'),
}

AR = re.compile(r'[\u0600-\u06FF]')
TOKEN = re.compile(r'[A-Za-z0-9][A-Za-z0-9\-\.\+]{0,15}')
CPU = re.compile(r'^(?:i[3579]|ryzen|core|ultra|celeron|pentium|athlon)', re.I)
STORAGE = re.compile(r'^\d+\s*(?:gb|tb|mb|ram|rom|mah)$|^\d+\s*g$', re.I)
SIZE = re.compile(r'^\d{1,2}(?:\.\d)?$')
PRICE_NOISE = re.compile(r'\b(?:بسعر|سعر|جنيه|ج\.م|ضمان|خصم)\b')


def _clean(raw):
    t = unicodedata.normalize('NFKC', str(raw or ''))
    t = t.replace('\u200b', ' ').replace('\u00a0', ' ')
    t = re.sub(r'\s+', ' ', t).strip()
    # "LAPTOP-LENOVO-YOGA-PRO-7-14IRH8-..." and "MOBILE-Xiaomi-Redmi 12C-..." -> spaces
    if t.count('-') >= 3 and ' ' not in t:
        t = t.replace('-', ' ')
    else:
        m = re.match(r'^([A-Za-z0-9]+(?:-[A-Za-z0-9]+){2,})(?=\s)', t)
        if m:
            t = m.group(1).replace('-', ' ') + t[m.end():]
    return t


def _trim(t, n=64):
    t = t.strip(' -–|,،:;/')
    if len(t) <= n:
        return t
    cut = t[:n]
    return cut[:cut.rfind(' ')] if ' ' in cut else cut


def _brand(t, given=''):
    low = t.lower()
    if given:
        g = given.strip()
        if g:
            return BRANDS.get(g.lower(), g[:1].upper() + g[1:])
    for k, v in BRANDS.items():
        if re.search(r'(?<![a-z])' + re.escape(k) + r'(?![a-z])', low):
            return v
    # no known brand: the first capitalised word that is not a generic product word
    for w in re.findall(r'[A-Za-z][A-Za-z0-9\+\-]{1,14}', t):
        if w.lower() in STOP or CPU.match(w) or not w[0].isupper():
            continue
        return w
    return ''


def _take(tail, brand):
    """Model tokens right after a family name: keep the ones that identify the machine."""
    picked = []
    skipped = 0
    for tok in TOKEN.findall(tail)[:8]:
        key = tok.lower().strip('.')
        if brand and brand.lower() in key:
            continue
        if key in STOP or CPU.match(key) or STORAGE.match(key):
            break
        if SIZE.match(tok):
            if not picked:
                picked.append(tok)      # series number: IdeaPad 3, Vivobook 15
                continue
            break
        if re.search(r'\d', tok):
            picked.append(tok)
        elif key in SUFFIX:
            picked.append(tok)          # Galaxy S26 FE, IdeaPad Slim
        elif skipped < 2:
            skipped += 1                # a marketing word between family and model
            continue
        else:
            break
        if len(picked) == 2:
            break
    return picked


def _model(t, brand=''):
    low = t.lower()
    for fam, name in FAMILIES:
        m = re.search(r'(?<![a-z])' + re.escape(fam) + r'(?![a-z])', low)
        if not m:
            continue
        picked = _take(t[m.end():], brand)
        return (name + (' ' + ' '.join(picked) if picked else '')).strip()
    # no known family: first token that carries digits, plus a short generation suffix
    toks = TOKEN.findall(t)
    for i, tok in enumerate(toks):
        key = tok.lower().strip('.')
        if len(tok) < 3 or key in STOP or CPU.match(key) or STORAGE.match(key):
            continue
        if not re.search(r'\d', tok) or (brand and brand.lower() in key):
            continue
        out = tok
        nxt = toks[i + 1] if i + 1 < len(toks) else ''
        if re.fullmatch(r'[A-Za-z]\d{1,2}[A-Za-z]?', nxt or ''):
            out += ' ' + nxt
        return out
    return ''


def ar_title(raw, brand='', kind='', sub=''):
    """Arabic display name for a product title, or "" when nothing is recognised."""
    t = _clean(raw)
    if not t:
        return ''
    ar = len(AR.findall(t))
    if ar >= 6 and ar / max(len(t), 1) > 0.30:
        # already Arabic: keep the shop's wording, just tidy it
        head = re.split(r'\s+\|\s+', t)[0]
        for w in ('متوفر', 'متاح', 'ضمان', 'سعر', 'بالضمان'):
            i = head.find(' ' + w)
            if i > 10:
                head = head[:i]
        if PRICE_NOISE.search(head) and '،' in head:
            head = head.split('،')[0]
        if len(AR.findall(head)) / max(len(head), 1) > 0.30:
            return _trim(head)
    b = _brand(t, brand)
    noun = NOUN.get(kind, '')
    if kind in ('acc', 'part', 'spare'):
        for rx, n in PRIORITY:
            if re.search(rx, t, re.I):
                noun = n
                break
    model = _model(t, b)
    if not noun:
        noun = 'منتج'
    if not model:
        return ''
    return _trim(' '.join(x for x in (noun, b, model) if x))
