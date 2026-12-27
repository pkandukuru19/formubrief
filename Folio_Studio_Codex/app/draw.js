// Every view (editing, preview, thumbnails and export) uses the same renderer.
const assets=new Map()
function getPhoto(src){
 if(!assets.has(src)){
  const i=new Image()
  i.src=Object.hasOwn(photos,src)?'assets/'+src+'.webp':src
  assets.set(src,i)
 }
 return assets.get(src)
}
const round=(n,d=1)=>+n.toFixed(d)
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const rad=a=>a*Math.PI/180
const fontSpec=(e,size=e.size)=>(e.italic?'italic ':'')+(e.bold?'700 ':'400 ')+size+'px "'+e.font+'",sans-serif'
const pen=document.createElement('canvas').getContext('2d')
function layout(e){
 pen.font=fontSpec(e)
 pen.letterSpacing=e.spacing+'px'
 const lines=[]
 for(const paragraph of e.text.split('\n')){
  if(pen.measureText(paragraph).width<=e.w+.1){lines.push(paragraph);continue}
  let line=''
  for(const seg of paragraph.match(/\S+\s*|\s+/gu)||[]){
   if(line && pen.measureText(line+seg.trimEnd()).width>e.w+.1){lines.push(line.trimEnd());line=''}
   if(pen.measureText(seg.trimEnd()).width>e.w+.1){
    for(const c of seg){if(line&&pen.measureText(line+c).width>e.w+.1){lines.push(line);line=''}line+=c}
   }else line+=seg
  }
  lines.push(line.trimEnd())
 }
 e.h=Math.max(1,Math.ceil(e.size*e.line*lines.length))
 return lines
}
function paintText(c,e){
 const lines=layout(e)
 c.font=fontSpec(e)
 c.fillStyle=e.color
 c.textAlign=e.align
 c.letterSpacing=e.spacing+'px'
 const x=e.align==='center'?e.w/2:e.align==='right'?e.w:0
 const metrics=c.measureText('Ag')
 const dy=(metrics.fontBoundingBoxAscent-metrics.fontBoundingBoxDescent)/2 || e.size*.32
 lines.forEach((s,i)=>{
  const y=e.size*e.line*(i+.5)+dy
  c.fillText(s,x,y)
  if(e.underline){const w=c.measureText(s).width;c.fillRect(x-(e.align==='center'?w/2:e.align==='right'?w:0),y+e.size*.1,w,e.size*.05)}
 })
}
function paintShape(c,e){
 const {w,h,kind,color}=e
 c.fillStyle=color
 c.beginPath()
 if(kind==='Circle')c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2)
 else if(kind==='Sun'){
  c.ellipse(w/2,h/2,w*.27,h*.27,0,0,Math.PI*2);c.fill()
  for(let i=0;i<24;i++){c.save();c.translate(w/2,h/2);c.rotate(i*Math.PI/12);c.fillRect(-w*.021,-h/2,w*.042,h*.18);c.restore()}
  return
 }else if(kind==='Line'){c.fillRect(0,0,w,h);return}
 else if(kind==='Triangle'){c.moveTo(w/2,0);c.lineTo(w,h);c.lineTo(0,h)}
 else if(kind==='Diamond'){c.moveTo(w/2,0);c.lineTo(w,h/2);c.lineTo(w/2,h);c.lineTo(0,h/2)}
 else if(kind==='Star'){for(let i=0;i<10;i++){const a=Math.PI*i/5-Math.PI/2,r=i%2?.22:.5;c.lineTo(w/2+w*r*Math.cos(a),h/2+h*r*Math.sin(a))}}
 else if(kind==='Arch'){c.moveTo(0,h);c.lineTo(0,w/2);c.ellipse(w/2,Math.min(w/2,h/2),w/2,Math.min(w/2,h/2),0,Math.PI,2*Math.PI);c.lineTo(w,h)}
 else c.roundRect(0,0,w,h,clamp(e.radius||0,0,Math.min(w,h)/2))
 c.closePath();c.fill()
}
function paintPhoto(c,e){
 const {w,h}=e,i=getPhoto(e.src)
 if(!i.naturalWidth){c.fillStyle='#d6dbea';c.fillRect(0,0,w,h);return}
 c.beginPath();c.roundRect(0,0,w,h,clamp(e.radius||0,0,Math.min(w,h)/2));c.clip()
 const scale=(e.fit==='contain'?Math.min:Math.max)(w/i.naturalWidth,h/i.naturalHeight)*(e.zoom||1)
 const iw=i.naturalWidth*scale,ih=i.naturalHeight*scale
 c.drawImage(i,(w-iw)*e.focusX/100,(h-ih)*e.focusY/100,iw,ih)
}
function money(n,cur){return cur+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function getTotal(e){return e.rows.reduce((sum,r)=>sum+Math.round(r[1]*r[2]*100),0)/100}
function paintTable(c,e){
 const {w,h,rows,color,currency}=e
 const rh=h/(rows.length+2),sz=Math.min(rh*.31,w*.028)
 const draw=(s,x,y,width,align='left',bold=false,fill=ink,size=sz)=>{
  c.fillStyle=fill;c.textAlign=align;c.font=(bold?'700 ':'400 ')+size+'px "DM Sans",sans-serif'
  c.fillText(s,x,y,width)
 }
 c.textBaseline='middle'
 c.fillStyle=color;c.fillRect(0,0,w,rh)
 const pos=[.025,.56,.75,.974],widths=[.43,.08,.16,.2]
 const print=(items,i)=>items.forEach((s,j)=>draw(s,w*pos[j],(i+.5)*rh,w*widths[j],j?'right':'left',!i,i?ink:white))
 print(['Description','Qty','Rate','Amount'],0)
 rows.forEach(([name,qty,price],i)=>{
  c.fillStyle=i%2?'#f6f7fa':'#ffffff';c.fillRect(0,(i+1)*rh,w,rh)
  print([name,qty,money(price,currency),money(qty*price,currency)],i+1)
  c.fillStyle='#d9dce2';c.fillRect(0,(i+2)*rh-1,w,1)
 })
 draw('Total',w*.6,h-rh/2,w*.25,'right',true,color,sz*1.16)
 draw(money(getTotal(e),currency),w*.974,h-rh/2,w*.31,'right',true,color,sz*1.16)
}
function dtWrapLines(c,text,maxW,maxLines){
 const raw=String(text||'').trim()
 if(!raw)return []
 const paras=raw.split(/\n+/)
 const lines=[]
 for(const p of paras){
  const words=p.split(/\s+/).filter(Boolean)
  if(!words.length)continue
  let line=words[0]
  for(let k=1;k<words.length;k++){
   const test=line+' '+words[k]
   if(c.measureText(test).width<=maxW){line=test}
   else{lines.push(line);line=words[k]}
  }
  lines.push(line)
 }
 if(maxLines&&lines.length>maxLines){
  const out=lines.slice(0,maxLines)
  let last=out[maxLines-1]
  while(last.length>3&&c.measureText(last+'…').width>maxW)last=last.slice(0,-1)
  out[maxLines-1]=last+'…'
  return out
 }
 return lines
}
function paintDataTable(c,e){
 const {w,h,columns,rows,color,title,meta}=e
 const hasMeta=meta&&(meta.source||meta.date||meta.sampleId||meta.conditions||meta.status)
 const titleH=title?34:0
 const metaH=hasMeta?28:0
 const hasUnits=columns.some(col=>dedupeUnit(col.label,col.unit)!=='')
 const useWrap=!!e.wrap
 const headH=hasUnits?44:(useWrap?40:32)
 const bodyH=Math.max(24,h-titleH-headH-metaH)
 const rh=bodyH/Math.max(1,rows.length)
 const sz=useWrap
  ? clamp(Math.min(rh*.22,w/(Math.max(3,columns.length)*9.2)),9.5,11.5)
  : clamp(Math.min(rh*.34,w/(Math.max(3,columns.length)*8.5)),9.5,14)
 // Compute column widths & x offsets (proportional when e.colWeights supplied)
 const weights=(Array.isArray(e.colWeights)&&e.colWeights.length===columns.length)
  ? e.colWeights.map(v=>Math.max(0.4,Number(v)||1))
  : columns.map(()=>1)
 const totalW=weights.reduce((s,v)=>s+v,0)||1
 const colWs=weights.map(wt=>(wt/totalW)*w)
 const colXs=[]
 let accX=0
 colWs.forEach(cw=>{colXs.push(accX);accX+=cw})
 // Outer clean card
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h)
 c.strokeStyle='#d9dce2';c.lineWidth=1;c.strokeRect(.5,.5,w-1,h-1)
 // Title & status badge
 let y=0
 if(title){
  c.fillStyle='#f8f5ed';c.fillRect(0,0,w,titleH)
  c.textBaseline='middle';c.textAlign='left';c.fillStyle=color
  c.font='700 '+clamp(sz+2.5,11.5,16)+'px "DM Sans",sans-serif'
  c.fillText(title,12,titleH/2,w-120)
  if(meta?.status){
   const badgeW=88,bx=w-badgeW-10,by=6
   const bg=meta.status==='Measured'?'#e7efe9':meta.status==='Estimate'?'#f7f1e3':'#f0f2f5'
   const fg=meta.status==='Measured'?'#173d33':meta.status==='Estimate'?'#8a6219':'#245668'
   c.fillStyle=bg;c.beginPath();c.roundRect(bx,by,badgeW,22,11);c.fill()
   c.fillStyle=fg;c.textAlign='center';c.font='700 9.5px "DM Sans",sans-serif'
   c.fillText(meta.status.toUpperCase(),bx+badgeW/2,by+11,badgeW-8)
  }
  y+=titleH
 }
 // Header row
 c.fillStyle=color;c.fillRect(0,y,w,headH)
 c.textBaseline='middle'
 columns.forEach((col,j)=>{
  const cw=colWs[j],x=colXs[j]+8,maxW=Math.max(20,cw-16)
  c.fillStyle='#ffffff';c.textAlign='left'
  c.font='700 '+sz+'px "DM Sans",sans-serif'
  const hasColUnit=dedupeUnit(col.label,col.unit)!==''
  const lbl=col.label||('Col '+(j+1))
  if(useWrap&&!hasUnits){
   const lines=dtWrapLines(c,lbl,maxW,2)
   const lh=sz*1.2,sy=y+headH/2-((lines.length-1)*lh)/2
   lines.forEach((ln,li)=>c.fillText(ln,x,sy+li*lh,maxW))
  }else{
   c.fillText(lbl,x,y+(hasUnits&&hasColUnit?headH*.36:headH*.5),maxW)
   const u=dedupeUnit(col.label,col.unit)
   if(hasUnits&&u){
    c.fillStyle='#dfe8e3';c.font='400 '+Math.max(9,sz-2)+'px "DM Sans",sans-serif'
    c.fillText('('+u+')',x,y+headH*.72,maxW)
   }
  }
 })
 y+=headH
 // Data rows (blank stays blank, "0" renders as "0"!)
 rows.forEach((r,i)=>{
  c.fillStyle=i%2?'#f6f7fa':'#ffffff';c.fillRect(0,y+i*rh,w,rh)
  columns.forEach((_,j)=>{
   const cw=colWs[j],cx=colXs[j],maxW=Math.max(20,cw-14)
   const val=r[j]===undefined||r[j]===null?'':String(r[j])
   const isNum=val.trim()!==''&&Number.isFinite(Number(val.replace(/,/g,'')))
   c.fillStyle=ink
   c.font=(useWrap&&j===0?'600 ':'400 ')+sz+'px "DM Sans",sans-serif'
   if(useWrap&&!isNum){
    const lh=sz*1.26,maxLines=Math.max(1,Math.floor((rh-8)/lh))
    const lines=dtWrapLines(c,val,maxW,maxLines)
    if(lines.length){
     c.textAlign='left'
     const sy=y+i*rh+rh/2-((lines.length-1)*lh)/2
     lines.forEach((ln,li)=>c.fillText(ln,cx+7,sy+li*lh,maxW))
    }
   }else{
    c.textAlign=isNum?'right':'left'
    const tx=isNum?cx+cw-8:cx+8
    c.fillText(val,tx,y+(i+.5)*rh,Math.max(20,cw-16))
   }
   if(useWrap&&j>0){
    c.fillStyle='#e8eaef';c.fillRect(cx,y+i*rh,1,rh)
   }
  })
  c.fillStyle='#e2e5ea';c.fillRect(0,y+(i+1)*rh-1,w,1)
 })
 // Metadata footer
 if(hasMeta){
  const my=h-metaH
  c.fillStyle='#f8f5ed';c.fillRect(0,my,w,metaH)
  c.fillStyle='#dfd9ca';c.fillRect(0,my,w,1)
  const parts=[]
  if(meta.sampleId)parts.push('Sample: '+meta.sampleId)
  if(meta.conditions)parts.push('Cond.: '+meta.conditions)
  if(meta.source)parts.push('Source: '+meta.source)
  if(meta.date)parts.push('Date: '+meta.date)
  c.fillStyle='#5d665e';c.textAlign='left';c.font='400 '+clamp(sz-2,9,11)+'px "DM Sans",sans-serif'
  c.fillText(parts.join('  ·  ')||'No metadata entered',12,my+metaH/2,w-24)
 }
}
function paintBrokenChart(c,e,reason){
 const {w,h}=e
 c.fillStyle='#fcf6e9';c.fillRect(0,0,w,h)
 c.strokeStyle='#d25b32';c.lineWidth=2;c.setLineDash([6,5]);c.strokeRect(1,1,w-2,h-2);c.setLineDash([])
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#b84b26';c.font='700 '+clamp(w*.03,12,18)+'px "DM Sans",sans-serif'
 c.fillText('Chart link unavailable',w/2,h/2-14,w-40)
 c.fillStyle='#5d665e';c.font='400 '+clamp(w*.022,10,13)+'px "DM Sans",sans-serif'
 c.fillText(reason||'Double-click to reconnect this chart to a table.',w/2,h/2+14,w-40)
}
function paintChart(c,e,docRef,opts={}){
 const {w,h,palette,color}=e
 // Resolve linked chart directly from table (live updates everywhere!)
 if(e.link&&e.link.tableId){
  const res=resolveChartSeries(docRef,e)
  if(!res.ok){
   // Never render editor reconnect/recovery prompts onto exported client PDFs/images.
   if(opts&&opts.forExport)return
   paintBrokenChart(c,e,res.reason)
   return
  }
  paintLinkedChart(c,e,res)
  return
 }
 // Static chart mode (backward compatible with all existing templates)
 const data=e.data||[]
 if(!data.length)return
 if(e.kind==='Line'){
  const labels=data.map(d=>String(d[0]))
  const values=data.map(d=>parseStrictNumber(d[1]))
  paintLinkedChart(c,e,{labels,series:[{name:e.title||'Value',unit:e.unit||'',color:palette?.[0]||color,values}]})
  return
 }
 const sum=data.reduce((n,d)=>n+(Number(d[1])||0),0),max=Math.max(1,...data.map(d=>Number(d[1])||0))
 const rh=h/data.length,sz=Math.min(w*.037,rh*.32)
 c.font='700 '+sz+'px "DM Sans", sans-serif'
 c.textBaseline='middle'
 const donut=e.kind==='Donut'
 if(donut){
  const radius=Math.min(h*.435,w*.22)
  let a=-Math.PI/2
  for(const [i,[name,n]] of data.entries()){
   const b=a+(sum?n/sum:1/data.length)*Math.PI*2
   c.strokeStyle=palette[i%palette.length];c.lineWidth=radius*.34;c.beginPath();c.arc(radius*1.2,h/2,radius*.79,a,b);c.stroke();a=b
  }
  c.textAlign='center';c.fillStyle=color;c.fillText(round(sum,2),radius*1.2,h/2,radius);c.textAlign='left'
 }
 data.forEach(([name,n],i)=>{
  const y=(i+.5)*rh,swatch=palette[i%palette.length]
  c.fillStyle=color
  if(donut){
   c.fillText(name,w*.56,y,w*.25)
   c.fillStyle=swatch;c.beginPath();c.arc(w*.52,y,sz*.32,0,Math.PI*2);c.fill()
  }else{
   c.fillText(name,0,y,w*.26)
   c.fillStyle='#a8a8a825';c.fillRect(w*.28,y-rh*.24,w*.55,rh*.48)
   c.fillStyle=swatch;c.fillRect(w*.28,y-rh*.24,w*.55*(Number(n)||0)/max,rh*.48)
  }
  c.fillStyle=color;c.textAlign='right';c.fillText(n,w*.99,y,w*.15);c.textAlign='left'
 })
}
function paintLinkedChart(c,e,res){
 const {w,h,color}=e
 const {labels,series}=res
 const allNums=series.flatMap(s=>s.values).filter(v=>v!==null)
 const hasData=allNums.length>0
 const minRaw=hasData?Math.min(0,...allNums):0
 const maxRaw=hasData?Math.max(...allNums):1
 const span=maxRaw-minRaw||1
 const yMin=minRaw
 const yMax=maxRaw===minRaw?maxRaw+1:maxRaw
 const titleH=e.title?28:0
 const legendH=series.length>1||(series[0]?.unit)?26:12
 const padL=54,padR=22,padT=titleH+legendH+12,padB=38
 const pw=Math.max(40,w-padL-padR),ph=Math.max(40,h-padT-padB)
 // Clean white card backing for legibility in editor & PDF
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h)
 c.strokeStyle='#e0dcd2';c.lineWidth=1;c.strokeRect(.5,.5,w-1,h-1)
 c.textBaseline='middle'
 if(e.title){
  c.fillStyle=color;c.textAlign='left';c.font='700 '+clamp(w*.026,12,17)+'px "DM Sans",sans-serif'
  c.fillText(e.title,14,titleH/2+4,w-28)
 }
 // Legend (series names + units)
 let lx=14
 const ly=titleH+14
 c.font='600 '+clamp(w*.019,10,12)+'px "DM Sans",sans-serif'
 series.forEach(s=>{
  const text=s.name+(s.unit?' ('+s.unit+')':'')
  c.fillStyle=s.color;c.fillRect(lx,ly-5,10,10)
  c.fillStyle=ink;c.textAlign='left';c.fillText(text,lx+14,ly,w*.4)
  lx+=Math.min(w*.45,c.measureText(text).width+32)
 })
 // Horizontal gridlines & Y ticks
 const ticks=4
 c.font='400 10px "DM Sans",sans-serif'
 for(let t=0;t<=ticks;t++){
  const val=yMin+(yMax-yMin)*(t/ticks)
  const gy=padT+ph-ph*(t/ticks)
  c.strokeStyle=t===0?'#8d9590':'#e6e8ec';c.lineWidth=t===0?1.2:1
  c.beginPath();c.moveTo(padL,gy);c.lineTo(padL+pw,gy);c.stroke()
  c.fillStyle='#5d665e';c.textAlign='right'
  c.fillText(round(val,2),padL-8,gy)
 }
 const yPos=v=>padT+ph-((v-yMin)/(yMax-yMin||1))*ph
 const zeroY=yPos(0)
 if(!hasData){
  c.fillStyle='#7d776a';c.textAlign='center';c.font='500 13px "DM Sans",sans-serif'
  c.fillText('No numeric measurements entered yet (blank cells stay unplotted)',padL+pw/2,padT+ph/2,pw-16)
  return
 }
 const nCats=Math.max(1,labels.length)
 if(e.kind==='Line'){
  const xPos=i=>nCats===1?padL+pw/2:padL+(pw*i/(nCats-1))
  // X labels
  c.fillStyle='#4a504b';c.textAlign='center';c.font='400 10px "DM Sans",sans-serif'
  labels.forEach((lbl,i)=>c.fillText(lbl,xPos(i),padT+ph+18,Math.max(36,pw/nCats)))
  // Lines break cleanly on null (blank) and plot exact 0!
  series.forEach(s=>{
   c.strokeStyle=s.color;c.lineWidth=2.4;c.beginPath()
   let started=false
   s.values.forEach((v,i)=>{
    if(v===null){started=false;return}
    const px=xPos(i),py=yPos(v)
    if(!started){c.moveTo(px,py);started=true}else c.lineTo(px,py)
   })
   c.stroke()
   s.values.forEach((v,i)=>{
    if(v===null)return
    const px=xPos(i),py=yPos(v)
    c.fillStyle=s.color;c.beginPath();c.arc(px,py,4.2,0,Math.PI*2);c.fill()
    c.fillStyle='#ffffff';c.beginPath();c.arc(px,py,1.8,0,Math.PI*2);c.fill()
    c.fillStyle=ink;c.textAlign='center';c.font='600 9.5px "DM Sans",sans-serif'
    c.fillText(round(v,2),px,py-11)
   })
  })
 }else if(e.kind==='Donut'){
  const s=series[0]
  const pairs=labels.map((l,i)=>[l,s.values[i]]).filter(([,v])=>v!==null&&v>=0)
  const sum=pairs.reduce((acc,[,v])=>acc+v,0)
  const cx=padL+pw*.32,cy=padT+ph/2,r=Math.min(pw*.26,ph*.44)
  let a=-Math.PI/2
  pairs.forEach(([l,v],i)=>{
   const b=a+(sum?v/sum:1/Math.max(1,pairs.length))*Math.PI*2
   c.strokeStyle=(e.palette||NPF_SERIES_COLORS)[i%NPF_SERIES_COLORS.length];c.lineWidth=r*.36
   c.beginPath();c.arc(cx,cy,r*.78,a,b);c.stroke();a=b
  })
  c.textAlign='center';c.fillStyle=color;c.font='700 16px "DM Sans",sans-serif';c.fillText(round(sum,2),cx,cy)
  pairs.forEach(([l,v],i)=>{
   const ry=padT+18+i*Math.min(26,ph/Math.max(1,pairs.length))
   c.fillStyle=(e.palette||NPF_SERIES_COLORS)[i%NPF_SERIES_COLORS.length]
   c.fillRect(padL+pw*.64,ry-4,9,9)
   c.fillStyle=ink;c.textAlign='left';c.font='500 11px "DM Sans",sans-serif'
   c.fillText(l+': '+round(v,2)+(s.unit?' '+s.unit:''),padL+pw*.64+14,ry,pw*.35)
  })
 }else{
  // Grouped / single Bars — blank unplotted, exact 0 plotted as crisp baseline mark!
  const groupW=pw/nCats
  const barGap=4
  const bw=Math.max(6,Math.min(44,(groupW*0.72-barGap*(series.length-1))/series.length))
  const totalGrp=series.length*bw+(series.length-1)*barGap
  labels.forEach((lbl,i)=>{
   const gx=padL+i*groupW+(groupW-totalGrp)/2
   c.fillStyle='#4a504b';c.textAlign='center';c.font='400 10px "DM Sans",sans-serif'
   c.fillText(lbl,padL+i*groupW+groupW/2,padT+ph+18,groupW-4)
   series.forEach((s,si)=>{
    const v=s.values[i]
    if(v===null)return // Blank cell stays unplotted!
    const bx=gx+si*(bw+barGap)
    const py=yPos(v)
    const top=Math.min(py,zeroY)
    const bh=Math.max(v===0?2.5:1.5,Math.abs(zeroY-py))
    c.fillStyle=s.color
    c.fillRect(bx,v===0?zeroY-2.5:top,bw,bh)
    c.fillStyle=ink;c.textAlign='center';c.font='600 9.5px "DM Sans",sans-serif'
    c.fillText(round(v,2),bx+bw/2,(v>=0?Math.min(py,zeroY)-9:Math.max(py,zeroY)+11))
   })
  })
 }
}
function paint(canvas,doc,p,res=1,opts={}){
 const w=Math.max(1,Math.round(doc.w*res)),h=Math.max(1,Math.round(doc.h*res))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const c=canvas.getContext('2d')
 c.setTransform(w/doc.w,0,0,h/doc.h,0,0)
 c.fillStyle=p.bg;c.fillRect(0,0,doc.w,doc.h)
 for(const e of p.items){
  if(e.type==='text')layout(e)
  c.save();c.translate(e.x+e.w/2,e.y+e.h/2);c.rotate(rad(e.angle));c.translate(-e.w/2,-e.h/2)
  c.globalAlpha=e.opacity
  if(e.type==='text')paintText(c,e)
  if(e.type==='image')paintPhoto(c,e)
  if(e.type==='table')paintTable(c,e)
  if(e.type==='datatable')paintDataTable(c,e)
  if(e.type==='shape')paintShape(c,e)
  if(e.type==='chart')paintChart(c,e,doc,opts)
  c.restore()
 }
}
