import {makePrint} from './prints.js'
import {clamp} from './pose.js'

// Keep the complete sensor image. Speech lives in its own inked strip
// above the photo and points at the actual position of the selected guest.
// All items in a row share a baseline. When the phone rotates mid-tour,
// equalise the row height without cropping a single source edge.
export function sheetLayout(photos,talk=true){
 if(![1,4].includes(photos.length))throw Error('Jumlah panel tidak lengkap')
 const solo=photos.length===1
 const maxArea=solo?2350000:5800000
 const buckets=solo?[photos]:[photos.slice(0,2),photos.slice(2)]
 const rows=buckets.map(items=>({
   items,aspect:items.reduce((n,p)=>n+p.width/p.height,0),
   h:Math.max(...items.map(p=>p.height))
 }))
 const w=Math.max(...rows.map(r=>r.aspect*r.h))
 const h=rows.reduce((sum,r)=>sum+w/r.aspect,0)
 const s=Math.min(1,Math.sqrt(maxArea/((w*1.07)*(h+(talk?.252:.054)*w))))
 const page=Math.round(w*s)
 const pad=Math.max(6,Math.round(page*(solo?.023:.013)))
 const width=page+2*pad+(solo?0:pad)
 const cells=[]
 let base=pad
 for(const row of rows){
   const height=Math.round(page/row.aspect)
   const strip=talk?Math.max(Math.round(76*s),Math.round(Math.min(height*.50,page*(solo?.253:.145)))):0
   let left=pad
   for(const [j,p] of row.items.entries()){
     const last=j===row.items.length-1
     const cw=last?width-pad-left:Math.round(page*p.width/p.height/row.aspect)
     cells.push({x:left,y:base+strip,w:cw,h:height,strip})
     left+=cw+pad
   }
   base+=height+strip+pad
 }
 return {width,height:base,pad,cells}
}

function balloon(c,cell,photo){
 const {x,y,w,strip:h}=cell
 c.save();c.translate(x,y-h)
 c.fillStyle=['#35c4d7','#ff7637','#ffd840','#ea6985'][photo.job]
 c.fillRect(0,0,w,h)
 c.fillStyle='#4423334a'
 const step=Math.max(4,h*.097)
 c.beginPath()
 for(let row=0;row<11;row++){
   const r=step*(.10+.022*row)
   for(let i=(row%2)*.5;i<w/step;i++){
     const x=(i+.1)*step,y=(row+.29)*step
     c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2)
   }
 }
 c.fill()
 const side=clamp(photo.speaker??.5,.094,.906)
 const tail=w*side
 const root=clamp(.66*tail+.17*w,.23*w,.77*w)
 const b=Math.min(h*.153,w*.068)
 const offset=Math.min(.035*w,h*.097),ty=h*.1,by=h*.757
 c.lineWidth=Math.max(2,Math.min(h*.04,w*.012));c.lineJoin='round'
 c.beginPath()
 c.moveTo(w*.48,ty)
 c.bezierCurveTo(w*.94,ty-h*.091,w-offset,ty+.024*h,w-offset,h*.43)
 c.quadraticCurveTo(w-offset,by,root+b,by)
 c.quadraticCurveTo(root,by+h*.113,tail,h*.944)
 c.quadraticCurveTo(root-b*.75,by+h*.124,root-b,by)
 c.bezierCurveTo(offset,by,offset,by-h*.021,offset,h*.43)
 c.quadraticCurveTo(offset,ty-h*.022,w*.48,ty)
 c.closePath()
 c.fillStyle='#23172e';c.translate(h*.018,h*.024);c.fill()
 c.translate(-h*.018,-h*.024);c.fillStyle='#fffce5';c.fill()
 c.strokeStyle='#20172a';c.stroke()
 const ink='#251931'
 c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
 const max=Math.max(36,Math.min(w*.851,w-2.7*offset))
 const font=Math.min(w*.084,h*.282)
 c.font='400 '+font+'px Lilita, sans-serif'
 const measure=s=>c.measureText(s).width
 const words=photo.line.trim().split(' ')
 let lines=[photo.line]
 if(measure(photo.line)>max&&words.length>1){
   let min=Infinity
   for(let j=1;j<words.length;j++){
     const a=words.slice(0,j).join(' '),b=words.slice(j).join(' ')
     const score=Math.max(measure(a),measure(b))
     if(score<min){min=score;lines=[a,b]}
   }
 }
 const size=Math.min(font,font*max/Math.max(...lines.map(measure)))
 c.font='400 '+size+'px Lilita, sans-serif'
 for(const [i,line] of lines.entries())c.fillText(line,w*.50,h*.431+(i-(lines.length-1)/2)*size*1.03,max)
 c.restore()
}

export async function renderSheet(photos,talk){
 const solo=photos.length===1
 if(solo&&!talk)return photos[0]
 const {width,height,pad,cells}=sheetLayout(photos,talk)
 const a=document.createElement('canvas')
 a.width=width;a.height=height
 const ctx=a.getContext('2d',{alpha:false})
 try{
   ctx.fillStyle='#ffeec6';ctx.fillRect(0,0,width,height)
   const border=Math.max(2,Math.round(.32*pad))
   for(const [i,cell] of cells.entries()){
     const {x,y,w,h,strip}=cell,photo=photos[i]
     const src=new Image()
     src.src=photo.url;await src.decode()
     ctx.fillStyle='#201526'
     ctx.fillRect(x-border,y-strip-border,w+2*border,h+strip+2*border)
     if(talk)balloon(ctx,cell,photo)
     ctx.drawImage(src,x,y,w,h)
     src.removeAttribute('src')
   }
   const title=solo?photos[0].title:'Buru Foto'
   const filename='Cekrek-Buru-Foto-'+(solo?photos[0].job+1:'Komik')+(talk?'-dialog':'-bersih')+'.png'
   return await makePrint(a,{title,filename})
 }finally{a.width=a.height=1}
}
