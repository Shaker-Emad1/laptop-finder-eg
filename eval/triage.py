"""Failure triage ('subagent' for analysis): clusters chat/failures.jsonl by cat/gen/typo class so fixes target the biggest cause first."""
import json, collections
rows = [json.loads(l) for l in open("chat/failures.jsonl")]
c = collections.Counter((r.get("gen", "old"), r.get("mut") or r.get("typo") or r.get("cat")) for r in rows)
print("failures:", len(rows))
for (g, k), n in c.most_common(12): print(f"  {n:4d}  gen={g} class={k}")
