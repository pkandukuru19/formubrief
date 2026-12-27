'use strict'
// Intro / Welcome Landing Screen & 4-Tab Quick-Start Guide for Folio Studio (Vegan Food Product, Business & Project Proposals).
// 100% browser-local: stores startup toggle in localStorage.

const GUIDE_STARTUP_KEY = 'folio.vegan.showGuideOnStartup'

const GUIDE_TABS = [
 {
  id: 'how',
  label: 'How It Works',
  title: '3 steps from brief to client-ready PDF',
  items: [
   { step: '1', heading: 'Choose a template or build from scratch', text: 'Pick from 18 built-in templates across Research & Planning, Proposals, Recipes & Formulation, Testing & Specs, Launch & Pitch, and Portfolios — or build your own in My Templates.' },
   { step: '2', heading: 'Customize pages, tables, photos & charts', text: 'Edit text directly on the canvas, paste TSV/CSV data into tables, add an optional cover photo with atomic captions, and link bar or line charts with stable column IDs.' },
   { step: '3', heading: 'Export a clean client PDF or save .folio', text: 'Run Export for a high-resolution PDF with zero editor hints or empty photo boxes. Save an editable .folio file anytime for backups or moving across browsers.' }
  ]
 },
 {
  id: 'pick',
  label: 'Which Template to Pick',
  title: 'Quick roadmap across the vegan product lifecycle',
  items: [
   { step: 'Plan', heading: 'Research & Planning', text: 'Start with the NPD Plan (8-stage workflow) to map owners, deadlines, budgets, and pass/fail gates across a shared-base category focus.' },
   { step: 'Pitch', heading: 'Proposals (7 templates)', text: 'Cover product R&D proposals, reformulation/cost-reduction briefs, funding/grant asks, brand partnerships, business plan & feasibility, pilot/consulting scopes, and the Proposal & Pre-Launch Checklist.' },
   { step: 'Build', heading: 'Recipes & Formulation', text: 'Track benchtop iterations in the Recipe Trial Log and calculate live ingredient/packaging totals in the Costing Sheet.' },
   { step: 'Verify', heading: 'Testing & Specs', text: 'Use Sensory Evaluation, Shelf-Life & Stability (with dynamic Food Category check injection, e.g., Fermented pH & culture activity), Product Specification, and Nutrition & Allergen Sheet.' },
   { step: 'Share', heading: 'Launch & Portfolios', text: 'Pitch partners and buyers with the Co-Man RFP or Retail Buyer Sell Sheet, or showcase full lines in the Company or Student Portfolio.' }
  ]
 },
 {
  id: 'tools',
  label: 'Tables, Photos & Charts',
  title: 'Working cleanly with data and visuals',
  items: [
   { step: 'Paste', heading: 'Spreadsheet TSV / CSV paste', text: 'Double-click any data table to paste directly from Excel or Google Sheets. Blank cells stay blank (unplotted), while literal 0 plots on the baseline.' },
   { step: 'IDs', heading: 'Stable column IDs', text: 'Linked charts track stable column IDs instead of position numbers, so deleting or reordering unselected columns never silently shifts your chart data.' },
   { step: 'Media', heading: 'Clean optional cover photo & captions', text: 'Add or remove the cover photo from the toolbar. Omitting it exports a clean editorial cover with no empty placeholder box. Photo captions move and duplicate atomically with their photo.' },
   { step: 'Check', heading: 'PDF export preflight', text: 'Before exporting, Folio Studio checks every chart link for missing tables or columns, letting you jump to reconnect, remove, or skip broken charts cleanly.' }
  ]
 },
 {
  id: 'privacy',
  label: 'Privacy & Client Delivery',
  title: '100% browser-local and client-ready',
  items: [
   { step: 'Local', heading: 'No accounts, servers, or external APIs', text: 'Every project, image upload, and custom template stays strictly in your browser. Autosave uses localStorage for the active origin (localhost and a hosted URL have separate storage).' },
   { step: 'Backup', heading: 'Portable .folio project files', text: 'Save a .folio file via File → Save project file to back up your work or open it on another device/browser with full editability.' },
   { step: 'Clean', heading: 'Zero editor instructions in client PDFs', text: 'Editing hints appear strictly in the editor UI banner outside the page. Client PDFs omit editor hints, empty placeholder boxes, and broken-chart reconnect messages.' }
  ]
 }
]

const GUIDE_QUICK_ACTIONS = [
 { action: 'guidego', target: 'Proposals', title: 'Start a Vegan Proposal', desc: '7 ready-to-edit product, business, funding, partnership & consulting proposals.' },
 { action: 'guidego', target: 'Portfolios', title: 'Explore Portfolios & NPD', desc: 'Company catalog, 8-stage NPD Plan, 9 category checklists & student dossier.' },
 { action: 'guidego', target: 'Testing & Specs', title: 'Testing & Formulation Sheets', desc: 'Sensory reports, shelf-life plans, product specs & nutrition/allergen sheets.' },
 { action: 'guidectb', target: 'Custom', title: 'Build Template from Scratch', desc: 'Assemble custom sections, pricing & checklists and save to My Templates.' }
]

