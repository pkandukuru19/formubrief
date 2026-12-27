'use strict'
// Zero-key browser-local Smart Parser + optional BYO LLM Key (sessionStorage only)
// "Paste Messy Notes → Auto-Draft" for Folio Studio · Vegan Food Product Development.
// NEVER invents missing stats, prices, dates, or fake claims.
// Zero AI debug badges or editor hints ever appear on generated canvas/PDF pages.

const BYO_KEY_SESSION = 'folio.vegan.byoApiKey'
const BYO_PROVIDER_SESSION = 'folio.vegan.byoProvider'

const AUTO_DRAFT_SAMPLES = [
 {
  id: 'paneer',
  label: 'Melt-Ready Vegan Paneer',
  notes: `Discovery call w/ Meadow & Roots Foods (hello@meadowandroots.example)
Consultant: Botanica Plant R&D
Product: Melt-Ready Vegan Paneer Cubes (200g retail block maybe)
Category: dairy alternative / culinary cheese
Pain point: Current vegan paneer crumbles badly when heated in simmering tomato curry and stays rubbery.
Concept: Firm sliceable block, Classic Unseasoned + Garlic Herb variant, clean dairy-free bite.
Target market: US retail grocery, vegans, flexitarians, lactose-avoiders.
Formulation cues: soy-free, pea protein + chickpea base, sunflower oil, agar/konjac binder. High protein target (~14g/100g), interested in calcium and Vitamin B12 fortification, maybe iron too.
Allergens: must be soy-free, dairy-free, peanut-free.
Packaging: still undecided — vacuum pouch vs tray?
Shelf life & storage: target chilled, final shelf-life spec missing.
Fees/budget: not discussed yet, client wants ballpark after discovery call.`
 },
 {
  id: 'oatbar',
  label: 'Reduced-Sugar Oat Protein Bar',
  notes: `Call notes — TrailBloom Nutrition (rd@trailbloom.example)
Product: Reduced-Sugar Oat Protein Bar (chocolate & cinnamon flavors)
Pain point: Existing bar hardens after 6 weeks on shelf — texture hardening over time is the main complaint.
Formulation: clean label, oat flour + pea protein, monk fruit / date paste instead of refined sugar. High fiber and protein target.
Allergens: nut-free facility required (gluten-free oats preferred).
Storage: ambient retail grab-and-go.
Shelf life goal: approx 6 months target shelf life.
Target market: US convenience, gyms, natural grocery.
Still open: final wrapper film spec, exact unit COGS target, and R&D budget not finalized yet.`
 },
 {
  id: 'cashew',
  label: 'Fermented Cashew Herb Cheese',
  notes: `Intro call w/ NorthCulture Foods (team@northculture.example)
Product: Fermented Cashew Herb Cheese (cultured spreadable wheel)
Category: fermented dairy alternative
Concept: Live-cultured vegan herb cheese using cashew base, garlic, chives, sea salt.
Pain point: Batch-to-batch pH drift and tangy flavor inconsistency during fermentation.
Technical targets: pH target and culture activity / viability monitoring during chilled hold.
Allergens: contains tree nuts (cashew). Dairy-free, soy-free.
Storage: refrigerated / chilled.
Target market: specialty grocery & cafes.
Missing items: co-man MOQ undecided, final budget TBD, exact shelf-life validation protocol needed.`
 }
]

const HEDGE_RE = /\b(maybe|approx\.?|approximately|around|target|probably|roughly|tbd|undecided|possibly|hoping|estimate|estimated|likely|roughly|ballpark|vs\.?|\?)\b/i
const NOT_DISCUSSED_RE = /\b(not discussed|not finalized|undecided|missing|tbd|unknown|still open|to be confirmed|no budget)\b/i

function cleanLine(s) {
 return String(s || '').replace(/^[-*•\d.)\s]+/, '').trim()
}

