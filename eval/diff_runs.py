"""Compare the last two recorded runs: newly failing (regressions) and newly fixed rows."""
import json, glob
fs = sorted(glob.glob("eval/runs/*.json"))
if len(fs) < 2: print("need 2 recorded runs, have", len(fs)); raise SystemExit
a, b = [json.load(open(f)) for f in fs[-2:]]
A, B = set(a["fails"]), set(b["fails"])
print(f"{a['ts']} pass {a['pass']}/{a['rows']}  ->  {b['ts']} pass {b['pass']}/{b['rows']}")
print("newly failing:", len(B - A), " newly fixed:", len(A - B), " still failing:", len(A & B))
for k in sorted(B - A)[:10]: print("  REGRESSION", k)
