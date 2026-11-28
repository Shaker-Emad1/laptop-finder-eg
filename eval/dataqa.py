# -*- coding: utf-8 -*-
"""Ground-truth data-Q&A rows built straight from site/data.json (laptops) and site/cat_phone.json (phones)."""
import json, re, random

def load():
    L = json.load(open("site/data.json", encoding="utf-8"))["items"]
    L = [x for x in L if x.get("p") and x.get("t")]
    P = json.load(open("site/cat_phone.json", encoding="utf-8"))["items"]
    PH = []
    for x in P:
        of = sorted([o for o in (x.get("of") or []) if o.get("p")], key=lambda o: o["p"])
        if not of: continue
        PH.append({"t": x.get("t", ""), "p": of[0]["p"], "s": of[0].get("s", ""), "b": x.get("b", ""),
                   "r": (x.get("a") or {}).get("ram") or 0, "mp": (x.get("a") or {}).get("mp") or 0})
    return L, PH

def f0(n): return f"{round(n):,}"

def build(n_price=22, n_spec=10, n_cmp=10, n_cheap=10, n_absent=8, seed=11):
    L, PH = load()
    rng = random.Random(seed)
    rows = []
    def num_of(t):
        m = re.findall(r"(?<![0-9a-z])(\d{3,4})(?![0-9])", t.lower())
        return m
    def pick_laptop(pool):
        for x in pool:
            ns = num_of(x["t"])
            if not ns or not x.get("b"): continue
            n = ns[0]
            cands = [y for y in L if y.get("b") == x.get("b") and n in y["t"]]
            if len(cands) == 1:
                return x, n, cands[0]
        return None, None, None
    pool = L[:]
    rng.shuffle(pool)
    used = set()
    # price rows
    got = 0
    for x in pool:
        if got >= n_price: break
        x2, num, uniq = pick_laptop([x])
        if not x2 or x2["t"] in used: continue
        used.add(x2["t"])
        q = f"بكام {x2.get('b','')} {num}"
        rows.append({"step": "dataqa", "user_text": q, "gold": None, "kind": "dataqa", "cat": "dataqa_price",
                     "expect": [f0(uniq["p"]), "جنيه"], "batch": 5, "source": "mega-v2",
                     "split": "mega-a" if got % 2 == 0 else "mega-b", "gen": "dataqa", "typo": [], "mode": "price"})
        got += 1
    # spec rows
    got = 0
    for x in pool:
        if got >= n_spec: break
        x2, num, uniq = pick_laptop([x])
        if not x2 or x2["t"] in used: continue
        used.add(x2["t"])
        q = f"مواصفات {x2.get('b','')} {num}"
        rows.append({"step": "dataqa", "user_text": q, "gold": None, "kind": "dataqa", "cat": "dataqa_spec",
                     "expect": [f0(uniq["p"])], "batch": 5, "source": "mega-v2",
                     "split": "mega-a" if got % 2 == 0 else "mega-b", "gen": "dataqa", "typo": [], "mode": "spec"})
        got += 1
    # compare rows
    got = 0
    tries = 0
    while got < n_cmp and tries < 400:
        tries += 1
        a = rng.choice(L); b = rng.choice(L)
        if a.get("b") == b.get("b"): continue
        na, nb = num_of(a["t"]), num_of(b["t"])
        if not na or not nb or na[0] == nb[0]: continue
        ca = [y for y in L if y.get("b") == a.get("b") and na[0] in y["t"]]
        cb = [y for y in L if y.get("b") == b.get("b") and nb[0] in y["t"]]
        if len(ca) != 1 or len(cb) != 1: continue
        q = f"قارن بين {a.get('b','')} {na[0]} و {b.get('b','')} {nb[0]}"
        rows.append({"step": "dataqa", "user_text": q, "gold": None, "kind": "dataqa", "cat": "dataqa_cmp",
                     "expect": [f0(ca[0]["p"]), f0(cb[0]["p"])], "batch": 5, "source": "mega-v2",
                     "split": "mega-a" if got % 2 == 0 else "mega-b", "gen": "dataqa", "typo": [], "mode": "compare"})
        got += 1
    # cheapest-with-spec rows
    for i, ram in enumerate([8, 16, 16, 8, 32, 16, 8, 16, 32, 8][:n_cheap]):
        base = [y for y in L if str(y.get("r") or "0").isdigit() and int(y.get("r") or 0) >= ram]
        if not base: continue
        ch = min(base, key=lambda y: y["p"])
        rows.append({"step": "dataqa", "user_text": f"ارخص لابتوب {ram} جيجا رام", "gold": None, "kind": "dataqa",
                     "cat": "dataqa_cheap", "expect": [f0(ch["p"])], "batch": 5, "source": "mega-v2",
                     "split": "mega-a" if i % 2 == 0 else "mega-b", "gen": "dataqa", "typo": [], "mode": "cheapest"})
    # absent rows (model that does not exist in the data)
    for i, q in enumerate(["بكام لابتوب شبح 9999", "سعر dell 0000", "مواصفات lenovo 8888",
                           "بكام asus 7777", "سعر hp 6666", "بكام lenovo 5555",
                           "مواصفات acer 4444", "بكام dell 3333"][:n_absent]):
        rows.append({"step": "dataqa", "user_text": q, "gold": None, "kind": "dataqa", "cat": "dataqa_absent",
                     "expect": ["مش موجود في الداتا"], "batch": 5, "source": "mega-v2",
                     "split": "mega-a" if i % 2 == 0 else "mega-b", "gen": "dataqa", "typo": [], "mode": "absent"})
    return rows
