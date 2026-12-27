const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

const context = vm.createContext({
  crypto: require('node:crypto').webcrypto,
  structuredClone: globalThis.structuredClone,
  document: {
    createElement: () => ({ getContext: () => ({}) }),
    querySelector: () => ({})
  }
})
const source = ['templates', 'npf', 'vegan', 'draw', 'export']
  .map(n => fs.readFileSync(path.join(__dirname, '../app', n + '.js'), 'utf8'))
  .join('\n')
const run = code => { const r = vm.runInContext(code, context); return (r !== undefined && r !== null) ? JSON.parse(JSON.stringify(r)) : r }
vm.runInContext('const $=q=>document.querySelector(q);\n' + source, context)

test('NPF generates exactly 5 pages with zero appendix pages, clean cover, and zero editor instructions on canvas', () => {
  const res = run(`(() => {
    const d = buildNPFProposal({
      studio: 'Botanica R&D',
      client: 'Meadow Foods',
      contact: 'info@meadow.example',
      productName: 'Oat Protein Bar',
      category: 'Nutrition Bar',
      stage: 'Benchtop',
      market: 'US natural retail',
      goals: '12g protein, clean-label',
      sensory: '',
      referenceProduct: '',
      constraints: 'Nut-free',
      targetCost: '',
      packaging: '',
      storage: '',
      timing: '',
      clientInputs: '',
      dependencies: '',
      concepts: 3,
      rounds: 2,
      currency: '$',
      feeDiscovery: 1200,
      feeBench: 4800,
      feeHandoff: 1500,
      statuses: { goals: 'Confirmed', market: 'Confirmed', timing: 'Open', targetCost: 'Assumed' }
    })
    const app = buildAppendixPage(1, 'Botanica R&D')
    return {
      pageCount: d.pages.length,
      appendixCount: d.pages.filter(p => p.isAppendix).length,
      details: d.details,
      feeTotal: getTotal(d.pages[3].items.find(i => i.type === 'table')),
      allText: JSON.stringify(d.pages),
      appText: JSON.stringify(app),
      hasCoverImage: d.pages[0].items.some(i => i.type === 'image')
    }
  })()`)
  assert.equal(res.pageCount, 5)
  assert.equal(res.appendixCount, 0)
  assert.equal(res.details.studio, 'Botanica R&D')
  assert.equal(res.details.client, 'Meadow Foods')
  assert.equal(res.feeTotal, 7500)
  assert.equal(res.hasCoverImage, false)
  // No placeholder boxes or editor instructions on canvas/PDF
  assert.ok(!res.allText.toLowerCase().includes('optional\\nproduct photo'))
  assert.ok(!res.allText.toLowerCase().includes('add photo'))
  assert.ok(!res.allText.toLowerCase().includes('double-click'))
  assert.ok(!res.allText.toLowerCase().includes('add appendix page'))
  assert.ok(!res.appText.toLowerCase().includes('double-click'))
  // "To be confirmed at kickoff" appears for Open timing
  assert.ok(res.allText.includes('To be confirmed at kickoff'))
  // Blank Assumed/unspecified optional fields are NOT invented
  assert.ok(!res.allText.includes('0.95'))
  // Payment schedule defaults to 50% at kickoff and 50% at handoff
  assert.ok(res.allText.includes('50% at kickoff and 50% at handoff'))
  // Scope references entered 3 prototype concepts & 2 refinement rounds
  assert.ok(res.allText.includes('3 prototype concepts'))
  assert.ok(res.allText.includes('2 refinement rounds'))
})

