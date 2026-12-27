# Folio Studio · Vegan Food Product Development

An independent, 100% browser-local workspace built exclusively for **Vegan Food Product Development**. No accounts, API keys, build steps, or server uploads are required.

## Try it locally

1. Unzip `Folio_Studio_Vegan.zip`.
2. Run a local static server:
   `python3 -m http.server 8000 --bind 127.0.0.1 --directory app`
3. Open `http://127.0.0.1:8000/` in a current browser. Stop the server with `Ctrl+C`.

## 3 Vegan Food Product Development Workflows

Open **Templates** or **File → New design** to start from a structured intake form (each includes a 1-click **Load example** button):

### 1. Vegan Product Development Proposal (11 sections · 7 pages)
- **Sections 1–3:** Executive summary (product, opportunity, ask), Problem and opportunity, Product concept.
- **Sections 4–5:** Target market (blank market size notes unless entered — no fabricated stats), Ingredients & formulation (protein, fat, binders; **protein, B12, iron, calcium** targets; allergens).
- **Sections 6–7:** Development process, Production and supply, with **Packaging** and **Storage assumptions** tracked as separate rows and statuses.
- **Sections 8–9:** Regulations & safety (no unsupported medical/therapeutic claims), Marketing and sales plan.
- **Section 10:** Budget & timeline reusing Folio’s live-calculating pricing table, milestones, and optional expected revenue notes.
- **Section 11:** Risks, practical mitigations, payment schedule, and kickoff confirmation.

### 2. Company Vegan Product Portfolio (5 pages)
- **Cover & Overview:** Categories, product lines/variants, flavors & pack sizes, target market & channels.
- **Product Details Table:** Editable data table with stable column IDs (ingredients, nutrition, allergens, shelf life, packaging, price).
- **Performance Table & Linked Chart:** Sales, margin, market share, and lifecycle stage (`New` / `Growing` / `Mature` / `Declining`) left blank unless entered. Includes an illustrative example preset (`oat milk` original/chocolate, `cashew cheese` plain/herb, `chickpea nuggets`, and `soy-free yogurt` in pipeline) with zero invented sales statistics.
- **Innovation Pipeline:** New launches in development, existing products to improve, and products to discontinue.

### 3. Vegan Product Development Portfolio (Student Dossier · 6 pages)
- **Cover & Brief:** Design brief, market research, initial ideas, and chosen concept.
- **Recipe Trials & Changes:** Editable trial table with stable column IDs.
- **Sensory Testing Results:** Editable sensory table + linked Line/Bar chart.
- **Nutrition, Costing & Food Safety:** Protein/B12/iron/calcium targets, costing notes, and HACCP allergen controls.
- **Final Product, Packaging, Label & Evaluation:** Strengths (`What worked`) and improvements (`What to improve`).

## Hardened Client-Delivery Features

- **Optional Technical Appendix:** Add appendix pages from the toolbar or page menu with TSV/CSV paste, captioned photos, and linked Bar/Line/Donut charts.
- **Zero editor instructions on canvas/PDF:** Editor hints live strictly in the `#editorhint` bar above the canvas, tooltips, and dialogs.
- **Clean optional cover photo:** Add, replace, or remove a cover photo from the Page 1 toolbar. Omitting a photo exports a clean cover with no empty placeholder box.
- **Brief status integrity:** Blank fields never display a `Confirmed` badge; **“To be confirmed at kickoff”** appears only for `Open` items.
- **Stable column IDs & legacy migration:** Charts link by column ID (`labelColId`, `valueColIds`), survive deleting unselected columns or reordering (`←`/`→`), deduplicate `(unit)` labels, and auto-migrate older index-based `.folio` files on load/import.
- **Atomic photo captions:** Moving, resizing, replacing, duplicating, or deleting a photo updates or removes its caption atomically and remaps `captionFor` on `.folio` import.
- **PDF export preflight check:** Before exporting PDFs/images, Folio checks for broken chart links (removed source table, label column, or value column) and offers **Reconnect**, **Remove**, or **Export anyway (skip broken)**. Reconnect messages never appear inside client-facing PDFs.

## Storage, `.folio` Compatibility & Verification

- Autosaves locally in IndexedDB and `localStorage` for the current browser and origin.
- Export editable `.folio` backups via **File → Save project file**; older Folio Studio `.folio` files remain loadable and editable.
- Run portable unit tests with `node --test tests/*.test.cjs` (Node 18+).

