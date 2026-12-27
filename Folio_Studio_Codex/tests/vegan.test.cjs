const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')

const context = vm.createContext({
  crypto: require('node:crypto').webcrypto,
  structuredClone: globalThis.structuredClone,
  document: {
    createElement: () => ({ getContext: () => ({ font: '', measureText: s => ({ width: String(s).length * 7 }) }) }),
    querySelector: () => ({})
  }
})
const source = ['templates', 'npf', 'vegan', 'vegan_templates', 'vegan_priority', 'custom_builder', 'proposals_extra', 'guide', 'draw', 'export']
  .map(n => fs.readFileSync(path.join(__dirname, '../app', n + '.js'), 'utf8'))
  .join('\n')
const run = code => { const r = vm.runInContext(code, context); return (r !== undefined && r !== null) ? JSON.parse(JSON.stringify(r)) : r }
vm.runInContext('const $=q=>document.querySelector(q);\n' + source, context)

test('Two-axis picker has 9 unique workflow tabs (no Graphics, includes My Templates), 14 food categories, and all 18 vegan templates (Proposals has 7)', () => {
  const res = run(`(() => ({
    tabs: WORKFLOW_TABS,
    uniqueTabCount: new Set(WORKFLOW_TABS).size,
    foodCats: FOOD_CATEGORIES,
    plannedKeys: Object.keys(PLANNED_TABS).sort(),
    items: templates.map(t => ({ title: t.title, category: t.category }))
  }))()`)
  assert.deepEqual(res.tabs, [
    'All',
    'Research & Planning',
    'Proposals',
    'Recipes & Formulation',
    'Testing & Specs',
    'Safety & Compliance',
    'Launch & Pitch',
    'Portfolios',
    'My Templates'
  ])
  assert.equal(res.uniqueTabCount, 9) // Zero duplicate tabs!
  assert.ok(!res.tabs.includes('Graphics'))
  assert.ok(!res.items.some(i => i.category === 'Graphics'))
  assert.equal(res.foodCats.length, 14)
  assert.deepEqual(res.plannedKeys, ['Safety & Compliance'])
  assert.equal(res.items.length, 18)
  assert.equal(res.items.filter(i => i.category === 'Proposals').length, 7)
})

test('Vegan Proposal includes all 11 sections, zero invented stats, zero editor hints, and separate Packaging/Storage statuses', () => {
  const res = run(`(() => {
    const d = buildVeganProposal({
      ...VEGAN_PROPOSAL_EXAMPLE,
      marketSizeNotes: '',
      expectedRevenue: '',
      storage: '',
      statuses: { ...VEGAN_PROPOSAL_EXAMPLE.statuses, packaging: 'Confirmed', storage: 'Open' }
    })
    const allText = JSON.stringify(d.pages)
    const p4Texts = d.pages[3].items.filter(i => i.type === 'text').map(i => i.text)
    const feeTbl = d.pages[5].items.find(i => i.type === 'table')
    return {
      pages: d.pages.length,
      allText,
      p4Texts,
      feeTotal: getTotal(feeTbl),
      hasDoubleClick: allText.toLowerCase().includes('double-click'),
      hasPlaceholderBox: allText.toLowerCase().includes('optional\\nproduct photo'),
      hasCoverPhoto: d.pages[0].items.some(i => i.type === 'image')
    }
  })()`)
  assert.equal(res.pages, 7)
  assert.equal(res.feeTotal, 8200)
  assert.equal(res.hasDoubleClick, false)
  assert.equal(res.hasPlaceholderBox, false)
  assert.equal(res.hasCoverPhoto, false)
  for (let n = 1; n <= 11; n++) {
    assert.ok(res.allText.includes(`${n}. `), `Missing section ${n}`)
  }
  assert.ok(res.allText.includes('B12'))
  assert.ok(res.allText.includes('iron'))
  assert.ok(res.allText.includes('calcium'))
  assert.ok(res.p4Texts.includes('Packaging assumptions'))
  assert.ok(res.p4Texts.includes('Storage assumptions'))
  assert.ok(res.p4Texts.includes('CONFIRMED'))
  assert.ok(res.p4Texts.includes('OPEN'))
  assert.ok(res.p4Texts.includes('To be confirmed at kickoff'))
})

