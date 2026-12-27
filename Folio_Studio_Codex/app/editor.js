'use strict'
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
const icon=(n,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[n]||'')+'</svg>'
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(a,i,t='',title='',cls='',extra='')=>'<button data-action="'+a+'" '+extra+' class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+(i?icon(i):'')+t+'</button>'
const sep='<span class="sep"></span>',hr='<hr>'
const bar=$('#toolbar'),board=$('#artboard'),canvas=$('#art'),overlay=$('#overlay'),view=$('#viewport'),stage=$('#stage'),panel=$('#panel'),body=$('#panelbody'),menu=$('#menu'),dialog=$('#dialog'),show=$('#show')
$$('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);if(e.title)e.setAttribute('aria-label',e.title)})
const toolsList=[['Templates','LayoutTemplate'],['Text','Type'],['Elements','Shapes'],['Photos','Images'],['Uploads','Upload'],['Charts','ChartColumn'],['Layers','Layers'],['Projects','FolderOpen']]
const isSmall=()=>window.innerWidth<=790
const gallery=templates.map(t=>t.build())
let doc=templates[0].build(),idx=0,selection=null,tab='Templates',filter='All',foodCategory='All / General',term='',zoom=null,scale=1,drag=null,hover=null,clip=null,editing=null,undoStack=[],redoStack=[],savedOK=true,storage=null,saveTick=0,notice,ready=false
const pageNow=()=>doc.pages[idx],selected=()=>pageNow().items.find(e=>e.id===selection)
const unit=()=>doc.type==='Slides'?'Slide':'Page'
const pageTag=()=>unit()+' '+(idx+1)
const snapshot=()=>({doc:structuredClone(doc),idx,selection})
const undoable=()=>{undoStack.push(snapshot());if(undoStack.length>50)undoStack.shift();redoStack=[]}
const status=(msg,ic='CloudCheck')=>{$('#saved').innerHTML=icon(ic,20)+'<span>'+msg+'</span>';$('#saved').title=msg==='Saved'?'Saved in this browser':msg}
const toast=(msg)=>{clearTimeout(notice);$('#toast').hidden=false;$('#toast').textContent=msg;notice=setTimeout(()=>$('#toast').hidden=true,3500)}
const updateHeader=()=>{
 if(document.activeElement!==$('#docname'))$('#docname').value=doc.name
 $('#presentlabel').textContent=doc.type==='Slides'?'Present':'Preview'
 $('[data-action=undo]').disabled=!undoStack.length
 $('[data-action=redo]').disabled=!redoStack.length
 document.title=doc.name+' · Folio Studio Vegan R&D'
}
const stateStore=()=>new Promise((ok,no)=>{
 const r=indexedDB.open('folio-design-studio-v1',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('works',{keyPath:'id'})
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
})
const readStore=(id)=>new Promise((ok,no)=>{
 const s=storage.transaction('works').objectStore('works'),r=id?s.get(id):s.getAll()
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
})
function persist(){
 clearTimeout(saveTick)
 if(!storage){status('Not saved','CloudOff');return}
 const id=doc.id
 try{
  const tx=storage.transaction('works','readwrite')
  tx.objectStore('works').put({...doc,lastEdited:Date.now(),idx})
  tx.oncomplete=()=>{if(doc.id===id){savedOK=true;status('Saved')}}
  tx.onabort=()=>{savedOK=false;status('Not saved','CloudOff');toast('Browser storage is full or blocked. Save a project file from File.')}
  localStorage.setItem('folio-active',doc.id)
 }catch{status('Not saved','CloudOff');savedOK=false}
}
function scheduleSave(){
 clearTimeout(saveTick);status('Saving…','CloudCheck')
 saveTick=setTimeout(persist,160)
}
function mutate(action){undoable();action();refresh();scheduleSave()}
function restore(stack,other){
 if(!stack.length)return
 other.push(snapshot());const item=stack.pop()
 doc=item.doc;idx=item.idx;selection=item.selection;hover=null
 refresh();scheduleSave()
}
function changeProject(project,at=0){
 persist()
 doc=structuredClone(project);idx=clamp(at,0,doc.pages.length-1)
 selection=hover=null;zoom=null;undoStack=[];redoStack=[];clip=null
 if(isSmall()){panel.hidden=true;renderRail()}
 refresh();persist()
}
function switchPage(n){
 if(n<0||n>=doc.pages.length)return
 idx=n;selection=hover=null
 refresh();scheduleSave()
}
function newPage(copy=false){
 mutate(()=>{
  const p=copy?structuredClone(pageNow()):page(pageNow().bg)
  p.id=uid();p.items.forEach(e=>e.id=uid())
  doc.pages.splice(++idx,0,p);selection=null;hover=null
 })
}
function removePage(){
 if(doc.pages.length===1){toast('A project needs at least one page.');return}
 mutate(()=>{doc.pages.splice(idx,1);idx=Math.min(idx,doc.pages.length-1);selection=hover=null})
}
function movePage(dir){
 if(!doc.pages[idx+dir])return
 mutate(()=>{const a=doc.pages.splice(idx,1)[0];idx+=dir;doc.pages.splice(idx,0,a)})
}
function insert(e){
 if(isSmall()){panel.hidden=true;renderRail()}
 mutate(()=>{pageNow().items.push(e);selection=e.id;hover=null})
}
function choose(id){
 if(selection===id)return
 selection=id;hover=null;renderBar();drawFrame()
 if(tab==='Layers')renderPanel()
}
function removeItem(){
 const e=selected()
 if(!e||e.locked)return
 mutate(()=>{
  if(e.type==='image'){
   pageNow().items=removePhotoWithCaption(pageNow().items,e.id)
   if(e.coverPhoto&&idx===0)setCoverPhotoWidth(false)
  }else{
   pageNow().items=pageNow().items.filter(it=>it.id!==selection)
  }
  selection=null;hover=null
 })
}
function duplicate(){
 const e=selected()
 if(!e||e.locked)return
 if(e.type==='image'){
  const clones=duplicatePhotoWithCaption(pageNow().items,e)
  mutate(()=>{pageNow().items.push(...clones);selection=clones[0].id;hover=null})
  return
 }
 const clone=structuredClone(e);clone.id=uid();clone.x+=24;clone.y+=24;insert(clone)
}
function moveLayer(direction){
 const items=pageNow().items,a=items.indexOf(selected())
 if(a<0)return
 const to=clamp(a+direction,0,items.length-1)
 if(to!==a)mutate(()=>items.splice(to,0,items.splice(a,1)[0]))
}
function centerItem(e){
 e.x=round((doc.w-e.w)/2);e.y=round((doc.h-e.h)/2);return e
}
function sizeView(){
 const pw=view.clientWidth,ph=view.clientHeight
 const pad=isSmall()?16:clamp(pw*.045,30,60),vpad=clamp(ph*.07,22,52)
 const fit=Math.min((pw-2*pad)/doc.w,(ph-2*vpad)/doc.h)
 scale=zoom===null?Math.max(.04,fit):zoom/100
 board.style.width=doc.w*scale+'px';board.style.height=doc.h*scale+'px'
 stage.style.width=Math.max(pw,doc.w*scale+2*pad)+'px'
 stage.style.height=Math.max(ph,doc.h*scale+2*vpad)+'px'
 $('#zoom').value=round(scale*100,0)
 $('#zoomlabel').textContent=round(scale*100,0)+'%'
 redraw()
 if(editing)placeEditor()
}
function setZoom(p){
 zoom=p===null?null:clamp(p,10,200);sizeView()
 view.scrollTo((view.scrollWidth-view.clientWidth)/2,(view.scrollHeight-view.clientHeight)/2)
}
function thumb(c,p=pageNow(),d=doc,width=300){paint(c,d,p,width/d.w)}
function renderPages(){
 const container=$('#pages')
 container.innerHTML=doc.pages.map((p,i)=>'<button class="thumb '+(idx===i?'active':'')+'" data-action="page" data-i="'+i+'" title="'+unit()+' '+(i+1)+'" aria-label="'+unit()+' '+(i+1)+'" aria-current="'+(i===idx)+'"><canvas></canvas><span class="num">'+(i+1)+'</span></button>').join('')
 $$('#pages canvas').forEach((c,i)=>thumb(c,doc.pages[i]))
 $('#pageactions').innerHTML=btn('addpage','Plus','','Add '+unit().toLowerCase(),'addpage')
 $('#pagecount').textContent=unit()+' '+(idx+1)+' of '+doc.pages.length
 const active=$('#pages .active')
 if(active.offsetLeft<container.scrollLeft+container.offsetLeft||active.getBoundingClientRect().right>container.getBoundingClientRect().right)active.scrollIntoView({block:'nearest',inline:'nearest'})
}
function redraw(){
 paint(canvas,doc,pageNow(),clamp(scale*devicePixelRatio,.2,2))
 drawFrame()
 const c=$('#pages .active canvas');if(c)thumb(c)
}
function refresh(){
 updateHeader();renderBar();sizeView();renderPages()
 if(tab==='Layers'||tab==='Projects'||tab==='Uploads')renderPanel()
}
function renderRail(){
 $('#rail').innerHTML=toolsList.map(([name,ic])=>btn('tool',ic,name,'',tab===name&&!panel.hidden?'on':'','data-tab="'+name+'"')).join('')
}
function setTab(next,force=false){
 if(tab===next&&!panel.hidden&&!force)panel.hidden=true
 else{panel.hidden=false;tab=next;renderPanel()}
 renderRail();sizeView()
}
function closeSmall(){if(isSmall()){panel.hidden=true;renderRail();sizeView()}}
function tabCount(name){
 if(name==='My Templates')return loadCustomTemplates().length
 if(name==='All')return templates.length
 return templates.filter(t=>t.category===name).length
}
function renderGallery(){
 const grid=$('#gallery')
 if(!grid)return
 if(filter==='My Templates'){
  const list=loadCustomTemplates()
  if(!list.length){
   grid.innerHTML='<div class="planned-panel"><h3>My Templates</h3><p>No saved custom templates yet. Use <strong>+ Create template from scratch</strong> above to build and save your own reusable template.</p></div>'
   return
  }
  grid.innerHTML=list.map(ct=>'<div class="ctb-card" style="grid-column:1/-1"><strong>'+esc(ct.name)+'</strong><span class="ctb-meta">'+esc(ct.category)+' · '+esc(ct.foodCategory||'All / General')+' · '+ct.sections.length+' section'+(ct.sections.length===1?'':'s')+'</span>'+(ct.description?'<span class="muted" style="font-size:11.5px">'+esc(ct.description)+'</span>':'')+'<div class="ctb-actions">'+btn('ctbopen',null,'Open','','primary','data-id="'+esc(ct.id)+'"')+btn('ctbedit',null,'Edit','','outline','data-id="'+esc(ct.id)+'"')+btn('ctbdup',null,'Duplicate','','outline','data-id="'+esc(ct.id)+'"')+btn('ctbdel',null,'Delete','','outline','data-id="'+esc(ct.id)+'"')+'</div></div>').join('')
  return
 }
 if(PLANNED_TABS[filter]&&!term.trim()){
  grid.innerHTML='<div class="planned-panel"><h3>'+esc(filter)+'</h3><p>'+esc(PLANNED_TABS[filter])+'</p><p class="muted" style="margin-top:8px">Food category selected: <strong>'+esc(foodCategory)+'</strong>. Choose another workflow tab above or create a custom template from scratch.</p></div>'
  return
 }
 const shown=templates.map((t,i)=>({...t,i})).filter(t=>(filter==='All'||t.category===filter)&&(t.title+' '+t.category+' '+gallery[t.i].name).toLowerCase().includes(term.toLowerCase().trim()))
 grid.innerHTML=shown.length?shown.map(t=>'<button class="tile" data-action="template" data-i="'+t.i+'"><canvas></canvas><span>'+esc(t.title)+'<em>'+t.category+(foodCategory!=='All / General'?' · '+esc(foodCategory):'')+'</em></span></button>').join(''):'<p class="muted">No matching templates.</p>'
 $$('#gallery canvas').forEach((c,i)=>{
  const d=gallery[shown[i].i]
  thumb(c,d.pages[0],d,390)
  if(['Proposals','Portfolios','Research & Planning','Recipes & Formulation','Testing & Specs','Launch & Pitch','Safety & Compliance'].includes(d.type))c.style.objectPosition='center top'
  else if(d.type==='Social')c.style.objectPosition='center bottom'
 })
}
const layerName=e=>e.type==='text'?e.text||'Text':e.type==='image'?(e.caption||photos[e.src]||'Photo'):e.type==='table'?'Price table':e.type==='datatable'?(e.title||'Data table'):(e.title||e.kind)
function renderPanel(){
 $('.panelhead h1').textContent=tab
 body.innerHTML=''
 const content=s=>{body.innerHTML='<div class="panelcontent">'+s+'</div>'}
 if(tab==='Templates'){
  body.innerHTML='<div class="search">'+icon('Search',18)+'<input id="search" type="search" placeholder="Search templates" aria-label="Search templates" value="'+esc(term)+'"></div><div class="ctb-launch ad-launch-stack">'+btn('autodraft','Sparkles','Paste Messy Notes → Auto-Draft','','ad-launch-btn')+btn('ctbnew','Plus','Create template from scratch','','primary')+'</div><div class="filters">'+WORKFLOW_TABS.map(n=>btn('filter',null,esc(n)+' <span class="tab-cnt">'+tabCount(n)+'</span>','',filter===n?'on':'','data-cat="'+n+'"')).join('')+'</div><div class="foodcat-row"><label for="foodcat">Food category</label><select id="foodcat" aria-label="Food category">'+FOOD_CATEGORIES.map(c=>'<option'+(c===foodCategory?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div><div class="gallery" id="gallery"></div>'
  renderGallery()
 }else if(tab==='Text'){
  content(btn('addtext','Plus','Add a text box','','primary')+['Add a heading','Add a subheading','Add body text'].map((s,i)=>btn('addtext',null,'<span style="font-size:'+[24,19,15][i]+'px;font-weight:'+[700,600,400][i]+'">'+s+'</span>','','sampletext','data-i="'+i+'"')).join('')+'<h3>Text styles</h3>'+['Editorial','Modern','Classic','Monospace'].map((s,i)=>btn('addtext',null,'<span style="font: 24px &quot;'+[fonts[2],fonts[0],fonts[4],fonts[5]][i]+'&quot;">'+s+'</span>','','sampletext','data-i="'+(i+3)+'"')).join(''))
 }else if(tab==='Elements'){
  const kinds=['Rectangle','Circle','Triangle','Star','Sun','Diamond','Arch','Line']
  content('<div class="shapebox">'+kinds.map(k=>btn('shape',null,'<canvas></canvas>'+k,'','','data-kind="'+k+'"')).join('')+'</div>'+btn('table','Table2','Add pricing table','','outline'))
  $$('.shapebox canvas').forEach((c,i)=>{const e=shape(kinds[i],4,4,92,i===7?6:92,i===4?orange:violet);if(i===7)e.y=47;paint(c,{w:100,h:100},page(white,e))})
 }else if(tab==='Photos'||tab==='Uploads'){
  const sources=tab==='Photos'?Object.keys(photos):[...new Set(doc.pages.flatMap(p=>p.items.filter(e=>e.type==='image'&&!photos[e.src]).map(e=>e.src)))]
  content((tab==='Uploads'?btn('upload','Upload','Upload images','','primary')+'<p class="muted">PNG, JPEG, WebP or GIF. Images are saved with this project.</p>':'')+'<div class="gallery">'+sources.map((s,i)=>'<button class="tile" data-action="photo" data-i="'+i+'"><img alt="'+(photos[s]||'Uploaded image')+'" src="'+getPhoto(s).src+'"><span>'+esc(photos[s]||'Upload '+(i+1))+'</span></button>').join('')+'</div>')
  body.sources=sources
 }else if(tab==='Charts'){
  content(btn('chart','ChartColumn','Bar chart','','outline','data-kind="Bars"')+btn('chart','TrendingUp','Line chart','','outline','data-kind="Line"')+btn('chart','ChartPie','Donut chart','','outline','data-kind="Donut"')+'<h3>Appendix tools</h3>'+btn('addappendix','Plus','Add appendix page','','primary')+btn('addnpdplan','Table2','Add 8-stage NPD Plan','','outline')+btn('addcattesting','FileText','Add Category Testing Plan','','outline')+btn('addprototable','Table2','Prototype comparison table','','outline')+btn('adddatatable','Table2','Blank data table','','outline')+btn('table','Table2','Pricing table','','outline')+'<p class="muted">Double-click any table or chart to edit data, paste from a spreadsheet, or link a chart to a table.</p>')
 }else if(tab==='Layers'){
  content([...pageNow().items].reverse().map(e=>'<div class="layer">'+btn('layer',e.type==='image'?'Image':e.type==='text'?'Type':e.type==='chart'?'ChartColumn':e.type==='table'?'Table2':'Shapes','<span>'+esc(layerName(e))+'</span>','',e.id===selection?'on':'','data-id="'+e.id+'"')+btn('locklayer',e.locked?'Lock':'Unlock','',e.locked?'Unlock layer':'Lock layer','','data-id="'+e.id+'"')+'</div>').join('')||'<p class="muted">No objects on this page.</p>')
 }else if(tab==='Projects')renderProjects()
}
const opts=(values,value)=>values.map(v=>'<option '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join('')
const colorInput=(field,value,name)=>'<label class="colorcontrol" title="'+name+'"><input type="color" aria-label="'+name+'" data-field="'+field+'" value="'+value+'">'+name+'</label>'

let uploadingCover=false
function getCoverPhoto(p=pageNow()){return p.items.find(it=>it.type==='image'&&it.coverPhoto)}
function setCoverPhotoWidth(hasPhoto){
 const clientEl=doc.pages[0]?.items.find(it=>it.type==='text'&&it.binding==='client')
 const prepLbl=doc.pages[0]?.items.find(it=>it.type==='text'&&it.text==='PREPARED FOR')
 if(clientEl){clientEl.w=hasPhoto?445:728;layout(clientEl)}
 if(prepLbl){prepLbl.w=hasPhoto?440:728;layout(prepLbl)}
}
function applyCoverPhoto(src){
 const p=doc.pages[0]
 if(!p)return
 mutate(()=>{
  const existing=getCoverPhoto(p)
  if(existing){existing.src=src;existing.focusX=existing.focusY=50;existing.zoom=1;syncPhotoCaption(p.items,existing)}
  else{p.items.push(pic(src,530,558,260,220,{radius:8,coverPhoto:true}))}
  setCoverPhotoWidth(true)
 })
 toast('Cover photo updated')
}
function removeCoverPhoto(){
 const p=doc.pages[0],existing=p&&getCoverPhoto(p)
 if(!existing)return
 mutate(()=>{p.items=removePhotoWithCaption(p.items,existing.id);setCoverPhotoWidth(false);selection=null})
 toast('Cover photo removed')
}
function updateEditorHint(){
 const el=$('#editorhint')
 if(!el)return
 const e=selected(),p=pageNow()
 let msg=''
 if(e){
  if(e.type==='datatable')msg='Double-click to edit cells, reorder columns, or paste TSV/CSV rows from a spreadsheet.'
  else if(e.type==='chart')msg='Double-click to configure chart style, title, or link/reconnect table columns.'
  else if(e.type==='table')msg='Double-click the pricing table to edit line items, quantities, rates, or currency.'
  else if(e.type==='image')msg='Drag, resize, replace, or delete — attached captions stay linked automatically.'
 }else if(p.isAppendix){
  msg='Use Add Table, Add Photo, or Add Chart above. Double-click any item to edit, paste spreadsheet rows, link charts, or add captions.'
 }else if(doc.npf&&idx===0){
  msg='Optional cover photo: use Cover photo in the toolbar to add or remove a product image. Leaving it blank exports a clean cover.'
 }else if(doc.npf&&p.items.some(it=>it.type==='table')){
  msg='Double-click the pricing table to edit line items, quantities, rates, or currency. Use Appendix page above to add supporting data.'
 }
 el.textContent=msg
 el.hidden=!msg
}

function renderBar(){
 const e=selected()
 let html=''
 if(!e){
  const isApp=!!pageNow().isAppendix
  const isNPFCover=!!(doc.npf&&idx===0)
  const hasCover=isNPFCover&&!!getCoverPhoto(pageNow())
  const coverBtns=isNPFCover?(sep+btn('coverphoto','ImagePlus',hasCover?'Replace cover photo':'Cover photo','Add or replace optional cover photo')+(hasCover?btn('rmcoverphoto','Trash2','Remove cover photo','Remove optional cover photo'):'')):''
  const appBtns=(['Research & Planning','Proposals','Recipes & Formulation','Testing & Specs','Launch & Pitch','Portfolios'].includes(doc.type))?(sep+(isApp?btn('addprototable','Table2','Add Table')+btn('upload','Image','Add Photo')+btn('addlinkedchart','ChartColumn','Add Chart'):btn('addappendix','Plus','Appendix page'))):''
  html='<span class="pagehead">'+pageTag()+'</span>'+sep+(doc.details?btn('details','FileText','Client details')+sep:'')+colorInput('bg',pageNow().bg,'Background')+coverBtns+appBtns+sep+btn('resize','Ratio',doc.w+' × '+doc.h,'Resize design')+'<span class="spacer"></span>'+btn('duppage','Copy','','Duplicate '+unit().toLowerCase())+btn('delpage','Trash2','','Delete '+unit().toLowerCase(),' ',doc.pages.length===1?'disabled':'')+btn('pagemenu','Ellipsis','','Page options')
 }else{
  if(e.locked)html=btn('lock','Lock','Unlock object')
  else{
   if(e.type==='text'){
    html=btn('edit','Pencil','','Edit text')+'<select aria-label="Font" data-field="font">'+opts(fonts,e.font)+'</select><input aria-label="Font size" type="number" data-field="size" min="6" max="600" value="'+round(e.size)+'">'+colorInput('color',e.color,'Text color')+sep+['bold','italic','underline'].map(k=>btn(k,k[0].toUpperCase()+k.slice(1),'',k[0].toUpperCase()+k.slice(1),e[k]?'on':'')).join('')+btn('align','Align'+e.align[0].toUpperCase()+e.align.slice(1),'','Align text')
   }else if(e.type==='image')html=btn('replace','ImagePlus','Replace')+btn('crop','Scan','Crop & fit')+btn('caption','Type','Caption')+btn('backdrop','Image','Set as background')
   else if(e.type==='chart'||e.type==='table'||e.type==='datatable')html=btn('data','Table2',e.type==='chart'?'Edit / Link chart':e.type==='datatable'?'Edit table':'Edit prices')+colorInput('color',e.color,'Color')
   else html='<span class="pagehead">'+e.kind+'</span>'+colorInput('color',e.color,'Fill')
   html+=sep+btn('position','Layers','Position')+btn('style','SlidersHorizontal','Adjust')+'<span class="spacer"></span>'+btn('dup','Copy','','Duplicate object')+btn('del','Trash2','','Delete object')+btn('lock','Unlock','','Lock object')
  }
  html+=btn('deselect','X','','Deselect')
 }
 bar.innerHTML=html
 updateEditorHint()
}
function drawFrame(){
 if(editing)return
 overlay.replaceChildren()
 const e=selected()||hover
 if(!e)return
 const f=document.createElement('div')
 f.className='frame '+(selection?e.locked?'locked':'':'hover')
 Object.assign(f.style,{left:e.x*scale+'px',top:e.y*scale+'px',width:e.w*scale+'px',height:e.h*scale+'px',transform:'rotate('+e.angle+'deg)'})
 if(selection&&!e.locked){
  for(const [d,x,y] of [['nw',0,0],['ne',100,0],['se',100,100],['sw',0,100],['w',0,50],['e',100,50],['s',50,100],['n',50,0]]){
   if(e.type==='text'&&['n','s'].includes(d))continue
   f.insertAdjacentHTML('beforeend','<span class="knob" data-dir="'+d+'" style="left:'+x+'%;top:'+y+'%;cursor:'+d+'-resize"></span>')
  }
  f.insertAdjacentHTML('beforeend','<span class="knob rot" data-dir="rotate" title="Rotate">'+icon('RotateCw',14)+'</span>')
 }
 overlay.append(f)
 if(drag?.guides)for(const [axis,pos] of Object.entries(drag.guides)){
  const g=document.createElement('div');g.className='guide'
  if(axis==='x')Object.assign(g.style,{width:'1px',height:'100%',left:pos*scale+'px'})
  else Object.assign(g.style,{height:'1px',width:'100%',top:pos*scale+'px'})
  overlay.append(g)
 }
}
const pointer=ev=>{const b=board.getBoundingClientRect();return {x:(ev.clientX-b.x)/scale,y:(ev.clientY-b.y)/scale}}
function hit(point){
 return [...pageNow().items].reverse().find(o=>{
  const x=point.x-o.x-o.w/2,y=point.y-o.y-o.h/2,a=rad(-o.angle)
  return Math.abs(x*Math.cos(a)-y*Math.sin(a))<=o.w/2+2/scale&&Math.abs(x*Math.sin(a)+y*Math.cos(a))<=o.h/2+2/scale
 })
}
function snap(n,dim,axis,off){
 const targets=[0,dim/2,dim]
 for(const o of pageNow().items)if(o.id!==selection)targets.push(o[axis],o[axis]+o[off]/2,o[axis]+o[off])
 let best=5/scale,result=n
 for(const target of targets)for(const p of [0,selected()[off]/2,selected()[off]]){
  const gap=Math.abs(n+p-target)
  if(gap<best){best=gap;result=target-p;drag.guides[axis]=target}
 }
 return result
}
board.addEventListener('pointerdown',ev=>{
 if(ev.button!==0||ev.target.matches('textarea'))return
 const p=pointer(ev),dir=ev.target.dataset.dir,e=dir?selected():hit(p)
 if(!e){choose(null);return}
 choose(e.id)
 if(e.locked)return
 board.setPointerCapture(ev.pointerId)
 drag={p,dir,o:structuredClone(e),id:ev.pointerId,started:false}
})
board.addEventListener('pointermove',ev=>{
 const p=pointer(ev),e=selected()
 if(!drag){
  const next=hit(p);board.style.cursor=next?(next.locked?'default':'move'):'default'
  if(!selection&&next!==hover&&!editing){hover=next;drawFrame()}
  return
 }
 if(!e||drag.id!==ev.pointerId)return
 const {dir,o}=drag,dx=p.x-drag.p.x,dy=p.y-drag.p.y
 if(!drag.started&&Math.hypot(dx,dy)*scale<3)return
 if(!drag.started){undoable();drag.started=true}
 drag.guides={}
 if(dir==='rotate'){
  const a=Math.atan2(p.y-o.y-o.h/2,p.x-o.x-o.w/2)*180/Math.PI-90
  e.angle=ev.shiftKey?Math.round(a/15)*15:round(a)
 }else if(dir){
  const a=rad(o.angle),cos=Math.cos(a),sin=Math.sin(a)
  const ux=dx*cos+dy*sin,uy=dy*cos-dx*sin
  const fx=dir.includes('e')?1:dir.includes('w')?-1:0,fy=dir.includes('s')?1:dir.includes('n')?-1:0
  let w=clamp(o.w+ux*fx,12,doc.w*3),h=clamp(o.h+uy*fy,4,doc.h*3)
  if(fx&&fy&&(e.type==='text'||(e.type==='image'&&!ev.shiftKey)||ev.shiftKey)){
   const factor=Math.max(12/o.w,Math.min(3,Math.max(w/o.w,h/o.h)))
   w=o.w*factor;h=o.h*factor
   if(e.type==='text'){e.size=clamp(round(o.size*factor),6,600);e.spacing=round(o.spacing*factor)}
  }
  e.w=w;e.h=h
  if(e.type==='text')layout(e)
  const x=(e.w-o.w)*fx/2,y=(e.h-o.h)*fy/2
  e.x=round(o.x+o.w/2+x*cos-y*sin-e.w/2);e.y=round(o.y+o.h/2+y*cos+x*sin-e.h/2)
 }else{
  e.x=round(clamp(ev.altKey?o.x+dx:snap(o.x+dx,doc.w,'x','w'),-e.w+15,doc.w-15))
  e.y=round(clamp(ev.altKey?o.y+dy:snap(o.y+dy,doc.h,'y','h'),-e.h+15,doc.h-15))
 }
 if(e.type==='image')syncPhotoCaption(pageNow().items,e)
 redraw()
})
function stopDrag(){
 if(!drag)return
 const moved=drag.started;drag=null
 if(moved){updateHeader();renderBar();scheduleSave()}
 drawFrame()
}
board.addEventListener('lostpointercapture',stopDrag)
board.addEventListener('pointerleave',()=>{if(!drag){hover=null;drawFrame()}})
board.addEventListener('dblclick',()=>editSelected())
view.addEventListener('pointerdown',e=>{if(!board.contains(e.target))choose(null)})
function editSelected(){
 const e=selected()
 if(!e||e.locked||editing)return
 if(e.type==='datatable'){dataTableDialog(e);return}
 if(e.type==='chart'){chartLinkDialog(e);return}
 if(e.type==='table'){dataDialog(e);return}
 if(e.type==='image'){properties(e,true);return}
 if(e.type!=='text'){properties(e);return}
 overlay.replaceChildren()
 const field=document.createElement('textarea')
 field.value=e.text;field.setAttribute('aria-label','Edit text');field.spellcheck=false
 editing={field,e,before:snapshot()}
 overlay.append(field);placeEditor();field.focus();field.select()
 field.addEventListener('input',()=>{e.text=field.value;layout(e);placeEditor();paint(canvas,doc,pageNow(),scale*devicePixelRatio)})
 field.addEventListener('blur',()=>endEdit())
 field.addEventListener('keydown',ev=>{
  ev.stopPropagation()
  if(ev.key==='Escape'||(ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey))){ev.preventDefault();endEdit(ev.key==='Escape')}
 })
}
function placeEditor(){
 const {field,e}=editing
 Object.assign(field.style,{width:e.w*scale+'px',height:Math.max(e.h*scale,25)+'px',left:e.x*scale+'px',top:e.y*scale+'px',font:fontSpec(e,Math.max(e.size*scale,12)),textAlign:e.align,lineHeight:e.line,letterSpacing:e.spacing*scale+'px',color:e.color,transform:'rotate('+e.angle+'deg)'})
 field.style.height=Math.max(field.scrollHeight,e.h*scale,25)+'px'
}
function endEdit(cancel=false){
 if(!editing)return
 const {field,e,before}=editing;editing=null
 field.remove()
 if(cancel)doc=before.doc
 else if(e.text!==before.doc.pages[idx].items.find(o=>o.id===e.id).text){
  undoStack.push(before);redoStack=[];scheduleSave()
 }
 refresh()
}
function popup(anchor,html){
 menu.innerHTML=html;menu.hidden=false
 const r=anchor.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight
 menu.style.left=clamp(r.left,10,innerWidth-w-10)+'px'
 menu.style.top=clamp(r.bottom+6,10,innerHeight-h-10)+'px'
}
function modal(title,html,wide=false){
 menu.hidden=true
 dialog.className=wide?'wide':''
 dialog.innerHTML='<div class="titlebar"><h2>'+esc(title)+'</h2>'+btn('close','X','','Close')+'</div>'+html
 if(!dialog.open)dialog.showModal()
}
const actions=(label,action)=>'<div class="actions">'+btn('close',null,'Cancel','','outline')+btn(action,null,label,'','primary')+'</div>'
const num=(name,field,v,min,max,step=1)=>'<label>'+name+'<input type="number" name="'+field+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+round(v,2)+'" required></label>'
function properties(e,crop=false){
 const range=(n,f,v,min,max,step=1)=>'<label>'+n+'<div class="row"><input style="flex:1" type="range" name="'+f+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><output>'+round(v,2)+'</output></div></label>'
 const textFields=e.type==='text'?range('Letter spacing','spacing',e.spacing,-10,25,.1)+range('Line height','line',e.line,.8,3,.05):''
 const imageFields=e.type==='image'?'<label>Image fit<select name="fit">'+opts(['cover','contain'],e.fit)+'</select></label>'+range('Horizontal focus','focusX',e.focusX,0,100)+range('Vertical focus','focusY',e.focusY,0,100)+range('Zoom','zoom',e.zoom||1,1,4,.05):''
 const corners=e.type==='image'||e.kind==='Rectangle'?range('Corner radius','radius',e.radius,0,Math.round(Math.min(e.w,e.h)/2)):''
 modal(crop?'Crop & fit':'Adjust object','<form class="stack">'+imageFields+textFields+corners+range('Opacity','opacity',e.opacity*100,0,100)+'<div class="row">'+num('X','x',e.x,-e.w,doc.w,.1)+num('Y','y',e.y,-e.h,doc.h,.1)+num('Angle','angle',e.angle,-360,360,.1)+'</div>'+actions('Apply','applyprops')+'</form>')
}
function dataDialog(e){
 const chart=e.type==='chart'
 const form='<form><div class="stack">'+(chart?'<label>Chart style<select name="kind">'+opts(['Bars','Line','Donut'],e.kind)+'</select></label>':'<label>Currency<select name="currency">'+opts(['$','€','£','₹','¥','CA$','AU$'],e.currency)+'</select></label>')+'<div class="dataRow '+(chart?'chartRow':'')+'"><span>'+(chart?'Color':'Description')+'</span><span>'+(chart?'Label':'Qty')+'</span><span>'+(chart?'Value':'Rate')+'</span></div><div id="rows" class="stack"></div><div class="row space">'+btn('addrow','Plus','Add row','','outline')+'<strong id="total"></strong></div></div>'+actions('Apply','applydata')+'</form>'
 modal(chart?'Edit chart data':'Edit pricing table',form,true)
 const data=chart?e.data:e.rows
 data.forEach((r,i)=>addRow(r,e.palette?.[i%e.palette.length]))
 recalc()
}
function addRow(row,fill){
 const chart=selected().type==='chart',id=$$('#rows .dataRow').length
 if(id>=12){toast('A table or chart can contain up to 12 rows.');return}
 const data=row||[chart?'Category':'Service',1,0]
 const field=(label,value)=>'<input type="number" required step="0.01" min="0" max="99999999" aria-label="'+label+'" value="'+value+'">'
 $('#rows').insertAdjacentHTML('beforeend','<div class="dataRow '+(chart?'chartRow':'')+'">'+(chart?'<input type="color" value="'+(fill||['#5848de','#e27664','#329281','#efb038'][id%4])+'" aria-label="Series color">':'')+'<input aria-label="'+(chart?'Label':'Description')+'" maxlength="90" required value="'+esc(data[0])+'">'+field(chart?'Value':'Quantity',data[1])+(chart?'':field('Rate',data[2]))+btn('rmrow','Trash2','','Remove row','danger')+'</div>')
 recalc()
}
function getRows(){
 return $$('#rows .dataRow').map(line=>Array.from(line.querySelectorAll('input:not([type=color])'),input=>input.type==='number'?+input.value:input.value))
}
function recalc(){
 if(!$('#rows'))return
 const rows=getRows(),currency=$('[name=currency]')?.value
 $('#total').textContent=currency?'Total: '+money(getTotal({rows}),currency):'Total: '+round(rows.reduce((n,r)=>n+r[1],0),2)
}
function applyData(){
 const e=selected(),rows=getRows()
 if(!rows.length)return
 mutate(()=>{
  if(e.type==='chart'){
   e.data=rows;e.palette=$$('#rows input[type=color]').map(i=>i.value);e.kind=$('[name=kind]').value
  }else{
   const rh=e.h/(e.rows.length+2)
   e.h=clamp((rows.length+2)*rh,120,Math.max(120,doc.h-e.y-20))
   e.rows=rows;e.currency=$('[name=currency]').value
  }
 })
 dialog.close()
}
function detailsDialog(){
 const {studio,client,contact}=doc.details
 const field=(label,name,v,max=80)=>'<label>'+label+'<input name="'+name+'" value="'+esc(v)+'" required maxlength="'+max+'"></label>'
 modal('Client details','<form class="stack">'+field('Your business name','studio',studio,45)+field('Client or company','client',client,60)+field('Contact email','contact',contact,70)+'<p class="muted">Updates matching fields on all proposal pages.</p>'+actions('Update proposal','applydetails')+'</form>')
}
function applyDetails(){
 const form=new FormData(dialog.querySelector('form'))
 const studio=form.get('studio').trim(),client=form.get('client').trim(),contact=form.get('contact').trim()
 if(!studio||!client||!contact){toast('Please fill in each field.');return}
 const text={studio:studio.toUpperCase(),client,prepared:'Prepared by '+studio,contact:'Contact: '+contact,confirm:'Review the deliverables and fees. Send any changes to '+contact+'.',thanks:'Thank you for considering '+studio+'.'}
 mutate(()=>{
  doc.details={studio,client,contact}
  for(const p of doc.pages)for(const e of p.items)if(e.type==='text'&&Object.hasOwn(text,e.binding)){
   e.text=text[e.binding]
   if(!e.baseSize)e.baseSize=e.size
   e.size=e.baseSize
   const maxHeight=e.binding==='client'?130:e.binding==='confirm'?103:e.binding==='studio'?60:48
   layout(e)
   while(e.h>maxHeight&&e.size>10){e.size-=1;layout(e)}
  }
 })
 dialog.close()
}
function templateDialog(i){
 const t=gallery[i],title=templates[i].title
 const map={
  'Vegan Product Development Proposal':{action:'veganprop',desc:'11-section Vegan Food Product Development proposal across 7 editable pages with live fee table, status badges, and optional Technical Appendix.'},
  'Company Vegan Product Portfolio':{action:'companyport',desc:'Plant-based company portfolio with categories, variants, Product Details table, Performance table + linked chart, and innovation pipeline.'},
  'Vegan Product Development Portfolio':{action:'studentport',desc:'Structured student dossier covering brief, market research, ideation, recipe trials, sensory data + chart, nutrition/costing/HACCP, and evaluation.'}
 }
 const info=map[title]
 modal(title,'<div class="row" style="align-items:start;gap:20px"><canvas id="templateprev" style="width:47%;border-radius:5px;box-shadow:0 1px 7px #12153e21"></canvas><div class="stack"><h3>'+t.type+' · '+t.pages.length+' pages</h3><p>'+(info?info.desc:'Start with this layout and edit all its elements.')+'</p></div></div><div class="actions">'+(info?btn('usetemplate',null,'Open example','','outline','data-i="'+i+'"')+btn(info.action,null,'Start from brief','','primary'):btn('usetemplate',null,'Use template','','primary','data-i="'+i+'"'))+'</div>')
 thumb($('#templateprev'),t.pages[0],t,520)
}
function newDialog(){
 modal('New Vegan R&D Project','<div class="stack">'
  +btn('veganprop','FileText','<strong>Vegan Product Proposal</strong><span class="muted" style="margin-left:auto">11 sections · 7 pages</span>','','primary')
  +btn('companyport','Table2','<strong>Company Vegan Portfolio</strong><span class="muted" style="margin-left:auto">Catalog · KPIs · Pipeline</span>','','outline')
  +btn('studentport','Layers','<strong>Student Development Portfolio</strong><span class="muted" style="margin-left:auto">Trials · Sensory · HACCP</span>','','outline')+btn('ctbnew','Plus','<strong>Create template from scratch</strong><span class="muted" style="margin-left:auto">Custom sections · My Templates</span>','','outline')
  +'<p class="muted" style="margin-top:4px">All workflows stay 100% browser-local with optional Technical Appendix pages. Older .folio files remain supported via File → Open project file.</p>'
  +'</div>')
}
function resizeDialog(){
 modal('Resize design','<form class="stack"><label>Format<select name="preset">'+opts([...Object.keys(sizes),'Custom'],doc.type)+'</select></label><div class="row">'+num('Width (px)','width',doc.w,240,4000)+num('Height (px)','height',doc.h,240,4000)+'</div><p>All pages will be resized. Content will scale proportionally and stay centered.</p>'+actions('Resize','applysize')+'</form>')
}
function applySize(){
 const w=+$('[name=width]').value,h=+$('[name=height]').value
 const factor=Math.min(w/doc.w,h/doc.h),ox=(w-doc.w*factor)/2,oy=(h-doc.h*factor)/2
 mutate(()=>{
  for(const p of doc.pages)for(const e of p.items){
   e.x=e.x*factor+ox;e.y=e.y*factor+oy
   for(const k of ['w','h','size','spacing','radius'])if(k in e)e[k]*=factor
  }
  for(const p of doc.pages)for(const e of p.items)if(e.type==='image')syncPhotoCaption(p.items,e)
  doc.w=w;doc.h=h;doc.type=$('[name=preset]').value;zoom=null
 })
 dialog.close()
}
function overview(){
 modal('All pages','<div class="pagegrid">'+doc.pages.map((p,i)=>btn('page',null,'<canvas></canvas>'+unit()+' '+(i+1),'','tile','data-i="'+i+'"')).join('')+'</div>',true)
 $$('.pagegrid canvas').forEach((c,i)=>thumb(c,doc.pages[i]))
}
async function renderProjects(){
 const intro=btn('new','Plus','New design','','primary')+btn('open','FolderOpen','Open project file','','outline')+'<p class="muted">Projects are stored in this browser. Save a project file for a backup.</p>'
 body.innerHTML='<div class="panelcontent">'+intro+'</div>'
 if(!storage)return
 const projects=(await readStore()).sort((a,b)=>b.lastEdited-a.lastEdited)
 if(tab!=='Projects')return
 body.innerHTML='<div class="panelcontent">'+intro+'<div>'+projects.map(d=>'<div class="projectline">'+btn('project',null,'<canvas></canvas><div><strong>'+esc(d.name)+'</strong><small>'+d.type+' · '+d.pages.length+' pages</small></div>','',doc.id===d.id?'on':'','data-id="'+d.id+'"')+btn('deleteproject','Trash2','','Delete project','danger','data-id="'+d.id+'" '+(doc.id===d.id?'disabled':'') )+'</div>').join('')+'</div></div>'
 $$('.projectline canvas').forEach((c,i)=>thumb(c,projects[i].pages[0],projects[i],144))
}
async function loadProject(id){
 if(id===doc.id){closeSmall();return}
 const proj=await readStore(id)
 if(proj){changeProject(proj,proj.idx||0);closeSmall()}
}
function preview(){
 show.showModal();renderLive()
}
function renderLive(){
 if(!show.open)return
 const s=Math.min(innerWidth/doc.w,innerHeight/doc.h)
 $('#liveart').style.width=doc.w*s+'px';$('#liveart').style.height=doc.h*s+'px'
 paint($('#liveart'),doc,pageNow(),Math.min(3,s*devicePixelRatio))
 $('#livecount').textContent=idx+1+' / '+doc.pages.length
 $('[data-action=prev]').disabled=idx===0
 $('[data-action=next]').disabled=idx===doc.pages.length-1
}
function gotoLive(delta){
 if(idx+delta>=0&&idx+delta<doc.pages.length){idx+=delta;selection=null;renderLive()}
}
$('#liveart').onclick=()=>gotoLive(1)
show.onclose=()=>{refresh();scheduleSave()}
function addImage(src,replace=false){
 const e=selected(),img=getPhoto(src)
 if(replace&&e?.type==='image'&&!e.locked){
  mutate(()=>{e.src=src;e.focusX=e.focusY=50;e.zoom=1;syncPhotoCaption(pageNow().items,e)})
  closeSmall();return
 }
 const s=Math.min(doc.w*.58/img.naturalWidth,doc.h*.65/img.naturalHeight)
 insert(centerItem(pic(src,0,0,img.naturalWidth*s,img.naturalHeight*s)))
}
let replacing=false
$('#upload').onchange=async ev=>{
 const files=[...ev.target.files];ev.target.value=''
 const replace=replacing,isCover=uploadingCover;replacing=false;uploadingCover=false
 for(const f of files){
  try{
   if(!/^image\/(webp|png|jpeg|gif)$/.test(f.type)||f.size>16*1024*1024)throw Error('Use an image under 16 MB.')
   const image=new Image()
   const url=URL.createObjectURL(f)
   try{image.src=url;await image.decode()}finally{URL.revokeObjectURL(url)}
   const s=Math.min(1,2600/Math.max(image.width,image.height))
   const dest=document.createElement('canvas')
   dest.width=Math.ceil(image.width*s);dest.height=Math.ceil(image.height*s)
   dest.getContext('2d').drawImage(image,0,0,dest.width,dest.height)
   const src=dest.toDataURL('image/webp',.94)
   await getPhoto(src).decode();if(isCover)applyCoverPhoto(src);else addImage(src,replace)
  }catch{toast('Could not open '+f.name+'. Use a PNG, JPEG, WebP or GIF under 16 MB.')}
 }
 if(tab==='Uploads')renderPanel()
}
const filesMenu=anchor=>popup(anchor,btn('new','Plus','New design')+btn('projects','FolderOpen','My projects')+btn('makecopy','Copy','Make a copy')+hr+btn('open','FolderOpen','Open project file')+btn('savefile','Save','Save project file')+hr+btn('resize','Ratio','Resize design')+btn('help','Keyboard','Keyboard shortcuts'))
const posMenu=anchor=>popup(anchor,btn('up','ArrowUp','Bring forward')+btn('down','ArrowDown','Send backward')+btn('front','BringToFront','Bring to front')+btn('back','SendToBack','Send to back')+hr+btn('centerX','AlignCenterVertical','Center horizontally')+btn('centerY','AlignCenterHorizontal','Center vertically')+btn('left','AlignStartVertical','Align left')+btn('right','AlignEndVertical','Align right')+btn('top','AlignStartHorizontal','Align top')+btn('bottom','AlignEndHorizontal','Align bottom'))
const shortcuts=[['Edit text or data','Double-click / Enter'],['Undo or redo','Ctrl or ⌘ Z / Shift Z'],['Copy or paste','Ctrl or ⌘ C / V'],['Duplicate','Ctrl or ⌘ D'],['Move an object','Arrow keys'],['Move by 10 pixels','Shift + arrow keys'],['Delete an object','Delete or Backspace'],['Next or previous page','Page Down / Page Up'],['Save project file','Ctrl or ⌘ S'],['Present or preview','P'],['Deselect or exit','Esc']]

// === New Product Formulation Brief Intake & Appendix Editors ===
function npfStatusSelect(name, def='Confirmed'){
 return '<select class="npf-status" name="status_'+name+'" aria-label="Status for '+name+'">'+['Confirmed','Assumed','Open'].map(s=>'<option value="'+s+'"'+(s===def?' selected':'')+'>'+s+'</option>').join('')+'</select>'
}
function npfBriefDialog(){
 const f=(label,name,ph,opts={})=>'<div class="npf-field'+(opts.full?' npf-full':'')+'"><div class="npf-field-head"><label for="npf-'+name+'">'+label+(opts.req?' *':'')+'</label>'+(opts.status?npfStatusSelect(name,opts.status):'')+'</div>'+(opts.area?'<textarea id="npf-'+name+'" name="'+name+'" rows="2" placeholder="'+esc(ph)+'"'+(opts.req?' required':'')+'></textarea>':'<input id="npf-'+name+'" name="'+name+'" type="'+(opts.type||'text')+'" placeholder="'+esc(ph)+'"'+(opts.min!==undefined?' min="'+opts.min+'"':'')+(opts.step?' step="'+opts.step+'"':'')+(opts.val!==undefined?' value="'+esc(opts.val)+'"':'')+(opts.req?' required':'')+'>')+'</div>'
 const html='<form id="npf-brief-form"><div class="npf-grid">'
  +'<div class="npf-section-title">Core Details (Required)</div>'
  +f('Consulting business','studio','e.g., Verdant R&D Consulting',{req:true})
  +f('Client company','client','e.g., Harbor Foods Co.',{req:true})
  +f('Contact email','contact','e.g., hello@studio.com',{req:true,type:'email'})
  +f('Product name','productName','e.g., Oat Protein Bar',{req:true})
  +f('Product category','category','e.g., Bar, Beverage, Sauce',{req:true})
  +f('Development stage','stage','e.g., Concept, Benchtop, Reformulation',{req:true})
  +'<div class="npf-section-title">Brief &amp; Targets (Leave blank if not provided)</div>'
  +f('Target customer / market','market','e.g., US natural retail',{full:true,status:'Confirmed'})
  +f('Product goals / objective','goals','e.g., 10g protein, clean-label snack',{full:true,area:true,status:'Confirmed'})
  +f('Sensory targets','sensory','e.g., Chewy, lightly sweet, cocoa aroma',{full:true,area:true,status:'Assumed'})
  +f('Reference product (optional)','referenceProduct','e.g., Current brand SKU or benchmark',{full:true,status:'Open'})
  +f('Ingredient &amp; allergen constraints','constraints','e.g., Nut-free, no sugar alcohols',{full:true,area:true,status:'Confirmed'})
  +f('Target unit cost','targetCost','e.g., $0.95 / unit at 50k MOQ',{status:'Open'})
  +f('Packaging','packaging','e.g., Flow-wrap film, 12oz can',{status:'Assumed'})
  +f('Storage assumptions','storage','e.g., Ambient or refrigerated',{full:true,status:'Assumed'})
  +f('Target timing','timing','e.g., 8 weeks to bench handoff',{full:true,status:'Open'})
  +f('Client-supplied inputs','clientInputs','e.g., Reference samples, spec sheets',{full:true,area:true,status:'Confirmed'})
  +f('Known dependencies','dependencies','e.g., Co-packer line specs pending',{full:true,area:true,status:'Open'})
  +'<div class="npf-section-title">Scope &amp; Fixed Phase Fees (Required)</div>'
  +f('Prototype concepts','concepts','2',{type:'number',min:1,val:2,req:true})
  +f('Included refinement rounds','rounds','2',{type:'number',min:0,val:2,req:true})
  +'<div class="npf-field"><label for="npf-currency">Currency</label><select id="npf-currency" name="currency">'+opts(NPF_CURRENCIES,'$')+'</select></div>'
  +f('Discovery &amp; feasibility fee','feeDiscovery','e.g., 1500',{type:'number',min:0,step:'0.01',req:true})
  +f('Bench formulation fee','feeBench','e.g., 4500',{type:'number',min:0,step:'0.01',req:true})
  +f('Formula handoff fee','feeHandoff','e.g., 1500',{type:'number',min:0,step:'0.01',req:true})
  +'</div><p class="muted" style="margin-top:10px">100% browser-local: generates a clean 5-page editable proposal (0 appendix pages by default). Blank fields never show Confirmed; “To be confirmed at kickoff” appears only for items marked Open. Add an optional cover photo anytime from the Page 1 toolbar.</p>'
  +actions('Generate 5-page proposal','applynpfbrief')+'</form>'
 modal('New Product Formulation Brief',html,true)
}
function applyNPFBrief(){
 const form=$('#npf-brief-form')
 if(!form||!form.reportValidity())return
 const fd=new FormData(form)
 const statuses={}
 for(const [k,v] of fd.entries()){if(k.startsWith('status_'))statuses[k.slice(7)]=v}
 const brief={
  studio:fd.get('studio'),client:fd.get('client'),contact:fd.get('contact'),
  productName:fd.get('productName'),category:fd.get('category'),stage:fd.get('stage'),
  market:fd.get('market'),goals:fd.get('goals'),sensory:fd.get('sensory'),
  referenceProduct:fd.get('referenceProduct'),constraints:fd.get('constraints'),
  targetCost:fd.get('targetCost'),packaging:fd.get('packaging'),storage:fd.get('storage'),
  timing:fd.get('timing'),clientInputs:fd.get('clientInputs'),dependencies:fd.get('dependencies'),
  concepts:fd.get('concepts'),rounds:fd.get('rounds'),currency:fd.get('currency'),
  feeDiscovery:fd.get('feeDiscovery'),feeBench:fd.get('feeBench'),feeHandoff:fd.get('feeHandoff'),
  statuses
 }
 dialog.close()
 changeProject(buildNPFProposal(brief),0)
 closeSmall()
 toast('Generated 5-page New Product Formulation proposal')
}

let activeDT=null
function dataTableDialog(e){
 activeDT=ensureColumnIds(structuredClone(e))
 renderDTDialog()
}
function renderDTDialog(){
 const e=activeDT,m=e.meta||{}
 const colHeads=e.columns.map((c,ci)=>'<th><input data-dt-col="'+ci+'" data-dt-k="label" value="'+esc(c.label)+'" placeholder="Heading" aria-label="Column '+(ci+1)+' heading"><input data-dt-col="'+ci+'" data-dt-k="unit" value="'+esc(c.unit||'')+'" placeholder="Unit (opt)" style="font-size:11px;color:#5d665e" aria-label="Column '+(ci+1)+' unit"><div class="dt-col-controls">'+(ci>0?'<button type="button" data-dt-mvcol="'+ci+'" data-dir="-1" title="Move column left" aria-label="Move column left">←</button>':'')+(ci<e.columns.length-1?'<button type="button" data-dt-mvcol="'+ci+'" data-dir="1" title="Move column right" aria-label="Move column right">→</button>':'')+(e.columns.length>1?'<button type="button" data-dt-rmcol="'+ci+'" class="danger" title="Remove column" aria-label="Remove column">×</button>':'')+'</div></th>').join('')
 const bodyRows=e.rows.map((r,ri)=>'<tr>'+e.columns.map((_,ci)=>'<td><input data-dt-r="'+ri+'" data-dt-c="'+ci+'" value="'+esc(r[ci]??'')+'" placeholder="—"></td>').join('')+'<td style="min-width:34px;text-align:center">'+(e.rows.length>1?'<button type="button" data-dt-rmrow="'+ri+'" class="danger" style="padding:2px 6px;font-size:12px" title="Remove row">×</button>':'')+'</td></tr>').join('')
 const html='<form id="dt-form" class="stack">'
  +'<div class="npf-grid">'
  +'<label>Table title<input id="dt-title" value="'+esc(e.title)+'" required maxlength="140"></label>'
  +'<label>Data status<select id="dt-status">'+opts(DATA_STATUSES,m.status||'Measured')+'</select></label>'
  +'<label>Source (optional)<input id="dt-source" value="'+esc(m.source||'')+'" placeholder="e.g., Bench notebook #4"></label>'
  +'<label>Date (optional)<input id="dt-date" value="'+esc(m.date||'')+'" placeholder="e.g., 2026-12-26"></label>'
  +'<label>Sample ID (optional)<input id="dt-sampleId" value="'+esc(m.sampleId||'')+'" placeholder="e.g., P-01, P-02"></label>'
  +'<label>Test conditions (optional)<input id="dt-conditions" value="'+esc(m.conditions||'')+'" placeholder="e.g., 22°C ambient, T0"></label>'
  +'</div>'
  +'<div class="dt-scroll"><table class="dt-table"><thead><tr>'+colHeads+'<th style="min-width:34px"></th></tr></thead><tbody>'+bodyRows+'</tbody></table></div>'
  +'<div class="row space" style="flex-wrap:wrap;gap:6px">'
  +'<div class="row" style="gap:6px">'+btn('dtaddrow','Plus','Row','','outline')+btn('dtaddcol','Plus','Column','','outline')+btn('dtproto','Table2','Prototype Comparison preset','','outline')+'</div>'
  +'</div>'
  +'<div class="npf-field"><label for="dt-paste-box">Paste from spreadsheet (TSV or CSV)</label><textarea id="dt-paste-box" class="dt-paste" placeholder="Paste rows copied from Excel/Sheets here (first row = headers). Blank cells stay blank; 0 stays 0."></textarea><div>'+btn('dtapplypaste','ClipboardPaste','Replace table from paste','','outline')+'</div></div>'
  +actions('Save table','applydt')+'</form>'
 modal('Edit technical data table',html,true)
 // Wire live bindings for this editor
 $('#dt-title').oninput=ev=>{activeDT.title=ev.target.value}
 $('#dt-status').onchange=ev=>{activeDT.meta.status=ev.target.value}
 $('#dt-source').oninput=ev=>{activeDT.meta.source=ev.target.value}
 $('#dt-date').oninput=ev=>{activeDT.meta.date=ev.target.value}
 $('#dt-sampleId').oninput=ev=>{activeDT.meta.sampleId=ev.target.value}
 $('#dt-conditions').oninput=ev=>{activeDT.meta.conditions=ev.target.value}
 $$('[data-dt-col]').forEach(inp=>inp.oninput=()=>{activeDT.columns[+inp.dataset.dtCol][inp.dataset.dtK]=inp.value})
 $$('[data-dt-r]').forEach(inp=>inp.oninput=()=>{activeDT.rows[+inp.dataset.dtR][+inp.dataset.dtC]=inp.value})
 $$('[data-dt-mvcol]').forEach(b=>b.onclick=()=>{const ci=+b.dataset.dtMvcol,dir=+b.dataset.dir,ni=ci+dir;if(ni<0||ni>=activeDT.columns.length)return;[activeDT.columns[ci],activeDT.columns[ni]]=[activeDT.columns[ni],activeDT.columns[ci]];activeDT.rows.forEach(r=>{[r[ci],r[ni]]=[r[ni],r[ci]]});renderDTDialog()})
 $$('[data-dt-rmcol]').forEach(b=>b.onclick=()=>{const ci=+b.dataset.dtRmcol;activeDT.columns.splice(ci,1);activeDT.rows.forEach(r=>r.splice(ci,1));renderDTDialog()})
 $$('[data-dt-rmrow]').forEach(b=>b.onclick=()=>{activeDT.rows.splice(+b.dataset.dtRmrow,1);renderDTDialog()})
}
function applyDataTablePaste(){
 const raw=$('#dt-paste-box').value
 const parsed=parseSpreadsheet(raw)
 if(!parsed.length){toast('Paste at least one row from a spreadsheet.');return}
 const headers=parsed[0]
 const body=parsed.length>1?parsed.slice(1):[headers.map(()=>'')]
 const prevByLabel=new Map((activeDT.columns||[]).map(c=>[String(c.label||'').trim().toLowerCase(),c.id]))
 activeDT.columns=headers.slice(0,12).map((h,i)=>{const lbl=h||('Col '+(i+1));return {id:prevByLabel.get(lbl.trim().toLowerCase())||uid(),label:lbl,unit:''}})
 activeDT.rows=body.slice(0,30).map(r=>activeDT.columns.map((_,ci)=>r[ci]??''))
 renderDTDialog()
 toast('Imported '+activeDT.rows.length+' row(s) from paste.')
}
function applyDataTable(){
 const target=selected()
 if(!target||target.type!=='datatable'||!activeDT)return
 mutate(()=>{
  Object.assign(target,{
   title:activeDT.title.trim()||'Technical Data Table',
   columns:activeDT.columns,
   rows:activeDT.rows,
   meta:activeDT.meta
  })
 })
 activeDT=null
 dialog.close()
}

function chartLinkDialog(e){
 const tables=getAllDataTables(doc)
 const hasLink=!!(e.link&&e.link.tableId)
 const selectedTblId=hasLink?e.link.tableId:''
 const currentTblObj=tables.find(t=>t.table.id===selectedTblId)?.table||null
 const normLink=(currentTblObj&&hasLink)?migrateChartLink(currentTblObj,e.link):e.link
 const broken=hasLink&&!currentTblObj
 const res=hasLink?resolveChartSeries(doc,e):null
 const warnHtml=broken?'<div class="npf-warning">Source table was removed. Select another table below to reconnect this chart, or switch to static data.</div>':(res&&!res.ok?'<div class="npf-warning">'+esc(res.reason)+'</div>':'')
 const tblOpts='<option value="">— Static manual data (not linked) —</option>'+tables.map(t=>'<option value="'+esc(t.table.id)+'"'+(t.table.id===selectedTblId?' selected':'')+'>'+esc(t.table.title)+' ('+t.pageLabel+')</option>').join('')
 const labelColOpts=currentTblObj?currentTblObj.columns.map((c,i)=>'<option value="'+esc(c.id)+'"'+(normLink?.labelColId===c.id?' selected':'')+'>'+esc(c.label||('Col '+(i+1)))+'</option>').join(''):''
 const valChecks=currentTblObj?currentTblObj.columns.map((c,i)=>{const u=dedupeUnit(c.label,c.unit);return '<label><input type="checkbox" data-cl-val="'+esc(c.id)+'"'+(Array.isArray(normLink?.valueColIds)&&normLink.valueColIds.includes(c.id)?' checked':'')+'> '+esc(c.label||('Col '+(i+1)))+(u?' ('+esc(u)+')':'')+'</label>'}).join(''):''
 const html='<form id="cl-form" class="stack">'+warnHtml
  +'<div class="npf-grid">'
  +'<label>Chart style<select id="cl-kind">'+opts(['Bars','Line','Donut'],e.kind)+'</select></label>'
  +'<label>Chart title (optional)<input id="cl-title" value="'+esc(e.title||'')+'" placeholder="e.g., Prototype Viscosity / pH over time"></label>'
  +'</div>'
  +'<label>Link to technical data table<select id="cl-table">'+tblOpts+'</select></label>'
  +'<div id="cl-cols-wrap" class="stack" '+(currentTblObj?'':'hidden')+'>'
  +'<label>Label / time column (X-axis)<select id="cl-labelcol">'+labelColOpts+'</select></label>'
  +'<div class="npf-field"><label>Numeric value column(s) to plot</label><div id="cl-valchecks" class="npf-col-checks">'+valChecks+'</div><span class="muted">Blank cells stay unplotted. Actual zero (0) values are plotted accurately.</span></div>'
  +'</div>'
  +'<div id="cl-static-note" '+(currentTblObj?'hidden':'')+'><p class="muted">Not linked to a table. Click Edit static values below to edit manual rows.</p>'+btn('clstatic','Table2','Edit static values','','outline')+'</div>'
  +actions('Apply chart','applychartlink')+'</form>'
 modal('Configure chart',html,true)
 $('#cl-table').onchange=()=>{
  const tid=$('#cl-table').value
  const tbl=tables.find(t=>t.table.id===tid)?.table||null
  $('#cl-cols-wrap').hidden=!tbl
  $('#cl-static-note').hidden=!!tbl
  if(tbl){
   $('#cl-labelcol').innerHTML=tbl.columns.map((c,i)=>'<option value="'+esc(c.id)+'">'+esc(c.label||('Col '+(i+1)))+'</option>').join('')
   $('#cl-valchecks').innerHTML=tbl.columns.map((c,i)=>{const u=dedupeUnit(c.label,c.unit);return '<label><input type="checkbox" data-cl-val="'+esc(c.id)+'"'+(i===1?' checked':'')+'> '+esc(c.label||('Col '+(i+1)))+(u?' ('+esc(u)+')':'')+'</label>'}).join('')
  }
 }
}
function applyChartLink(){
 const e=selected()
 if(!e||e.type!=='chart')return
 const kind=$('#cl-kind').value
 const title=$('#cl-title').value.trim()
 const tid=$('#cl-table').value
 if(!tid){
  mutate(()=>{e.kind=kind;e.title=title;delete e.link})
  dialog.close();return
 }
 const labelColId=$('#cl-labelcol').value
 const valueColIds=$$('[data-cl-val]:checked').map(c=>c.dataset.clVal)
 if(!labelColId||!valueColIds.length){toast('Select a label column and at least one numeric column to plot.');return}
 mutate(()=>{
  e.kind=kind;e.title=title
  if(!Array.isArray(e.palette)||!e.palette.length)e.palette=NPF_SERIES_COLORS.slice(0,4)
  e.link={tableId:tid,labelColId,valueColIds}
 })
 dialog.close()
 toast('Chart linked — edits to the source table will update it live.')
}

function captionDialog(e){
 modal('Photo caption','<form class="stack"><label>Caption (sample name, version, date, notes)<input id="cap-input" maxlength="250" value="'+esc(e.caption||'')+'" placeholder="e.g., Prototype B — v2, Dec 26, ambient T0"></label><p class="muted">Adds or updates a clean caption label below the photo.</p>'+actions('Save caption','applycaption')+'</form>')
}
function applyCaption(){
 const e=selected()
 if(!e||e.type!=='image')return
 const cap=$('#cap-input').value.trim()
 mutate(()=>{
  e.caption=cap
  const existing=pageNow().items.find(it=>it.type==='text'&&it.captionFor===e.id)
  if(!cap){if(existing)pageNow().items=pageNow().items.filter(it=>it.id!==existing.id);return}
  if(existing){existing.text=cap;existing.x=e.x;existing.y=e.y+e.h+8;existing.w=Math.max(120,e.w);layout(existing)}
  else{const t=txt(cap,e.x,e.y+e.h+8,Math.max(120,e.w),13,'#454d47','DM Sans',{italic:true,align:'center',captionFor:e.id});layout(t);pageNow().items.push(t)}
 })
 dialog.close()
}

function addAppendix(){
 const nextNum=doc.pages.filter(p=>p.isAppendix).length+1
 const studio=doc.details?.studio||'FORMULATION STUDIO'
 const p=buildAppendixPage(nextNum,studio,pine)
 mutate(()=>{doc.pages.push(p);idx=doc.pages.length-1;selection=null;hover=null})
 toast('Added Technical Appendix page '+nextNum)
}


// === Vegan Food Product Development Intake Dialogs ===
function vfField(prefix, label, name, ph, opts={}){
 return '<div class="npf-field'+(opts.full?' npf-full':'')+'"><div class="npf-field-head"><label for="'+prefix+'-'+name+'">'+label+(opts.req?' *':'')+'</label>'+(opts.status?npfStatusSelect(name,opts.status):'')+'</div>'+(opts.area?'<textarea id="'+prefix+'-'+name+'" name="'+name+'" rows="2" placeholder="'+esc(ph)+'"'+(opts.req?' required':'')+'></textarea>':'<input id="'+prefix+'-'+name+'" name="'+name+'" type="'+(opts.type||'text')+'" placeholder="'+esc(ph)+'"'+(opts.min!==undefined?' min="'+opts.min+'"':'')+(opts.step?' step="'+opts.step+'"':'')+(opts.val!==undefined?' value="'+esc(opts.val)+'"':'')+(opts.req?' required':'')+'>')+'</div>'
}
function fillFormFromObj(form, obj){
 if(!form||!obj)return
 for(const [k,v] of Object.entries(obj)){
  if(k==='statuses'&&v&&typeof v==='object'){
   for(const [sk,sv] of Object.entries(v)){const sel=form.querySelector('[name="status_'+sk+'"]');if(sel)sel.value=sv}
   continue
  }
  const el=form.querySelector('[name="'+k+'"]')
  if(el&&typeof v!=='object')el.value=String(v)
 }
}
function vfCategoryChecks(prefix, selected=[]){
 const sel=new Set(Array.isArray(selected)?selected:[])
 return '<div class="npf-field npf-full"><div class="npf-field-head"><label>Vegan testing checklists (optional — blank picks all 9 in Company Portfolio)</label></div><div class="cat-grid">'
  +VEGAN_CATEGORIES.map((c,i)=>'<label class="cat-opt" for="'+prefix+'-cat-'+i+'"><input id="'+prefix+'-cat-'+i+'" type="checkbox" name="selectedCategories" value="'+esc(c.name)+'"'+(sel.has(c.name)?' checked':'')+'><span>'+esc(c.name)+'</span></label>').join('')
  +'</div></div>'
}
function addNPDPlanPage(){
 const studio=doc.details?.studio||'VEGAN R&D STUDIO'
 const p=buildNPDPlanPage(studio,pine)
 mutate(()=>{doc.pages.push(p);idx=doc.pages.length-1;selection=null;hover=null})
 toast('Added 8-stage NPD Plan page')
}
function addCategoryTestingPage(){
 const studio=doc.details?.studio||'VEGAN R&D STUDIO'
 const p=buildCategoryTestingPage(studio,doc.npf?.selectedCategories||null,pine)
 mutate(()=>{doc.pages.push(p);idx=doc.pages.length-1;selection=null;hover=null})
 toast('Added Category Testing Plan page')
}
function veganProposalDialog(){
 const f=(l,n,p,o)=>vfField('vp',l,n,p,o)
 const html='<form id="vp-form"><div class="row space" style="margin-bottom:10px"><p class="muted" style="margin:0">11-section proposal. Blank fields never show Confirmed.</p>'+btn('autodraft','Sparkles','Paste Messy Notes → Auto-Draft','','outline')+btn('loadvpex','FileText','Load example','','outline')+'</div><div class="npf-grid">'
  +'<div class="npf-section-title">Core Details (Required)</div>'
  +f('Consulting business / studio','studio','e.g., Botanica Plant R&D',{req:true})
  +f('Client company','client','e.g., Meadow & Roots Foods',{req:true})
  +f('Contact email','contact','e.g., hello@studio.com',{req:true,type:'email'})
  +f('Product name','productName','e.g., Melt-Ready Vegan Paneer Cubes',{req:true})
  +f('Product category','category','e.g., Dairy Alternative',{req:true})
  +f('Development stage','stage','e.g., Benchtop development',{req:true})
  +'<div class="npf-section-title">1–3. Overview &amp; Concept</div>'
  +f('1. Executive summary','executiveSummary','Product, opportunity & summary',{full:true,area:true,status:'Confirmed'})
  +f('Ask (funding, approval, partnership)','ask','e.g., Approve Phases 1–3 budget',{full:true})
  +f('2. Problem and opportunity','problemOpportunity',"e.g., Vegan paneer that doesn't melt or crumbles badly",{full:true,area:true,status:'Confirmed'})
  +f('3. Product concept','productConcept','Name, format, flavors, benefits, differentiator',{full:true,area:true,status:'Confirmed'})
  +'<div class="npf-section-title">4–5. Target Market &amp; Formulation</div>'
  +f('4. Target market','targetMarket','Vegans, flexitarians, dairy-avoiders',{full:true,area:true,status:'Assumed'})
  +f('Market size notes (optional)','marketSizeNotes','Leave blank if unverified',{full:true})
  +f('Competitors','competitors','Existing alternatives & gaps',{full:true})
  +f('Protein sources','proteinSources','e.g., Pea, chickpea, fava',{status:'Confirmed'})
  +f('Fat sources','fatSources','e.g., Coconut, sunflower oil')
  +f('Binders / structure','binderSources','e.g., Agar, konjac, starch')
  +f('Nutrition goals (protein, B12, iron, calcium)','nutritionGoals','Working targets (no medical claims)',{full:true,area:true})
  +f('Allergens','allergens','e.g., Soy-free, nut-free, gluten-free',{full:true,status:'Confirmed'})
  +'<div class="npf-section-title">6–9. Process, Supply, Safety &amp; Go-to-Market</div>'
  +f('6. Development process','devProcess','Research, prototypes, taste, shelf-life, scale-up',{full:true,area:true,status:'Confirmed'})
  +f('Equipment','equipment','Mixers, kettles, molds, chillers')
  +f('Suppliers','suppliers','Key ingredient supplier notes')
  +f('Manufacturing method','mfgMethod','Thermal set, extrusion, culturing, etc.',{full:true})
  +f('Packaging','packaging','e.g., 200 g vacuum barrier pouch',{status:'Confirmed'})
  +f('Storage assumptions','storage','e.g., Chilled / ambient / frozen',{status:'Open'})
  +f('Food safety','foodSafety','pH/Aw, kill-step, allergen controls',{full:true,status:'Assumed'})
  +f('Labeling rules','labeling','Ingredient deck, allergen callouts',{full:true})
  +f('Vegan certification','veganCert','Verification pathway notes')
  +f('Permitted claims','permittedClaims','No unsupported medical claims')
  +f('Pricing notes','pricing','Leave blank if not yet set')
  +f('Sales channels','salesChannels','Retail, foodservice, DTC')
  +f('Launch strategy','launchStrategy','Pilot, demos, rollout plan',{full:true,status:'Assumed'})
  +'<div class="npf-section-title">10–11. Budget, Timeline &amp; Risks</div>'
  +f('Prototype concepts','concepts','3',{type:'number',min:1,val:3,req:true})
  +f('Included refinement rounds','rounds','2',{type:'number',min:0,val:2,req:true})
  +'<div class="npf-field"><label for="vp-currency">Currency</label><select id="vp-currency" name="currency">'+opts(NPF_CURRENCIES,'$')+'</select></div>'
  +f('Discovery &amp; feasibility fee','feeDiscovery','1600',{type:'number',min:0,step:'0.01',req:true})
  +f('Bench formulation fee','feeBench','5200',{type:'number',min:0,step:'0.01',req:true})
  +f('Formula handoff fee','feeHandoff','1400',{type:'number',min:0,step:'0.01',req:true})
  +f('Milestones','milestones','Weeks 1–2 Discovery · Weeks 3–6 Bench · Weeks 7–8 Handoff',{full:true})
  +f('Expected revenue notes (optional)','expectedRevenue','Leave blank if not verified',{full:true})
  +f('11. Risks and solutions','risks','e.g., Poor texture, costly ingredients, weak demand',{full:true,area:true,status:'Assumed'})+vfCategoryChecks('vp')
  +'</div><div class="actions">'+btn('close',null,'Cancel','','outline')+btn('applyveganprop',null,'Generate 7-page proposal','','primary')+'</div></form>'
 modal('Vegan Product Development Proposal',html,true)
}
function applyVeganProposal(){
 const form=$('#vp-form');if(!form||!form.reportValidity())return
 const fd=new FormData(form),statuses={},brief={}
 for(const [k,v] of fd.entries()){if(k==='selectedCategories')continue;if(k.startsWith('status_'))statuses[k.slice(7)]=v;else brief[k]=v}
 brief.selectedCategories=fd.getAll('selectedCategories')
 brief.statuses=statuses;dialog.close();changeProject(buildVeganProposal(brief),0);closeSmall()
 toast('Generated 11-section Vegan Product Development Proposal')
}
function companyPortfolioDialog(){
 const f=(l,n,p,o)=>vfField('cp',l,n,p,o)
 const html='<form id="cp-form"><div class="row space" style="margin-bottom:10px"><p class="muted" style="margin:0">Leave sales/margin cells blank until verified.</p>'+btn('loadcpex','FileText','Load example','','outline')+'</div><div class="npf-grid">'
  +f('Company name','company','e.g., GreenField Plant Foods',{req:true})
  +f('Contact email','contact','e.g., portfolio@company.com',{req:true,type:'email'})
  +f('Portfolio overview','overview','Positioning & mission',{full:true,area:true})
  +f('Product categories','categories','Dairy alternatives, meat substitutes, snacks, ready meals',{full:true,area:true})
  +f('Product lines and variants','linesVariants','Flavors and pack sizes',{full:true,area:true})
  +f('Target market & channels','targetMarket','Who buys each product & where it is sold',{full:true,area:true})
  +f('New products in development','pipelineNew','e.g., Soy-free yogurt in pipeline',{full:true,area:true})
  +f('Existing products to improve','pipelineImprove','Reformulation targets',{full:true,area:true})
  +f('Products to discontinue','pipelineDiscontinue','Optional',{full:true})+vfCategoryChecks('cp')
  +'</div><div class="actions">'+btn('close',null,'Cancel','','outline')+btn('applycompanyport',null,'Generate portfolio','','primary')+'</div></form>'
 modal('Company Vegan Product Portfolio',html,true)
}
function applyCompanyPortfolio(){
 const form=$('#cp-form');if(!form||!form.reportValidity())return
 const fd=new FormData(form),data={}
 for(const [k,v] of fd.entries()){if(k!=='selectedCategories')data[k]=v}
 data.selectedCategories=fd.getAll('selectedCategories')
 dialog.close();changeProject(buildCompanyPortfolio(data),0);closeSmall()
 toast('Generated Company Vegan Product Portfolio')
}
function studentPortfolioDialog(){
 const f=(l,n,p,o)=>vfField('sp',l,n,p,o)
 const html='<form id="sp-form"><div class="row space" style="margin-bottom:10px"><p class="muted" style="margin:0">Structured dossier with trials, sensory &amp; HACCP.</p>'+btn('loadspex','FileText','Load example','','outline')+'</div><div class="npf-grid">'
  +f('Student name','studentName','e.g., Maya Patel',{req:true})
  +f('Product name','productName','e.g., Chickpea Savoury Bites',{req:true})
  +f('Course','course','e.g., BSc Food Science')
  +f('Institution','institution','e.g., Culinary Institute')
  +f('Design brief summary','briefSummary','Goal, dietary profile, constraints',{full:true,area:true})
  +f('Market research','marketResearch','Observed gaps & competitors',{full:true,area:true})
  +f('Initial ideas','initialIdeas','Concepts explored',{full:true,area:true})
  +f('Chosen concept','chosenConcept','Why this concept was selected',{full:true,area:true})
  +f('Nutrition analysis','nutrition','Protein, B12, iron, calcium notes',{full:true,area:true})
  +f('Costing notes (optional)','costing','Leave blank if unverified',{full:true})
  +f('Food safety & HACCP controls','foodSafety','Checkpoints & allergen controls',{full:true,area:true})
  +f('Final product, packaging & label','finalProduct','Format, storage, label notes',{full:true,area:true})
  +f('Evaluation — what worked','evalWorked','Strengths',{full:true,area:true})
  +f('Evaluation — what to improve','evalImprove','Next steps',{full:true,area:true})+vfCategoryChecks('sp')
  +'</div><div class="actions">'+btn('close',null,'Cancel','','outline')+btn('applystudentport',null,'Generate dossier','','primary')+'</div></form>'
 modal('Vegan Product Development Portfolio',html,true)
}
function applyStudentPortfolio(){
 const form=$('#sp-form');if(!form||!form.reportValidity())return
 const fd=new FormData(form),data={}
 for(const [k,v] of fd.entries()){if(k!=='selectedCategories')data[k]=v}
 data.selectedCategories=fd.getAll('selectedCategories')
 dialog.close();changeProject(buildStudentPortfolio(data),0);closeSmall()
 toast('Generated Student Development Portfolio')
}


let activeCTB = null
function openCustomBuilder(existing=null){
 activeCTB = existing ? {
  id: existing.id,
  name: existing.name,
  category: existing.category,
  foodCategory: existing.foodCategory || 'All / General',
  description: existing.description || '',
  sections: existing.sections.map(s=>({...s}))
 } : {
  id: null,
  name: '',
  category: 'Proposals',
  foodCategory: foodCategory || 'All / General',
  description: '',
  sections: [{ title: 'Overview', type: 'Text section', prompt: '' }]
 }
 renderCustomBuilder()
}
function renderCustomBuilder(){
 const catOpts = WORKFLOW_TABS.filter(t=>t!=='All'&&t!=='My Templates')
 const secRows = activeCTB.sections.map((s,i)=>'<div class="ctb-row">'
  +'<input type="text" data-ctbf="title" data-i="'+i+'" placeholder="Section title" value="'+esc(s.title)+'">'
  +'<select data-ctbf="type" data-i="'+i+'">'+CUSTOM_SECTION_TYPES.map(t=>'<option'+(t===s.type?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
  +'<div class="ctb-row-btns">'+btn('ctbup',null,'↑','','outline','data-i="'+i+'" '+(i===0?'disabled':''))+btn('ctbdn',null,'↓','','outline','data-i="'+i+'" '+(i===activeCTB.sections.length-1?'disabled':''))+btn('ctbrm',null,'×','','outline','data-i="'+i+'" '+(activeCTB.sections.length<=1?'disabled':''))+'</div>'
  +'<input class="ctb-row-prompt" type="text" data-ctbf="prompt" data-i="'+i+'" placeholder="Optional placeholder prompt (no invented facts)" value="'+esc(s.prompt||'')+'">'
  +'</div>').join('')
 const html = '<form id="ctb-form">'
  +'<div class="npf-grid">'
  +'<div class="npf-field npf-full"><label for="ctb-name">Template name *</label><input id="ctb-name" name="name" type="text" required placeholder="e.g., Vegan Beverage Feasibility Brief" value="'+esc(activeCTB.name)+'"></div>'
  +'<div class="npf-field"><label for="ctb-cat">Workflow category</label><select id="ctb-cat" name="category">'+catOpts.map(c=>'<option'+(c===activeCTB.category?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div>'
  +'<div class="npf-field"><label for="ctb-food">Food category (optional)</label><select id="ctb-food" name="foodCategory">'+FOOD_CATEGORIES.map(c=>'<option'+(c===activeCTB.foodCategory?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div>'
  +'<div class="npf-field npf-full"><label for="ctb-desc">Description / Subtitle (optional)</label><input id="ctb-desc" name="description" type="text" placeholder="Short subtitle shown on the cover page" value="'+esc(activeCTB.description)+'"></div>'
  +'</div>'
  +'<div class="ctb-quick">'
  +btn('ctbloadcore','FileText','Load Core Proposal Checklist (8 sections)','','outline')
  +btn('ctbloadready','Table2','Load Pre-Launch Readiness (3 sections)','','outline')
  +btn('ctbaddsec','Plus','Add section','','outline')
  +'</div>'
  +'<div class="ctb-list">'+secRows+'</div>'
  +'<div class="actions">'
  +btn('close',null,'Cancel','','outline')
  +btn('ctbsave',null,'Save to My Templates','','outline')
  +btn('ctbgen',null,'Generate & open now','','primary')
  +'</div></form>'
 modal('Build Custom Template from Scratch', html, true)
 const form = $('#ctb-form')
 if(form){
  form.addEventListener('input', ev=>{
   const t=ev.target
   if(t.id==='ctb-name')activeCTB.name=t.value
   else if(t.id==='ctb-desc')activeCTB.description=t.value
   else if(t.dataset.ctbf){activeCTB.sections[+t.dataset.i][t.dataset.ctbf]=t.value}
  })
  form.addEventListener('change', ev=>{
   const t=ev.target
   if(t.id==='ctb-cat')activeCTB.category=t.value
   else if(t.id==='ctb-food')activeCTB.foodCategory=t.value
   else if(t.dataset.ctbf){activeCTB.sections[+t.dataset.i][t.dataset.ctbf]=t.value}
  })
 }
}

function doAction(a,button){
 const {i,id,kind,cat}=button.dataset,e=selected()
 if(a!=='file'&&a!=='position'&&a!=='pagemenu'&&a!=='replace')menu.hidden=true
 if(a.startsWith('apply')&&dialog.open&&dialog.querySelector('form')&&!dialog.querySelector('form').reportValidity())return
 const mid=doc.w*.65
 switch(a){
 case 'close':dialog.close();break
 case 'file':filesMenu(button);break
 case 'new':newDialog();break
 case 'projects':setTab('Projects',true);break
 case 'open':$('#openfile').click();break
 case 'details':detailsDialog();break
 case 'applydetails':applyDetails();break
 case 'savefile':saveFile();break
 case 'makecopy':changeProject({...doc,name:doc.name+' copy',id:uid()},idx);toast('Project copied');break
 case 'rename':$('#docname').focus();$('#docname').select();break
 case 'guide':openGuideOverlay('how');break
 case 'autodraft':if(typeof openAutoDraftDialog==='function')openAutoDraftDialog();break
 case 'help':modal('Keyboard shortcuts','<div class="stack">'+shortcuts.map(([n,k])=>'<div class="row space"><span>'+n+'</span><strong>'+k+'</strong></div>').join('')+'</div>');break
 case 'undo':restore(undoStack,redoStack);break
 case 'redo':restore(redoStack,undoStack);break
 case 'tool':setTab(button.dataset.tab);break
 case 'collapse':setTab(tab);break
 case 'filter':filter=cat;renderPanel();break
 case 'template':{const built=applyFoodCategoryContext(templates[+i].build(),foodCategory);changeProject(built,0);if(foodCategory!=='All / General')toast('Opened with '+foodCategory+' checks');closeSmall();break}break
 case 'usetemplate':dialog.close();changeProject(templates[i].build());closeSmall();break
 case 'appendtemplate':dialog.close();mutate(()=>{const p=templates[i].build().pages;doc.pages.splice(idx+1,0,...p);idx++;selection=null});closeSmall();break
 case 'blank':dialog.close();changeProject(make('Untitled '+(cat==='Slides'?'presentation':cat==='Social'?'graphic':cat.slice(0,-1)),cat,[page(white)]));closeSmall();break
 case 'project':loadProject(id);break
 case 'deleteproject':modal('Delete this project?','<p>This removes the saved design from this browser. A downloaded project file won’t be affected.</p><div class="actions">'+btn('close',null,'Cancel','','outline')+btn('confirmdelete','Trash2','Delete','','danger','data-id="'+id+'"')+'</div>');break
 case 'confirmdelete':if(id!==doc.id){const transaction=storage.transaction('works','readwrite');transaction.objectStore('works').delete(id);transaction.oncomplete=renderProjects}dialog.close();break
 case 'page':if(dialog.open)dialog.close();switchPage(+i);break
 case 'addpage':newPage();break
 case 'duppage':newPage(true);break
 case 'delpage':removePage();break
 case 'pagemenu':popup(button,btn('addpage','Plus','Add blank page')+((['Research & Planning','Proposals','Recipes & Formulation','Testing & Specs','Launch & Pitch','Portfolios'].includes(doc.type))?btn('addappendix','FileText','Add appendix page')+btn('addnpdplan','FileText','Add 8-stage NPD Plan')+btn('addcattesting','FileText','Add Category Testing Plan'):'')+btn('earlier','ArrowUp','Move earlier','','',idx===0?'disabled':'')+btn('later','ArrowDown','Move later','','',idx===doc.pages.length-1?'disabled':'')+btn('overview','Grid2X2','All pages'));break
 case 'earlier':movePage(-1);break
 case 'later':movePage(1);break
 case 'overview':overview();break
 case 'resize':resizeDialog();break
 case 'applysize':applySize();break
 case 'present':preview();break
 case 'prev':gotoLive(-1);break
 case 'next':gotoLive(1);break
 case 'exit':show.close();break
 case 'zoomout':setZoom(round(scale*100,0)-10);break
 case 'zoomin':setZoom(round(scale*100,0)+10);break
 case 'fit':setZoom(null);break
 case 'export':exportDialog();break
 case 'download':downloadDesign();break
 case 'pfreconnect':{
  const pi=+button.dataset.page,cid=button.dataset.chart
  dialog.close()
  if(pi>=0&&pi<doc.pages.length){switchPage(pi);choose(cid);const ch=selected();if(ch&&ch.type==='chart')chartLinkDialog(ch)}
  break
 }
 case 'pfremove':{
  const pi=+button.dataset.page,cid=button.dataset.chart
  if(pi>=0&&pi<doc.pages.length){
   mutate(()=>{doc.pages[pi].items=doc.pages[pi].items.filter(it=>it.id!==cid);if(selection===cid)selection=null})
   renderExportPreflight()
  }
  break
 }
 case 'addtext':{
  const n=+i||0
  const text=txt(['Heading','Subheading','Body text','Editorial','Modern','Classic','Monospace'][n],0,0,mid,doc.w*[.065,.042,.028,.077,.067,.09,.05][n],ink,[fonts[0],fonts[0],fonts[0],fonts[2],fonts[0],fonts[4],fonts[5]][n],{bold:n===0||n===1||n===4,italic:n===3,align:'center'})
  layout(text);insert(centerItem(text));editSelected();break
 }
 case 'shape':{const s=doc.w*.22;insert(centerItem(shape(kind,0,0,s,kind==='Line'?6:s,kind==='Sun'?orange:violet)));break}
 case 'photo':addImage(body.sources[i]);break
 case 'upload':replacing=false;uploadingCover=false;$('#upload').click();break
 case 'coverphoto':replacing=false;uploadingCover=true;$('#upload').click();break
 case 'rmcoverphoto':removeCoverPhoto();break
 case 'replace':popup(button,btn('replaceupload','Upload','Upload from device')+Object.entries(photos).map(([k,n])=>btn('replacestock','Image',n,'','','data-src="'+k+'"')).join(''));break
 case 'replaceupload':replacing=true;$('#upload').click();break
 case 'replacestock':addImage(button.dataset.src,true);break
 case 'backdrop':mutate(()=>{Object.assign(e,{x:0,y:0,w:doc.w,h:doc.h,radius:0,fit:'cover',angle:0});pageNow().items=pageNow().items.filter(o=>o.id!==e.id);pageNow().items.unshift(e)});break
 case 'chart':insert(centerItem(chart(kind,[['First',42],['Second',31],['Third',27]],0,0,doc.w*.82,Math.min(doc.h*.56,doc.w*.5))));if(kind==='Line')chartLinkDialog(selected());else dataDialog(selected());break
 case 'table':insert(centerItem(priceTable([['Service',1,100],['Materials',2,45]],0,0,doc.w*.86,doc.h*.34)));dataDialog(selected());break
 case 'layer':choose(id);closeSmall();break
 case 'locklayer':mutate(()=>{const item=pageNow().items.find(o=>o.id===id);item.locked=!item.locked});break
 case 'lock':mutate(()=>e.locked=!e.locked);break
 case 'edit':editSelected();break
 case 'npfbrief':npfBriefDialog();break
 case 'applynpfbrief':applyNPFBrief();break
 case 'veganprop':veganProposalDialog();break
 case 'loadvpex':fillFormFromObj($('#vp-form'),VEGAN_PROPOSAL_EXAMPLE);toast('Loaded example brief (edit freely)');break
 case 'applyveganprop':applyVeganProposal();break
 case 'companyport':companyPortfolioDialog();break
 case 'loadcpex':fillFormFromObj($('#cp-form'),COMPANY_PORTFOLIO_EXAMPLE);toast('Loaded example portfolio (no invented sales stats)');break
 case 'applycompanyport':applyCompanyPortfolio();break
 case 'studentport':studentPortfolioDialog();break
 case 'loadspex':fillFormFromObj($('#sp-form'),STUDENT_PORTFOLIO_EXAMPLE);toast('Loaded example student dossier');break
 case 'applystudentport':applyStudentPortfolio();break
 case 'ctbnew':openCustomBuilder(null);break
 case 'ctbaddsec':if(activeCTB){activeCTB.sections.push({title:'New Section',type:'Text section',prompt:''});renderCustomBuilder()}break
 case 'ctbloadcore':if(activeCTB){activeCTB.sections=CORE_PROPOSAL_CHECKLIST.map(s=>({title:s,type:'Text section',prompt:''}));if(!activeCTB.name)activeCTB.name='Custom Vegan Proposal Checklist';activeCTB.category='Proposals';renderCustomBuilder();toast('Loaded 8 core proposal sections')}break
 case 'ctbloadready':if(activeCTB){activeCTB.sections=PRELAUNCH_READINESS_CHECKLIST.map(s=>({title:s,type:'Checklist table',prompt:''}));if(!activeCTB.name)activeCTB.name='Pre-Launch Readiness Checklist';renderCustomBuilder();toast('Loaded 3 pre-launch readiness sections')}break
 case 'ctbup':{const ii=+i;if(activeCTB&&ii>0){const tmp=activeCTB.sections[ii-1];activeCTB.sections[ii-1]=activeCTB.sections[ii];activeCTB.sections[ii]=tmp;renderCustomBuilder()}break}
 case 'ctbdn':{const ii=+i;if(activeCTB&&ii<activeCTB.sections.length-1){const tmp=activeCTB.sections[ii+1];activeCTB.sections[ii+1]=activeCTB.sections[ii];activeCTB.sections[ii]=tmp;renderCustomBuilder()}break}
 case 'ctbrm':{const ii=+i;if(activeCTB&&activeCTB.sections.length>1){activeCTB.sections.splice(ii,1);renderCustomBuilder()}break}
 case 'ctbsave':{if(activeCTB){const saved=saveCustomTemplate(activeCTB);activeCTB.id=saved.id;filter='My Templates';if(tab==='Templates')renderPanel();toast('Saved "'+saved.name+'" to My Templates')}break}
 case 'ctbgen':{if(activeCTB){if(!activeCTB.name.trim())activeCTB.name='Custom Vegan Template';const d=buildDocFromCustomTemplate(activeCTB,activeCTB.foodCategory);dialog.close();changeProject(d,0);closeSmall();toast('Generated custom template')}break}
 case 'ctbopen':{const ct=loadCustomTemplates().find(x=>x.id===id);if(ct){changeProject(buildDocFromCustomTemplate(ct,foodCategory),0);closeSmall();toast('Opened "'+ct.name+'"')}break}
 case 'ctbedit':{const ct=loadCustomTemplates().find(x=>x.id===id);if(ct)openCustomBuilder(ct);break}
 case 'ctbdup':{const cp=duplicateCustomTemplate(id);if(cp){renderPanel();toast('Duplicated "'+cp.name+'"')}break}
 case 'ctbdel':{deleteCustomTemplate(id);renderPanel();toast('Deleted custom template');break}
 case 'addappendix':addAppendix();break
 case 'addnpdplan':addNPDPlanPage();break
 case 'addcattesting':addCategoryTestingPage();break
 case 'addprototable':{const t=prototypeComparisonTable(60,175,730,300);insert(t);dataTableDialog(selected());break}
 case 'adddatatable':{const t=dataTable('Technical Data',[{label:'Sample / Time',unit:''},{label:'Value',unit:''},{label:'Notes',unit:''}],[['','',''],['','','']],60,175,730,240);insert(t);dataTableDialog(selected());break}
 case 'addlinkedchart':{const tbls=getAllDataTables(doc);const first=tbls[0]?.table;if(first)ensureColumnIds(first);const c=first?linkedChart('Bars',first.id,first.columns[0].id,[first.columns[Math.min(1,first.columns.length-1)].id],60,520,730,300,{title:first.title}):chart('Bars',[['Target',0],['Proto A',0]],60,520,730,300);insert(c);chartLinkDialog(selected());break}
 case 'dtaddrow':if(activeDT.rows.length<30){activeDT.rows.push(activeDT.columns.map(()=>''));renderDTDialog()}break
 case 'dtaddcol':if(activeDT.columns.length<12){activeDT.columns.push({id:uid(),label:'Col '+(activeDT.columns.length+1),unit:''});activeDT.rows.forEach(r=>r.push(''));renderDTDialog()}break
 case 'dtproto':{activeDT.title='Prototype Comparison';activeDT.columns=[{id:uid(),label:'Attribute',unit:''},{id:uid(),label:'Target',unit:''},{id:uid(),label:'Prototype A',unit:''},{id:uid(),label:'Prototype B',unit:''},{id:uid(),label:'Notes',unit:''}];activeDT.rows=[['pH','','','',''],['Water activity (Aw)','','','',''],['Brix / Solids','','','',''],['Texture / Viscosity','','','',''],['Flavor / Sensory','','','','']];renderDTDialog();break}
 case 'dtapplypaste':applyDataTablePaste();break
 case 'applydt':applyDataTable();break
 case 'applychartlink':applyChartLink();break
 case 'clstatic':dialog.close();dataDialog(selected());break
 case 'caption':captionDialog(e);break
 case 'applycaption':applyCaption();break
 case 'data':if(e.type==='datatable')dataTableDialog(e);else if(e.type==='chart')chartLinkDialog(e);else dataDialog(e);break
 case 'addrow':addRow();break
 case 'rmrow':if($$('#rows .dataRow').length>1){button.parentNode.remove();recalc()}break
 case 'applydata':applyData();break
 case 'crop':properties(e,true);break
 case 'style':properties(e);break
 case 'applyprops':{
  const values=new FormData(dialog.querySelector('form'))
  mutate(()=>{for(const [name,value] of values)e[name]=name==='fit'?value:name==='opacity'?+value/100:+value;if(e.type==='image')syncPhotoCaption(pageNow().items,e)})
  dialog.close();break
 }
 case 'position':posMenu(button);break
 case 'up':moveLayer(1);break
 case 'down':moveLayer(-1);break
 case 'front':moveLayer(1e4);break
 case 'back':moveLayer(-1e4);break
 case 'centerX':case 'centerY':case 'left':case 'right':case 'top':case 'bottom':
  mutate(()=>{if(['left','right','centerX'].includes(a))e.x=a==='left'?0:a==='right'?doc.w-e.w:(doc.w-e.w)/2;else e.y=a==='top'?0:a==='bottom'?doc.h-e.h:(doc.h-e.h)/2;if(e.type==='image')syncPhotoCaption(pageNow().items,e)});break
 case 'bold':case 'italic':case 'underline':mutate(()=>e[a]=!e[a]);break
 case 'align':mutate(()=>e.align=({left:'center',center:'right',right:'left'})[e.align]);break
 case 'dup':duplicate();break
 case 'del':removeItem();break
 case 'deselect':choose(null);break
 }
}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-action]')
 if(!b){if(!menu.contains(ev.target))menu.hidden=true;return}
 if(!b.disabled)doAction(b.dataset.action,b)
})
document.addEventListener('submit',ev=>{ev.preventDefault();ev.target.querySelector('.actions .primary')?.click()})
document.addEventListener('input',ev=>{
 const t=ev.target
 if(t.id==='search'){term=t.value;renderGallery()}
 if(t.id==='zoom')setZoom(+t.value)
 if(t.type==='range'&&t.nextElementSibling)t.nextElementSibling.textContent=t.value
 if(t.closest('#rows')||t.name==='currency')recalc()
})
document.addEventListener('change',ev=>{
 const t=ev.target
 if(t.id==='docname'){
  const name=t.value.trim()||doc.name
  if(name!==doc.name)mutate(()=>doc.name=name)
  t.value=doc.name
 }
 if(t.dataset.field){
  const f=t.dataset.field,obj=f==='bg'?pageNow():selected()
  if(obj)mutate(()=>obj[f]=f==='size'?clamp(+t.value,6,600):t.value)
 }
 if(t.name==='preset'&&sizes[t.value]){
  const [w,h]=sizes[t.value];$('[name=width]').value=w;$('[name=height]').value=h
 }
 if(['width','height'].includes(t.name))$('[name=preset]').value='Custom'
})
$('#docname').onkeydown=e=>{if(e.key==='Enter')e.target.blur();if(e.key==='Escape'){e.target.value=doc.name;e.target.blur()}}
document.addEventListener('keydown',ev=>{
 if(dialog.open)return
 if(show.open){
  if(['ArrowRight','ArrowDown',' ','PageDown'].includes(ev.key)){ev.preventDefault();gotoLive(1)}
  if(['ArrowLeft','ArrowUp','PageUp'].includes(ev.key)){ev.preventDefault();gotoLive(-1)}
  return
 }
 if(ev.target.matches('input,textarea,select'))return
 const key=ev.key.toLowerCase(),mod=ev.ctrlKey||ev.metaKey,e=selected()
 if(mod&&['z','y','d','s','c','v'].includes(key)){
  ev.preventDefault()
  if(key==='z'&&!ev.shiftKey)restore(undoStack,redoStack)
  if(key==='y'||(key==='z'&&ev.shiftKey))restore(redoStack,undoStack)
  if(key==='d')e?duplicate():newPage(true)
  if(key==='s')saveFile()
  if(key==='c'&&e)clip=structuredClone(e)
  if(key==='v'&&clip){clip.x+=20;clip.y+=20;insert({...structuredClone(clip),id:uid(),locked:false})}
 }else if(!mod){
  if(key==='escape'){if(!menu.hidden)menu.hidden=true;else choose(null)}
  if(key==='p')preview()
  if(key==='enter'&&e&&ev.target.tagName!=='BUTTON')editSelected()
  if(key==='delete'||key==='backspace')removeItem()
  if(key==='pagedown'||key==='pageup'){ev.preventDefault();switchPage(idx+(key==='pagedown'?1:-1))}
  if(key.startsWith('arrow')&&e&&!e.locked){
   ev.preventDefault();const step=ev.shiftKey?10:1
   mutate(()=>{if(key==='arrowup')e.y-=step;if(key==='arrowdown')e.y+=step;if(key==='arrowleft')e.x-=step;if(key==='arrowright')e.x+=step;if(e.type==='image')syncPhotoCaption(pageNow().items,e)})
  }
 }
})
window.addEventListener('resize',()=>{menu.hidden=true;renderLive();if(ready)sizeView()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready)persist()})
window.addEventListener('pagehide',()=>{if(ready)persist()})
async function init(){
 panel.hidden=isSmall()
 renderRail();renderPanel();refresh()
 const fontsReady=Promise.all(['400 30px "Lora"','italic 400 30px "Lora"','700 30px "DM Sans"','400 30px "DM Sans"','400 30px "Inter"'].map(f=>document.fonts.load(f)))
 const photosReady=Promise.all(Object.keys(photos).map(s=>getPhoto(s).decode()))
 try{
  storage=await stateStore()
  const last=localStorage.getItem('folio-active')
  if(last){
   const p=await readStore(last)
   if(p){const tbls=new Map();for(const pg of p.pages)for(const it of pg.items)if(it.type==='datatable'){ensureColumnIds(it);tbls.set(it.id,it)}for(const pg of p.pages)for(const it of pg.items)if(it.type==='chart'&&it.link&&it.link.tableId&&tbls.has(it.link.tableId))it.link=migrateChartLink(tbls.get(it.link.tableId),it.link);doc=p;idx=clamp(p.idx||0,0,p.pages.length-1);await Promise.all(p.pages.flatMap(s=>s.items.filter(o=>o.type==='image').map(o=>getPhoto(o.src).decode())))}
  }
 }catch{storage=null;toast('Browser storage unavailable. Use File to save a project file.')}
 await Promise.allSettled([fontsReady,photosReady])
 ready=true;renderGallery();refresh();persist()
 document.fonts.addEventListener('loadingdone',()=>{if(ready){redraw();renderGallery();renderPages()}})
 new ResizeObserver(()=>{if(ready)sizeView()}).observe(view)
}
init()

document.addEventListener('change',ev=>{if(ev.target&&ev.target.id==='foodcat'){foodCategory=ev.target.value;renderGallery()}})

if(typeof getShowGuideOnStartup==='function'&&getShowGuideOnStartup())setTimeout(()=>{if(typeof openGuideOverlay==='function')openGuideOverlay('how')},60)
