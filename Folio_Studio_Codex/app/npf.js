'use strict'
// New Product Formulation proposal generator & Technical Appendix data helpers.
// 100% browser-local: no external APIs, accounts, or server uploads.

const NPF_STATUSES = ['Confirmed', 'Assumed', 'Open']
const DATA_STATUSES = ['Target', 'Estimate', 'Measured']
const NPF_CURRENCIES = ['$', '€', '£', '₹', '¥', 'CA$', 'AU$']
const NPF_SERIES_COLORS = ['#173d33', '#d25b32', '#245668', '#c5a46d', '#6344d6', '#3da494']

// Strict numeric parser: blank / whitespace -> null (unplotted). Actual "0" -> 0 (plotted!).
function parseStrictNumber(raw) {
 if (raw === null || raw === undefined) return null
 if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
 const cleaned = String(raw).trim().replace(/,/g, '')
 if (cleaned === '') return null
 const n = Number(cleaned)
 return Number.isFinite(n) ? n : null
}

// Deduplicate unit suffix if column label already includes "(unit)" (case-insensitive).
function dedupeUnit(label, unit) {
 const u = String(unit || '').trim()
 if (!u) return ''
 const lbl = String(label || '').trim().toLowerCase()
 if (lbl.includes('(' + u.toLowerCase() + ')')) return ''
 return u
}

// Ensure every column in a technical data table has a stable string ID.
function ensureColumnIds(tbl) {
 if (!tbl || !Array.isArray(tbl.columns)) return tbl
 const seen = new Set()
 tbl.columns = tbl.columns.map((c, i) => {
  const base = typeof c === 'string' ? { label: c, unit: '' } : { ...c }
  let id = (base.id && typeof base.id === 'string' && base.id.trim()) ? base.id.trim() : uid()
  while (seen.has(id)) id = uid()
  seen.add(id)
  return {
   id,
   label: String(base.label ?? ('Col ' + (i + 1))),
   unit: String(base.unit || '')
  }
 })
 return tbl
}

// RFC-4180-style TSV/CSV parser that preserves empty cells ("") and literal "0".
function parseSpreadsheet(text) {
 const input = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trimEnd()
 if (!input) return []
 // Auto-detect delimiter from first line: tab wins for Excel / Google Sheets pastes.
 const firstLine = input.split('\n')[0] || ''
 const delim = firstLine.includes('\t') ? '\t' : (firstLine.includes(',') ? ',' : '\t')
 const rows = []
 let row = [], cell = '', inQuotes = false
 for (let i = 0; i < input.length; i++) {
  const ch = input[i], next = input[i + 1]
  if (inQuotes) {
   if (ch === '"' && next === '"') { cell += '"'; i++ }
   else if (ch === '"') inQuotes = false
   else cell += ch
  } else {
   if (ch === '"' && cell === '') inQuotes = true
   else if (ch === delim) { row.push(cell.trim()); cell = '' }
   else if (ch === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = '' }
   else cell += ch
  }
 }
 row.push(cell.trim())
 rows.push(row)
 const maxCols = Math.max(1, ...rows.map(r => r.length))
 return rows.map(r => {
  const out = r.slice()
  while (out.length < maxCols) out.push('')
  return out
 })
}

// Data table item (independent of Folio's pricing table).
function dataTable(title, columns, rows, x, y, w, h, more = {}) {
 const cols = columns.map((c, i) => {
  if (typeof c === 'string') return { id: uid(), label: c, unit: '' }
  return {
   id: (c.id && typeof c.id === 'string' && c.id.trim()) ? c.id.trim() : uid(),
   label: String(c.label ?? ('Col ' + (i + 1))),
   unit: String(c.unit || '')
  }
 })
 const cleanRows = rows.map(r => cols.map((_, i) => r[i] === undefined || r[i] === null ? '' : String(r[i])))
 return obj('datatable', x, y, w, h, {
  title: String(title || 'Technical Data Table'),
  columns: cols,
  rows: cleanRows,
  color: more.color || pine,
  meta: {
   status: DATA_STATUSES.includes(more.meta?.status) ? more.meta.status : 'Measured',
   source: String(more.meta?.source || ''),
   date: String(more.meta?.date || ''),
   sampleId: String(more.meta?.sampleId || ''),
   conditions: String(more.meta?.conditions || '')
  },
  ...more,
  columns: cols
 })
}