test('Company Vegan Product Portfolio includes example preset with blank sales stats, stable column IDs, and linked chart', () => {
  const res = run(`(() => {
    const d = buildCompanyPortfolio(COMPANY_PORTFOLIO_EXAMPLE)
    const allText = JSON.stringify(d.pages)
    const detailsTbl = d.pages[2].items.find(i => i.type === 'datatable')
    const perfTbl = d.pages[3].items.find(i => i.type === 'datatable')
    const perfChart = d.pages[3].items.find(i => i.type === 'chart')
    const resolved = resolveChartSeries(d, perfChart)
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    const rChart = reopened.pages[3].items.find(i => i.type === 'chart')
    const rResolved = resolveChartSeries(reopened, rChart)
    const brokenAfterDel = (() => {
      const copy = structuredClone(reopened)
      const pt = copy.pages[3].items.find(i => i.type === 'datatable')
      pt.columns.splice(1, 1) // delete Sales column
      return findBrokenChartLinks(copy, copy.pages)
    })()
    return {
      pages: d.pages.length,
      allText,
      salesColBlank: perfTbl.rows.every(r => r[1] === ''),
      marginColBlank: perfTbl.rows.every(r => r[2] === ''),
      detailsColsHaveIds: detailsTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      resolvedOk: resolved.ok,
      rResolvedOk: rResolved.ok,
      brokenCount: brokenAfterDel.length,
      brokenTitle: brokenAfterDel[0]?.chartTitle
    }
  })()`)
  assert.equal(res.pages, 7)
  assert.ok(res.allText.includes('Oat Milk — Original'))
  assert.ok(res.allText.includes('Oat Milk — Chocolate'))
  assert.ok(res.allText.includes('Cashew Cheese — Plain'))
  assert.ok(res.allText.includes('Cashew Cheese — Herb'))
  assert.ok(res.allText.includes('Chickpea Nuggets'))
  assert.ok(res.allText.includes('Soy-Free Yogurt'))
  assert.ok(!res.allText.toLowerCase().includes('double-click'))
  assert.equal(res.salesColBlank, true)   // No invented sales stats!
  assert.equal(res.marginColBlank, true)  // No invented margin stats!
  assert.equal(res.detailsColsHaveIds, true)
  assert.equal(res.resolvedOk, true)
  assert.equal(res.rResolvedOk, true)
  assert.equal(res.brokenCount, 1)
  assert.equal(res.brokenTitle, 'Product Sales Overview')
})

test('Student Vegan Product Development Portfolio covers trials, sensory linked chart, HACCP, and evaluation', () => {
  const res = run(`(() => {
    const d = buildStudentPortfolio(STUDENT_PORTFOLIO_EXAMPLE)
    const allText = JSON.stringify(d.pages)
    const sensoryTbl = d.pages[3].items.find(i => i.type === 'datatable')
    const sensoryChart = d.pages[3].items.find(i => i.type === 'chart')
    const resolved = resolveChartSeries(d, sensoryChart)
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    const rResolved = resolveChartSeries(reopened, reopened.pages[3].items.find(i => i.type === 'chart'))
    return {
      pages: d.pages.length,
      allText,
      sensoryHasIds: sensoryTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      resolvedOk: resolved.ok,
      rResolvedOk: rResolved.ok
    }
  })()`)
  assert.equal(res.pages, 6)
  assert.ok(res.allText.includes('Recipe Trials'))
  assert.ok(res.allText.includes('Sensory testing results'))
  assert.ok(res.allText.includes('HACCP'))
  assert.ok(res.allText.includes('what worked'))
  assert.ok(res.allText.includes('what to improve'))
  assert.ok(!res.allText.toLowerCase().includes('double-click'))
  assert.equal(res.sensoryHasIds, true)
  assert.equal(res.resolvedOk, true)
  assert.equal(res.rResolvedOk, true)
})

