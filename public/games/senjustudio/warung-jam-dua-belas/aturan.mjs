// Satu jadwal bersama menggerakkan wajah, kaca, tangan, dan meja.
// Semua waktu di sini adalah detik di dalam satu siklus, bukan tenggat.
export const warga = [
  { name:'Bang Jalu', benda:'pinggir topi', salah:'pipi', tag:'Dua jari ke topi',
    siang:'“Lihat, dua jari ke topi dulu. Nah, sekarang tuangkan tehku, ya.”',
    pesan:['Teh panas, ya. Masih ada satu antaran.', 'Tadi aku dapat penumpang di depan gang.', 'Jas hujanku ketinggalan di pos.', 'Titip helm sebentar, boleh?'] },
  { name:'Bu Tati', benda:'bros bunga', salah:'pelipis', tag:'Merapikan bros',
    siang:'“Bros ini sering miring kena angin. Sebentar, Ibu betulkan dulu.”',
    pesan:['Gulanya sedikit saja, Nak.', 'Satu teh. Warung sebelah sudah tutup.', 'Kucing belang itu masih tidur di sini?', 'Tolong taruh di bon, ya.'] },
  { name:'Pak Darsa', benda:'ujung kumis', salah:'peci', tag:'Merapikan kumis',
    siang:'“Kalau kumis Bapak ikut nyemplung ke teh, bisa geli.”',
    pesan:['Buat teman ronda, satu gelas saja.', 'Bapak duduk sebentar di sini, ya.', 'Kentongan di pos kena air lagi.', 'Bau melatinya sampai ke ujung gang.'] },
  { name:'Mbak Ratih', benda:'anting', salah:'kerah baju', tag:'Memegang anting',
    siang:'“Pernah hilang sebelah. Sejak itu tiap mampir kupegang antingku dulu.”',
    pesan:['Boleh numpang berteduh sebentar?', 'Teh tawarnya masih ada, kan?', 'Gang depan mulai tergenang.', 'Sama seperti kemarin, ya.'] }
]
export const clues = {
  normal: ['Warga asli','Geraknya biasa dan semua pantulan serempak.'],
  twin: ['Kembaran','Wajah yang sama mengintip dari balik bahu. Warga selalu datang sendiri.'],
  smile: ['Senyum asing','Bibirnya terbuka sampai giginya tampak. Warga menunggu dengan bibir rapat.'],
  shadow: ['Tangan di dinding','Sesudah tangan tamu turun, ada telapak terbuka melambai di dinding kiri.'],
  horn: ['Bayangan bertanduk','Dua tanduk muncul di bayangan kiri. Lihat kepala tamu pada saat yang sama.'],
  blink: ['Kedipan ganjil','Satu mata menutup, disusul mata sebelahnya. Warga berkedip dengan kedua mata serentak.'],
  mirror: ['Cermin terlambat','Tamu sudah mengangkat tangan. Di cermin, tangannya masih di bawah.'],
  habit: ['Salah gerak','Tamu menyentuh bagian yang keliru.'],
  steam: ['Uap melawan angin','Rumbai merah dan uap berbelok ke arah berlawanan. Seharusnya keduanya searah.'],
  spoon: ['Sendok mendahului','Di kaca kecil, sendok sudah miring sebelum jarimu menyentuh sendok asli.']
}
export function explanation(v){
  const w=warga[v.id]
  if(v.kind==='habit')return 'Tadi ia menyentuh '+w.salah+'. '+w.name+' selalu menyentuh '+w.benda+'.'
  if(v.kind!=='normal')return clues[v.kind][1]
  return w.name+' menyentuh '+w.benda+'. '+(v.night===2?
    'Uap ikut rumbai. Kedua sendok bergerak serentak.':
    ['Kacanya ikut bergerak saat itu juga.','Bayangannya ikut menurunkan tangan.','Kedua mata berkedip bersama.','Ia datang sendiri. Bibirnya tetap rapat.'][v.id])
}
export const total=8
export const period=4.25
export function jam(i){
  return [Math.floor(i*40/60),i*40%60].map(n=>String(n).padStart(2,'0')).join('.')
}
function acak(items,rand){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
const patterns=[[],[],[],[],[],[]]
for(let n=0;n<256;n++){
  const bits=n.toString(2).padStart(total,'0')
  const count=bits.split('1').length-1
  if(count>=3&&count<=5&&!/(0000|1111)/.test(bits))patterns[count].push(bits)
}
export function malam(rand=Math.random,night=1){
  const first=acak([0,1,2,3],rand),last=acak([0,1,2,3],rand)
  if(first.at(-1)===last[0])last.push(last.shift())
  const count=night===2?4+Math.floor(rand()*2):3+Math.floor(rand()*3)
  const pool=acak(['twin','smile','shadow','horn'],rand)
  const subtle=acak(['mirror','blink'],rand)
  const special=night===2?['steam','spoon']:[]
  const kinds=acak([...special,'habit',subtle[0],pool[0],...acak([subtle[1],...pool.slice(1)],rand)].slice(0,count),rand)
  const orders=patterns[count]
  const pattern=orders[Math.floor(rand()*orders.length)]
  const pesan=warga.map(()=>acak([0,1,2,3],rand))
  const list=first.concat(last).map((id,i)=>({
    id,kind:pattern[i]==='1'?kinds.shift():'normal',night,text:warga[id].pesan[pesan[id].pop()],
    speed:.93+rand()*.14,dir:rand()<.5?1:-1,wait:rand()*.35,wind:rand()<.5?1:-1
  }))
  return {list,night,index:0,lives:3,correct:0,result:null}
}
export function shift(night=1,seed=Math.floor(Math.random()*4294967296)){
  let n=seed>>>0
  const run=malam(()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296),night)
  run.seed=seed>>>0
  return run
}
export function decide(run,action){
  if(run.result||!run.list[run.index]||!['serve','flip'].includes(action))return false
  const kind=run.list[run.index].kind
  const ok=(action==='serve')===(kind==='normal')
  if(ok)run.correct++
  else run.lives--
  const end=run.lives===0?'lost':run.index===total-1?'won':null
  run.result={kind,ok,action,end}
  return true
}
export function next(run){
  if(!run.result||run.result.end)return false
  run.index++;run.result=null
  return true
}
const sat=n=>Math.min(1,Math.max(0,n))
export function ease(t){t=sat(t);return t*t*(3-2*t)}
export function pulse(t,a,b,c,d){return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))}
// Mode panel memakai fase yang sama dengan adegan bergerak. Setiap tanda
// punya setidaknya satu panel dengan kedua benda pembanding terlihat.
export const poses=[0,.78,1.19,1.55,2.12,2.56,3.07,3.67]
export const evidence={normal:1.54,habit:1.45,twin:3.07,smile:2.56,blink:1.19,mirror:1.15,
  shadow:3.07,horn:3.07,steam:2.12,spoon:2.12}