function getShowGuideOnStartup(storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 try {
  if (!storage) return true
  const v = storage.getItem(GUIDE_STARTUP_KEY)
  return v === null ? true : v === 'true'
 } catch {
  return true
 }
}

function setShowGuideOnStartup(val, storage = (typeof localStorage !== 'undefined' ? localStorage : null)) {
 try {
  if (!storage) return
  storage.setItem(GUIDE_STARTUP_KEY, val ? 'true' : 'false')
 } catch {}
}

let activeGuideTab = 'how'
function openGuideOverlay(initialTab = 'how') {
 activeGuideTab = GUIDE_TABS.some(t => t.id === initialTab) ? initialTab : 'how'
 let el = document.getElementById('guideOverlay')
 if (!el) {
  el = document.createElement('div')
  el.id = 'guideOverlay'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-modal', 'true')
  el.setAttribute('aria-label', 'Welcome and Quick-Start Guide')
  document.body.appendChild(el)
 }
 renderGuideOverlay()
 el.hidden = false
}

function closeGuideOverlay() {
 const el = document.getElementById('guideOverlay')
 if (el) el.hidden = true
}

function renderGuideOverlay() {
 const el = document.getElementById('guideOverlay')
 if (!el) return
 const cur = GUIDE_TABS.find(t => t.id === activeGuideTab) || GUIDE_TABS[0]
 const showStartup = getShowGuideOnStartup()
 el.innerHTML = `<div class="guide-shell">
  <header class="guide-hero">
   <div class="guide-hero-top">
    <span class="guide-kicker">Folio Studio · Vegan Food Product, Business &amp; Project Proposals</span>
    <button type="button" class="guide-close" data-gaction="close" aria-label="Close guide">Enter workspace →</button>
   </div>
   <h1>Draft client-ready plant-based proposals — locally in your browser.</h1>
   <p>Create vegan food product, business, funding, partnership, and R&amp;D proposals with zero logins, zero servers, and clean editorial PDF exports.</p>
   <div class="guide-ad-row"><button type="button" class="guide-ad-cta" data-gaction="guidead"><strong>Paste Messy Notes → Auto-Draft</strong><span>Turn raw discovery-call notes into a structured 7-page Vegan Proposal instantly — zero API key needed.</span></button></div>
   <div class="guide-actions">
    ${GUIDE_QUICK_ACTIONS.map(a => `<button type="button" class="guide-card" data-gaction="${a.action}" data-target="${a.target}"><strong>${a.title}</strong><span>${a.desc}</span></button>`).join('')}
   </div>
  </header>
  <section class="guide-body">
   <div class="guide-tabs" role="tablist">
    ${GUIDE_TABS.map(t => `<button type="button" role="tab" aria-selected="${t.id === activeGuideTab}" class="${t.id === activeGuideTab ? 'on' : ''}" data-gaction="tab" data-tab="${t.id}">${t.label}</button>`).join('')}
   </div>
   <div class="guide-panel">
    <h2>${cur.title}</h2>
    <div class="guide-items">
     ${cur.items.map(it => `<div class="guide-item"><span class="guide-badge">${it.step}</span><div><h3>${it.heading}</h3><p>${it.text}</p></div></div>`).join('')}
    </div>
   </div>
  </section>
  <footer class="guide-foot">
   <label class="guide-startup"><input type="checkbox" id="guideStartupChk"${showStartup ? ' checked' : ''}><span>Show this guide on startup</span></label>
   <button type="button" class="guide-enter" data-gaction="close">Continue to editor</button>
  </footer>
 </div>`
 el.querySelectorAll('[data-gaction]').forEach(b => {
  b.addEventListener('click', () => {
   const act = b.dataset.gaction
   if (act === 'close') closeGuideOverlay()
   else if (act === 'tab') { activeGuideTab = b.dataset.tab; renderGuideOverlay() }
   else if (act === 'guidego') {
    closeGuideOverlay()
    if (typeof filter !== 'undefined') filter = b.dataset.target
    if (typeof setTab === 'function') setTab('Templates', true)
   } else if (act === 'guidectb') {
    closeGuideOverlay()
    if (typeof openCustomBuilder === 'function') openCustomBuilder(null)
   }
   else if (act === 'guidead') {
    closeGuideOverlay()
    if (typeof openAutoDraftDialog === 'function') openAutoDraftDialog()
   }
  })
 })
 const chk = el.querySelector('#guideStartupChk')
 if (chk) chk.addEventListener('change', () => setShowGuideOnStartup(chk.checked))
}
