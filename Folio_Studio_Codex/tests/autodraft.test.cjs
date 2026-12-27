'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { webcrypto } = require('node:crypto')

function loadEnv() {
  const localMap = new Map()
  const sessionMap = new Map()
  const makeStore = m => ({
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k)
  })
  const ctx = {
    console, URL, setTimeout, clearTimeout, crypto: webcrypto,
    document: {
      createElement: () => ({
        getContext: () => ({
          font: '',
          measureText: s => ({ width: String(s).length * 7 })
        })
      })
    },
    localStorage: makeStore(localMap),
    sessionStorage: makeStore(sessionMap)
  }
  ctx.window = ctx
  vm.createContext(ctx)
  const appDir = path.join(__dirname, '..', 'app')
  for (const f of ['templates.js', 'npf.js', 'vegan.js', 'autodraft.js']) {
    vm.runInContext(fs.readFileSync(path.join(appDir, f), 'utf8'), ctx, { filename: f })
  }
  return { ctx, localMap, sessionMap }
}

test('Auto-Draft samples parse real facts accurately with zero invented fees', () => {
  const { ctx } = loadEnv()
  const samples = vm.runInContext('AUTO_DRAFT_SAMPLES', ctx)
  assert.equal(samples.length, 3)

  const paneer = ctx.parseMessyNotesLocal(samples.find(s => s.id === 'paneer').notes)
  assert.equal(paneer.mode, 'local')
  assert.equal(paneer.brief.category, 'Dairy Alternatives')
  assert.match(paneer.brief.productName, /Paneer/i)
  assert.match(paneer.brief.allergens, /soy-free/i)
  assert.match(paneer.brief.nutritionGoals, /b12/i)
  assert.match(paneer.brief.nutritionGoals, /iron/i)
  assert.match(paneer.brief.nutritionGoals, /calcium/i)
  assert.equal(Number(paneer.brief.feeDiscovery), 0)
  assert.equal(Number(paneer.brief.feeBench), 0)
  assert.equal(Number(paneer.brief.feeHandoff), 0)
  assert.ok(paneer.extractedSignals.length >= 10)
  assert.ok(paneer.openQuestions.length >= 2)

  const oatbar = ctx.parseMessyNotesLocal(samples.find(s => s.id === 'oatbar').notes)
  assert.equal(oatbar.brief.category, 'Sports & Functional Foods')
  assert.match(oatbar.brief.productName, /Oat Protein Bar/i)
  assert.match(oatbar.brief.allergens, /nut-free/i)
  assert.match(oatbar.brief.nutritionGoals, /reduced-sugar/i)
  assert.equal(Number(oatbar.brief.feeDiscovery), 0)

  const cashew = ctx.parseMessyNotesLocal(samples.find(s => s.id === 'cashew').notes)
  assert.equal(cashew.brief.category, 'Fermented')
  assert.match(cashew.brief.productName, /Cashew Herb Cheese/i)
  assert.match(cashew.brief.allergens, /cashew/i)
  assert.match(cashew.brief.nutritionGoals, /ph/i)
  assert.ok(cashew.openQuestions.some(q => /MOQ|packaging|budget/i.test(q)))
})

test('Auto-Draft sparse notes never hallucinate and route gaps to openQuestions', () => {
  const { ctx } = loadEnv()
  const res = ctx.parseMessyNotesLocal('Client: Test Foods\nMaybe a pea snack, not sure about price or packaging.')
  assert.equal(res.brief.client, 'Test Foods')
  assert.equal(Number(res.brief.feeDiscovery), 0)
  assert.equal(Number(res.brief.feeBench), 0)
  assert.equal(Number(res.brief.feeHandoff), 0)
  assert.ok(res.openQuestions.length >= 5)
  assert.ok(res.openQuestions.some(q => /budget|fee/i.test(q)))
  assert.ok(res.openQuestions.some(q => /packaging/i.test(q)))
})

test('Auto-Draft brief hands off cleanly to 7-page Vegan Proposal with zero hints or AI debug badges', () => {
  const { ctx } = loadEnv()
  const samples = vm.runInContext('AUTO_DRAFT_SAMPLES', ctx)
  const parsed = ctx.parseMessyNotesLocal(samples.find(s => s.id === 'paneer').notes)
  const doc = ctx.buildVeganProposal(parsed.brief)
  assert.equal(doc.pages.length, 7)

  const serialized = JSON.stringify(doc)
  const roundTrip = JSON.parse(serialized)
  assert.equal(roundTrip.pages.length, 7)

  // Verify zero editor instructions or AI debug badges appear in exported canvas elements
  assert.doesNotMatch(serialized, /Double-click|Add appendix page|Local Smart Parser|BYO Key|AI debug/i)
})

test('Auto-Draft BYO API key uses sessionStorage only and never localStorage', () => {
  const { ctx, localMap, sessionMap } = loadEnv()
  ctx.saveBYOConfig('gemini', 'test-session-key-123')
  const cfg = ctx.getBYOConfig()
  assert.equal(cfg.provider, 'gemini')
  assert.equal(cfg.apiKey, 'test-session-key-123')
  assert.equal(sessionMap.get('folio.vegan.byoApiKey'), 'test-session-key-123')
  assert.equal(localMap.has('folio.vegan.byoApiKey'), false)
  assert.equal(localMap.has('folio.vegan.byoProvider'), false)

  ctx.saveBYOConfig('openai', '')
  assert.equal(ctx.getBYOConfig().apiKey, '')
  assert.equal(sessionMap.has('folio.vegan.byoApiKey'), false)
})
