"""Context/compaction eval: 60-turn sessions. The profile is the compacted session memory; it must stay bounded, keep early facts, never fall back. Usage: longsession_eval.py URL"""
import sys, json, re, urllib.request, random
U = (sys.argv[1] if len(sys.argv) > 1 else "https://laptop-finder-eg.pages.dev") + "/api/chat"
H = {"content-type": "application/json", "x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent": "Mozilla/5.0 long-eval"}
FB = re.compile(r"مفهمتش|مش فاهم|sorry")
def post(b):
    for _ in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(U, json.dumps(b).encode(), H), timeout=60))
        except Exception: pass
    return {}
SIDE = ["عايز اعرف الفرق بين SSD و HDD", "ايه هو الـ RAM", "بكام ديل 5420", "نكتة", "شكرا", "تمام", "ممكن تساعدني", "هل الضمان سنة", "عايز ارخص", "ايه احسن كارت شاشة"]
tot_fb = 0; sizes = []; kept = 0; N = 12
for seed in range(N):
    random.seed(seed); prof = {"name": "x"}
    r = post({"profile": prof, "step": "device", "text": "لابتوب"}); prof = r.get("profile", prof)
    r = post({"profile": prof, "step": "use", "text": "برمجة"}); prof = r.get("profile", prof)
    first = {k: prof.get(k) for k in ("device", "use") if prof.get(k)}
    for t in range(60):
        txt = random.choice(SIDE); step = (r.get("next") or {}).get("key") or "budget"
        r = post({"profile": prof, "step": step, "text": txt})
        if FB.search(r.get("reply") or ""): tot_fb += 1
        prof = r.get("profile", prof)
    sizes.append(len(json.dumps(prof, ensure_ascii=False)))
    kept += all(prof.get(k) == v for k, v in first.items())
ok = tot_fb == 0 and max(sizes) < 6000 and kept == N
print(f"LONGSESSION-EVAL {U} sessions={N} turns={N*62} fallbacks={tot_fb} max_profile_bytes={max(sizes)} early_facts_kept={kept}/{N}  PASS {int(ok)}/1")
