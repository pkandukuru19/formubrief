'use strict'
// Custom Template Builder from Scratch (100% browser-local via localStorage)
// + Built-in "Proposal & Pre-Launch Checklist" template (bringing built-in count to 14).
// Zero editor hints on canvas/PDF, stable col.id on all data tables, blank default values.

const CUSTOM_TPL_STORAGE_KEY = 'folio.vegan.customTemplates'

const CORE_PROPOSAL_CHECKLIST = [
 'Title Page & Cover Letter',
 'Executive Summary',
 'Problem Statement & Market Analysis',
 'Proposed Solution & Product Positioning',
 'Implementation & Go-to-Market Plan',
 'Pricing, Budget & Financial Projections',
 'Company Background & Social Proof',
 'Terms, Conditions & Call to Action'
]

const PRELAUNCH_READINESS_CHECKLIST = [
 'Legal & IP Clearance',
 'Operations & Supply Chain Brief',
 'Sales & Support Enablement'
]

const CUSTOM_SECTION_TYPES = [
 'Text section',
 'Editable data table',
 'Pricing / Fee table',
 'Photo + Caption page',
 'Checklist table'
]

// =========================================================================
// Built-in 14th Template: Proposal & Pre-Launch Checklist (Proposals, 3 pages)
// =========================================================================
function buildProposalChecklistDoc(data = {}) {
 const studio = String(data.studio || '').trim() || 'Vegan R&D Studio'
 const client = String(data.client || '').trim() || 'Client Company'
 const productName = String(data.productName || '').trim() || 'Vegan Product Proposal'
 const contact = String(data.contact || '').trim() || 'contact@example.com'

 const p1 = vCoverPage({
  studio,
  kicker: 'Proposals · Readiness Checklist',
  mainTitle: 'Proposal &\nPre-Launch',
  productTitle: productName,
  subtitle: 'Core Proposal Document Checklist & Pre-Launch Readiness',
  preparedLabel: 'PREPARED FOR',
  recipient: client,
  contact,
  coverPhotoSrc: data.coverPhotoSrc
 })

 const coreTbl = dataTable(
  'Core Proposal Document Checklist',
  [
   { id: uid(), label: 'Section', unit: '' },
   { id: uid(), label: 'Status', unit: '' },
   { id: uid(), label: 'Owner', unit: '' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  CORE_PROPOSAL_CHECKLIST.map(s => [s, '', '', '']),
  40, 174, 770, 620,
  {
   wrap: true,
   colWeights: [2.6, 0.9, 1.0, 1.9],
   meta: { status: 'Checklist', source: 'Inspired by standard business proposal checklists', date: '', sampleId: '', conditions: 'Leave Status, Owner, and Notes blank until reviewed.' }
  }
 )
 const p2 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('CORE PROPOSAL (8 SECTIONS)', 530, 48, 280, 13, orange),
  head('Core proposal checklist', 38, 78, 770, 44, pine),
  txt('Verify every required section is drafted, factually grounded, and approved before client submission.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  coreTbl,
  txt('Inspired by standard business proposal checklists. Not legal, regulatory, or compliance advice.', 40, 992, 770, 11, '#6a7068', 'DM Sans', { italic: true })
 )
 p2.items[0].binding = 'studio'

 const readyTbl = dataTable(
  'Supporting Documents & Pre-Launch Readiness',
  [
   { id: uid(), label: 'Readiness Item', unit: '' },
   { id: uid(), label: 'Status', unit: '' },
   { id: uid(), label: 'Owner', unit: '' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  PRELAUNCH_READINESS_CHECKLIST.map(s => [s, '', '', '']),
  40, 174, 770, 310,
  {
   wrap: true,
   colWeights: [2.6, 0.9, 1.0, 1.9],
   meta: { status: 'Checklist', source: 'Pre-launch readiness', date: '', sampleId: '', conditions: 'Confirm sign-off with qualified legal, ops, and commercial owners.' }
  }
 )
 const p3 = page(white,
  label(studio.toUpperCase(), 40, 48, 520, 13, pine),
  label('PRE-LAUNCH READINESS', 550, 48, 260, 13, orange),
  head('Supporting readiness items', 38, 78, 770, 44, pine),
  txt('Track legal/IP, operations/supply chain, and sales/support readiness ahead of launch.', 40, 130, 770, 12.5, '#5d665e', 'DM Sans', { line: 1.3 }),
  readyTbl,
  rule(40, 528, 770, '#dfd9ca', 1),
  bold('Review sign-off notes', 40, 552, 770, 16, pine),
  txt('Reviewer: ____________________   Date: __________   Approval decision: ______________', 40, 588, 770, 13.5, '#242824', 'DM Sans'),
  txt('Inspired by standard business proposal checklists. Consult qualified counsel for legal, IP, or labeling claims.', 40, 992, 770, 11, '#6a7068', 'DM Sans', { italic: true })
 )
 p3.items[0].binding = 'studio'

 const d = make(productName + ' — Proposal Checklist', 'Proposals', [p1, p2, p3])
 d.details = { studio, client, contact }
 d.npf = { version: 3, workflow: 'proposal-checklist', createdAt: new Date().toISOString() }
 return d
}

// Register 14th built-in template under Proposals
add('Proposal & Pre-Launch Checklist', 'Proposals', () => buildProposalChecklistDoc())

// =========================================================================
// Custom Template Persistence (localStorage, browser-local, safe fallback)
// =========================================================================
function loadCustomTemplates(storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 try {
  if (!storage) return []
  const raw = storage.getItem(CUSTOM_TPL_STORAGE_KEY)
  const arr = raw ? JSON.parse(raw) : []
  return Array.isArray(arr) ? arr.filter(t => t && typeof t.id === 'string' && typeof t.name === 'string' && Array.isArray(t.sections)) : []
 } catch {
  return []
 }
}

function persistCustomTemplates(list, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 if (!storage) return false
 storage.setItem(CUSTOM_TPL_STORAGE_KEY, JSON.stringify(list))
 return true
}

function saveCustomTemplate(def, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 const list = loadCustomTemplates(storage)
 const entry = {
  id: def.id || uid(),
  name: String(def.name || '').trim() || 'Untitled Custom Template',
  category: String(def.category || '').trim() || 'Proposals',
  foodCategory: String(def.foodCategory || '').trim() || 'All / General',
  description: String(def.description || '').trim(),
  sections: (Array.isArray(def.sections) && def.sections.length ? def.sections : [{ title: 'Overview', type: 'Text section', prompt: '' }]).map(s => ({
   title: String(s.title || '').trim() || 'Section',
   type: CUSTOM_SECTION_TYPES.includes(s.type) ? s.type : 'Text section',
   prompt: String(s.prompt || '').trim()
  })),
  updatedAt: new Date().toISOString()
 }
 const i = list.findIndex(x => x.id === entry.id)
 if (i >= 0) list[i] = entry
 else list.push(entry)
 persistCustomTemplates(list, storage)
 return entry
}

function duplicateCustomTemplate(id, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 const list = loadCustomTemplates(storage)
 const src = list.find(x => x.id === id)
 if (!src) return null
 const copy = { ...src, id: uid(), name: src.name + ' (Copy)', updatedAt: new Date().toISOString() }
 list.push(copy)
 persistCustomTemplates(list, storage)
 return copy
}

function deleteCustomTemplate(id, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 const list = loadCustomTemplates(storage).filter(x => x.id !== id)
 persistCustomTemplates(list, storage)
 return list
}

function buildDocFromCustomTemplate(def, overrideFoodCat = null) {
 const name = String(def?.name || '').trim() || 'Custom Vegan Template'
 const category = String(def?.category || '').trim() || 'Proposals'
 const docType = ['Research & Planning', 'Proposals', 'Recipes & Formulation', 'Testing & Specs', 'Safety & Compliance', 'Launch & Pitch', 'Portfolios'].includes(category) ? category : 'Proposals'
 const foodCat = (overrideFoodCat && overrideFoodCat !== 'All / General') ? overrideFoodCat : (def?.foodCategory || 'All / General')
 const desc = String(def?.description || '').trim() || 'Custom browser-local template'
 const sections = (Array.isArray(def?.sections) && def.sections.length)
  ? def.sections
  : [{ title: 'Overview', type: 'Text section', prompt: '' }]

 const pages = []
 // Page 1: clean editorial cover (zero empty photo box!)
 pages.push(vCoverPage({
  studio: 'Vegan R&D Studio',
  kicker: docType + (foodCat && foodCat !== 'All / General' ? ' · ' + foodCat : ''),
  mainTitle: name.length > 26 ? name.slice(0, 26) + '\n' + name.slice(26, 52) : name,
  productTitle: desc,
  subtitle: sections.length + ' custom section' + (sections.length === 1 ? '' : 's') + (foodCat && foodCat !== 'All / General' ? ' · ' + foodCat : ''),
  preparedLabel: 'TEMPLATE CATEGORY',
  recipient: docType,
  contact: 'contact@example.com',
  coverPhotoSrc: ''
 }))

 sections.forEach((sec, idx) => {
  const sTitle = String(sec.title || '').trim() || ('Section ' + (idx + 1))
  const sPrompt = String(sec.prompt || '').trim()
  const sType = CUSTOM_SECTION_TYPES.includes(sec.type) ? sec.type : 'Text section'
  const header = [
   label('VEGAN R&D STUDIO', 40, 48, 520, 13, pine),
   label('SECTION ' + (idx + 1), 580, 48, 230, 13, orange),
   head(sTitle, 38, 78, 770, 44, pine)
  ]
  if (sPrompt) header.push(txt(sPrompt, 40, 130, 770, 13, '#5d665e', 'DM Sans', { line: 1.35 }))
  const topY = sPrompt ? 176 : 148

  if (sType === 'Editable data table') {
   const extraRows = (foodCat !== 'All / General' && typeof FOOD_CATEGORY_CHECKS !== 'undefined' && FOOD_CATEGORY_CHECKS[foodCat] && idx === 0)
    ? FOOD_CATEGORY_CHECKS[foodCat].map(ch => [ch, '', '', ''])
    : [['', '', '', ''], ['', '', '', ''], ['', '', '', ''], ['', '', '', '']]
   const tbl = dataTable(
    sTitle,
    [
     { id: uid(), label: 'Item / Parameter', unit: '' },
     { id: uid(), label: 'Target / Spec', unit: '' },
     { id: uid(), label: 'Measured / Actual', unit: '' },
     { id: uid(), label: 'Notes', unit: '' }
    ],
    extraRows,
    40, topY, 770, Math.min(620, Math.max(300, extraRows.length * 58 + 110)),
    { wrap: true, colWeights: [1.8, 1.3, 1.3, 1.8], meta: { status: 'Blank', source: foodCat, date: '', sampleId: '', conditions: 'Values intentionally blank until measured.' } }
   )
   const p = page(white, ...header, tbl)
   p.items[0].binding = 'studio'
   pages.push(p)
  } else if (sType === 'Pricing / Fee table') {
   const tbl = priceTable([['Line item 1', 1, 0], ['Line item 2', 1, 0], ['Line item 3', 1, 0]], 40, topY, 770, 340, pine, '$')
   const p = page(white, ...header, txt('All line items start at $0 until quoted. Totals recalculate live when updated.', 40, topY - 26, 770, 12, '#6a7068', 'DM Sans', { italic: true }), tbl)
   p.items[0].binding = 'studio'
   pages.push(p)
  } else if (sType === 'Checklist table') {
   const rows = [
    ['Check item 1', '', '', ''],
    ['Check item 2', '', '', ''],
    ['Check item 3', '', '', ''],
    ['Check item 4', '', '', '']
   ]
   if (foodCat !== 'All / General' && typeof FOOD_CATEGORY_CHECKS !== 'undefined' && FOOD_CATEGORY_CHECKS[foodCat]) {
    rows.length = 0
    FOOD_CATEGORY_CHECKS[foodCat].forEach(ch => rows.push([ch, '', '', '']))
   }
   const tbl = dataTable(
    sTitle,
    [
     { id: uid(), label: 'Item / Check', unit: '' },
     { id: uid(), label: 'Status', unit: '' },
     { id: uid(), label: 'Owner', unit: '' },
     { id: uid(), label: 'Notes', unit: '' }
    ],
    rows,
    40, topY, 770, Math.min(620, Math.max(300, rows.length * 58 + 110)),
    { wrap: true, colWeights: [2.2, 0.9, 1.0, 1.9], meta: { status: 'Checklist', source: foodCat, date: '', sampleId: '', conditions: 'Leave Status, Owner, and Notes blank until verified.' } }
   )
   const p = page(white, ...header, tbl)
   p.items[0].binding = 'studio'
   pages.push(p)
  } else if (sType === 'Photo + Caption page') {
   const p = page(white, ...header, txt('Use Uploads in the editor to add a photo and caption on this page. No empty placeholder box is exported when omitted.', 40, topY, 770, 13, '#6a7068', 'DM Sans', { italic: true }))
   p.items[0].binding = 'studio'
   pages.push(p)
  } else {
   // Text section
   const p = page(white, ...header, rule(40, topY, 770, '#e0dcd2', 1), txt(sPrompt || 'Add verified content for this section.', 40, topY + 20, 770, 14, '#242824', 'DM Sans', { line: 1.5 }))
   p.items[0].binding = 'studio'
   pages.push(p)
  }
 })

 const d = make(name, docType, pages)
 d.details = { studio: 'Vegan R&D Studio', client: 'Client / Project', contact: 'contact@example.com' }
 d.npf = { version: 3, workflow: 'custom-template', customTemplateId: def?.id || null, foodCategory: foodCat, createdAt: new Date().toISOString() }
 return d
}
