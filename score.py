import sqlite3,re,sys,json
db=sqlite3.connect("laptops.db");db.row_factory=sqlite3.Row
def cpu_pts(cpu,gen,title):
    c=(cpu or "").lower();t=title.lower()
    if re.search(r"i[3579]|ryzen|celeron|pentium",c): pass
    elif re.search(r"apple|\bm[1-5]\b",c) or "macbook" in t: return 9.0,"Apple M-series"
    if "ultra" in c: n=re.search(r"ultra\s?([3579])",c);k=int(n.group(1)) if n else 5;return {3:5,5:7,7:8.5,9:9.5}.get(k,7),"Core Ultra "+str(k)
    m=re.search(r"i([3579])",c);r=re.search(r"ryzen\s?([3579])",c);cr=re.search(r"core\s?([3579])\s?\d{3}",c)
    base={3:4,5:6,7:8,9:9.5}
    if m or r or cr:
        k=int((m or r or cr).group(1));b=base[k]
        g=gen or (12 if cr else None)
        if m and g:
            b+= (-0.4*max(0,12-g)) if g<12 else 0
        elif r:
            n=re.search(r"ryzen\s?[3579]\s?(\d)",c)
            if n and int(n.group(1))<=4: b-=1.5
        return max(b,1),(m.group(0) if m else (r or cr).group(0))+(f" gen{g}" if g else "")
    if "celeron" in c or "pentium" in c: return 2,"Celeron/Pentium"
    return 4,"unknown CPU"
def gpu_pts(g):
    g=(g or "").upper();m=re.search(r"(\d{4})",g)
    if "RTX" in g and m: return {"40":8,"50":9,"30":7,"20":6}.get(m.group(1)[:2],7)
    if "GTX" in g: return 5
    if g: return 3
    return 0
NEEDS={
 "programming":dict(w=dict(cpu=.30,ram=.25,ssd=.15,screen=.05,value=.20,gpu=0.05),ram_min=16,ssd_min=512,desc="programming: CPU and RAM matter most; GPU barely"),
 "student":dict(w=dict(cpu=.20,ram=.15,ssd=.10,screen=.15,value=.35,gpu=0.05),ram_min=8,ssd_min=256,desc="student: value and portability first; enough CPU/RAM"),
}
def run(need,budget,allow_used=True,top=5):
    import statistics,collections
    N=NEEDS[need];W=N["w"];rows=[]
    grp=collections.defaultdict(list)
    allr=db.execute("select l.*,(select price from prices p where p.listing_id=l.id order by date desc limit 1) price from listings l").fetchall()
    gk=lambda r:(r["brand"],re.sub(r"\W","",(r["cpu"] or "").lower()),r["ram_gb"],r["storage"])
    for r in allr: grp[gk(r)].append(r["price"])
    def suspect(r):
        g=grp[gk(r)]
        return len(g)>=4 and r["price"]<0.45*statistics.median(g)
    for r in allr:
        if r["price"]>budget or not r["ram_gb"] or suspect(r) or r["price_flag"] or not r["age_known"]: continue
        if r["condition"] in("used","likely_used") and not allow_used: continue
        if not r["storage"]: continue
        st=r["storage"];sg=int(float(re.sub(r"\D","",st) or 0))*(1000 if "TB" in st else 1) if st else 0
        if sg<N["ssd_min"] or r["ram_gb"]<N["ram_min"]: continue
        if need=="student" and r["gpu"] and re.search(r"RTX\s?(4070|4080|4090|50)",r["gpu"]): continue
        cp,cn=cpu_pts(r["cpu"],r["cpu_gen"],r["title"])
        ram=min(r["ram_gb"],32)/32*10;ssd=min(sg,1024)/1024*10
        sc=r["screen_in"] or 15.6
        scp=10-abs(sc-14)*2.0 if need=="student" else 10-abs(sc-15)*1.2
        scp=max(scp,0)
        gp=gpu_pts(r["gpu"])
        if need=="student" and r["gpu"]: gp=-2
        rows.append(dict(r=r,cp=cp,cn=cn,ram=ram,ssd=ssd,scp=scp,gp=gp,sg=sg))
    if not rows: return []
    perf=[x["cp"]*.7+x["ram"]*.3 for x in rows]
    for x,pf in zip(rows,perf):
        x["perf"]=pf;x["vpp"]=pf/(x["r"]["price"]/10000)
    mv=max(x["vpp"] for x in rows)
    for x in rows:
        x["val"]=x["vpp"]/mv*10
        s=W["cpu"]*x["cp"]+W["ram"]*x["ram"]+W["ssd"]*x["ssd"]+W["screen"]*x["scp"]+W["value"]*x["val"]+W["gpu"]*max(x["gp"],0)
        if x["gp"]<0: s+=-0.3
        pen=0;why=[]
        c=x["r"]["condition"]
        if c in("used","likely_used"): pen=1.0;why.append("used/likely used (-1.0)")
        elif c=="imported_new": pen=0.3;why.append("imported US model, check warranty (-0.3)")
        x["score"]=round(s-pen,2);x["pen"]=why
    # merge duplicates by model_id: cheapest listing wins
    best={}
    for x in sorted(rows,key=lambda x:-x["score"]):
        k=x["r"]["model_id"]
        if k not in best or x["r"]["price"]<best[k]["r"]["price"]: best[k]=x
    res=sorted(best.values(),key=lambda x:-x["score"])[:top]
    return res
if __name__=="__main__":
    for need,b in(("programming",25000),("student",20000)):
        print(f"\n=== {need} <= {b} EGP ({NEEDS[need]['desc']}) ===")
        for i,x in enumerate(run(need,b),1):
            r=x["r"];n=db.execute("select count(distinct store),min(price),max(price) from listings l join prices p on p.listing_id=l.model_id where 0").fetchone() if 0 else None
            offers=db.execute("select l.store,p.price from listings l join prices p on p.listing_id=l.id where l.model_id=? and p.date=(select max(date) from prices where listing_id=l.id)",(r["model_id"],)).fetchall()
            print(f"{i}. {r['title'][:75]} | {r['price']:.0f} EGP @ {r['store']} | cond={r['condition']} | cpu {r['cpu']} ({x['cn']}) ram {r['ram_gb']} ssd {x['sg']}GB screen {r['screen_in']} gpu {r['gpu'] or '-'} | score {x['score']} [cpu {x['cp']:.1f} ram {x['ram']:.1f} ssd {x['ssd']:.1f} screen {x['scp']:.1f} value {x['val']:.1f}] {'; '.join(x['pen'])} | stores for this model: {len({o[0] for o in offers})}")