export const area={normal:0,habit:2,twin:0,smile:2,blink:2,mirror:3,shadow:1,horn:1,steam:4,spoon:4}
export function phaseOf(v,t){return (Math.max(0,t-v.wait)*v.speed)%period}
export function panelIndex(phase){
  let i=0
  while(i+1<poses.length && phase>=(poses[i]+poses[i+1])/2)i++
  return i
}
function gesture(v,p){
  const id=v.id??0,k=v.kind
  const salute=pulse(p,.32,1.12,1.72,2.34)
  const lean=v.dir*([.151,.137,.125,.158][id]*pulse(p,.37,1.12,1.82,2.48)-.044*pulse(p,2.55,3.35,3.54,4.22))
  const anticipation=pulse(p,.01,.22,.26,.5)
  const nod=[8,19,24,10][id]*salute+(id===2?11*pulse(p,1.25,1.57,1.68,2.04):0)-3*anticipation
  const blink=pulse(p,1.29,1.45,1.69,1.85)
  const left=k==='blink'?pulse(p,.86,1,1.43,1.58):blink
  const right=k==='blink'?pulse(p,1.78,1.94,2.34,2.5):left
  const smile=k==='smile'?pulse(p,1.66,2.35,3.02,3.81):0
  const press=pulse(p,1.08,1.3,1.45,1.83)
  return {lean,left,right,nod,smile,salute,press,anticipation,wrong:k==='habit'}
}
export function poseAt(v,p){
  const kind=v.kind
  const main=gesture(v,p)
  const mirror=kind==='mirror'?gesture(v,(p+period-1.12)%period):main
  const extra=pulse(p,2.13,2.65,3.39,4.12)
  const wind=(v.wind??1)*(.62+.38*pulse(p,.58,1.71,2.5,3.7))
  const steam=wind*(kind==='steam'?1-2*pulse(p,1.12,1.78,2.77,3.53):1)
  const touch=pulse(p,2.25,2.75,3.67,4.21)
  const spoon=q=>pulse(q,2.76,2.93,3.48,3.66)
  const real=spoon(p)
  const reflection=kind==='spoon'?spoon(p+1.16):real
  return {main,mirror,extra,wind,steam,touch,spoon:real,reflection,phase:p}
}
export function pose(v,t,reveal=false){
  return poseAt(v,reveal?evidence[v.kind]:phaseOf(v,t))
}