test('Company Portfolio includes 8-stage NPD Plan with verbatim stages, blank Owner/Deadline/Budget/Pass-fail, stable column IDs, and round-trip integrity', () => {
  const res = run(`(() => {
    const d = buildCompanyPortfolio(COMPANY_PORTFOLIO_EXAMPLE)
    const npdTbl = d.pages[5].items.find(i => i.type === 'datatable')
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    const rNpdTbl = reopened.pages[5].items.find(i => i.type === 'datatable')
    return {
      title: npdTbl.title,
      colLabels: npdTbl.columns.map(c => c.label),
      colsHaveIds: npdTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      rowCount: npdTbl.rows.length,
      stages: npdTbl.rows.map(r => r[0]),
      actions: npdTbl.rows.map(r => r[1]),
      deliverables: npdTbl.rows.map(r => r[2]),
      blanksOk: npdTbl.rows.every(r => r[3] === '' && r[4] === '' && r[5] === '' && r[6] === ''),
      roundTripColsMatch: rNpdTbl.columns.length === 7 && rNpdTbl.columns.every((c, idx) => typeof c.id === 'string' && c.id.length > 0),
      roundTripRowsMatch: JSON.stringify(rNpdTbl.rows) === JSON.stringify(npdTbl.rows),
      allText: JSON.stringify(d.pages[5])
    }
  })()`)
  assert.equal(res.title, '8-Stage NPD Plan')
  assert.deepEqual(res.colLabels, ['Stage', 'Action', 'Deliverable', 'Owner', 'Deadline', 'Budget', 'Pass/fail criteria'])
  assert.equal(res.colsHaveIds, true)
  assert.equal(res.rowCount, 8)
  assert.deepEqual(res.stages, [
    'Idea generation', 'Screening', 'Concept testing', 'Business case',
    'Prototyping', 'Testing', 'Scale-up', 'Launch and review'
  ])
  assert.equal(res.actions[0], 'Study trends, customer complaints and competitors')
  assert.equal(res.deliverables[1], '2–3 shortlisted ideas')
  assert.equal(res.deliverables[7], 'Sales and feedback report')
  assert.equal(res.blanksOk, true)
  assert.equal(res.roundTripColsMatch, true)
  assert.equal(res.roundTripRowsMatch, true)
  assert.ok(!res.allText.toLowerCase().includes('double-click'))
})

test('9 Vegan Category-Specific Testing Checklists render all 9 by default, filter on selection, preserve shared-base note, and survive .folio round-trip', () => {
  const res = run(`(() => {
    const dAll = buildCompanyPortfolio(COMPANY_PORTFOLIO_EXAMPLE)
    const catTbl = dAll.pages[6].items.find(i => i.type === 'datatable')
    const catPageText = JSON.stringify(dAll.pages[6])
    const reopened = validateProject(JSON.parse(JSON.stringify(dAll)))
    const rCatTbl = reopened.pages[6].items.find(i => i.type === 'datatable')
    const dSel = buildCompanyPortfolio({ ...COMPANY_PORTFOLIO_EXAMPLE, selectedCategories: ['Dairy alternatives', 'Snacks', 'Desserts'] })
    const selTbl = dSel.pages[6].items.find(i => i.type === 'datatable')
    const vpSel = buildVeganProposal({ ...VEGAN_PROPOSAL_EXAMPLE, selectedCategories: ['Dairy alternatives'] })
    const spSel = buildStudentPortfolio({ ...STUDENT_PORTFOLIO_EXAMPLE, selectedCategories: ['Snacks'] })
    return {
      allCount: catTbl.rows.length,
      allNames: catTbl.rows.map(r => r[0]),
      allTestsText: catTbl.rows.map(r => r[2]).join(' | '),
      colsHaveIds: catTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      blanksOk: catTbl.rows.every(r => r[4] === '' && r[5] === ''),
      hasSharedBase: catPageText.includes('Shared-base focus strategy'),
      hasFoodMasterNote: catPageText.includes('Food_Master'),
      noEditorHint: !catPageText.toLowerCase().includes('double-click'),
      roundTripOk: JSON.stringify(rCatTbl.rows) === JSON.stringify(catTbl.rows),
      selCount: selTbl.rows.length,
      selNames: selTbl.rows.map(r => r[0]),
      vpPagesWithCat: vpSel.pages.length,
      spPagesWithCat: spSel.pages.length
    }
  })()`)
  assert.equal(res.allCount, 9)
  assert.deepEqual(res.allNames, [
    'Dairy alternatives',
    'Meat and seafood alternatives',
    'Beverages',
    'Snacks',
    'Ready meals',
    'Sauces, dips and spreads',
    'Desserts',
    'Breakfast foods',
    'Sports and functional foods'
  ])
  assert.ok(res.allTestsText.includes('calcium and B12 fortification'))
  assert.ok(res.allTestsText.includes('emulsion stability, mould growth'))
  assert.ok(res.allTestsText.includes('permitted health claims, texture over time'))
  assert.equal(res.colsHaveIds, true)
  assert.equal(res.blanksOk, true)
  assert.equal(res.hasSharedBase, true)
  assert.equal(res.hasFoodMasterNote, true)
  assert.equal(res.noEditorHint, true)
  assert.equal(res.roundTripOk, true)
  assert.equal(res.selCount, 3)
  assert.deepEqual(res.selNames, ['Dairy alternatives', 'Snacks', 'Desserts'])
  assert.equal(res.vpPagesWithCat, 8)
  assert.equal(res.spPagesWithCat, 7)
})