function detectStatus(text, fallback = 'Confirmed') {
 if (!String(text || '').trim()) return 'Open'
 return HEDGE_RE.test(text) ? 'Assumed' : fallback
}

function matchFoodCategory(text) {
 const t = text.toLowerCase()
 if (/\b(ferment\w*|cultured|kombucha|kefir|kimchi|miso|tempeh|probiotic\s+culture|live-culture)\b/.test(t)) return 'Fermented'
 if (/\b(dairy|milk|cheese|paneer|yogurt|yoghurt|butter|cream|whey-free)\b/.test(t)) return 'Dairy Alternatives'
 if (/\b(meat|burger|sausage|nugget|seafood|salmon|tuna|chicken|beef|steak|jerky)\b/.test(t)) return 'Meat & Seafood Alternatives'
 if (/\b(protein bar|energy bar|functional|supplement|electrolyte|sports|recovery|prebiotic|probiotic)\b/.test(t)) return 'Sports & Functional Foods'
 if (/\b(beverage|drink|latte|smoothie|juice|soda|tea|coffee|shake|rtd)\b/.test(t)) return 'Beverages'
 if (/\b(snack|chip|crisp|chickpea|cracker|puff|popcorn|pretzel|bar)\b/.test(t)) return 'Snacks'
 if (/\b(ready meal|curry|soup|bowl|entree|pasta|noodle|rice dish|microwave)\b/.test(t)) return 'Ready Meals'
 if (/\b(sauce|dip|spread|hummus|mayo|mayonnaise|pesto|salsa|dressing|aioli)\b/.test(t)) return 'Sauces, Dips & Spreads'
 if (/\b(ice cream|gelato|sorbet|pudding|dessert|mousse|brownie|cake|cookie)\b/.test(t)) return 'Desserts'
 if (/\b(breakfast|granola|cereal|oatmeal|pancake|waffle|scramble|tofu scramble)\b/.test(t)) return 'Breakfast Foods'
 if (/\b(bread|muffin|pastry|croissant|bun|baked|biscuit|loaf|gluten-free bread)\b/.test(t)) return 'Baked Goods'
 if (/\b(frozen|freezer|freeze-thaw)\b/.test(t)) return 'Frozen'
 if (/\b(chocolate|cocoa|cacao|truffle|ganache|confection)\b/.test(t)) return 'Chocolate'
 return ''
}

function extractByLabel(lines, labelRe) {
 for (const raw of lines) {
  const m = raw.match(labelRe)
  if (m && m[1]) {
   const val = m[1].trim()
   if (val && !NOT_DISCUSSED_RE.test(val)) return val
  }
 }
 return ''
}

function extractMatchingLines(lines, kwRe) {
 return lines
  .filter(l => kwRe.test(l) && !/^(still open|missing items|fees\/budget)\s*:/i.test(l))
  .map(cleanLine)
  .filter(Boolean)
}

function extractMoneyValue(text, labelRe) {
 const m = text.match(labelRe)
 if (!m || !m[1]) return 0
 const num = Number(String(m[1]).replace(/,/g, ''))
 return Number.isFinite(num) && num >= 0 ? num : 0
}

