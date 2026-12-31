// The entire case, including the innocent actions, is derived from the same
// list of visits. Display order, cosmetic changes and player actions cannot
// change the sequence of events on the tape.
import {clamp,step,mix} from './case.js'
import {initial,restore} from './investigation.js'

export const people=['Iis','Bayu','Darto']
export const jobs=['Koordinator dapur','Penjaga panggung','Bendahara ronda']
export const tokens=['Ikan','Daun','Kilat']
export const claims=['Tarik tisu','Angkat teh','Ambil permen']
export const orders=['Sate','Bakso','Kopi']
export const portions=['12 tusuk','4 mangkuk','6 gelas']
export const descriptions=['sate regu tari','bakso tim voli','kopi pos ronda']
export const titles=['Waktu cap','Orang','Pengakuan','Motif · bebas bon']
export const regions=['Kasir','Meja','Pintu']
export const DEFAULT_SEED='RT11'
export const challengeNames={day:'Tantangan harian',friend:'Tantangan teman',story:'Misi cerita',premium:'Kasus 03'}
export function queryOptions(href){
 const params=new URL(href).searchParams
 const field=k=>params.get(k)??params.get('amp;'+k)??''
 const mode=['day','friend','story'].includes(field('ggMode'))?field('ggMode'):'premium'
 const raw=field('ggSeed')
 const seed=/^[A-Z0-9]{1,12}$/.test(raw)?raw:mode==='premium'?'':DEFAULT_SEED
 const style=field('ggLook')
 const look=['senja','festival'].includes(style)?style:'classic'
 const direct=mode!=='premium'
 const entry=(params.get('kasus')||params.get('case')||new URL(href).hash.slice(1)).toLowerCase()
 return {mode,seed,look,direct,open:direct||['3','03','palsu','saksi-palsu','kasus-3'].includes(entry)}
}
const ids=[0,1,2]
const quantize=n=>Math.round(n*20)/20
const safeId=i=>ids.includes(i)
const ring=(x,y,a,rx,ry)=>((x-a[0])/rx)**2+((y-a[1])/ry)**2<1
export const stampClock=t=>'00:'+String(Math.floor(t)).padStart(2,'0')+','+String(Math.round(t*100)%100).padStart(2,'0')
export function plan(seed=''){
 // Repeatable small integer generator solely for shuffling case materials.
 let n=127
 for(const c of seed||DEFAULT_SEED)n=(Math.imul(n^c.charCodeAt(0),0x01000193)>>>0)
 const roll=k=>{
  n=(n+0x6d2b79f5)>>>0
  let z=n
  z=Math.imul(z^z>>>15,z|1)
  z^=z+Math.imul(z^z>>>7,z|61)
  return ((z^z>>>14)>>>0)%k
 }
 const shuffle=()=>{
  const a=ids.slice()
  for(let i=2;i>0;i--){const j=roll(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 }
 const order=shuffle(),band=shuffle(),debt=shuffle(),claim=shuffle(),columns=shuffle()
 const forged=roll(3),base=11+roll(76)
 const visits=order.map((person,i)=>({
  person,i,num:base+i,at:quantize(3+6*i+(roll(7)-3)*.15),
  band:band[person],debt:debt[person],claim:claim[person],
  action:i===forged?3:claim[person]
 }))
 const fake=visits[forged]
 const matrix=[ids.slice(),shuffle(),shuffle(),shuffle()]
 const receipt=columns.indexOf(fake.debt)
 return {seed,visits,columns,matrix,fake,receipt}
}
export const incident=(world,i)=>world.visits.find(v=>v.person===i)
export const windowAt=t=>clamp(Math.floor(t/6),0,2)
export const receiptX=i=>[233,480,727][i]
export const slipX=i=>[345,499,653][i]
export function actionPose(world,t){
 const v=world.visits[windowAt(t)],d=t-v.at
 const enter=step(d,-1.48,-.75)
 const catchUp=step(d,-.8,-.28)
 const returning=step(d,.28,1)
 const leave=step(d,1.02,1.95)
 const handOn=enter*(1-leave)
 const press=step(d,-.17,0)*(1-step(d,.13,.42))
 const bounce=Math.max(0,d-.13)
 const stampX=slipX(world.receipt)
 const item=[107,806,908,462][v.action]
 const effect=Math.sin(Math.PI*clamp((d+.7)/1.76))
 const travel=catchUp*(1-returning)
 const carry=v.action===0||v.action===2
 const lift=carry?step(d,-.7,.13):effect
 const actionX=v.action===3?mix(462,stampX,travel):item+(v.action===0?62:v.action===2?-152:-84)*lift
 const actionY=v.action===3?357-109*travel+136*press-7*Math.sin(bounce*17)*Math.exp(-bounce*5):372-155*lift
 // Shadow and prop shift with the hand. The clamp keeps the seal from
 // sliding along the counter while in contact with a slip.
 const gripX=mix(1118,actionX+(v.action===1?64:v.action===2?26:0),handOn)
 const gripY=mix(116,actionY-(v.action===3?128:v.action===2?84:64),handOn)-74*Math.sin(enter*Math.PI)-83*Math.sin(leave*Math.PI)
 const band=[gripX+122,gripY+22]
 const prev=step(d,-2.42,-1.03),out=step(d,1.08,2.43)
 const x=496-805*(1-prev)+821*out
 const walk=1-prev+out
 const face=[x+23,222+Math.sin(t*11)*walk*7]
 return {t,d,v,enter,leave,lift,carry,gripX,gripY,band,actionX,actionY,press,handOn,travel,face,walk,effect,
  wet:t>=world.fake.at,printed:t>=world.fake.at+.21,stampX}
}
export function gesture(person,topic,elapsed,reduce=false){
 const raises=['wrist','tested'].includes(topic)
 const t=reduce?1.38:elapsed
 const rise=step(t,.1,.62),idle=reduce?0:Math.sin(t*3.73+person*1.7)
 const jolt=reduce?0:Math.sin(Math.max(t-.09,0)*18)*Math.exp(-Math.max(t-.09,0)*4)
 const lean=topic==='exposed'?-1:topic==='bon'?1:raises?.6:-.45
 const amount=topic==='idle'?0:rise
 const wx=678+41*(1-rise)-22*jolt+idle*2
 const wy=raises?552-219*rise-40*jolt+idle*3:topic==='idle'?720:605-135*rise-27*jolt+idle*6
 return {wx,wy,lean:lean*amount,raises,amount,jolt,idle,t}
}
export function footage(world,cam,t){
 const p=actionPose(world,t),u=t-world.fake.at
 if(cam===0)return {...p,a:[p.actionX,p.actionY-68],b:p.band,
  evidence:u>=-.65-1e-7&&u<=.77+1e-7}
 if(cam===1)return {...p,a:[receiptX(world.receipt),339],evidence:u>=.5-1e-7}
 return {...p,a:p.face,evidence:Math.abs(u)<=1.35+1e-7}
}
export function findProof(world,cam,t,x,y){
 const p=footage(world,cam,t)
 const say=(title,info)=>({title,info,x,y})
 const lock=(a,z,mark=p.a)=>({proof:true,x:a[0],y:a[1],z,mark,anchor:'a'})
 if(cam===0){
  const onBand=ring(x,y,p.band,85,74)
  if(p.evidence&&(onBand||ring(x,y,p.a,130,149)||ring(x,y,[p.gripX,p.gripY],121,85)))
   return lock([p.actionX+57,p.actionY-58],1.55,onBand?p.band:p.a)
  if(x<235&&y>220&&y<375)return say('Gembok masih rapat','Bu Tini memegang kuncinya. Tidak ada yang bisa bayar saat itu.')
  if(p.v.action!==3&&Math.abs(p.d)<1.53)return say('Giliran lain','Tangan ini tidak menekan cap. Periksa giliran lain di Kasir.')
  return say('Cap kayu','Cari saat cap diangkat dan dihentakkan. Ketuk cap atau gelang di tangan itu.')
 }
 if(cam===1){
  if(p.evidence&&Math.abs(x-p.a[0])<=119&&y>146&&y<447)return lock([p.a[0],282],1.43)
  if(!p.evidence)return say('Tinta belum terlihat','Putar hingga tangan terangkat. Periksa bon yang bercap merah.')
  return say('Bon di meja','Ketuk bon yang bertuliskan LUNAS. Hanya satu yang berubah.')
 }
 if(p.evidence&&ring(x,y,p.face,211,208))return lock([p.face[0],252],1.31)
 return p.evidence?say('Satu orang di loket','Ketuk wajah yang terlihat saat cap ditekan.'):
 say('Cek nomor giliran','Cocokkan dengan saat cap jatuh di Kasir. Tiap nomor hanya untuk satu orang.')
}
export function makeChapter(options){
 const w=plan(options.seed)
 const {fake:f}=w,at=f.at
 const slots=w.visits.map(v=>`No. ${v.num} · ${stampClock(v.at)}`)
 const name=people[f.person],bill=orders[f.debt]
 const mark=tokens[f.band]
 const shots=[
  {name:'Kasir',at,range:[quantize(at-.65),quantize(at+.75)],short:'Cap',
   tips:['Amati cap kayu di depan kotak kas. Tangan datang tiga kali.',`Putar sekitar detik ${Math.floor(at-1)}–${Math.ceil(at+1)}. Amati gelang orang yang menekan cap.`,'Ketuk cap atau gelang, lalu cocokkan lambangnya.'],
   ask:'Lambang gelang pengecap?',options:tokens,right:f.band,
   correction:'Perhatikan bentuk, bukan warna. Periksa lagi pergelangannya.',
   title:'Gelang di Kasir',fact:`No. ${f.num} · ${stampClock(at)}. Gelang ${mark} terlihat saat cap menekan bon.`},
  {name:'Meja',at:quantize(at+.95),range:[quantize(at+.5),18],short:'Bon',
   tips:['Pilih Meja. Perhatikan tiga tagihan.','Lihat tiga detik terakhir. Cari bekas tinta merah.','Ketuk kertas yang mendapat cap LUNAS.'],
   ask:'Bon apa yang dicap?',options:orders,right:f.debt,correction:'Baca nama hidangan pada kertas bercap.',
   title:'Bekas tinta',fact:`Hanya bon ${descriptions[f.debt]} yang dicap LUNAS. Kas tetap terkunci.`},
  {name:'Pintu',at,range:[quantize(at-1.35),quantize(at+1.35)],short:'Wajah',
   tips:['Di Pintu, cocokkan nomor loket dengan saat cap jatuh.',`Cari wajah di loket sekitar detik ${Math.floor(at-1)}–${Math.ceil(at+1)}.`,'Ketuk wajah. Bandingkan dengan foto di Saksi.'],
   ask:'Siapa di loket saat itu?',options:people,right:f.person,correction:'Lihat siluet rambut dan penutup kepala.',
   title:'Wajah di loket',fact:`Pada giliran ${f.num}, hanya ${name} di loket. Waktunya sama dengan hentakan cap.`}
 ]
 const visitCues=w.visits.map(v=>[v.at,['tear','glass','wrapper','stamp'][v.action]])
 return {id:3,stamp:'21:08:',title:'Saksi Palsu',key:'palsu',start:.8,world:w,options,shots,slots,
  pose:(cam,t)=>footage(w,cam,t),inspect:(cam,t,x,y)=>findProof(w,cam,t,x,y),
  cues:[visitCues,visitCues,visitCues],
  clips:[[at-1.36,at+1.29],[at-.57,at+1.41],[at-2.28,at+1.9]],
  movie:[],action:'Buka papan',
  ending:['Bon kembali, gengsi pergi!',`${name} mengaku. Cap itu dipakai supaya lolos dari urunan ${descriptions[f.debt]}. Bu Tini menagih lagi.`,
   '“Kalau cap bisa bayar,” kata Bu Tini, “besok saya belanja pakai bantal tinta.”']}
}
export function reelCuts(chapter,handRoute){
 const f=chapter.world.fake,t=f.at,n=people[f.person],b=tokens[f.band]
 const second=handRoute?
  [3,0,2.4,2.4,`Gelang ${b} itu milik ${n}.`]:
  [2,t-1.74,t+.35,2.4,`Giliran ${f.num}. Hanya ${n} di loket.`]
 return [[0,t-1.3,t+.54,2.7,`${stampClock(t)}. Tangan bergelang ${b} mengecap bon.`],second,
  [1,t-.35,t+1.55,2.6,`Bon ${descriptions[f.debt]} jadi LUNAS.`],
  [3,3,5.65,2.65,`“${claims[f.claim]} saja?” ${n} akhirnya mengaku.`]]
}
export function freshFile(chapter,raw){
 const s=restore(chapter,raw)||initial(chapter)
 const values=key=>ids.map(i=>raw?.[key]?.[i]===true)
 s.seen=values('seen')
 s.asked=values('asked')
 s.wrists=values('wrists')
 const savedLinks=Array.isArray(raw?.links)&&raw.links.length===4?raw.links:[]
 s.links=Array.from({length:4},(_,j)=>safeId(savedLinks[j])?savedLinks[j]:-1)
 s.interview=safeId(raw?.interview)?raw.interview:0
 s.zone=['saksi','papan'].includes(raw?.zone)?raw.zone:'rekam'
 s.handRoute=raw?.handRoute===true&&s.got[0]&&s.wrists[chapter.world.fake.person]
 s.penalty=Number.isInteger(raw?.penalty)?clamp(raw.penalty,0,60):0
 s.fails=Number.isInteger(raw?.fails)?clamp(raw.fails,0,60):0
 s.visited=!!raw?.visited
 s.finished=raw?.finished===true&&canFile(chapter,s)&&judge(chapter,s).ok===true
 return s
}
export function handKnown(ch,s){
 return s.got[0]&&s.wrists[ch.world.fake.person]&&s.seen[ch.world.fake.person]
}
export function canFile(ch,s){
 return !!(s.got[0]&&s.got[1]&&(s.got[2]||handKnown(ch,s))&&s.seen.every(Boolean)&&s.asked.every(Boolean))
}
export function nextTask(ch,s){
 if(!s.got[0])return {label:'Cari cap',zone:'rekam',cam:0,text:'Putar Kasir. Ketuk cap saat tangan menekannya.'}
 if(!s.got[1])return {label:'Lihat bon',zone:'rekam',cam:1,text:'Cari bekas tinta di Meja setelah tangan pergi.'}
 if(!s.got[2]&&!handKnown(ch,s))return {label:'Cek wajah',zone:'rekam',cam:2,alt:true,text:'Cari wajah di Pintu atau cocokkan gelang di Saksi.'}
 if(s.seen.some((v,i)=>!v||!s.asked[i]))return {label:'Tanyai saksi',zone:'saksi',person:s.seen.findIndex((v,i)=>!v||!s.asked[i]),text:'Tanyakan kegiatan dan tanggungan tiap saksi di loket.'}
 return {label:'Buka papan',zone:'papan',text:'Siap menghubungkan bukti di Papan.'}
}
export function linkOptions(ch){
 return [ch.slots,people,claims,orders.map(a=>'Bon '+a.toLowerCase())]
}
export function judge(ch,s){
 if(!canFile(ch,s))return {incomplete:true,msg:nextTask(ch,s).text}
 if(!Array.isArray(s.links)||s.links.length!==4||!s.links.every(safeId))return {incomplete:true,msg:'Hubungkan empat kartu di papan dulu.'}
 const [time,who,statement,motive]=s.links
 const event=ch.world.visits.find(v=>v.action===3)
 if(event.i!==time)return {index:0,cam:0,msg:'Di giliran itu cap tidak jatuh. Putar lagi saat tangan menekan gagang kayu.'}
 if(event.person!==who)return {index:1,cam:2,msg:'Waktu sudah cocok. Tapi orang itu tidak memakai gelang yang tampak di Kasir.'}
 if(incident(ch.world,who).claim!==statement)return {index:2,person:who,msg:'Kamu mengaitkan ucapan orang lain. Dengarkan lagi apa yang dia katakan di loket.'}
 if(event.debt!==motive)return {index:3,cam:1,msg:'Bon itu tak berubah. Cari bekas cap merah pada tiga tagihan di Meja.'}
 return {ok:true}
}
export function response(ch,who,topic){
 const v=incident(ch.world,who)
 const action=[
  ['Aku cuma tarik tisu. Saus cabai nyiprat ke pipiku.','Cuma angkat teh. Dari tadi haus banget.','Aku cuma ambil permen buat si kecil.'],
  ['Cuma tarik tisu buat lap kursi. Atapnya bocor.','Aku cuma angkat teh. Penasaran, itu tehku apa bukan.','Aku cuma ambil permen. Biar melek pas ronda.'],
  ['Saya cuma tarik tisu. Kacamata Pak RT berembun.','Saya cuma angkat teh. Takut diserbu semut.','Cuma ambil permen. Buat bekal keliling gang.']
 ]
 if(topic==='bon'){
  const meal=descriptions[v.debt]
  return [`Aku pegang bon ${meal}. Kalau kurang, aku yang nombok.`,
   `Bon ${meal} atas namaku. Kalau belum lunas, aku yang bayar.`,
   `Saya jamin bon ${meal}. Kalau kurang, saya yang nombok.`][who]
 }
 if(topic==='wrist')return ['Nih, lihat sendiri.','Silakan diperiksa.','Ini gelang panitia saya.'][who]+' Sekali dikunci, tak bisa ditukar.'
 if(topic==='tested')return ['Saya sudah tunjukkan gelangnya.','Cocokkan bentuknya sama rekaman.','Gelang ini tak pernah lepas.'][who]
 if(topic==='exposed')return 'Iya, aku yang mengecap bon '+orders[v.debt].toLowerCase()+' itu. Aku takut ditagih satu regu!'
 return action[who][v.claim]
}