test('All 5 new templates generate clean, editable .folio docs with stable col.id, blank defaults, zero hints, and round-trip integrity', () => {
  const res = run(`(() => {
    const specs = [
      ['buildSensoryReport', buildSensoryReport(), 3, 'Testing & Specs'],
      ['buildShelfLifePlan', buildShelfLifePlan(), 3, 'Testing & Specs'],
      ['buildReformulationBrief', buildReformulationBrief(), 3, 'Proposals'],
      ['buildCoManRFP', buildCoManRFP(), 4, 'Launch & Pitch'],
      ['buildBuyerSellSheet', buildBuyerSellSheet(), 2, 'Launch & Pitch']
    ]
    return specs.map(([name, d, expectedPages, expectedType]) => {
      const json = JSON.stringify(d.pages)
      const dts = d.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
      const charts = d.pages.flatMap(p => p.items.filter(i => i.type === 'chart'))
      const reopened = validateProject(JSON.parse(JSON.stringify(d)))
      const rDts = reopened.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
      return {
        name,
        pages: d.pages.length,
        expectedPages,
        type: d.type,
        expectedType,
        dtCount: dts.length,
        allColsHaveIds: dts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
        rAllColsHaveIds: rDts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
        noHints: !json.toLowerCase().includes('double-click'),
        noCoverPlaceholder: !d.pages[0].items.some(i => i.type === 'image'),
        chartsOk: charts.every(ch => resolveChartSeries(d, ch).ok),
        rChartsOk: reopened.pages.flatMap(p => p.items.filter(i => i.type === 'chart')).every(ch => resolveChartSeries(reopened, ch).ok)
      }
    })
  })()`)
  for (const r of res) {
    assert.equal(r.pages, r.expectedPages, r.name + ' page count')
    assert.equal(r.type, r.expectedType, r.name + ' category')
    assert.ok(r.dtCount >= 1, r.name + ' has dataTable')
    assert.equal(r.allColsHaveIds, true, r.name + ' cols have IDs')
    assert.equal(r.rAllColsHaveIds, true, r.name + ' round-trip cols have IDs')
    assert.equal(r.noHints, true, r.name + ' zero editor hints')
    assert.equal(r.noCoverPlaceholder, true, r.name + ' clean cover without empty image')
    assert.equal(r.chartsOk, true, r.name + ' charts resolve ok')
    assert.equal(r.rChartsOk, true, r.name + ' round-trip charts resolve ok')
  }
})

