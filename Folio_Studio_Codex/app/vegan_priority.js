'use strict'
// Two-axis template categorization (Workflow Tabs × Food Category) + 5 priority templates.
// Brings Folio Studio Vegan from 8 → 13 editable templates.
// 100% browser-local: zero editor hints on canvas/PDF, zero empty photo boxes,
// stable col.id on all data tables, blank measurements/costs/nutrient values by default.

const WORKFLOW_TABS = [
 'All',
 'Research & Planning',
 'Proposals',
 'Recipes & Formulation',
 'Testing & Specs',
 'Safety & Compliance',
 'Launch & Pitch',
 'Portfolios',
 'My Templates'
]

const PLANNED_TABS = {
 'Safety & Compliance': 'Planned templates: HACCP Plan, Label & Claims Checklist, Vegan Certification Checklist.'
}

const FOOD_CATEGORIES = [
 'All / General',
 'Dairy Alternatives',
 'Meat & Seafood Alternatives',
 'Beverages',
 'Snacks',
 'Ready Meals',
 'Sauces, Dips & Spreads',
 'Desserts',
 'Breakfast Foods',
 'Sports & Functional Foods',
 'Baked Goods',
 'Frozen',
 'Chocolate',
 'Fermented'
]

const FOOD_CATEGORY_CHECKS = {
 'Dairy Alternatives': ['Separation / creaming', 'Creaminess / mouthfeel', 'Melt & stretch', 'Calcium fortification', 'Vitamin B12 fortification'],
 'Meat & Seafood Alternatives': ['Texture / bite', 'Juiciness', 'Protein content', 'Cook loss', 'Safe storage'],
 'Beverages': ['Sweetness / Brix', 'Sediment / separation', 'Pasteurization check', 'Shelf life'],
 'Snacks': ['Crunch / crispness', 'Moisture / Aw', 'Rancidity / peroxide check'],
 'Ready Meals': ['Reheating performance', 'Portion size', 'Cooling & storage safety'],
 'Sauces, Dips & Spreads': ['pH', 'Emulsion stability', 'Mold growth check'],
 'Desserts': ['Mouthfeel', 'Melting profile', 'Sweetness balance'],
 'Breakfast Foods': ['Crispness', 'Fiber & protein content', 'Rehydration'],
 'Sports & Functional Foods': ['Nutrient levels', 'Permitted health claims review', 'Texture over time'],
 'Baked Goods': ['Crumb structure', 'Volume / rise', 'Moisture content', 'Crust texture'],
 'Frozen': ['Ice crystal size', 'Freeze-thaw stability', 'Melt rate', 'Overrun'],
 'Chocolate': ['Snap', 'Bloom resistance', 'Particle size', 'Viscosity / tempering'],
 'Fermented': ['pH', 'Culture activity / viability', 'Acidity / titratable acid', 'Flavor & gas development']
}