test('Blank objective/market never show Confirmed badge; Packaging and Storage statuses stay separate', () => {
  const res = run(`(() => {
    const d = buildNPFProposal({
      studio: 'Lab X', client: 'Client Y', contact: 'x@y.com',
      productName: 'Botanical Tonic', category: 'Beverage', stage: 'Discovery',
      goals: '',
      market: '',
      packaging: '12 oz sleek aluminum can',
      storage: '',
      timing: '',
      concepts: 2, rounds: 1, currency: '$',
      feeDiscovery: 1000, feeBench: 3000, feeHandoff: 1000,
      statuses: {
        goals: 'Confirmed',
        market: 'Confirmed',
        packaging: 'Confirmed',
        storage: 'Open',
        timing: 'Confirmed'
      }
    })
    const texts = d.pages[1].items.filter(i => i.type === 'text').map(i => i.text)
    const confirmedCount = texts.filter(t => t === 'CONFIRMED').length
    const openCount = texts.filter(t => t === 'OPEN').length
    const tbcCount = texts.filter(t => t === 'To be confirmed at kickoff').length
    return { texts, confirmedCount, openCount, tbcCount }
  })()`)
  // Only Packaging (non-blank!) should be CONFIRMED; blank goals/market/timing must NOT be Confirmed!
  assert.equal(res.confirmedCount, 1)
  assert.ok(res.texts.includes('Packaging'))
  assert.ok(res.texts.includes('Storage assumptions'))
  assert.equal(res.openCount, 1) // Only Storage is Open
  assert.equal(res.tbcCount, 1)  // "To be confirmed at kickoff" ONLY for Open Storage
})

test('parseStrictNumber distinguishes blank (null) from literal zero (0) and dedupeUnit avoids double (unit)', () => {
  assert.equal(run('parseStrictNumber("")'), null)
  assert.equal(run('parseStrictNumber("   ")'), null)
  assert.equal(run('parseStrictNumber(null)'), null)
  assert.equal(run('parseStrictNumber("0")'), 0)
  assert.equal(run('parseStrictNumber(0)'), 0)
  assert.equal(run('parseStrictNumber("0.00")'), 0)
  assert.equal(run('parseStrictNumber("12.5")'), 12.5)
  assert.equal(run('dedupeUnit("Sugar (g)", "g")'), '')
  assert.equal(run('dedupeUnit("Sugar", "g")'), 'g')
})

test('Spreadsheet TSV/CSV paste parser preserves blank cells and zeros', () => {
  const tsv = run('parseSpreadsheet("Day\\tTemp\\tpH\\tNotes\\n0\\t22\\t4.2\\tBaseline\\n7\\t\\t0\\t\\"Comma, note\\"")')
  assert.equal(tsv.length, 3)
  assert.deepEqual(tsv[0], ['Day', 'Temp', 'pH', 'Notes'])
  assert.deepEqual(tsv[1], ['0', '22', '4.2', 'Baseline'])
  assert.deepEqual(tsv[2], ['7', '', '0', 'Comma, note'])

  const csv = run('parseSpreadsheet("Attr,Target,Proto A\\npH,4.2,\\nSugar,0,2.5")')
  assert.equal(csv.length, 3)
  assert.equal(csv[1][2], '')
  assert.equal(csv[2][1], '0')
})