test('New templates keep measurements, prices, and UPC cells blank by default', () => {
  const res = run(`(() => {
    const sensory = buildSensoryReport()
    const sTbl = sensory.pages[1].items.find(i => i.type === 'datatable')
    const shelf = buildShelfLifePlan()
    const slTbl = shelf.pages[1].items.find(i => i.type === 'datatable')
    const reform = buildReformulationBrief()
    const feeTbl = reform.pages[2].items.find(i => i.type === 'table')
    const buyer = buildBuyerSellSheet()
    const bTbl = buyer.pages[1].items.find(i => i.type === 'datatable')
    return {
      sensoryBlank: sTbl.rows.every(r => r[1] === '' && r[2] === '' && r[3] === ''),
      shelfBlank: slTbl.rows.every(r => r[2] === '' && r[3] === '' && r[4] === '' && r[5] === '' && r[6] === ''),
      shelfTimepoints: slTbl.rows.map(r => r[0]),
      reformTotal: getTotal(feeTbl),
      buyerPricesBlank: bTbl.rows.every(r => r[5] === '' && r[6] === '' && r[7] === '')
    }
  })()`)
  assert.equal(res.sensoryBlank, true)
  assert.equal(res.shelfBlank, true)
  assert.deepEqual(res.shelfTimepoints, ['T0', 'T1', 'T2', 'T3', 'T4'])
  assert.equal(res.reformTotal, 0)
  assert.equal(res.buyerPricesBlank, true)
})

test('Dynamic food category injection adds Fermented pH & culture activity rows without inventing values', () => {
  const res = run(`(() => {
    const sl = applyFoodCategoryContext(buildShelfLifePlan(), 'Fermented')
    const slTbl = sl.pages[1].items.find(i => i.type === 'datatable')
    const ps = applyFoodCategoryContext(buildProductSpec(), 'Fermented')
    const psTbl = ps.pages[1].items.find(i => i.type === 'datatable')
    const bk = applyFoodCategoryContext(buildProductSpec(), 'Baked Goods')
    const bkTbl = bk.pages[1].items.find(i => i.type === 'datatable')
    return {
      slCols: slTbl.columns.map(c => c.label),
      slRows: slTbl.rows.map(r => r[0]),
      slColsHaveIds: slTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      slHasBlankCells: slTbl.rows.every(r => r[2] === '' && r[3] === ''),
      psParams: psTbl.rows.map(r => r[0]),
      psFoodCat: ps.npf.foodCategory,
      bkParams: bkTbl.rows.map(r => r[0])
    }
  })()`)
  assert.ok(res.slCols.includes('Culture activity / viability'))
  assert.ok(res.slRows.some(r => r.includes('pH')))
  assert.ok(res.slRows.some(r => r.includes('Culture activity')))
  assert.equal(res.slColsHaveIds, true)
  assert.equal(res.slHasBlankCells, true)
  assert.equal(res.psFoodCat, 'Fermented')
  assert.ok(res.psParams.includes('Culture activity / viability'))
  assert.ok(res.psParams.includes('pH'))
  assert.ok(res.bkParams.includes('Crumb structure'))
})

test('All 5 priority templates generate clean, editable .folio docs with stable col.id, blank defaults, zero hints, and round-trip integrity', () => {
  const res = run(`(() => {
    const specs = [
      ['NPD Plan', buildNPDPlanTemplate(), 3, 'Research & Planning'],
      ['Recipe Trial Log', buildRecipeTrialLog(), 3, 'Recipes & Formulation'],
      ['Costing Sheet', buildCostingSheet(), 3, 'Recipes & Formulation'],
      ['Product Specification', buildProductSpec(), 3, 'Testing & Specs'],
      ['Nutrition & Allergen Sheet', buildNutritionAllergenSheet(), 2, 'Testing & Specs']
    ]
    return specs.map(([name, d, expectedPages, expectedCat]) => {
      const json = JSON.stringify(d.pages)
      const dts = d.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
      const reopened = validateProject(JSON.parse(JSON.stringify(d)))
      const rDts = reopened.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
      return {
        name,
        pages: d.pages.length,
        expectedPages,
        type: d.type,
        expectedCat,
        dtCount: dts.length,
        colsOk: dts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
        rColsOk: rDts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
        noHints: !json.toLowerCase().includes('double-click'),
        noCoverImg: !d.pages[0].items.some(i => i.type === 'image')
      }
    })
  })()`)
  for (const r of res) {
    assert.equal(r.pages, r.expectedPages, r.name + ' pages')
    assert.equal(r.type, r.expectedCat, r.name + ' category')
    assert.ok(r.dtCount >= 1, r.name + ' has dataTable')
    assert.equal(r.colsOk, true, r.name + ' col.id')
    assert.equal(r.rColsOk, true, r.name + ' round-trip col.id')
    assert.equal(r.noHints, true, r.name + ' zero hints')
    assert.equal(r.noCoverImg, true, r.name + ' clean cover')
  }
  const extra = run(`(() => {
    const cs = buildCostingSheet()
    const feeTbl = cs.pages[1].items.find(i => i.type === 'table')
    const na = buildNutritionAllergenSheet()
    const nutrTbl = na.pages[0].items.find(i => i.type === 'datatable')
    const algTbl = na.pages[1].items.find(i => i.type === 'datatable')
    return {
      costTotal: getTotal(feeTbl),
      nutrients: nutrTbl.rows.map(r => r[0]),
      nutrBlank: nutrTbl.rows.every(r => r[1] === '' && r[2] === '' && r[3] === ''),
      algBlank: algTbl.rows.every(r => r[1] === '' && r[2] === ''),
      hasDisclaimer: JSON.stringify(na.pages[1]).includes('Food_Master disclaimer')
    }
  })()`)
  assert.equal(extra.costTotal, 0)
  assert.ok(extra.nutrients.includes('Vitamin B12'))
  assert.ok(extra.nutrients.includes('Iron'))
  assert.ok(extra.nutrients.includes('Calcium'))
  assert.equal(extra.nutrBlank, true)
  assert.equal(extra.algBlank, true)
  assert.equal(extra.hasDisclaimer, true)
})

