#!/usr/bin/env python3
"""Build the 5000-sentence corpus in stages. Base = rows already in chat/mega1000.jsonl with batch < 5.
Stage 5 -> 2000 rows. Deterministic and idempotent: rerunning rebuilds batches 5..N from scratch.
Row extras: gen (authored|typo|dataqa), typo (list of mutation classes or []), base (index of source row)."""
import json, sys, random, re
sys.path.insert(0, "eval")
from typo import typo
import corpus5, dataqa

BASE = [json.loads(l) for l in open("chat/mega1000.jsonl", encoding="utf-8")]
BASE = [r for r in BASE if r["batch"] < 5]
seen = {r["user_text"].strip() for r in BASE}

def add(rows, r):
    t = r["user_text"].strip()
    if not t or t in seen:
        return False
    seen.add(t); rows.append(r); return True

# ---------------- stage 5 ----------------
def stage5(rows):
    n0 = len(rows)
    # authored flow rows
    for i, (step, text, gold) in enumerate(corpus5.FLOW5):
        add(rows, {"step": step, "user_text": text, "gold": gold, "kind": "flow", "cat": step,
                   "batch": 5, "source": "mega-v2", "split": "mega-a" if i % 2 == 0 else "mega-b", "gen": "authored", "typo": []})
    # authored free rows
    fi = 0
    for cat, lines in corpus5.FREE5.items():
        for t in lines:
            fi += 1
            add(rows, {"step": "use", "user_text": t, "gold": None, "kind": "free", "cat": cat,
                       "batch": 5, "source": "mega-v2", "split": "mega-a" if fi % 2 else "mega-b", "gen": "authored", "typo": []})
    # authored misc
    mi = 0
    for t, exp in corpus5.MISC5["smx"]:
        mi += 1
        add(rows, {"step": "smx", "user_text": t, "gold": None, "kind": "smx", "cat": "smx", "expect": exp,
                   "batch": 5, "source": "mega-v2", "split": "mega-a" if mi % 2 else "mega-b", "gen": "authored", "typo": []})
    for t, kw in corpus5.MISC5["techqa"]:
        mi += 1
        add(rows, {"step": "techqa", "user_text": t, "gold": None, "kind": "techqa", "cat": "techqa", "expect": kw,
                   "batch": 5, "source": "mega-v2", "split": "mega-a" if mi % 2 else "mega-b", "gen": "authored", "typo": []})
    for t, sub in corpus5.MISC5["search"]:
        mi += 1
        add(rows, {"step": "search", "user_text": t, "gold": None, "kind": "search", "cat": "search",
                   "batch": 5, "source": "mega-v2", "split": "mega-a" if mi % 2 else "mega-b", "gen": "authored", "typo": []})
    for t in corpus5.MISC5["unclear"]:
        mi += 1
        add(rows, {"step": "use", "user_text": t, "gold": None, "kind": "unclear", "cat": "unclear",
                   "batch": 5, "source": "mega-v2", "split": "mega-a" if mi % 2 else "mega-b", "gen": "authored", "typo": []})
    # typo variants of existing flow + free rows
    flow = [r for r in BASE if r["kind"] == "flow" and len(r["user_text"]) >= 6]
    free = [r for r in BASE if r["kind"] in ("free", "smx", "techqa") and len(r["user_text"]) >= 8]
    kinds = ["kb", "drop", "double", "swap", "hamza", "ya", "ta", "elong", "auto", "space", "franco"]
    for i, b in enumerate(flow):
        k = kinds[i % len(kinds)]
        t = typo(b["user_text"], 1000 + i, [k])
        add(rows, {"step": b["step"], "user_text": t, "gold": b["gold"], "kind": b["kind"], "cat": "typo_" + b["cat"],
                   "batch": 5, "source": "mega-v2", "split": b["split"], "gen": "typo", "typo": [k], "base": b["user_text"]})
    for i, b in enumerate(free):
        k = kinds[(i + 3) % len(kinds)]
        t = typo(b["user_text"], 5000 + i, [k])
        r = {"step": b["step"], "user_text": t, "gold": None, "kind": b["kind"], "cat": "typo_" + b["cat"],
             "batch": 5, "source": "mega-v2", "split": b["split"], "gen": "typo", "typo": [k], "base": b["user_text"]}
        if b.get("expect"): r["expect"] = b["expect"]
        add(rows, r)
    # data-grounded Q&A rows with ground truth computed from the data files
    for r in dataqa.build():
        add(rows, r)
    # top-up: a second, harder mutation pass over flow rows (two classes at once)
    kinds = ["kb", "drop", "double", "swap", "hamza", "ya", "ta", "elong", "auto", "space", "franco"]
    extra = 0
    for i, b in enumerate(flow):
        if len(rows) >= 2000: break
        k1 = kinds[(i + 5) % len(kinds)]; k2 = kinds[(i + 8) % len(kinds)]
        if k1 == k2: k2 = kinds[(i + 9) % len(kinds)]
        t = typo(b["user_text"], 20000 + i, [k1, k2])
        ok = add(rows, {"step": b["step"], "user_text": t, "gold": b["gold"], "kind": b["kind"],
                        "cat": "typo2_" + b["cat"], "batch": 5, "source": "mega-v2", "split": b["split"],
                        "gen": "typo", "typo": [k1, k2], "base": b["user_text"]})
        extra += bool(ok)
    for i, b in enumerate(free):
        if len(rows) >= 2000: break
        k1 = kinds[(i + 2) % len(kinds)]; k2 = kinds[(i + 6) % len(kinds)]
        if k1 == k2: k2 = kinds[(i + 7) % len(kinds)]
        t = typo(b["user_text"], 30000 + i, [k1, k2])
        r = {"step": b["step"], "user_text": t, "gold": None, "kind": b["kind"], "cat": "typo2_" + b["cat"],
             "batch": 5, "source": "mega-v2", "split": b["split"], "gen": "typo", "typo": [k1, k2], "base": b["user_text"]}
        if b.get("expect"): r["expect"] = b["expect"]
        add(rows, r)
    return len(rows) - n0

rows = list(BASE)
c5 = stage5(rows)
print("stage5 added", c5, "total", len(rows))
with open("chat/mega1000.jsonl", "w", encoding="utf-8") as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
import collections
print(collections.Counter(r["batch"] for r in rows))
print("kinds:", collections.Counter(r["kind"] for r in rows if r["batch"] == 5))
print("typo rows:", sum(1 for r in rows if r.get("typo")))