test('Stable column IDs survive deleting unselected columns & reordering without silent shift', () => {
  const res = run(`(() => {
    const d = buildNPFProposal({
      studio: 'Lab A', client: 'Brand B', contact: 'a@b.com',
      productName: 'Sparkling Tea', category: 'Beverage', stage: 'Benchtop',
      concepts: 2, rounds: 1, currency: '€',
      feeDiscovery: 1000, feeBench: 3000, feeHandoff: 1000, statuses: {}
    })
    const appPage = buildAppendixPage(1, 'Lab A')
    const tbl = dataTable(
      'Stability Log',
      [
        { label: 'Day', unit: 'd' },
        { label: 'Unused Temp', unit: 'C' },
        { label: 'Brix', unit: '°Bx' },
        { label: 'Sugar (g)', unit: 'g' }
      ],
      [['0', '22', '5.2', '0'], ['7', '23', '', '1.5'], ['14', '22', '5.1', '0']],
      60, 165, 730, 260,
      { meta: { status: 'Measured', source: 'Lab notebook 2', date: '2026-12-26', sampleId: 'ST-01', conditions: '25°C' } }
    )
    const ch = linkedChart('Line', tbl.id, tbl.columns[0].id, [tbl.columns[2].id, tbl.columns[3].id], 60, 460, 730, 280, { title: 'Stability Over Time' })
    appPage.items.push(tbl, ch)
    d.pages.push(appPage)

    // Delete unselected column index 1 ("Unused Temp")
    tbl.columns.splice(1, 1)
    tbl.rows.forEach(r => r.splice(1, 1))
    const afterDeleteUnselected = resolveChartSeries(d, ch)

    // Reorder columns: swap Brix (now 1) and Sugar (now 2)
    ;[tbl.columns[1], tbl.columns[2]] = [tbl.columns[2], tbl.columns[1]]
    tbl.rows.forEach(r => { [r[1], r[2]] = [r[2], r[1]] })
    const afterReorder = resolveChartSeries(d, ch)

    // Simulate .folio round-trip (tableId + column IDs remapped!)
    const cloned = validateProject(JSON.parse(JSON.stringify(d)))
    const newTbl = cloned.pages[5].items.find(i => i.type === 'datatable')
    const newCh = cloned.pages[5].items.find(i => i.type === 'chart')
    const afterRoundTrip = resolveChartSeries(cloned, newCh)

    // Delete ONE selected column ("Sugar (g)") -> must show reconnect error, NOT silently drop!
    const sugarIdx = newTbl.columns.findIndex(c => c.label === 'Sugar (g)')
    newTbl.columns.splice(sugarIdx, 1)
    newTbl.rows.forEach(r => r.splice(sugarIdx, 1))
    const afterDeleteSelected = resolveChartSeries(cloned, newCh)

    return {
      afterDeleteUnselectedOk: afterDeleteUnselected.ok,
      unselectedNames: afterDeleteUnselected.series.map(s => s.name),
      unselectedSugarUnit: afterDeleteUnselected.series[1].unit,
      unselectedBrix: afterDeleteUnselected.series[0].values,
      unselectedSugar: afterDeleteUnselected.series[1].values,
      afterReorderOk: afterReorder.ok,
      reorderBrix: afterReorder.series[0].values,
      reorderSugar: afterReorder.series[1].values,
      idRemapped: newTbl.id !== tbl.id && newCh.link.tableId === newTbl.id,
      afterRoundTripOk: afterRoundTrip.ok,
      afterDeleteSelectedOk: afterDeleteSelected.ok,
      afterDeleteSelectedReason: afterDeleteSelected.reason
    }
  })()`)

  assert.equal(res.afterDeleteUnselectedOk, true)
  assert.deepEqual(res.unselectedNames, ['Brix', 'Sugar (g)'])
  assert.equal(res.unselectedSugarUnit, '') // deduplicated!
  assert.deepEqual(res.unselectedBrix, [5.2, null, 5.1])
  assert.deepEqual(res.unselectedSugar, [0, 1.5, 0])
  assert.equal(res.afterReorderOk, true)
  assert.deepEqual(res.reorderBrix, [5.2, null, 5.1])
  assert.deepEqual(res.reorderSugar, [0, 1.5, 0])
  assert.equal(res.idRemapped, true)
  assert.equal(res.afterRoundTripOk, true)
  assert.equal(res.afterDeleteSelectedOk, false)
  assert.ok(res.afterDeleteSelectedReason.includes('column'))
})

