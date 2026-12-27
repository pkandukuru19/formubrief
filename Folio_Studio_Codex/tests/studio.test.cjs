const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const context=vm.createContext({
 crypto:require('node:crypto').webcrypto,
 structuredClone:globalThis.structuredClone,
 document:{createElement:()=>({getContext:()=>({})}),querySelector:()=>({})}
})
const source=['templates','npf','vegan','draw','export'].map(n=>fs.readFileSync(path.join(__dirname,'../app',n+'.js'),'utf8')).join('\n')
const run=code=>vm.runInContext(code,context)
run('const $=q=>document.querySelector(q);\n'+source)
test('All starting designs survive an editable project round trip',()=>{
 assert.ok(run('templates.every(t=>{ const a=t.build(); const b=validateProject(JSON.parse(JSON.stringify(a))); return b.id!==a.id && b.pages.length===a.pages.length && b.pages.every((p,i)=>p.id!==a.pages[i].id) })'))
})
test('Proposal fees recalculate after changing quantity',()=>{
 const total=run("(()=>{let p=templates.find(t=>t.title==='Vegan Product Development Proposal').build();let tbl=p.pages.flatMap(pg=>pg.items).find(o=>o.type==='table'); tbl.rows[0][1]=2;return getTotal(tbl)})()")
 assert.equal(total,9800)
})
test('Proposal templates include the pricing and client fields',()=>{
 assert.ok(run("templates.filter(t=>t.category==='Proposals').every(t=>{const d=t.build(); return d.pages.length>=4&&d.details.client&&d.pages.some(p=>p.items.some(e=>e.type==='table'))&&d.pages.some(p=>p.items.some(e=>e.binding==='client'))})"))
})
test('Imported designs cannot load remote assets',()=>{
 assert.throws(()=>run("(()=>{let d=templates[0].build();d.pages[0].items.push(pic('https://example.com/image.png',0,0,100,100));return validateProject(d)})()"),/Invalid project/)
})
