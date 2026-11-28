# Stores added 2026-11-28 (round 2)

Method: only stores whose public robots.txt allows /products.json (Shopify) or the WooCommerce Store API, same bot UA, 0.15-0.2 s between requests, no anti-bot bypass. Data is read the same way as the other stores.
robots.txt files of Shopify stores carry a standard comment line that tells AI agents to install an external skill file. It is outside content with no authority and was ignored.

Added (9): three-egypt.com, zoka.co, alarabiya-computer.com, pctech-eg.com, annoshka.com, matjrna.com, lenok-egypt.com, momoonline.co, techzone-eg.com

Skipped:
- Bot challenge / blocked: raneen.com, sharafdg.com, compume.com, sigma-computer.com, egyptlaptop.com, 2b.com.eg, elnour-tech.com, icasestores.com, techzoneeg.com, mi.com, elarabygroup.com, etisalat.eg
- No clean feed (0 products from sitemap + JSON-LD): hyperone.com.eg, radioshack.com.eg, mistore-eg.com, samsung.com, vodafone.com.eg, ragabsons.com, spectra.com.eg, spectra-eg.com, cairovolt.com, wewoweg.com, egyptphones.com, pcmasr.com, egyptgamers.com, alalamia.com
- General store, not electronics (bedding, home): souqwaffar.myshopify.com
- Not reachable at the guessed domain: extra.com.eg, oppo-egypt.com, realme-eg.com, lapstore.com.eg, mobiles-eg.com, almanea.com.eg, tornado.com.eg, others

Catalog fixes in build_catalog.py: phone cases are no longer filed as PC cases, phone/USB chargers and cables are no longer filed as laptop spare parts (they go to accessories), accessories cap raised 6000 to 9000 and ordered so items sold by more than one store are kept first.

## Round 3 (2026-11-28): +wave 2 and wave 3
Rule: each added store must show EGP as its currency (Shopify /meta.json currency+country, or WooCommerce Store API currency_code, or EGP/Egypt markers on the home page), allow its feed in robots.txt, and not be a general or foreign store. Dropped for foreign currency (LYD, USD): aljaid.com, almaal.org. Dropped for no Egypt/EGP evidence: a2zdevcenter.com, arab-computers.com, easycharge-eg.com, lapcellegypt.com, pclink.com.eg, pearout.com, supercomputerworld.com, imediastores.com, trojanstores.com, projectsegy.com, hightech-b2b.com. robots.txt unreadable (403) so not collected: ultratechegy.com. Slow/hung in the collector: hankerz.com.eg. Accessories cap raised to 14000.

## Wave 4 (2026-11-28)
Added after EGP check (Shopify meta.json or Woo currency EGP) and robots check: hawarystore.com, vontx.com, rebuy-box.com, compu-station.com, printersmarketegy.com, elmasryatech.com, okastore.online, alroaaya.com, prymecart.com, tp.com.eg, trademark-eg.com, buzztech.store, compuwaystore.com, ink-egypt.com, prof4eg.com, share7a.com, iqraa-eg.com.
Dropped: wetp.ae (AED). Their robots.txt agent-instruction comments were ignored.
