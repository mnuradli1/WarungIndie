// A request is a short scene. Only the cast, position, speed and phase from
// this immutable plan drive the moving subjects. Never sample random in a pose.
import {clamp,ease} from './pose.js'

export const clients=[
 {name:'Bimo',id:2,scene:1,client:'Bu Yati · Tukang es',title:'Es kutub',
  brief:'“Lidah Bimo biru? Foto buat iklan!”',signal:'Tunggu lidah biru…',
  clue:'Rambut jabrik, dasi kupu-kupu merah.',peak:'Lidah biru',cut:'BRRR!',
  lines:[['Lidahku masih ada, kan?','Bu, esnya nyangkut di lidah!'],['Sebentar, masih rasa plastik!','Tunggu, belum kujilat!'],['Lho, kok esnya habis?','Keburu cair, Bang!']]},
 {name:'Pak RT',id:0,scene:2,client:'Bu RT · Meja sambal',title:'Sambal melesat',
  brief:'“Peci Pak RT terbang? Jepret!”',signal:'Tunggu pecinya terbang…',
  clue:'Cari kumis tebal dan peci hitam.',peak:'Peci terbang',cut:'HWAAH!',
  lines:[['Air! Peciku nanti saja!','Siapa bilang ini paprika?!'],['Cuma satu cabai, kok…','Belum pedas, Bu!'],['Peci mendarat. Mulut darurat!','Cabainya kecil. Dendamnya besar.']]},
 {name:'Udin',id:3,scene:3,client:'Mas Joko · Katering',title:'Sirkus prasmanan',
  brief:'“Foto Udin putar piring. Itu sewaan!”',signal:'Tunggu piring berputar…',
  clue:'Seragam putih dan ikat kepala merah.',peak:'Piring berputar',cut:'SRIIING!',
  lines:[['Piring terbang, lauknya mana?','Satu jari, lima cicilan!'],['Tenang, sudah latihan… sekali.','Bentar, cari titik imbang!'],['Masih utuh, kan, Mas?','Jangan potong gaji, ya!']]},
 {name:'Bu Tini',id:1,scene:4,client:'Mang Asep · Orkes',title:'Duet dadakan',
  brief:'“Bu Tini duet sama Oyen? Foto!”',signal:'Tunggu Oyen ikut nyanyi…',
  clue:'Kerudung merah dengan bunga kuning.',peak:'Duet Oyen',cut:'MIAAAU!',
  lines:[['Bayar penyanyi kedua pakai ikan!','Reff-nya bagianmu, Yen!'],['Cek, cek… Yen, kamu di mana?','Partnerku masih di dapur!'],['Oyen turun pas nada tinggi!','Encore? Ikannya habis!']]}
]
export const castNames=['Pak RT','Bu Tini','Bimo','Udin','Bu Ijah','Pak Dul','Neng Riri','Mas Eko','Om Jo','Bude Sri','Niko','Mbak Desi','Pak Wawan','Kak Ayu','Pak Toto','Dini']
export const chatter=['Saya kira mau pidato!','Kipasnya masuk, Mas?','Gigi ompongku ikut?','Piringnya ikut cetak?','Eh, aku belum bedakan!','Yang pesan foto siapa?','Aku cuma lewat, lho!','Wah, salah artis!','Titip fotonya ke RT!','Mas, ini sisi terbaikku.','Kok aku yang difoto?','Izin lewat dulu!','Kirain motret makanannya.','Lho, sudah mulai?','Boleh minta dua cetak?','Wah, aku masuk komik!']
export const portalModes=['day','friend','story']
export function parseEntry(search){
 const q=new URLSearchParams(search)
 const key=q.get('ggSeed')||'',variant=q.get('ggLook'),mode=q.get('ggMode')
 return {mode:portalModes.includes(mode)?mode:'premium',seed:/^[A-Z0-9]{1,12}$/.test(key)?key:'',
   look:['senja','festival'].includes(variant)?variant:'classic',direct:portalModes.includes(mode)}
}
// A short seed stays portable across JS engines. The shuffle does not depend
// on device shape, the soundtrack, previous plays, or a cosmetic theme.
function generator(seed){
 let state=11
 for(const c of seed)state=(state*43+c.charCodeAt(0))%2147483647
 return ()=>((state=state*16807%2147483647)/2147483647)
}
export function planTour(seed,direct=false){
 const random=generator(seed||'GANG11')
 const pick=n=>Math.floor(random()*n)
 const shuffle=list=>{
   for(let i=list.length-1;i>0;i--){
     const j=pick(i+1);[list[i],list[j]]=[list[j],list[i]]
   }
   return list
 }
 const order=direct?[Math.floor(random()*1e7)%clients.length]:[0,1,2,3]
 return order.map(i=>{
   const job=clients[i],limit=[14,13,12,12][i]
   const ids=shuffle([0,1,2,3,...shuffle(Array.from({length:12},(_,k)=>4+k)).slice(0,5)])
   const extras=castNames.map((_,k)=>k).slice(4).filter(id=>!ids.includes(id))
   const cast=ids.map(id=>({id,phase:random()*6.283,gesture:pick(4),speed:.76+random()*.51}))
   return {seed,index:i,job,limit,target:ids.indexOf(job.id),cast,extras:shuffle(extras),
     direction:pick(2)?1:-1,pace:.88+i*.12+.17*random(),delay:1.18+.54*random(),
     hold:1.8-.135*i+random()*.19,period:4.14+.35*random(),phase:random()*6.283,joke:pick(2)}
 })
}
export function initialSearch(){return {locked:-1,at:-1,wrong:0}}
export function choose(plan,search,index,t){
 if(search.locked===plan.target||!Number.isInteger(index)||index<0||index>=plan.cast.length)return search
 if(search.locked===index&&t-search.at<.22)return search
 return {locked:index,at:t,wrong:search.wrong+(index!==plan.target?1:0)}
}
export function huntFrame(plan,t,search){
 const {locked,at,wrong}=search
 const found=locked===plan.target
 const age=locked>=0?Math.max(0,t-at):-1
 const cycle=found?Math.floor(age/plan.period):0
 const phase=found?age-cycle*plan.period-plan.delay:-10
 const reveal=found?ease((age-.06)/.66):0
 const before=ease((phase+.74)/.36)*(1-ease((phase+.31)/.38))
 const reach=ease((phase+.49)/.53)*(1-ease((phase-plan.hold)/.54))
 const pose=ease((phase+.31)/.36)*(1-ease((phase-plan.hold+.06)/.46))
 const hit=found&&phase>=0&&phase<=plan.hold
 const tag=hit?'hit':!found?locked<0?'empty':'other':phase<0?'early':'late'
 const delta=Math.abs(phase-plan.hold*.5)
 const quality=hit?Math.max(0,Math.round(100-200*delta/plan.hold)):0
 const score=hit?Math.max(100,350+quality+Math.round(10*(plan.limit-t))-wrong*18):0
 return {hunt:true,level:plan.job.scene,t,plan,search,found,age,cycle,phase,reveal,before,reach,pose,
   success:hit,tag,score,quality,locked,wrong,matches:[found,hit]}
}
export function verdict(f){
 const {plan,locked,cycle,tag}=f,{job,joke,cast}=plan
 const chosen=locked<0?-1:cast[locked].id
 const phrase=job.lines[tag==='hit'?0:tag==='early'?1:2][(joke+cycle)%2]
 if(tag==='empty')return {title:'Belum fokus!',text:'Ketuk '+job.name+' dulu. '+job.clue,line:'Yang difoto siapa, nih?'}
 if(tag==='other')return {title:'Salah orang!',text:'Itu '+castNames[chosen]+'. '+job.clue,line:chatter[chosen]}
 if(tag==='early')return {title:'Kepagian!',text:job.signal.replace('…','.'),line:phrase}
 if(tag==='late')return {title:'Kelewatan!',text:'Momennya sudah lewat. '+job.signal,line:phrase}
 return {title:f.quality>73?'Pas banget!':'Kena!',text:job.peak+' tertangkap!',line:phrase}
}
export function instruction(f){
 if(f.success)return 'Pas! Jepret sekarang!'
 const {plan,locked,wrong,age}=f
 if(f.found)return f.tag==='late'?'Tunggu aksi berikutnya.':plan.job.signal
 if(locked>=0&&age<1.06)return 'Itu '+castNames[plan.cast[locked].id]+'. Cari '+plan.job.name+'!'
 if(wrong>=2||f.t>plan.limit*.58)return 'Ketuk '+plan.job.name+' di '+['belakang','tengah','depan'][Math.floor(plan.target/3)]+'.'
 return 'Cari dan ketuk '+plan.job.name+'!'
}
// A single set of landmarks is shared by the hit test and all drawn layers.
export function seats(f,W,H,area){
 const {plan,t,locked,age,found}=f
 const {sin,cos,min}=Math
 const width=area.right-area.left,height=area.bottom-area.top
 const cx=(area.left+area.right)*.5,cy=(area.top+area.bottom)*.5
 const rowGap=height*.339
 const stride=min(width*.315,rowGap*2.04)
 const unit=min(stride*.00339,rowGap*.00334)
 const time=f.still?0:t
 const track=f.still?+(found):f.reveal
 const key=plan.index
 const scale=min(width/(key===3?600:key===2?540:480),height/(key===1?613:key===2?509:473))
 const heroX=cx+scale*(key===3?-78:key===2?-35:0)
 const heroY=cy+scale*(key===1?12:key===2?1:-63)
 return plan.cast.map(({id,phase,speed,gesture},i)=>{
   const row=Math.floor(i/3),col=i%3
   const d=(row%2?-1:1)*plan.direction
   const wave=time*plan.pace*speed+phase
   const offset=d*stride*(.132*sin(plan.phase+row*3.1+time*plan.pace)+.046*sin(wave*1.3))
   const dx=stride*(col-1)+offset
   const dy=rowGap*(row-1)+rowGap*(.066*cos(wave*2.2)+.034*sin(phase+time*2))
   const target=plan.target===i,chosen=i===locked
   const pull=chosen&&age>=0&&!found&&!f.still?sin(Math.PI*clamp(age/.61)):0
   let x=cx+dx,y=cy+dy,z=unit*(.924+row*.092+.018*cos(wave))*(1+.14*pull)
   let r=.095*sin(wave*1.24)+.028*sin(wave*2.52)
   if(target&&found){
     const lift=f.still?0:sin(Math.PI*track)
     x+=(heroX-x)*track
     y+=(heroY-y)*track-(.17*rowGap*lift)
     z+=(scale-z)*track
     r=r*(1-track)+.07*lift
   }else{
     const direction=col===1?(row%2?-1:1):col-1
     x+=direction*track*(width*.335-Math.abs(dx)*.58)
     y+=track*rowGap*.16
     z*=1-.15*track
     r+=direction*.098*track
   }
   return {i,id,x,y,z,r,wave,phase,gesture,row,chosen,target,pull,d:Math.max(44,204*z)}
 })
}
