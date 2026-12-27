'use strict'
// Exclusively Vegan Food Product Development workflows for Folio Studio.
// 100% browser-local: no accounts, API keys, or server uploads.
// Zero editor instructions on canvas/PDF. Zero invented stats or blank "Confirmed" badges.

const VEGAN_PROPOSAL_EXAMPLE = {
 studio: 'Botanica Plant R&D',
 client: 'Meadow & Roots Foods',
 contact: 'hello@meadowandroots.example',
 productName: 'Melt-Ready Vegan Paneer Cubes',
 category: 'Dairy Alternative / Culinary Cheese',
 stage: 'Benchtop development',
 executiveSummary: 'Develop a clean-label, plant-based paneer analogue that holds shape when seared yet softens harmoniously in simmering curries. Seeking R&D phase approval to advance 3 bench prototypes through sensory screening.',
 ask: 'Approve Phases 1–3 bench formulation budget and supply reference benchmark samples at kickoff.',
 problemOpportunity: 'Current vegan paneer options either crumble during stirring or remain rubbery and fail to soften in high-acid tomato gravies. Foodservice chefs and home cooks need a reliable dairy-free block that sears golden without breaking apart.',
 productConcept: 'Firm, sliceable 200 g vegan paneer block in Classic Unseasoned and Roasted Garlic & Fenugreek variants. Clean dairy-free chew, high-protein base, and neutral milky profile tailored for Indian curries, skewers, and wraps.',
 targetMarket: 'Vegans, flexitarians, lactose-intolerant households, and South Asian culinary buyers across natural retail and fast-casual foodservice.',
 marketSizeNotes: '',
 competitors: 'Commercial tofu blocks (absorb flavor well but lack cheese-like bite) and starch-heavy vegan paneer SKUs (soften unevenly or crumble when simmered).',
 proteinSources: 'Yellow pea protein isolate + chickpea flour base',
 fatSources: 'Refined coconut oil + cold-pressed sunflower oil blend',
 binderSources: 'Methylcellulose-free agar-konjac gel system with buffered calcium salts',
 nutritionGoals: '14 g protein per 100 g; fortified targets for Vitamin B12, iron, and calcium (exact levels confirmed during lab analysis).',
 allergens: 'Soy-free, dairy-free, peanut-free, tree-nut-free. Confirm shared-line controls at co-packer.',
 devProcess: '1. Desk & ingredient research → 2. Bench prototypes (3 concepts) → 3. Structured taste & cook-performance testing → 4. Preliminary ambient/chilled shelf-life screening (full validation quoted separately) → 5. Pilot scale-up handoff notes.',
 equipment: 'High-shear mixer, steam-jacketed kettle, block molds, blast chiller, vacuum sealer.',
 suppliers: 'North American pea protein and cold-pressed oil suppliers (spec sheets collected in Phase 1).',
 packaging: 'Vacuum-sealed recyclable barrier pouch with outer sleeve (200 g retail / 1 kg foodservice).',
 storage: '',
 mfgMethod: 'Hot emulsion homogenization, thermal set in molds, controlled chilling, dicing/vacuum packing.',
 foodSafety: 'Target pH and water activity controls established during Phase 1; thermal kill-step and chilled hold checkpoints.',
 labeling: 'Ingredient deck, allergen callouts, and nutrition panel draft notes for formal regulatory review.',
 veganCert: 'Plant-based verification / vegan certification pathway (e.g., third-party logo review outside base fee).',
 permittedClaims: 'Dairy-free, soy-free, plant-based protein claims subject to final lab verification. No medical or therapeutic claims.',
 pricing: '',
 salesChannels: 'Specialty natural grocery, South Asian markets, and direct foodservice distributors.',
 launchStrategy: 'Phased regional pilot with chef sampling kits followed by retail demo rollout after shelf-life validation.',
 milestones: 'Weeks 1–2: Discovery & feasibility · Weeks 3–6: Bench prototypes & sensory rounds · Weeks 7–8: Final formula handoff.',
 expectedRevenue: '',
 risks: '• Texture rubberiness or crumbling in simmering sauce → Screen dual hydrocolloid ratios under boil/sear tests.\n• High protein isolate cost → Model dual-source pea/chickpea blends against target COGS.\n• Weak repeat demand on unseasoned block → Pair Classic SKU with seasoned culinary format during consumer screening.',
 concepts: 3,
 rounds: 2,
 currency: '$',
 feeDiscovery: 1600,
 feeBench: 5200,
 feeHandoff: 1400,
 statuses: {
  executiveSummary: 'Confirmed',
  problemOpportunity: 'Confirmed',
  productConcept: 'Confirmed',
  targetMarket: 'Assumed',
  ingredients: 'Confirmed',
  devProcess: 'Confirmed',
  packaging: 'Confirmed',
  storage: 'Open',
  regulations: 'Assumed',
  marketing: 'Assumed',
  risks: 'Assumed'
 }
}

