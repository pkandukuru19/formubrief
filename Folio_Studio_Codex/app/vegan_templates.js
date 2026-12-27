'use strict'
// 5 additional cohesive, editable templates exclusively for Vegan Food Product Development.
// 100% browser-local: zero editor instructions on canvas/PDF, zero empty photo boxes,
// stable col.id on every dataTable, blank measurements/prices/UPCs by default, and .folio round-trip safe.

// 1. SENSORY EVALUATION REPORT (Testing & Specs, 3 pages)
function buildSensoryReport(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const protoIds = String(data.protoIds || '').trim() || 'Target · Prototype A · Prototype B'
 const testDate = String(data.testDate || '').trim() || ''
 const panelType = String(data.panelType || '').trim() || ''
 const samplePrep = String(data.samplePrep || '').trim() || ''

 const p1 = vCoverPage({
  studio,
  kicker: 'Testing & Specifications · Sensory Report',
  mainTitle: 'Sensory\nEvaluation',
  productTitle: productName,
  subtitle: 'Prototype IDs: ' + protoIds + (testDate ? ' · ' + testDate : ''),
  preparedLabel: 'STUDY OVERVIEW',
  recipient: productName,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const scoreRows = (Array.isArray(data.scoreRows) && data.scoreRows.length)
  ? data.scoreRows
  : [
   ['Appearance', '', '', '', ''],
   ['Aroma', '', '', '', ''],
   ['Flavor', '', '', '', ''],
   ['Texture', '', '', '', ''],
   ['Aftertaste', '', '', '', ''],
   ['Overall', '', '', '', '']
  ]
 const scoreTbl = dataTable(
  'Attribute & Hedonic Scoring',
  [
   { id: uid(), label: 'Attribute', unit: '' },
   { id: uid(), label: 'Target', unit: '' },
   { id: uid(), label: 'Prototype A', unit: '' },
   { id: uid(), label: 'Prototype B', unit: '' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  scoreRows,
  40, 174, 770, 310,
  {
   wrap: true,
   colWeights: [1.3, 0.85, 1.0, 1.0, 1.85],
   meta: { status: 'Blank', source: panelType, date: testDate, sampleId: protoIds, conditions: samplePrep || 'Enter serving temp & sample prep before testing.' }
  }
 )
 const scoreChart = linkedChart(
  'Bars',
  scoreTbl.id,
  scoreTbl.columns[0].id,
  [scoreTbl.columns[1].id, scoreTbl.columns[2].id, scoreTbl.columns[3].id],
  40, 520, 770, 330,
  { title: 'Prototype Sensory Comparison (Blanks Unplotted)' }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('SENSORY DATA', 580, 48, 230, 13, orange),
  head('Scoring & comparison', 38, 78, 770, 44, pine),
  txt('Score scale: enter scale definition (e.g., 1–5 or 1–9 hedonic). Blank cells remain unplotted; literal 0 plots on baseline.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  scoreTbl,
  scoreChart
 )
 p2.items[0].binding = 'studio'

 const p3 = vFlowPage(
  studio,
  'Findings & Actions',
  'Observations & next steps',
  'Document panel feedback and formulation adjustments objectively after scoring.',
  [
   vResolveRow('Study setup (panel, prep & serving temp)', [panelType && ('Panel: ' + panelType), samplePrep && ('Sample prep: ' + samplePrep)].filter(Boolean).join('\n'), 'Open', true),
   vResolveRow('Texture, aroma & flavor observations', data.observations, 'Open', true),
   vResolveRow('Panelist comments', data.comments, 'Open', true),
   vResolveRow('Next-iteration recommendations', data.nextSteps, 'Open', true)
  ].filter(Boolean)
 )

 const d = make(productName + ' — Sensory Report', 'Testing & Specs', [p1, p2, p3])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'sensory-report', createdAt: new Date().toISOString() }
 return d
}

// 2. SHELF-LIFE & STABILITY TESTING PLAN (Testing & Specs, 3 pages)
function buildShelfLifePlan(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const packaging = String(data.packaging || '').trim() || 'Packaging format to be confirmed'
 const storage = String(data.storage || '').trim() || 'Storage temp: Refrigerated / Frozen / Ambient'
 const protocol = String(data.protocol || '').trim() || 'Protocol: Real-time vs. Accelerated'

 const p1 = vCoverPage({
  studio,
  kicker: 'Testing & Specifications · Stability Plan',
  mainTitle: 'Shelf-Life &\nStability Plan',
  productTitle: productName,
  subtitle: storage + ' · ' + protocol,
  preparedLabel: 'PACKAGING FORMAT',
  recipient: packaging,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const cpRows = (Array.isArray(data.checkpointRows) && data.checkpointRows.length)
  ? data.checkpointRows
  : [
   ['T0', '', '', '', '', '', '', ''],
   ['T1', '', '', '', '', '', '', ''],
   ['T2', '', '', '', '', '', '', ''],
   ['T3', '', '', '', '', '', '', ''],
   ['T4', '', '', '', '', '', '', '']
  ]
 const cpTbl = dataTable(
  'Stability Checkpoint Table',
  [
   { id: uid(), label: 'Timepoint', unit: '' },
   { id: uid(), label: 'Condition', unit: '' },
   { id: uid(), label: 'pH', unit: '' },
   { id: uid(), label: 'Water Activity (Aw)', unit: '' },
   { id: uid(), label: 'Sensory / Texture', unit: '' },
   { id: uid(), label: 'Visual / Separation', unit: '' },
   { id: uid(), label: 'Micro / Safety', unit: '' },
   { id: uid(), label: 'Status', unit: '' }
  ],
  cpRows,
  40, 174, 770, 560,
  {
   wrap: true,
   colWeights: [0.85, 1.05, 0.7, 1.0, 1.2, 1.2, 1.1, 0.85],
   meta: { status: 'Plan', source: protocol, date: '', sampleId: '', conditions: storage + ' · Measurements blank until tested.' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('CHECKPOINTS', 580, 48, 230, 13, orange),
  head('Stability checkpoints', 38, 78, 770, 44, pine),
  txt('Record analytical, sensory, visual, and microbiological checkpoints at each pull date. Leave measurement cells blank until measured by an authorized lab or QA team.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  cpTbl
 )
 p2.items[0].binding = 'studio'

 const trendChart = linkedChart(
  'Line',
  cpTbl.id,
  cpTbl.columns[0].id,
  [cpTbl.columns[2].id, cpTbl.columns[3].id],
  40, 168, 770, 320,
  { title: 'pH & Water Activity (Aw) Over Time' }
 )
 const p3 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('TRENDS & RELEASE', 580, 48, 230, 13, orange),
  head('Tracking & release criteria', 38, 78, 770, 44, pine),
  trendChart,
  rule(40, 528, 770, '#dfd9ca', 1),
  bold('Failure criteria & hold/release notes', 40, 548, 770, 16, pine),
  txt(String(data.failureCriteria || '').trim() || 'Define critical limits (e.g., max pH drift, phase separation, sensory rejection, micro threshold) and QA hold/release authority before initiating testing.', 40, 580, 770, 13, '#242824', 'DM Sans', { line: 1.45 }),
  rule(40, 720, 770, '#dfd9ca', 1),
  bold('Target shelf-life note', 40, 740, 770, 16, pine),
  txt(String(data.targetShelfLife || '').trim() || 'To be confirmed after formal real-time / accelerated testing.', 40, 772, 770, 13, '#454d47', 'DM Sans', { line: 1.4 }),
  txt('Food_Master alignment note: ingredient or category reference inclusion does not verify food safety, edibility, or shelf-life suitability. Formal safety validation must be completed by a qualified food safety authority.', 40, 988, 770, 11, '#6a7068', 'DM Sans', { italic: true, line: 1.35 })
 )
 p3.items[0].binding = 'studio'

 const d = make(productName + ' — Shelf-Life Plan', 'Testing & Specs', [p1, p2, p3])
 d.details = { studio, client: productName, contact }
 d.npf = { version: 3, workflow: 'shelf-life-plan', createdAt: new Date().toISOString() }
 return d
}

// 3. VEGAN REFORMULATION & COST-REDUCTION BRIEF (Proposals, 3 pages)
function buildReformulationBrief(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const client = String(data.client || '').trim() || 'Client Company'
 const productName = String(data.productName || '').trim() || 'Existing Vegan Product'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'

 const p1 = vCoverPage({
  studio,
  kicker: 'Proposals · Reformulation & Cost-Reduction',
  mainTitle: 'Reformulation\nBrief',
  productTitle: productName,
  subtitle: String(data.objective || '').trim() || 'Allergen removal · Nutritional update · Ingredient swap',
  preparedLabel: 'PREPARED FOR',
  recipient: client,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const swapRows = (Array.isArray(data.swapRows) && data.swapRows.length)
  ? data.swapRows
  : [
   ['', '', '', '', '', '', ''],
   ['', '', '', '', '', '', ''],
   ['', '', '', '', '', '', ''],
   ['', '', '', '', '', '', '']
  ]
 const swapTbl = dataTable(
  'Ingredient Swap Matrix',
  [
   { id: uid(), label: 'Current Ingredient', unit: '' },
   { id: uid(), label: 'Proposed Plant-Based Swap', unit: '' },
   { id: uid(), label: 'Functional Role', unit: '' },
   { id: uid(), label: 'Impact on Texture / Flavor', unit: '' },
   { id: uid(), label: 'Allergen / Label Impact', unit: '' },
   { id: uid(), label: 'Cost Delta', unit: '' },
   { id: uid(), label: 'Status', unit: '' }
  ],
  swapRows,
  40, 174, 770, 560,
  {
   wrap: true,
   colWeights: [1.15, 1.35, 1.05, 1.35, 1.25, 0.8, 0.8],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'Leave cost deltas blank until verified supplier quotes are received.' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('SWAP MATRIX', 580, 48, 230, 13, orange),
  head('Ingredient swap matrix', 38, 78, 770, 44, pine),
  txt('Evaluate proposed plant-based ingredient substitutions across functionality, sensory quality, allergens, labeling, and supplier-quoted cost delta.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  swapTbl
 )
 p2.items[0].binding = 'studio'

 const valChecklist = [
  '• Benchtop match: confirm viscosity, set/melt, moisture, and cook performance vs. current control',
  '• Sensory check: triangle or preference test with target users (log raw scores separately)',
  '• Label & vegan certification review: verify allergen callouts and third-party vegan criteria',
  '• Pilot line check: verify mixing, thermal profile, dosing, and equipment changeover needs'
 ].join('\n')
 const feeRows = [
  ['Discovery & supplier quote review', 1, 0],
  ['Benchtop reformulation & matching trials', 1, 0],
  ['Sensory check & spec update', 1, 0]
 ]
 const p3 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('VALIDATION & FEES', 580, 48, 230, 13, orange),
  head('Validation & fee estimate', 38, 78, 770, 44, pine),
  bold('Reformulation validation checklist', 40, 144, 770, 16, pine),
  txt(valChecklist, 40, 174, 770, 13, '#242824', 'DM Sans', { line: 1.55 }),
  rule(40, 346, 770, '#dfd9ca', 1),
  bold('Estimated scope fees (' + currency + ')', 40, 368, 770, 16, pine),
  txt('Replace $0 placeholders with quoted project fees prior to client delivery.', 40, 398, 770, 12, '#6a7068', 'DM Sans', { italic: true }),
  priceTable(feeRows, 40, 428, 770, 310, pine, currency),
  txt('Pass-through lab assays, pilot plant trials, and supplier sample shipping require separate approval.', 40, 988, 770, 11.5, '#6a7068', 'DM Sans', { italic: true })
 )
 p3.items[0].binding = 'studio'

 const d = make(productName + ' — Reformulation Brief', 'Proposals', [p1, p2, p3])
 d.details = { studio, client, contact }
 d.npf = { version: 3, workflow: 'reformulation-brief', currency, createdAt: new Date().toISOString() }
 return d
}

// 4. CO-MANUFACTURER (CO-MAN) RFP & PRODUCTION BRIEF (Launch & Pitch, 4 pages)
function buildCoManRFP(data = {}) {
 const brand = String(data.brand || '').trim() || 'Brand Name'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const format = String(data.format || '').trim() || 'Format & pack size to be confirmed'
 const launchWindow = String(data.launchWindow || '').trim() || 'Target launch window: TBD'
 const volume = String(data.volume || '').trim() || 'Annual volume / MOQ range: TBD'

 const p1 = vCoverPage({
  studio: brand,
  kicker: 'Launch & Pitch · Co-Manufacturer RFP',
  mainTitle: 'Co-Man RFP &\nProduction Brief',
  productTitle: productName,
  subtitle: format + ' · ' + launchWindow,
  preparedLabel: 'VOLUME / MOQ ESTIMATE',
  recipient: volume,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const p2 = vFlowPage(
  brand,
  'Technical Requirements',
  'Formulation & processing',
  'Manufacturing specifications, allergen segregation, and food safety expectations for prospective co-manufacturers.',
  [
   vResolveRow('Allergens & cross-contact controls', data.allergens, 'Open', true),
   vResolveRow('Vegan certification requirements', data.veganCert, 'Open', true),
   vResolveRow('Thermal / processing method', data.processMethod, 'Open', true),
   vResolveRow('Key equipment needs', data.equipment, 'Open', true),
   vResolveRow('Shelf-life & storage condition', data.storage, 'Open', true)
  ].filter(Boolean)
 )

 const rfpRows = [
  ['Primary packaging', '', '', ''],
  ['Secondary packaging / shipper', '', '', ''],
  ['Case pack & pallet config', '', '', ''],
  ['Unit toll-pack cost', '', '', ''],
  ['Pilot / trial MOQ', '', '', ''],
  ['Production MOQ & lead time', '', '', ''],
  ['QA / GFSI certifications', '', '', ''],
  ['Allergen washdown / segregation', '', '', '']
 ]
 const rfpTbl = dataTable(
  'Packaging, Labeling & Quotation Checklist',
  [
   { id: uid(), label: 'Item / Spec', unit: '' },
   { id: uid(), label: 'Requirement', unit: '' },
   { id: uid(), label: 'Co-Man Response', unit: '' },
   { id: uid(), label: 'Status / Notes', unit: '' }
  ],
  rfpRows,
  40, 174, 770, 620,
  {
   wrap: true,
   colWeights: [1.75, 1.9, 1.9, 1.25],
   meta: { status: 'RFP', source: '', date: '', sampleId: '', conditions: 'Complete response column with written capability & pricing notes.' }
  }
 )
 const p3 = page(white,
  label(brand.toUpperCase(), 40, 48, 520, 13, pine),
  label('QUOTATION CHECKLIST', 580, 48, 230, 13, orange),
  head('Packaging & quotation checklist', 38, 78, 770, 44, pine),
  txt('Use this checklist to compare candidate co-manufacturers on packaging compatibility, minimums, pricing structure, and food safety credentials.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  rfpTbl
 )
 p3.items[0].binding = 'studio'

 const p4 = vFlowPage(
  brand,
  'Timeline & Contact',
  'Next steps & NDA request',
  'Confirm confidentiality, sample shipment, and quotation deadline.',
  [
   vResolveRow('RFP timeline & decision window', data.timeline || launchWindow, 'Open', true),
   vResolveRow('NDA & sample request', data.ndaRequest || 'Mutual NDA required prior to sharing exact formulation percentages, supplier codes, or lab specs.', 'Confirmed', true),
   vResolveRow('Primary contact', contact, 'Confirmed', true)
  ].filter(Boolean)
 )

 const d = make(productName + ' — Co-Man RFP', 'Launch & Pitch', [p1, p2, p3, p4])
 d.details = { studio: brand, client: 'Prospective Co-Manufacturer', contact }
 d.npf = { version: 3, workflow: 'coman-rfp', createdAt: new Date().toISOString() }
 return d
}

// 5. RETAIL BUYER SELL SHEET (Launch & Pitch, 2 crisp editorial pages)
function buildBuyerSellSheet(data = {}) {
 const brand = String(data.brand || '').trim() || 'Brand Name'
 const productName = String(data.productName || '').trim() || 'Vegan Product Name'
 const contact = String(data.contact || '').trim() || 'buyers@example.com'
 const variants = String(data.variants || '').trim() || 'Variant 1 · Variant 2'
 const pitch = String(data.pitch || '').trim() || 'Concise buyer pitch: highlight the consumer problem solved, product differentiation, and retail velocity opportunity without unsupported claims.'
 const callouts = String(data.callouts || '').trim() || 'Plant-Based · Dairy-Free · Check verified allergens & certifications'
 const claims = String(data.claims || '').trim() || 'Add only verified, permitted claims confirmed by regulatory review.'
 const hasPhoto = !!(typeof data.coverPhotoSrc === 'string' && data.coverPhotoSrc.trim())

 const p1Items = [
  box(0, 0, 850, 420, pine),
  box(0, 416, 850, 8, '#c5a46d'),
  label(brand.toUpperCase(), 62, 56, 520, 15, '#c5d2c5'),
  label('RETAIL BUYER SELL SHEET', 580, 56, 210, 12.5, '#f2d3a8'),
  txt(productName, 58, 120, 730, productName.length > 34 ? 44 : 56, white, 'Lora', { spacing: -1.4, line: 1.08 }),
  rule(62, 290, 74, orange, 4),
  txt(variants, 62, 318, 720, 19, '#f5ebd6', 'DM Sans', { bold: true }),
  box(62, 474, hasPhoto ? 430 : 726, 250, '#f8f5ed', { radius: 8 }),
  bold('Why shoppers choose it', 86, 502, hasPhoto ? 382 : 678, 19, pine),
  txt(pitch, 86, 538, hasPhoto ? 382 : 678, 14, '#242824', 'DM Sans', { line: 1.48 }),
  ...(hasPhoto ? [pic(data.coverPhotoSrc.trim(), 522, 474, 266, 250, { radius: 8, coverPhoto: true })] : []),
  box(62, 764, 726, 84, '#e7efe9', { radius: 8 }),
  label('INGREDIENT & ALLERGEN CALLOUTS', 86, 784, 678, 11.5, pine),
  txt(callouts, 86, 808, 678, 14, '#173d33', 'DM Sans', { bold: true }),
  bold('Permitted claim notes', 62, 886, 726, 15, pine),
  txt(claims, 62, 914, 726, 13, '#4f5750', 'DM Sans', { line: 1.4 }),
  txt('Buyer inquiries: ' + contact, 62, 1020, 726, 14, pine, 'DM Sans', { bold: true })
 ]
 const p1 = page(white, ...p1Items)
 p1.items[2].binding = 'studio'

 const buyerRows = (Array.isArray(data.buyerRows) && data.buyerRows.length)
  ? data.buyerRows
  : [
   ['Variant 1', '', '', '', '', '', '', ''],
   ['Variant 2', '', '', '', '', '', '', ''],
   ['Variant 3', '', '', '', '', '', '', '']
  ]
 const buyerTbl = dataTable(
  'Buyer Specs & Commercial Terms',
  [
   { id: uid(), label: 'Variant', unit: '' },
   { id: uid(), label: 'Pack Size', unit: '' },
   { id: uid(), label: 'Case Pack', unit: '' },
   { id: uid(), label: 'Shelf Life', unit: '' },
   { id: uid(), label: 'Storage', unit: '' },
   { id: uid(), label: 'Unit Cost / Wholesale', unit: '' },
   { id: uid(), label: 'Suggested MSRP', unit: '' },
   { id: uid(), label: 'UPC / GTIN', unit: '' }
  ],
  buyerRows,
  40, 168, 770, 320,
  {
   wrap: true,
   colWeights: [1.35, 0.9, 0.85, 0.9, 0.9, 1.1, 0.95, 1.1],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'All pricing, MOQs, and UPC/GTIN codes blank until confirmed.' }
  }
 )
 const p2 = page(white,
  label(brand.toUpperCase(), 40, 48, 520, 13, pine),
  label('COMMERCIAL TERMS', 580, 48, 230, 13, orange),
  head('Buyer specs & terms', 38, 78, 770, 44, pine),
  txt('Verified product specifications, pack configuration, and wholesale commercial terms for retail category buyers.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  buyerTbl,
  rule(40, 536, 770, '#dfd9ca', 1),
  bold('Category fit & merchandising notes', 40, 560, 770, 16, pine),
  txt(String(data.merchandising || '').trim() || 'Specify target aisle/set placement, cross-merchandising opportunities, and promotional cadence.', 40, 592, 770, 13.5, '#242824', 'DM Sans', { line: 1.48 }),
  rule(40, 736, 770, '#dfd9ca', 1),
  box(40, 770, 770, 120, sand, { radius: 8 }),
  bold('Order & sample inquiries', 66, 796, 718, 17, pine),
  txt(brand + ' · Contact: ' + contact, 66, 830, 718, 14.5, '#242824', 'DM Sans'),
  txt('Request samples, full ingredient decks, spec sheets, and distributor pricing directly.', 66, 858, 718, 13, '#4f5750', 'DM Sans')
 )
 p2.items[0].binding = 'studio'

 const d = make(productName + ' — Buyer Sell Sheet', 'Launch & Pitch', [p1, p2])
 d.details = { studio: brand, client: 'Retail Buyer', contact }
 d.npf = { version: 3, workflow: 'buyer-sell-sheet', createdAt: new Date().toISOString() }
 return d
}

// Register all 5 new Vegan Food Product Development templates (total: 8)
add('Sensory Evaluation Report', 'Testing & Specs', () => buildSensoryReport())
add('Shelf-Life & Stability Testing Plan', 'Testing & Specs', () => buildShelfLifePlan())
add('Vegan Reformulation & Cost-Reduction Brief', 'Proposals', () => buildReformulationBrief())
add('Co-Manufacturer (Co-Man) RFP & Production Brief', 'Launch & Pitch', () => buildCoManRFP())
add('Retail Buyer Sell Sheet', 'Launch & Pitch', () => buildBuyerSellSheet())
