import sqlite3,csv,gzip,sys,datetime,os
day=sys.argv[1] if len(sys.argv)>1 else datetime.date.today().isoformat()
db=sqlite3.connect("laptops.db")
with gzip.open("data/listings.csv.gz","wt",newline="",encoding="utf-8") as f:
    w=csv.writer(f);cur=db.execute("select * from listings");w.writerow([c[0] for c in cur.description]);w.writerows(cur)
with gzip.open(f"data/prices/{day}.csv.gz","wt",newline="",encoding="utf-8") as f:
    w=csv.writer(f);cur=db.execute("select listing_id,price,compare_at,in_stock from prices where date=?",(day,));w.writerow(["listing_id","price","compare_at","in_stock"]);w.writerows(cur)
print("exported",day)