// Dynamically inject category-specific blank check rows into Testing & Specs templates (zero invented stats!)
function applyFoodCategoryContext(docObj, foodCategory) {
 const cat = (foodCategory && foodCategory !== 'All / General' && FOOD_CATEGORY_CHECKS[foodCategory])
  ? foodCategory
  : null
 if (!docObj || !cat) return docObj
 docObj.npf = { ...(docObj.npf || {}), foodCategory: cat }
 const checks = FOOD_CATEGORY_CHECKS[cat]
 const wf = docObj.npf?.workflow || ''

 // Stamp food category on cover subtitle if not already included
 if (docObj.pages?.[0]) {
  const sub = docObj.pages[0].items.find(it => it.type === 'text' && it.y >= 380 && it.y <= 470 && !it.binding)
  if (sub && !sub.text.includes(cat)) {
   sub.text = sub.text + ' · ' + cat
   layout(sub)
  }
 }

 if (wf === 'shelf-life-plan') {
  const tbl = docObj.pages?.[1]?.items?.find(i => i.type === 'datatable')
  if (tbl) {
   // Add a dedicated category-specific monitoring check column with stable ID if Fermented or other category
   const extraLabel = cat === 'Fermented' ? 'Culture activity / viability' : (cat + ' check')
   if (!tbl.columns.some(c => c.label === extraLabel)) {
    tbl.columns.splice(tbl.columns.length - 1, 0, { id: uid(), label: extraLabel, unit: '' })
    tbl.rows.forEach(r => r.splice(r.length - 1, 0, ''))
    tbl.colWeights = [0.75, 0.9, 0.6, 0.85, 1.0, 1.0, 0.95, 1.15, 0.7]
   }
   tbl.meta = { ...(tbl.meta || {}), conditions: (tbl.meta?.conditions || '') + ' · Category checks: ' + checks.join(', ') }
   // Append explicit pH & Culture activity summary row for Fermented if missing
   if (cat === 'Fermented' && !tbl.rows.some(r => String(r[0]).toLowerCase().includes('culture'))) {
    tbl.rows.push(['Check: pH', '', '', '', '', '', '', '', ''])
    tbl.rows.push(['Check: Culture activity', '', '', '', '', '', '', '', ''])
   }
  }
 } else if (wf === 'product-spec') {
  const tbl = docObj.pages?.[1]?.items?.find(i => i.type === 'datatable')
  if (tbl) {
   tbl.meta = { ...(tbl.meta || {}), source: cat }
   const existing = new Set(tbl.rows.map(r => String(r[0]).toLowerCase()))
   checks.forEach(ch => {
    if (!existing.has(ch.toLowerCase())) {
     tbl.rows.push([ch, '', '', '', '', cat + ' check'])
    }
   })
  }
 } else if (wf === 'sensory-report') {
  const tbl = docObj.pages?.[1]?.items?.find(i => i.type === 'datatable')
  if (tbl) {
   const existing = new Set(tbl.rows.map(r => String(r[0]).toLowerCase()))
   checks.slice(0, 3).forEach(ch => {
    if (!existing.has(ch.toLowerCase())) {
     tbl.rows.push([ch, '', '', '', cat + ' check'])
    }
   })
  }
 }
 return docObj
}

