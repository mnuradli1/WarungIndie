// Waktu permainan dalam detik. Nilai yang dinilai selalu pose pada foto.
export const orders = [
  {title:'Keluarga kompak', text:'Semua lihat kamera!', goals:['look','look','look'],
    tip:'Ketuk wajah yang belum siap.', good:'Wah, semua senyum. Ini wajib masuk bingkai!'},
  {title:'Segar dulu', text:'Bu Tini minum, dua lainnya lihat kamera.', goals:['look','sip','look'],
    tip:'Biarkan Bu Tini mengangkat gelas.', good:'Esnya manis, fotonya lebih manis!'},
  {title:'Rebutan sate', text:'Usir Oyen! Bapak makan sate, Bimo julur lidah, Ibu senyum.', goals:['eat','look','tongue'],
    tip:'Ketuk Oyen, panggil Ibu, tunggu Bimo dan Bapak.', good:'Yang satu dapat sate, yang satu cuma bisa ngiler.'},
  {title:'Ikutan, Bang!', text:'Ajak pelayan ikut. Berempat lihat kamera!', goals:['look','look','look','look'],
    tip:'Ketuk pelayan saat ia muncul dari kiri.', good:'Lho, pelayannya sudah kayak keluarga sendiri!'},
  {title:'Sebelum pulang', text:'Nyalakan kembang api! Foto bertiga tanpa pelayan.', goals:['look','look','look','out','party'],
    tip:'Panggil keluarga, biarkan pelayan lewat, lalu nyalakan kembang api.', good:'Nah, ini dia foto sampul album keluarga!'}
]
export const names=['Pak RT','Bu Tini','Bimo','Pelayan','Kembang api']
export const verbs={look:'lihat kamera',sip:'minum',eat:'makan sate',tongue:'julur lidah',out:'di luar foto',party:'turun'}
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
export const mix=(a,b,x)=>a+(b-a)*x
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export const dur=12
const interval=(v,a,b,w)=>ease((v-a)/w)*ease((b-v)/w)
const mod=(x,k)=>(x%k+k)%k
// All timing lives here. offset is in [0,.55] and stays fixed from the
// first frame to the last. The renderer never rolls another random number.
const hold=[3.8,3.25,3,3.12,2.78]
const tau=Math.PI*2
// Optional wildlife stamp. A fast record and a picture of the resting
// butterfly reward different timing. The five client requirements never change.
export const landings=['rambut Bimo','bunga Bu Tini','peci Pak RT','kepala pelayan','rambut Bimo']
export function visit(level,t,seed){
  const delay=[1.07+seed*.71,2.06-.47*seed,2.43-.4*seed,2.59+.5*seed,2.2+.48*seed][level]
  const cycle=[4.16,4.45,4.25,4.45,4.82][level]
  const delta=mod(t-delay+.88,cycle)-.88
  const perch=level===3?1.26:1.31
  const rest=delta>=0&&delta<perch
  return {delta,rest,land:ease((delta+.88)/.88)*ease((perch+.79-delta)/.79),depart:delta>=perch}
}
export function frame(level,t,calls=[],offset=0){
  const o=orders[level],seed=offset/.55
  const guests=[]
  const cross=mod(t+offset+.46,4.82)
  const travel=ease(cross/1.86)
  const entering=level===3?interval(mod(t+offset,4.45),.65,3.8,.67):
    level===4?interval(cross,0,1.86,.17):0
  for(let i=0;i<4;i++){
    const helping=level===0&&i<2&&t<4
    const guide=level===0&&i<2?1-ease((t-3.45)/.55):0
    // Different families of timing. The drink and the bite are telegraphed
    // before the head turns. On later attempts the cadence also drifts.
    const cycle=level===2?4.25+.32*(seed-.5):[4.9,4.45,4,5][i]+(seed-.5)*.41
    const phase=t+offset+(level===2?[0,1.6,0,0][i]:[.16,.48,2.15,.1][i])
    const p=mod(phase,cycle)
    const late=Math.floor(phase/cycle)>0
    const delay=late?.26*Math.sin(2*tau*seed+i*3.42+Math.floor(phase/cycle)):0
    const early=level===2&&i===2
    const beg=(early?1.82:1.84)+delay
    const natural=level===0&&i===2?0:mix(interval(p,-.5,1.78,.44)+ease((p-cycle+.42)/.42),1,guide)
    const act=(1-guide)*interval(p,beg,Math.min(cycle-.01,(early?3.72:3.84)+delay),early?.41:.52)
    const prep=i===3?level===3?interval(mod(t+offset,4.45),.19,1.54,.38):entering
      :(1-guide)*interval(p,beg-(i===2?.66:.58),beg+.62,.4)
    const blinkAt=mod(t+offset+i*.87,3.28+.23*i)
    const intended={
      look:i===3?0:natural,act:i===3?0:act,peek:i===3?entering:0,
      prep,blink:helping?0:interval(blinkAt,1.3,1.535,.096),
      lids:helping?0:interval(blinkAt,1.32,1.555,.096),
      gaze:i===3?Math.sin(t*3.4)*.46:(i===1?1:-1)*clamp((1-natural)+prep*.62)*(1-.74*act),
      smile:i===3?0:level===0&&i===2?0:mix(interval(p,-.32,1.94,.48)+ease((p-cycle+.29)/.29),1,guide)
    }
    if(i===2&&prep)intended.gaze=mix(intended.gaze,.95,prep)
    if(i===0&&level===2&&act)intended.gaze=mix(intended.gaze,-.75,act)
    const last=calls[i],age=last?t-last.time:Infinity
    const held=age<hold[level],out=1-ease((age-hold[level]+.49)/.49)
    let lift=0,snap=0
    if(held){
      // Start at the pose that was actually on screen, even in a blink or mid-sip.
      // The eyes lead, followed by the head, grip, smile and settling shoulders.
      const src=last.pose
      for(const key of ['look','act','peek','blink','lids','prep','gaze','smile']){
        const eyelid=key==='blink'||key==='lids'
        const target=key==='look'||key==='smile'||key==='peek'&&i===3?1:0
        const span=key==='gaze'?.121:eyelid?.14:key==='smile'?.39:key==='act'?.315:.29
        const spin=ease((age-(key==='smile'?.042:0))/span)
        const weight=eyelid?1-ease((age-(i===3?2.34:1.96))/.18):out
        intended[key]=mix(intended[key],mix(src[key],target,spin),weight)
      }
      snap=src.snap*(1-ease(age/.18))+Math.exp(-age*6.2)*Math.sin(age*18)
      lift=mix(src.lift,1,ease(age/.175))*(1-ease((age-.175)/.28))
    }
    const {look,peek,blink,lids}=intended,a=intended.act
    const face=look>.89&&Math.max(blink,lids)<.44&&a<.14&&(i!==3||peek>.92)
    const goal=o.goals[i]
    const ready=goal==='out'?peek<.06:goal==='look'?face:a>.82
    const yaw=(1-look)*(i===1||i===3?1:-1)*(1-(i===2?.72:0)*a)*(1-.64*a)
    guests.push({...intended,yaw,ready,age,held,goal,level,snap,lift,
       invited:entering>=.06||peek>.12,attention:clamp((hold[level]-age)/hold[level])})
  }
  const since=t-(calls[4]?.time??-Infinity)
  const party=level===4&&since<2.75?since+.97:-1
  const cat=level===2?ease(t/.55)*(since>4.25?ease((since-4.25)/.52):1-ease(since/.43)):0
  const confetti=party>=1.6&&party<=3.45
  const matches=o.goals.map((g,i)=>i===4?confetti:guests[i].ready)
  if(level===2)matches.push(since>=.43&&since<4.25)
  const success=matches.every(Boolean)
  const points=success?300+Math.round(Math.max(0,dur-t)*10):0
  return {level,t,guests,party,cat,since,confetti,matches,success,points,travel,offset,visit:visit(level,t,seed)}
}
export function call(calls,f,i){
  if(f.bonus)return false
  if(i===4){
    if((f.level===2&&f.cat>.46&&f.since>4.25)||(f.level===4&&f.since>=2.48)){
      calls[i]={time:f.t};return true
    }
    return false
  }
  if(i<0||i>3||!f.guests[i]||(i===3&&(f.level!==3||f.guests[i].peek<.14)))return false
  calls[i]={time:f.t,pose:f.guests[i]}
  return true
}

