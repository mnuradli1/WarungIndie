// Rangkaian peristiwa disusun dari satu jam. Tidak ada partikel atau jejak
// yang ditambahkan secara kumulatif. Lompatan, rewind dan dua sudut akan cocok.
import {clamp,mix,step} from './case.js'

export const clock=Object.freeze({star:5.2,arrive:6.35,bell:9,cut:9,water:9,moon:11.6})
export const events=['Bintang','Padam','Bulan']
export const ticketClues=[
 {name:'Kasir',witness:'Bu Tini',role:'Penjaga baki',face:3,at:14.5,range:[12.25,18],
  says:'“Bubur sisa satu! Mila (Bintang) dan Pak Jo (Bulan) sama-sama bilang sudah titip sebelum gelap.”',
  tips:['Bandingkan permukaan dua karcis di baki.','Lihat baki di detik 12,3–18. Mundurkan sampai salah satu karcis terangkat.','Ketuk jejak air di tengah baki. Ikuti garisnya dari kiri ke kanan.'],
  ask:'Bagaimana jalur air di baki?',
  options:['Terputus di kedua karcis','Melintasi Bintang, terputus di Bulan','Melintasi Bulan, terputus di Bintang'],right:1,
  correction:'Cari jejak berkilau. Di atas kertas mana jejak itu bersambung?',
  title:'Jejak di baki',short:'Lapisan',fact:'Air ada di atas Bintang. Garis yang sama masuk ke bawah Bulan lalu terlihat lagi di ujungnya.'},
 {name:'Meja',witness:'Mila',role:'Pemilik Bintang',face:2,at:9.2,range:[8.45,10.65],
  says:'“Bunyinya keras sekali. Saya menoleh, ujung payung di pintu sudah mengarah ke baki.”',
  tips:['Awasi ujung payung di kiri dan permukaan baki.','Geser perlahan dari detik 8,5 ke 10,6. Lihat saat tulisan bunyi muncul.','Ketuk percikan yang mendarat di baki ketika bel berbunyi.'],
  ask:'Saat bel berbunyi, apa yang jatuh?',
  options:['Air dari dua gelas','Tak ada, baki sudah basah','Satu percikan di dua sisi baki'],right:2,
  correction:'Ikuti percikan payung saat TENG muncul.',
  title:'Satu percikan',short:'Percikan',fact:'Satu percikan dari payung jatuh melintasi kedua sisi baki tepat saat bel berbunyi. Tidak ada percikan kedua.'},
 {name:'Pintu',witness:'Deni',role:'Pelayan',face:4,at:9.15,range:[8.55,10.45],
  says:'“Pak Jo sudah masuk waktu masih terang. Baki? Dari sini ketutup kusen, Mbak.”',
  tips:['Perhatikan bel dan bohlam yang menggantung.','Bandingkan cahaya di detik 8,6–10,4 saat bel berayun.','Ketuk bel atau bohlam saat bunyi TENG terlihat.'],
  ask:'Kapan bohlam padam?',
  options:['Tepat saat bel berdentang','Sebelum Pak Jo masuk','Lama setelah bel berhenti'],right:0,
  correction:'Bandingkan bingkai persis sebelum dan sesudah TENG. Perhatikan pijar bohlamnya.',
  title:'Bel dan bohlam',short:'Dentang',fact:'Bohlam padam tepat ketika bel berbunyi. Deni melihat Pak Jo masuk lebih awal, tapi tidak melihat kapan ia menaruh karcis.'}
]
export const ticketReasons=[
 'Yang masuk duluan pasti titip duluan.',
 'Percikan saat padam mengenai karcis pertama. Karcis kedua menutupi air.',
 'Karcis basah pasti datang dari luar setelah gelap.'
]
// Resolve the chronology from the three observations instead of accepting
// the order in which the player found them. A valid order uses each tile once.
export function ticketVerdict(order,why,got){
 const missing=ticketClues.findIndex((_,i)=>!got[i])
 if(missing>=0)return {cam:missing,msg:'Bukti dari '+ticketClues[missing].name+' masih kurang.'}
 if(!Array.isArray(order)||order.length!==3||[0,1,2].some(n=>!order.includes(n)))return {cam:0,msg:'Gunakan ketiga peristiwa tepat sekali.'}
 const [star,cut,moon]=events.map((_,i)=>order.indexOf(i))
 if(star>moon)return {cam:0,msg:'Cek lapisannya. Kertas yang menutupi jejak dan kertas yang terkena air tidak bisa tertukar urutannya.'}
 if(cut<star)return {cam:1,msg:'Jika dua karcis masuk sesudah gelap, mengapa ada air di atas salah satunya? Periksa waktu percikan.'}
 if(moon<cut)return {cam:2,msg:'Masuk warung dan menitipkan karcis itu dua kejadian berbeda. Cocokkan saat bel berbunyi dengan bohlam.'}
 if(why===0)return {cam:2,msg:'Deni hanya melihat orang masuk. Dia tidak melihat baki. Perlu bukti lain untuk memastikan waktunya.'}
 if(why!==1)return {cam:1,msg:'Kertas bisa basah di dalam warung. Telusuri sumber air dari sudut meja.'}
 return {ok:true}
}

