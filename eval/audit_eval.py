"""Audit regressions (user audit 2026-11-28): continue-words must not become apps; one-sentence phone/laptop requests must fill device+brand+budget; rate limit works. Usage: audit_eval.py URL"""
import sys, json, os, urllib.request, urllib.error
U = (sys.argv[1] if len(sys.argv) > 1 else "https://laptop-finder-eg.pages.dev") + "/api/chat"
KEY = open(os.path.join(os.path.dirname(__file__), "_evalkey.txt")).read().strip()
def post(b, key=True):
    h = {"content-type": "application/json", "user-agent": "Mozilla/5.0 audit-eval"}
    if key: h["x-eval-key"] = KEY
    try:
        x = urllib.request.urlopen(urllib.request.Request(U, json.dumps(b).encode(), h), timeout=60); return x.status, json.load(x)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}
res = []
def prof(use):
    p = {"name": "x"}
    for st, tx in (("device", "لابتوب"), ("use", use)):
        _, r = post({"profile": p, "step": st, "text": tx}); p = r["profile"]
    return p, r
for use in ("برمجة", "تصميم", "هندسة"):
    for w in ("كمل", "كمّل", "اكمل", "يلا", "تخطي", "كمل معايا"):
        p, r = prof(use); k = (r.get("next") or {}).get("key")
        if k != "apps": continue
        _, r2 = post({"profile": p, "step": "apps", "text": w}); pp = r2["profile"]
        names = " ".join(a["name"] for a in pp.get("apps", []))
        res.append(("continue:" + use + ":" + w, "Revit" not in names and "AutoCAD" not in names and (pp.get("ramMin") or 8) <= 8, names or pp.get("ramMin")))
CASES = [("موبايل سامسونج تحت 15000", "phone", "samsung", 15000), ("عايز موبايل شاومي بحدود 10 الاف", "phone", "xiaomi", 10000),
 ("تليفون ايفون تحت 40000", "phone", "apple", 40000), ("موبايل اوبو تحت 8000", "phone", "oppo", 8000), ("عايز موبايل ريلمي حدود 12 الف", "phone", "realme", 12000),
 ("لابتوب ديل تحت 20000", "laptop", "dell", 20000), ("عايز لابتوب لينوفو بحدود 25 الف", "laptop", "lenovo", 25000)]
for t, dev, br, bud in CASES:
    _, r = post({"profile": {"name": "x"}, "step": "device", "text": t}); p = r["profile"]
    bk, brk = ("mbudget", "mbrand") if dev == "phone" else ("budget", "brand")
    okp = p.get("device") == dev and p.get(brk) == br and p.get(bk) == bud
    if dev == "laptop": okp = okp or len(r.get("picks") or []) >= 1  # laptop one-shot goes straight to results
    res.append(("oneshot:" + t, okp, {k: p.get(k) for k in ("device", brk, bk)}))
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(20) as ex: codes = list(ex.map(lambda _: post({"profile": {"name": "x"}, "step": "device", "text": "ازيك"}, key=False)[0], range(250)))
res.append(("ratelimit:429 appears without key", 429 in codes, codes.count(429)))
_, j = post({"profile": {"name": "x"}, "step": "device", "text": "ازيك"}, key=False)
res.append(("ratelimit:429 reply is friendly", "براحة" in (j.get("reply") or ""), j.get("reply")))
c = [post({"profile": {"name": "x"}, "step": "device", "text": "ازيك"})[0] for _ in range(60)]
res.append(("ratelimit:eval key never limited", 429 not in c, c.count(429)))
ok = sum(1 for r in res if r[1])
print(f"AUDIT-EVAL {U}  PASS {ok}/{len(res)}")
for r in res:
    if not r[1]: print("  FAIL", r)
