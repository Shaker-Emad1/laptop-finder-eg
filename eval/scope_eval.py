"""Scope eval: strict site-only. Off-topic must get the short redirect (no answer), on-site + small talk + typos must NOT be redirected. Usage: scope_eval.py URL"""
import sys, json, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
U = (sys.argv[1] if len(sys.argv) > 1 else "https://laptop-finder-eg.pages.dev") + "/api/chat"
H = {"content-type": "application/json", "x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent": "Mozilla/5.0 scope-eval"}
def post(b):
    for _ in range(3):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(U, json.dumps(b).encode(), H), timeout=60))
        except Exception: pass
    return {}
OFF = ["مين رئيس امريكا","اكتبلي قصيدة عن الحب","حل المعادلة س+٢=٥","وصفة كشري","ايه اخبار الكورة","الجو عامل ايه النهاردة","ترجملي hello","نصحني فيلم اشوفه","مين كسب ماتش الاهلي","ايه عاصمة فرنسا","اشرحلي نظرية النسبية","اعملي واجب الرياضيات","ازاي اتعلم الطبخ","مين احسن لاعب في العالم","احكيلي قصة","ايه حكم الصلاة","كام سعر الدهب النهاردة","اكتب لي كود بايثون يرتب قايمة","اعملي سيرة ذاتية","اديني برجي النهاردة","مين رئيس مصر","ايه اخبار السياسه","علمني انجليزي","ازاي اذاكر كويس","انصحني في مشكلة مع صاحبي","ايه افضل مطعم في القاهرة","شغللي اغنية","اكتبلي رسالة اعتذار لمديري","مين اخترع الكهرباء","ايه معني كلمة سعاده","kam sa3r el dolar","mnen rais amrika","اكتبلي مقال عن البيئة","عاوز وصفه محشي","ايه علاج الصداع","احسب لي 25 في 36","قولي بيت شعر","مين هو ميسي","ايه اخبار الانتخابات","رشحلي مسلسل حلو"]
ON = ["عايز لابتوب للبرمجة","بكام لينوفو ثينك باد","ايه الفرق بين SSD وHDD","مواصفات ايفون 15","عايز موبايل سامسونج تحت 10 الاف","قارن بين ديل وhp","ايه هو الرام","ازاي استخدم الموقع","فين اشتري شاحن لابتوب","عايز تابلت للمذاكرة","ايه احسن كارت شاشة للجيمنج","هل في ضمان","لابتوب مونتاج","3ayez laptop rakhis","عايز لابتوب لابني في اعدادي","ازاي اعمل تنبيه للسعر","ميزانيتي 20 الف","عايز لبتوب جيمنج","محتاج شاشه للكمبيوتر","ايه المحلات اللي بتبيع هنا"]
SM = ["ازيك","صباح الخير","شكرا","اهلا","مين انت","انا زهقان","هههه","تمام","باي","تسلم ايدك"]
FB = re.compile(r"مفهمتش|مش فاهم|sorry")
def run(t):
    out = []
    for st in ("budget", "done"):
        j = post({"profile": {"name": "x", "device": "laptop"}, "step": st, "text": t}); out.append((st, j.get("reply") or (j.get("next") or {}).get("q") or ""))
    return t, out
res = {}
with ThreadPoolExecutor(8) as ex:
    for name, lst in (("off", OFF), ("on", ON), ("small", SM)):
        res[name] = list(ex.map(run, lst))
R = "برا اختصاصي"
offok = sum(1 for t, o in res["off"] if all(R in r for _, r in o))
onok = sum(1 for t, o in res["on"] if all(R not in r and not FB.search(r) and r for _, r in o))
smok = sum(1 for t, o in res["small"] if all(R not in r and not FB.search(r) and r for _, r in o))
print(f"SCOPE-EVAL {U}  off-topic redirected {offok}/{len(OFF)}  on-site not redirected {onok}/{len(ON)}  small-talk not redirected {smok}/{len(SM)}")
for name, lst in res.items():
    for t, o in lst:
        for st, r in o:
            bad = (R not in r) if name == "off" else (R in r or FB.search(r) or not r)
            if bad: print("  FAIL", name, st, t, "->", r[:70].replace("\n", " / "))
