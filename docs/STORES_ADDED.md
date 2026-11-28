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