const COMPANY_PORTFOLIO_EXAMPLE = {
 company: 'GreenField Plant Foods',
 contact: 'portfolio@greenfieldplants.example',
 subtitle: 'Illustrative Example Portfolio — Replace blank metrics with verified company data',
 overview: 'Plant-based food company focused on everyday dairy alternatives, center-of-plate proteins, and soy-free cultured products for retail and foodservice buyers.',
 categories: 'Dairy alternatives (oat milk, cultured yogurt) · Cheese alternatives (cashew cheese) · Plant-based meat substitutes & snacks (chickpea nuggets).',
 linesVariants: '• Oat Milk: Original (1 L carton), Chocolate (1 L carton, 250 mL single-serve)\n• Cashew Cheese: Plain (150 g tub), Herb & Chive (150 g tub)\n• Chickpea Nuggets: Classic Crispy (300 g frozen box)',
 targetMarket: 'Flexitarian families, vegans, and dairy-avoiders shopping natural grocery, mainstream supermarkets, and campus/café foodservice.',
 productRows: [
  ['Oat Milk — Original', 'Dairy Alternative', 'Oats, water, rapeseed oil, sea salt', 'Protein, calcium, B12 (target)', 'Gluten-free oats opt.', 'Ambient / chilled after open', '1 L Tetra carton', ''],
  ['Oat Milk — Chocolate', 'Dairy Alternative', 'Oats, water, cocoa, cane sugar', 'Calcium, B12 (target)', 'Gluten-free oats opt.', 'Ambient / chilled after open', '1 L / 250 mL carton', ''],
  ['Cashew Cheese — Plain', 'Cheese Alternative', 'Cashews, water, cultures, sea salt', 'Plant fat & cultured base', 'Tree nuts (cashew)', 'Chilled (check lab spec)', '150 g recyclable tub', ''],
  ['Cashew Cheese — Herb', 'Cheese Alternative', 'Cashews, cultures, garlic, herbs', 'Plant fat & cultured base', 'Tree nuts (cashew)', 'Chilled (check lab spec)', '150 g recyclable tub', ''],
  ['Chickpea Nuggets', 'Meat Substitute', 'Chickpeas, pea protein, oat crumb', 'High protein, iron (target)', 'Check facility allergens', 'Frozen (check lab spec)', '300 g recyclable carton', '']
 ],
 performanceRows: [
  ['Oat Milk — Original', '', '', '', 'Mature'],
  ['Oat Milk — Chocolate', '', '', '', 'Growing'],
  ['Cashew Cheese — Plain', '', '', '', 'Mature'],
  ['Cashew Cheese — Herb', '', '', '', 'Growing'],
  ['Chickpea Nuggets', '', '', '', 'New']
 ],
 pipelineNew: '• Soy-Free Yogurt (oat/coconut cultured base; plain & vanilla prototypes in benchtop development)',
 pipelineImprove: '• Oat Milk — Chocolate: evaluate lower-sugar dispersion and cocoa suspension stability\n• Chickpea Nuggets: improve oven-baked crisp retention',
 pipelineDiscontinue: 'None designated for discontinuation.'
}

const STUDENT_PORTFOLIO_EXAMPLE = {
 studentName: 'Maya Patel',
 course: 'BSc Food Science & Product Innovation',
 institution: 'Culinary & Food Tech Institute',
 date: 'December 2026',
 productName: 'Roasted Chickpea & Herb Vegan Savoury Bites',
 briefSummary: 'Develop a soy-free, nut-free frozen savoury bite suitable for air-frying or baking with strong protein and micronutrient density.',
 marketResearch: 'Observation of retail freezer aisle showed heavy reliance on soy/wheat texturized protein and limited chickpea-forward savoury snacks with crisp exteriors.',
 initialIdeas: '1. Lentil-mushroom mini patties · 2. Roasted chickpea & herb bites (chosen) · 3. Pea-spinach baked croquettes.',
 chosenConcept: 'Roasted chickpea & herb bites using pea protein binding, cold-pressed sunflower oil, and gluten-free oat crumb coating for balanced bite and golden crust.',
 trialRows: [
  ['Trial 1', 'Base chickpea + oat flour', 'Chickpea / sunflower / none', 'Crumbled after baking', 'Add hydrocolloid binder'],
  ['Trial 2', 'Added pea protein + flax gel', 'Chickpea + pea / sunflower / flax', 'Held shape; slightly dense', 'Reduce flour 8%, adjust moisture'],
  ['Final', 'Balanced hydration + coarse crumb', 'Chickpea + pea / sunflower / flax', 'Crisp crust, moist interior', 'Proceed to sensory panel']
 ],
 sensoryRows: [
  ['Appearance', '4.2', '3.1', '3.8', '4.3'],
  ['Aroma', '4.0', '3.6', '3.9', '4.2'],
  ['Flavor', '4.2', '3.4', '4.0', '4.4'],
  ['Texture', '4.2', '2.5', '3.6', '4.1'],
  ['Overall', '4.2', '3.0', '3.8', '4.3']
 ],
 nutrition: 'Working targets per 100 g: protein, iron, calcium, and fortified B12 review (verify with accredited lab analysis before label claims).',
 costing: '',
 foodSafety: 'HACCP checkpoints: raw legume inspection → cooked internal temp control → rapid blast chilling → allergen segregation (soy/nut/dairy-free).',
 finalProduct: '240 g frozen retail pouch with air-fry & oven instructions, ingredient deck, allergen callout, and storage guidance.',
 evalWorked: 'Adding a small pea protein fraction alongside ground flax gel resolved crumbling without relying on methylcellulose or soy.',
 evalImprove: 'Evaluate crispness after 10 minutes cooling, collect broader consumer n-count sensory scores, and run formal shelf-life moisture testing.'
}

// Helper: clean status badge pair (never renders Confirmed on blank fields!)
function vBadge(s, x, y) {
 if (!s) return []
 const fg = s === 'Confirmed' ? '#173d33' : (s === 'Assumed' ? '#8a6219' : '#b84b26')
 const bg = s === 'Confirmed' ? '#e7efe9' : (s === 'Assumed' ? '#f7f1e3' : '#f6eae4')
 return [
  box(x, y, 108, 22, bg, { radius: 11 }),
  txt(s.toUpperCase(), x, y + 5, 108, 10.5, fg, 'DM Sans', { bold: true, align: 'center', spacing: 1 })
 ]
}

