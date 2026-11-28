#!/usr/bin/env python3
"""Held-out eval over the corpus eval split (chat/train_qa_30k.jsonl) against a deployed /api/chat.
Scores flow-resolution rows (gold is a value or dict) and unclear rows (gold null) by step.
Usage: python3 eval/corpus_eval.py [base_url] [sample_n]"""
import json, sys, random, urllib.request, time
from concurrent.futures import ThreadPoolExecutor

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://laptop-finder-eg.pages.dev")
ROWSFILE = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2].endswith(".jsonl") else None
N = 0 if ROWSFILE else (int(sys.argv[2]) if len(sys.argv) > 2 else 240)
U = BASE + "/api/chat"
R = random.Random(7)

if ROWSFILE:
    flow = [json.loads(l) for l in open(ROWSFILE, encoding="utf-8")]
    flow = [r for r in flow if r["kind"] == "flow" and r["step"] != "name"]
else:
    rows = [json.loads(l) for l in open("chat/train_qa_30k.jsonl")]
    flow = [r for r in rows if r["split"] == "eval" and r["kind"] == "flow" and r["step"] != "name"]
bystep = {}
for r in flow: bystep.setdefault(r["step"], []).append(r)
if ROWSFILE:
    sample = flow
else:
    per = max(4, N // max(1, len(bystep)))
    sample = []
    for s, rs in sorted(bystep.items()):
        R.shuffle(rs); sample += rs[:per]
    R.shuffle(sample)

def call(b):
    req = urllib.request.Request(U, json.dumps(b).encode(), {"content-type": "application/json", "x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent": "Mozilla/5.0 corpus-eval"})
    for i in range(3):
        try: return json.load(urllib.request.urlopen(req, timeout=90))
        except Exception: time.sleep(1.5)
    return {}

PROFILES = {"use": {"name": "x"}, "fac": {"name": "x", "use": "student"}, "year": {"name": "x", "use": "student", "fac": "eng"},
            "apps": {"name": "x", "use": "student", "fac": "eng"}, "games": {"name": "x", "use": "gaming"},
            "device": {"name": "x"}, "mbrand": {"device": "phone"}, "mstorage": {"device": "phone"},
            "mnet": {"device": "phone"}, "mprio": {"device": "phone"}, "mbudget": {"device": "phone"}}

def check(r, j):
    p = j.get("profile", {}); gold = r["gold"]; step = r["step"]
    if step == "side":
        return bool(j.get("reply"))  # side talk: answered, no crash
    if gold is None:
        return not p.get(step if step in p else step, None) and not p.get(step)
    if isinstance(gold, dict):
        return all(str(p.get(k)) == str(v) for k, v in gold.items())
    if step == "games":
        gs = p.get("games") or []
        return any(str(gold).lower()[:6] in (g.get("name") or "").lower() for g in gs)
    if step == "apps":
        ap = p.get("apps") or []
        if gold == "ALL": return len(ap) >= 3
        return any(str(gold).lower()[:6] in (a.get("name") or "").lower() for a in ap)
    return str(p.get(step)) == str(gold)

def work(r):
    prof = dict(PROFILES.get(r["step"], {"name": "x"}))
    j = call({"profile": prof, "step": r["step"], "text": r["user_text"]})
    return r["step"], check(r, j), r

t0 = time.time()
res = []
with ThreadPoolExecutor(max_workers=12) as ex:
    for out in ex.map(work, sample):
        res.append(out)
ok = sum(1 for _, g, _ in res if g)
print(f"CORPUS-EVAL {BASE}  PASS {ok}/{len(res)} ({100*ok/len(res):.1f}%)  in {time.time()-t0:.0f}s")
agg = {}
for s, g, r in res:
    a = agg.setdefault(s, [0, 0]); a[0] += bool(g); a[1] += 1
for s in sorted(agg):
    a = agg[s]; print(f"  {s:8s} {a[0]}/{a[1]}")
print("FAILS:")
for s, g, r in res:
    if not g: print("  ", s, repr(r["user_text"][:60]), "gold=", repr(r["gold"])[:60], r["source"])
