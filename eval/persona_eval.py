#!/usr/bin/env python3
"""Persona-adaptation eval: the same need asked by different personalities.
Checks that tone/length/depth adapt and that humor is suppressed for angry or rushed people.
Usage: python3 eval/persona_eval.py [base_url]"""
import json, sys, re, urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://laptop-finder-eg.pages.dev") + "/api/chat"
JOKE = re.compile(r"ههه|هههه|😂|🤣|نكت|ضحك|بهزر|مزح|هزار")
SPEC = re.compile(r"رام|معالج|كارت|ssd|nvme|جيجا|هرتز|hz|ddr", re.I)
POLITE = re.compile(r"ربنا يكرمك|العفو|من عيني|تحت امرك|تسلم")
SORRY = re.compile(r"حقك عليا|معلش|هركز|معلش لو")
JARGON = re.compile(r"ssd|nvme|rtx|gtx|hz|ddr|nvme", re.I)

P = {
 "neutral": ("عايز لابتوب للالعاب", "محتاج لابتوب للمونتاج والتصميم", "ميزانيتي 25 الف", "عايز لينوفو"),
 "rushed":  ("بسرعة عايز لابتوب للالعاب مش فاضي", "معايا دقيقتين محتاج لابتوب للمونتاج", "باختصار ميزانيتي 25 الف", "يلا قولي لينوفو ولا لا"),
 "angry":   ("انت مش فاهم انا قلت للالعاب", "الكلام ده مش مفيد عايز لابتوب مونتاج", "انا قلت ميزانيتي 25 الف مش بتفهم", "مش عاجبني لينوفو ده"),
 "polite":  ("لو سمحت عايز لابتوب للالعاب", "من فضلك محتاج لابتوب للمونتاج", "بعد اذنك ميزانيتي 25 الف", "لو تكرمت عايز لينوفو"),
 "chatty":  ("بصراحه انا كنت بلعب كتير وحابب ارجع للالعاب تاني", "انا كنت بشتغل مونتاج على الموبايل وعايز اطور", "الموضوع ان معايا 25 الف ومحتار", "عندي سؤال بصراحه عن لينوفو"),
 "slang":   ("يا باشا عايز لابتوب للالعاب", "يا معلم محتاج لابتوب للمونتاج", "على الآخر ميزانيتي 25 الف", "يا صاحبي لينوفو جامد ولا لا"),
 "techie":  ("عايز لابتوب جيمنج بكارت rtx ورام 16", "محتاج لابتوب مونتاج رام 32 وكارت قوي", "ميزانيتي 25 الف وعايز ssd nvme", "لينوفو بمعالج ryzen ولا intel"),
 "parent":  ("عايز لابتوب لابني في اعدادي", "بشتري لابنتي اول لاب في الجامعة للمذاكرة", "ميزانيتي 25 الف لجهاز بنتي", "عايز لينوفو يكون عملي"),
}
STEPS = ["use", "use", "budget", "brand"]

def call(b):
    r = urllib.request.Request(BASE, json.dumps(b).encode(), {"content-type": "application/json", "x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent": "Mozilla/5.0 persona-eval"})
    return json.load(urllib.request.urlopen(r, timeout=90))

def prof_for(step, text):
    if step == "budget":
        return {"name": "x", "use": "office"}
    return {"name": "x"}

rows = []
for who, texts in P.items():
    for i, t in enumerate(texts):
        step = STEPS[i]
        j = call({"profile": prof_for(step, t), "step": step, "text": t})
        rows.append((who, step, t, j.get("reply") or ""))

by = {}
for who, step, t, rep in rows:
    by.setdefault(who, []).append((step, t, rep))

def avg(xs): return sum(xs) / max(1, len(xs))
neutral_len = avg([len(r) for _, _, r in by["neutral"]])

checks = []
def chk(name, cond):
    checks.append((name, bool(cond)))

# 1. rushed replies are shorter than neutral ones
rushed_len = avg([len(r) for _, _, r in by["rushed"]])
chk(f"rushed shorter than neutral ({rushed_len:.0f} < {neutral_len:.0f})", rushed_len < neutral_len * 0.85)
# 2. no humor for angry or rushed
chk("no humor when angry", not any(JOKE.search(r) for _, _, r in by["angry"]))
chk("no humor when rushed", not any(JOKE.search(r) for _, _, r in by["rushed"]))
# 3. angry gets an acknowledgment, not a brush-off
chk("angry acknowledged", all(SORRY.search(r) or "هركز" in r for _, _, r in by["angry"]))
# 4. polite gets a warm reply
chk("polite warm", any(POLITE.search(r) for _, _, r in by["polite"]))
# 5. techie gets more spec talk than neutral
tech_spec = sum(1 for _, _, r in by["techie"] if SPEC.search(r))
neutral_spec = sum(1 for _, _, r in by["neutral"] if SPEC.search(r))
chk(f"techie gets spec detail ({tech_spec}/4 vs neutral {neutral_spec}/4)", tech_spec >= neutral_spec)
# 6. parent gets no jargon
chk("no jargon for parent", not any(JARGON.search(r) for _, _, r in by["parent"]))
# 7. playful by default: some neutral replies carry warmth/humor (reported, not enforced hard)
neutral_fun = sum(1 for _, _, r in by["neutral"] if JOKE.search(r) or re.search(r"يا باشا|يا صاحبي|!", r))

ok = sum(1 for _, c in checks if c)
print(f"PERSONA-EVAL {BASE.rsplit('/api',1)[0]}  PASS {ok}/{len(checks)}")
for n, c in checks:
    print(("  ok   " if c else "  FAIL ") + n)
print(f"  info: neutral playful replies {neutral_fun}/4, avg lengths neutral {neutral_len:.0f} / rushed {rushed_len:.0f}")
for who in ("rushed", "angry", "techie", "parent"):
    for step, t, rep in by[who][:2]:
        print(f"  [{who}/{step}] {t[:32]!r} -> {rep[:90]!r}")