## 8-Stage NPD Plan & 9 Category Testing Checklists

- **8-Stage NPD Plan (`NPD_PLAN_STAGES`):** Included as **Page 6** of every *Company Vegan Product Portfolio* and available via **Add 8-stage NPD Plan** on any proposal or portfolio. Covers `Idea generation`, `Screening`, `Concept testing`, `Business case`, `Prototyping`, `Testing`, `Scale-up`, and `Launch and review` verbatim, with **Owner**, **Deadline**, **Budget**, and **Pass/fail criteria** left blank until entered.
- **9 Vegan Category-Specific Testing Checklists (`VEGAN_CATEGORIES`):** Included as **Page 7** of every *Company Vegan Product Portfolio* (all 9 by default, or filtered via the intake checkboxes) and selectable across all 3 intake forms plus the **Add Category Testing Plan** button. Pairs common baseline fields (sensory, safety/micro, allergen controls, label review) with category-specific tests and a **shared-base focus strategy** note.
- **Food_Master Taxonomy Alignment:** Base ingredient/form labels align with the plant-only *Starter ingredients* taxonomy from `Food_Master.xlsx` (3,913 reference records across 15 collections; 396 curated plant-only ingredients across 18 sections and 10 forms). Inclusion does not verify safety, edibility, or dietary suitability.

## Full 8-Template Catalog (Vegan Food Product Development)

Filter tabs: **All** · **Proposals** · **Portfolios** · **Testing & Specs** · **Launch & Pitch**

1. **Vegan Product Development Proposal** (`Proposals`, 7 pages) — 11 structured sections with live fee table & status badges.
2. **Vegan Reformulation & Cost-Reduction Brief** (`Proposals`, 3 pages) — Ingredient Swap Matrix (blank cost deltas), validation checklist & live `$0` fee estimate.
3. **Company Vegan Product Portfolio** (`Portfolios`, 7 pages) — Catalog, Performance + linked chart, Innovation Pipeline, **8-Stage NPD Plan**, and **9 Vegan Category Testing Checklists**.
4. **Vegan Product Development Portfolio** (`Portfolios`, 6 pages) — Student dossier with recipe trials, sensory linked chart, HACCP, and evaluation.
5. **Sensory Evaluation Report** (`Testing & Specs`, 3 pages) — Study setup, blank Attribute & Hedonic Scoring table + linked Bar chart, observations & next steps.
6. **Shelf-Life & Stability Testing Plan** (`Testing & Specs`, 3 pages) — Stability Checkpoint Table (`T0`–`T4`, blank measurements), linked Line chart, release criteria & `Food_Master` disclaimer.
7. **Co-Manufacturer (Co-Man) RFP & Production Brief** (`Launch & Pitch`, 4 pages) — Processing/allergen requirements, Packaging & Quotation Checklist, NDA/timeline & contact block.
8. **Retail Buyer Sell Sheet** (`Launch & Pitch`, 2 pages) — Buyer-ready hero (clean without empty photo box), allergen/claim callouts, and blank commercial terms/UPC table.

## Two-Axis Template Picker & 13-Template Catalog

- **Workflow Tabs (9 tabs in order):** `All` · `Research & Planning` · `Proposals` · `Recipes & Formulation` · `Testing & Specs` · `Safety & Compliance` *(planned: HACCP Plan, Label & Claims Checklist, Vegan Certification Checklist)* · `Launch & Pitch` · `Portfolios` · `Graphics` *(planned: Packaging Mockup, Product Label, Social Media Post)*.
- **Food Category Dropdown (14 options):** `All / General`, `Dairy Alternatives`, `Meat & Seafood Alternatives`, `Beverages`, `Snacks`, `Ready Meals`, `Sauces, Dips & Spreads`, `Desserts`, `Breakfast Foods`, `Sports & Functional Foods`, `Baked Goods`, `Frozen`, `Chocolate`, `Fermented`. Selecting a category dynamically injects blank category-specific check rows into Testing & Specs templates (e.g., **Fermented** adds `pH` and `Culture activity / viability`).
- **5 Priority Templates Added (total: 13):**
  - `NPD Plan` (`Research & Planning`, 3p)
  - `Recipe Trial Log` (`Recipes & Formulation`, 3p)
  - `Costing Sheet` (`Recipes & Formulation`, 3p)
  - `Product Specification` (`Testing & Specs`, 3p)
  - `Nutrition & Allergen Sheet` (`Testing & Specs`, 2p)