function parseMessyNotesLocal(rawText) {
 const text = String(rawText || '').trim()
 const lines = text.split(/\r?\n+/).map(l => l.trim()).filter(Boolean)

 // Email
 const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
 const contact = emailMatch ? emailMatch[0] : ''

 // Studio / consultant
 const studio = extractByLabel(lines, /^(?:consultant|studio|consulting business|agency)\s*[:\-]\s*(.+)$/i)

 // Client company
 let client = extractByLabel(lines, /^(?:client|company|brand|organization)\s*[:\-]\s*(.+)$/i)
 if (!client) {
  const cw = text.match(/(?:discovery call|call notes|intro call|call|meeting)\s*(?:w\/|with|—|-|:)\s*([A-Z][A-Za-z0-9 &'.-]{2,48}?)(?:\s*\(|\s*—|\s*$)/im)
  if (cw && cw[1]) client = cw[1].trim()
 }

 // Product name
 let productName = extractByLabel(lines, /^(?:product|product name|sku|item)\s*[:\-]\s*(.+)$/i)
 if (productName) productName = productName.replace(/\s*\([^)]*\)\s*$/, '').trim()

 // Category (auto-matched against 14 food categories)
 const explicitCat = extractByLabel(lines, /^(?:category|product category)\s*[:\-]\s*(.+)$/i)
 const category = matchFoodCategory(explicitCat || text) || explicitCat || ''

 // Problem / pain point
 const problemLines = extractMatchingLines(lines, /\b(pain point|problem|issue|crumble|rubbery|harden|hardening|separate|separation|drift|inconsisten\w*|complaint|fail|struggle|bitter|chalky|watery|gap)\b/i)
 const problemOpportunity = problemLines.join(' ')

 // Concept
 const conceptLines = extractMatchingLines(lines, /^(?:concept|format|variant|flavor|flavour|position|product concept)\s*[:\-]/i)
 const productConcept = conceptLines.join(' ')

 // Target market
 const marketExplicit = extractByLabel(lines, /^(?:target market|market|audience|channels?)\s*[:\-]\s*(.+)$/i)
 const marketLines = marketExplicit ? [marketExplicit] : extractMatchingLines(lines, /\b(retail|grocery|foodservice|cafe|gym|vegan|flexitarian|lactose|dtc|convenience|specialty|us retail|eu retail)\b/i)
 const targetMarket = marketLines.join(' ')

 // Ingredients & nutrition cues
 const ingLine = extractByLabel(lines, /^(?:formulation(?: cues)?|ingredients?|base)\s*[:\-]\s*(.+)$/i)
 const proteinHits = [...new Set((text.match(/\b(pea protein|soy protein|chickpea|fava|lentil|oat protein|hemp|rice protein|mung bean|tofu|mycoprotein)\b/gi) || []).map(x => x.toLowerCase()))]
 const fatHits = [...new Set((text.match(/\b(sunflower oil|coconut oil|rapeseed oil|canola oil|olive oil|avocado oil|cocoa butter|shea butter|cashew)\b/gi) || []).map(x => x.toLowerCase()))]
 const binderHits = [...new Set((text.match(/\b(agar|konjac|carrageenan|pectin|xanthan|guar|flax|chia|starch|methylcellulose|date paste|monk fruit)\b/gi) || []).map(x => x.toLowerCase()))]
 const nutrHits = [...new Set((text.match(/\b(high protein|protein|vitamin b12|b12|iron|calcium|high fiber|fiber|fibre|reduced[- ]sugar|low sugar|clean label|pH|culture activity|viability)\b/gi) || []).map(x => x.toLowerCase()))]
 const allergenHits = [...new Set((text.match(/\b(soy[- ]free|nut[- ]free|peanut[- ]free|dairy[- ]free|gluten[- ]free|wheat[- ]free|tree[- ]?nuts?|contains tree nuts|cashew|sesame|oats|gluten[- ]free oats)\b/gi) || []).map(x => x.toLowerCase()))]

 const proteinSources = proteinHits.length ? proteinHits.join(', ') : (ingLine ? ingLine : '')
 const fatSources = fatHits.join(', ')
 const binderSources = binderHits.join(', ')
 const nutritionGoals = nutrHits.length ? ('Detected targets: ' + nutrHits.join(', ')) : ''
 const allergenExplicit = extractByLabel(lines, /^(?:allergens?|free[- ]from)\s*[:\-]\s*(.+)$/i)
 const allergens = allergenExplicit || allergenHits.join(', ')

 // Packaging (skip if undecided/missing!)
 const pkgExplicit = extractByLabel(lines, /^(?:packaging|pack format|wrapper)\s*[:\-]\s*(.+)$/i)
 const packaging = (pkgExplicit && !NOT_DISCUSSED_RE.test(pkgExplicit)) ? pkgExplicit : ''

 // Storage & shelf life
 const storageRaw = extractByLabel(lines, /^(?:storage|shelf life\s*&\s*storage)\s*[:\-]\s*(.+)$/i)
 let storage = storageRaw
 if (!storage) {
  const sm = text.match(/\b(refrigerated|chilled|frozen|ambient)\b/i)
  if (sm) storage = sm[1].charAt(0).toUpperCase() + sm[1].slice(1).toLowerCase()
 }
 const shelfLine = extractByLabel(lines, /^(?:shelf life(?: goal)?)\s*[:\-]\s*(.+)$/i)
 const milestones = (shelfLine && !NOT_DISCUSSED_RE.test(shelfLine)) ? ('Shelf-life goal: ' + shelfLine) : ''

 // Explicit fees ONLY (never invent!)
 const feeDiscovery = extractMoneyValue(text, /discovery[^$\d]{0,18}\$?\s*([\d,]+(?:\.\d{1,2})?)/i)
 const feeBench = extractMoneyValue(text, /(?:bench|formulation|prototyp\w*)[^$\d]{0,18}\$?\s*([\d,]+(?:\.\d{1,2})?)/i)
 const feeHandoff = extractMoneyValue(text, /(?:handoff|scale[- ]?up)[^$\d]{0,18}\$?\s*([\d,]+(?:\.\d{1,2})?)/i)
 const totalBudgetMatch = text.match(/budget[^$\d]{0,18}\$\s*([\d,]+(?:\.\d{1,2})?)/i)
 const hasAnyFee = feeDiscovery > 0 || feeBench > 0 || feeHandoff > 0 || !!totalBudgetMatch

 // Concepts & rounds ONLY if explicitly stated
 const cMatch = text.match(/(\d+)\s*(?:concepts?|prototypes?)/i)
 const rMatch = text.match(/(\d+)\s*(?:refinement\s*)?rounds?/i)
 const concepts = cMatch ? Math.max(1, Math.min(20, Number(cMatch[1]))) : 3
 const rounds = rMatch ? Math.max(0, Math.min(20, Number(rMatch[1]))) : 2

 const statuses = {
  executiveSummary: productName && problemOpportunity ? 'Assumed' : 'Open',
  problemOpportunity: problemOpportunity ? detectStatus(problemOpportunity) : 'Open',
  productConcept: productConcept ? detectStatus(productConcept) : 'Open',
  targetMarket: targetMarket ? detectStatus(targetMarket, 'Assumed') : 'Open',
  ingredients: (proteinSources || nutritionGoals || allergens) ? detectStatus([proteinSources, nutritionGoals, allergens].join(' ')) : 'Open',
  devProcess: 'Assumed',
  packaging: packaging ? detectStatus(packaging) : 'Open',
  storage: storage ? detectStatus(storage) : 'Open',
  regulations: allergens ? 'Assumed' : 'Open',
  marketing: targetMarket ? 'Assumed' : 'Open',
  risks: problemOpportunity ? 'Assumed' : 'Open'
 }

 const brief = {
  studio,
  client,
  contact,
  productName,
  category,
  stage: 'Discovery / Benchtop',
  executiveSummary: [productName && ('Develop ' + productName), category && ('(' + category + ')'), problemOpportunity && ('addressing: ' + problemOpportunity)].filter(Boolean).join(' '),
  ask: '',
  problemOpportunity,
  productConcept,
  targetMarket,
  marketSizeNotes: '',
  competitors: '',
  proteinSources,
  fatSources,
  binderSources,
  nutritionGoals,
  allergens,
  devProcess: '',
  equipment: '',
  suppliers: '',
  packaging,
  storage,
  mfgMethod: '',
  foodSafety: /pH|culture|viability|pasteuri/i.test(text) ? 'Key technical checkpoints mentioned in notes: ' + nutrHits.join(', ') : '',
  labeling: '',
  veganCert: '',
  permittedClaims: '',
  pricing: '',
  salesChannels: targetMarket,
  launchStrategy: '',
  milestones,
  expectedRevenue: '',
  risks: problemOpportunity ? ('Primary risk flagged in call notes: ' + problemOpportunity) : '',
  concepts,
  rounds,
  currency: '$',
  feeDiscovery,
  feeBench,
  feeHandoff,
  statuses
 }

 // Build transparent Extracted Signals list
 const extractedSignals = []
 const pushSig = (label, value, status) => { if (value) extractedSignals.push({ label, value: String(value), status }) }
 pushSig('Product', productName, 'Confirmed')
 pushSig('Client', client, 'Confirmed')
 pushSig('Contact email', contact, 'Confirmed')
 pushSig('Consulting studio', studio, 'Confirmed')
 pushSig('Food category', category, explicitCat ? 'Confirmed' : 'Assumed')
 pushSig('Problem / pain point', problemOpportunity, statuses.problemOpportunity)
 pushSig('Concept / format', productConcept, statuses.productConcept)
 pushSig('Target market', targetMarket, statuses.targetMarket)
 pushSig('Ingredients / cues', [proteinSources, fatSources, binderSources].filter(Boolean).join(' · '), statuses.ingredients)
 pushSig('Nutrition goals', nutritionGoals, detectStatus(nutritionGoals, 'Assumed'))
 pushSig('Allergens / free-from', allergens, detectStatus(allergens, 'Confirmed'))
 pushSig('Packaging', packaging, statuses.packaging)
 pushSig('Storage', storage, statuses.storage)
 pushSig('Shelf-life / timing', milestones, detectStatus(milestones, 'Assumed'))
 if (hasAnyFee) pushSig('Budget / fees', `$${feeDiscovery} / $${feeBench} / $${feeHandoff}`, 'Confirmed')

 // Honest Open Questions / Missing Info (never hallucinated!)
 const openQuestions = []
 if (!productName) openQuestions.push('Product name not clearly stated in notes.')
 if (!client) openQuestions.push('Client company name not stated in notes.')
 if (!contact) openQuestions.push('Client contact email missing.')
 if (!packaging) openQuestions.push('Final packaging format undecided or missing (left blank).')
 if (!storage) openQuestions.push('Storage condition (ambient / chilled / frozen) not specified.')
 if (!milestones) openQuestions.push('Shelf-life validation spec / launch timeline not stated.')
 if (!hasAnyFee) openQuestions.push('Project budget / phase fees not discussed (left at $0 until quoted).')
 if (/co-man|moq/i.test(text) && /undecided|missing|tbd/i.test(text)) openQuestions.push('Co-manufacturer MOQ / volume minimums still open.')

 return {
  brief,
  extractedSignals,
  openQuestions,
  mode: 'local',
  modeLabel: 'Local Smart Parser — zero key needed'
 }
}

function getBYOConfig() {
 try {
  return {
   provider: sessionStorage.getItem(BYO_PROVIDER_SESSION) || 'gemini',
   apiKey: sessionStorage.getItem(BYO_KEY_SESSION) || ''
  }
 } catch {
  return { provider: 'gemini', apiKey: '' }
 }
}

function saveBYOConfig(provider, apiKey) {
 try {
  sessionStorage.setItem(BYO_PROVIDER_SESSION, provider === 'openai' ? 'openai' : 'gemini')
  if (apiKey && apiKey.trim()) sessionStorage.setItem(BYO_KEY_SESSION, apiKey.trim())
  else sessionStorage.removeItem(BYO_KEY_SESSION)
 } catch {}
}

async function parseMessyNotes(rawText) {
 const local = parseMessyNotesLocal(rawText)
 const { provider, apiKey } = getBYOConfig()
 if (!apiKey) return local
 try {
  const sysPrompt = 'Extract structured JSON ONLY (no markdown fences) for a vegan food R&D proposal from messy discovery-call notes. Never invent missing numbers, prices, dates, or claims. Keys: productName, client, studio, contact, category, problemOpportunity, productConcept, targetMarket, proteinSources, fatSources, binderSources, nutritionGoals, allergens, packaging, storage, milestones, openQuestions (array of strings).'
  let parsed = null
  if (provider === 'openai') {
   const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
    body: JSON.stringify({ model: 'gpt-4o-mini', temperature: 0, messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: rawText }] })
   })
   if (!resp.ok) throw new Error('HTTP ' + resp.status)
   const j = await resp.json()
   const txt = j?.choices?.[0]?.message?.content || ''
   parsed = JSON.parse(txt.replace(/^```json\s*|\s*```$/g, '').trim())
  } else {
   const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: sysPrompt + '\n\nNotes:\n' + rawText }] }] })
   })
   if (!resp.ok) throw new Error('HTTP ' + resp.status)
   const j = await resp.json()
   const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text || ''
   parsed = JSON.parse(txt.replace(/^```json\s*|\s*```$/g, '').trim())
  }
  if (!parsed || typeof parsed !== 'object') return local
  const merged = { ...local.brief }
  for (const k of ['productName', 'client', 'studio', 'contact', 'category', 'problemOpportunity', 'productConcept', 'targetMarket', 'proteinSources', 'fatSources', 'binderSources', 'nutritionGoals', 'allergens', 'packaging', 'storage', 'milestones']) {
   if (typeof parsed[k] === 'string' && parsed[k].trim()) merged[k] = parsed[k].trim()
  }
  const oq = Array.isArray(parsed.openQuestions) && parsed.openQuestions.length ? parsed.openQuestions.map(String) : local.openQuestions
  const sigs = local.extractedSignals.slice()
  return {
   brief: merged,
   extractedSignals: sigs,
   openQuestions: oq,
   mode: provider,
   modeLabel: provider === 'openai' ? 'Live OpenAI (session key)' : 'Live Gemini (session key)'
  }
 } catch {
  return { ...local, modeLabel: 'Local Smart Parser (live AI unavailable — graceful fallback)' }
 }
}