// Helper: vertical flow renderer for structured editorial section pages (zero overlap, zero clipping)
function vFlowPage(studio, kicker, title, intro, sections, theme = pine) {
 const items = []
 const startY = intro ? 174 : 150
 const maxY = 1018
 const presets = [
  { bodySize: 13.5, lineH: 1.38, topPad: 32, bottomPad: 15 },
  { bodySize: 12.6, lineH: 1.32, topPad: 29, bottomPad: 12 },
  { bodySize: 11.8, lineH: 1.28, topPad: 27, bottomPad: 10 },
  { bodySize: 11.0, lineH: 1.24, topPad: 25, bottomPad: 8 }
 ]
 let chosen = presets[presets.length - 1]
 let placed = []
 for (const pr of presets) {
  let y = startY
  const trial = []
  for (const sec of sections) {
   const lines = estimateWrappedLines(sec.value, 728, pr.bodySize)
   const rowH = pr.topPad + Math.ceil(lines * pr.bodySize * pr.lineH) + pr.bottomPad
   trial.push({ sec, y, rowH })
   y += rowH
  }
  chosen = pr; placed = trial
  if (y <= maxY) break
 }
 items.push(
  label(String(studio || 'VEGAN R&D STUDIO').toUpperCase(), 60, 48, 520, 13, theme),
  ...(kicker ? [label(kicker.toUpperCase(), 580, 48, 210, 13, orange)] : []),
  head(title, 57, 78, 730, 44, theme)
 )
 if (intro) items.push(txt(intro, 60, 134, 730, 13.5, '#5d665e', 'DM Sans', { line: 1.32 }))
 for (const { sec, y } of placed) {
  items.push(
   rule(60, y, 730, '#e0dcd2', 1),
   bold(sec.heading, 60, y + 8, 595, Math.max(13, chosen.bodySize + 1.5), theme),
   ...vBadge(sec.status, 682, y + 5),
   txt(sec.value, 60, y + chosen.topPad, 728, chosen.bodySize, '#242824', 'DM Sans', { line: chosen.lineH })
  )
 }
 items.push(txt('Status legend: Confirmed = agreed · Assumed = working basis · Open = decision needed', 60, 1034, 730, 11.5, '#6a7068', 'DM Sans', { italic: true }))
 const p = page(white, ...items)
 p.items[0].binding = 'studio'
 return p
}

// Resolve a field value strictly without inventing data or showing Confirmed on blanks.
function vResolveRow(heading, rawValue, rawStatus, alwaysShow = false) {
 const s = NPF_STATUSES.includes(rawStatus) ? rawStatus : null
 const v = String(rawValue || '').trim()
 if (!v) {
  if (s === 'Open') return { heading, value: 'To be confirmed at kickoff', status: 'Open' }
  if (!alwaysShow) return null
  return { heading, value: 'Not provided', status: s === 'Assumed' ? 'Assumed' : null }
 }
 return { heading, value: v, status: s || 'Confirmed' }
}

// Helper: clean editorial cover with NO placeholder box when coverPhotoSrc is absent
function vCoverPage({ studio, kicker, mainTitle, productTitle, subtitle, preparedLabel, recipient, contact, coverPhotoSrc }) {
 const hasPhoto = !!(typeof coverPhotoSrc === 'string' && coverPhotoSrc.trim())
 const tSize = productTitle.length > 36 ? 27 : 33
 const pLines = estimateWrappedLines(productTitle, 720, tSize)
 const subY = 368 + Math.ceil(pLines * tSize * 1.18) + 12
 const items = [
  box(0, 0, 850, 500, pine),
  box(0, 496, 850, 8, '#c5a46d'),
  label(String(studio || 'VEGAN R&D STUDIO').toUpperCase(), 62, 60, 720, 16, '#c5d2c5'),
  ...(kicker ? [label(kicker.toUpperCase(), 62, 92, 720, 12.5, '#f2d3a8')] : []),
  txt(mainTitle, 58, 146, 730, 70, white, 'Lora', { spacing: -2.2, line: 1.08 }),
  rule(62, 344, 74, orange, 4),
  txt(productTitle, 62, 368, 720, tSize, '#f5ebd6', 'DM Sans', { bold: true, spacing: -0.4, line: 1.18 }),
  txt(subtitle, 62, subY, 720, 17, '#d6ded4', 'DM Sans'),
  label(preparedLabel, 62, 566, hasPhoto ? 440 : 728, 14, pine),
  head(recipient, 59, 598, hasPhoto ? 445 : 728, 42, pine)
 ]
 if (hasPhoto) items.push(pic(coverPhotoSrc.trim(), 530, 558, 260, 220, { radius: 8, coverPhoto: true }))
 items.push(
  rule(62, 830, 728, pine, 1.5),
  txt('Prepared by ' + studio, 62, 868, 728, 20, pine),
  txt('Contact: ' + contact, 62, 908, 728, 19, pine),
  txt(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 62, 954, 728, 14, '#6a7068', 'DM Sans')
 )
 const p = page(sand, ...items)
 const studioEl = p.items.find(it => it.type === 'text' && it.text === String(studio || 'VEGAN R&D STUDIO').toUpperCase())
 const clientEl = p.items.find(it => it.type === 'text' && it.text === recipient)
 const prepEl = p.items.find(it => it.type === 'text' && it.text.startsWith('Prepared by '))
 const contactEl = p.items.find(it => it.type === 'text' && it.text.startsWith('Contact: '))
 if (studioEl) studioEl.binding = 'studio'
 if (clientEl) clientEl.binding = 'client'
 if (prepEl) prepEl.binding = 'prepared'
 if (contactEl) contactEl.binding = 'contact'
 return p
}


// =========================================================================
// 8-STAGE NEW PRODUCT DEVELOPMENT (NPD) PLAN (verbatim stages; blank owner/deadline/budget/criteria)
// =========================================================================
const NPD_PLAN_STAGES = [
 ['Idea generation', 'Study trends, customer complaints and competitors', 'List of ideas'],
 ['Screening', 'Score ideas on demand, cost and feasibility', '2–3 shortlisted ideas'],
 ['Concept testing', 'Get feedback from target customers', 'Chosen concept'],
 ['Business case', 'Estimate costs, price and sales', 'Go/no-go decision'],
 ['Prototyping', 'Run recipe trials', 'Working recipe'],
 ['Testing', 'Test taste, safety, shelf life and nutrition', 'Final specification'],
 ['Scale-up', 'Trial production, packaging and labels', 'Production-ready product'],
 ['Launch and review', 'Sell, track results and improve', 'Sales and feedback report']
]