## Custom Template Builder & Proposal Checklist (14 Built-In Templates)

- **Wrapped Category Pills (Zero Clipping / Zero Duplicates):** Removed the legacy desktop CSS `nth-child(4)` rule that masked `Recipes & Formulation` as `Graphics` and forced horizontal clipping. Exact 9 unique tabs: `All` · `Research & Planning` · `Proposals` · `Recipes & Formulation` · `Testing & Specs` · `Safety & Compliance` · `Launch & Pitch` · `Portfolios` · `My Templates`.
- **Proposal & Pre-Launch Checklist (`Proposals`, 3 pages):** 14th built-in template with the 8-row **Core Proposal Document Checklist** and 3-row **Supporting Documents & Pre-Launch Readiness** table (blank Status/Owner/Notes, stable `col.id`).
- **Build Custom Template from Scratch (`app/custom_builder.js`):** Accessible via **+ Create template from scratch** in the Templates panel and **File → New design**. Supports 5 section types (`Text section`, `Editable data table`, `Pricing / Fee table`, `Photo + Caption page`, `Checklist table`), reorder/remove, 2 quick-start loaders (*Core Proposal Checklist* & *Pre-Launch Readiness*), and browser-local persistence in `My Templates` (`localStorage`).

## Intro / Welcome Guide & 18-Template Catalog

- **In-App Intro / Welcome Page & 4-Tab Quick-Start Guide (`app/guide.js`):** Framed around *Vegan Food Product, Business & Project Proposals*. Opens on first visit (toggleable via **Show this guide on startup**, stored in `localStorage`) and reopens anytime via the **Guide** button in the top header. Includes 4 quick-start action cards and 4 guide tabs: *How It Works*, *Which Template to Pick*, *Tables, Photos & Charts*, and *Privacy & Client Delivery*.
- **4 Additional Proposal Templates (`app/proposals_extra.js` — `Proposals` now has 7, built-in total: 18):**
  1. `Vegan Funding / Grant Proposal` (4 pages) — Impact/market, milestone & evaluation table, live `$0.00` budget & governance.
  2. `Brand Partnership & Collaboration Proposal` (3 pages) — Partner roles/approval gates, live `$0.00` cost-share table, IP & mutual sign-off.
  3. `Vegan Food Business Plan & Feasibility Proposal` (4 pages) — Product line matrix, ops/supply/compliance readiness, live `$0.00` startup budget & risk matrix.
  4. `Pilot / Consulting Project Proposal` (3 pages) — Work plan/deliverables/dependencies, out-of-scope boundaries, live `$0.00` fees, 50/50 payment schedule & approval block.

## Paste Messy Notes → Auto-Draft (Zero-Key Smart Parser + Optional BYO Key)
Turn raw discovery-call notes, emails, or voice-memo transcripts directly into a structured, 7-page **Vegan Product Development Proposal** without leaving the browser:
- **Launch from 3 entry points:** the Welcome Guide hero button, the **Templates** sidebar header, or inside the **Vegan Product Development Proposal** intake dialog.
- **Zero-key local Smart Parser (default):** runs 100% client-side with zero API keys or servers (works immediately in incognito and on mobile). Includes 3 one-click sample call notes (*Melt-Ready Vegan Paneer*, *Reduced-Sugar Oat Protein Bar*, *Fermented Cashew Herb Cheese*).
- **Strict honesty / zero hallucination:** extracts confirmed facts (product, client, studio, contact email, food category, allergens, nutrition targets like protein/B12/iron/calcium, hedged `Assumed` vs. explicit `Confirmed` statuses), leaves unstated phase fees at `$0`, and flags missing details in **Open Questions / Missing Info**.
- **Optional Live AI Key (BYO):** expand the optional drawer to supply a Gemini or OpenAI key strictly in `sessionStorage` for the current tab session (never hardcoded, never written to `localStorage` or `.folio` exports), with automatic fallback to the local parser if a call fails.
- **Clean client handoff:** choose **Review in Proposal Form** or **Generate Proposal Draft Now**. Exported PDFs contain zero editor hints and zero AI debug badges.
