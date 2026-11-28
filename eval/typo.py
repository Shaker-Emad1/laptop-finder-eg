"""Realistic Egyptian-Arabic typo engine for the 5000-sentence corpus.
Mutations cover the classes the user named: keyboard-adjacent substitutions, dropped and
doubled letters, ا/أ/إ, ى/ي, ة/ه, ء variants, missing spaces, swapped letters,
phone-autocorrect swaps, Franco/Arabizi spelling, elongated letters."""
import random, re

KB = ["ضصثقفغعهخحجد", "شسيبلاتنمكط", "ئءؤرلاىةوزظ"]
ADJ = {}
for ri, row in enumerate(KB):
    for i, c in enumerate(row):
        s = ADJ.setdefault(c, set())
        if i: s.add(row[i-1])
        if i + 1 < len(row): s.add(row[i+1])
        for off in (0, -1, 1):
            for rr in (ri-1, ri+1):
                if 0 <= rr < len(KB) and 0 <= i+off < len(KB[rr]):
                    s.add(KB[rr][i+off])

FR = {"ا":"a","ب":"b","ت":"t","ث":"th","ج":"g","ح":"7","خ":"5","د":"d","ذ":"z","ر":"r","ز":"z",
      "س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"3","غ":"gh","ف":"f","ق":"2","ك":"k",
      "ل":"l","م":"m","ن":"n","ه":"h","و":"o","ي":"y","ة":"a","ى":"a","أ":"a","إ":"e","ؤ":"o","ئ":"e"}
FRW = {"عايز":"3ayez","عايزه":"3ayza","محتاج":"m7tag","محتاجه":"m7taga","لابتوب":"laptop","موبايل":"mobile",
       "تمام":"tmam","ازيك":"ezayak","شغل":"sho8l","مذاكره":"moza2ra","برمجه":"barmaga","تصميم":"design",
       "ميزانيه":"mizanya","الف":"alf","جديد":"gded","مستعمل":"mosta3mal","كليه":"koleya","هندسه":"handasa",
       "الالعاب":"games","بكام":"bykam","سعر":"price","مواصفات":"specs","مقارنه":"compare","ارخص":"cheapest",
       "بطاريه":"battery","شاشه":"screen","كاميرا":"camera","معالج":"processor","تخزين":"storage","رام":"ram"}
AUTO = [("بس","بص"),("بص","بس"),("عايز","عاوز"),("عاوز","عايز"),("ممكن","ممن"),("عشان","عشن"),
        ("اللي","الي"),("كده","كدا"),("انا","أنا"),("انت","أنت"),("دلوقتي","دلوقت"),("يعني","يعنى"),
        ("مش","مشش"),("حلو","حلؤ"),("جامد","جامده"),("تمام","تمم"),("طيب","طيبب"),("خلاص","خلاصص")]

AR = re.compile(r"[\u0600-\u06FF]")

def _idx(rng, s):
    return [i for i, c in enumerate(s) if AR.match(c)]

def mut_kb(s, rng):
    ix = _idx(rng, s)
    if not ix: return s
    i = rng.choice(ix); c = s[i]
    n = ADJ.get(c)
    if not n: return s
    return s[:i] + rng.choice(sorted(n)) + s[i+1:]

def mut_drop(s, rng):
    ix = [i for i in _idx(rng, s) if i > 0]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + s[i+1:]

def mut_double(s, rng):
    ix = _idx(rng, s)
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + s[i] + s[i:]

def mut_swap(s, rng):
    ix = [i for i in _idx(rng, s) if i + 1 < len(s) and AR.match(s[i+1])]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + s[i+1] + s[i] + s[i+2:]

def mut_space(s, rng):
    parts = s.split(" ")
    if len(parts) > 1 and rng.random() < 0.5:
        i = rng.randrange(len(parts)-1)
        return " ".join(parts[:i] + [parts[i] + parts[i+1]] + parts[i+2:])
    long = [p for p in parts if len(p) > 5]
    if not long: return s
    p = rng.choice(long); i = rng.randrange(2, len(p)-1)
    return s.replace(p, p[:i] + " " + p[i:], 1)

def mut_hamza(s, rng):
    pairs = [("ا","أ"),("أ","ا"),("ا","إ"),("إ","ا"),("ا","آ")]
    ix = [i for i, c in enumerate(s) if c in "اأإآ"]
    if not ix: return s
    i = rng.choice(ix)
    for a, b in pairs:
        if s[i] == a: return s[:i] + b + s[i+1:]
    return s

def mut_ya(s, rng):
    ix = [i for i, c in enumerate(s) if c in "يى"]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + ("ى" if s[i] == "ي" else "ي") + s[i+1:]

def mut_ta(s, rng):
    ix = [i for i, c in enumerate(s) if c in "ةه"]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + ("ه" if s[i] == "ة" else "ة") + s[i+1:]

def mut_hamza2(s, rng):
    ix = [i for i, c in enumerate(s) if c in "ءئؤ"]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + {"ء":"ئ","ئ":"ء","ؤ":"و"}[s[i]] + s[i+1:]

def mut_elong(s, rng):
    ix = [i for i, c in enumerate(s) if AR.match(c) and c not in "اأإآوى"]
    if not ix: return s
    i = rng.choice(ix)
    return s[:i] + s[i]*(rng.randint(2,3)) + s[i+1:]

def mut_auto(s, rng):
    cand = [(a, b) for a, b in AUTO if a in s]
    if not cand: return s
    a, b = rng.choice(cand)
    return s.replace(a, b, 1)

def mut_franco(s, rng):
    parts = s.split(" ")
    cand = [i for i, p in enumerate(parts) if p in FRW]
    if not cand:
        cand = [i for i, p in enumerate(parts) if len(p) > 3 and AR.match(p[0])]
        if not cand: return s
        i = rng.choice(cand)
        w = parts[i]
        parts[i] = "".join(FR.get(c, c) for c in w)
    else:
        i = rng.choice(cand)
        parts[i] = FRW[parts[i]]
    return " ".join(parts)

MUTS = {"kb": mut_kb, "drop": mut_drop, "double": mut_double, "swap": mut_swap, "space": mut_space,
        "hamza": mut_hamza, "ya": mut_ya, "ta": mut_ta, "hamza2": mut_hamza2, "elong": mut_elong,
        "auto": mut_auto, "franco": mut_franco}

def typo(s, seed, kinds):
    """Apply the named mutation kinds in order with a deterministic seed."""
    rng = random.Random(seed)
    out = s
    for k in kinds:
        f = MUTS.get(k)
        if f:
            n = f(out, rng)
            if n != out:
                out = n
    return out