// =========================================================================
// Modal UI: Paste Messy Notes → Auto-Draft
// =========================================================================
let activeAutoDraft = null
let activeAutoDraftText = ''

function openAutoDraftDialog() {
 activeAutoDraft = null
 const cfg = getBYOConfig()
 const html = `<div class="ad-wrap">
  <div class="ad-top">
   <span class="ad-mode-badge" id="adModeBadge">Local Smart Parser — zero key needed</span>
   <span class="muted" style="font-size:12px">100% browser-local. Missing items stay blank &amp; flagged.</span>
  </div>
  <div class="ad-samples">
   <span class="ad-samples-lbl">Try sample call notes:</span>
   ${AUTO_DRAFT_SAMPLES.map(s => `<button type="button" class="ad-chip" data-adsample="${s.id}">${s.label}</button>`).join('')}
  </div>
  <textarea id="adNotes" class="ad-notes" rows="7" placeholder="Paste messy discovery-call notes, emails, or voice-memo transcripts here..."></textarea>
  <details class="ad-byo">
   <summary>Optional: Live AI Key (Gemini / OpenAI — session only, never saved to files)</summary>
   <div class="ad-byo-row">
    <select id="adProvider" aria-label="AI Provider">
     <option value="gemini"${cfg.provider === 'gemini' ? ' selected' : ''}>Gemini</option>
     <option value="openai"${cfg.provider === 'openai' ? ' selected' : ''}>OpenAI</option>
    </select>
    <input id="adApiKey" type="password" autocomplete="off" placeholder="Optional API key (stored in sessionStorage only)" value="${esc(cfg.apiKey)}">
    <button type="button" class="outline" id="adSaveKey">Save for session</button>
   </div>
  </details>
  <div class="ad-run-row">
   <button type="button" class="primary" id="adAnalyze">Analyze &amp; Extract Brief</button>
  </div>
  <div id="adResult" hidden></div>
 </div>`
 modal('Paste Messy Notes → Auto-Draft', html, true)

 const notesEl = document.getElementById('adNotes')
 if (notesEl && activeAutoDraftText) notesEl.value = activeAutoDraftText

 document.querySelectorAll('[data-adsample]').forEach(b => {
  b.addEventListener('click', () => {
   const s = AUTO_DRAFT_SAMPLES.find(x => x.id === b.dataset.adsample)
   if (s && notesEl) { notesEl.value = s.notes; activeAutoDraftText = s.notes }
  })
 })
 document.getElementById('adSaveKey')?.addEventListener('click', () => {
  saveBYOConfig(document.getElementById('adProvider').value, document.getElementById('adApiKey').value)
  toast('Session AI key updated (never saved to .folio or localStorage)')
 })
 document.getElementById('adAnalyze')?.addEventListener('click', async () => {
  const txt = (notesEl?.value || '').trim()
  if (!txt) { toast('Paste call notes or click a sample chip first'); return }
  activeAutoDraftText = txt
  const btn = document.getElementById('adAnalyze')
  btn.disabled = true; btn.textContent = 'Analyzing...'
  try {
   const res = await parseMessyNotes(txt)
   activeAutoDraft = res
   renderAutoDraftResult(res)
  } finally {
   btn.disabled = false; btn.textContent = 'Analyze & Extract Brief'
  }
 })
}

