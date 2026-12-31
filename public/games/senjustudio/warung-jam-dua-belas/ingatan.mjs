// Malam Ingatan. Ciri janggal hanya berasal dari benda di meja atau ucapan.
// Arah tubuh, ucapan basa-basi, kostum dan musik tidak menyandikan putusan.
import {ease,pulse} from './aturan.mjs'

export const gameId='warung-jam-dua-belas'
export const routes=['pelita','bayang']
export const rounds=6
export const stations={
  api:{name:'Dua nyala',rule:'Kedua api harus padam bersama.',error:'Api di kaca',why:'Pelita padam, tetapi api di kaca masih menyala.',normal:'Api di kaca ikut padam.',peak:2.12},
  hujan:{name:'Jejak air',rule:'Tetes di kaca harus turun.',error:'Hujan terbalik',why:'Tetes air di kaca merayap naik. Lihat ekornya di bawah.',normal:'Air di kaca mengalir turun.',peak:2.12},
  petir:{name:'Kilat & sendok',rule:'Sendok cuma bergetar saat ada kilat.',error:'Getar susulan',why:'Kilat biru sudah hilang. Sendok masih bergetar.',normal:'Sendok berhenti bersama kilat.',peak:3.07}
}
export const endings={
  pelita:{title:'Empat Pelita',text:'Tiga tamu pulang membawa pelita. Emak menoleh. “Nak, yang keempat itu kok pakai sandalmu?”',quip:'Tamu tiga, pelita empat. Sandalmu ikut pulang.'},
  bayang:{title:'Sisi Sebelah',text:'Emak menutup warung. Dari dalam kaca kau melihat tubuhmu di luar, sibuk mengaduk teh.',quip:'Warung tutup. Giliranmu jaga dari dalam kaca.'},
  hutang:{title:'Bon Terakhir',text:'“Tiga teh sudah lunas,” kata penagih. Di bawah cap jarinya, kau membaca sisa tagihan. Satu nyawa.',quip:'Tehnya lunas. Nyawamu masih dicicil.'}
}
export function validSeed(s){
  return typeof s==='string'&&/^[A-Z0-9]{1,12}$/.test(s)
}
export function invitation(search){
  const p=new URLSearchParams(search),mode=p.get('ggMode'),seed=p.get('ggSeed')
  const look=['senja','festival'].includes(p.get('ggLook'))?p.get('ggLook'):'klasik'
  const recognized=['day','friend','story'].includes(mode)
  const invalid=seed!==null&&!validSeed(seed)
  const challenge=recognized&&!invalid
  return {look,challenge,mode:challenge?mode:'premium',seed:challenge&&seed?seed:'',
    badCode:recognized&&invalid,classic:p.get('malam')==='2'?2:1}
}
export function newCode(){
  return Array.from({length:8},()=>Math.floor(Math.random()*36).toString(36)).join('').toUpperCase()
}
function dice(code){
  let n=9231
  for(const ch of code)n=(Math.imul(n,131)+ch.charCodeAt(0))>>>0
  return ()=>{
    n=n+0x6d2b79f5|0
    let x=Math.imul(n^n>>>15,n|1)
    x^=x+Math.imul(x^x>>>7,x|61)
    return ((x^x>>>14)>>>0)/4294967296
  }
}
function shuffle(list,r){
  const copy=[...list]
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor((i+1)*r())
    ;[copy[j],copy[i]]=[copy[i],copy[j]]
  }
  return copy
}
const introductions=[
  ['“Neduh dulu, ya. Lupa bawa jas hujan.”','“Penumpang terakhirku hilang di tikungan.”'],
  ['“Panas saja, Nak. Gulanya sedikit.”','“Kucing belangnya sembunyi di mana, ya?”'],
  ['“Numpang ngaso sebentar, ya.”','“Tadi ada yang mukul kentongan. Posnya kosong.”'],
  ['“Basah sampai ujung lengan, nih.”','“Payungku tadi ada dua. Kok tinggal satu?”']
]
export const claims=[
  ['“Tadi tehnya kau sajikan. Pas, tuh.”','“Tadi cangkirku kau balik, kan?”'],
  ['“Tadi kau sajikan teh buat Ibu.”','“Tadi kau balik cangkir Ibu, Nak.”'],
  ['“Tadi Bapak kau beri teh.”','“Cangkir Bapak tadi kau balik.”'],
  ['“Tadi kau sajikan tehku, ingat?”','“Tadi kau balik cangkirku.”']
]
function person(id,station,category,returning,r){
  return {night:3,id,station,kind:category,returning,dir:r()<.5?-1:1,wind:r()<.5?-1:1,
    speed:.94+r()*.12,wait:.04+r()*.21,text:introductions[id][Math.floor(r()*2)]}
}
export const flipped=action=>action==='serve'?'flip':'serve'
export const stampText=action=>action==='serve'?'Teh disajikan':'Cangkir dibalik'
export function memoryShift(seed=newCode(),mode='premium'){
  if(!validSeed(seed))throw Error('Kode malam tidak sah')
  const r=dice(seed),ids=shuffle([0,1,2,3],r).slice(0,3)
  const types=shuffle(Object.keys(stations),r)
  const bad=shuffle([false,true,r()>.5],r)
  const list=ids.map((id,i)=>person(id,types[i],bad[i]?types[i]:'normal',false,r))
  return {night:3,mode,seed,list,index:0,lives:3,correct:0,result:null,route:null,receipts:[],ending:null}
}
function assignReturns(run,route){
  const r=dice(run.seed+'-'+route)
  const order=shuffle(run.receipts,r)
  const priority=route==='pelita'?'serve':'flip'
  order.sort((a,b)=>Number(b.action===priority)-Number(a.action===priority))
  // Jangan buka bab berikut dengan wajah yang baru selesai berbicara, bila ada calon setara.
  if(order[0].id===run.list[2].id&&order[1].action===order[0].action){
    const tmp=order[0];order[0]=order[1];order[1]=tmp
  }
  const focus=route==='pelita'?'api':'hujan'
  const types=shuffle([focus,'petir',focus],r)
  const liar=Math.floor(r()*3)
  const wrong=shuffle([true,r()>.82],r)
  return order.map((receipt,i)=>{
    const station=types[i]
    const kind=i===liar?'ucapan':wrong.pop()?station:'normal'
    const action=receipt.action,claim=i===liar?flipped(action):action
    const v=person(receipt.id,station,kind,true,r)
    return {...v,text:claims[receipt.id][claim==='serve'?0:1],previous:action,claimed:claim,first:receipt.index,route}
  })
}
export function memoryProof(v){
  const st=stations[v.station]
  if(v.kind==='ucapan'){
    const said=v.claimed==='serve'?'diberi teh':'cangkirnya dibalik'
    const first='Bon '+String(v.first+1).padStart(2,'0')
    return {title:'Bon tak cocok',detail:'Ia bilang '+said+'. '+first+' mencatat '+stampText(v.previous).toLowerCase()+'.',focus:2,peak:1.55}
  }
  if(v.kind==='normal')return {title:'Warga asli',detail:st.normal+(v.returning?' Ceritanya cocok dengan bon.':' Tak ada yang janggal.'),focus:4,peak:st.peak}
  return {title:st.error,detail:st.why,focus:4,peak:st.peak}
}
export function settleMemory(run,action){
  if(run.result||run.ending||!run.list[run.index]||!['serve','flip'].includes(action))return false
  const v=run.list[run.index]
  const ok=(action==='serve')===(v.kind==='normal')
  if(ok)run.correct++
  else run.lives--
  if(!v.returning)run.receipts.push({index:run.index,id:v.id,action})
  const end=run.lives===0?'lost':run.index===rounds-1?'won':null
  if(end)run.ending=end==='won'?run.route:'hutang'
  run.result={kind:v.kind,ok,action,end}
  return true
}
export function nextMemory(run,route){
  if(!run.result||run.result.end)return false
  if(run.index===2){
    if(run.route||!routes.includes(route))return false
    run.route=route
    run.list.push(...assignReturns(run,route))
  }else if(route)return false
  run.index++;run.result=null
  return true
}
// Semua tanda berbagi satu fase. Petir, bukan gerak janggal, memicu bunyi.
export function signs(v,phase,limited=false){
  const t=phase
  const dim=v.station==='api'?pulse(t,1.12,1.65,2.67,3.32):0
  const light=1-dim,reflected=v.kind==='api'?1:light
  const flash=v.station==='petir'?pulse(t,.48,1.05,1.65,2.0):0
  const vibration=flash+(v.kind==='petir'?pulse(t,2.12,2.49,3.37,3.78):0)
  const f=t/4.25
  const rain=v.station==='hujan'
  const drops=rain?[.09,.48,.78].map(p=>{
    const frac=(p+f)%1
    return {pos:v.kind==='hujan'?1-frac:frac,opacity:pulse(frac,0,.09,.91,1)}
  }):[]
  return {rain,drops,up:v.kind==='hujan',flash,light,reflected,vibration,
    tilt:.12+vibration*(limited?.33:Math.sin(t*24)*.24+Math.sin(t*37)*.08),
    inhale:pulse(t,.3,1.26,1.67,3.62),contact:ease(t/.46)}
}
