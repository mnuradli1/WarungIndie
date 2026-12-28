/* Cast brass proofs in the anthology drawer. The tray exists only while
   visited. Paths are engraved in two passes, a dark cut and a clean rim. */
(function (global) {
  'use strict';
  const $ = id => document.getElementById(id);
  const level = {easy:'Mudah',normal:'Normal',hard:'Sulit',nightmare:'Mimpi buruk'};
  const modes = {cut:'Director’s Cut',plus:'Main lagi +',titipan:'Titipan'};
  const fmt = n => String(n).padStart(2,'0');
  function records(id) {
    let data;
    try { data = JSON.parse(localStorage.getItem('ronda.'+id)); } catch (_) { return []; }
    if (!data || !data.records) return [];
    const rows = [];
    for (const [route,time] of Object.entries(data.records)) {
      if (!/^(easy|normal|hard|nightmare)(\.cut)?(\.plus)?(\.titipan)?$/.test(route) ||
          !Number.isSafeInteger(time) || time < 1) continue;
      const [difficulty,...suffix] = route.split('.');
      rows.push({
        order:Object.keys(level).indexOf(difficulty)*10+suffix.length,
        hard:difficulty==='hard' || difficulty==='nightmare',
        label:[level[difficulty],...suffix.map(k=>modes[k])].join(' · '),
        time:fmt(Math.floor(time/60))+':'+fmt(time%60)
      });
    }
    return rows.sort((a,b)=>a.order-b.order);
  }

  const dies = {
    // Each 80-unit coin has a 44-unit inner face, bounded by a milled edge.
    first:'M34 61V35L39 37L45 35V61M33 42L36 43V51L39 49V43L45 44 M40 36V30 M40 31C26 28 40 19 39 16C51 24 46 30 40 31Z M28 60H51 M25 27L29 29 M31 18L33 22 M51 30L55 27 M47 21L49 18',
    m01:'M26 56V22H54V56Z M30 56V26L49 29V59L30 56 M44 43H46 M38 35Q41 29 44 35L41 40Z M21 56H28 M52 56H59 M20 51L26 48 M53 48L60 51',
    m02:'M25 52V25Q39 17 55 25V52L48 57H31Z M29 31V27H51V31Z M33 28V30M38 28V30M43 28V30M48 28V30 M42 33L33 45H39L37 54L48 40H41Z M28 43H30M51 43H53 M33 58V61M46 58V61',
    m03:'M30 19H50Q53 19 53 22V57Q53 60 49 60H30Q27 60 27 57V22Q27 19 30 19Z M28 26H52M28 52H52M38 56H42 M39 23H41 M51 28L43 38L46 42L38 50 M42 38L34 33L31 35 M37 35L34 27',
    m04:'M21 29L52 23L58 27L54 31L51 42L27 46Z M23 33L54 27 M50 29L46 43 M33 46L35 52H49V49H54V59H49V56H32L28 47 M52 36L58 40L56 45L51 41 M23 41L19 49 M25 46L23 54',
    m05:'M20 30L34 22L47 30L58 23V50L47 57L34 50L20 56Z M34 22V32 M34 47V50 M47 31V40 M47 52V57 M25 46L39 39L45 45L54 35 M48 35H54V41 M29 31L24 36 M24 31L29 36',
    m06:'M18 39Q40 14 62 39Q40 64 18 39Z M49 39A9 9 0 1 1 31 39A9 9 0 1 1 49 39 M43 39A3 3 0 1 1 37 39A3 3 0 1 1 43 39 M25 27L22 23M32 23L31 19M40 22V17M48 23L49 19M55 27L58 23 M31 52V57M40 54V61M49 52V55',
    m07:'M28 30Q40 18 52 30 M23 25Q40 9 57 25 M33 35Q40 27 47 35 M38 36L43 40L40 44L35 40Z M38 42L27 55L32 59L44 45 M32 51L36 54 M42 44L52 56L56 53L46 41 M48 49L44 52',
    m08:'M21 57H59 M24 57V28H56V57 M28 57V36H52V57 M40 36V57 M32 44L36 40 M48 44L44 40 M28 32H31M34 32H37M40 32H43M46 32H49 M40 17V25 M36 21H44 M36 50L40 46L44 50',
    m09:'M22 25H57V40H22Z M22 43H57V55H22Z M33 30H46V34H33Z M27 48H36 M52 48H54 M43 42L51 51L42 60L34 52L38 43Z M40 46L42 48 M40 53L44 49 M30 56V59 M53 56V59',
    m10:'M27 27L51 22L54 30L32 56L26 57L25 51L45 26 M33 26L55 50L54 57L48 56L24 31Z M46 49L50 53 M30 29L34 33 M30 51L34 47 M49 26L47 31 M35 19Q40 16 45 19 M36 59L40 55L44 59',
    m11:'M25 48V28Q25 19 40 19Q55 19 55 28V48L50 52H30Z M29 28H51V39H29Z M40 28V39 M34 45A2 2 0 1 1 30 45A2 2 0 1 1 34 45 M50 45A2 2 0 1 1 46 45A2 2 0 1 1 50 45 M36 24H44 M31 53L25 60M49 53L55 60 M29 57H51',
    m12:'M23 55H57 M31 55L40 25L49 55 M35 39L46 48L31 55 M45 39L34 48L49 55 M42 27A2 2 0 1 1 38 27A2 2 0 1 1 42 27 M34 22Q29 27 34 32 M29 19Q21 27 29 35 M46 22Q51 27 46 32 M51 19Q59 27 51 35 M26 46H29M51 46H54',
    m13:'M22 40Q16 61 40 61Q64 61 58 40 M23 46V35H30V46Z M50 46V35H57V46Z M35 51V30H45V51Z M40 28Q32 26 40 17Q48 26 40 28 M26 32Q21 30 26 25Q32 30 26 32 M54 32Q48 30 54 25Q60 30 54 32 M34 54H46 M23 49H30 M50 49H57',
    m14:'M25 54V28L31 23H49L55 28V54Z M29 30H51V40H29Z M40 30V40 M25 33H20V40H25 M55 33H60V40H55 M29 45H34V49H29Z M46 45H51V49H46Z M38 45H42 M38 49H42 M28 55V59H33V55 M47 55V59H52V55 M33 26H36M44 26H47',
    m15:'M22 34H51Q51 54 41 55H33Q23 54 22 34Z M24 39Q37 42 50 39 M51 37Q61 35 58 43Q56 48 49 48 M23 57H54 M30 30C19 19 35 24 30 20 M38 30C29 23 43 22 38 16 M46 30C39 24 51 23 47 19 M33 45L37 49L41 45',
    m16:'M24 36Q24 21 40 21Q56 21 56 36Q56 49 40 50Q24 49 24 36Z M24 32Q16 25 23 22Q29 19 30 24 M50 24Q51 19 57 22Q64 25 56 32 M30 31L35 36 M30 36L35 31 M45 31L50 36 M45 36L50 31 M36 40L40 43L44 40 M40 43V46 M29 59L33 50L47 60L49 50L36 60 M41 22L38 26L41 30',
    hard:'M39 17L45 25L55 25L53 36L60 43L50 49L48 59L39 54L29 59L28 49L19 43L26 36L23 25L34 25Z M40 26C36 34 28 40 35 47C42 54 55 45 40 26Z M37 41Q38 45 41 45',
    door00:'M23 57V33A17 17 0 0 1 57 33V57 M28 57V33A12 12 0 0 1 52 33V57 M21 57H59 M39 36L39 26 M40 36L47 33 M36 49L38 44A4 4 0 1 1 42 44L44 49Z M29 60H51 M23 40H28 M52 40H57'
  };
  const hints = [
    '',
    'Pegang grendel sampai palangnya benar-benar masuk.',
    'Tunggu derit gagang kamar 05 sebelum melepas pegangan.',
    'Isi daya lampu dulu. Baru kunci fokus saat sosoknya mendekat.',
    'Satu jari menjaga gorden. Pakai jari lain untuk mengawasi pos.',
    'Matikan senter dulu, baru tahan napas.',
    'Ikuti irama napas. Jangan terburu-buru membuka mata.',
    'Saat ia mengendus, diam dan tahan napas. Bunyi sonar bisa memanggilnya kembali.',
    'Perhatikan telunjuk suster. Ia akan menyisir tempat terakhir kamu terlihat.',
    'Tutup laci untuk membatalkan tes jika terdengar gedoran dari laci lain.',
    'Sisakan satu barang untuk menebus giliranmu saat lawan menabur garam.',
    'Dengarkan arah bisikan kondektur sebelum memeriksa karcis berikutnya.',
    'Matikan lampu sebelum berganti frekuensi di dekat sosok itu.',
    'Jaga nyala api sebelum meminta petunjuk. Perhatikan siapa yang melepas jarinya.',
    'Setiap putaran kunci membuat penyeberang tersentak. Manfaatkan jeda singkatnya.',
    'Sambil menyeduh, awasi jari yang menyusup dari sela pagar.',
    'Kalau pintunya ditarik dari luar, tetap sembunyi sambil mengetuknya.'
  ];
  function seal(key, earned, large) {
    const path=dies[key], grad='alloy-'+key+(large?'-large':'');
    const [hi,mid,lo,ink,shadow]=earned
      ? ['#ffe8a4','#a46c37','#462918','#ffe3a3','#321f12']
      : ['#918c7f','#544f45','#242523','#c6bca6','#151717'];
    return '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      +'<defs><linearGradient id="'+grad+'" x1="20%" y1="0%" x2="78%" y2="100%">'
      +'<stop stop-color="'+hi+'"/><stop offset=".29" stop-color="'+mid+'"/><stop offset=".63" stop-color="'+lo+'"/>'
      +'<stop offset=".9" stop-color="'+mid+'"/><stop offset="1" stop-color="'+hi+'"/></linearGradient></defs>'
      +'<circle cx="40" cy="40" r="38" fill="url(#'+grad+')" stroke="'+lo+'"/>'
      +'<g fill="none" stroke="'+ink+'"><circle cx="40" cy="40" r="35" stroke-width="3" stroke-dasharray=".75 2.39"/>'
      +'<circle cx="40" cy="40" r="31.5" stroke-width=".75" fill="'+shadow+'" fill-opacity=".46"/>'
      +'<path d="M26 15Q40 8 54 15 M26 65Q40 72 54 65" opacity=".55"/>'
      +'<g stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'" stroke="'+shadow+'" stroke-width="3" transform="translate(0 1.3)"/>'
      +'<path d="'+path+'" stroke-width="1.8"/></g></g></svg>';
  }

  function open(st) {
    const modal=$('modalMedals'),grid=$('medalsGrid'),cta=$('medal-play');
    if (!modal || modal.open) return;
    const items=st.medals.slice(1,17).concat(st.medals[0],st.medals.slice(17));
    const cards=Array.from(document.querySelectorAll('.grid a.card')).slice(0,16);
    const selected=Math.max(0,cards.findIndex(a=>a.href===$('play-now').href));
    const buttons=[];
    $('medalsSummary').textContent=st.unlockedMedals+' / '+items.length+' diraih';
    grid.replaceChildren();
    function inspect(n) {
      const m=items[n], id=n+1, earned=m.ok, kind=m.id, story=n<16;
      const panel=$('medal-detail'), note=$('medal-note');
      const dest=story?n:kind==='first'?Math.max(0,cards.findIndex(c=>!c.classList.contains('cleared'))):selected;
      const card=cards[dest];
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
      $('medal-seal').innerHTML=seal(kind,earned,true);
      $('medal-state').textContent=(story?'Kisah '+fmt(id):'Istimewa')+'  /  '+(earned?'Diraih':'Belum diraih');
      $('medal-title').textContent=m.name;
      $('medal-desc').textContent=m.desc;
      cta.onclick=null;
      cta.href=card.href;
      cta.textContent=(earned?'Ulangi':'Main')+' kisah '+fmt(dest+1)+'  →';
      note.replaceChildren();
      if (story) {
        const rows=records(id);
        if (!rows.length) note.textContent=hints[id];
        else {
          const dl=document.createElement('dl');
          note.textContent='Waktu terbaik per rute';
          for(const r of rows) {
            const dt=document.createElement('dt'),dd=document.createElement('dd');
            dt.textContent=r.label; dd.textContent=r.time;
            dl.append(dt,dd);
          }
          note.append(dl);
        }
      } else if (kind==='door00') {
        note.textContent=st.epilogueOpen?'Kunci pintu sudah ada di tanganmu.':'Tamatkan tiga kisah atau masukkan sandi.';
        cta.href='#card-secret-00';
        cta.textContent=st.epilogueOpen?'Buka pintu  →':'Coba sandi  →';
        cta.onclick=e=>{e.preventDefault();modal.close();$('card-secret-00').click();};
      } else if(kind==='hard') {
        const u=new URL(card.href); u.searchParams.set('level','hard'); cta.href=u.href;
        cta.textContent='Sulit · '+fmt(dest+1)+'  →';
        note.textContent='Tantang dirimu di kisah pilihanmu, '+card.querySelector('h2').textContent+'.';
      } else {
        note.textContent=st.clearedCount+' dari 16 kisah tamat di perangkat ini.';
        if(st.clearedCount===16) cta.textContent='Mulai lagi  →';
      }
      // Keep the notes keyboard-scrollable after a rotation or text zoom.
      panel.tabIndex=0;
      panel.scrollTop=0;
    }
    items.forEach((m,i)=>{
      const b=document.createElement('button'),tag=i<16?fmt(i+1):['I','II','III'][i-16];
      b.type='button';
      b.dataset.id=m.id;
      b.className='medal-item'+(m.ok?' unlocked':'');
      b.setAttribute('aria-label',tag+' · '+m.name+(m.ok?' · diraih':' · belum diraih'));
      b.innerHTML=seal(m.id,m.ok,false)+'<span>'+tag+'</span>';
      b.onclick=()=>inspect(i);
      b.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
        e.preventDefault();
        e.stopPropagation();
        const row=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:row,ArrowUp:-row,Home:-i,End:items.length-i-1};
        const target=Math.max(0,Math.min(items.length-1,i+delta[e.key]));
        buttons[target].focus();
        inspect(target);
      };
      buttons.push(b);
      grid.append(b);
    });
    modal.showModal();
    inspect(selected);
    buttons[selected].focus();
  }
  global.NightMedals={open,records};
})(window);

