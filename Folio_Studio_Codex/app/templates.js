// A design consists of a page size and an ordered list of independently editable layers.
// Core model helpers kept 100% compatible with older Folio Studio .folio files.
const uid=()=>crypto.randomUUID?.() || Math.random().toString(36).slice(2)+Date.now().toString(36)
const sizes={Proposals:[850,1100],Portfolios:[850,1100],'Research & Planning':[850,1100],'Recipes & Formulation':[850,1100],'Testing & Specs':[850,1100],'Safety & Compliance':[850,1100],'Launch & Pitch':[850,1100],Slides:[1600,900],Infographics:[900,1500],Social:[1080,1080]}
const photos={coast:'Mediterranean coast',cafe:'Terrace café',hills:'Tuscan hills',architecture:'Modern architecture',portrait:'Portrait',citrus:'Oranges',sculpture:'Glass sculpture'}
const fonts=['DM Sans','Inter','Lora','Playfair Display','Cormorant Garamond','DM Mono','Georgia','Arial']
const ink='#152e3a',blue='#245668',sand='#fcf6e9',orange='#d25b32',white='#ffffff',pine='#173d33',violet='#6344d6',black='#181922'
const obj=(type,x,y,w,h,extra={})=>({id:uid(),type,x,y,w,h,angle:0,opacity:1,locked:false,...extra})
const txt=(text,x,y,w,size,color=ink,font='DM Sans',more={})=>obj('text',x,y,w,Math.ceil(size*1.24),{text,size,color,font,align:'left',bold:false,italic:false,spacing:0,line:1.23,...more})
const pic=(src,x,y,w,h,more={})=>obj('image',x,y,w,h,{src,fit:'cover',radius:0,focusX:50,focusY:50,...more})
const shape=(kind,x,y,w,h,color,more={})=>obj('shape',x,y,w,h,{kind,color,radius:0,...more})
const box=(x,y,w,h,color,more)=>shape('Rectangle',x,y,w,h,color,more)
const rule=(x,y,w,color=ink,h=2)=>box(x,y,w,h,color)
const label=(text,x,y,w,size=22,color=ink)=>txt(text,x,y,w,size,color,'DM Sans',{bold:true,spacing:size*.13})
const head=(text,x,y,w,size,color=ink,italic=false)=>txt(text,x,y,w,size,color,'Lora',{italic,spacing:-size*.052,line:1.12})
const bold=(text,x,y,w,size,color=ink,more={})=>txt(text,x,y,w,size,color,'DM Sans',{bold:true,spacing:-size*.045,...more})
const page=(bg,...items)=>({id:uid(),bg,items})
const chart=(kind,data,x,y,w,h,color=ink,palette=[violet,'#f7ab70','#3da494','#708ad7'])=>obj('chart',x,y,w,h,{kind,data,color,palette})
const priceTable=(rows,x,y,w,h,color=pine,currency='$')=>obj('table',x,y,w,h,{rows,color,currency})
const make=(name,type,pages,preview=0)=>({id:uid(),name,type,w:sizes[type][0],h:sizes[type][1],pages,preview})
const templates=[]
const add=(title,category,build)=>templates.push({title,category,build})
