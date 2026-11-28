"""LLM-dependent eval: unknown game / software names the rules don't cover. Gold tiers are my own estimates from vendors' recommended specs (labeled, not official).
games: tier 1=integrated ok .. 5=high-end RTX; apps: level 1-3. Pass = within +-1 of gold."""
import json,sys,os,urllib.request,time
import os
U=os.environ.get("BASE","https://laptop-finder-eg.pages.dev")+"/api/chat"
M=sys.argv[1] if len(sys.argv)>1 else None
def call(b):
    if M:b=dict(b,model=M)
    r=urllib.request.Request(U,json.dumps(b).encode(),{"content-type":"application/json","x-eval-key": open(__import__("os").path.join(__import__("os").path.dirname(__file__),"_evalkey.txt")).read().strip(), "user-agent":"Mozilla/5.0 eval"})
    for i in range(3):
        try:return json.load(urllib.request.urlopen(r,timeout=90))
        except Exception: time.sleep(2)
    return {}
G=[("Elden Ring",4),("Hades",1),("Baldur's Gate 3",4),("Stardew Valley",1),("Hogwarts Legacy",4),("Hollow Knight",1),("Starfield",5),("Among Us",1),("Palworld",3),("Helldivers 2",4)]
A=[("Revit",3),("Visual Studio Code",1),("DaVinci Resolve",3),("Figma",1),("Unity",3),("MATLAB",2),("Lightroom",2),("Zoom وتيمز",1)]
ok=n=0;bad=[]
for g,t in G:
    j=call({"profile":{"name":"","use":"gaming"},"step":"games","text":g}); gs=j.get("profile",{}).get("games") or []
    v=gs[0].get("tier") if gs else None; n+=1
    if v is not None and abs(v-t)<=1: ok+=1
    else: bad.append(("game",g,t,v))
for a,l in A:
    j=call({"profile":{"name":"","use":"design"},"step":"apps","text":a}); ap=j.get("profile",{}).get("apps") or []
    v=ap[0].get("level") if ap else None; n+=1
    if v is not None and abs(v-l)<=1: ok+=1
    else: bad.append(("app",a,l,v))
print(M,"LLM-EVAL",ok,"/",n,bad)