function prototypeComparisonTable(x = 60, y = 165, w = 730, h = 300) {
 return dataTable(
  'Prototype Comparison',
  [
   { id: uid(), label: 'Attribute', unit: '' },
   { id: uid(), label: 'Target', unit: '' },
   { id: uid(), label: 'Prototype A', unit: '' },
   { id: uid(), label: 'Prototype B', unit: '' },
   { id: uid(), label: 'Notes', unit: '' }
  ],
  [
   ['pH', '', '', '', ''],
   ['Water activity (Aw)', '', '', '', ''],
   ['Brix / Solids', '', '', '', ''],
   ['Texture / Viscosity', '', '', '', ''],
   ['Flavor / Sensory', '', '', '', '']
  ],
  x, y, w, h,
  { meta: { status: 'Target', source: '', date: '', sampleId: '', conditions: '' } }
 )
}

// Find all technical data tables across every page of a project.
function getAllDataTables(d) {
 const out = []
 if (!d || !Array.isArray(d.pages)) return out
 for (const [pi, p] of d.pages.entries()) {
  for (const item of p.items) {
   if (item.type === 'datatable') out.push({ pageIndex: pi, pageLabel: 'Page ' + (pi + 1), table: ensureColumnIds(item) })
  }
 }
 return out
}

// Migrate a legacy numeric-index chart.link ({labelCol, valueCols}) to stable column IDs ({labelColId, valueColIds}).
function migrateChartLink(tbl, link) {
 if (!link || typeof link !== 'object') return link
 if (!tbl) return link
 ensureColumnIds(tbl)
 const cols = tbl.columns || []
 const out = { tableId: link.tableId }
 if (typeof link.labelColId === 'string' && link.labelColId) {
  out.labelColId = link.labelColId
 } else if (typeof link.labelCol === 'number' && link.labelCol >= 0 && link.labelCol < cols.length) {
  out.labelColId = cols[link.labelCol].id
 } else {
  out.labelColId = ''
 }
 if (Array.isArray(link.valueColIds)) {
  out.valueColIds = link.valueColIds.filter(id => typeof id === 'string' && id)
 } else if (Array.isArray(link.valueCols)) {
  out.valueColIds = link.valueCols
   .map(ci => (typeof ci === 'number' && ci >= 0 && ci < cols.length) ? cols[ci].id : null)
   .filter(Boolean)
 } else {
  out.valueColIds = []
 }
 return out
}

// Resolve a linked chart against its source data table across the entire document using stable column IDs.
// Returns { ok: true, table, labels, series } or { ok: false, reason, missingTable, table }.
function resolveChartSeries(d, chartItem) {
 const link = chartItem?.link
 if (!link || !link.tableId) return { ok: false, reason: 'No source table linked.', missingTable: true }
 let found = null
 if (d && Array.isArray(d.pages)) {
  for (const p of d.pages) {
   const hit = p.items.find(it => it.type === 'datatable' && it.id === link.tableId)
   if (hit) { found = hit; break }
  }
 }
 if (!found) return { ok: false, reason: 'Source table was removed. Reconnect this chart to a table.', missingTable: true }
 ensureColumnIds(found)
 const cols = found.columns || []

 // Determine stable IDs (gracefully migrate legacy numeric links if encountered)
 const hasIdLink = typeof link.labelColId === 'string' || Array.isArray(link.valueColIds)
 const labelColId = hasIdLink ? link.labelColId : (typeof link.labelCol === 'number' ? cols[link.labelCol]?.id : '')
 const valueColIds = hasIdLink
  ? (Array.isArray(link.valueColIds) ? link.valueColIds : [])
  : (Array.isArray(link.valueCols) ? link.valueCols.map(ci => cols[ci]?.id || ('__missing_' + ci)) : [])

 const labelIdx = labelColId ? cols.findIndex(c => c.id === labelColId) : -1
 if (labelIdx < 0) {
  return { ok: false, reason: 'Selected label/time column was removed. Reconnect columns.', missingTable: false, table: found }
 }
 if (!valueColIds.length) {
  return { ok: false, reason: 'No value column selected. Reconnect columns.', missingTable: false, table: found }
 }

 const resolved = valueColIds.map(id => ({ id, idx: cols.findIndex(c => c.id === id) }))
 const missing = resolved.filter(x => x.idx < 0)
 if (missing.length > 0) {
  return {
   ok: false,
   reason: missing.length === resolved.length
    ? 'Selected value column(s) were removed. Reconnect columns.'
    : `A selected data column was removed (${missing.length} missing). Reconnect columns.`,
   missingTable: false,
   table: found,
   missingColIds: missing.map(m => m.id)
  }
 }

 const labels = found.rows.map(r => String(r[labelIdx] ?? ''))
 const palette = (Array.isArray(chartItem.palette) && chartItem.palette.length) ? chartItem.palette : NPF_SERIES_COLORS
 const series = resolved.map(({ idx: ci }, si) => ({
  colId: cols[ci].id,
  colIndex: ci,
  name: cols[ci].label || ('Series ' + (si + 1)),
  unit: dedupeUnit(cols[ci].label, cols[ci].unit),
  color: palette[si % palette.length],
  values: found.rows.map(r => parseStrictNumber(r[ci])) // null = blank (unplotted), 0 = real zero!
 }))
 return { ok: true, table: found, labels, series }
}