// =========================================================================
// 9 VEGAN CATEGORY-SPECIFIC TESTING CHECKLISTS (aligned with Food_Master Starter ingredients taxonomy)
// =========================================================================
const VEGAN_CATEGORIES = [
 { name: 'Dairy alternatives', examples: 'Almond milk, cashew cheese', tests: 'Separation, creaminess, melt, calcium and B12 fortification', baseForm: 'Nuts and seeds / Grains · Kernel or seed' },
 { name: 'Meat and seafood alternatives', examples: 'Soy burger, carrot "smoked salmon"', tests: 'Texture, juiciness, protein content, safe storage', baseForm: 'Pulses / Flours and starches · Milled / Fresh' },
 { name: 'Beverages', examples: 'Oat latte, fruit smoothie', tests: 'Sweetness, sediment, pasteurisation, shelf life', baseForm: 'Grains / Fruit · Grain / Fresh' },
 { name: 'Snacks', examples: 'Roasted chickpeas, kale chips', tests: 'Crunch, moisture, rancidity', baseForm: 'Pulses / Leaf vegetables · Dried / Leaf' },
 { name: 'Ready meals', examples: 'Lentil curry with rice', tests: 'Reheating, portion size, cooling and storage safety', baseForm: 'Pulses / Grains / Spices · Dried / Whole ingredient' },
 { name: 'Sauces, dips and spreads', examples: 'Hummus, vegan mayo', tests: 'pH, emulsion stability, mould growth', baseForm: 'Pulses / Oils / Aromatics · Oil / Dried' },
 { name: 'Desserts', examples: 'Coconut ice cream, chia pudding', tests: 'Mouthfeel, melting, sweetness', baseForm: 'Nuts and seeds / Sweeteners · Plain plant-only form' },
 { name: 'Breakfast foods', examples: 'Granola, tofu scramble mix', tests: 'Crispness, fibre and protein, rehydration', baseForm: 'Grains / Pulses / Dried fruit · Grain / Dried' },
 { name: 'Sports and functional foods', examples: 'Pea protein bar, probiotic shot', tests: 'Nutrient levels, permitted health claims, texture over time', baseForm: 'Flours and starches / Pulses · Milled / Processed' }
]

function buildNPDPlanTable(x = 40, y = 152, w = 770, h = 760, rowsOverride = null) {
 const rows = (Array.isArray(rowsOverride) && rowsOverride.length)
  ? rowsOverride
  : NPD_PLAN_STAGES.map(([stage, action, deliverable]) => [stage, action, deliverable, '', '', '', ''])
 return dataTable(
  '8-Stage NPD Plan',
  [
   { id: uid(), label: 'Stage', unit: '' },
   { id: uid(), label: 'Action', unit: '' },
   { id: uid(), label: 'Deliverable', unit: '' },
   { id: uid(), label: 'Owner', unit: '' },
   { id: uid(), label: 'Deadline', unit: '' },
   { id: uid(), label: 'Budget', unit: '' },
   { id: uid(), label: 'Pass/fail criteria', unit: '' }
  ],
  rows,
  x, y, w, h,
  {
   wrap: true,
   colWeights: [1.18, 2.0, 1.38, 0.85, 0.85, 0.8, 1.24],
   meta: { status: 'Plan', source: 'NPD stage-gate workflow', date: '', sampleId: '', conditions: 'Owner, deadline, budget & pass/fail blank until assigned.' }
  }
 )
}

function buildNPDPlanPage(studioName = 'VEGAN R&D STUDIO', theme = pine, rowsOverride = null) {
 const tbl = buildNPDPlanTable(40, 168, 770, 740, rowsOverride)
 const p = page(white,
  label(String(studioName || 'VEGAN R&D STUDIO').toUpperCase(), 40, 48, 520, 13, theme),
  label('NPD PLAN', 580, 48, 230, 13, orange),
  head('8-stage NPD plan', 38, 78, 770, 44, theme),
  txt('Stage-gate workflow from idea generation through launch review. Leave owner, deadline, budget, and pass/fail criteria blank until confirmed.', 40, 130, 770, 13, '#5d665e', 'DM Sans', { line: 1.32 }),
  tbl,
  txt('Blank fields remain intentionally empty — no placeholder dates, budgets, or unverified targets are inserted.', 40, 930, 770, 11.5, '#6a7068', 'DM Sans', { italic: true })
 )
 p.items[0].binding = 'studio'
 return p
}

function buildCategoryTestingTable(selectedNames = null, x = 40, y = 178, w = 770, h = 650) {
 const wanted = (Array.isArray(selectedNames) && selectedNames.length)
  ? VEGAN_CATEGORIES.filter(c => selectedNames.includes(c.name))
  : VEGAN_CATEGORIES
 const list = wanted.length ? wanted : VEGAN_CATEGORIES
 const rows = list.map(c => [c.name, c.examples, c.tests, c.baseForm, '', ''])
 return dataTable(
  'Vegan Category Testing Plan',
  [
   { id: uid(), label: 'Category', unit: '' },
   { id: uid(), label: 'Examples', unit: '' },
   { id: uid(), label: 'Category-specific tests', unit: '' },
   { id: uid(), label: 'Base ingredient / form', unit: '' },
   { id: uid(), label: 'Target spec / Pass criteria', unit: '' },
   { id: uid(), label: 'Actual / Status', unit: '' }
  ],
  rows,
  x, y, w, h,
  {
   wrap: true,
   colWeights: [1.3, 1.35, 2.1, 1.35, 1.05, 0.9],
   meta: { status: 'Checklist', source: 'Food_Master Starter ingredients taxonomy', date: '', sampleId: '', conditions: 'Common baseline: sensory, safety/micro, allergen controls & label review.' }
  }
 )
}

