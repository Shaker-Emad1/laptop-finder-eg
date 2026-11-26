#!/usr/bin/env python3
"""Fresh held-out test rows for the chat flow - NEW phrasings not present in
chat/build_corpus.py templates. Never merged into the training corpus.
Output: chat/heldout_fresh.jsonl  (kind=flow rows + side rows, golds by construction)"""
import json

R = []  # (step, text, gold)
def V(step, text, gold): R.append({"step": step, "user_text": text, "gold": gold, "kind": "flow", "source": "heldout-fresh", "split": "heldout"})
def S(text): R.append({"step": "side", "user_text": text, "gold": None, "kind": "flow", "source": "heldout-fresh", "split": "heldout"})

# device (10)
for t, g in [("ممكن موبايل لو سمحت", "phone"), ("هاتف محمول", "phone"), ("محتاج موبايل ضروري", "phone"),
             ("لاب توب لو تكرمت", "laptop"), ("عايزة لابتوب للجامعة", "laptop"), ("3ayza mobile", "phone"),
             ("law sm7t laptop", "laptop"), ("موبيل حديث", "phone"), ("بدور على تليفون", "phone"), ("نوتبوك", "laptop")]:
    V("device", t, g)
# use (16)
for t, g in [("هشتغل جرافيك ومونتاج", "design"), ("طالب في ثانوية عامة", "student"), ("بكتب كود بايثون", "code"),
             ("للعب و بس", "gaming"), ("شغل اونلاين واجتماعات", "office"), ("بذاكر محاسبة", "student"),
             ("مونتاج فيديوهات يوتيوب", "design"), ("برمجة تطبيقات", "code"), ("العاب اونلاين", "gaming"),
             ("افتح ايميلات واكسل", "office"), ("talib gam3a", "student"), ("برمجه ويب", "code"),
             ("مذاكرة بس ويوتيوب", "student"), ("تصاميم هندسية", "eng"), ("جيمز اونلاين", "gaming"), ("شغل محاسبة وورد", "office")]:
    V("use", t, g)
# use multi-intent (4)
V("use", "عايز لابتوب العاب روج بحدود 50 الف", {"use": "gaming", "budget": 50000, "brand": "asus"})
V("use", "طالب حاسبات ومعلومات ميزانيتي 25 الف", {"use": "student", "fac": "cs", "budget": 25000})
V("use", "بشتغل مونتاج وتصميم ميزانيتي 60 الف", {"use": "design", "budget": 60000})
V("use", "مبرمج ومحتاج ديل في حدود 40 الف", {"use": "code", "budget": 40000, "brand": "dell"})
# fac (12)
for t, g in [("صيدلة", "med"), ("طب اسنان", "med"), ("حقوق", "law"), ("تجارة انجليزي", "comm"),
             ("حاسبات ومعلومات", "cs"), ("علوم", "sci"), ("زراعة", "agri"), ("تمريض", "med"),
             ("هندسة مدني", "eng"), ("اداب", "law"), ("عمارة", "arch"), ("اعلام", "mass")]:
    V("fac", t, g)
# year (10)
for t, g in [("سنة تالتة", "3"), ("تانيه", "2"), ("رابعه", "4"), ("امتياز", "5"), ("لسه اولى", "1"),
             ("اخر سنة", "4"), ("ماجستير", "pg"), ("ثالثه", "3"), ("اولى", "1"), ("خامسة", "5")]:
    V("year", t, g)
# games (12)
for t, g in [("جتا 5", "GTA"), ("فورتنايت", "Fortnite"), ("روكيت ليج", "Rocket League"),
             ("apex legends", "Apex Legends"), ("ماينكرافت", "Minecraft"), ("اوفرواتش", "Overwatch"),
             ("كاونتر سترايك", "CS"), ("ليج اوف ليجندز", "League of Legends"), ("ببجي", "PUBG"),
             ("ريد ديد 2", "Red Dead Redemption"), ("الدن رينج", "Elden Ring"), ("فيفا 23", "FIFA")]:
    V("games", t, g)
# apps (14)
for t, g in [("اوتوكاد و ريفيت", "AutoCAD"), ("بريمير برو", "Premiere"), ("باور بي و اكسيل", "Power BI"),
             ("فيجما لوحدها", "Figma"), ("بايثون و جافا", "Python"), ("ماتلاب وسيميولينك", "MATLAB"),
             ("اس بي اس اس", "SPSS"), ("تيمز للاجتماعات", "Zoom"), ("فوتوشوب و لايتروم", "Photoshop"),
             ("سوليد وركس", "SolidWorks"), ("اندرويد ستوديو", "Android Studio"), ("اكسل و وورد", "Excel"),
             ("ويب ديفيلوبمنت", "Web"), ("يونيتي", "Unity")]:
    V("apps", t, g)
