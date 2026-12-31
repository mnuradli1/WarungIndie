// The page is also playable outside the catalog. No parent access beyond
// the small game protocol. Origins must agree even when sources are nested.
import {applyMix} from './audio.js'
const game='saksi-warung'
// Chromium exposes file:// via Location but dispatches a null origin.
const offline=location.protocol==='file:'
export function send(type,data={}){
 if(parent===window)return
 parent.postMessage({type:'gg:'+type,game,...data},offline||location.origin==='null'?'*':location.origin)
}
export function connect(snapshot){
 window.addEventListener('message',e=>{
  if(e.source!==parent||window===parent||e.data?.type!=='gg:mix')return
  if(offline?!['null','file://'].includes(e.origin):!location.origin||location.origin==='null'||e.origin!==location.origin)return
  applyMix(e.data)
 })
 window.ggDrawReplay=(ctx,w,h)=>{
  if(!ctx||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return
  compose(ctx,w,h,snapshot())
 }
 send('ready')
}
const yellow='#ffd32e',cream='#fff1d0',ink='#071b23'
function fill(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(x,y,w,h)
}
function title(c,str,x,y,size,width,color=cream,align='center',font='BC'){
 c.fillStyle=color;c.font=size+'px '+font+',Arial,sans-serif'
 c.textAlign=align;c.textBaseline='middle'
 c.fillText(str,x,y,width)
}
function contain(c,img,x,y,w,h){
 if(!img?.height||!img.width)return
 const s=Math.min(w/img.width,h/img.height),iw=s*img.width,ih=s*img.height
 c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)
}
function board(c,items,sketches){
 // Render only the player's chosen links. Hidden answers stay hidden.
 fill(c,0,0,960,540,'#552e1b')
 for(let i=0;i<33;i++)fill(c,0,i*17,960,1,'#170e0b70')
 for(const i of [0,1,2,3]){
  const x=i%2?694:266,y=i<2?136:404
  c.save();c.translate(x,y);c.rotate(i%2?-.055:.04)
  fill(c,-164,-72,344,168,ink);fill(c,-174,-83,344,166,cream)
  const hasArt=!!items[i][1]&&!!sketches?.[i]
  if(hasArt)contain(c,sketches[i],-161,-65,108,116)
  title(c,items[i][0],hasArt?53:0,-24,37,hasArt?207:302,'#853527')
  title(c,items[i][1]||'…',hasArt?53:0,24,44,hasArt?207:308,ink)
  c.restore()
  const pinY=y+(i<2?64:-62)
  c.beginPath();c.moveTo(x,pinY);c.lineTo(480,270)
  c.lineWidth=9;c.strokeStyle=items[i][1]?'#fb4931':'#ad967c';c.stroke()
  c.beginPath();c.arc(x,pinY,12,0,Math.PI*2);c.fillStyle='#b71910';c.fill()
 }
 c.beginPath();c.arc(480,270,81,0,Math.PI*2);c.fillStyle=yellow;c.fill()
 title(c,'LUNAS?',480,270,46,135,ink,'center','Bangers')
}
// In a vertical recording, keep both clips at full width and let every
// board entry use a separate slip. Draw only existing game resources.
function paper(c,str,x,y,max){
 const size=29
 c.font=size+'px BC,Arial,sans-serif'
 const parts=[]
 let line=''
 for(const word of str.split(/\s+/)){
  const row=line?line+' '+word:word
  if(line&&c.measureText(row).width>max&&parts.length<2){parts.push(line);line=word}
  else line=row
 }
 parts.push(line)
 const h=32*parts.length+24
 fill(c,x-max/2-12,y-h/2+4,max+32,h,ink)
 fill(c,x-max/2-16,y-h/2,max+32,h,cream)
 parts.forEach((s,i)=>title(c,s,x,y+32*(i-.5*(parts.length-1)),size,max,ink))
 return h
}
function verticalBoard(c,items,sketches,y,h){
 const step=h/4,half=(step-13)/2
 fill(c,0,y,540,h,'#65351f')
 for(let a=3;a<h;a+=15)fill(c,0,y+a,540,1,'#3a1c12')
 for(let i=0;i<4;i++){
  const main=items[i][1],x=i%2?293:247,cy=y+(i+.5)*step
  const pinX=i%2?86:454
  c.save();c.translate(x,cy);c.rotate(i%2?-.018:.018)
  fill(c,-219,5-half,444,2*half,ink)
  fill(c,-222,-half,444,2*half,cream)
  if(main)contain(c,sketches[i],-182,-half+2,133,2*half-4)
  const center=main?61:0
  title(c,items[i][0],center,-half*.42,26,245,'#83331e')
  title(c,main||'…',center,half*.34,34,247,ink)
  c.restore()
  const lastX=i%2?454:86
  if(i){
   c.beginPath();c.moveTo(lastX,cy-step)
   c.lineTo(lastX,cy-step/2);c.lineTo(pinX,cy-step/2);c.lineTo(pinX,cy)
   c.lineWidth=5;c.strokeStyle=main&&items[i-1][1]?'#ff4533':'#bbb190';c.stroke()
  }
  c.beginPath();c.arc(pinX,cy,12,0,Math.PI*2)
  c.fillStyle=main?'#db3223':'#b79668';c.fill()
 }
}
function upright(c,w,h,state){
 const {frame,pair,items,label,action,home}=state
 c.scale(w/540,w/540)
 const H=h*540/w
 const top=(H-Math.min(1030,H))/2,bottom=H-top
 const mast=H>=660?56:0
 if(mast){
  fill(c,0,top,540,mast,ink)
  title(c,'SAKSI WARUNG',19,top+30,38,335,yellow,'left','Bangers')
  title(c,'KAMPUNG APES  /  RT 11',519,top+30,20,208,cream,'right')
 }
 const headY=top+mast
 fill(c,0,headY,540,46,'#143e42')
 fill(c,16,headY+13,15,20,'#ff5137')
 title(c,label,46,headY+24,29,478,cream,'left')
 const y=headY+46
 const capH=action?((pair||items)?82:128):0
 const room=bottom-y-capH
 if(home){
  fill(c,0,y,540,room,'#11333e')
  c.save();c.translate(270,y+room/2);c.rotate(-.045)
  title(c,'SAKSI',0,-65,118,465,cream,'center','Bangers')
  title(c,'WARUNG',0,52,140,470,yellow,'center','Bangers')
  c.restore()
 }else if(items)verticalBoard(c,items,state.sketches,y+6,room-12)
 else if(pair?.length===2){
  const height=Math.min(room*.5,349)
  const sy=y+(room-2*height)/2
  for(let i=0;i<2;i++){
   const ty=sy+i*height
   fill(c,0,ty,540,33,ink)
   title(c,'AB'[i]+'   /   '+state.cameras[i],16,ty+17,24,508,yellow,'left')
   contain(c,pair[i],0,ty+34,540,height-36)
  }
 }else{
  const extra=Math.max(0,room-304)
  const filmY=y+extra*.42
  const frameH=Math.min(room,304)
  if(state.clock&&extra>105)title(c,state.clock,270,y+extra*.22,43,405,yellow)
  fill(c,0,filmY-4,540,frameH+8,ink)
  contain(c,frame,0,filmY,540,frameH)
  if(state.clock&&extra>105){
   const band=filmY+frameH+28
   fill(c,20,band,500,5,cream)
   for(let i=0;i<=18;i++)fill(c,20+i*27.7,band-5,2,i%3?8:13,cream)
   fill(c,20,band,Math.min(500,Math.max(0,state.at/18*500)),5,yellow)
   fill(c,14+state.at/18*500,band-8,12,22,yellow)
  }
 }
 if(action){
  const mid=bottom-capH*.5
  const pos=items||pair||home?mid:mid-Math.max(0,room-304)*.25
  paper(c,action,270,pos,466)
 }
}
function compose(c,w,h,state){
 c.save()
 try{
  fill(c,0,0,w,h,ink)
  const backdrop=state.home?null:state.pair?.[0]||state.frame
  if(!state.items&&backdrop?.width&&backdrop.height&&Math.abs(w/h-16/9)>.05){
   const ratio=Math.max(w/backdrop.width,h/backdrop.height)
   const bw=backdrop.width*ratio,bh=backdrop.height*ratio
   c.drawImage(backdrop,(w-bw)*.5,(h-bh)*.5,bw,bh)
   fill(c,0,0,w,h,'#041922cb')
  }
  if(h>=w*.97){upright(c,w,h,state);return}
  const unit=Math.min(w/960,h/540),space=h/unit
  const tall=space>=695
  c.translate((w-unit*960)/2,(h-unit*540)/2);c.scale(unit,unit)
  const {frame,pair,items,label,action,home}=state
  if(home){
   fill(c,0,0,960,540,'#103843')
   for(let i=0;i<16;i++)fill(c,20,i*38,930,2,'#092027')
   c.save();c.rotate(-.045)
   title(c,'SAKSI',458,202,155,810,cream,'center','Bangers')
   title(c,'WARUNG',466,349,196,850,yellow,'center','Bangers');c.restore()
  }else if(items)board(c,items,state.sketches)
  else if(pair?.length===2){
   contain(c,pair[0],0,0,474,540);contain(c,pair[1],486,0,474,540)
   title(c,'A   /   '+state.cameras[0],238,104,38,434,yellow);title(c,'B   /   '+state.cameras[1],718,104,38,434,yellow)
  }else contain(c,frame,0,0,960,540)
  const top=tall?-62:0,bottom=tall?540:477
  fill(c,0,top,960,54,'#06171ee6')
  fill(c,13,top+13,21,25,'#f6512b')
  title(c,label,51,top+29,36,882,yellow,'left')
  if(action){
   fill(c,0,bottom,960,64,'#06171ee8')
   title(c,action,480,bottom+32,40,915)
  }
 }finally{c.restore()}
}