test('Proposal & Pre-Launch Checklist (14th built-in template) has 8 core + 3 pre-launch blank rows and stable col.id', () => {
  const res = run(`(() => {
    const d = buildProposalChecklistDoc()
    const coreTbl = d.pages[1].items.find(i => i.type === 'datatable')
    const readyTbl = d.pages[2].items.find(i => i.type === 'datatable')
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    return {
      pages: d.pages.length,
      category: d.type,
      coreCount: coreTbl.rows.length,
      coreBlank: coreTbl.rows.every(r => r[1] === '' && r[2] === '' && r[3] === ''),
      coreIds: coreTbl.columns.every(c => typeof c.id === 'string' && c.id.length > 0),
      readyCount: readyTbl.rows.length,
      readyBlank: readyTbl.rows.every(r => r[1] === '' && r[2] === '' && r[3] === ''),
      noHints: !JSON.stringify(d.pages).toLowerCase().includes('double-click'),
      roundTripPages: reopened.pages.length
    }
  })()`)
  assert.equal(res.pages, 3)
  assert.equal(res.category, 'Proposals')
  assert.equal(res.coreCount, 8)
  assert.equal(res.coreBlank, true)
  assert.equal(res.coreIds, true)
  assert.equal(res.readyCount, 3)
  assert.equal(res.readyBlank, true)
  assert.equal(res.noHints, true)
  assert.equal(res.roundTripPages, 3)
})

test('Custom Template Builder creates valid multi-page .folio docs and supports save/load/duplicate/delete via localStorage mock', () => {
  const res = run(`(() => {
    const store = new Map()
    const mockLS = {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v))
    }
    const saved = saveCustomTemplate({
      name: 'My Vegan Feasibility Brief',
      category: 'Proposals',
      foodCategory: 'Fermented',
      description: 'Custom R&D template',
      sections: [
        ...CORE_PROPOSAL_CHECKLIST.map(t => ({ title: t, type: 'Text section', prompt: '' })),
        { title: 'Fermented Stability Checklist', type: 'Checklist table', prompt: '' },
        { title: 'Project Fees', type: 'Pricing / Fee table', prompt: '' }
      ]
    }, mockLS)
    const loaded = loadCustomTemplates(mockLS)
    const dup = duplicateCustomTemplate(saved.id, mockLS)
    const afterDup = loadCustomTemplates(mockLS).length
    deleteCustomTemplate(dup.id, mockLS)
    const afterDel = loadCustomTemplates(mockLS).length

    const d = buildDocFromCustomTemplate(saved, 'Fermented')
    const reopened = validateProject(JSON.parse(JSON.stringify(d)))
    const dts = d.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
    const feeTbl = d.pages.flatMap(p => p.items.filter(i => i.type === 'table'))[0]
    return {
      loadedCount: loaded.length,
      afterDup,
      afterDel,
      pages: d.pages.length,
      reopenedPages: reopened.pages.length,
      dtIdsOk: dts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
      hasFermentedRow: dts.some(t => t.rows.some(r => String(r[0]).includes('Culture activity'))),
      feeTotal: getTotal(feeTbl),
      noHints: !JSON.stringify(d.pages).toLowerCase().includes('double-click'),
      coreLen: CORE_PROPOSAL_CHECKLIST.length,
      readyLen: PRELAUNCH_READINESS_CHECKLIST.length
    }
  })()`)
  assert.equal(res.loadedCount, 1)
  assert.equal(res.afterDup, 2)
  assert.equal(res.afterDel, 1)
  assert.equal(res.pages, 11) // 1 cover + 8 core + 1 checklist + 1 pricing
  assert.equal(res.reopenedPages, 11)
  assert.equal(res.dtIdsOk, true)
  assert.equal(res.hasFermentedRow, true)
  assert.equal(res.feeTotal, 0)
  assert.equal(res.noHints, true)
  assert.equal(res.coreLen, 8)
  assert.equal(res.readyLen, 3)
})