// Preflight check: find charts on the given pages whose source table or selected columns are missing.
function findBrokenChartLinks(d, pages) {
 const list = []
 if (!d || !Array.isArray(d.pages)) return list
 const targetPages = Array.isArray(pages) ? pages : d.pages
 for (const p of targetPages) {
  const pageIndex = d.pages.indexOf(p)
  const pageNumber = pageIndex >= 0 ? pageIndex + 1 : 0
  const titleItem = (p.items || []).find(it => it.type === 'text' && it.font === 'Lora' && String(it.text || '').trim())
  const pageTitle = p.appendixLabel || (titleItem ? String(titleItem.text).replace(/\s+/g, ' ').trim() : ('Page ' + pageNumber))
  for (const item of (p.items || [])) {
   if (item.type !== 'chart' || !item.link || !item.link.tableId) continue
   const res = resolveChartSeries(d, item)
   if (!res.ok) {
    list.push({
     pageIndex,
     pageNumber,
     pageTitle,
     chartId: item.id,
     chartTitle: (item.title && String(item.title).trim()) || (item.kind + ' chart'),
     reason: res.reason,
     missingTable: !!res.missingTable
    })
   }
  }
 }
 return list
}

// Helper for a clean linked chart item using stable column IDs (or legacy numeric indices if table omitted).
function linkedChart(kind, tableId, labelColOrId, valueColsOrIds, x, y, w, h, more = {}) {
 const usesIds = typeof labelColOrId === 'string'
 const link = usesIds
  ? {
     tableId,
     labelColId: labelColOrId,
     valueColIds: Array.isArray(valueColsOrIds) ? valueColsOrIds.slice() : []
    }
  : {
     tableId,
     labelCol: labelColOrId,
     valueCols: Array.isArray(valueColsOrIds) ? valueColsOrIds.slice() : [1]
    }
 return obj('chart', x, y, w, h, {
  kind: ['Bars', 'Line', 'Donut'].includes(kind) ? kind : 'Bars',
  title: String(more.title || ''),
  data: [['No data', 0]],
  color: more.color || pine,
  palette: more.palette || NPF_SERIES_COLORS.slice(0, 4),
  link: more.table ? migrateChartLink(more.table, link) : link
 })
}

// Atomic photo + caption helpers (keeps captions strictly linked to their photo across move/resize/replace/delete/duplicate).
function syncPhotoCaption(items, photo) {
 if (!Array.isArray(items) || !photo || photo.type !== 'image') return null
 const capItem = items.find(it => it.type === 'text' && it.captionFor === photo.id)
 if (!capItem) return null
 capItem.x = photo.x
 capItem.y = photo.y + photo.h + 8
 capItem.w = Math.max(120, photo.w)
 capItem.angle = photo.angle || 0
 if (typeof layout === 'function' && typeof pen !== 'undefined' && typeof pen.measureText === 'function') {
  layout(capItem)
 }
 return capItem
}

function removePhotoWithCaption(items, photoId) {
 if (!Array.isArray(items)) return []
 return items.filter(it => it.id !== photoId && it.captionFor !== photoId)
}