// =========================================================================
// 1. NPD PLAN (Research & Planning, 3 pages)
// =========================================================================
function buildNPDPlanTemplate(data = {}) {
 const brand = String(data.brand || '').trim() || 'Vegan Brand / Studio'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const foodCategory = String(data.foodCategory || '').trim() || 'All / General'
 const launchWindow = String(data.launchWindow || '').trim() || 'Target launch window: TBD'

 const p1 = vCoverPage({
  studio: brand,
  kicker: 'Research & Planning · Stage-Gate Plan',
  mainTitle: 'NPD Plan',
  productTitle: brand,
  subtitle: launchWindow + (foodCategory !== 'All / General' ? ' · ' + foodCategory : ''),
  preparedLabel: 'CATEGORY FOCUS',
  recipient: foodCategory,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const p2 = buildNPDPlanPage(brand, pine, data.npdRows || null)

 const p3 = vFlowPage(
  brand,
  'Governance & Strategy',
  'Stage-gate governance',
  'Decision cadence, dependencies, and shared-base focus across upcoming launches.',
  [
   vResolveRow('Shared-base focus strategy', 'Focus on 3–4 categories sharing base ingredients and processing equipment (e.g., one oat or cashew base powering dairy alternatives, fermented foods, and frozen desserts) to reduce complexity and supplier minimums.', 'Confirmed', true),
   vResolveRow('Key dependencies', data.dependencies, 'Open', true),
   vResolveRow('Decision & sign-off authority', data.authority, 'Open', true),
   vResolveRow('Next review checkpoint', data.nextReview, 'Open', true)
  ].filter(Boolean)
 )

 const d = make(brand + ' — NPD Plan', 'Research & Planning', [p1, p2, p3])
 d.details = { studio: brand, client: brand, contact }
 d.npf = { version: 3, workflow: 'npd-plan', foodCategory, createdAt: new Date().toISOString() }
 return d
}

// =========================================================================
// 2. RECIPE TRIAL LOG (Recipes & Formulation, 3 pages)
// =========================================================================
function buildRecipeTrialLog(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const versionSeries = String(data.versionSeries || '').trim() || 'Series v1.0'
 const benchDate = String(data.benchDate || '').trim() || ''
 const batchSize = String(data.batchSize || '').trim() || 'Batch size: TBD'
 const foodCategory = String(data.foodCategory || '').trim() || 'All / General'

 const p1 = vCoverPage({
  studio,
  kicker: 'Recipes & Formulation · Trial Log',
  mainTitle: 'Recipe\nTrial Log',
  productTitle: productName,
  subtitle: versionSeries + ' · ' + batchSize + (benchDate ? ' · ' + benchDate : ''),
  preparedLabel: 'FOOD CATEGORY',
  recipient: foodCategory,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const iterRows = (Array.isArray(data.iterRows) && data.iterRows.length)
  ? data.iterRows
  : [
   ['', 'Protein / base', '', '', '', ''],
   ['', 'Fat / oil', '', '', '', ''],
   ['', 'Binder / structure', '', '', '', ''],
   ['', 'Acid / salt / flavor', '', '', '', ''],
   ['', 'Water / liquid', '', '', '', ''],
   ['Total', '', '', '', '', '']
  ]
 const iterTbl = dataTable(
  'Iteration Comparison Table',
  [
   { id: uid(), label: 'Ingredient', unit: '' },
   { id: uid(), label: 'Function', unit: '' },
   { id: uid(), label: 'Trial A (%)', unit: '%' },
   { id: uid(), label: 'Trial B (%)', unit: '%' },
   { id: uid(), label: 'Trial C (%)', unit: '%' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  iterRows,
  40, 174, 770, 520,
  {
   wrap: true,
   colWeights: [1.6, 1.35, 0.85, 0.85, 0.85, 1.7],
   meta: { status: 'Blank', source: versionSeries, date: benchDate, sampleId: '', conditions: 'Enter % inclusion rates by weight (total = 100%).' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('FORMULATION ITERATIONS', 580, 48, 230, 13, orange),
  head('Iteration comparison', 38, 78, 770, 44, pine),
  txt('Record ingredient substitutions and percentage adjustments across trials. Percentage cells remain blank until measured.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  iterTbl
 )
 p2.items[0].binding = 'studio'

 const procRows = [
  ['Temperature / thermal profile', '', '', '', ''],
  ['Process / mixing time', '', '', '', ''],
  ['pH (after cooling)', '', '', '', ''],
  ['Viscosity / texture', '', '', '', ''],
  ['Yield / cook loss', '', '', '', ''],
  ['Next-trial decision', '', '', '', '']
 ]
 const procTbl = dataTable(
  'Process Parameters & Observations',
  [
   { id: uid(), label: 'Parameter', unit: '' },
   { id: uid(), label: 'Trial A', unit: '' },
   { id: uid(), label: 'Trial B', unit: '' },
   { id: uid(), label: 'Trial C', unit: '' },
   { id: uid(), label: 'Observation / Action', unit: '' }
  ],
  procRows,
  40, 174, 770, 480,
  {
   wrap: true,
   colWeights: [1.75, 0.95, 0.95, 0.95, 2.1],
   meta: { status: 'Log', source: 'Benchtop', date: benchDate, sampleId: '', conditions: 'Attach trial photo from Uploads if desired.' }
  }
 )
 const p3 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('PROCESS LOG', 580, 48, 230, 13, orange),
  head('Process & observations', 38, 78, 770, 44, pine),
  txt('Log processing checkpoints and sensory/physical observations to guide the next iteration.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  procTbl
 )
 p3.items[0].binding = 'studio'

 const d = make(productName + ' — Recipe Trial Log', 'Recipes & Formulation', [p1, p2, p3])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'recipe-trial-log', foodCategory, createdAt: new Date().toISOString() }
 return d
}

// =========================================================================
// 3. COSTING SHEET (Recipes & Formulation, 3 pages)
// =========================================================================
function buildCostingSheet(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'
 const batchSize = String(data.batchSize || '').trim() || 'Batch size: TBD'
 const packSize = String(data.packSize || '').trim() || 'Unit pack size: TBD'
 const foodCategory = String(data.foodCategory || '').trim() || 'All / General'

 const p1 = vCoverPage({
  studio,
  kicker: 'Recipes & Formulation · Costing Sheet',
  mainTitle: 'Costing\nSheet',
  productTitle: productName,
  subtitle: batchSize + ' · ' + packSize + ' · Currency: ' + currency,
  preparedLabel: 'YIELD / WASTE ASSUMPTION',
  recipient: String(data.yieldNote || '').trim() || 'To be confirmed',
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const costRows = [
  ['Primary base ingredient', 1, 0],
  ['Secondary / functional ingredients', 1, 0],
  ['Primary packaging (pouch/carton/jar)', 1, 0],
  ['Secondary packaging / label', 1, 0],
  ['Co-packing / labor allowance', 1, 0]
 ]
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('LIVE COGS TABLE', 580, 48, 230, 13, orange),
  head('Ingredient & packaging costs', 38, 78, 770, 44, pine),
  txt('All line items start at ' + currency + '0 until supplier quotes are entered. Totals recalculate live when quantities or unit rates change.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  priceTable(costRows, 40, 174, 770, 420, pine, currency),
  rule(40, 634, 770, '#dfd9ca', 1),
  bold('Unit COGS & margin target notes', 40, 658, 770, 16, pine),
  txt(String(data.marginNotes || '').trim() || 'Unit COGS = total batch cost ÷ salable units. Target wholesale & retail margin bands remain blank until commercial pricing is confirmed.', 40, 690, 770, 13, '#242824', 'DM Sans', { line: 1.48 })
 )
 p2.items[0].binding = 'studio'

 const volTbl = dataTable(
  'Supplier, MOQ & Volume-Tier Notes',
  [
   { id: uid(), label: 'Item / Component', unit: '' },
   { id: uid(), label: 'Supplier', unit: '' },
   { id: uid(), label: 'MOQ', unit: '' },
   { id: uid(), label: 'Tier 1 Rate', unit: '' },
   { id: uid(), label: 'Tier 2 Rate', unit: '' },
   { id: uid(), label: 'Lead Time / Notes', unit: '' }
  ],
  [
   ['Base ingredient', '', '', '', '', ''],
   ['Functional binder / protein', '', '', '', '', ''],
   ['Primary packaging', '', '', '', '', ''],
   ['Outer case / shipper', '', '', '', '', '']
  ],
  40, 174, 770, 340,
  {
   wrap: true,
   colWeights: [1.5, 1.2, 0.8, 0.9, 0.9, 1.4],
   meta: { status: 'Blank', source: '', date: '', sampleId: '', conditions: 'All rates and MOQs blank until written supplier quotes are received.' }
  }
 )
 const p3 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('COST DRIVERS', 580, 48, 230, 13, orange),
  head('Suppliers & volume tiers', 38, 78, 770, 44, pine),
  txt('Track key cost drivers, supplier minimums, and volume price breaks.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  volTbl,
  rule(40, 558, 770, '#dfd9ca', 1),
  bold('Key cost-driver notes', 40, 582, 770, 16, pine),
  txt(String(data.costDrivers || '').trim() || 'Not provided — document freight, cold-chain, allergen segregation, and yield loss drivers after quoting.', 40, 614, 770, 13, '#242824', 'DM Sans', { line: 1.48 })
 )
 p3.items[0].binding = 'studio'

 const d = make(productName + ' — Costing Sheet', 'Recipes & Formulation', [p1, p2, p3])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'costing-sheet', currency, foodCategory, createdAt: new Date().toISOString() }
 return d
}

// =========================================================================
// 4. PRODUCT SPECIFICATION (Testing & Specs, 3 pages)
// =========================================================================
function buildProductSpec(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'qa@example.com'
 const skuVersion = String(data.skuVersion || '').trim() || 'SKU / v1.0'
 const effDate = String(data.effDate || '').trim() || ''
 const foodCategory = String(data.foodCategory || '').trim() || 'All / General'
 const storage = String(data.storage || '').trim() || 'Storage condition: TBD'

 const p1 = vCoverPage({
  studio,
  kicker: 'Testing & Specifications · Product Spec',
  mainTitle: 'Product\nSpecification',
  productTitle: productName,
  subtitle: skuVersion + ' · ' + storage + (effDate ? ' · Effective ' + effDate : ''),
  preparedLabel: 'FOOD CATEGORY',
  recipient: foodCategory,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const baseSpecRows = [
  ['Appearance / Color', '', '', '', '', ''],
  ['Aroma / Flavor', '', '', '', '', ''],
  ['Texture / Consistency', '', '', '', '', ''],
  ['pH', '', '', '', 'pH', ''],
  ['Water Activity (Aw)', '', '', '', 'Aw', ''],
  ['Net weight / Fill', '', '', '', 'g / mL', '']
 ]
 const specTbl = dataTable(
  'Physical, Chemical & Sensory Specification',
  [
   { id: uid(), label: 'Parameter', unit: '' },
   { id: uid(), label: 'Method / Reference', unit: '' },
   { id: uid(), label: 'Target Spec', unit: '' },
   { id: uid(), label: 'Min / Max Limit', unit: '' },
   { id: uid(), label: 'Unit', unit: '' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  baseSpecRows,
  40, 174, 770, 620,
  {
   wrap: true,
   colWeights: [1.55, 1.35, 1.0, 1.05, 0.7, 1.35],
   meta: { status: 'Draft', source: foodCategory, date: effDate, sampleId: skuVersion, conditions: 'All targets and limits blank until validated.' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('SPEC TABLE', 580, 48, 230, 13, orange),
  head('Technical specifications', 38, 78, 770, 44, pine),
  txt('Baseline physical, chemical, and sensory parameters. Selecting a food category adds category-specific check rows automatically.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  specTbl
 )
 p2.items[0].binding = 'studio'

 const p3 = vFlowPage(
  studio,
  'Safety & Sign-Off',
  'Micro, packaging & approval',
  'Microbiological limits, packaging specs, allergen/vegan compliance, and QA sign-off.',
  [
   vResolveRow('Microbiological & food safety notes', data.microNotes, 'Open', true),
   vResolveRow('Packaging & pallet spec placeholders', data.packagingNotes, 'Open', true),
   vResolveRow('Allergen & vegan certification fields', data.allergenNotes, 'Open', true),
   vResolveRow('QA approval sign-off', 'Approved by: ____________________   Title: _______________   Date: __________', 'Open', true)
  ].filter(Boolean)
 )

 const d = make(productName + ' — Product Spec', 'Testing & Specs', [p1, p2, p3])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'product-spec', foodCategory, createdAt: new Date().toISOString() }
 return applyFoodCategoryContext(d, foodCategory)
}

// =========================================================================
// 5. NUTRITION & ALLERGEN SHEET (Testing & Specs, 2 pages)
// =========================================================================
function buildNutritionAllergenSheet(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'regulatory@example.com'
 const servingSize = String(data.servingSize || '').trim() || 'Serving size: TBD'
 const marketBasis = String(data.marketBasis || '').trim() || 'Market basis: US/FDA or EU/EFSA'
 const foodCategory = String(data.foodCategory || '').trim() || 'All / General'

 const nutrRows = [
  ['Energy', '', '', '', 'kcal', ''],
  ['Protein', '', '', '', 'g', ''],
  ['Total Fat', '', '', '', 'g', ''],
  ['Saturated Fat', '', '', '', 'g', ''],
  ['Carbohydrates', '', '', '', 'g', ''],
  ['Total / Added Sugars', '', '', '', 'g', ''],
  ['Dietary Fiber', '', '', '', 'g', ''],
  ['Sodium', '', '', '', 'mg', ''],
  ['Vitamin B12', '', '', '', 'mcg', ''],
  ['Iron', '', '', '', 'mg', ''],
  ['Calcium', '', '', '', 'mg', '']
 ]
 const nutrTbl = dataTable(
  'Nutrition Facts / Nutrient Targets',
  [
   { id: uid(), label: 'Nutrient', unit: '' },
   { id: uid(), label: 'Per Serving', unit: '' },
   { id: uid(), label: '%DV / Ref', unit: '' },
   { id: uid(), label: 'Per 100g', unit: '' },
   { id: uid(), label: 'Unit', unit: '' },
   { id: uid(), label: 'Source / Status', unit: '' }
  ],
  nutrRows,
  40, 210, 770, 620,
  {
   wrap: true,
   colWeights: [1.65, 1.0, 0.9, 1.0, 0.7, 1.55],
   meta: { status: 'Blank', source: marketBasis, date: '', sampleId: servingSize, conditions: 'Zero invented nutrient values — confirm via lab analysis or verified database.' }
  }
 )
 const p1 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('NUTRITION & LABEL BASIS', 550, 48, 260, 13, orange),
  head('Nutrition & allergen sheet', 38, 78, 770, 44, pine),
  txt(productName + ' · ' + servingSize + ' · ' + marketBasis + (foodCategory !== 'All / General' ? ' · ' + foodCategory : ''), 40, 130, 770, 13.5, '#242824', 'DM Sans', { bold: true }),
  txt('Values remain intentionally blank until verified by accredited lab testing or approved formulation database.', 40, 158, 770, 12, '#5d665e', 'DM Sans', { line: 1.3 }),
  nutrTbl,
  txt('Contact: ' + contact, 40, 996, 770, 12, '#4f5750', 'DM Sans')
 )
 p1.items[0].binding = 'studio'

 const allergenRows = [
  ['Soy', '', ''],
  ['Wheat / Gluten', '', ''],
  ['Peanuts', '', ''],
  ['Tree Nuts', '', ''],
  ['Sesame', '', ''],
  ['Oats', '', ''],
  ['Coconut', '', ''],
  ['Lupin', '', ''],
  ['Mustard', '', '']
 ]
 const allergenTbl = dataTable(
  'Allergen & Cross-Contact Matrix',
  [
   { id: uid(), label: 'Allergen', unit: '' },
   { id: uid(), label: 'Contains / May Contain / Free-from', unit: '' },
   { id: uid(), label: 'Supplier / Line Verification Notes', unit: '' }
  ],
  allergenRows,
  40, 168, 770, 430,
  {
   wrap: true,
   colWeights: [1.5, 2.1, 3.0],
   meta: { status: 'Unconfirmed', source: '', date: '', sampleId: '', conditions: 'Leave blank/unconfirmed until supplier spec sheets are verified.' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('ALLERGENS & CLAIMS', 580, 48, 230, 13, orange),
  head('Allergens & label notes', 38, 78, 770, 44, pine),
  txt('Review every major allergen against supplier declarations and shared-line controls before label release.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  allergenTbl,
  rule(40, 636, 770, '#dfd9ca', 1),
  bold('Ingredient deck & permitted claim review', 40, 660, 770, 16, pine),
  txt('List ingredients in descending order by weight with allergen callouts. Include only permitted, substantiated claims reviewed for your target jurisdiction (no unsupported health or medical claims).', 40, 692, 770, 13, '#242824', 'DM Sans', { line: 1.48 }),
  txt('Food_Master disclaimer: inclusion of an ingredient or category reference does not verify food safety, edibility, dietary suitability, or regulatory compliance.', 40, 988, 770, 11, '#6a7068', 'DM Sans', { italic: true, line: 1.35 })
 )
 p2.items[0].binding = 'studio'

 const d = make(productName + ' — Nutrition & Allergen Sheet', 'Testing & Specs', [p1, p2])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'nutrition-allergen', foodCategory, createdAt: new Date().toISOString() }
 return d
}

// Register all 5 new priority templates (total: 13)
add('NPD Plan', 'Research & Planning', () => buildNPDPlanTemplate())
add('Recipe Trial Log', 'Recipes & Formulation', () => buildRecipeTrialLog())
add('Costing Sheet', 'Recipes & Formulation', () => buildCostingSheet())
add('Product Specification', 'Testing & Specs', () => buildProductSpec())
add('Nutrition & Allergen Sheet', 'Testing & Specs', () => buildNutritionAllergenSheet())
