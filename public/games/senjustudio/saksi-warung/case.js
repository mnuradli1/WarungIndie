// Coordinates use a single 960 by 540 stage. Both inspection and drawing read the same poses.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export function step(t,a,b){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
export const mix=(a,b,f)=>a+(b-a)*f
export const shots=[
 {name:'Kasir',witness:'Bu Tini',role:'Pemilik warung',face:3,at:3.25,
   says:'“Dua rantang merah ketukar! Yang tanpa sambal saya tandai di gagangnya. Pas diambil, si Deni lewat.”',
   range:[0,6.35],tips:['Lihat gagang kedua rantang di kasir.','Periksa detik 0–6, sebelum pelayan lewat.','Ketuk ikatan pada gagang. Bentuknya menyerupai dua telinga.'],
   ask:'Apa tanda pesanan tanpa sambal?',options:['Stiker di tutup','Karet kuning di gagang','Gagang merah'],right:1,
   correction:'Bandingkan gagangnya. Ada sesuatu yang diikat di salah satunya.',
   title:'Karet kuning',short:'Karet',fact:'Bu Tini mengikat karet kuning di gagang rantang tanpa sambal.'},
 {name:'Meja',witness:'Pak Jo',role:'Pelanggan',face:5,at:7.75,
   says:'“Helm ungu lewat bawa rantang. Tapi coba lihat pantulan di kaca. Ada dua tangan di situ!”',
   range:[6.6,8.55],tips:['Lihat pantulan di belakang teh Pak Jo. Sisi kiri dan kanan bertukar.','Tonton detik 6,6–8,5 dari meja. Ikuti tanda yang sama di kaca.','Ketuk tangan yang menggenggam gagang bertanda di kaca.'],
   ask:'Siapa mengambil yang berkaret?',options:['Pemakai helm ungu','Pelayan bercelemek','Pemakai jas hujan hijau'],right:2,
   correction:'Ikuti lengan di atas karet. Kaca membalik posisi.',
   title:'Pantulan kaca',short:'Jas hijau',fact:'Di kaca terlihat lengan jas hijau mengangkat rantang berkaret. Helm ungu mengambil yang polos.'},
 {name:'Pintu',witness:'Deni',role:'Pelayan',face:4,at:14.35,
   says:'“Mas jas hijau keluar bawa rantang. Saya kira dia langsung berangkat. Lho, kok malah berhenti?”',
   range:[13.95,17.35],tips:['Ikuti rantang sampai ambang pintu.','Lihat detik 14–17,3. Putar dengan kecepatan 0,5×.','Ketuk gagang saat dua tangan bertemu. Perhatikan jari yang membuka.'],
   ask:'Ke mana rantang itu berpindah?',options:['Ke pengendara helm putih','Ke pengendara helm ungu','Kembali ke kasir'],right:0,
   correction:'Lihat siapa yang masih menggenggam setelah tangan berjas hijau lepas.',
   title:'Pindah tangan',short:'Helm putih',fact:'Di ambang pintu, jas hijau menyerahkan rantang berkaret kepada pengendara berhelm putih.'}
]
export const riders=['Jas hijau','Helm putih','Helm ungu']
export const reasons=['Ia yang pertama mengambil rantang dari kasir.','Ia melewati pintu lebih dulu.','Ia yang terakhir memegang rantang berkaret.']
export function verdict(who,why,got){
 if(!got[0])return {cam:0,msg:'Tentukan dulu tanda untuk pesanan tanpa sambal.'}
 if(!got[1])return {cam:1,msg:'Periksa lagi siapa yang mengambil pesanan di kasir.'}
 if(!got[2])return {cam:2,msg:'Buktikan dulu ke mana rantang pergi setelah keluar.'}
 if(who===2)return {cam:1,msg:'Helm ungu memang membawa rantang merah. Coba cek, apa gagangnya berkaret?'}
 if(who===0)return {cam:2,msg:'Jas hijau memang mengambilnya. Tapi saat ojek mau berangkat, tangannya sudah kosong.'}
 if(why===0)return {cam:1,msg:'Pemegang pertama belum tentu membawanya pergi. Siapa yang terlihat di kaca?'}
 if(why===1)return {cam:2,msg:'Urutan keluar tidak membuktikan isi rantang. Ikuti karet kuning sampai tangan terakhir.'}
 return who===1&&why===2?{ok:true}:{cam:2,msg:'Pilih pengendara dan alasannya.'}
}
export function pose(cam,t){
 if(cam===0){
  const pass=1330-785*step(t,4.75,6.85)-940*step(t,8.78,10.66)
  const lift=step(t,7.4,9.18),other=step(t,7.05,8.76)
  return {pass,lift,other,a:[413-559*lift**2,224-82*Math.sin(2.1*lift),1.28],b:[695+480*other**1.6,232-74*Math.sin(other*2.3),1.24],evidence:t<=shots[0].range[1]}
 }
 if(cam===1){
  const take=step(t,7.4,9.18),other=step(t,7.05,8.76)
  return {green:1160-425*step(t,4.57,6.68)+440*step(t,7.97,9.6),purple:5+251*step(t,4,6.3)-480*step(t,7.6,9.25),
   a:[584+432*take**2,219-61*Math.sin(take*2.1),.84],b:[399-380*other**1.6,224-48*Math.sin(other*2.3),.81],
   reach:step(t,5.8,7),reach2:step(t,5.25,6.77),evidence:t>=shots[1].range[0]&&t<=shots[1].range[1]}
 }
 const arrive=step(t,10.03,12.12),pass=step(t,12.42,14.15),release=step(t,14.9,16.09),depart=step(t,16.48,18)
 const green=-318+513*arrive-190*step(t,15.61,18),white=913-162*step(t,10.28,12.8)+362*depart
 return {green,white,purple:-370+1700*step(t,8.63,12.04),
  a:[green+171+126*pass+103*step(t,15,16.8)+362*depart+190*step(t,15.61,18),
     325-60*pass+65*step(t,15,16.8)+9*Math.sin(12*t)*(1-arrive+depart),1.15],
  release,reach:step(t,12.66,14.1),evidence:t>=shots[2].range[0]&&t<=shots[2].range[1]}
}
// The foreground waiter blocks the tins from the shoulder up. Project the
// tap into his original cutout, including his stride and slight rotation.
// These pairs trace the silhouette of the cap, face and apron on that cutout.
const edge=[
 [27,169,360],[110,141,407],[166,136,404],[174,159,402],
 [203,154,405],[243,162,396],[254,165,365],[262,97,341],
 [277,75,413],[304,53,437],[329,41,446],[358,36,451],
 [380,36,454],[425,20,473],[460,40,469],[479,41,465]
]
export function waiterPose(p,t){
 return {x:p.pass-51,y:636+Math.sin(12*t)*6,w:800,r:.05+.024*Math.cos(t*7)}
}
function behindWaiter(p,t,x,y){
 if(t<5||t>10.5)return false
 const actor=waiterPose(p,t),k=510/actor.w
 const a=x-actor.x,b=y-actor.y,s=Math.sin(actor.r),c=Math.cos(actor.r)
 const u=255+k*(a*c+b*s),v=479+k*(-a*s+b*c)
 if(v<edge[0][0])return false
 for(let i=1;i<edge.length;i++){
  const [to,L,R]=edge[i]
  if(v>to)continue
  const [from,l,r]=edge[i-1],f=(v-from)/(to-from)
  return u>=mix(l,L,f)&&u<=mix(r,R,f)
 }
 return false
}
export function inspect(cam,t,x,y){
 const p=pose(cam,t)
 const near=([a,b,s],handlePad=0)=>{
  // Handle, knuckles and body are hit separately, so the gap between tins stays clear.
  const xx=Math.abs(x-a)/s,yy=(y-b)/s
  return (xx<79+handlePad&&yy> -46-handlePad&&yy<=48)||(xx<94&&yy>38&&yy<187)
 }
 const reply=(title,info)=>({title,info,x,y})
 if(cam===0&&behindWaiter(p,t,x,y))return reply('Pandangan terhalang','Deni lewat persis saat pesanan diambil. Coba lihat kejadian ini dari meja.')
 if(p.evidence&&near(p.a,cam===0?8:22))return {proof:true,x:p.a[0],y:p.a[1]+28,z:cam===1?1.78:1.48,anchor:'a'}
 if(cam===0){
  if(near(p.b))return {...reply('Gagang polos','Rantang ini tak bertanda. Coba periksa gagang rantang sebelahnya sebelum pelayan lewat.'),anchor:'b'}
  if(t>shots[0].range[1])return reply('Terlambat sedikit','Putar mundur sampai kedua rantang masih di meja kasir.')
  return reply(x<470?'Bu Tini':'Dua pesanan','Tanda pesanan menempel pada salah satu gagang. Ketuk langsung bagian itu.')
 }
 if(cam===1){
  if(x<225&&y>277)return reply('Teh Pak Jo','Masih mengepul. Coba lihat kaca besar di belakangnya.')
  if(t<shots[1].range[0])return reply('Belum diangkat','Putar sedikit lagi. Tunggu tangan kurir meraih rantang berkaret di kaca.')
  if(t>shots[1].range[1])return reply('Pantulan menghilang','Mundur beberapa detik sampai kedua tangan terlihat di kaca.')
  if(near(p.b)||x<p.a[0]-100)return {...reply('Sisi kiri kaca','Gagang ini polos. Bandingkan dengan rantang satunya di kaca.'),anchor:'b'}
  return reply('Jas hujan','Telusuri lengan hijaunya sampai ke gagang rantang yang tercermin di kaca.')
 }
 if(t<8.9)return reply('Menunggu di pintu','Baru satu ojek yang menunggu. Majukan rekaman sampai kurir dari kasir tiba.')
 if(t<11.53&&Math.abs(x-p.purple)<238)return reply('Helm ungu','Rantang yang dibawanya bergagang polos. Tunggu pengendara berikutnya.')
 if(t<shots[2].range[0])return reply('Belum berangkat','Jas hijau masih berjalan. Putar sampai dua tangan bertemu.')
 if(t>shots[2].range[1])return reply('Keburu pergi','Mundur sampai kedua pengendara berhadapan di ambang pintu.')
 return reply(x>525?'Helm putih':'Jas hijau','Ketuk gagang rantang saat berpindah tangan untuk memeriksa buktinya.')
}