function duplicatePhotoWithCaption(items, photo) {
 const clonePhoto = structuredClone(photo)
 clonePhoto.id = uid()
 clonePhoto.x += 24
 clonePhoto.y += 24
 const out = [clonePhoto]
 const capItem = Array.isArray(items) ? items.find(it => it.type === 'text' && it.captionFor === photo.id) : null
 if (capItem) {
  const cloneCap = structuredClone(capItem)
  cloneCap.id = uid()
  cloneCap.captionFor = clonePhoto.id
  cloneCap.x = clonePhoto.x
  cloneCap.y = clonePhoto.y + clonePhoto.h + 8
  cloneCap.w = Math.max(120, clonePhoto.w)
  out.push(cloneCap)
 }
 return out
}

// Deterministic line wrapper estimate for Page 2 vertical flow (matches canvas width safely in both Node & browser).
function estimateWrappedLines(text, maxWidthPx, fontSize) {
 const s = String(text || '')
 if (!s) return 1
 const avgCharW = fontSize * 0.56
 const maxChars = Math.max(16, Math.floor(maxWidthPx / avgCharW))
 let total = 0
 for (const para of s.split('\n')) {
  if (!para.trim()) { total += 1; continue }
  const words = para.trim().split(/\s+/)
  let lineLen = 0
  let lines = 1
  for (const w of words) {
   const next = lineLen === 0 ? w.length : lineLen + 1 + w.length
   if (next > maxChars) {
    lines += Math.max(1, Math.ceil(w.length / maxChars) - (lineLen === 0 ? 1 : 0))
    lineLen = w.length % maxChars || maxChars
   } else {
    lineLen = next
   }
  }
  total += lines
 }
 return Math.max(1, total)
}

// Format a brief field respecting Confirmed / Assumed / Open status without inventing blank values.
function formatBriefLine(value, status) {
 const v = String(value || '').trim()
 if (v) return v
 if (status === 'Open') return 'To be confirmed at kickoff'
 return 'Not provided'
}

// Create a blank Technical Appendix page (zero created by default!).
// Clean client-facing footer with NO editor instructions.
function buildAppendixPage(appendixNum = 1, studioName = 'FORMULATION STUDIO', theme = pine) {
 const p = page(white,
  label(String(studioName || 'FORMULATION STUDIO').toUpperCase(), 60, 50, 500, 14, theme),
  label('TECHNICAL APPENDIX', 600, 50, 190, 14, orange),
  head('Appendix ' + appendixNum, 58, 82, 730, 42, theme),
  rule(60, 138, 730, theme, 2),
  txt('Supporting tables, prototype photos, and linked measurements.', 60, 1034, 730, 14, '#5d665e', 'DM Sans')
 )
 p.isAppendix = true
 p.appendixLabel = 'Appendix ' + appendixNum
 return p
}