test('Legacy numeric-index .folio files migrate cleanly to stable column IDs', () => {
  const res = run(`(() => {
    const d = templates[0].build()
    const legacyTbl = obj('datatable', 60, 160, 600, 220, {
      title: 'Legacy Table',
      columns: [{ label: 'Day', unit: 'd' }, { label: 'pH', unit: '' }],
      rows: [['0', '4.1'], ['7', '4.2']],
      color: pine,
      meta: { status: 'Measured', source: '', date: '', sampleId: '', conditions: '' }
    })
    const legacyChart = obj('chart', 60, 400, 600, 220, {
      kind: 'Line', title: 'Legacy Link', data: [['No data', 0]],
      color: pine, palette: [pine],
      link: { tableId: legacyTbl.id, labelCol: 0, valueCols: [1] }
    })
    d.pages[0].items.push(legacyTbl, legacyChart)

    const migrated = validateProject(JSON.parse(JSON.stringify(d)))
    const mt = migrated.pages[0].items.find(i => i.type === 'datatable')
    const mc = migrated.pages[0].items.find(i => i.type === 'chart')
    const resolved = resolveChartSeries(migrated, mc)
    return {
      colsHaveIds: mt.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      hasIdLink: typeof mc.link.labelColId === 'string' && Array.isArray(mc.link.valueColIds),
      noLegacyNumeric: mc.link.labelCol === undefined && mc.link.valueCols === undefined,
      resolvedOk: resolved.ok,
      vals: resolved.series[0].values
    }
  })()`)
  assert.equal(res.colsHaveIds, true)
  assert.equal(res.hasIdLink, true)
  assert.equal(res.noLegacyNumeric, true)
  assert.equal(res.resolvedOk, true)
  assert.deepEqual(res.vals, [4.1, 4.2])
})

test('Atomic photo + caption move, resize, replace, duplicate, delete, and .folio ID remapping', () => {
  const res = run(`(() => {
    const d = templates[0].build()
    const items = d.pages[0].items
    const p = pic('citrus', 100, 120, 260, 200, { caption: 'Proto A — T0' })
    const cap = txt('Proto A — T0', 100, 328, 260, 13, '#454d47', 'DM Sans', { italic: true, align: 'center', captionFor: p.id })
    items.push(p, cap)

    // Move & resize photo
    p.x = 200; p.y = 300; p.w = 400; p.h = 250
    syncPhotoCaption(items, p)
    const afterMoveResize = { x: cap.x, y: cap.y, w: cap.w }

    // Replace photo source keeps caption intact
    p.src = 'cafe'
    syncPhotoCaption(items, p)
    const afterReplace = { caption: p.caption, capText: cap.text, linked: cap.captionFor === p.id }

    // Duplicate photo clones caption pointing to new photo ID
    const dupes = duplicatePhotoWithCaption(items, p)
    items.push(...dupes)
    const dupOk = dupes.length === 2 && dupes[1].captionFor === dupes[0].id && dupes[0].id !== p.id

    // .folio round-trip remaps captionFor
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    const rImgs = reopened.pages[0].items.filter(i => i.type === 'image' && i.caption === 'Proto A — T0')
    const rCaps = reopened.pages[0].items.filter(i => i.type === 'text' && i.captionFor)
    const remapOk = rImgs.length === 2 && rCaps.length === 2 && rCaps.every(c => rImgs.some(im => im.id === c.captionFor))

    // Delete removes both photo & its caption atomically
    const afterDel = removePhotoWithCaption(items, p.id)
    const deletedBoth = !afterDel.some(i => i.id === p.id || i.captionFor === p.id)
    const keptDupe = afterDel.some(i => i.id === dupes[0].id) && afterDel.some(i => i.captionFor === dupes[0].id)

    return { afterMoveResize, afterReplace, dupOk, remapOk, deletedBoth, keptDupe }
  })()`)

  assert.deepEqual(res.afterMoveResize, { x: 200, y: 558, w: 400 })
  assert.deepEqual(res.afterReplace, { caption: 'Proto A — T0', capText: 'Proto A — T0', linked: true })
  assert.equal(res.dupOk, true)
  assert.equal(res.remapOk, true)
  assert.equal(res.deletedBoth, true)
  assert.equal(res.keptDupe, true)
})

test('validateProject rejects unsafe script content or invalid chart kinds', () => {
  assert.throws(() => run(`(() => {
    const d = templates[0].build()
    d.pages[0].items.push(dataTable('<script>', [{label:'A',unit:''}], [['1']], 0, 0, 200, 100))
    const ch = linkedChart('Bars', 'missing', 'col1', ['col2'], 0, 0, 200, 150); ch.kind = 'Invalid'; d.pages[0].items.push(ch)
    return validateProject(d)
  })()`))
})

