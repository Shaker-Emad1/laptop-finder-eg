import re
GPU_NEAR=r"(rtx|gtx|geforce|radeon|quadro|nvidia|\bmx\s?\d|arc|vram|gddr|rx\s?\d|rtx\s?a?\d|graphics|كارت|كرت)"
OK={4,6,8,12,16,24,32,48,64,96,128}
def ram_gb(t):
    m=re.search(r"\b(\d)\s?x\s?(\d{1,2})\s?(?:GB|G)\b",t,re.I)
    if m and int(m.group(1))*int(m.group(2)) in OK: return int(m.group(1))*int(m.group(2))
    t=t.replace("\u2122","").replace("\u00ae","")
    c=[]
    for m in re.finditer(r"(\d{1,3})\s?(?:GB|G|جيجا\w*)\b",t,re.I):
        v=int(m.group(1))
        if v not in OK: continue
        after=t[m.end():m.end()+14].lower(); before=t[max(0,m.start()-18):m.start()].lower()
        if re.match(r"\s*(?:ssd|nvme|pcie|m\.2|hdd|هارد|vram|gddr|storage|سعة)",after): continue
        ramafter=re.match(r"\s*(?:ram|رام|ddr|lpddr)",after)
        if not ramafter and re.search(r"(ssd|nvme|hdd|storage|هارد|سعة|\d{4}|rtx|gtx|geforce|radeon|quadro|rx|mx|arc|a\d{4}|t\d{4}|p\d{4}|nvidia)\s*[-:]?\s*$",before): continue
        if re.match(r"\s*(?:gddr|vram)",after): continue
        s=0
        if re.match(r"\s*(?:ram|ddr|lpddr|unified|رام|\(\d)",after) or re.search(r"(ram|رام|memory|ذاكرة)\s*[-:]?\s*$",before): s=3
        elif re.match(r"\s*[,|\-–/·]",after) or True: s=1
        if re.match(r"\s*(?:\d?x?\s?)?(gddr|vram)",after): s=-1
        c.append((s,-m.start(),v))
    if not c: 
        m=re.search(r"(\d{1,3})\s?GB\s*\(\d+GBx\d\)",t,re.I)
        return int(m.group(1)) if m else None
    c.sort(reverse=True); return c[0][2]