// Build the complete 5-page editable New Product Formulation proposal (or +continuation page if brief is unusually long).
// Zero appendix pages by default. Zero editor instructions on canvas. Never invents values for blank fields.
function buildNPFProposal(brief) {
 const studio = String(brief.studio || '').trim() || 'Formulation Studio'
 const client = String(brief.client || '').trim() || 'Client Company'
 const contact = String(brief.contact || '').trim() || 'contact@example.com'
 const productName = String(brief.productName || '').trim() || 'New Food Product'
 const category = String(brief.category || '').trim() || 'Food / Beverage'
 const market = String(brief.market || '').trim()
 const stage = String(brief.stage || '').trim() || 'Concept'
 const goals = String(brief.goals || '').trim()
 const sensory = String(brief.sensory || '').trim()
 const referenceProduct = String(brief.referenceProduct || '').trim()
 const constraints = String(brief.constraints || '').trim()
 const targetCost = String(brief.targetCost || '').trim()
 const packaging = String(brief.packaging || '').trim()
 const storage = String(brief.storage || '').trim()
 const timing = String(brief.timing || '').trim()
 const clientInputs = String(brief.clientInputs || '').trim()
 const dependencies = String(brief.dependencies || '').trim()
 const concepts = Math.max(1, Math.min(20, Math.round(Number(brief.concepts) || 2)))
 const rounds = Math.max(0, Math.min(20, Math.round(Number(brief.rounds) || 2)))
 const currency = NPF_CURRENCIES.includes(brief.currency) ? brief.currency : '$'
 const feeDiscovery = Math.max(0, Number(brief.feeDiscovery) || 0)
 const feeBench = Math.max(0, Number(brief.feeBench) || 0)
 const feeHandoff = Math.max(0, Number(brief.feeHandoff) || 0)
 const coverPhotoSrc = (typeof brief.coverPhotoSrc === 'string' && brief.coverPhotoSrc.trim()) ? brief.coverPhotoSrc.trim() : ''
 const statusMap = brief.statuses || {}
 const st = k => NPF_STATUSES.includes(statusMap[k]) ? statusMap[k] : 'Confirmed'

 const theme = pine
 const accent = orange

 // Subtle editorial status pill renderer
 const statusBadgeColor = s => s === 'Confirmed' ? '#173d33' : (s === 'Assumed' ? '#8a6219' : '#b84b26')
 const statusBgColor = s => s === 'Confirmed' ? '#e7efe9' : (s === 'Assumed' ? '#f7f1e3' : '#f6eae4')
 const badge = (s, x, y) => s ? [
  box(x, y, 108, 22, statusBgColor(s), { radius: 11 }),
  txt(s.toUpperCase(), x, y + 5, 108, 10.5, statusBadgeColor(s), 'DM Sans', { bold: true, align: 'center', spacing: 1 })
 ] : []

 // ---------- PAGE 1: COVER (Clean editorial cover; NO placeholder box when no photo!) ----------
 const coverItems = [
  box(0, 0, 850, 500, theme),
  box(0, 496, 850, 8, '#c5a46d'),
  label(studio.toUpperCase(), 62, 66, 720, 17, '#c5d2c5'),
  txt('New Product\nFormulation', 58, 148, 730, 80, white, 'Lora', { spacing: -2.6, line: 1.08 }),
  rule(62, 346, 74, accent, 4),
  txt(productName, 62, 368, 720, productName.length > 36 ? 28 : 34, '#f5ebd6', 'DM Sans', { bold: true, spacing: -0.5, line: 1.18 }),
  txt(category + ' · ' + stage, 62, 368 + Math.ceil(estimateWrappedLines(productName, 720, productName.length > 36 ? 28 : 34) * (productName.length > 36 ? 28 : 34) * 1.18) + 12, 720, 18, '#d6ded4', 'DM Sans'),
  label('PREPARED FOR', 62, 566, coverPhotoSrc ? 440 : 728, 14, theme),
  head(client, 59, 598, coverPhotoSrc ? 445 : 728, 42, theme)
 ]
 if (coverPhotoSrc) {
  coverItems.push(pic(coverPhotoSrc, 530, 558, 260, 220, { radius: 8, coverPhoto: true }))
 }
 coverItems.push(
  rule(62, 830, 728, theme, 1.5),
  txt('Prepared by ' + studio, 62, 868, 728, 21, theme),
  txt('Contact: ' + contact, 62, 910, 728, 20, theme),
  txt('Proposal · ' + new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), 62, 956, 728, 15, '#6a7068', 'DM Sans')
 )
 const coverPage = page(sand, ...coverItems)

 // ---------- PAGE 2: PROJECT BRIEF ----------
 // Strict status integrity:
 // - Packaging and Storage are ALWAYS separate rows so differing statuses never collapse.
 // - Blank fields NEVER display a "Confirmed" badge.
 // - "To be confirmed at kickoff" appears ONLY when status === 'Open'.
 const briefItems = []
 const addBriefRow = (heading, value, key, alwaysShow = false) => {
  const rawStatus = NPF_STATUSES.includes(statusMap[key]) ? statusMap[key] : null
  const v = String(value || '').trim()
  if (!v) {
   if (rawStatus === 'Open') {
    briefItems.push({ heading, value: 'To be confirmed at kickoff', status: 'Open' })
    return
   }
   if (!alwaysShow) return
   // Blank non-open core row: NEVER show "Confirmed" badge!
   briefItems.push({ heading, value: 'Not provided', status: rawStatus === 'Assumed' ? 'Assumed' : null })
   return
  }
  briefItems.push({ heading, value: v, status: rawStatus || 'Confirmed' })
 }
 addBriefRow('Product objective & goals', goals, 'goals', true)
 addBriefRow('Target customer / market', market, 'market', true)
 addBriefRow('Sensory targets', sensory, 'sensory', false)
 addBriefRow('Reference product', referenceProduct, 'referenceProduct', false)
 addBriefRow('Ingredient & allergen constraints', constraints, 'constraints', false)
 addBriefRow('Target unit cost', targetCost, 'targetCost', false)
 addBriefRow('Packaging', packaging, 'packaging', false)
 addBriefRow('Storage assumptions', storage, 'storage', false)
 addBriefRow('Target timing', timing, 'timing', true)
 addBriefRow('Agreed client inputs', clientInputs, 'clientInputs', false)
 addBriefRow('Known dependencies', dependencies, 'dependencies', false)

 // Dynamic vertical flow layout so long realistic briefs never overlap or clip.
 const layoutBriefRows = (items, bodySize, lineH, topPad, bottomPad, startY = 184, maxY = 1004) => {
  const placed = []
  let y = startY
  for (const it of items) {
   const lines = estimateWrappedLines(it.value, 728, bodySize)
   const textH = Math.ceil(lines * bodySize * lineH)
   const rowH = topPad + textH + bottomPad
   placed.push({ it, y, rowH })
   y += rowH
  }
  return { placed, endY: y, fits: y <= maxY }
 }

 const presets = [
  { bodySize: 14, lineH: 1.38, topPad: 36, bottomPad: 14 },
  { bodySize: 13, lineH: 1.33, topPad: 33, bottomPad: 11 },
  { bodySize: 12.2, lineH: 1.28, topPad: 30, bottomPad: 9 },
  { bodySize: 11.5, lineH: 1.25, topPad: 28, bottomPad: 8 }
 ]
 let chosenPreset = presets[presets.length - 1]
 let flow = layoutBriefRows(briefItems, chosenPreset.bodySize, chosenPreset.lineH, chosenPreset.topPad, chosenPreset.bottomPad)
 for (const pr of presets) {
  const attempt = layoutBriefRows(briefItems, pr.bodySize, pr.lineH, pr.topPad, pr.bottomPad)
  if (attempt.fits) { chosenPreset = pr; flow = attempt; break }
 }

 const renderRow = ({ it, y }, pr) => [
  rule(60, y, 730, '#e0dcd2', 1),
  bold(it.heading, 60, y + 9, 595, Math.max(13, pr.bodySize + 1.5), theme),
  ...badge(it.status, 682, y + 6),
  txt(it.value, 60, y + pr.topPad, 728, pr.bodySize, '#242824', 'DM Sans', { line: pr.lineH })
 ]

 const briefPages = []
 if (flow.fits) {
  briefPages.push(page(white,
   label(studio.toUpperCase(), 60, 50, 730, 14, theme),
   head('Project brief', 57, 84, 730, 50, theme),
   txt('Summary of project inputs and current status for ' + productName + '. Targets are working targets, not guaranteed results.', 60, 146, 730, 14.5, '#5d665e', 'DM Sans'),
   ...flow.placed.flatMap(entry => renderRow(entry, chosenPreset)),
   txt('Status legend: Confirmed = agreed for scoping · Assumed = working planning basis · Open = decision needed', 60, 1032, 730, 12.5, '#6a7068', 'DM Sans', { italic: true })
  ))
 } else {
  // Extraordinary length: paginate cleanly onto continuation page(s) with zero clipping!
  const pr = presets[1]
  const chunks = [[]]
  let curY = 184
  for (const it of briefItems) {
   const lines = estimateWrappedLines(it.value, 728, pr.bodySize)
   const rowH = pr.topPad + Math.ceil(lines * pr.bodySize * pr.lineH) + pr.bottomPad
   if (curY + rowH > 1004 && chunks[chunks.length - 1].length > 0) {
    chunks.push([])
    curY = 160
   }
   chunks[chunks.length - 1].push({ it, y: curY, rowH })
   curY += rowH
  }
  chunks.forEach((chunk, ci) => {
   briefPages.push(page(white,
    label(studio.toUpperCase(), 60, 50, 730, 14, theme),
    head(ci === 0 ? 'Project brief' : 'Project brief (cont.)', 57, 84, 730, 50, theme),
    ...(ci === 0 ? [txt('Summary of project inputs and current status for ' + productName + '. Targets are working targets, not guaranteed results.', 60, 146, 730, 14.5, '#5d665e', 'DM Sans')] : []),
    ...chunk.flatMap(entry => renderRow(entry, pr)),
    txt('Status legend: Confirmed = agreed for scoping · Assumed = working planning basis · Open = decision needed', 60, 1032, 730, 12.5, '#6a7068', 'DM Sans', { italic: true })
   ))
  })
 }

 // ---------- PAGE 3: SCOPE OF WORK ----------
 const phases = [
  {
   num: 'PHASE 01',
   title: 'Discovery and feasibility',
   work: 'Confirm brief, target specs, ingredient constraints, and reference benchmarks.',
   deliverable: 'Short summary of ingredient, process, and feasibility considerations.',
   input: 'Confirmed brief, reference samples, existing specs, and restriction list.',
   approval: 'Client approves brief and direction before bench work begins.'
  },
  {
   num: 'PHASE 02',
   title: 'Bench formulation',
   work: `Develop ${concepts} prototype concept${concepts === 1 ? '' : 's'}, compare against agreed targets, and execute up to ${rounds} refinement round${rounds === 1 ? '' : 's'}.`,
   deliverable: `Prototype samples (${concepts} concept${concepts === 1 ? '' : 's'}) with brief comparison notes.`,
   input: 'Consolidated team feedback within agreed review window and concept selection.',
   approval: 'Client selects leading concept and approves refinement direction.'
  },
  {
   num: 'PHASE 03',
   title: 'Formula handoff',
   work: 'Compile final agreed bench formula, supplier specs, processing steps, and open validation questions.',
   deliverable: 'Bench formula sheet, ingredient specs, processing notes, and open questions for pilot/validation.',
   input: 'Written confirmation of final selected concept.',
   approval: 'Client reviews handoff package and decides on any follow-on work.'
  }
 ]

 const scopeElements = phases.flatMap((ph, i) => {
  const y = 186 + i * 272
  return [
   box(60, y, 730, 252, '#f8f5ed', { radius: 10 }),
   box(60, y, 6, 252, i === 1 ? accent : theme),
   label(ph.num, 86, y + 18, 200, 13, accent),
   bold(ph.title, 86, y + 38, 680, 25, theme),
   rule(86, y + 76, 678, '#dfd9ca', 1),
   bold('WORK', 86, y + 88, 325, 12, '#5d665e'),
   txt(ph.work, 86, y + 106, 325, 15, '#242824', 'DM Sans', { line: 1.38 }),
   bold('DELIVERABLE', 435, y + 88, 330, 12, '#5d665e'),
   txt(ph.deliverable, 435, y + 106, 330, 15, '#242824', 'DM Sans', { line: 1.38 }),
   bold('CLIENT INPUT', 86, y + 184, 325, 12, '#5d665e'),
   txt(ph.input, 86, y + 202, 325, 14, '#242824', 'DM Sans', { line: 1.36 }),
   bold('APPROVAL GATE', 435, y + 184, 330, 12, theme),
   txt(ph.approval, 435, y + 202, 330, 14, theme, 'DM Sans', { line: 1.36 })
  ]
 })

 const scopePage = page(white,
  label(studio.toUpperCase(), 60, 50, 730, 14, theme),
  head('Scope of work', 57, 84, 730, 50, theme),
  txt(`${concepts} prototype concept${concepts === 1 ? '' : 's'} · ${rounds} included refinement round${rounds === 1 ? '' : 's'} · ${stage}`, 60, 146, 730, 16, '#5d665e', 'DM Sans'),
  ...scopeElements,
  txt('Out-of-scope work requires a separate written estimate and approval before it begins.', 60, 1020, 730, 14, '#6a7068', 'DM Sans', { italic: true })
 )

 // ---------- PAGE 4: PROJECT FEES (reuses Folio priceTable! NO editor instructions on canvas!) ----------
 const feeRows = [
  ['Discovery and feasibility', 1, feeDiscovery],
  [`Bench formulation (${concepts} concepts, ${rounds} rounds)`, 1, feeBench],
  ['Formula handoff', 1, feeHandoff]
 ]
 const feesPage = page(white,
  label(studio.toUpperCase(), 60, 50, 730, 14, theme),
  head('Project fees', 57, 84, 730, 50, theme),
  txt(`Fixed phase fees in ${currency} covering the scope outlined on Page 3.`, 60, 146, 730, 15, '#5d665e', 'DM Sans'),
  priceTable(feeRows, 60, 210, 730, 390, theme, currency),
  rule(60, 650, 730, '#dfd9ca', 1),
  bold('Notes on fees & pass-throughs', 60, 676, 730, 21, theme),
  txt('Fixed phase fees cover the scope described on Page 3. Third-party laboratory testing, specialty ingredient purchases, shipping, and travel (if requested) are billed separately only with prior written approval.', 60, 712, 730, 17, '#242824', 'DM Sans', { line: 1.5 })
 )

 // ---------- PAGE 5: TERMS & NEXT STEPS ----------
 const termsPage = page(theme,
  label(studio.toUpperCase(), 60, 50, 730, 14, sand),
  head('Terms and next steps', 57, 84, 730, 50, sand),
  rule(60, 168, 730, sand, 1),
  bold('Payment schedule', 60, 198, 730, 24, sand),
  txt('50% at kickoff and 50% at handoff. Work on each phase begins after the prior approval gate and applicable payment are received.', 60, 240, 725, 19, '#f2ecdf', 'DM Sans', { line: 1.5 }),
  rule(60, 344, 730, '#4d6f65', 1),
  bold('Separate estimate & written approval required', 60, 374, 730, 24, '#f2d3a8'),
  txt('The following are outside this base proposal and require a separate estimate and written approval before starting:\n\n• Additional prototype concepts or refinement rounds\n• Third-party analytical or microbiological testing\n• Shelf-life validation studies\n• Formal regulatory or label compliance review\n• Pilot plant trials or commercial production runs', 60, 418, 725, 18, '#f2ecdf', 'DM Sans', { line: 1.55 }),
  rule(60, 692, 730, '#4d6f65', 1),
  bold('Confirm and kick off', 60, 722, 730, 24, sand),
  txt('Review the deliverables and fees. Send any changes to ' + contact + '.', 60, 764, 725, 19, '#f2ecdf', 'DM Sans', { line: 1.48 }),
  txt('To proceed, reply with your approval of this proposal and your preferred kickoff date. We will then schedule Phase 1 kickoff to confirm any open brief items.', 60, 830, 725, 18, '#d9e3da', 'DM Sans', { line: 1.48 }),
  txt('Thank you for considering ' + studio + '.', 60, 990, 730, 20, sand, 'Lora', { italic: true })
 )

 const d = make(productName + ' — Proposal', 'Proposals', [coverPage, ...briefPages, scopePage, feesPage, termsPage])
 d.details = { studio, client, contact }
 d.npf = {
  version: 2,
  productName,
  category,
  stage,
  concepts,
  rounds,
  currency,
  createdAt: new Date().toISOString()
 }

 // Wire bindings so existing Client details dialog updates matching fields cleanly
 coverPage.items[2].binding = 'studio'
 coverPage.items[8].binding = 'client'
 const preparedIdx = coverPage.items.findIndex(it => it.type === 'text' && it.text.startsWith('Prepared by '))
 const contactIdx = coverPage.items.findIndex(it => it.type === 'text' && it.text.startsWith('Contact: '))
 if (preparedIdx >= 0) coverPage.items[preparedIdx].binding = 'prepared'
 if (contactIdx >= 0) coverPage.items[contactIdx].binding = 'contact'

 briefPages.forEach(bp => { bp.items[0].binding = 'studio' })
 scopePage.items[0].binding = 'studio'
 feesPage.items[0].binding = 'studio'
 termsPage.items[0].binding = 'studio'
 termsPage.items[10].binding = 'confirm'
 termsPage.items[12].binding = 'thanks'

 return d
}

// Default sample template entry registered in Folio Studio's Templates gallery
function buildNPFTemplatePreview() {
 return buildNPFProposal({
  studio: 'Studio Name',
  client: 'Client Company',
  contact: 'hello@example.com',
  productName: 'New Product Formulation',
  category: 'Food / Beverage',
  market: 'Retail / Direct-to-consumer',
  stage: 'Benchtop development',
  goals: 'Define product concept, formulation targets, and feasibility roadmap.',
  sensory: 'Texture, flavor, and appearance targets confirmed during discovery.',
  referenceProduct: '',
  constraints: '',
  targetCost: '',
  packaging: '',
  storage: '',
  timing: '',
  clientInputs: 'Brief approval, reference samples, and relevant ingredient specs.',
  dependencies: '',
  concepts: 2,
  rounds: 2,
  currency: '$',
  feeDiscovery: 0,
  feeBench: 0,
  feeHandoff: 0,
  statuses: {
   goals: 'Assumed',
   market: 'Assumed',
   sensory: 'Assumed',
   timing: 'Open',
   clientInputs: 'Confirmed'
  }
 })
}

// Replaced in primary picker by the 3 Vegan Food Product Development workflows (app/vegan.js).
// buildNPFProposal() remains available for backward compatibility.