// Two connected exposures of a single tug on the skewer. A lure advances
// only the waiting portion. It cannot grant success, freeze or restart it.
export const story=[
 {title:'Sebelum',text:'Jepret saat Oyen menjulurkan kaki!',tip:'Tunggu atau ketuk sate untuk memancing Oyen.'},
 {title:'Sesudah',text:'Jepret saat Pak RT kaget!',tip:'Tunggu Oyen menarik sate dan mata Pak RT membesar.'}
]
export function bonusFrame(panel,t,seed,first=null,lure=null){
  const cycle=5.3
  const since=lure?t-lure.time:Infinity
  const time=t+(lure?lure.shift*ease(since/.39):0)
  const beat=Math.floor(time/cycle)
  const rand=mod(seed+.37*beat+.21*panel,1)
  const wait=(panel?.8:1.22)+(panel?1.24:1.21)*rand
  const phase=mod(time,cycle)-wait
  const warn=interval(phase,-.65,.36,.38)
  const lureMotion=lure&&since<.5?Math.sin(since*4*Math.PI)**2:0
  const pull=panel?interval(phase,.04,2.46,.42):0
  const shock=panel?interval(phase,.205,2.21,.31):0
  const base=first?.reach??0
  const reach=panel?mix(base,1,ease(t/.26)):interval(phase,0,2.41,.54)
  const tension=panel?pull:reach
  const ready=panel?shock>=.86&&pull>.95:reach>=.82
  // The next shot starts at the exact same world time and stretch as panel one.
  const motion=(first?.motion??0)+t
  const f={bonus:true,level:2,panel,t,motion,phase,seed,beat,warn,reach,pull,shock,tension,
    lureMotion,canLure:phase<-.43&&since>.5,success:ready,matches:[ready],points:0,guests:[]}
  return f
}
export function bait(f,lure){
  if(!f.bonus||!f.canLure||lure&&f.t-lure.time<.5)return lure
  return {time:f.t,shift:(lure?.shift??0)-f.phase-.42}
}
export function fault(f){
  if(f.success)return null
  if(f.bonus){
    const late=f.phase>1.4
    return {who:f.panel?'dad':'paw',text:f.panel?
      late?'Pak RT sudah tenang lagi.':'Pak RT belum kaget. Tunggu matanya membesar.':
      late?'Kaki Oyen sudah ditarik lagi.':'Kaki Oyen belum terulur ke arah sate.'}
  }
  if(f.level===2&&!f.matches[3])return {who:'cat',text:f.cat>.3?'Oyen masih mengincar sate. Ketuk Oyen dulu.':f.since>=4.25?'Oyen belum diusir. Ketuk dia saat muncul.':'Oyen belum pergi. Tunggu sampai ia turun.'}
  if(f.level===4&&!f.matches[3])return {who:3,text:'Pelayan masih melintas di depan kamera.'}
  const i=f.matches.indexOf(false),p=f.guests[i]
  let text
  if(i===4)text=f.since<.63?'Kembang apinya belum mekar.':Number.isFinite(f.since)?'Kembang apinya sudah padam.':'Kembang api belum dinyalakan.'
  else if(p.goal==='out')text='Pelayan masih melintas di depan kamera.'
  else if(p.goal==='sip')text=p.act>.28?'Sedotannya belum pas di bibir Bu Tini.':'Bu Tini belum minum. Biarkan ia mengangkat gelas.'
  else if(p.goal==='eat')text='Pak RT belum menggigit sate.'
  else if(p.goal==='tongue')text='Bimo tidak sedang menjulurkan lidah.'
  else if(i===3&&p.peek<.27)text='Pelayan belum masuk foto. Panggil saat ia muncul.'
  else if(Math.max(p.blink,p.lids)>=.44)text=names[i]+' masih memejamkan mata.'
  else if(p.held&&p.age<.32)text=names[i]+' masih menoleh. Tunggu sebentar.'
  else if(i===1&&p.act>.56)text=[1,3].includes(f.level)?'Bu Tini masih minum.':'Kipas menutupi senyum Bu Tini.'
  else if(i===2&&p.act>.38)text='Bimo malah menjulurkan lidah. Ketuk wajahnya.'
  else if(i===3)text='Pelayan belum menatap kamera.'
  else text=names[i]+' belum melihat kamera. Ketuk wajahnya.'
  return {who:i===4?'sky':i,text}
}
export function feedback(f){
  if(!f.success)return fault(f).text
  if(f.bonus)return f.panel?'Satenya pindah tangan!':'Awas, ada yang mengincar sate!'
  return orders[f.level].good
}
