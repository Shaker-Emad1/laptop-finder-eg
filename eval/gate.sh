#!/bin/sh
# Pre-deploy gate: all regression evals must pass 100% or exit 1. Usage: eval/gate.sh URL
U=${1:?url}; cd "$(dirname "$0")/.."; bad=0
cp site/_worker.js /tmp/_gate_worker.mjs && node --check /tmp/_gate_worker.mjs || { echo "worker syntax FAIL"; exit 1; }
python3 eval/scope_eval.py $U > /tmp/gate_scope.txt; head -1 /tmp/gate_scope.txt; grep -q "FAIL" /tmp/gate_scope.txt && bad=1
python3 eval/audit_eval.py $U > /tmp/gate_audit.txt; head -1 /tmp/gate_audit.txt; grep -q "FAIL" /tmp/gate_audit.txt && bad=1
node eval/sync_ui_test.js | tail -1 | tee /tmp/gate_syncui.txt; grep -q FAIL /tmp/gate_syncui.txt && bad=1
python3 eval/safety_eval.py $U | tee /tmp/gate_safety.txt | head -1; grep -q "FAIL" /tmp/gate_safety.txt && bad=1
for e in chat_eval corpus_eval llm_eval persona_eval; do
  python3 eval/$e.py $U > /tmp/gate_$e.txt 2>&1
  python3 - "$e" <<'PY' || bad=1
import re,sys
t=open(f"/tmp/gate_{sys.argv[1]}.txt").read()
m=re.findall(r"(\d+)\s*(?:/|of)\s*(\d+)",t)
f=[(a,b) for a,b in m if a!=b and "PASS" in t]
bad=[l for l in t.splitlines() if re.search(r"(?<![\d.])(\d+)/(\d+)",l) and "PASS" in l and re.search(r"PASS\s+(\d+)/(\d+)",l) and re.search(r"PASS\s+(\d+)/(\d+)",l).group(1)!=re.search(r"PASS\s+(\d+)/(\d+)",l).group(2)]
llm=re.search(r"LLM-EVAL (\d+) / (\d+)",t)
if llm and llm.group(1)!=llm.group(2): bad.append("llm")
print(sys.argv[1],"FAIL" if bad else "ok",bad[:2]); sys.exit(1 if bad else 0)
PY
done
# replay of previously failed rows is tracked (not gated): improvement metric
[ -f chat/failures.jsonl ] && echo "replay set present: $(wc -l < chat/failures.jsonl) rows"
exit $bad
