'use strict'
function safeName(){return doc.name.replace(/[\\/:"<>|?*\x00-\x1f]/g,'-').trim().slice(0,100)||'Design'}
function saveBlob(blob,extension){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=safeName()+'.'+extension
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function saveFile(){
 saveBlob(new Blob([JSON.stringify({version:1,project:doc})],{type:'application/json'}),'folio')
 toast('Editable project file prepared')
}
function validateProject(d){
 const bounded=(n,min,max)=>typeof n==='number'&&n>=min&&n<=max
 const color=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)
 const str=(s,n=1000)=>typeof s==='string'&&s.length<=n
 const validItem=o=>{
  if(!o||!['text','image','shape','chart','table','datatable'].includes(o.type)||!bounded(o.w,1,20000)||!bounded(o.h,1,1000000)||!bounded(o.x,-1000000,1000000)||!bounded(o.y,-1000000,1000000)||!bounded(o.opacity,0,1)||!bounded(o.angle,-360,360))return false
  if(o.type==='image')return str(o.src,27000000)&&(Object.hasOwn(photos,o.src)||/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(o.src))&&['cover','contain'].includes(o.fit)&&bounded(o.focusX,0,100)&&bounded(o.focusY,0,100)&&bounded(o.zoom??1,1,4)&&bounded(o.radius,0,10000)&&(o.caption===undefined||str(o.caption,300))
  if(!color(o.color))return false
  if(o.type==='shape')return ['Rectangle','Circle','Triangle','Star','Sun','Diamond','Arch','Line'].includes(o.kind)&&bounded(o.radius,0,10000)
  if(o.type==='text')return str(o.text,50000)&&fonts.includes(o.font)&&bounded(o.size,0.1,2000)&&bounded(o.line,.5,4)&&bounded(o.spacing,-200,200)&&['left','center','right'].includes(o.align)
  if(o.type==='datatable'){
   if(!str(o.title,150)||!Array.isArray(o.columns)||o.columns.length<1||o.columns.length>12||!Array.isArray(o.rows)||o.rows.length<1||o.rows.length>30)return false
   if(!o.columns.every(col=>col&&(col.id===undefined||str(col.id,120))&&str(col.label,80)&&str(col.unit||'',40)))return false
   if(!o.rows.every(r=>Array.isArray(r)&&r.every(cell=>str(cell===null||cell===undefined?'':String(cell),250))))return false
   if(o.meta&&!(str(o.meta.status||'',20)&&str(o.meta.source||'',150)&&str(o.meta.date||'',40)&&str(o.meta.sampleId||'',80)&&str(o.meta.conditions||'',150)))return false
   return true
  }
  const rows=o.type==='chart'?o.data:o.rows
  if(!Array.isArray(rows)||rows.length<1||rows.length>12||!rows.every(r=>Array.isArray(r)&&str(r[0],100)&&bounded(r[1],0,1e8)&&(o.type==='chart'||bounded(r[2],0,1e8))))return false
  if(o.type==='table')return ['$','€','£','₹','¥','CA$','AU$'].includes(o.currency)
  const linkOk=!o.link||(typeof o.link==='object'&&str(o.link.tableId||'',120)&&((str(o.link.labelColId||'',120)&&Array.isArray(o.link.valueColIds)&&o.link.valueColIds.every(id=>str(id,120)))||(bounded(o.link.labelCol,0,11)&&Array.isArray(o.link.valueCols)&&o.link.valueCols.every(ci=>bounded(ci,0,11)))))
  return ['Bars','Donut','Line'].includes(o.kind)&&Array.isArray(o.palette)&&o.palette.length>=1&&o.palette.every(color)&&linkOk
 }
 if(!d||!str(d.name,110)||!['Custom',...Object.keys(sizes)].includes(d.type)||!bounded(d.w,240,4000)||!bounded(d.h,240,4000)||!Array.isArray(d.pages)||!d.pages.length||d.pages.length>250||!d.pages.every(p=>p&&color(p.bg)&&Array.isArray(p.items)&&p.items.length<1000&&p.items.every(validItem)))throw Error('Invalid project file')
 if(d.details&&!['studio','client','contact'].every(key=>str(d.details[key],100)))throw Error('Invalid proposal details')
 // Ensure every datatable column has a stable ID and migrate any legacy index-based chart links first
 const rawTablesById=new Map()
 for(const p of d.pages){for(const o of p.items){if(o.type==='datatable'){ensureColumnIds(o);if(o.id)rawTablesById.set(o.id,o)}}}
 for(const p of d.pages){for(const o of p.items){if(o.type==='chart'&&o.link&&o.link.tableId){const srcTbl=rawTablesById.get(o.link.tableId);if(srcTbl)o.link=migrateChartLink(srcTbl,o.link)}}}
 d.id=uid()
 const idMap=new Map()
 const colIdMap=new Map()
 for(const p of d.pages){
  p.id=uid()
  for(const o of p.items){
   const oldId=o.id;o.id=uid();if(oldId)idMap.set(oldId,o.id)
   if(o.type==='datatable'&&Array.isArray(o.columns)){
    for(const col of o.columns){
     const oldColId=col.id;const newColId=uid();col.id=newColId
     if(oldColId)colIdMap.set(oldColId,newColId)
    }
   }
  }
 }
 for(const p of d.pages){
  for(const o of p.items){
   if(o.type==='chart'&&o.link){
    if(o.link.tableId&&idMap.has(o.link.tableId))o.link.tableId=idMap.get(o.link.tableId)
    if(o.link.labelColId&&colIdMap.has(o.link.labelColId))o.link.labelColId=colIdMap.get(o.link.labelColId)
    if(Array.isArray(o.link.valueColIds))o.link.valueColIds=o.link.valueColIds.map(cid=>colIdMap.get(cid)||cid)
   }
   if(o.type==='text'&&o.captionFor&&idMap.has(o.captionFor))o.captionFor=idMap.get(o.captionFor)
  }
 }
 return d
}
$('#openfile').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
  if(f.size>100*1024*1024)throw Error()
  const data=JSON.parse(await f.text())
  if(data.version!==1)throw Error()
  const project=validateProject(data.project)
  await Promise.all(project.pages.flatMap(p=>p.items.filter(o=>o.type==='image').map(o=>getPhoto(o.src).decode())))
  changeProject(project);closeSmall();toast('Opened as a new project')
 }catch{toast('Cannot open this file. Choose a valid Folio project file under 100 MB.')}
}
function renderExportPreflight(){
 const box=$('#exportpreflight')
 const dlBtn=$('[data-action=download]')
 if(!box)return
 const format=$('#filetype').value
 if(format!=='PDF'&&format!=='PNG'&&format!=='JPEG'){
  box.hidden=true;box.innerHTML=''
  if(dlBtn)dlBtn.textContent='Download'
  return
 }
 const targetPages=(format==='PDF'&&$('#range').value==='All pages')?doc.pages:[pageNow()]
 const issues=findBrokenChartLinks(doc,targetPages)
 if(!issues.length){
  box.hidden=true;box.innerHTML=''
  if(dlBtn)dlBtn.textContent='Download'
  return
 }
 const rows=issues.map(it=>'<div class="pf-item"><div class="pf-info"><strong>Page '+it.pageNumber+' ('+esc(it.pageTitle)+') — '+esc(it.chartTitle)+'</strong><span>'+esc(it.reason)+'</span></div><div class="pf-actions"><button type="button" class="outline" data-action="pfreconnect" data-page="'+it.pageIndex+'" data-chart="'+esc(it.chartId)+'">Reconnect</button><button type="button" class="danger" data-action="pfremove" data-page="'+it.pageIndex+'" data-chart="'+esc(it.chartId)+'">Remove</button></div></div>').join('')
 box.innerHTML='<div class="npf-warning pf-box"><strong>Preflight check: '+issues.length+' broken chart '+(issues.length===1?'link':'links')+' found</strong><p>Reconnect or remove affected charts before exporting. If you export anyway, broken charts will be skipped cleanly and reconnect messages will never appear in client files.</p><div class="pf-list">'+rows+'</div></div>'
 box.hidden=false
 if(dlBtn)dlBtn.textContent='Export anyway (skip broken)'
}
function exportDialog(){
 modal('Export design','<div class="stack"><label>File format<select id="filetype">'+opts(['PDF','PNG','JPEG','Editable project'],'PDF')+'</select></label><label id="scope">Pages<select id="range">'+opts(['All pages','Current page'],'All pages')+'</select></label><label id="quality">Resolution<select id="resolution">'+opts(['Standard','High resolution'],(['Research & Planning','Proposals','Recipes & Formulation','Testing & Specs','Launch & Pitch','Portfolios'].includes(doc.type))?'High resolution':'Standard')+'</select></label><div id="exportpreflight" hidden></div><p id="exportnote" class="muted"></p></div>'+actions('Download','download'),true)
 $('#filetype').onchange=exportNote
 $('#range').onchange=exportNote
 $('#resolution').onchange=exportNote
 exportNote()
}
function exportNote(){
 const format=$('#filetype').value,pdf=format==='PDF',project=format==='Editable project'
 $('#scope').hidden=!pdf||doc.pages.length===1
 $('#quality').hidden=project
 const res=$('#resolution').value==='High resolution'?2:1
 const count=$('#range').value==='All pages'?doc.pages.length:1
 $('#exportnote').textContent=project?'Save an editable .folio file. Open it later using File → Open project file.':pdf?count+' '+(count===1?'page':'pages')+' in one PDF. Pages are rendered as images.':pageTag()+' · '+(doc.w*res)+' × '+(doc.h*res)+' px'
 renderExportPreflight()
}
const bitmap=(canvas,type,quality)=>new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Canvas export failed')),type,quality))
// Write a standard PDF with a JPEG XObject per page. Count encoded bytes, not JS characters.
async function renderPDF(d,pages,res,progress=()=>{},opts={}){
 const parts=[],offsets=[0],enc=new TextEncoder()
 let size=0
 const put=value=>{const bytes=typeof value==='string'?enc.encode(value):value;parts.push(bytes);size+=bytes.byteLength}
 const start=n=>{offsets[n]=size;put(n+' 0 obj\n')}
 const end=()=>put('\nendobj\n')
 const w=(['Research & Planning','Proposals','Recipes & Formulation','Testing & Specs','Launch & Pitch','Portfolios'].includes(d.type))?612:round(d.w*.75,2),h=(['Research & Planning','Proposals','Recipes & Formulation','Testing & Specs','Launch & Pitch','Portfolios'].includes(d.type))?792:round(d.h*.75,2)
 put('%PDF-1.4\n%âãÏÓ\n')
 start(1);put('<< /Type /Catalog /Pages 2 0 R >>');end()
 start(2);put('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((p,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');end()
 const canvas=document.createElement('canvas')
 for(const [i,p] of pages.entries()){
  progress(i+1,pages.length)
  const base=3+i*3
  paint(canvas,d,p,res,{forExport:true,...opts})
  const image=new Uint8Array(await (await bitmap(canvas,'image/jpeg',.96)).arrayBuffer())
  start(base);put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Pic '+(base+1)+' 0 R >> >> /Contents '+(base+2)+' 0 R >>');end()
  start(base+1);put('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.byteLength+' >>\nstream\n');put(image);put('\nendstream');end()
  const content='q\n'+w+' 0 0 '+h+' 0 0 cm\n/Pic Do\nQ\n'
  start(base+2);put('<< /Length '+content.length+' >>\nstream\n'+content+'endstream');end()
 }
 const xref=size
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 offsets.slice(1).forEach(n=>put(String(n).padStart(10,'0')+' 00000 n \n'))
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
async function downloadDesign(){
 const button=$('[data-action=download]'),format=$('#filetype').value,res=$('#resolution').value==='High resolution'?2:1
 const pages=$('#range').value==='All pages'?doc.pages:[pageNow()]
 if(format==='Editable project'){saveFile();dialog.close();return}
 button.disabled=true;button.textContent='Preparing…'
 try{
  await document.fonts.ready
  if(format==='PDF'){
   const data=await renderPDF(doc,pages,res,(i,n)=>button.textContent='Page '+i+' of '+n)
   saveBlob(data,'pdf')
  }else{
   const exportCanvas=document.createElement('canvas')
   paint(exportCanvas,doc,pageNow(),res,{forExport:true})
   saveBlob(await bitmap(exportCanvas,format==='PNG'?'image/png':'image/jpeg',.96),format==='PNG'?'png':'jpg')
  }
  dialog.close();toast(format+' prepared for download')
 }catch{button.disabled=false;button.textContent='Download';$('#exportnote').textContent='Export failed. Try standard resolution or export one page at a time.'}
}
