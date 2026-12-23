#!/usr/bin/env python3
"""Mega-corpus eval: realistic Egyptian-Arabic utterances vs a deployed /api/chat.
Usage: python3 eval/mega_eval.py [base] [--maxbatch N] [--split mega-a|mega-b] [--cat x] [--fails]
Kinds: flow (gold value/list), unclear (no value expected), smx (regex in reply), search (results or honest none), techqa (topic keywords, side, not unclear)."""
import json, sys, re, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "https://laptop-finder-eg.pages.dev"
MAXBATCH, SPLIT, CAT, SHOWFAILS, ONLYBATCH = 9, None, None, False, None
args = sys.argv[1:]
if args and not args[0].startswith("-"): BASE = args.pop(0)
while args:
    a = args.pop(0)
    if a == "--maxbatch": MAXBATCH = int(args.pop(0))
    elif a == "--split": SPLIT = args.pop(0)
    elif a == "--cat": CAT = args.pop(0)
    elif a == "--fails": SHOWFAILS = True
    elif a == "--batch": ONLYBATCH = int(args.pop(0))
U = BASE + "/api/chat"

ROWS = [json.loads(l) for l in open("chat/mega1000.jsonl", encoding="utf-8")]
ROWS = [r for r in ROWS if r["batch"] <= MAXBATCH and (ONLYBATCH is None or r["batch"] == ONLYBATCH) and (not SPLIT or r["split"] == SPLIT) and (not CAT or r["cat"] == CAT)]

PROFILES = {"use": {"name": "x"}, "fac": {"name": "x", "use": "student"}, "year": {"name": "x", "use": "student", "fac": "eng"},
            "apps": {"name": "x", "use": "student", "fac": "eng"}, "games": {"name": "x", "use": "gaming"},
            "device": {"name": "x"}, "mbrand": {"device": "phone"}, "mstorage": {"device": "phone"},
            "mnet": {"device": "phone"}, "mprio": {"device": "phone"}, "mbudget": {"device": "phone"},
            "screen": {"name": "x", "use": "office"}, "carry": {"name": "x", "use": "office"},
            "battery": {"name": "x", "use": "office"}, "brand": {"name": "x", "use": "office"},
            "cond": {"name": "x", "use": "office"}, "budget": {"name": "x", "use": "office"},
            "free": {"name": "x"}, "smx": {"name": "x"}, "search": {"name": "x"}, "techqa": {"name": "x"}}
SMXSTEP = "use"

def call(b):
    req = urllib.request.Request(U, json.dumps(b).encode(), {"content-type": "application/json", "x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent": "Mozilla/5.0 mega-eval"})
    for i in range(3):
        try: return json.load(urllib.request.urlopen(req, timeout=90))
        except Exception: time.sleep(1.5)
    return {}

FALLBACK = re.compile(r"مفهمتش|مش فاهم|مش متأكد إني فهمت|مش قادر أقرأ|آسف|اسف|لم افهم|sorry")

def check(r, j):
    p = j.get("profile") or {}
    kind = r["kind"]; gold = r["gold"]; step = r["step"]
    if kind == "dataqa":
        rep = j.get("reply") or ""
        return bool(rep.strip()) and all(str(e) in rep for e in (r.get("expect") or [])) and not FALLBACK.search(rep)
    if kind == "free":
        rep = j.get("reply") or ""
        return bool(rep.strip()) and not FALLBACK.search(rep) and len(rep) < 900
    if kind == "unclear":
        return bool(j.get("unclear")) or not p.get(step)
    if kind == "smx":
        rep = j.get("reply") or ""
        return bool(j.get("side") or j.get("reply")) and bool(re.search(r.get("expect") or ".", rep))
    if kind == "search":
        rep = j.get("reply") or ""
        return len(j.get("picks") or []) >= 1 or bool(re.search("لقيت|مفيش|مالقيتش|دورت", rep))
    if kind == "techqa":
        rep = j.get("reply") or ""
        if j.get("unclear") or not rep or len(rep) > 700: return False
        return any(k.lower() in rep.lower() for k in r["expect"])
    if isinstance(gold, list):
        if step in ("games", "apps"):
            arr = p.get(step) or []
            names = " ".join((g.get("name") or "") for g in arr).lower()
            return any(str(g).lower() in names for g in gold)
        return any(str(p.get(step)) == str(g) for g in gold)
    if step in ("games", "apps"):
        arr = p.get(step) or []
        return any(str(gold).lower()[:6] in (g.get("name") or "").lower() for g in arr)
    return str(p.get(step)) == str(gold)

