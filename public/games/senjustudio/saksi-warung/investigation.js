import {shots,pose,inspect,verdict,clamp,reasons,riders,step} from './case.js'
import {ticketClues,ticketPose,ticketInspect,ticketVerdict,ticketReasons,events} from './karcis.js'

export const cases=[
 {id:1,title:'Rantang Tertukar',stamp:'19:42:',key:'case',start:3.25,
  shots,pose,inspect,verdict,choices:riders,reasons,mission:'Kejar pembawa rantang tanpa sambal!',
  action:'Kejar ojek',first:'Ketuk gagang yang ditandai Bu Tini.',prompt:'Siapa yang dikejar?',
  next:['Cari rantang itu di pantulan dari meja.','Ikuti rantang sampai ke pintu.','Cocokkan dengan kamera lain.'],
  cues:[[[5.8,'pass']],[[7.56,'tin']],[[9.6,'pass'],[14.42,'tin'],[16.2,'motor']]],
  clips:[[1.8,5.65],[5.93,8.55],[12.88,16.56]],
  movie:[
   [0,2.3,5.75,2.8,'Tanpa sambal. Tandanya karet kuning.'],
   [1,5.85,8.56,3.2,'Kiri di kasir, kanan di kaca. Itu tangan jas hijau.'],
   [2,12.1,16.95,5,'Jas hijau melepasnya. Helm putih yang membawa!']
  ],
  ending:['Ketemu sebelum ngebut!','Si helm putih menoleh. Untung, si helm ungu juga masih di parkiran. Mereka langsung bertukar rantang.','“Syukurlah,” kata Bu Tini. “Pak RT lihat cabai di kalender saja sudah cegukan!”']
 },
 {id:2,title:'Karcis yang Basah',stamp:'20:11:',key:'karcis',start:14.5,
  shots:ticketClues,pose:ticketPose,inspect:ticketInspect,verdict:ticketVerdict,choices:events,reasons:ticketReasons,
  mission:'Siapa titip sebelum padam?',action:'Susun urutan',first:'Ketuk jejak air di antara dua karcis.',prompt:'Mana duluan?',
  next:['Cari dari mana airnya datang.','Kapan tepatnya lampu padam?','Cocokkan bunyi bel dengan sudut meja.'],
  cues:[[[5.2,'paper'],[9,'bell'],[11.6,'paper']],[[5.2,'paper'],[8.25,'pass'],[9,'bell'],[11.6,'paper']],[[5.7,'pass'],[9,'bell']]],
  clips:[[8.56,13.21],[8.15,10.08],[6.05,10.16]],
  movie:[
   [0,4.13,5.94,2.25,'Mila meletakkan Bintang.'],
   [2,6.36,9.43,3.3,'Pak Jo memang tiba sebelum padam.'],
   [1,8.25,9.8,2.65,'Saat bel berbunyi, air menyapu baki.'],
   [0,10.48,13.7,3.6,'Baru setelah itu, Bulan menutup jejak air.']
  ],
  ending:['Buburnya dibagi dua!','Mila menitipkan Bintang saat terang. Pak Jo baru menaruh Bulan setelah lampu padam. Keduanya kebagian bubur terakhir.','“Setengah porsi nggak apa-apa,” kata Pak Jo. “Asal kerupuknya jangan dibagi juga.”']
 }
]
export const gameDuration=18
export const isCamera=i=>Number.isInteger(i)&&i>=0&&i<=2
const isTime=t=>Number.isFinite(t)&&t>=0&&t<=gameDuration
export function initial(chapter){
 return {cam:0,t:chapter.start,got:[false,false,false],finished:false,pins:[],times:[null,null,null],hints:[0,0,0]}
}
// Keep the original storage name and fields for the first case. A valid
// discovery is never invalidated just because the newer metadata is absent.
export function restore(chapter,raw){
 if(!Array.isArray(raw?.got)||raw.got.length!==3)return null
 const data=initial(chapter)
 data.got=raw.got.map(v=>v===true||v===1)
 if(isCamera(raw.cam))data.cam=raw.cam
 if(isTime(raw.t))data.t=raw.t
 data.finished=raw.finished===true&&data.got.every(Boolean)
 data.times=chapter.shots.map((s,i)=>{
  if(!data.got[i])return null
  const t=raw.times?.[i]
  return isTime(t)&&chapter.pose(i,t).evidence?t:s.at
 })
 data.hints=data.hints.map((_,i)=>[1,2,3].includes(raw.hints?.[i])?raw.hints[i]:0)
 if(Array.isArray(raw.pins))for(const pin of raw.pins){
  if(data.pins.length===2)break
  if(!pin||!isTime(pin.t)||!isCamera(pin.cam)||data.pins.some(p=>p.cam===pin.cam))continue
  data.pins.push({cam:pin.cam,t:pin.t})
 }
 return data
}
export function progressStore(driver){
 const cache=new Map(),key='senju.saksi.v2'
 let persistent=true
 function read(k){
  if(cache.has(k))return cache.get(k)
  let raw
  try{raw=driver().getItem(key+k)}catch{persistent=false}
  try{return JSON.parse(raw)}catch{return null}
 }
 function write(k,value){
  cache.set(k,value)
  try{driver().setItem(key+k,JSON.stringify(value))}catch{persistent=false}
 }
 return {read,write,get local(){return persistent}}
}
export function caseFromURL(current,stored){
 const url=new URL(current)
 const v=(url.searchParams.get('kasus')||url.searchParams.get('case')||url.hash.slice(1)).toLowerCase()
 if(['1','01','rantang','rantang-tertukar','kasus-1'].includes(v))return 1
 if(['2','02','karcis','karcis-yang-basah','kasus-2'].includes(v))return 2
 return stored===2?2:1
}
export function focusAt(chapter,cam,t,anchor='a'){
 const p=chapter.pose(cam,t)
 if(chapter.id===3){
  if(cam===0)return [p.actionX+54,p.actionY-55]
  if(cam===1)return [p.a[0],275]
  if(cam===2)return [clamp(p.face[0],235,715),251]
  return [480,260]
 }
 if(chapter.id===2){
  if(cam===0)return [480,283]
  if(cam===1)return t<8.98?[320,297]:[452,344]
  return [545,203]
 }
 if(anchor==='b'&&cam===2&&t>9.52&&t<11.12)return [clamp(p.purple+168,0,960),372]
 const [x,y]=p[anchor==='b'?'b':'a']||p.a
 if(x<-24||x>984)return cam===2?[685,298]:[480,255]
 return [x,y+24]
}
export function cameraPoint(chapter,from,to,t,point){
 // Match the moving item across the reversed mirror. For an unanchored
 // inspection, retain the selected point and mirror the horizontal component.
 if(point?.anchor){
  const [x,y]=focusAt(chapter,to,t,point.anchor)
  return {...point,x,y}
 }
 if(!point)return null
 const reflect=chapter.id===1&&from!==to&&from<2&&to<2
 return {...point,x:reflect?960-point.x:point.x}
}
export function reconstruction(chapter,elapsed,reduce=false){
 let start=0,index=0
 for(const [cam,lo,hi,duration,caption] of chapter.movie){
  if(elapsed<start+duration){
   const f=clamp((elapsed-start)/duration)
   const t=lo+(hi-lo)*f
   let [x,y]=focusAt(chapter,cam,t)
   let zoom=1+Math.sin(Math.PI*f)*.47
   if(chapter.id===3){
    if(cam===0)zoom=1.03+.39*step(f,.16,.65)
    if(cam===2)zoom=1+.42*step(f,.23,.83)
    if(cam===1)zoom=1.03+.52*step(f,.17,.9)
    if(cam===3){
     const close=t<3
     zoom=1+(close?.5:.38)*step(f,.14,.84)
     x=close?660:370;y=close?291:220
    }
   }else if(chapter.id===1){
    if(cam===0)zoom=1+step(f,0,.92)*.73
    if(cam===1)zoom=1.12+Math.sin(f*Math.PI)*.34
   }else{
    if(cam===0){x=index===0?341:504;zoom=index===0?1.4+f*.25:1.25+f*.08}
    if(cam===2){zoom=1.05+.55*step(f,.32,.83);x=551;y=266-61*step(f,.32,.83)}
    if(cam===1){zoom=1.12+.2*f;x=387;y=300}
   }
   return {cam,t,zoom:reduce?1:zoom,fx:x,fy:y,index,f,caption,film:true}
  }
  start+=duration;index++
 }
 return null
}
