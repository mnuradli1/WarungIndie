import {mode,look,label} from './portal.mjs'
const $=id=>document.getElementById(id)
export function invitation(){
 const home=$('homeScreen')
 if(look)home.classList.add(look)
 if(!mode)return
 home.classList.add('invited')
 const start=$('operasi')
 $('start').before(start)
 start.className='action'
 start.querySelector('span').textContent='Mulai operasi'
 $('start').className='bonus'
 home.querySelector('.series').textContent=label
 const h=home.querySelector('h1')
 h.setAttribute('aria-label','Operasi Kabur!')
 ;['Operasi','Kabur!'].forEach((v,i)=>{h.children[i].textContent=h.children[i].dataset.word=v})
 home.querySelector('.titleblock p').innerHTML='Pinjam baki atau kartu pers.<br>Ambil kunci, cari pintu keluar!'
}
export const howTo=icon=>'<div><i>'+icon('keys')+'</i><span><b>Operasi Kabur.</b> Dekati Danu untuk menyamar. Dengan baki dan Pelan (C), sorot memendek. Jangan dekati kaki tante!</span></div>'+
 '<div><i>'+icon('money')+'</i><span>Rara memberi kartu pers dan satu koin ekstra. Sawer atau Spasi lalu pilih lantai. Tante menoleh ke koin. Jangan melintas di depannya!</span></div>'+
 '<div><i>'+icon('arrow')+'</i><span>Bawa kunci motor ke Dapur dengan baki atau ke Studio dengan pers. Boleh pinjam keduanya.</span></div>'
export function controls(g){
 const op=!!g.op
 $('playScreen').classList.toggle('operation',op)
 $('sneak').hidden=$('coin').hidden=$('items').hidden=!op
 $('photo').hidden=$('count').hidden=op
}
export function inventory(g){
 const o=g.op,h=g.hero,s=$('sneak'),n=$('coin')
 if(s.getAttribute('aria-pressed')!==String(h.sneak)){
   s.setAttribute('aria-pressed',String(h.sneak))
   s.title=h.sneak?'Kembali lari (C)':'Mengendap (C)'
 }
 const lock=!!(o.shot||!o.coins)
 if(n.disabled!==lock)n.disabled=lock
 const b=n.lastElementChild
 if(b.textContent!==String(o.coins))b.textContent=String(o.coins)
 const list=$('items').children
 for(let i=0;i<3;i++){
   const got=i===2?o.key.got:o.guests[i].got
   if(list[i].classList.contains('got')!==got)list[i].classList.toggle('got',got)
 }
}
export function instruction(g,coarse){
 const o=g.op,h=g.hero
 if(o.locked)return !o.key.got?'Pintu terkunci! Ambil kunci di tengah.':'Ke '+o.door.name+' perlu '+o.owner.item+' dari '+o.owner.name+'.'
 if(o.meet)return o.meet.p.id==='danu'?'“Mas, tolong bawa es ini ke Dapur!”':'“Pakai kartu persku! Keluar lewat Studio.”'
 if(o.shot?.landed)return o.shot.count?'Tante melirik koin. Lewat belakangnya!':'Koin tak terdengar. Bidik lebih dekat.'
 if(g.hidden)return 'Aman di rombongan foto. Tunggu celah!'
 if(!h.press&&!h.tray){
   if(g.started&&h.x>300)return 'Belum punya akses! Cari Danu atau Rara di kiri.'
   return (coarse?'Ketuk':'Klik')+' Danu untuk menyamar atau Rara untuk koin ekstra.'
 }
 if(!o.key.got){
   if(o.call&&o.last?.id==='rara')return 'Pers + 1 koin. Sawer tante, lalu ambil kunci!'
   if(h.tray&&o.order)return 'Dikira katering! Ambil kunci di tengah.'
   if(h.tray)return h.sneak?'Pelan + baki mengecilkan sorot. Ambil kunci!':'Aktifkan Pelan agar samaran ampuh. Cari kunci!'
   return 'Ambil kunci di tengah. Sawer ke sisi lain!'
 }
 if(h.tray&&h.press)return 'Dua akses! Pilih Dapur atau Studio di kanan.'
 const door=g.exit.name+' di kanan '+(g.exit.y<300?'atas':'bawah')
 return o.call?'Kunci aman! Ke '+door+'.':'Keluar lewat '+door+'.'
}
export function advice(g,who){
 const o=g.op,h=g.hero
 if(g.caughtBy.glance?.active)return who+'Sawer ke arah sebaliknya. Lewati belakang tante saat ia melirik koin.'
 if(!h.tray)return who+'Pinjam baki Danu di kiri '+(o.guests[0].y<300?'atas':'bawah')+' agar sorot memendek.'
 if(!h.sneak)return who+'Bawa baki sambil mengendap. Nyalakan Pelan agar tante mengira kamu bagian katering.'
 return who+(o.coins?'Lempar saweran menjauhi jalurmu saat tante mendekat.':'Pakai Rute untuk memutar lewat lingkaran hijau dekat pintu.')
}
export function summary(g,homeBtn,action,lesson){
 const o=g.op,won=g.outcome==='won',gate=g.exit.name
 const msg=won?(g.exit.id==='danu'?'“Lho, es jeruk Tante ke mana?”':'“Mas pers, foto keluarga belum!”'):
   g.hero.tray?'“Lho, pelayannya kok mirip keponakan Tante?”':g.hero.press?'“Mas pers, kapan liput nikahanmu sendiri?”':
   ['“Lho, kok kabur? Salaman dulu, dong!”','“Tante simpanin kursi di sebelah jodohmu!”',
    '“Anak siapa, ya? Kok pakai batik Om?”','“Bentar, Tante panggilin sepupu dulu!”','“Tuh, Ibu nyariin dari tadi!”'][g.caughtBy.i]
 const name=won?'Lolos lewat '+gate+'!':'Ketahuan!'
 const text=won?'<div class="stats"><b>'+g.points+' poin</b> · '+o.spent+'× sawer · '+o.turns+'× menoleh</div>'+
   '<p class="small">'+(g.hero.press&&g.hero.tray?'Dua akses, satu motor. Bonus 250 poin!':g.exit.id==='rara'?'Kartu pers sukses mengantar sampai parkiran.':o.accepted?'Tante masih pesan minum. Kamu sudah di parkiran!':'Baki aman. Tante sibuk di prasmanan.')+'</p>':
   '<p class="small lesson">'+lesson()+'</p>'
 return '<div class="body"><div class="eyebrow">'+label+'</div><h2 id="heading">'+name+
   '</h2><p class="quote">'+msg+'</p>'+text+'<div class="buttons">'+homeBtn+action('retry',won?'Coba lagi':'Salam &amp; ulang','again')+'</div></div>'
}