def work(r):
    step = r["step"] if r["kind"] in ("flow", "unclear") else SMXSTEP
    prof = dict(PROFILES.get(r["step"], {"name": "x"}))
    j = call({"profile": prof, "step": step, "text": r["user_text"]})
    return r, check(r, j), j

t0 = time.time()
res = []
with ThreadPoolExecutor(max_workers=10) as ex:
    for out in ex.map(work, ROWS): res.append(out)
ok = sum(1 for _, g, _ in res if g)
nf = sum(1 for _, _, j in res if FALLBACK.search(j.get("reply") or ""))
print(f"NO-FALLBACK metric: {len(res)-nf}/{len(res)} replies free of any not-understood/apology fallback")
print(f"MEGA-EVAL {BASE} rows={len(res)}  PASS {ok}/{len(res)} ({100*ok/max(1,len(res)):.1f}%)  in {time.time()-t0:.0f}s")
for key, lab in ((lambda r: r["cat"], "BY CAT"),):
    agg = {}
    for r, g, _ in res:
        a = agg.setdefault(key(r), [0, 0]); a[0] += bool(g); a[1] += 1
    print(lab + ":")
    for c in sorted(agg): a = agg[c]; print(f"  {c:10s} {a[0]}/{a[1]}")
agg = {}
for r, g, _ in res:
    a = agg.setdefault(r["split"], [0, 0]); a[0] += bool(g); a[1] += 1
print("BY SPLIT:", {k: f"{v[0]}/{v[1]}" for k, v in sorted(agg.items())})
ty = [(r, g) for r, g, _ in res if r.get("typo")]
if ty:
    print(f"TYPO metric: {sum(1 for _, g in ty if g)}/{len(ty)} ({100*sum(1 for _, g in ty if g)/len(ty):.1f}%)")
    per = {}
    for r, g in ty:
        for k in r["typo"]:
            a = per.setdefault(k, [0, 0]); a[0] += bool(g); a[1] += 1
    print("TYPO by class:", {k: f"{v[0]}/{v[1]}" for k, v in sorted(per.items())})
gen = {}
for r, g, _ in res:
    a = gen.setdefault(r.get("gen", "old"), [0, 0]); a[0] += bool(g); a[1] += 1
print("BY GEN:", {k: f"{v[0]}/{v[1]}" for k, v in sorted(gen.items())})
if SHOWFAILS:
    print("FAILS:")
    for r, g, j in res:
        if not g:
            rep = (j.get("reply") or "")[:70].replace("\n", " / ")
            print(f"  [{r['cat']}/{r['split']}] {r['user_text'][:50]!r} gold={str(r['gold'])[:40]} reply={rep!r}")
import os
if os.environ.get("SAVE_FAILS"):
    # failure replay: keep every failing row so the next run can re-test exactly these
    old = {}
    try:
        for l in open("chat/failures.jsonl"): d = json.loads(l); old[(d["step"], d["user_text"])] = d
    except FileNotFoundError: pass
    for r, g, j in res:
        if not g: old[(r["step"], r["user_text"])] = r
    with open("chat/failures.jsonl", "w") as f:
        for d in old.values(): f.write(json.dumps(d, ensure_ascii=False) + "\n")
    print("FAILURE REPLAY SET:", len(old), "rows saved to chat/failures.jsonl")

# run recording: one JSON per run (summary + failing keys) so runs can be diffed and replayed
if os.environ.get("RECORD_RUN"):
    os.makedirs("eval/runs", exist_ok=True)
    # No colons: upload-artifact rejects ":" in filenames, which failed every run.
    rec = {"ts": time.strftime("%Y-%m-%dT%H-%M-%S"), "base": BASE, "rows": len(res), "pass": ok,
           "fails": sorted(f"{r['step']}|{r['user_text']}" for r, g, _ in res if not g)}
    json.dump(rec, open(f"eval/runs/{rec['ts']}.json", "w"), ensure_ascii=False)
    print("RUN RECORDED:", rec["ts"], "pass", ok, "/", len(res))