test('Older templates and .folio files without npf metadata remain valid', () => {
  assert.ok(run(`templates.every(t => {
    const a = t.build()
    const b = validateProject(JSON.parse(JSON.stringify(a)))
    return !b.pages.some(p => p.isAppendix) && b.pages.length >= 1
  })`))
})

test('findBrokenChartLinks detects missing table, label column, value column, and returns empty when valid', () => {
  const res = run(`(() => {
    const d = buildNPFProposal({
      studio: 'Lab A', client: 'Brand B', contact: 'a@b.com',
      productName: 'Botanical Bar', category: 'Bar', stage: 'Benchtop',
      concepts: 2, rounds: 1, currency: '$',
      feeDiscovery: 1000, feeBench: 3000, feeHandoff: 1000, statuses: {}
    })
    const app1 = buildAppendixPage(1, 'Lab A')
    const tbl = dataTable(
      'Stability Log',
      [{ label: 'Day', unit: 'd' }, { label: 'pH', unit: '' }, { label: 'Sugar (g)', unit: 'g' }],
      [['0', '4.1', '0'], ['7', '4.2', '1.5']],
      60, 165, 730, 220
    )
    const ch = linkedChart('Line', tbl.id, tbl.columns[0].id, [tbl.columns[1].id, tbl.columns[2].id], 60, 420, 730, 240, { title: 'pH & Sugar' })
    app1.items.push(tbl, ch)
    d.pages.push(app1)

    const clean = findBrokenChartLinks(d, d.pages)

    // (a) Deleted value column
    const sugarCol = tbl.columns.pop()
    const missingVal = findBrokenChartLinks(d, d.pages)
    tbl.columns.push(sugarCol)

    // (b) Deleted label column
    const dayCol = tbl.columns.shift()
    const missingLbl = findBrokenChartLinks(d, d.pages)
    tbl.columns.unshift(dayCol)

    // (c) Deleted source table
    app1.items = app1.items.filter(it => it.type !== 'datatable')
    const missingTbl = findBrokenChartLinks(d, d.pages)

    return { clean, missingVal, missingLbl, missingTbl }
  })()`)

  assert.equal(res.clean.length, 0)
  assert.equal(res.missingVal.length, 1)
  assert.equal(res.missingVal[0].pageNumber, 6)
  assert.equal(res.missingVal[0].pageTitle, 'Appendix 1')
  assert.equal(res.missingVal[0].chartTitle, 'pH & Sugar')
  assert.ok(res.missingVal[0].reason.includes('1 missing'))

  assert.equal(res.missingLbl.length, 1)
  assert.equal(res.missingLbl[0].pageNumber, 6)
  assert.ok(res.missingLbl[0].reason.toLowerCase().includes('label'))

  assert.equal(res.missingTbl.length, 1)
  assert.equal(res.missingTbl[0].missingTable, true)
  assert.ok(res.missingTbl[0].reason.toLowerCase().includes('source table was removed'))
})

test('paintChart omits reconnect messages when forExport is true while editor mode still displays them', () => {
  const res = run(`(() => {
    const drawnEditor = []
    const drawnExport = []
    const makeMockCtx = log => ({
      fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
      save() {}, restore() {}, translate() {}, rotate() {}, setLineDash() {},
      fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
      fillText(t) { log.push(String(t)) }
    })
    const docStub = { pages: [{ items: [] }] }
    const brokenCh = linkedChart('Bars', 'missing-table-id', 'c0', ['c1'], 60, 420, 400, 220, { title: 'Broken Chart' })

    paintChart(makeMockCtx(drawnEditor), brokenCh, docStub, { forExport: false })
    paintChart(makeMockCtx(drawnExport), brokenCh, docStub, { forExport: true })
    return { drawnEditor, drawnExport }
  })()`)

  assert.ok(res.drawnEditor.some(t => t.toLowerCase().includes('chart link unavailable')))
  assert.ok(res.drawnEditor.some(t => t.toLowerCase().includes('reconnect')))
  assert.equal(res.drawnExport.length, 0)
})
