'use strict'
// 4 additional Business & Project Proposal templates under Proposals (total Proposals: 7, total built-in: 18).
// 100% browser-local: zero editor hints on canvas/PDF, zero empty photo boxes,
// stable col.id on all data tables, blank prices/stats/forecasts ($0.00 default), .folio round-trip safe.

// 1. VEGAN FUNDING / GRANT PROPOSAL (Proposals, 4 pages)
function buildFundingGrantProposal(data = {}) {
 const applicant = String(data.applicant || '').trim() || 'Applicant Organization / Studio'
 const projectName = String(data.projectName || '').trim() || 'Vegan Food Innovation Project'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const funder = String(data.funder || '').trim() || 'Funding Body / Grant Reviewer'
 const requested = String(data.requested || '').trim() || 'Requested amount: TBD'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'

 const p1 = vCoverPage({
  studio: applicant,
  kicker: 'Proposals · Funding & Grant',
  mainTitle: 'Funding &\nGrant Proposal',
  productTitle: projectName,
  subtitle: requested,
  preparedLabel: 'SUBMITTED TO',
  recipient: funder,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const p2 = vFlowPage(
  applicant,
  'Executive Summary & Impact',
  'Mission, impact & market',
  'Plant-based problem statement, sustainability/nutrition goals, and target beneficiaries.',
  [
   vResolveRow('Executive summary & funding purpose', data.summary, 'Open', true),
   vResolveRow('Problem statement & market opportunity', data.problem, 'Open', true),
   vResolveRow('Sustainability & nutrition goals', data.impactGoals, 'Open', true),
   vResolveRow('Target beneficiaries / customers', data.beneficiaries, 'Open', true)
  ].filter(Boolean)
 )

 const milestoneTbl = dataTable(
  'Scope, Milestones & Evaluation Plan',
  [
   { id: uid(), label: 'Milestone', unit: '' },
   { id: uid(), label: 'Activity', unit: '' },
   { id: uid(), label: 'Deliverable', unit: '' },
   { id: uid(), label: 'Timeline', unit: '' },
   { id: uid(), label: 'Owner', unit: '' },
   { id: uid(), label: 'Success Metric', unit: '' }
  ],
  [
   ['M1 — Discovery', '', '', '', '', ''],
   ['M2 — Formulation / Pilot', '', '', '', '', ''],
   ['M3 — Testing & Validation', '', '', '', '', ''],
   ['M4 — Reporting & Scale-Up', '', '', '', '', '']
  ],
  40, 174, 770, 520,
  {
   wrap: true,
   colWeights: [1.15, 1.4, 1.25, 0.85, 0.85, 1.35],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'All timelines, owners, and success metrics blank until confirmed.' }
  }
 )
 const p3 = page(white,
  label(applicant.toUpperCase(), 40, 48, 520, 13, pine),
  label('WORK PLAN & EVALUATION', 540, 48, 270, 13, orange),
  head('Milestones & evaluation', 38, 78, 770, 44, pine),
  txt('Outline measurable phases, assigned owners, and objective evaluation criteria for grant reporting.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  milestoneTbl
 )
 p3.items[0].binding = 'studio'

 const budgetRows = [
  ['R&D formulation & trials', 1, 0],
  ['Analytical / safety / shelf-life testing', 1, 0],
  ['Pilot production & packaging', 1, 0],
  ['Project reporting & dissemination', 1, 0]
 ]
 const p4 = page(white,
  label(applicant.toUpperCase(), 40, 48, 520, 13, pine),
  label('BUDGET & GOVERNANCE', 540, 48, 270, 13, orange),
  head('Budget & governance', 38, 78, 770, 44, pine),
  txt('All budget lines start at ' + currency + '0 until verified quotes are entered. Totals recalculate live.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  priceTable(budgetRows, 40, 174, 770, 350, pine, currency),
  rule(40, 560, 770, '#dfd9ca', 1),
  bold('Co-funding, risks & governance notes', 40, 584, 770, 16, pine),
  txt(String(data.governance || '').trim() || 'Co-funding / in-kind contributions: TBD\nKey risks & mitigations: TBD\nGovernance / reporting lead: TBD', 40, 618, 770, 13.5, '#242824', 'DM Sans', { line: 1.5 }),
  rule(40, 790, 770, '#dfd9ca', 1),
  bold('Applicant sign-off', 40, 814, 770, 15, pine),
  txt('Authorized signatory: ____________________   Date: __________   Contact: ' + contact, 40, 846, 770, 13, '#454d47', 'DM Sans')
 )
 p4.items[0].binding = 'studio'

 const d = make(projectName + ' — Funding Proposal', 'Proposals', [p1, p2, p3, p4])
 d.details = { studio: applicant, client: funder, contact }
 d.npf = { version: 3, workflow: 'funding-grant-proposal', currency, createdAt: new Date().toISOString() }
 return d
}

// 2. BRAND PARTNERSHIP & COLLABORATION PROPOSAL (Proposals, 3 pages)
function buildPartnershipProposal(data = {}) {
 const partnerA = String(data.partnerA || '').trim() || 'Partner A (Lead Brand / Studio)'
 const partnerB = String(data.partnerB || '').trim() || 'Partner B (Collaborator)'
 const projectName = String(data.projectName || '').trim() || 'Plant-Based Collaboration Project'
 const contact = String(data.contact || '').trim() || 'partnerships@example.com'
 const collabType = String(data.collabType || '').trim() || 'Co-development · Co-branding · Distribution · R&D'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'

 const p1 = vCoverPage({
  studio: partnerA,
  kicker: 'Proposals · Brand Partnership',
  mainTitle: 'Partnership &\nCollaboration',
  productTitle: projectName,
  subtitle: collabType,
  preparedLabel: 'COLLABORATION WITH',
  recipient: partnerB,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const rolesTbl = dataTable(
  'Roles, Deliverables & Approval Gates',
  [
   { id: uid(), label: 'Area', unit: '' },
   { id: uid(), label: 'Partner A', unit: '' },
   { id: uid(), label: 'Partner B', unit: '' },
   { id: uid(), label: 'Deliverable', unit: '' },
   { id: uid(), label: 'Approval Gate', unit: '' },
   { id: uid(), label: 'Status', unit: '' }
  ],
  [
   ['Concept & positioning', '', '', '', '', ''],
   ['Formulation & trials', '', '', '', '', ''],
   ['Packaging & compliance', '', '', '', '', ''],
   ['Pilot & manufacturing', '', '', '', '', ''],
   ['Marketing & distribution', '', '', '', '', '']
  ],
  40, 174, 770, 520,
  {
   wrap: true,
   colWeights: [1.3, 1.1, 1.1, 1.35, 1.05, 0.8],
   meta: { status: 'Draft', source: collabType, date: '', sampleId: '', conditions: 'Define responsibilities mutually before kickoff.' }
  }
 )
 const p2 = page(white,
  label(partnerA.toUpperCase(), 40, 48, 520, 13, pine),
  label('ROLES & GOVERNANCE', 550, 48, 260, 13, orange),
  head('Roles & approval gates', 38, 78, 770, 44, pine),
  txt('Clarify ownership, shared deliverables, and sign-off checkpoints between both partners.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  rolesTbl
 )
 p2.items[0].binding = 'studio'

 const feeRows = [
  ['Shared R&D & prototyping allocation', 1, 0],
  ['Packaging & design cost-share', 1, 0],
  ['Pilot run / launch activation', 1, 0]
 ]
 const p3 = page(white,
  label(partnerA.toUpperCase(), 40, 48, 520, 13, pine),
  label('COMMERCIAL TERMS & IP', 530, 48, 280, 13, orange),
  head('Commercial terms & sign-off', 38, 78, 770, 44, pine),
  txt('Cost-share / fee table starts at ' + currency + '0 until agreed between partners.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  priceTable(feeRows, 40, 168, 770, 300, pine, currency),
  rule(40, 506, 770, '#dfd9ca', 1),
  bold('IP, confidentiality & timeline placeholders', 40, 530, 770, 16, pine),
  txt('Background IP ownership: To be agreed in writing.\nForeground / co-developed formula IP: To be agreed in writing.\nConfidentiality / NDA: Mutual NDA required before exchanging proprietary formulations.\nTarget launch window: TBD', 40, 564, 770, 13, '#242824', 'DM Sans', { line: 1.55 }),
  rule(40, 744, 770, '#dfd9ca', 1),
  bold('Mutual sign-off', 40, 768, 770, 15, pine),
  txt('Partner A: ____________________   Date: __________\nPartner B: ____________________   Date: __________', 40, 804, 770, 13.5, '#454d47', 'DM Sans', { line: 1.8 })
 )
 p3.items[0].binding = 'studio'

 const d = make(projectName + ' — Partnership Proposal', 'Proposals', [p1, p2, p3])
 d.details = { studio: partnerA, client: partnerB, contact }
 d.npf = { version: 3, workflow: 'partnership-proposal', currency, createdAt: new Date().toISOString() }
 return d
}

// 3. VEGAN FOOD BUSINESS PLAN & FEASIBILITY PROPOSAL (Proposals, 4 pages)
function buildBusinessPlanProposal(data = {}) {
 const company = String(data.company || '').trim() || 'Vegan Food Venture'
 const concept = String(data.concept || '').trim() || 'Business Concept & Feasibility'
 const contact = String(data.contact || '').trim() || 'founders@example.com'
 const targetMarket = String(data.targetMarket || '').trim() || 'Target market & positioning to be defined'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'

 const p1 = vCoverPage({
  studio: company,
  kicker: 'Proposals · Business Plan & Feasibility',
  mainTitle: 'Business Plan\n& Feasibility',
  productTitle: concept,
  subtitle: targetMarket,
  preparedLabel: 'COMPANY',
  recipient: company,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const lineTbl = dataTable(
  'Product Line & Market Landscape',
  [
   { id: uid(), label: 'Product / Line', unit: '' },
   { id: uid(), label: 'Format', unit: '' },
   { id: uid(), label: 'Target Customer', unit: '' },
   { id: uid(), label: 'Channel', unit: '' },
   { id: uid(), label: 'Differentiator', unit: '' },
   { id: uid(), label: 'Price Target', unit: '' }
  ],
  [
   ['Product 1', '', '', '', '', ''],
   ['Product 2', '', '', '', '', ''],
   ['Product 3', '', '', '', '', ''],
   ['Pipeline SKU', '', '', '', '', '']
  ],
  40, 174, 770, 480,
  {
   wrap: true,
   colWeights: [1.3, 0.95, 1.25, 1.0, 1.45, 0.9],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'All price targets and forecasts remain blank until validated.' }
  }
 )
 const p2 = page(white,
  label(company.toUpperCase(), 40, 48, 520, 13, pine),
  label('PRODUCT & MARKET', 550, 48, 260, 13, orange),
  head('Product line & market', 38, 78, 770, 44, pine),
  txt('Document core SKU concepts, intended retail/foodservice channels, and verified differentiation without fabricated market sizing.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  lineTbl
 )
 p2.items[0].binding = 'studio'

 const p3 = vFlowPage(
  company,
  'Operations & Readiness',
  'Supply & compliance',
  'Production approach, sourcing assumptions, food safety, and labeling readiness.',
  [
   vResolveRow('Equipment & co-manufacturer plan', data.operations, 'Open', true),
   vResolveRow('Ingredient sourcing & MOQ notes', data.sourcing, 'Open', true),
   vResolveRow('Food safety, labeling & vegan certification', data.compliance, 'Open', true),
   vResolveRow('Packaging & cold-chain considerations', data.packaging, 'Open', true)
  ].filter(Boolean)
 )

 const startupRows = [
  ['R&D & product validation', 1, 0],
  ['Lab testing & compliance review', 1, 0],
  ['Initial packaging & production run', 1, 0],
  ['Sales, sampling & launch marketing', 1, 0]
 ]
 const riskTbl = dataTable(
  'Risk Matrix & Mitigations',
  [
   { id: uid(), label: 'Risk Area', unit: '' },
   { id: uid(), label: 'Likelihood', unit: '' },
   { id: uid(), label: 'Impact', unit: '' },
   { id: uid(), label: 'Mitigation Plan', unit: '' }
  ],
  [
   ['Ingredient cost volatility', '', '', ''],
   ['Shelf-life / stability drift', '', '', ''],
   ['Co-man MOQ / capacity constraints', '', '', ''],
   ['Regulatory / claim substantiation', '', '', '']
  ],
  40, 540, 770, 320,
  {
   wrap: true,
   colWeights: [1.8, 0.9, 0.9, 2.6],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'Complete likelihood, impact, and mitigations during feasibility review.' }
  }
 )
 const p4 = page(white,
  label(company.toUpperCase(), 40, 48, 520, 13, pine),
  label('STARTUP BUDGET & RISKS', 520, 48, 290, 13, orange),
  head('Budget, risks & next steps', 38, 78, 770, 44, pine),
  txt('Startup budget starts at ' + currency + '0 until supplier and lab quotes are confirmed.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  priceTable(startupRows, 40, 168, 770, 320, pine, currency),
  riskTbl,
  txt('Next steps: confirm top-priority SKUs, obtain written quotes, and validate food safety before commercial launch.', 40, 906, 770, 13, '#454d47', 'DM Sans', { italic: true })
 )
 p4.items[0].binding = 'studio'

 const d = make(company + ' — Business Plan Proposal', 'Proposals', [p1, p2, p3, p4])
 d.details = { studio: company, client: company, contact }
 d.npf = { version: 3, workflow: 'business-plan-proposal', currency, createdAt: new Date().toISOString() }
 return d
}

// 4. PILOT / CONSULTING PROJECT PROPOSAL (Proposals, 3 pages)
function buildConsultingProposal(data = {}) {
 const consultant = String(data.consultant || '').trim() || 'Vegan R&D Consultant / Studio'
 const client = String(data.client || '').trim() || 'Client Company'
 const projectName = String(data.projectName || '').trim() || 'Pilot / Consulting Project'
 const contact = String(data.contact || '').trim() || 'contact@example.com'
 const currency = NPF_CURRENCIES.includes(data.currency) ? data.currency : '$'

 const p1 = vCoverPage({
  studio: consultant,
  kicker: 'Proposals · Pilot & Consulting',
  mainTitle: 'Consulting\nProject Proposal',
  productTitle: projectName,
  subtitle: String(data.objective || '').trim() || 'Defined pilot scope, deliverables & agreed exclusions',
  preparedLabel: 'PREPARED FOR',
  recipient: client,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const workTbl = dataTable(
  'Work Plan, Deliverables & Dependencies',
  [
   { id: uid(), label: 'Phase', unit: '' },
   { id: uid(), label: 'Activity', unit: '' },
   { id: uid(), label: 'Deliverable', unit: '' },
   { id: uid(), label: 'Client Input', unit: '' },
   { id: uid(), label: 'Timeline', unit: '' },
   { id: uid(), label: 'Approval Gate', unit: '' }
  ],
  [
   ['Phase 1 — Discovery', '', '', '', '', ''],
   ['Phase 2 — Execution / Trials', '', '', '', '', ''],
   ['Phase 3 — Review & Handoff', '', '', '', '', '']
  ],
  40, 174, 770, 400,
  {
   wrap: true,
   colWeights: [1.25, 1.35, 1.3, 1.15, 0.85, 1.0],
   meta: { status: 'Draft', source: '', date: '', sampleId: '', conditions: 'Out-of-scope items require separate written estimate.' }
  }
 )
 const p2 = page(white,
  label(consultant.toUpperCase(), 40, 48, 520, 13, pine),
  label('WORK PLAN & DEPENDENCIES', 510, 48, 300, 13, orange),
  head('Work plan & deliverables', 38, 78, 770, 44, pine),
  txt('Clearly scope each phase, expected deliverable, client dependency, and approval gate before starting work.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  workTbl,
  rule(40, 616, 770, '#dfd9ca', 1),
  bold('Out-of-scope boundaries & assumptions', 40, 642, 770, 16, pine),
  txt(String(data.exclusions || '').trim() || '• Formal shelf-life validation, third-party lab assays, and certification audits\n• Additional trial rounds beyond agreed scope\n• Commercial legal/regulatory sign-off & printing costs', 40, 676, 770, 13, '#242824', 'DM Sans', { line: 1.55 })
 )
 p2.items[0].binding = 'studio'

 const feeRows = [
  ['Phase 1 — Discovery & scoping', 1, 0],
  ['Phase 2 — Pilot / consulting execution', 1, 0],
  ['Phase 3 — Final review & handoff', 1, 0]
 ]
 const p3 = page(white,
  label(consultant.toUpperCase(), 40, 48, 520, 13, pine),
  label('FEES & APPROVAL', 560, 48, 250, 13, orange),
  head('Fees, terms & sign-off', 38, 78, 770, 44, pine),
  txt('Fees start at ' + currency + '0 until entered. Totals recalculate live.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  priceTable(feeRows, 40, 168, 770, 310, pine, currency),
  rule(40, 514, 770, '#dfd9ca', 1),
  bold('Payment schedule & explicit exclusions', 40, 538, 770, 16, pine),
  txt('Default payment schedule: 50% at kickoff, 50% at final handoff (editable). Pass-through lab testing, specialty ingredients, shipping, and third-party audit fees are billed separately only after written approval.', 40, 572, 770, 13.5, '#242824', 'DM Sans', { line: 1.5 }),
  rule(40, 720, 770, '#dfd9ca', 1),
  bold('Approval & kickoff', 40, 744, 770, 16, pine),
  txt('Client signature: ____________________   Name / Title: _______________   Date: __________\nReturn approved copy to ' + contact + '.', 40, 780, 770, 13.5, '#454d47', 'DM Sans', { line: 1.8 })
 )
 p3.items[0].binding = 'studio'

 const d = make(projectName + ' — Consulting Proposal', 'Proposals', [p1, p2, p3])
 d.details = { studio: consultant, client, contact }
 d.npf = { version: 3, workflow: 'consulting-proposal', currency, createdAt: new Date().toISOString() }
 return d
}

// Register 4 new Proposal templates (Proposals: 3 → 7, total built-in: 14 → 18)
add('Vegan Funding / Grant Proposal', 'Proposals', () => buildFundingGrantProposal())
add('Brand Partnership & Collaboration Proposal', 'Proposals', () => buildPartnershipProposal())
add('Vegan Food Business Plan & Feasibility Proposal', 'Proposals', () => buildBusinessPlanProposal())
add('Pilot / Consulting Project Proposal', 'Proposals', () => buildConsultingProposal())
