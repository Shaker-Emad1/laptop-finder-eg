# Data sources and licenses
Updated 2026-11-26. Rule: only public, legitimate sources. Nothing copied from competitors.

| Source | What we use | License / terms | Status |
|---|---|---|---|
| Egyptian store feeds (Shopify products.json, WooCommerce Store API, JSON-LD, sitemaps) | public prices, titles, stock, links | public pages, robots.txt respected, identified bot, rate limited; we link back to the store | in use |
| Wikidata (smartphone models, Q19723451) | names, manufacturer, OS, some release dates/chipset | CC0 https://www.wikidata.org/wiki/Wikidata:Copyright | in use: data/phones/wikidata_phones.csv.gz |
| GSMArena and similar spec sites | none | terms forbid copying without written permission https://www.gsmarena.com/m/terms.php3 | NOT used |
| Kaggle phone datasets | none yet | license must be CC0/CC-BY/ODbL on the dataset page, and not scraped from a restricted site | pending license check |
| Jumia | none | robots.txt needs an identified bot with a project contact; contact not decided | excluded |
| Noon, Jumia JForce, Amazon.eg | none | affiliate link programs, not data feeds | not data |

## Chat datasets: license review (2026-11-26)
Used:
- PCGameBenchmarks game requirements + estimated FPS (https://github.com/emilioagustin83/pc-game-fps-dataset): CC BY 4.0, attribution required (shown in site footer). Used for game -> GPU need (1080p high FPS >= 60 on reference desktop GPUs; laptop GPUs are slower, so this is approximate). 16,623 games in site/games.json.
- Wikidata smartphone items: CC0.
Accepted, not integrated yet:
- Omar-youssef/English-Egyptian-Arabic-Translation (Hugging Face): Apache-2.0, 9.11k rows. Candidate for style/phrase bank.
Rejected:
- fr3on/egyptian-dialogue: declares CC BY 4.0 but the text comes from TV-series subtitles (copyright of the underlying text unclear).
- 4factors/arabic-egyptian-sample: CC BY-NC 4.0 (non-commercial).
- UBC-NLP/alexandria: license not stated on the page we could read.
- Kaggle laptop datasets (several): license text not retrievable (Kaggle page errors), so unverified, skipped. Our own store data is used instead.
- GSMArena: terms forbid copying.

## Coverage expansion (2026-11-26)
- Software/faculty tables: hand-written from typical curricula and vendors' recommended specs (no third-party dataset copied). Approximate; marked as such in the UI.
- Screen size inference: rule-based from public model-naming conventions (Dell/HP/Lenovo/Apple); flagged `sci=1` and shown with "≈".

## Front-end libraries and assets (self-hosted in site/vendor and site/fonts)
- GSAP 3.15 + ScrollTrigger: GSAP "Standard no-charge license" (https://gsap.com/standard-license), free for this use. Lazy-loaded, ~46KB gzip.
- Lenis 1.3: MIT, ~6KB gzip, desktop pointer devices only.
- @formkit/auto-animate 0.11: MIT, ~4KB gzip (vendored, not yet wired).
- Lucide icons (lucide-static 1.81): ISC. Only ~45 icons inlined as an SVG sprite (about 10KB).
- Readex Pro (Fontsource): SIL OFL 1.1. 4 woff2 subsets, ~50KB, font-display swap.
- Not used: lottie / dotLottie (WASM runtime is heavy for cheap phones; SVG + CSS used instead).

## Photos (home category tiles)
All from Wikimedia Commons, resized to WebP 720px. License checked on each file page.
- img-laptop: "Laptop on a neat desk (Unsplash)", Norbert Levajsics, CC0 - https://commons.wikimedia.org/wiki/File:Laptop_on_a_neat_desk_(Unsplash).jpg
- img-phone: "Smartphone display screen", Skitterphoto, CC0 - https://commons.wikimedia.org/wiki/File:Smartphone_display_screen.jpg
- img-tablet: "Hybrid tablet (Unsplash)", Marius Masalar, CC0 - https://commons.wikimedia.org/wiki/File:Hybrid_tablet_(Unsplash).jpg
- img-ram: "Samsung-1GB-DDR2-Laptop-RAM", Evan-Amos, public domain - https://commons.wikimedia.org/wiki/File:Samsung-1GB-DDR2-Laptop-RAM.jpg
- img-acc: "Headphones and smartphone (Unsplash)", wu yi, CC0 - https://commons.wikimedia.org/wiki/File:Headphones_and_smartphone_(Unsplash).jpg

## Design resources reviewed (shared by the user, from misaraadel.github.io/free/sites)
- unDraw (undraw.co/license): free for commercial use, no attribution, but forbids scraping/automated download and redistribution as packs. Not used (the hero art is our own SVG; manual download only if the user chooses an illustration).
- fffuel.co: free for personal/commercial use without attribution unless noted, per third-party summaries (its own license page was not reachable by our fetcher). We drew our own wave SVG instead, nothing copied.
- Uiverse (github.com/uiverse-io/galaxy): MIT. Not copied; the button shine effect is our own CSS.
- Coolors / Fontpair: generators/pairing guides, no assets used. Fonts stay Readex Pro (OFL), self-hosted.
- Applied from the shared list: Uiverse "Toggle-switches/Galahhad_tame-moth-5" (MIT, Uiverse.io by Galahhad), recolored, as the dark/light switch (repo LICENSE checked: MIT). Alexandria font (OFL 1.1, Google Fonts, github.com/Gue3bara/Alexandria) self-hosted as woff subset (Arabic+Latin) for headings, picked from the Fontpair/Google Fonts idea of heading+body pairs (Readex Pro stays for body). Hero wave: our own SVG.

### What we learned from the design references (applied as patterns, own code)
- Coolors: a palette is 5 tokens with fixed roles (deep, base, mist, warm neutral, accent). We keep roles constant across themes (--c1..--c5) and remap values for dark, instead of inverting colors.
- Fontpair: one display face for headings plus one text face, contrast in weight not in style. Alexandria 600/800 headings, Readex Pro body.
- fffuel: waves are 1-2 layered paths at different opacity, anchored to the bottom of a container and tinted by the accent. We use CSS masks so one path follows the theme color.
- Uiverse: buttons feel good through a short hover sweep, a press scale and a focus ring. We implemented those once as shared rules (.btn/.chip/.fchip) and kept reduced-motion off.
- unDraw: spot illustration recolored to the primary color. We use own inline SVGs (currentColor) instead because their terms forbid automated download.

## Shop-style preview (branch deploy "preview", not the live site)
Layout patterns studied (public UX conventions, nothing copied): sticky header with a wide search bar, category strip, trust strip, banner + promo tiles, horizontal deal rows, price-first cards with real discount badges (only when the store lists a higher original price, capped at 35% to avoid junk compare-at prices), filter sidebar / mobile bottom sheet, buy box with store offers, recently viewed, similar products. No ratings or invented numbers. Libraries used: @formkit/auto-animate (MIT, 4KB) on grids; own IntersectionObserver reveal. Rejected for weight: GSAP/ScrollTrigger (46KB), Lenis, Swiper, Lottie, three.js/particles.

## Preview redesign pass 2 (picked from the shared sites)
- coolors.co: palette https://coolors.co/palette/264653-2a9d8f-e9c46a-f4a261-e76f51 (colors are not copyrightable; page fetched). Used as brand #264653, accent #2a9d8f, sun #e9c46a, sand #f4a261, deal #e76f51.
- fontpair.co: browsed its listing; took the idea "Space Grotesk" headline pair (Space Grotesk + a calm body). No Arabic in those pairs, so Space Grotesk 700 (OFL, @fontsource v5.3.0) is used only for Latin letters/digits/prices, over Alexandria (Arabic headings) and Readex (body).
- fffuel style: own blob path (hand-written SVG, organic blob like fffuel's blob generator); no fffuel file used.
- unDraw: not used. License forbids automated download and I did not manually fetch any file; the hero art is our own SVG drawing.

## Live switch
Live site switched to the shop-style design (light only) on approval. Rollback: git tag live-before-shop (old design with dark mode).

## Chat track (2026-11-27) — Egyptian/Arabic datasets (licenses verified via HuggingFace API dataset cards)
- kokojake/oasst2_egyptian_arabic_convs — Apache-2.0 (verified, HF API license tag). 2,517 real Egyptian-Arabic conversations (user/model turns), subset of OpenAssistant OASST2. Used for: phrase bank (eval generation, few-shot tone examples). https://huggingface.co/datasets/kokojake/oasst2_egyptian_arabic_convs
- Omar-youssef/English-Egyptian-Arabic-Translation — Apache-2.0 (verified, HF API license tag). 9,108 EN→Egyptian-Arabic pairs. Used for: casual Egyptian phrasing variety in the phrase bank. https://huggingface.co/datasets/Omar-youssef/English-Egyptian-Arabic-Translation
- lihwak74/egyptian-dialogue — CC-BY-4.0 (verified, HF API license tag). 3,457 Egyptian dialogue lines with English translations. Used for: phrase bank. Attribution: lihwak74/egyptian-dialogue on Hugging Face. https://huggingface.co/datasets/lihwak74/egyptian-dialogue
- REJECTED (license not verified or restricted): MBZUAI-Paris/Egyptian-SFT-Mixture (no license in card), Romiology/egyptian-v3-data (no license), ArSyra/arsyra-chatbot (CC-BY-NC-SA, non-commercial restriction), kokojake/lmsys_egyptian_arabic_convs (no license), 4factors/arabic-egyptian-sample (CC-BY-NC).
- Real site phrasings: from our own LOGS KV (anonymized, no names), used in eval/chat_eval.py.

## Chat training corpus (2026-11-27)
- chat/train_qa_30k.jsonl: 30,000 user-style rows, each tagged by source. Built by chat/build_corpus.py (deterministic, seeded).
  - licensed: 11,587 rows (omar 9,108 + oasst2_egy 2,479, both Apache-2.0)
  - synthetic: 18,379 rows generated from our own flow tables (templates x values, Franco-Arabic, typo injection); gold labels known by construction. Now includes the mobile flow steps (device, mbrand, mstorage, mnet, mprio, mbudget).
  - real: 34 rows hand-labeled from our own LOGS KV phrasings (two pulls, 113 + 295 unclear entries reviewed)
  - split: 26,978 train / 3,022 eval (eval split drives eval/corpus_eval.py)
- site/retrieval_bank.json: 1,607 deduped [step, text, gold] triples from the corpus; the worker retrieves top-K similar real phrasings as few-shot examples in the option-mapping prompt.
- eval/corpus_eval.py: held-out accuracy over the eval split. Live before: 81.0%; after retrieval few-shot + fixes: 85.1% (same 168-row sample).

## Store badges
Store marks are third-party trademarks and no store offers a licensed logo pack, so the site shows our own generated monogram badges (first letter of the domain on a color derived from the domain). No store logos or favicons are copied.

## Phone page specs
chip/battery/camera/screen parsed from each store's own public product page (JSON-LD, meta description, spec table) by phone_specs_fetch.py / phone_specs_parse.py. robots.txt checked, 1.5s delay, own bot UA, one page per phone. Camera = highest MP figure mentioned (may be selfie). Apple battery not published by stores. Output: data/phones/page_specs.json.