export function ticketState(t){
 const u=t-clock.bell
 const anticipation=step(t,7.88,8.55)
 const swing=step(t,8.55,9.12)
 const settle=Math.max(0,u-.12)
 const angle= -.22*anticipation+.22*swing+.38*swing*Math.cos(settle*8)*Math.exp(-settle*1.7)
 const bell=[451+Math.sin(angle)*144,54+Math.cos(angle)*144]
 const strike=u<0?step(u,-.23,0):Math.exp(-2.8*u)*Math.cos(12*u)
 const strikerAngle=strike*1.19
 const clapper=[bell[0]+60*Math.sin(angle)-58*Math.sin(strikerAngle-angle),
                bell[1]+60*Math.cos(angle)+58*Math.cos(strikerAngle-angle)]
 const lamp=[686,173]
 const tipAngle=-.10-.26*step(t,7.8,8.13)+1.26*step(t,8.13,8.73)-.83*step(t,8.73,9.65)+.22*step(t,9.65,10.45)-.29*step(t,10.45,11.35)
 const tip=[102+Math.sin(tipAngle)*266,36+Math.cos(tipAngle)*266]
 const joX=mix(1190,655,step(t,4.75,6.5))-1040*step(t,6.65,8.94)
 const star=ticketMotion(t,clock.star,0),moon=ticketMotion(t,clock.moon,1)
 return {t,u,lit:t<clock.cut,wet:t>=clock.water,ring:u>=0&&u<=1.45,firstIn:t>=clock.star,secondIn:t>=clock.moon,angle,bell,strikerAngle,clapper,lamp,tip,tipAngle,joX,star,moon}
}
// Pose of the paper, then wrist, in the overhead view. The other angle
// projects the same placement time onto the foreshortened tabletop.
function ticketMotion(t,placed,id){
 const dir=id?1:-1
 const enter=step(t,placed-1.38,placed)
 const release=step(t,placed,placed+.42)
 const retract=step(t,placed+.17,placed+1.15)
 const x=480+dir*(144+505*(1-enter))
 const y=275-(1-enter)*140-Math.sin(enter*Math.PI)*36+dir*7
 const wrist=[x+dir*(125+310*retract),y-37-37*release-195*retract]
 return {x,y,r:dir*(.105+(1-enter)*.39),height:1-enter,enter,release,retract,wrist}
}
export const trayPoint=([x,y])=>[491+(x-480)*.72,416+(y-278)*.37]
// Each droplet leaves the moving tip a fraction later. The contact points
// follow the centre line of the painted water in tray coordinates.
export const landings=[[182,247],[242,259],[302,257],[362,266],[422,280],[482,275],[542,294],[602,308],[662,301],[722,309],[782,320]]
const launchTimes=landings.map((_,i)=>8.59+i*.012)
const origins=launchTimes.map(t=>ticketState(t).tip)
const projected=landings.map(trayPoint)
export function sprayPoint(p,idx){
 const start=origins[idx],dest=projected[idx]
 const f=clamp((p.t-launchTimes[idx])/(clock.water-launchTimes[idx]))
 const y=mix(start[1],dest[1],f)-(164+idx*5)*4*f*(1-f)
 return [mix(start[0],dest[0],f),y]
}
export function ticketPose(cam,t){
 const p=ticketState(t)
 const [lo,hi]=ticketClues[cam].range
 const a=cam===0?[482,275]:cam===1?(t<launchTimes[5]?p.tip:t<9?sprayPoint(p,5):projected[5]):p.bell
 const b=cam===2?p.lamp:cam===1?p.tip:null
 return {...p,a,b,evidence:t>=lo&&t<=hi}
}
const inOval=(x,y,[a,b],rx,ry)=>((x-a)/rx)**2+((y-b)/ry)**2<=1
export function ticketInspect(cam,t,x,y){
 const p=ticketPose(cam,t)
 const reply=(title,info)=>({title,info,x,y})
 const proof=(a,zoom,anchor)=>({x:a[0],y:a[1],z:zoom,anchor,proof:true})
 if(cam===0){
  // Clickable surfaces follow both paper rectangles and the visible water.
  const onPaper=[p.star,p.moon].some(q=>{
   const a=x-q.x,b=y-q.y
   return Math.abs(a*Math.cos(q.r)+b*Math.sin(q.r))<140&&Math.abs(-a*Math.sin(q.r)+b*Math.cos(q.r))<99
  })
  if((onPaper||x>=151&&x<809&&y>=236&&y<=334)&&p.evidence)return proof(p.a,1.35,'water')
  if(t<clock.star)return reply('Baki masih kosong','Majukan rekaman. Kapan ada kertas di baki?')
  if(!p.wet)return reply('Masih kering','Ingat letak kertas ini. Perhatikan apa yang berubah saat gelap.')
  if(!p.evidence)return reply('Garis di baki','Ikuti garis ini beberapa detik lagi sampai kedua karcis terlihat utuh.')
  return reply('Dua titipan','Ketuk salah satu kertas atau jejak di antaranya.')
 }
 if(cam===1){
  const splash=t>=8.59&&t<9&&Array.from({length:11},(_,i)=>sprayPoint(p,i)).some((pt,j)=>t>=8.59+j*.012&&inOval(x,y,pt,54,50))
  const tray=x>239&&x<746&&y>342&&y<493
  const tip=inOval(x,y,p.tip,79,99)
  if(p.evidence&&(splash||tip||inOval(x,y,p.a,70,60)||(tray&&p.wet)))return {...proof(p.wet?[447,327]:p.a,1.22,'spray'),mark:p.a}
  if(t<8.45)return reply('Payung di kusen','Saat pintu bergerak, perhatikan ujung payung dan baki di bawahnya.')
  if(t>10.65)return reply('Air sudah jatuh','Mundur sampai tetesan terlihat di udara, lalu ketuk percikannya.')
  return reply('Sumber air','Lihat ujung payung, lalu ikuti percikan sampai ke baki.')
 }
 if(p.evidence&&(inOval(x,y,p.bell,113,112)||inOval(x,y,p.clapper,47,47)||inOval(x,y,p.lamp,76,102)))return {...proof([541,209],1.32,'bell'),mark:inOval(x,y,p.lamp,76,102)?p.lamp:p.bell}
 if(t<8.55){
  if(Math.abs(x-p.joX)<200&&y>200)return reply('Pak Jo sudah di sini','Deni benar soal kedatangan Pak Jo. Dari sini, apa karcisnya juga terlihat?')
  return reply('Masih terang','Perhatikan bohlam saat bel di dekatnya bergerak.')
 }
 if(t>10.45)return reply('Warung sudah gelap','Putar mundur sampai bohlam kembali menyala. Perhatikan bel di sebelahnya.')
 return reply('Dua penanda waktu','Ketuk lonceng atau bohlam untuk menyandingkan keduanya.')
}
