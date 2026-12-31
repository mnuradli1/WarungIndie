// Each live photo owns exactly one URL. The album owns at most five, the
// story at most two, and each gallery can keep one derived print for saving.
export function release(p){
  if(!p?.url)return
  URL.revokeObjectURL(p.url)
  p.url=''
}

export function makePrint(canvas,meta){
  // toBlob snapshots the backing store at this call, before the first cut.
  const width=canvas.width,height=canvas.height
  return new Promise((resolve,reject)=>{
    canvas.toBlob(blob=>{
      if(!blob){reject(new Error('PNG unavailable'));return}
      resolve({...meta,width,height,url:URL.createObjectURL(blob)})
    },'image/png')
  })
}

export function download(p){
  if(!p?.url)return
  const link=document.createElement('a')
  link.href=p.url
  link.download=p.filename
  link.rel='noopener'
  document.body.append(link)
  try{link.click()}finally{link.remove()}
}

export function layout(a,b){
  // All pixels of both images, including when a device rotated in between.
  const pad=Math.max(6,Math.round(.023*Math.min(a.width,a.height,b.width,b.height)))
  const row=a.height+b.height>=a.width+b.width
  const width=(row?a.width+b.width+pad:Math.max(a.width,b.width))+2*pad
  const height=(row?Math.max(a.height,b.height):a.height+b.height+pad)+2*pad
  const pos=[a,b].map((img,i)=>[
    row?pad+(i?a.width+pad:0):Math.floor((width-img.width)*.5),
    row?Math.floor((height-img.height)*.5):pad+(i?a.height+pad:0)
  ])
  return {width,height,pos,pad}
}
export async function comic(items){
  const {width,height,pos,pad}=layout(...items)
  const images=await Promise.all(items.map(async p=>{
    const i=new Image()
    i.src=p.url;await i.decode();return i
  }))
  const a=document.createElement('canvas')
  a.width=width;a.height=height
  const ctx=a.getContext('2d',{alpha:false})
  ctx.fillStyle='#fff2cf';ctx.fillRect(0,0,width,height)
  ctx.fillStyle='#21162a'
  const border=Math.max(2,Math.round(.27*pad))
  for(const [i,[x,y]] of pos.entries()){
    const src=images[i]
    ctx.fillRect(x-border,y-border,src.naturalWidth+2*border,src.naturalHeight+2*border)
    ctx.drawImage(src,x,y)
  }
  try{return await makePrint(a,{title:'Sebelum dan sesudah',filename:'Cekrek-Oyen-dua-panel.png'})}
  finally{a.width=a.height=1}
}
export async function collage(imgs,places,logo,total){
  if(imgs.length!==5)throw Error('Album belum lengkap')
  await Promise.all(imgs.map(i=>i.decode()))
  const a=document.createElement('canvas'),ctx=a.getContext('2d')
  const wide=imgs[0].naturalWidth>imgs[0].naturalHeight
  a.width=wide?1740:1200;a.height=wide?950:1340
  ctx.fillStyle='#082f3c';ctx.fillRect(0,0,a.width,a.height)
  ctx.textAlign='center'
  for(let i=0;i<6;i++){
    const x=i%3,y=Math.floor(i/3),w=a.width/3,h=a.height/2
    ctx.save();ctx.translate((x+.5)*w,(y+.5)*h)
    ctx.rotate((i%2?1:-1)*.039)
    if(i===0){
      ctx.drawImage(logo,-w*.45,-w*.24,w*.9,w*.30)
      ctx.fillStyle='#ffda55';ctx.font='31px Lilita';ctx.fillText('HAJATAN RT 11',0,w*.18)
      ctx.fillStyle='#fff9dd';ctx.font='24px Nunito';ctx.fillText(total,0,w*.27)
    }else{
      const img=imgs[i-1],s=Math.min((w-58)/img.naturalWidth,(h-108)/img.naturalHeight)
      const iw=img.naturalWidth*s,ih=img.naturalHeight*s
      ctx.fillStyle='#fff6db';ctx.fillRect(-iw/2-14,-ih/2-33,iw+28,ih+79)
      ctx.drawImage(img,-iw/2,-ih/2-19,iw,ih)
      ctx.fillStyle='#23192e';ctx.font='30px Lilita';ctx.fillText('0'+i+'  •  '+places[i-1],0,ih/2+24,iw)
    }
    ctx.restore()
  }
  try{return await makePrint(a,{title:'Album hajatan',filename:'Album-Hajatan-RT11.png'})}
  finally{a.width=a.height=1}
}