function buildCategoryTestingPage(studioName = 'VEGAN R&D STUDIO', selectedNames = null, theme = pine) {
 const wanted = (Array.isArray(selectedNames) && selectedNames.length)
  ? VEGAN_CATEGORIES.filter(c => selectedNames.includes(c.name))
  : VEGAN_CATEGORIES
 const list = wanted.length ? wanted : VEGAN_CATEGORIES
 const tableH = list.length <= 4 ? Math.max(360, list.length * 86 + 110) : 655
 const tbl = buildCategoryTestingTable(list.map(c => c.name), 40, 184, 770, tableH)
 const noteY = Math.min(868, 184 + tableH + 22)
 const p = page(white,
  label(String(studioName || 'VEGAN R&D STUDIO').toUpperCase(), 40, 48, 520, 13, theme),
  label('TESTING CHECKLISTS', 580, 48, 230, 13, orange),
  head('Category testing plan', 38, 78, 770, 44, theme),
  txt('Common baseline fields (sensory panel, food safety/micro, allergen controls, nutrition/label check) paired with category-specific tests. Leave target specs and results blank until measured.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  tbl,
  box(40, noteY, 770, 82, '#f5f2ea', { radius: 6 }),
  rule(40, noteY, 4, theme, 82),
  bold('Shared-base focus strategy', 58, noteY + 12, 734, 13, theme),
  txt('Start by focusing on 3–4 categories that share base ingredients and processing equipment—for example, one oat or cashew base powering dairy alternatives, fermented foods, and frozen desserts—to reduce trial complexity, changeover downtime, and supplier minimums.', 58, noteY + 33, 734, 11.5, '#3b423c', 'DM Sans', { line: 1.34 }),
  txt('Base/form taxonomy aligned with Phytogastronomy Food_Master (Starter ingredients, plant-only). Inclusion does not verify safety, edibility, or dietary suitability.', 40, 996, 770, 10.5, '#6a7068', 'DM Sans', { italic: true })
 )
 p.items[0].binding = 'studio'
 return p
}

// =========================================================================
// A. VEGAN PRODUCT DEVELOPMENT PROPOSAL (11 structured sections, 7 pages)
// =========================================================================
function buildVeganProposal(brief = {}) {
 const studio = String(brief.studio || '').trim() || 'Vegan R&D Studio'
 const client = String(brief.client || '').trim() || 'Client Company'
 const contact = String(brief.contact || '').trim() || 'contact@example.com'
 const productName = String(brief.productName || '').trim() || 'New Vegan Product'
 const category = String(brief.category || '').trim() || 'Plant-Based Food'
 const stage = String(brief.stage || '').trim() || 'Concept / Benchtop'
 const concepts = Math.max(1, Math.min(20, Math.round(Number(brief.concepts) || 3)))
 const rounds = Math.max(0, Math.min(20, Math.round(Number(brief.rounds) || 2)))
 const currency = NPF_CURRENCIES.includes(brief.currency) ? brief.currency : '$'
 const feeDiscovery = Math.max(0, Number(brief.feeDiscovery) || 0)
 const feeBench = Math.max(0, Number(brief.feeBench) || 0)
 const feeHandoff = Math.max(0, Number(brief.feeHandoff) || 0)
 const stMap = brief.statuses || {}

 const p1 = vCoverPage({
  studio,
  kicker: 'Vegan Food Product Development',
  mainTitle: 'Vegan Product\nProposal',
  productTitle: productName,
  subtitle: category + ' · ' + stage,
  preparedLabel: 'PREPARED FOR',
  recipient: client,
  contact,
  coverPhotoSrc: brief.coverPhotoSrc
 })

 // Page 2: Sections 1, 2, 3
 const sec1to3 = [
  vResolveRow('1. Executive summary', [brief.executiveSummary, brief.ask ? 'Ask: ' + String(brief.ask).trim() : ''].filter(Boolean).join('\n'), stMap.executiveSummary, true),
  vResolveRow('2. Problem and opportunity', brief.problemOpportunity, stMap.problemOpportunity, true),
  vResolveRow('3. Product concept', brief.productConcept, stMap.productConcept, true)
 ].filter(Boolean)
 const p2 = vFlowPage(studio, 'Sections 1–3', 'Overview & concept', 'Executive summary, market gap, and product positioning for ' + productName + '.', sec1to3)

 // Page 3: Sections 4, 5
 const marketText = [
  String(brief.targetMarket || '').trim(),
  String(brief.marketSizeNotes || '').trim() ? 'Market size notes: ' + String(brief.marketSizeNotes).trim() : '',
  String(brief.competitors || '').trim() ? 'Competitors: ' + String(brief.competitors).trim() : ''
 ].filter(Boolean).join('\n\n')
 const ingText = [
  String(brief.proteinSources || '').trim() ? 'Protein sources: ' + String(brief.proteinSources).trim() : '',
  String(brief.fatSources || '').trim() ? 'Fat sources: ' + String(brief.fatSources).trim() : '',
  String(brief.binderSources || '').trim() ? 'Binders / structure: ' + String(brief.binderSources).trim() : '',
  String(brief.nutritionGoals || '').trim() ? 'Nutrition goals (protein, B12, iron, calcium): ' + String(brief.nutritionGoals).trim() : '',
  String(brief.allergens || '').trim() ? 'Allergens: ' + String(brief.allergens).trim() : ''
 ].filter(Boolean).join('\n')
 const sec4to5 = [
  vResolveRow('4. Target market', marketText, stMap.targetMarket, true),
  vResolveRow('5. Ingredients and formulation', ingText, stMap.ingredients, true)
 ].filter(Boolean)
 const p3 = vFlowPage(studio, 'Sections 4–5', 'Market & formulation', 'Audience, competitive landscape, ingredient systems, and nutritional targets.', sec4to5)

 // Page 4: Sections 6, 7 (Packaging & Storage kept SEPARATE so statuses never collapse!)
 const prodText = [
  String(brief.equipment || '').trim() ? 'Equipment: ' + String(brief.equipment).trim() : '',
  String(brief.suppliers || '').trim() ? 'Suppliers: ' + String(brief.suppliers).trim() : '',
  String(brief.mfgMethod || '').trim() ? 'Manufacturing method: ' + String(brief.mfgMethod).trim() : ''
 ].filter(Boolean).join('\n')
 const sec6to7 = [
  vResolveRow('6. Development process', brief.devProcess || `Research → ${concepts} prototype concept${concepts === 1 ? '' : 's'} (${rounds} refinement round${rounds === 1 ? '' : 's'}) → Taste testing → Shelf-life screening → Scale-up handoff.`, stMap.devProcess, true),
  vResolveRow('7. Production and supply', prodText, stMap.production, false),
  vResolveRow('Packaging assumptions', brief.packaging, stMap.packaging, false),
  vResolveRow('Storage assumptions', brief.storage, stMap.storage, false)
 ].filter(Boolean)
 const p4 = vFlowPage(studio, 'Sections 6–7', 'Process & production', 'Development workflow, supply considerations, packaging, and storage assumptions.', sec6to7)

 // Page 5: Sections 8, 9
 const regText = [
  String(brief.foodSafety || '').trim() ? 'Food safety: ' + String(brief.foodSafety).trim() : '',
  String(brief.labeling || '').trim() ? 'Labeling rules: ' + String(brief.labeling).trim() : '',
  String(brief.veganCert || '').trim() ? 'Vegan certification: ' + String(brief.veganCert).trim() : '',
  String(brief.permittedClaims || '').trim() ? 'Permitted claims: ' + String(brief.permittedClaims).trim() : ''
 ].filter(Boolean).join('\n')
 const mktText = [
  String(brief.pricing || '').trim() ? 'Pricing: ' + String(brief.pricing).trim() : '',
  String(brief.salesChannels || '').trim() ? 'Sales channels: ' + String(brief.salesChannels).trim() : '',
  String(brief.launchStrategy || '').trim() ? 'Launch strategy: ' + String(brief.launchStrategy).trim() : ''
 ].filter(Boolean).join('\n')
 const sec8to9 = [
  vResolveRow('8. Regulations and safety', regText, stMap.regulations, true),
  vResolveRow('9. Marketing and sales plan', mktText, stMap.marketing, true)
 ].filter(Boolean)
 const p5 = vFlowPage(studio, 'Sections 8–9', 'Compliance & launch', 'Food safety, vegan labeling compliance (no unsupported medical claims), and go-to-market plan.', sec8to9)

 // Page 6: Section 10 — Budget & Timeline (reuses Folio live-calculating priceTable!)
 const feeRows = [
  ['Discovery and feasibility', 1, feeDiscovery],
  [`Bench formulation (${concepts} concepts, ${rounds} rounds)`, 1, feeBench],
  ['Formula handoff & documentation', 1, feeHandoff]
 ]
 const p6Items = [
  label(String(studio).toUpperCase(), 60, 48, 520, 13, pine),
  label('SECTION 10', 580, 48, 210, 13, orange),
  head('10. Budget & timeline', 57, 78, 730, 44, pine),
  txt(`Fixed phase fees in ${currency} covering the scope outlined in Sections 1–9.`, 60, 136, 730, 14, '#5d665e', 'DM Sans'),
  priceTable(feeRows, 60, 186, 730, 340, pine, currency),
  rule(60, 560, 730, '#dfd9ca', 1),
  bold('Milestones', 60, 584, 730, 18, pine),
  txt(String(brief.milestones || '').trim() || 'Not provided', 60, 616, 728, 14.5, '#242824', 'DM Sans', { line: 1.44 }),
  rule(60, 720, 730, '#dfd9ca', 1),
  bold('Expected revenue notes', 60, 744, 730, 18, pine),
  txt(String(brief.expectedRevenue || '').trim() || 'Not provided (no fabricated forecast included)', 60, 776, 728, 14, '#4f5750', 'DM Sans', { line: 1.42 }),
  txt('Pass-through lab testing, specialty ingredients, shipping, and third-party certification fees require separate written approval.', 60, 1020, 730, 12.5, '#6a7068', 'DM Sans', { italic: true })
 ]
 const p6 = page(white, ...p6Items)
 p6.items[0].binding = 'studio'

 // Page 7: Section 11 — Risks, Solutions & Next Steps
 const p7 = page(pine,
  label(String(studio).toUpperCase(), 60, 48, 520, 13, sand),
  label('SECTION 11', 580, 48, 210, 13, '#f2d3a8'),
  head('11. Risks, solutions & next steps', 57, 78, 730, 44, sand),
  rule(60, 148, 730, '#4d6f65', 1),
  bold('Key risks & practical mitigations', 60, 174, 730, 21, '#f2d3a8'),
  txt(String(brief.risks || '').trim() || 'To be confirmed at kickoff', 60, 212, 728, 15, '#f2ecdf', 'DM Sans', { line: 1.52 }),
  rule(60, 560, 730, '#4d6f65', 1),
  bold('Payment schedule & scope boundaries', 60, 588, 730, 20, sand),
  txt('50% at kickoff and 50% at handoff. Additional prototype rounds, formal shelf-life validation, third-party lab assays, vegan certification audits, and pilot plant trials require a separate written estimate and approval.', 60, 624, 728, 15, '#f2ecdf', 'DM Sans', { line: 1.5 }),
  rule(60, 770, 730, '#4d6f65', 1),
  bold('Approve & kick off', 60, 798, 730, 20, sand),
  txt('Review the deliverables and fees. Send any changes to ' + contact + '.', 60, 834, 728, 16, '#f2ecdf', 'DM Sans', { line: 1.45 }),
  txt('Thank you for considering ' + studio + '.', 60, 998, 730, 18, sand, 'Lora', { italic: true })
 )
 p7.items[0].binding = 'studio'
 p7.items[10].binding = 'confirm'
 p7.items[11].binding = 'thanks'

 const vpPages = [p1, p2, p3, p4, p5, p6, p7]
 if (Array.isArray(brief.selectedCategories) && brief.selectedCategories.length) {
  vpPages.push(buildCategoryTestingPage(studio, brief.selectedCategories, pine))
 }
 const d = make(productName + ' — Vegan Proposal', 'Proposals', vpPages)
 d.details = { studio, client, contact }
 d.npf = { version: 3, workflow: 'vegan-proposal', productName, category, stage, concepts, rounds, currency, selectedCategories: Array.isArray(brief.selectedCategories) ? brief.selectedCategories.slice() : [], createdAt: new Date().toISOString() }
 return d
}

// =========================================================================
// B. COMPANY VEGAN PRODUCT PORTFOLIO (5 clean pages)
// =========================================================================
function buildCompanyPortfolio(data = {}) {
 const company = String(data.company || '').trim() || 'Plant-Based Food Company'
 const contact = String(data.contact || '').trim() || 'hello@example.com'
 const subtitle = String(data.subtitle || '').trim() || 'Vegan Product Line & Innovation Portfolio'
 const productRows = (Array.isArray(data.productRows) && data.productRows.length)
  ? data.productRows
  : [['', '', '', '', '', '', '', '']]
 const performanceRows = (Array.isArray(data.performanceRows) && data.performanceRows.length)
  ? data.performanceRows
  : [['', '', '', '', 'New']]

 const p1 = vCoverPage({
  studio: company,
  kicker: 'Company Vegan Product Portfolio',
  mainTitle: 'Vegan Product\nPortfolio',
  productTitle: company,
  subtitle,
  preparedLabel: 'PORTFOLIO CONTACT',
  recipient: company,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const p2 = vFlowPage(
  company,
  'Portfolio Overview',
  'Categories, lines & market',
  'Overview of current plant-based offerings, pack formats, and target distribution.',
  [
   vResolveRow('Portfolio overview', data.overview, 'Confirmed', true),
   vResolveRow('Product categories', data.categories, 'Confirmed', true),
   vResolveRow('Product lines & variants', data.linesVariants, 'Confirmed', true),
   vResolveRow('Target market & channels', data.targetMarket, 'Assumed', true)
  ].filter(Boolean)
 )

 // Page 3: Product Details Table (stable column IDs!)
 const detailsTbl = dataTable(
  'Product Details',
  [
   { id: uid(), label: 'Product / Variant', unit: '' },
   { id: uid(), label: 'Category', unit: '' },
   { id: uid(), label: 'Key Ingredients', unit: '' },
   { id: uid(), label: 'Nutrition', unit: '' },
   { id: uid(), label: 'Allergens', unit: '' },
   { id: uid(), label: 'Shelf Life', unit: '' },
   { id: uid(), label: 'Packaging', unit: '' },
   { id: uid(), label: 'Price', unit: '' }
  ],
  productRows,
  40, 155, 770, 520,
  { meta: { status: 'Target', source: '', date: '', sampleId: '', conditions: 'Verify nutrition, allergens, and shelf life against lab specs.' } }
 )
 const p3 = page(white,
  label(String(company).toUpperCase(), 40, 48, 520, 13, pine),
  label('PRODUCT CATALOG', 580, 48, 230, 13, orange),
  head('Product details', 38, 78, 770, 44, pine),
  detailsTbl
 )
 p3.items[0].binding = 'studio'

 // Page 4: Performance Table + Linked Chart (blank metrics stay blank / unplotted!)
 const perfTbl = dataTable(
  'Product Performance',
  [
   { id: uid(), label: 'Product', unit: '' },
   { id: uid(), label: 'Sales', unit: '$' },
   { id: uid(), label: 'Margin (%)', unit: '%' },
   { id: uid(), label: 'Share (%)', unit: '%' },
   { id: uid(), label: 'Stage', unit: '' }
  ],
  performanceRows,
  60, 155, 730, 310,
  { meta: { status: 'Estimate', source: '', date: '', sampleId: '', conditions: 'Stages: New / Growing / Mature / Declining. Blank = not yet entered.' } }
 )
 const perfChart = linkedChart('Bars', perfTbl.id, perfTbl.columns[0].id, [perfTbl.columns[1].id], 60, 505, 730, 330, { title: 'Product Sales Overview' })
 const p4 = page(white,
  label(String(company).toUpperCase(), 60, 48, 520, 13, pine),
  label('PERFORMANCE', 580, 48, 210, 13, orange),
  head('Performance & lifecycle', 57, 78, 730, 44, pine),
  perfTbl,
  perfChart
 )
 p4.items[0].binding = 'studio'

 // Page 5: Innovation Pipeline
 const p5 = vFlowPage(
  company,
  'Innovation Pipeline',
  'Pipeline & lifecycle actions',
  'Planned vegan launches, reformulations, and products flagged for review or retirement.',
  [
   vResolveRow('New products in development', data.pipelineNew, 'Assumed', true),
   vResolveRow('Existing products to improve', data.pipelineImprove, 'Open', false),
   vResolveRow('Products to discontinue', data.pipelineDiscontinue, 'Confirmed', false)
  ].filter(Boolean)
 )

 const p6 = buildNPDPlanPage(company, pine, data.npdRows || null)
 const p7 = buildCategoryTestingPage(company, data.selectedCategories || null, pine)
 const d = make(company + ' — Vegan Portfolio', 'Portfolios', [p1, p2, p3, p4, p5, p6, p7])
 d.details = { studio: company, client: company, contact }
 d.npf = { version: 3, workflow: 'company-portfolio', selectedCategories: Array.isArray(data.selectedCategories) ? data.selectedCategories.slice() : [], createdAt: new Date().toISOString() }
 return d
}

// =========================================================================
// C. VEGAN PRODUCT DEVELOPMENT (STUDENT) PORTFOLIO (6 clean pages)
// =========================================================================
function buildStudentPortfolio(data = {}) {
 const studentName = String(data.studentName || '').trim() || 'Student Name'
 const course = String(data.course || '').trim() || 'Food Science & Product Development'
 const institution = String(data.institution || '').trim() || 'Institution'
 const productName = String(data.productName || '').trim() || 'Vegan Food Product'
 const contact = String(data.contact || '').trim() || (studentName + ' · ' + course)
 const trialRows = (Array.isArray(data.trialRows) && data.trialRows.length)
  ? data.trialRows
  : [['Trial 1', '', '', '', '']]
 const sensoryRows = (Array.isArray(data.sensoryRows) && data.sensoryRows.length)
  ? data.sensoryRows
  : [['Appearance', '', '', '', ''], ['Flavor', '', '', '', ''], ['Texture', '', '', '', ''], ['Overall', '', '', '', '']]

 const p1 = vCoverPage({
  studio: institution,
  kicker: 'Student Product Development Dossier',
  mainTitle: 'Development\nPortfolio',
  productTitle: productName,
  subtitle: studentName + ' · ' + course,
  preparedLabel: 'DEVELOPED BY',
  recipient: studentName,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const p2 = vFlowPage(
  institution,
  'Concept & Research',
  'Brief, research & concept',
  'Documentation of market gap, initial ideation, and rationale for the chosen vegan product.',
  [
   vResolveRow('Design brief', data.briefSummary, 'Confirmed', true),
   vResolveRow('Market research', data.marketResearch, 'Confirmed', true),
   vResolveRow('Initial ideas', data.initialIdeas, 'Assumed', true),
   vResolveRow('Chosen concept', data.chosenConcept, 'Confirmed', true)
  ].filter(Boolean)
 )

 const trialsTbl = dataTable(
  'Recipe Trials & Changes',
  [
   { id: uid(), label: 'Trial', unit: '' },
   { id: uid(), label: 'Key Change', unit: '' },
   { id: uid(), label: 'Protein / Fat / Binder', unit: '' },
   { id: uid(), label: 'Outcome', unit: '' },
   { id: uid(), label: 'Next Action', unit: '' }
  ],
  trialRows,
  60, 155, 730, 400,
  { meta: { status: 'Measured', source: 'Benchtop log', date: String(data.date || ''), sampleId: '', conditions: '' } }
 )
 const p3 = page(white,
  label(String(institution).toUpperCase(), 60, 48, 520, 13, pine),
  label('RECIPE TRIALS', 580, 48, 210, 13, orange),
  head('Trials & iterations', 57, 78, 730, 44, pine),
  trialsTbl
 )
 p3.items[0].binding = 'studio'

 const sensoryTbl = dataTable(
  'Sensory Testing Results (1–5 scale)',
  [
   { id: uid(), label: 'Attribute', unit: '' },
   { id: uid(), label: 'Target', unit: '' },
   { id: uid(), label: 'Trial 1', unit: '' },
   { id: uid(), label: 'Trial 2', unit: '' },
   { id: uid(), label: 'Final', unit: '' }
  ],
  sensoryRows,
  60, 155, 730, 300,
  { meta: { status: 'Measured', source: 'Sensory panel', date: String(data.date || ''), sampleId: '', conditions: '1 = poor, 5 = excellent' } }
 )
 const sensoryChart = linkedChart('Line', sensoryTbl.id, sensoryTbl.columns[0].id, [sensoryTbl.columns[1].id, sensoryTbl.columns[4].id], 60, 495, 730, 320, { title: 'Target vs. Final Sensory Scores' })
 const p4 = page(white,
  label(String(institution).toUpperCase(), 60, 48, 520, 13, pine),
  label('SENSORY DATA', 580, 48, 210, 13, orange),
  head('Sensory testing results', 57, 78, 730, 44, pine),
  sensoryTbl,
  sensoryChart
 )
 p4.items[0].binding = 'studio'

 const p5 = vFlowPage(
  institution,
  'Technical Analysis',
  'Nutrition, costing & safety',
  'Nutritional goals (protein, B12, iron, calcium), unit costing, and HACCP allergen checkpoints.',
  [
   vResolveRow('Nutrition analysis', data.nutrition, 'Assumed', true),
   vResolveRow('Costing notes', data.costing, 'Open', true),
   vResolveRow('Food safety & HACCP controls', data.foodSafety, 'Confirmed', true)
  ].filter(Boolean)
 )

 const p6 = vFlowPage(
  institution,
  'Final & Evaluation',
  'Final product & evaluation',
  'Summary of final packaging, labeling, strengths, and next-step improvements.',
  [
   vResolveRow('Final product, packaging & label', data.finalProduct, 'Confirmed', true),
   vResolveRow('Evaluation — what worked', data.evalWorked, 'Confirmed', true),
   vResolveRow('Evaluation — what to improve', data.evalImprove, 'Assumed', true)
  ].filter(Boolean)
 )

 const spPages = [p1, p2, p3, p4, p5, p6]
 if (Array.isArray(data.selectedCategories) && data.selectedCategories.length) {
  spPages.push(buildCategoryTestingPage(institution, data.selectedCategories, pine))
 }
 const d = make(productName + ' — Student Portfolio', 'Portfolios', spPages)
 d.details = { studio: institution, client: studentName, contact }
 d.npf = { version: 3, workflow: 'student-portfolio', selectedCategories: Array.isArray(data.selectedCategories) ? data.selectedCategories.slice() : [], createdAt: new Date().toISOString() }
 return d
}

// Register the 3 exclusive Vegan Food Product Development templates in the primary picker
add('Vegan Product Development Proposal', 'Proposals', () => buildVeganProposal(VEGAN_PROPOSAL_EXAMPLE))
add('Company Vegan Product Portfolio', 'Portfolios', () => buildCompanyPortfolio(COMPANY_PORTFOLIO_EXAMPLE))
add('Vegan Product Development Portfolio', 'Portfolios', () => buildStudentPortfolio(STUDENT_PORTFOLIO_EXAMPLE))