test('All 4 new Business & Project Proposal templates generate valid multi-page .folio docs with stable col.id, $0 defaults, zero hints, and round-trip integrity', () => {
  const res = run(`(() => {
    const specs = [
      ['Vegan Funding / Grant Proposal', buildFundingGrantProposal(), 4],
      ['Brand Partnership & Collaboration Proposal', buildPartnershipProposal(), 3],
      ['Vegan Food Business Plan & Feasibility Proposal', buildBusinessPlanProposal(), 4],
      ['Pilot / Consulting Project Proposal', buildConsultingProposal(), 3]
    ]
    return specs.map(([name, d, expectedPages]) => {
      const json = JSON.stringify(d.pages)
      const dts = d.pages.flatMap(p => p.items.filter(i => i.type === 'datatable'))
      const pts = d.pages.flatMap(p => p.items.filter(i => i.type === 'table'))
      const reopened = validateProject(JSON.parse(JSON.stringify(d)))
      return {
        name,
        pages: d.pages.length,
        expectedPages,
        type: d.type,
        dtCount: dts.length,
        dtIdsOk: dts.every(t => t.columns.every(c => typeof c.id === 'string' && c.id.length > 0)),
        priceTotal: pts.reduce((s, t) => s + getTotal(t), 0),
        noHints: !json.toLowerCase().includes('double-click'),
        noCoverImg: !d.pages[0].items.some(i => i.type === 'image'),
        roundTripPages: reopened.pages.length
      }
    })
  })()`)
  for (const r of res) {
    assert.equal(r.pages, r.expectedPages, r.name + ' pages')
    assert.equal(r.type, 'Proposals', r.name + ' category')
    assert.ok(r.dtCount >= 1, r.name + ' has dataTable')
    assert.equal(r.dtIdsOk, true, r.name + ' col.id')
    assert.equal(r.priceTotal, 0, r.name + ' $0 default')
    assert.equal(r.noHints, true, r.name + ' zero hints')
    assert.equal(r.noCoverImg, true, r.name + ' clean cover')
    assert.equal(r.roundTripPages, r.expectedPages, r.name + ' round-trip')
  }
})

test('Intro / Welcome & Quick-Start Guide exports 4 tabs, 4 quick actions, and persists startup toggle in localStorage mock', () => {
  const res = run(`(() => {
    const store = new Map()
    const mockLS = {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v))
    }
    const def = getShowGuideOnStartup(mockLS)
    setShowGuideOnStartup(false, mockLS)
    const afterOff = getShowGuideOnStartup(mockLS)
    setShowGuideOnStartup(true, mockLS)
    const afterOn = getShowGuideOnStartup(mockLS)
    return {
      tabIds: GUIDE_TABS.map(t => t.id),
      quickActionsCount: GUIDE_QUICK_ACTIONS.length,
      def, afterOff, afterOn
    }
  })()`)
  assert.deepEqual(res.tabIds, ['how', 'pick', 'tools', 'privacy'])
  assert.equal(res.quickActionsCount, 4)
  assert.equal(res.def, true)
  assert.equal(res.afterOff, false)
  assert.equal(res.afterOn, true)
})