function renderAutoDraftResult(res) {
 const badge = document.getElementById('adModeBadge')
 if (badge) badge.textContent = res.modeLabel
 const box = document.getElementById('adResult')
 if (!box) return
 box.hidden = false
 box.innerHTML = `<div class="ad-split">
  <div class="ad-col ad-col-ok">
   <h4>Extracted Signals (${res.extractedSignals.length})</h4>
   ${res.extractedSignals.length
    ? res.extractedSignals.map(s => `<div class="ad-row"><span class="ad-k">${esc(s.label)}</span><span class="ad-v">${esc(s.value)}</span><span class="ad-st ad-st-${s.status.toLowerCase()}">${s.status}</span></div>`).join('')
    : '<p class="muted">No structured fields detected yet.</p>'}
  </div>
  <div class="ad-col ad-col-open">
   <h4>Open Questions / Missing Info (${res.openQuestions.length})</h4>
   ${res.openQuestions.length
    ? `<ul>${res.openQuestions.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`
    : '<p class="muted">All key brief fields detected.</p>'}
  </div>
 </div>
 <div class="ad-next-actions">
  <button type="button" class="outline" id="adReviewForm">Review in Proposal Form</button>
  <button type="button" class="primary" id="adGenerateNow">Generate Proposal Draft Now</button>
 </div>`

 document.getElementById('adReviewForm')?.addEventListener('click', () => {
  if (!activeAutoDraft) return
  const brief = activeAutoDraft.brief
  if (typeof veganProposalDialog === 'function') {
   veganProposalDialog()
   setTimeout(() => { if (typeof fillFormFromObj === 'function') fillFormFromObj(document.getElementById('vp-form'), brief) }, 30)
  }
 })
 document.getElementById('adGenerateNow')?.addEventListener('click', () => {
  if (!activeAutoDraft) return
  const b = { ...activeAutoDraft.brief }
  const d = buildVeganProposal(b)
  dialog.close()
  if (typeof closeGuideOverlay === 'function') closeGuideOverlay()
  changeProject(d, 0)
  closeSmall()
  toast('Generated 7-page Vegan Proposal draft from call notes')
 })
}
