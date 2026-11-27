# Blocked / unreachable stores (from out/stores_v2.json, 2026-11-26 run)
123 stores checked; 7 blocked by a bot challenge, 5 unreachable; 53 reachable but gave 0 products with legitimate methods.
Policy: no anti-bot bypass, no CAPTCHA solving, no residential proxies. Jumia and Amazon.eg excluded by the owner's decision.

## Blocked (Cloudflare-style challenge on automated requests)
- alwesaam.tech
- elhamdstore.com
- esterad.com.eg
- i-techegypt.com
- itecheg.com
- itshop-eg.com
- pluslap.com

## Unreachable (no response at check time, retried daily)
- ik-tec.com
- lapstoreeg.com
- quality-egypt.com
- technoplaze-eg.com
- zasshope.com

## Reachable but 0 products extracted
- 2c.com.eg
- advancedcompu.com
- alexstore-eg.com
- amanstores.com
- aplus.eg
- applebuyegypt.com
- buy.com.eg
- cairosales.com
- corvant.cc
- deppsi.com
- desktop-electronics.com
- ecc-alex.com
- eg.labeb.com
- eg.megastorecomputer.com
- eg.opensooq.com
- egypttechnology.net
- elyounes.myeasyorders.com
- etcegy.com
- expresslaptop.com
- hitechegypt.com
- ictechdistribution.com
- iklinikstores.com
- intekstore.com
- kasrzero.net
- kaza.com.eg
- kolasaar.com
- lapstation.store
- laptecheg.com
- laptop-pro.com
- maxtch.com
- mega-tech-eg.com
- mobileshop.com.eg
- nileshopper.com
- olaps.net
- plutoeg.com
- priceteq.com
- prieq.com
- qualityeg.com
- ram-egypt.com
- raneen.com
- rashadtech.com
- raya-shop.com
- rayashop.com
- shop.halan.com
- sunlitesystems.com
- sysgot.com
- tajer-eg.com
- techstoreegypt.com
- thegate1.com
- tv-it.com
- wb.com.eg
- yojad.com
- zonetecheg.com

## Legitimate options per blocked store (none started without owner go-ahead)
1. Ask the store for a product feed or allow-listing of our identified bot (needs a public, non-personal project contact address from the owner).
2. Store's own affiliate/partner feed, if the store offers one.
3. Owner manually exports a price list the store shares.
4. Leave excluded and say so on the site. This is the current state.
Unreachable stores are retried automatically each day and join the data when they respond.

## 2B Egypt (2b.com.eg) - checked 2026-11-27
robots.txt and sitemap.xml return a Cloudflare "Attention Required" challenge (HTTP 403) to a plain, identified client. No public feed. We do not bypass it. Only a "search in 2B" link (no data pulled) is shown on product pages.

## Zero-product stores re-checked for phone sources (2026-11-27)
53 reachable stores probed (robots.txt, sitemap, schema.org JSON-LD on product pages), identified bot UA, 1 request/second/store, robots respected, no bypass.
- Allowed and usable (public sitemap + JSON-LD with prices): desktop-electronics.com, plutoeg.com, laptecheg.com, iklinikstores.com, buy.com.eg, zonetecheg.com and a few more. Now collected daily by collect_jsonld_phones.py (capped per store).
- robots.txt disallows crawling: expresslaptop.com, rashadtech.com (skipped).
- No robots.txt / no sitemap / error: applebuyegypt.com, etcegy.com, laptop-pro.com, mobileshop.com.eg, ram-egypt.com, sysgot.com, raneen.com (skipped).
- Aggregators, not stores (skipped): kolasaar.com, nileshopper.com, eg.labeb.com, eg.opensooq.com, shop.halan.com.
- Most of the others expose product sitemaps but their product URLs do not look like phones or carry no usable price in JSON-LD, so they give 0 phones.
Real yield today: +1 new priced phone offer (the rest were laptops/accessories filtered out, or phones without storage in the title, which we do not group). Honest ceiling: phone count barely moves from these stores.