# screen (8)
for t, g in [("شاشة كبيرة", "s17"), ("17 بوصه", "s17"), ("صغيرة وخفيفة", "s13"), ("متوسطة كده", "s15"),
             ("مش فارق الحجم", "any"), ("15 انش", "s15"), ("هههههه", None), ("بقولك ايه انت", None)]:
    V("screen", t, g)
# carry (8)
for t, g in [("هشيله الجامعة يوميا", "yes"), ("لا ثابت في البيت", "no"), ("نادرا ما بتحرك بيه", "no"),
             ("ساعات ساعات", "some"), ("دايما معايا في الشنطة", "yes"), ("في البيت على طول", "no"),
             ("احيان بس", "some"), ("لا خالص ثابت", "no")]:
    V("carry", t, g)
# battery (8)
for t, g in [("لازم بطارية قوية", "yes"), ("عادي مش مهمة", "no"), ("مهمة جدا", "yes"),
             ("الشاحن هيبقى جنبي", "no"), ("اه مهمه", "yes"), ("مش فارقة خالص", "no"),
             ("مهم اوي الشحن", "yes"), ("مش قوي الاهمية", "no")]:
    V("battery", t, g)
# brand (10)
for t, g in [("لينوفو لو سمحت", "lenovo"), ("اتش بي", "hp"), ("روج", "asus"), ("نيترو", "acer"),
             ("مش فارقه معايا", "any"), ("عايز ماك", "apple"), ("ديل", "dell"), ("ايسر", "acer"),
             ("ههههه", None), ("بقولك ايه انت", None)]:
    V("brand", t, g)
# cond (8)
for t, g in [("جديد طبعا", "new"), ("مستعمل ينفع", "used"), ("زيرو بس", "new"), ("يوزد مستعمل", "used"),
             ("الاتنين ينفعوا", "any"), ("ولا يهمك", None), ("استيراد", "used"), ("بكر", "new")]:
    V("cond", t, g)
# budget (14)
for t, g in [("25000", 25000), ("بحدود 60 الف", 60000), ("30k", 30000), ("ميزانيتي 45 الف", 45000),
             ("معايا 50 الف", 50000), ("حوالي 35 الف", 35000), ("70000", 70000), ("19 الف", 19000),
             ("42 الف", 42000), ("150 الف", 150000), ("9000", 9000), ("مش عارف كام", None),
             ("55 الف", 55000), ("110000", 110000)]:
    V("budget", t, g)
# mobile steps
for t, g in [("شاومي", "xiaomi"), ("انفينكس", "infinix"), ("هونر", "honor"), ("فيفو", "vivo"),
             ("ايفون بس", "apple"), ("ريلمي", "realme"), ("مش فارق الماركة", "any"), ("سامسونج طبعا", "samsung")]:
    V("mbrand", t, g)
for t, g in [("256 جيجا", "256"), ("128", "128"), ("512", "512"), ("1 تيرا", "1024"),
             ("مش فارقة المساحة", "any"), ("64 جيجا تكفي", "64"), ("ههه", None), ("256 جيجا لو سمحت", "256")]:
    V("mstorage", t, g)
for t, g in [("5g طبعا", "5g"), ("لازم فايف جي", "5g"), ("لا مش شرط", "any"), ("4g يكفي", "any"),
             ("g5", "5g"), ("ايوه خمسة جي", "5g"), ("مش فارقة", "any"), ("مش مهمة", "any")]:
    V("mnet", t, g)
for t, g in [("كاميرا للتصوير", "camera"), ("ببجي و جيمينج", "gaming"), ("بطارية تعيش اليوم", "battery"),
             ("متوازن كده", "bal"), ("اصور فيديوهات", "camera"), ("العاب تقيلة", "gaming"),
             ("شحن يقعد", "battery"), ("كل حاجة مع بعض", "bal"), ("هههه", None), ("التصوير اهم", "camera")]:
    V("mprio", t, g)
for t, g in [("15000", 15000), ("20 الف", 20000), ("10k", 10000), ("بحدود 25 الف", 25000),
             ("ميزانيتي للموبايل 30 الف", 30000), ("8000 جنيه", 8000), ("6000", 6000), ("45000", 45000),
             ("مش عارف", None), ("50k", 50000), ("12 الف", 12000), ("35 الف", 35000)]:
    V("mbudget", t, g)
# side (6)
for t in ["عندكم ضمان؟", "التوصيل بياخد وقت قد ايه؟", "فين الفروع؟", "بتقسطوا؟", "فيه خصم للطلبة؟", "ايه طرق الدفع؟"]:
    S(t)

with open("chat/heldout_fresh.jsonl", "w", encoding="utf-8") as f:
    for r in R:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(R), "held-out rows written")
