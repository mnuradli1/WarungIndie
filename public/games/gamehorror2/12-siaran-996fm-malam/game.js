/* ==========================================================================
   SIARAN 99.6 FM: PEMANCAR MALAM — 10-Loop Artisanal Indie Horror Engine
   - Loop 1: Full-bleed 240x360 live hilltop studio booth + acoustic glass
   - Loop 2: 2-frame 6 FPS uncanny portraits behind rain-streaked glass
   - Loop 3: HorrorArtisanal.renderNightPass (Bayer 4x4, dual-cone, chroma)
   - Loop 4: Zero-emoji tactile console deck + pointer capture hold buttons
   - Loop 5: HRTF 3D spatial foley + heterodyne + numbers station + vacuum
   - Loop 6: Frequency drift, forbidden 99.9 FM bleed, SOROT KACA & fake-outs
   - Loop 7: Natural lowercase Indonesian callers, logbook clues, 3 endings
   - Loop 8: 0.36s dread-beat + 3-frame lunging jumpscare + mountain dawn
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'siaran_996fm_v1';
  var boothMotion=global.matchMedia('(prefers-reduced-motion: reduce)');
  var W = 240;
  var H = 360;
  var FREQ_MIN = 88.0;
  var FREQ_MAX = 108.0;
  var BASE_MAIN_FREQ = 99.6;
  // Share one tolerance between the receiver, relay, transcript and signal
  // drain. Decimal FM steps such as 98.8 and 99.2 can differ by > 0.4 in JS.
  function inTune(distance, narrow) {
    return distance <= (narrow ? 0.4 : 0.5) + 1e-8;
  }
  var EMERGENCY_FREQ = 104.2;
  var FORBIDDEN_FREQS = [99.9, 88.8];
  var TOTAL_SHIFT_MINUTES = 270; // 00:00 -> 04:30 Subuh
  var SECONDS_PER_GAME_MIN = 0.78; // ~210s full shift

  // The operator can wait on one station for minutes. Replacing a text node
  // every frame makes screen readers repeat the same alert and churns layout.
  function readout(el,text,style){
    if(el.textContent!==text)el.textContent=text;
    if(style&&el.className!==style)el.className=style;
  }
  function meter(el,bar,pct,limit){
    var text=pct+'%';
    readout(el,text);
    if(bar.style.width!==text)bar.style.width=text;
    bar.classList.toggle('low',pct<limit);
  }

  // A delaminating double pane. The initial chip stays fixed on the
  // glass, then secondary spalls grow towards the frame with exposure.
  function drawGlassStress(g,side,stress,impact,retreat) {
    g.save();g.translate(120+side*85,128);g.scale(side,1);
    var light=.52+.32*stress+.16*impact;
    g.globalAlpha=light*(1-retreat*.45);
    var flare=g.createRadialGradient(0,0,1,0,0,11+impact*12);
    flare.addColorStop(0,'#edf8fa');flare.addColorStop(.27,'#b6ddeb99');flare.addColorStop(1,'#9cc2d100');
    g.fillStyle=flare;g.fillRect(-24,-24,48,48);
    for(var i=0;i<9;i++){
      var age=clamp(stress*1.7-(i%4)*.21,0,1);
      if(!age)continue;
      var angle=i*.698+.23*Math.sin(i*9);
      g.save();g.rotate(angle);
      var radius=(16+((i*19)%45))*age;
      g.beginPath();g.moveTo(1,0);
      for(var j=1;j<=4;j++){
        var px=radius*j*.25,py=Math.sin(i*3+j*6.9)*j*1.4*age;
        g.lineTo(px,py);
        if(j===3 && age>.5){
          g.lineTo(px+radius*.15,py+(i%2?7:-6)*age);g.moveTo(px,py);
        }
      }
      g.strokeStyle='#0f222a';g.lineWidth=1.8;g.stroke();
      g.strokeStyle='#d6eff2';g.lineWidth=.77;g.stroke();
      g.restore();
    }
    for(var ring=0;ring<3;ring++){
      g.strokeStyle='#b4d9dfbb';g.lineWidth=.8;
      g.beginPath();g.arc(0,0,2+(3+ring*7)*stress,.5+ring,3+ring*.7);g.stroke();
    }
    g.restore();
  }

  // Tarnished brass light inside the studio catches ridges of the hand.
  // Each joint has a bony swell and two creases where the pads fold under.
  function drawKnockingHand(g,fist,track,still,t,joints){
    // The studio takes the same finger positions. Leave condensation on the
    // glass and let its articulated hand cast the silhouette in front of it.
    if(!joints){
    var skin=g.createLinearGradient(-12,0,11,0);
    skin.addColorStop(0,'#191817');skin.addColorStop(.26,'#84705b');skin.addColorStop(.37,'#948668');
    skin.addColorStop(.54,'#665244');skin.addColorStop(.76,'#392727');skin.addColorStop(1,'#888778');
    g.fillStyle=skin;g.beginPath();g.moveTo(-14,55);g.lineTo(-6,17);
    g.bezierCurveTo(-4,10,-16,4,-10,-9);g.quadraticCurveTo(-1,-14,9,-8);
    g.bezierCurveTo(11,0,4,9,5,17);g.lineTo(11,55);g.fill();
    g.strokeStyle='#271715be';g.lineWidth=.8;g.beginPath();
    g.moveTo(-9,-4);g.quadraticCurveTo(2,-7,0,8);g.moveTo(-7,-4);g.lineTo(8,1);
    g.moveTo(-6,9);g.lineTo(4,11);g.moveTo(-6,12);g.lineTo(4,13);g.stroke();
    for(var vein=-2;vein<=2;vein++){
      g.beginPath();g.moveTo(vein*2,12);g.quadraticCurveTo(vein*2.8+2,21,vein*4-3,46);
      g.strokeStyle=vein%2?'#2d2119a6':'#f4ddad66';g.stroke();
    }
    for(var scar=0;scar<39;scar++){
      g.fillStyle=scar%3?'#22110d94':'#d8d2b146';
      g.fillRect(-5+(scar*7%23)*.4,scar*.79-3,.65+scar%2*.53,.83+scar%4*.25);
    }
    g.beginPath();g.moveTo(-8,40);g.lineTo(-3,29);g.lineTo(-5,23);g.lineTo(-2,15);g.lineTo(-5,8);
    g.moveTo(-3,29);g.lineTo(0,26);g.lineTo(2,20);g.strokeStyle='#3d342eaf';g.lineWidth=.7;g.stroke();
    var pad=g.createLinearGradient(-2.5,0,2.5,0);
    pad.addColorStop(0,'#2a211b');pad.addColorStop(.38,'#96876a');pad.addColorStop(.64,'#867258');pad.addColorStop(1,'#352122');
    // A local gradient follows the orientation of the bent phalanx.
    var joint=function(x,y,u,v,w,nail){
      g.save();g.translate(x,y);g.rotate(Math.atan2(u-x,y-v));g.scale(w,Math.hypot(u-x,v-y)/9);
      g.fillStyle=pad;g.beginPath();g.moveTo(-2.35,1.5);
      g.bezierCurveTo(-1.7,-5,-2.6,-6,-2.1,-9);g.bezierCurveTo(-1.7,-12,2.1,-12,2.3,-9);
      g.quadraticCurveTo(1.4,-4,2.55,1);g.closePath();g.fill();
      g.strokeStyle='#34231ed6';g.lineWidth=.77;g.beginPath();g.moveTo(-2,-7.7);
      g.quadraticCurveTo(0,-6.4,1.8,-8);g.moveTo(-1.6,-6.4);g.lineTo(1,-6.1);g.stroke();
      g.fillStyle='#281718ac';g.fillRect(.2,-5,1.1,1.65);g.fillRect(-1.4,-2,.6,.9);
      if(nail){
        g.fillStyle='#432b24';g.fillRect(-1.5,-11.5,3,4);
        g.fillStyle='#a89a77';g.beginPath();g.moveTo(-1.5,-12);g.lineTo(1.5,-11);
        g.lineTo(.9,-8);g.lineTo(-1,-8);g.fill();
      }else{
        g.fillStyle='#e0d4ada1';g.fillRect(-1.3,-10,1.8,1.6);
      }
      g.restore();
    };
    }
    for(var finger=3;finger>=-1;finger--){
      var thumb=finger===-1;
      var root=thumb?-7:finger*4.6-7;
      var flex=clamp(fist*(1.25-finger*.11),0,1);
      var spread=still?0:Math.sin(t*3+finger*.86)*(1-fist);
      var jointX=thumb?-15+6*flex:root*(1.42-.32*flex);
      var jointY=thumb?-1:-17+Math.abs(finger-1)*2+flex*4;
      var tipX=thumb?-18+19*flex:root*(1.82-.96*flex)+spread;
      var tipY=thumb?-10+4*flex:jointY+(-11+Math.abs(finger-1)*2)*(1-flex)+flex*7;
      if(track){
        g.strokeStyle='rgba(188,220,223,.22)';g.lineWidth=2;
        g.beginPath();g.moveTo(tipX,tipY);g.lineTo(tipX+1,tipY-track);g.stroke();
      }
      var width=thumb?1.18:1-finger*.055;
      if(joints){
        joints.push({x:root,y:thumb?5:-6,u:jointX,v:jointY,a:tipX,b:tipY,flex:flex,width:width});
        continue;
      }
      joint(root,thumb?5:-6,jointX,jointY,width,false);
      // As the nail turns towards the pane, the knuckle eclipses its tip.
      // Keep the bony crest visible through the foreshortened part of the arc.
      if(!thumb){
        tipX+=Math.sin(Math.PI*flex)*1.8;
        g.fillStyle='#73604b';g.beginPath();g.ellipse(jointX,jointY,2.25*width,2.6,.16,0,6.29);g.fill();
        g.fillStyle='#e9dbb78e';g.fillRect(jointX-1.5,jointY-1.8,1.9,.85);
      }
      if(Math.hypot(tipX-jointX,tipY-jointY)>2)joint(jointX,jointY,tipX,tipY,width*.86,true);
    }
  }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ==================== AUTHENTIC LOWERCASE CALLER DATABASE ====================
  // {TIME} is replaced live with the player's actual local device HH:MM.
  var HUMAN_CALLERS = [
    {
      id: 'h_hendra',
      name: 'bang hendra',
      loc: 'sopir truk pasir • tawangmangu',
      isGhost: false,
      lines: [
        '"halo radio rimba? ini hendra, truk pasir arah karanganyar."',
        '"hujannya deras banget mas di tanjakan. tolong puterin campursari biar mata melek sampai gudang."',
        '"salam buat sopir malam yang masih ngopi di jalur selatan ya."'
      ],
      airReply: 'bang hendra tertawa lega di udara. sinyal 99.6 fm terasa hangat dan stabil.'
    },
    {
      id: 'h_slamet',
      name: 'pak slamet',
      loc: 'satpam tekstil • pos barat',
      isGhost: false,
      lines: [
        '"selamat malam mas penyiar. pak slamet nih, jaga pos barat pabrik."',
        '"atap seng pos bocor melulu kena hujan. teman shift lagi beli nasi goreng di perempatan."',
        '"untung 99.6 fm masih jernih, lumayan buat nemenin ronda sampai subuh."'
      ],
      airReply: 'sapaan pak slamet mengudara jernih. beberapa pendengar pos ronda ikut terjaga.'
    },
    {
      id: 'h_rani',
      name: 'rani',
      loc: 'mahasiswi • kos melati',
      isGhost: false,
      lines: [
        '"kak, selamat dini hari. aku rani, masih lembur revisi skripsi di kamar kos."',
        '"kopi saset udah gelas ketiga, besok pagi harus maju bimbingan jam delapan."',
        '"kirim semangat dong buat yang masih melek dengerin radio rimba."'
      ],
      airReply: 'rani berterima kasih pelan sebelum menutup telepon. gardu terasa sedikit lebih hidup.'
    },
    {
      id: 'h_bagus',
      name: 'mas bagus',
      loc: 'angkringan • simpang tiga',
      isGhost: false,
      lines: [
        '"halo 99.6 fm, ini bagus angkringan simpang tiga. baru beresin terpal gerobak."',
        '"malam ini sepi karena gerimis nggak berhenti, sisa sate usus tiga tusuk sama wedang jahe."',
        '"tetap semangat jaga pemancar di atas bukit ya mas, jangan sampai masuk angin."'
      ],
      airReply: 'obrolan hangat mas bagus menstabilkan pemancar. bau hujan di luar terasa sedikit biasa lagi.'
    },
    {
      id: 'h_yati',
      name: 'bu yati',
      loc: 'bidan jaga • puskesmas lereng',
      isGhost: false,
      lines: [
        '"halo mas? saya bidan yati dari puskesmas bawah lereng."',
        '"barusan selesai bantu ibu lahiran, alhamdulillah bayinya sehat dan sudah tidur."',
        '"terima kasih radio rimba masih siaran, desa sini sepi sekali kalau hujan turun."'
      ],
      airReply: 'kabar baik dari bu yati mengalun tenang ke lembah. jarum sinyal menguat.'
    },
    {
      id: 'h_dika',
      name: 'dika',
      loc: 'montir 24 jam • ring road timur',
      isGhost: false,
      lines: [
        '"mas, masuk nggak suaraku? dika nih, montir bengkel pinggir ring road."',
        '"lagi nunggu mobil derek sambil ngelap oli. tadi baru kelar ganti fan belt pikap sayur."',
        '"siaran subuhnya nanti mulai jam setengah lima ya mas? lanjut terus."'
      ],
      airReply: 'dika berbisik, “di radio saya ada dua suaramu, mas. yang satu minta tolong.”'
    },
    {
      id: 'h_karyo',
      name: 'pak karyo',
      loc: 'petani sayur • lereng utara',
      isGhost: false,
      lines: [
        '"kulo nuwun mas penyiar. ini pak karyo, lagi muat peti kol ke bak pikap."',
        '"kabut lereng utara tebal betul malam ini, lampu kabut nggak tembus jauh."',
        '"suara radio mas jelas kok di kabin, nemenin sebelum turun ke pasar pagi."'
      ],
      airReply: 'suara ramah pak karyo menyebar ke kabin-kabin truk di lereng. pemancar stabil.'
    }
  ];

  var GHOST_CALLERS = [
    {
      id: 'g_sari',
      name: 'mbak sari',
      loc: 'halte km 19 • hutan jati',
      isGhost: true,
      archetype: 'kuntilanak',
      lines: [
        '"halo mas... saya nunggu bus di halte km 19 yang sudah lama dibongkar itu..."',
        '"sekarang jam {TIME} ya mas? dari balik pohon jati sini, lampu studio kamu terang sekali."',
        '[tawa pelan menempel di gagang telepon] "kenapa kamu nggak buka pintu gardunya?"'
      ],
      airFail: 'suara mbak sari pecah jadi desisan dingin di udara. sesuatu melangkah mendekati kaca studio.'
    },
    {
      id: 'g_darmo',
      name: 'pak darmo',
      loc: 'dusun sela • tutup 1998',
      isGhost: true,
      archetype: 'shadow',
      lines: [
        '"ngger... saya baru pulang dari dusun sela. jalannya basah dan gelap sekali."',
        '[dengung saron gamelan pelog tipis di belakang saluran]',
        '"aneh ya... dari tadi kaki saya nggak menyentuh aspal, dingin sampai ke leher..."'
      ],
      airFail: 'gamelan kuno bocor keluar dari speaker monitor. hawa tanah basah memenuhi ruang sempit ini.'
    },
    {
      id: 'g_wawan',
      name: 'wawan (shift lama)',
      loc: 'saluran internal • 000',
      isGhost: true,
      archetype: 'shadow',
      lines: [
        '"mas... ini saya, wawan. saya kedinginan di luar pagar menara."',
        '"jam di tanganmu sudah {TIME}, tolong bukakan pintu gardu sebentar saja..."',
        '[nafas berat basah sangat dekat] "kursi yang kamu duduki itu masih milik saya."'
      ],
      airFail: 'suaramu sendiri bergema terbalik di seluruh jalur pemancar. bayangan berdiri di luar kaca.'
    },
    {
      id: 'g_jamu',
      name: 'mbok jamu',
      loc: 'tanpa nomor • pagar tower',
      isGhost: true,
      archetype: 'old_woman',
      lines: [
        '"jamu mas... beras kencur hangat... saya sudah berdiri di depan pagar besi pemancar."',
        '[bunyi gesekan botol kaca pecah] "boleh saya masuk sebentar berteduh?"',
        '"kepala saya tadi jatuh di selokan menara, saya cuma butuh lampu studionya tetap nyala..."'
      ],
      airFail: 'tawa serak mbok jamu merobek speaker studio. kaca kedap suara mulai bergetar.'
    },
    {
      id: 'g_teknisi',
      name: 'teknisi gardu',
      loc: 'saluran pemancar • dalam',
      isGhost: true,
      archetype: 'old_woman',
      lines: [
        '"halo operator? saya teknisi menara. jangan matikan lampu studio ya."',
        '"biarkan lampunya menyala terang dan sorot terus ke arah kaca..."',
        '[kuku panjang menggaruk gagang telepon] "soalnya saya sudah menempel di kaca kamu."'
      ],
      airFail: 'suara asing itu lolos ke siaran utama. kabut dingin merembes dari celah pintu.'
    },
    {
      id: 'g_nadia',
      name: 'nadia',
      loc: 'nomor tidak terdaftar',
      isGhost: true,
      archetype: 'kuntilanak',
      lines: [
        '"mas, tolong jangan diputus... mobil saya terperosok ke jurang dekat menara..."',
        '[desis statis bercampur tangis terbalik]',
        '"saya sudah jalan naik ke gardu kamu... tapi tubuh saya masih duduk di kursi sopir..."'
      ],
      airFail: 'tangisan nadia membekukan ruang kendali. suara hujan di luar mendadak lenyap.'
    },
    {
      id: 'g_pendengar',
      name: 'pendengar 99.9',
      loc: 'frekuensi bawah • 99.9 mhz',
      isGhost: true,
      archetype: 'shadow',
      lines: [
        '"setiap kali kamu putar jarum ke 99.6, mulut kami di bawah menara ikut terbuka."',
        '[senandung pelog tipis naik turun]',
        '"lihat jammu, sudah {TIME}. kami sudah di depan kaca, menunggu lampumu menyala."'
      ],
      airFail: 'bisikan banyak suara menumpuk di monitor. jangkrik di hutan mendadak mati.'
    }
  ];

  var NUMBERS_WHISPERS = [
    '99.9 fm: "nol... sembilan... sembilan... enam... jangan menoleh ke kaca..."',
    '99.9 fm: "satu... dua... tiga... wawan tidak pernah turun dari bukit ini..."',
    '88.8 fm: "menara ini tidak memancar ke kota... ia memanggil yang di bawah tanah..."'
  ];

  // ==================== PERSISTENCE (HUB-COMPATIBLE) ====================
  function loadStats() {
    var fallback = { wins: 0, hardWins: 0, deaths: 0, ghostsBlocked: 0, muted: false, endings: [] };
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        hardWins: Number(parsed.hardWins) || 0,
        deaths: Number(parsed.deaths) || 0,
        ghostsBlocked: Number(parsed.ghostsBlocked) || 0,
        muted: Boolean(parsed.muted),
        endings: Array.isArray(parsed.endings) ? parsed.endings : []
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveStats(stats) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  function formatRealClock(date) {
    var d = date || new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatShiftClock(gameMinutes) {
    var c = clamp(Math.floor(gameMinutes), 0, TOTAL_SHIFT_MINUTES);
    return String(Math.floor(c / 60)).padStart(2, '0') + ':' + String(c % 60).padStart(2, '0');
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // ==================== MAIN ARTISANAL GAME ENGINE ====================
  function $(id) { return document.getElementById(id); }
  var streetNames = ['Pasar','Sekolah','Jembatan','Rel KA','Klinik','Pos ronda'];
  var reports = {
    h_hendra:'Truk saya blong. Ada yang naik ke bak. Saya turun di simpang.',
    h_slamet:'Yang jaga di pos sekarang pakai seragam saya. Namanya juga Slamet.',
    h_rani:'Kak, dari tadi ada yang ngetik di kamar kosku. Aku sudah lari sampai simpang.',
    h_bagus:'Tadi yang beli jahe sebelas orang. Bekas gelasnya cuma satu.',
    h_yati:'Mas, ambulansnya kosong. Kok dari dalam ada yang minta dibedong?',
    h_dika:'Mobil dereknya datang sendiri. Tolong arahkan saya keluar dari sini.',
    h_karyo:'Peti di pikap saya bergerak. Ada suara orang minta dibukakan.'
  };

  // Silver fascia of a field-repaired rack receiver. Only the glass,
  // Bakelite and stamped scale are baked. The signal is always live.
  function receiverFace(){
    var c=document.createElement('canvas');c.width=480;c.height=170;
    var g=c.getContext('2d');g.scale(2,2);g.translate(0,-180);
    function coating(y,height,colors){
      var v=g.createLinearGradient(0,y,0,y+height);
      colors.forEach((tone,i)=>v.addColorStop(i/(colors.length-1),tone));return v;
    }
    function ring(x,y,r,tone){
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=tone;g.fill();
    }
    var steel=['#393736','#898580','#47443b','#221e1d'];
    g.fillStyle=coating(230,32,['#221e1a','#514b47','#36312d','#181615']);
    g.fillRect(0,230,240,32);
    for(var i=0;i<142;i++){
      g.fillStyle=i%3?'#110c082c':'#fff7cd23';g.fillRect(i*67%239,231+i*17%29,i%17+1,.4);
    }
    for(var p of [[10,185,160,25],[174,185,56,25],[10,213,220,16]]){
      var [x,y,w,h]=p;
      g.strokeStyle=coating(y,h,steel);g.lineWidth=2;g.strokeRect(x-1,y-1,w+2,h+2);
      g.strokeStyle='#100c0bcc';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
      g.fillStyle=coating(y,h,['#14121590','#adcae40a','#f6ebc300','#140c0c36']);g.fillRect(x,y,w,h);
      g.fillStyle='#e3e5f80d';g.beginPath();g.moveTo(x+4,y+h);g.lineTo(x+16,y);
      g.lineTo(x+24,y);g.lineTo(x+12,y+h);g.fill();
    }
    for(var j=-10;j<=10;j++){
      g.save();g.translate(202,207);g.rotate(j*.11);
      g.fillStyle=j>4?'#fc7052':'#dac197';g.fillRect(-.35,-19,.7,j%5?2:4);g.restore();
    }
    ring(202,207,2.6,'#090a0c');ring(202,206.5,1.6,'#b5a286');
    g.fillStyle='#191719';g.fillRect(12,233,81,20);
    for(var k=15;k<92;k+=4){
      g.fillStyle=coating(232,22,['#484444','#292421','#181515']);g.fillRect(k,233,1.7,20);
      g.fillStyle='#867962';g.fillRect(k,233,.55,18);
    }
    g.fillStyle='#242122';g.fillRect(19,244,59,9);
    g.font='bold 6px monospace';g.fillStyle='#baa882';g.fillText('RIMBA • 99.6',25,251);
    for(var sx of [4,236])for(var sy of [186,225,252]){
      ring(sx,sy,2.5,'#201815');ring(sx,sy-.6,1.8,'#84705d');g.fillStyle='#221c17';g.fillRect(sx-1.5,sy-1,3,.8);
    }
    for(var ki=0;ki<4;ki++){
      var u=118+ki*30;
      ring(u+1,243,8.8,'#0f0909cb');ring(u,241,8,coating(233,16,steel));ring(u,241,7,'#131415');
      for(var a=-7;a<=7;a++){
        g.save();g.translate(u,241);g.rotate(a*.29);
        g.fillStyle='#d0be9b';g.fillRect(-.4,-10,.85,1.5);
        g.fillStyle='#65584d';g.fillRect(-.4,-7,.75,2);g.restore();
      }
      ring(u,240,5.5,coating(234,12,['#71624a','#302d27','#18191b']));
      g.fillStyle='#cfbb94';g.textAlign='center';g.fillText(['FM','LMP','SOROT','RF'][ki],u,257);
    }
    return c;
  }

  class Siaran996Game {
    constructor() {
      this.stats = loadStats();
      this.hardMode = false;
      this.phase = 'start'; // 'start' | 'playing' | 'paused' | 'dread' | 'scare' | 'dawn' | 'gameover' | 'victory'
      this.rafId = null;
      this.lastFrameTime = 0;
      this.elapsedTime = 0;

      // Pointer & gyro state
      this.draggingCanvas = false;
      this.draggingSlider = false;
      this.lastTickFreq = BASE_MAIN_FREQ;
      this.camParallaxX = 0;
      this.camParallaxY = 0;

      // Tracked timers & external pause flag (zero ghost timers across Retry!)
      this._flashTimer = null;
      this._shakeTimer = null;
      this._clockInterval = null;
      this.externalPaused = false;

      // Offscreen 240x360 artisanal render buffers
      this.bufCanvas = document.createElement('canvas');
      this.bufCanvas.width = W;
      this.bufCanvas.height = H;
      this.bufCtx = this.bufCanvas.getContext('2d', { willReadFrequently: true });

      // Pre-baked artisanal surfaces & multi-frame uncanny portraits
      var HA = global.HorrorArtisanal;
      this.surfaces = {
        plaster: HA ? HA.bakeSurface(W, H, 'plaster', 12) : null,
        wood: HA ? HA.bakeSurface(W, 160, 'wood', 33) : null,
        steel: HA ? HA.bakeSurface(W, 185, 'morgue_steel', 57) : null
      };
      this.portraits = {
        shadow: HA ? [HA.bakePortrait('shadow', 0), HA.bakePortrait('shadow', 1)] : null,
        kuntilanak: HA ? [HA.bakePortrait('kuntilanak', 0), HA.bakePortrait('kuntilanak', 1)] : null,
        old_woman: HA ? [HA.bakePortrait('old_woman', 0), HA.bakePortrait('old_woman', 1)] : null
      };
      this.dustMotes = HA ? HA.createDustMotes(26, W, H) : [];

      // Rain droplets & glass beads
      this.rainDrops = [];
      for (var i = 0; i < 42; i++) {
        this.rainDrops.push({
          x: 10 + Math.random() * 224,
          y: 52 + Math.random() * 136,
          len: 5 + Math.random() * 8,
          spd: 95 + Math.random() * 85
        });
      }
      this.glassBeads = [];
      for (var b = 0; b < 18; b++) {
        this.glassBeads.push({
          x: 16 + Math.random() * 208,
          y: 56 + Math.random() * 124,
          spd: 6 + Math.random() * 11
        });
      }

      // Shared Engines
      this.proAudio = (global.RadioAudio && global.RadioAudio.proAudio)
        || (global.HorrorAudioPro ? global.HorrorAudioPro.create('forest_booth') : null);
      this.mic = global.HorrorMic ? global.HorrorMic.create() : null;
      this.gyro = global.HorrorGyro ? global.HorrorGyro.create({ maxDeg: 28, smooth: 0.18 }) : null;
      this.micLevel = 0;

      // Default idle state for live title screen booth animation
      this.state = this._createInitialState(false);

      this._cacheDOM();
      this.outImg = this.ctx.createImageData(W, H);
      window.HorrorArtisanal?.fitCamera?.(this.bufCtx,this.ctx,this.outImg);
      this._bindEvents();
      window.Malam?.dialogueWhen?.(()=>{
        const s=this.state;
        return this.phase==='playing' && !s.activeCaller && !s.dispatch && !s.relay &&
          !s.spectrum && !s.chorus && !s.spill && !s.spotHeld && s.windowState==='idle' &&
          s.hijackState==='idle' && s.nextWindowTimer>3 && s.nextHijackTimer>3 && s.nextCallerTimer>2;
      });
      window.Malam?.incident?.((event) => {
        var d = this.state.district;
        if(event.rare)d.reverseTape=true;
        if (this.phase !== 'playing' || this.state.dispatch) return;
        d.phase = event.phase;
        d.phantom = event.rare ? 4 : 2;
        d.imprint = d.missing.length ? d.missing[event.index % d.missing.length] : 'Wawan';
      });
      this._initStartUI();
      this._startClockTicker();

      // Start live background booth loop immediately!
      this.lastFrameTime = performance.now();
      this._nextFrame = this._loop.bind(this);
      this.rafId = requestAnimationFrame(this._nextFrame);
    }

    _createInitialState(hard) {
      var humans = shuffle(HUMAN_CALLERS);
      var ghosts = shuffle(GHOST_CALLERS);
      var queue = [];
      var hIdx = 0, gIdx = 0;
      for (var i = 0; i < 14; i++) {
        var pickGhost = (i === 0) ? (Math.random() < 0.45) : (i % 2 === 1 ? Math.random() < 0.65 : Math.random() < 0.42);
        if (pickGhost && gIdx < ghosts.length) queue.push(ghosts[gIdx++]);
        else if (hIdx < humans.length) queue.push(humans[hIdx++]);
        else if (gIdx < ghosts.length) queue.push(ghosts[gIdx++]);
      }

      return {
        gameMinutes: 0,
        stability: 86,
        sanity: 100,
        currentFreq: BASE_MAIN_FREQ,
        mainTargetFreq: BASE_MAIN_FREQ,
        driftTargetFreq: BASE_MAIN_FREQ,
        nextDriftTimer: hard ? 16 : 22,
        lightOn: true,
        spotHeld: false,
        spotHeat: 0,
        darkBlind: 0,
        darkClaustrophobiaGrace: 0,

        // Hijack & Forbidden Numbers Station
        hijackState: 'idle', // 'idle' | 'warning' | 'active'
        hijackTimer: 0,
        hijackDuration: 0,
        nextHijackTimer: hard ? 24 : 33,
        hijackNoteTimer: 0,
        hijackNoteStep: 0,
        jamCooldown: 0,
        forbiddenDwell: 0,
        forbiddenPulseTimer: 0,
        secretUnlocked: false,

        // Callers
        dispatch:null, district:{saved:[], missing:[], clinic:0, watch:0, closed:-1, lastRoad:-1,
          returned:[], traps:0, fragments:[], lastVoice:null, wrongTurns:0, imprint:null, phantom:0, phase:0},
        relay: null, relaysDone: 0, rescued: 0,
        callerQueue: queue,
        activeCaller: null,
        nextCallerTimer: hard ? 9 : 12,
        logMessage: 'Di balik desis hujan, jaga 99.6 sampai jernih. Ada gelombang merah kedua? Putus telepon.',
        logClass: '',

        // Acoustic Glass Entity
        windowState: 'idle', // 'idle' | 'approach' | 'knocking'
        windowSide: 'left',
        windowKind: 'kuntilanak',
        windowTimer: 0,
        windowExposure: 0,
        windowMaxExposure: hard ? 5.2 : 6.5,
        windowHideProgress: 0,
        windowHideRequired: hard ? 3.2 : 2.8,
        windowKnockInterval: 0,
        nextWindowTimer: hard ? 40 : 54,

        // Psychological Peripheral Hallucinations
        fakePeekTimer: 0,
        fakePeekSide: 'right',
        fakePeekKind: 'shadow',
        nextFakePeekTimer: 16 + Math.random() * 14,
        nextTokekTimer: 14 + Math.random() * 18,
        nextFalseCueTimer: (hard ? 20 : 28) + Math.random() * 15,

        // Audio/Visual FX
        tension: 0,
        vuLevel: 0.72,
        wavePhase: 0,
        lightningAlpha: 0,
        heartbeatTimer: 0,
        hijackMidLaughDone: false,
        micPunishCooldown: 0,
        micAlertTimer: 0,
        visibilityWasHidden: false,

        // Loop 8 Choreography
        dreadTimer: 0,
        scareTimer: 0,
        dawnTimer: 0,
        scareArchetype: 'kuntilanak',
        scareTitle: '',
        scareCause: '',
        scareTip: '',

        // Run stats
        run: {
          humanAired: 0,
          ghostsAired: 0,
          ghostsCut: 0,
          hijacksCleared: 0,
          knocksSurvived: 0
        }
      };
    }

    _cacheDOM() {

      this.dom = {
        shell: $('app-shell'),
        canvas: $('booth-canvas'),
        radarTop: $('radar-top'),
        radarLeft: $('radar-left'),
        radarRight: $('radar-right'),
        fxFlash: $('fx-flash'),

        hudTop: $('hud-top'),
        consoleDeck: $('console-deck'),
        boothWhisper: $('booth-whisper'),
        btnGyroRecenter: $('btn-gyro-recenter'),

        screenStart: $('screen-start'),
        screenGameOver: $('screen-gameover'),
        screenVictory: $('screen-victory'),

        startRealClock: $('start-real-clock'),
        returningMsg: $('returning-msg'),
        startStatsLine: $('start-stats-line'),
        btnHardMode: $('btn-hard-mode'),
        kliwonState: $('kliwon-state'),
        btnMicToggle: $('btn-mic-toggle'),
        micToggleLabel: $('mic-toggle-label'),
        btnGyroToggle: $('btn-gyro-toggle'),
        gyroChipLbl: $('gyro-chip-lbl'),
        btnStart: $('btn-start'),

        boothStatusPill: $('booth-status-pill'),
        boothStatusText: $('booth-status-text'),
        shiftClock: $('shift-clock'),
        targetFreqBadge: $('target-freq-badge'),
        hudMicIndicator: $('hud-mic-indicator'),
        hudMicDot: $('hud-mic-dot'),
        btnMute: $('btn-mute'),
        icoSoundOn: $('ico-sound-on'),
        icoSoundOff: $('ico-sound-off'),
        btnHelp: $('btn-help'),

        valStability: $('val-stability'),
        barStability: $('bar-stability'),
        valSanity: $('val-sanity'),
        barSanity: $('bar-sanity'),

        freqReadout: $('freq-readout'),
        signalLockTag: $('signal-lock-tag'),
        freqSlider: $('freq-slider'),

        callerPanel: $('caller-panel'),
        callerLed: $('caller-led'),
        callerTitle: $('caller-title'),
        callerMeta: $('caller-meta'),
        callerTimerWrap: $('caller-timer-wrap'),
        callerTimerBar: $('caller-timer-bar'),
        callerTranscript: $('caller-transcript'),
        callerActions: $('caller-actions'),
        btnCallerAir: $('btn-caller-air'),
        btnCallerCut: $('btn-caller-cut'),

        btnSpot: $('btn-spot'),
        spotSub: $('spot-sub'),
        btnJam: $('btn-jam'),
        jamSub: $('jam-sub'),
        btnBoothLight: $('btn-booth-light'),
        lightBtnLabel: $('light-btn-label'),
        lightSub: $('light-sub'),

        modalHelp: $('modal-help'),
        btnResume: $('btn-resume'),
        logbookSecret: $('logbook-secret'),
        statWins: $('stat-wins'),
        statHardWins: $('stat-hard-wins'),
        statDeaths: $('stat-deaths'),
        statGhosts: $('stat-ghosts'),

        gameoverKicker: $('gameover-kicker'),
        gameoverTitle: $('gameover-title'),
        gameoverReason: $('gameover-reason'),
        gameoverTip: $('gameover-tip'),
        gameoverSummary: $('gameover-summary'),
        btnRetry: $('btn-retry'),

        victoryKicker: $('victory-kicker'),
        victoryTitle: $('victory-title'),
        victoryStory: $('victory-story'),
        victoryLogHead: $('victory-log-head'),
        victoryLogBody: $('victory-log-body'),
        victoryEndingsBar: $('victory-endings-bar'),
        victorySummary: $('victory-summary'),
        btnReplay: $('btn-replay')
      };

      this.ctx = this.dom.canvas.getContext('2d');
      global.RadioAudio.setShakeCallback(this._triggerShake.bind(this));
    }

    _bindEvents() {
      var self = this;

      this.dom.btnHardMode.addEventListener('click', function () {
        self.hardMode = !self.hardMode;
        self.dom.btnHardMode.classList.toggle('active', self.hardMode);
        self.dom.btnHardMode.setAttribute('aria-pressed', String(self.hardMode));
        self.dom.kliwonState.textContent = self.hardMode ? 'aktif' : 'normal';
        if (global.RadioAudio.initialized) global.RadioAudio.playSwitchClick(self.hardMode);
      });

      if (this.dom.btnMicToggle) {
        this.dom.btnMicToggle.addEventListener('click', function () { self._toggleMicOptIn(); });
      }
      if (this.dom.btnGyroToggle) {
        this.dom.btnGyroToggle.addEventListener('click', function () { self._toggleGyroOptIn(); });
      }
      if (this.dom.btnGyroRecenter) {
        this.dom.btnGyroRecenter.addEventListener('click', function () {
          if (self.gyro) self.gyro.recenter();
        });
      }

      this.dom.btnStart.addEventListener('click', function () { self.startGame(); });
      this.dom.btnRetry.addEventListener('click', function () { self.startGame(); });
      this.dom.btnReplay.addEventListener('click', function () { self.startGame(); });

      this.dom.btnMute.addEventListener('click', function () {
        self.stats.muted = !self.stats.muted;
        saveStats(self.stats);
        global.RadioAudio.setMuted(self.stats.muted);
        self._syncMuteIcon();
      });

      this.dom.btnHelp.addEventListener('click', function () {
        if (self.phase === 'playing') self.pauseGame();
      });
      this.dom.btnResume.addEventListener('click', function () {
        if (self.phase === 'paused') self.resumeGame();
      });

      // Frequency Slider (with pointerCapture + lostpointercapture so shake never drops drag!)
      var slider = this.dom.freqSlider;
      var syncSliderFromClientX = function (clientX) {
        var rect = slider.getBoundingClientRect();
        if (!rect.width) return;
        var ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
        self._setFrequency(FREQ_MIN + ratio * (FREQ_MAX - FREQ_MIN));
      };
      slider.addEventListener('input', function (e) {
        if (self.phase !== 'playing') return;
        self._setFrequency(parseFloat(e.target.value));
      });
      slider.addEventListener('pointerdown', function (e) {
        if (self.phase !== 'playing' || self.draggingSlider || self.draggingCanvas) {
          e.preventDefault();
          return;
        }
        self.draggingSlider = {id:e.pointerId};
        if (slider.setPointerCapture) {
          try { slider.setPointerCapture(e.pointerId); } catch (err) {}
        }
        syncSliderFromClientX(e.clientX);
      });
      slider.addEventListener('pointermove', function (e) {
        if (self.draggingSlider?.id !== e.pointerId || self.phase !== 'playing') return;
        e.preventDefault();
        syncSliderFromClientX(e.clientX);
      });
      var endSliderDrag = function (e) {
        if (self.draggingSlider?.id === e.pointerId) self.draggingSlider = false;
      };
      slider.addEventListener('pointerup', endSliderDrag);
      slider.addEventListener('pointercancel', endSliderDrag);
      slider.addEventListener('lostpointercapture', endSliderDrag);

      // Direct Canvas Pointer Drag (tune frequency smoothly by dragging glass/console)
      var canvas = this.dom.canvas;
      canvas.addEventListener('pointerdown', function (e) {
        if (self.phase !== 'playing' || self.state.dispatch) return;
        e.preventDefault();
        if (self.draggingCanvas || self.draggingSlider) return;
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        self.draggingCanvas = {
          id:e.pointerId, x:e.clientX, startY:e.clientY, value:self.state.currentFreq, fine:false
        };
      });
      canvas.addEventListener('pointermove', function (e) {
        var dial=self.draggingCanvas;
        if (dial?.id !== e.pointerId || self.phase !== 'playing') return;
        e.preventDefault();
        var rect = canvas.getBoundingClientRect();
        // Pull down to engage the vernier, then turn four times more
        // slowly. Preserve the fraction between ticks and never jump on shift.
        var fine = e.clientY - dial.startY >= (dial.fine ? 16 : 28);
        var deltaPx = e.clientX - dial.x;
        dial.x = e.clientX;
        dial.fine = fine;
        var scaleWidth=global.SiaranSet?.live
          ? Math.min(rect.width,rect.height*W/H) : rect.width;
        var mhzPerPx = (FREQ_MAX - FREQ_MIN) / Math.max(190, scaleWidth * 1.15);
        dial.value = clamp(dial.value + deltaPx * mhzPerPx * (fine ? .25 : 1), FREQ_MIN, FREQ_MAX);
        self._setFrequency(dial.value);
      });
      var endCanvasDrag = function (e) {
        if (self.draggingCanvas?.id === e.pointerId) self.draggingCanvas = false;
      };
      canvas.addEventListener('pointerup', endCanvasDrag);
      canvas.addEventListener('pointercancel', endCanvasDrag);
      canvas.addEventListener('lostpointercapture', endCanvasDrag);

      // Hold Button: SOROT KACA (pointerCapture so screen shake never drops hold!)
      var spotBtn = this.dom.btnSpot;
      var setSpot = function (held) {
        if (self.phase !== 'playing') {
          self.state.spotHeld = false;
          spotBtn.classList.remove('held');
          return;
        }
        if (self.state.spotHeld === held) return;
        self.state.spotHeld = held;
        spotBtn.classList.toggle('held', held);
        self.dom.spotSub.textContent = held ? 'menyorot...' : 'tahan';
        global.RadioAudio.playSwitchClick(held);
        if (!held) {
          self.state.darkBlind = Math.min(0.62, self.state.darkBlind + 0.28);
        } else if (self.state.windowState === 'knocking') {
          // Shining floodlight directly on knocking face provokes it!
          self.state.windowExposure += 0.9;
          self.state.glassImpact=.32;
          self.state.glassDrag=false;
          global.RadioAudio.playWindowKnock(self.state.windowSide, 1.0);
          global.RadioAudio.vibrate([70, 30, 90], 'heavy');
          self._setRadioLog('jangan sorot wajahnya di kaca — matikan lampu studio!', 'log-danger');
        }
      };
      spotBtn.addEventListener('pointerdown', function (e) {
        if (self.phase !== 'playing') return;
        e.preventDefault();
        if (spotBtn.setPointerCapture) {
          try { spotBtn.setPointerCapture(e.pointerId); } catch (err) {}
        }
        setSpot(true);
      });
      spotBtn.addEventListener('pointerup', function () { setSpot(false); });
      spotBtn.addEventListener('pointercancel', function () { setSpot(false); });
      spotBtn.addEventListener('lostpointercapture', function () { setSpot(false); });

      // Caller Screening Buttons
      document.querySelectorAll('[data-line]').forEach(function (btn) {
        btn.onclick = function () { self._traceReturn(Number(btn.dataset.line)); };
      });
      document.querySelectorAll('[data-street]').forEach(function (btn) {
        btn.onclick = function () { self._chooseStreet(Number(btn.dataset.street)); };
      });
      this.dom.btnCallerAir.addEventListener('click', function () { self._resolveCaller('air'); });
      this.dom.btnCallerCut.addEventListener('click', function () { self._resolveCaller('cut'); });

      // Hardware Switches
      this.dom.btnJam.addEventListener('click', function () { self._triggerJamPurge(); });
      this.dom.btnBoothLight.addEventListener('click', function () { self._toggleBoothLight(); });

      // Keyboard desktop parity
      global.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          if (self.phase === 'playing') { e.preventDefault(); self.pauseGame(); }
          else if (self.phase === 'paused' && !self.externalPaused) { e.preventDefault(); self.resumeGame(); }
          return;
        }
        if (self.phase !== 'playing') return;
        if(self.state.chorus || self.state.spill || self.state.spectrum) return;
        if (self.state.dispatch) {
          if (!e.repeat && (e.key === '1' || e.key === '2')) self._chooseStreet(self.state.dispatch.path.length*2 + Number(e.key)-1);
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          self._setFrequency(self.state.currentFreq - (e.shiftKey ? .1 : .2));
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          self._setFrequency(self.state.currentFreq + (e.shiftKey ? .1 : .2));
        } else if (e.key === 'l' || e.key === 'L') {
          if(!e.repeat)self._toggleBoothLight();
        } else if (e.key === 'b' || e.key === 'B' || e.key === 'j' || e.key === 'J') {
          self._triggerJamPurge();
        } else if (e.key === '1' || e.key === 'y' || e.key === 'Y') {
          if (self.state.activeCaller) self._resolveCaller('air');
        } else if (e.key === '2' || e.key === 'n' || e.key === 'N') {
          if (self.state.activeCaller) self._resolveCaller('cut');
        } else if (e.key === ' ') {
          e.preventDefault();
          setSpot(true);
        }
      });
      global.addEventListener('keyup', function (e) {
        if (e.key === ' ') setSpot(false);
      });
      global.addEventListener('blur', function () {
        self.draggingCanvas = false;
        self.draggingSlider = false;
        setSpot(false);
      });

      document.addEventListener('visibilitychange', function () { self._handleVisibilityChange(); });

      // WarungIndie.com parent iframe mute / pause bridge
      if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
        global.WarungIndieSDK.onParentCommand('mute', function (muted) {
          self.stats.muted = !!muted;
          saveStats(self.stats);
          global.RadioAudio.setMuted(self.stats.muted);
          self._syncMuteIcon();
        });
        var ownsParentPause = false;
        global.WarungIndieSDK.onParentCommand('pause', function (paused) {
          if (self.externalPaused === paused) return;
          self.externalPaused = paused;
          if (paused) {
            ownsParentPause = self.phase === 'playing';
            if (ownsParentPause) self.pauseGame();
            else if (self.phase !== 'paused') global.RadioAudio.setPaused(true);
          } else {
            if (ownsParentPause && self.phase === 'paused') self.resumeGame();
            else if (self.phase !== 'paused') global.RadioAudio.setPaused(false);
            ownsParentPause = false;
          }
        });
      }
    }

    _clearTransientTimers() {
      if (this._flashTimer) {
        clearTimeout(this._flashTimer);
        this._flashTimer = null;
      }
      if (this._shakeTimer) {
        clearTimeout(this._shakeTimer);
        this._shakeTimer = null;
      }
      if (this.dom && this.dom.fxFlash) {
        this.dom.fxFlash.classList.remove('flash-red', 'flash-amber');
      }
      if (this.dom && this.dom.shell) {
        this.dom.shell.classList.remove('shake-light', 'shake-heavy');
      }
    }

    _startClockTicker() {
      var self = this;
      var updateClock = function () {
        self.dom.startRealClock.textContent = formatRealClock(new Date()) + ' WIB';
      };
      updateClock();
      if (this._clockInterval) clearInterval(this._clockInterval);
      this._clockInterval = setInterval(updateClock, 15000);
    }

    _initStartUI() {
      this._syncMuteIcon();
      this._refreshArchiveStats();

      var s = this.stats;
      var now = new Date();
      var hr = now.getHours();
      var msg = '';

      if (s.deaths > 0 || s.wins > 0) {
        if (s.deaths >= 2 && s.wins === 0) {
          msg = 'buku log mencatat ' + s.deaths + ' operator sebelumnya turun sebelum subuh. kursi ini masih hangat.';
        } else if (s.wins > 0 && s.deaths > 0) {
          msg = 'kamu kembali pukul ' + formatRealClock(now) + '. suara di balik 99.6 fm masih mengingat langkahmu.';
        } else if (s.wins > 0) {
          msg = 'kamu pernah bertahan ' + s.wins + ' kali hingga subuh. tapi malam ini kacanya terasa lebih dingin.';
        } else {
          msg = 'shift sebelumnya terputus pukul ' + formatRealClock(now) + '. headphone di meja masih lembap.';
        }
      } else if (hr >= 22 || hr <= 4) {
        msg = 'sudah pukul ' + formatRealClock(now) + ' di tempatmu. jam ketika sinyal bawah tanah paling jernih.';
      }

      if (msg) {
        this.dom.returningMsg.textContent = msg;
        this.dom.returningMsg.hidden = false;
      }
    }

    _refreshArchiveStats() {
      var s = this.stats;
      this.dom.startStatsLine.textContent =
        'arsip gardu: ' + s.wins + ' selamat • ' + s.deaths + ' gugur • ' + s.ghostsBlocked + ' diblokir';
      this.dom.statWins.textContent = String(s.wins);
      this.dom.statHardWins.textContent = String(s.hardWins);
      this.dom.statDeaths.textContent = String(s.deaths);
      this.dom.statGhosts.textContent = String(s.ghostsBlocked);
    }

    _syncMuteIcon() {
      this.dom.icoSoundOn.hidden = this.stats.muted;
      this.dom.icoSoundOff.hidden = !this.stats.muted;
    }

    _toggleMicOptIn() {
      var btn = this.dom.btnMicToggle;
      var lbl = this.dom.micToggleLabel;
      var self = this;
      if (!btn || !lbl) return;

      if (!this.mic || !this.mic.isSupported()) {
        btn.classList.remove('active');
        btn.classList.add('denied');
        lbl.textContent = 'Mic: N/A';
        return;
      }
      if (this.mic.isEnabled()) {
        this.mic.disable();
        this.micLevel = 0;
        btn.classList.remove('active', 'denied');
        btn.setAttribute('aria-pressed', 'false');
        lbl.textContent = 'Mic: Mati';
        this._syncMicHUD();
        return;
      }
      lbl.textContent = 'Mic: ...';
      this.mic.enable().then(function (res) {
        if (res && res.ok) {
          btn.classList.add('active');
          btn.classList.remove('denied');
          btn.setAttribute('aria-pressed', 'true');
          lbl.textContent = 'Mic: Aktif';
        } else {
          btn.classList.remove('active');
          btn.classList.add('denied');
          lbl.textContent = 'Mic: Ditolak';
        }
        self._syncMicHUD();
      });
    }

    _toggleGyroOptIn() {
      var btn = this.dom.btnGyroToggle;
      var lbl = this.dom.gyroChipLbl;
      var self = this;
      if (!btn || !lbl) return;

      if (!this.gyro || !this.gyro.isSupported()) {
        btn.classList.add('denied');
        lbl.textContent = 'Gyro: N/A';
        return;
      }
      if (this.gyro.isEnabled()) {
        this.gyro.disable();
        btn.classList.remove('active', 'denied');
        btn.setAttribute('aria-pressed', 'false');
        lbl.textContent = 'Gyro: Mati';
        this.dom.btnGyroRecenter.hidden = true;
        return;
      }
      this.gyro.enable().then(function (res) {
        if (res && res.ok) {
          btn.classList.add('active');
          btn.classList.remove('denied');
          btn.setAttribute('aria-pressed', 'true');
          lbl.textContent = 'Gyro: Aktif';
        } else {
          btn.classList.add('denied');
          lbl.textContent = 'Gyro: Ditolak';
        }
      });
    }

    _syncMicHUD() {
      var ind = this.dom.hudMicIndicator;
      if (!ind) return;
      var enabled = !!(this.mic && this.mic.isEnabled());
      if(ind.hidden===enabled)ind.hidden=!enabled;
      if (enabled && this.dom.hudMicDot) {
        var lvl = this.micLevel || 0;
        ind.classList.toggle('hot', lvl > 0.42);
        var sc = 1 + Math.min(0.55, lvl * 0.7);
        this.dom.hudMicDot.style.transform = 'scale(' + sc.toFixed(2) + ')';
      }
    }

    // ==================== LIFECYCLE ====================

    startGame() {
      window.Malam?.begin();
      this.nightmare = !!window.Malam?.nightmare;
      this.plus = !!window.Malam?.plus;
      $('chorus').hidden=true;
      $('spill').hidden=true;
      $('spectrum').hidden=true;
      $('dispatch').hidden = true;
      this._clearTransientTimers();
      this.draggingCanvas = false;
      this.draggingSlider = false;
      this.externalPaused = false;
      this.lastTickFreq = BASE_MAIN_FREQ;

      global.RadioAudio.init();
      global.RadioAudio.reset();
      global.RadioAudio.setMuted(this.stats.muted);
      global.RadioAudio.setPaused(false);
      if (this.proAudio && !global.RadioAudio.proAudio) {
        this.proAudio.ensure();
        this.proAudio.setMuted(this.stats.muted);
      }
      global.RadioAudio.playSwitchClick(true);

      this.state = this._createInitialState(this.hardMode);
      this.phase = 'playing';
      this.lastFrameTime = performance.now();

      var shareModal = document.getElementById('horror-share-modal');
      if (shareModal) shareModal.classList.remove('open');

      this.dom.screenStart.hidden = true;
      this.dom.screenGameOver.hidden = true;
      this.dom.screenVictory.hidden = true;
      this.dom.modalHelp.hidden = true;
      this.dom.hudTop.hidden = false;
      this.dom.consoleDeck.hidden = false;
      this.dom.boothWhisper.hidden = true;
      this.dom.btnGyroRecenter.hidden = !(this.gyro && this.gyro.isEnabled());
      this.dom.logbookSecret.hidden = true;

      this.dom.radarTop.classList.remove('active', 'amber');
      this.dom.radarLeft.classList.remove('active');
      this.dom.radarRight.classList.remove('active');
      this.dom.barStability.classList.remove('low');
      this.dom.barSanity.classList.remove('low');
      this.dom.callerTimerBar.style.width = '100%';
      this.dom.btnBoothLight.classList.remove('urgent');

      this.dom.freqSlider.value = BASE_MAIN_FREQ.toFixed(1);
      this.dom.btnSpot.classList.remove('held');
      this.dom.spotSub.textContent = 'tahan';
      this._syncLightButton();
      this._syncJamButton();
      this._syncMicHUD();
      this._renderCallerIdle();
      this._syncHUD();

      document.title = '[ON AIR] 00:00 • 99.6 FM';
    }

    pauseGame() {
      if (this.phase !== 'playing') return;
      this.phase = 'paused';
      this.draggingCanvas = false;
      this.draggingSlider = false;
      this.state.spotHeld = false;
      this.dom.btnSpot.classList.remove('held');
      this.dom.spotSub.textContent = 'tahan';
      this._refreshArchiveStats();
      this.dom.modalHelp.hidden = false;
      global.RadioAudio.setPaused(true);
      document.title = '[JEDA] 99.6 FM';
    }

    resumeGame() {
      if (this.phase !== 'paused') return;
      this.externalPaused = false;
      this.phase = 'playing';
      this.dom.modalHelp.hidden = true;
      global.RadioAudio.setPaused(false);
      this.lastFrameTime = performance.now();
    }

    _handleVisibilityChange() {
      if (this.phase !== 'playing') return;
      if (document.hidden) {
        this.state.visibilityWasHidden = true;
        this.draggingCanvas = false;
        this.draggingSlider = false;
        this.state.spotHeld = false;
        this.dom.btnSpot.classList.remove('held');
        global.RadioAudio.setPaused(true);
        document.title = '99.6 fm — jangan tinggalkan meja siaran...';
      } else {
        if (!this.externalPaused) global.RadioAudio.setPaused(false);
        this.lastFrameTime = performance.now();
        if (this.state.visibilityWasHidden) {
          this.state.visibilityWasHidden = false;
          var nudge = Math.random() < 0.5 ? -0.6 : 0.6;
          this._setFrequency(this.state.currentFreq + nudge);
          this.state.sanity = Math.max(8, this.state.sanity - 4);
          this._setRadioLog('kamu sempat berpaling dari meja... jarum frekuensinya bergeser sendiri.', 'log-danger');
          global.RadioAudio.playStinger('whisper');
          this._flashScreen('red');
        }
      }
    }

    // ==================== PLAYER ACTIONS ====================

    _setFrequency(val) {
      var clamped = clamp(Math.round(val * 10) / 10, FREQ_MIN, FREQ_MAX);
      if (Math.abs(clamped - this.lastTickFreq) >= 0.2) {
        global.RadioAudio.playDialTick();
        this.lastTickFreq = clamped;
      }
      this.state.currentFreq = clamped;
      this.dom.freqSlider.value = clamped.toFixed(1);
    }

    _retreatFromGlass(bolted) {
      var st=this.state;
      st.windowState='idle';
      st.nextWindowTimer=(this.hardMode?38:52)+Math.random()*16;
      st.sanity=Math.min(100,st.sanity+6);
      st.run.knocksSurvived+=1;
      this.stats.ghostsBlocked+=1;
      saveStats(this.stats);
      global.RadioAudio.playFootstepsRecede(st.windowSide);
      if (bolted) {
        st.boltUntil=this.elapsedTime+2.7;
        global.RadioAudio.playGlassScratch(st.windowSide);
      }
      this._setRadioLog(bolted?'Kunci kuningan berputar sendiri. Jendelanya rapat.':'langkah basah menjauh ke lereng... jangkrik mulai bersuara lagi.', 'log-safe');
    }

    _toggleBoothLight() {
      if (this.phase !== 'playing') return;
      var st = this.state;
      st.lightOn = !st.lightOn;
      st.darkClaustrophobiaGrace = 0;
      st.darkBlind = Math.min(0.68, st.darkBlind + (st.lightOn ? 0.36 : 0.45));
      global.RadioAudio.playSwitchClick(st.lightOn);
      this._syncLightButton();

      if (!st.lightOn && st.windowState !== 'idle') {
        if(st.windowState==='knocking' && !st.spotHeld && st.windowExposure<st.windowMaxExposure &&
          global.Malam?.carry==='kunci kuningan' && global.Malam.useCarry()) return this._retreatFromGlass(true);
        this._setRadioLog('lampu studio dimatikan. tahan napas sampai langkah di luar menjauh.', 'log-warn');
      } else if (st.lightOn && st.windowState === 'knocking') {
        this._setRadioLog('jangan nyalakan lampu — wajah di balik kaca melihatmu.', 'log-danger');
        global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
        if (this.proAudio) {
          this.proAudio.playSpatialKnock(st.windowSide === 'left' ? -1.1 : 1.1, 0, 0.5, 3, 0.95);
        }
        global.RadioAudio.vibrate([70, 40, 110], 'heavy');
      }
    }

    _syncLightButton() {
      var on = this.state.lightOn;
      var btn = this.dom.btnBoothLight;
      btn.classList.toggle('light-on', on);
      btn.classList.toggle('light-off', !on);
      btn.setAttribute('aria-pressed', String(!on));
      this.dom.lightBtnLabel.textContent = on ? 'LAMPU NYALA' : 'LAMPU MATI';
      this.dom.lightSub.textContent = on ? 'matikan saat ketuk' : 'gelap / sembunyi';
    }

    _triggerJamPurge() {
      if (this.phase !== 'playing') return;
      var st = this.state;
      if (st.relay || st.jamCooldown > 0) return;

      global.RadioAudio.playTransmitterPurge();
      global.RadioAudio.vibrate([50, 30, 70], 'light');
      this._flashScreen('amber');
      st.darkBlind = Math.min(0.75, st.darkBlind + 0.35);
      st.jamCooldown = this.hardMode ? 16 : window.Malam?.easy ? 8 : 12.5;

      if (st.hijackState === 'active' || st.hijackState === 'warning') {
        st.hijackState = 'idle';
        st.hijackTimer = 0;
        st.stability = Math.min(100, st.stability + 8);
        window.Malam?.reply?.(3,-.3);
        st.sanity = Math.min(100, st.sanity + 3);
        st.run.hijacksCleared += 1;
        this.stats.ghostsBlocked += 1;
        window.WarungIndieSDK?.achieve?.('fm-block');
        saveStats(this.stats);
        this._setRadioLog('kapasitor dilepas. siaran pembajak terputus dari pemancar.', 'log-safe');
        st.nextHijackTimer = (this.hardMode ? 22 : 30) + Math.random() * 14;
      } else {
        st.driftTargetFreq = BASE_MAIN_FREQ;
        st.mainTargetFreq = BASE_MAIN_FREQ;
        this._setRadioLog('pemancar di-reset. jalur utama kembali ke 99.6 fm.', 'log-warn');
      }
      this._syncJamButton();
    }

    _syncJamButton() {
      var st = this.state;
      var btn = this.dom.btnJam;
      var urgent = st.hijackState === 'active' && st.jamCooldown <= 0;
      btn.classList.toggle('urgent', urgent);
      btn.classList.toggle('cooldown', st.jamCooldown > 0);
      var unavailable=!!st.relay||st.jamCooldown>0;
      if(btn.disabled!==unavailable)btn.disabled=unavailable;
      readout(this.dom.jamSub,st.relay?'jalur SOS':
        st.jamCooldown>0?'isi '+Math.ceil(st.jamCooldown)+' dtk':
        st.hijackState==='active'?'tekan / 104.2!':'siap');
    }

    // ==================== CALLER SCREENING ====================

    _tuningTarget() {
      var st = this.state, r = st.relay;
      if (!r) return st.hijackState === 'active' ? EMERGENCY_FREQ : st.mainTargetFreq;
      if (!r.connected) return r.source;
      return st.currentFreq < 104.4 ? 102.4 : 106.4;
    }

    _openSpectrum() {
      var st=this.state;
      var s=st.spectrum={age:0,round:0,time:this.nightmare?21:this.hardMode?28:window.Malam?.easy?52:36,
        count:this.plus?3:2,miss:0,flip:!!st.district.reverseTape};
      $('spectrum').hidden=false;
      $('notch').value=500;
      this._nextBand(s);
      var adjust=value=>{
        if(this.phase!=='playing'||st.spectrum!==s)return;
        $('notch').value=value;
        this._drawBand(s);
      };
      $('notch').oninput=e=>adjust(e.target.value);
      // The map and the thumb slider share a scale, even after a resize.
      const map=$('band-map');
      const point=e=>{
        const box=map.getBoundingClientRect();
        if(!box.width)return;
        const hz=100+((e.clientX-box.left)*map.width/box.width-12)/.33;
        adjust(Math.round(hz/10)*10);
      };
      let tuning=null;
      map.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        tuning=e.pointerId;
        // A virtual pointer from the right stick cannot take native capture.
        try{map.setPointerCapture(e.pointerId)}catch{}
        point(e);
      };
      map.onpointermove=e=>{if(e.pointerId===tuning&&e.buttons)point(e);};
      map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>{
        if(e.pointerId===tuning)tuning=null;
      };
      $('band-minus').onclick=()=>adjust(+$('notch').value-10);
      $('band-plus').onclick=()=>adjust(+$('notch').value+10);
      $('band-lock').onclick=()=>{
        if(this.phase!=='playing'||st.spectrum!==s)return;
        if(Math.abs(+$('notch').value-s.noise)>15) {
          s.miss++;s.time-=4;
          s.line='Suara manusia ikut hilang. −4 dtk. ';
          global.RadioAudio.playStinger('whisper');
        }else{
          if(++s.round===s.count)return this._endSpectrum(true);
          this._nextBand(s);
          global.RadioAudio.playSwitchClick(true);
        }
        this._drawBand(s);
      };
      this._drawBand(s);
    }

    _nextBand(s) {
      var peaks=shuffle([200,360,510,650,800]).slice(0,3);
      s.peaks=peaks.map(n=>n+(Math.floor(Math.random()*7)-3)*10).sort((a,b)=>a-b);
      // The next notch cannot already be locked under the previous cursor.
      const last=+$('notch').value;
      s.noise=shuffle(s.peaks.filter(hz=>Math.abs(hz-last)>30))[0];
      s.line=s.round?'“Satu suara lagi di belakang saya.” ':
        s.flip?'Di layar, mulut Wawan membuka dari bawah ke atas. ':'Ada tiga jejak. Hanya dua orang di ruang siar. ';
    }

    _drawBand(s) {
      var g=$('band-map').getContext('2d'),x=f=>12+(f-100)*.33;
      var tune=+$('notch').value;
      g.fillStyle='#091314';g.fillRect(0,0,288,99);
      g.fillStyle='#27372f';
      for(var f=100;f<=900;f+=50)g.fillRect(x(f),0,1,82);
      for(var y=0;y<81;y+=2){
        var t=s.age-y*.038;
        for(var i=0;i<s.peaks.length;i++){
          var hz=s.peaks[i],wave=Math.sin(t*7+i*3);
          var fixed=hz===s.noise;
          var drift=fixed?0:wave*9;
          g.globalAlpha=fixed ? .83 : .58+.37*wave;
          g.fillStyle='#a9dab1';g.fillRect(x(hz)+drift-1,y,3,2);
          g.fillStyle='#637954';g.fillRect(x(hz)-10+drift,y,19,1);
          if(s.flip&&y<55){
            g.globalAlpha=.46;g.fillStyle='#cd7b54';
            g.fillRect(144+(i-1)*Math.sqrt(Math.max(0,530-(y-25)**2))*.8,y,2,1);
          }
        }
      }
      g.globalAlpha=1;g.textAlign='center';g.font='bold 11px monospace';g.fillStyle='#b9d4b0';
      for(var peak of s.peaks)g.fillText(peak,x(peak),95);
      g.fillStyle='#edad422e';g.fillRect(x(tune)-4.95,0,9.9,82);
      g.fillStyle='#f9aa4c';g.fillRect(x(tune)-.5,0,1,84);
      g.beginPath();g.moveTo(x(tune)-6,0);g.lineTo(x(tune)+6,0);g.lineTo(x(tune),8);g.fill();
      $('band-clock').textContent='SPEKTROGRAM '+(s.round+1)+'/'+s.count+' • '+Math.ceil(s.time)+' dtk';
      var near=s.peaks.find(n=>Math.abs(n-tune)<=16);
      $('band-read').textContent=tune+' Hz'+(!near?'':near===s.noise?' • tetap':' • berdenyut');
      const tip=s.line+'Ketuk jejak lurus atau geser garis jingga. Kunci dalam ±10 Hz.';
      if($('band-tip').textContent!==tip)$('band-tip').textContent=tip;
    }

    _endSpectrum(ok) {
      var st=this.state;
      $('spectrum').hidden=true;st.spectrum=null;st.filtered=ok;
      st.stability=clamp(st.stability+(ok?9:-15),0,100);
      if(ok)st.nextHijackTimer+=14;
      else st.nextWindowTimer=3;
      this._setRadioLog(ok?'Dua napas tersisa. Wawan menyebut alamat klinik sebelum sambungan terputus.':'Garis lurus itu masih ada. Sekarang ia menjalar dari layar ke kaca.',ok?'log-safe':'log-danger');
    }

    _startRelay() {
      var st = this.state, second = st.relaysDone === 1;
      var limit = (this.nightmare ? 13 : this.hardMode ? 17 : window.Malam?.easy ? 32 : 22) + (second && st.rescued ? 4 : 0);
      var posts = second ? ['bendung', 'menara'] : ['pinus', 'sumur'];
      var calls = second ? ['air naik ke pintu limpasan', 'aku di tangga antena'] :
        ['getah pohon menempel di rambutku', 'aku jatuh ke lubang timba'];
      var destination = Math.random() < .5 ? 0 : 1;
      st.relay = {
        source: Math.random() < .5 ? 92.4 : 95.2, connected: false,
        answer: destination ? 106.4 : 102.4, time: limit, limit: limit, hold: 0,
        clue: '“' + calls[destination] + '.” ' + posts[0] + ' 102.4 / ' + posts[1] + ' 106.4 • tahan 1 dtk'
      };
      this.dom.callerPanel.classList.add('ringing');
      this.dom.callerTimerWrap.hidden = false;
      this.dom.callerActions.hidden = true;
      this._syncJamButton();
      this.dom.callerTranscript.textContent = (second && st.rescued ? 'pos membantu • +4 dtk. ' : '') + 'putar ke ' + st.relay.source + ' fm selama 1 detik. dengar petunjuk lalu teruskan ke pos terdekat.';
    }

    _advanceRelay(dt) {
      var st = this.state, r = st.relay;
      r.time -= dt;
      var target = this._tuningTarget();
      var tuned=inTune(Math.abs(st.currentFreq - target), true);
      if (!tuned || r.channel !== target) r.hold = 0;
      r.channel = target;
      if (tuned) r.hold += dt;
      if (r.time <= 0 || (r.connected && r.hold >= 1)) {
        var ok = r.time > 0 && target === r.answer;
        st.relay = null;
        st.relaysDone++;
        this._syncJamButton();
        st.nextCallerTimer = Math.max(5, st.nextCallerTimer);
        st.nextHijackTimer = Math.max(6, st.nextHijackTimer);
        st.nextDriftTimer = Math.max(5, st.nextDriftTimer);
        st.nextWindowTimer = Math.max(8, st.nextWindowTimer);
        this._setFrequency(st.mainTargetFreq);
        if (ok) {
          st.rescued++;
          window.Malam?.reply?.(2,target===102.4?-.45:.45);
          st.stability = Math.min(100, st.stability + 13);
          st.sanity = Math.min(100, st.sanity + 8);
          this._setRadioLog('pos ' + target + ' • korban ditemukan. “mas, siapa yang tadi menirukan suara saya?”');
        } else {
          st.stability -= 12;
          st.sanity -= 6;
          this._triggerWindowThreat(st.relaysDone === 1 ? 'old_woman' : 'shadow');
          if (st.relaysDone === 2 && st.rescued === 0) st.windowTimer *= .78;
          this._setRadioLog((r.time <= 0 ? 'sos terputus.' : 'salah pos.') + ' suara itu di balik kaca ' +
            (st.windowSide === 'left' ? 'kiri' : 'kanan') + '. matikan lampu!', 'log-danger');
        }
        this._renderCallerIdle();
        return;
      }
      if (r.hold >= 1) {
        r.connected = true;
        r.hold = 0;
        this.dom.callerTranscript.textContent = r.clue;
      }
      this.dom.callerTitle.textContent = r.connected ? '2/2 • pilih pos' : '1/2 • SOS ' + r.source;
      this.dom.callerMeta.textContent = Math.ceil(r.time) + ' dtk • ' + Math.floor(r.hold * 100) + '%';
      this.dom.callerTimerBar.style.width = (100 * r.time / r.limit) + '%';
      this.dom.callerTimerBar.style.background = r.time > 5 ? '#e29d48' : '#e03c44';
    }

    _startDispatch(data) {
      var st = this.state, d = st.district;
      var threat = d.lastRoad >= 0 ? d.lastRoad : (Math.random() < .5 ? 0 : 1);
      st.dispatch = {data:data, path:[], threat:threat, invert:this.plus && (d.saved.length+d.wrongTurns)%2===1, time:(this.nightmare ? 13 : this.hardMode ? 19 : 26) + Math.min(5,d.clinic*2)};
      $('dispatch').hidden = false;
      $('dispatch-name').textContent = 'Peta • ' + data.name;
      st.spotHeld = false;
      this.draggingCanvas = this.draggingSlider = false;
      this._paintMap();
      this._tickDispatch(0);
    }

    _paintMap() {
      var st = this.state, r = st.dispatch, d = st.district;
      var step = r.path.length;
      var text;
      if (!step) text = '“' + reports[r.data.id] + '” Hindari ' + (r.threat ? 'gedung dengan bel masuk dan papan tulis.' : 'deretan kios sayur.') + ' Mulai dari bawah.';
      else if (step === 1) text = r.threat === 2 ?
        '“Air sudah melewati pagar besi. Yang di atas sungai hampir ambruk.” Lewat mana, Mas?' :
        '“Ada lampu merah menyala di palang pintu. Saya dengar peluit, padahal jalur itu sudah mati.”';
      else text = r.threat >= 0 ? 'Sejak sambungan terakhir putus, ada yang menunggu di ' + streetNames[r.threat] +
        '. Jangan ke sana.' : 'Keduanya aman. Klinik memberi waktu tambahan bagi warga berikutnya. Pos ronda menunda teror di kaca.';
      if (r.invert && step<2) {
        var outside = r.threat === 0 ? 'gerbang sekolah' : r.threat === 1 ? 'kios pasar' :
          r.threat === 2 ? 'palang rel' : 'jembatan';
        text = 'Pita diputar mundur. Ikuti arah suara asli. “Kami menunggu di ' + outside + '.”';
      }
      if(step===2 && d.retno===false && r.threat===4)text='Bu Retno masih terjebak. Di telepon suaranya mengundangmu masuk klinik. Bawa warga ke pos ronda.';
      $('dispatch-tip').textContent = text;
      $('dispatch-history').textContent = 'Selamat ' + d.saved.length + ' • Hilang ' + d.missing.length +
        ' • ' + (d.saved.length || d.missing.length ? 'Terakhir ' + (d.lastEvent || '') : 'Frekuensi relawan 99.6');
      $('dispatch-trail').setAttribute('d','M155 209' + r.path.map(function (i) {
        return 'L'+ (i%2 ? 230 : 80) + ' ' + [180,105,28][Math.floor(i/2)];
      }).join(''));
      document.querySelectorAll('[data-street]').forEach(function (btn) {
        var i = Number(btn.dataset.street);
        btn.disabled = Math.floor(i/2) !== step;
        btn.classList.toggle('chosen', r.path.includes(i));
        btn.classList.toggle('closed', d.closed === i);
        btn.textContent = (i===d.closed ? '× ' : '') + streetNames[i];
      });
    }

    _tickDispatch(dt) {
      var r = this.state.dispatch;
      r.time -= dt;
      if (r.time <= 0) return this._finishDispatch(false);
      var sec = Math.ceil(r.time);
      if (r.sec !== sec) {
        r.sec = sec;
        $('dispatch-clock').textContent = sec + ' dtk';
      }
    }

    _chooseStreet(i) {
      var st = this.state, r = st.dispatch;
      if (this.phase !== 'playing' || !r || r.path.length !== Math.floor(i/2)) return;
      r.path.push(i);
      if (i === r.threat) return this._finishDispatch(false);
      if (i >= 4) return this._finishDispatch(true);
      r.threat = i < 2 ? (Math.random() < .5 ? 2 : 3) : st.district.closed;
      this._paintMap();
    }

    // A recorded voice can repeat a caller's history but cannot answer a fresh challenge.
    _traceReturn(line) {
      var call = this.state.activeCaller;
      if (!call?.challenge || this.phase !== 'playing') return;
      call.recovered = call.challenge.safeLine === line;
      this._resolveCaller(call.recovered ? 'cut' : 'air');
    }

    _chorusStart() {
      var st=this.state,d=st.district;
      // Each fragment is a caller whose connection failed at least once.
      var cast=d.fragments.slice();
      var archive=[{name:'Wawan',place:'gardu lama'},{name:'Lastri',place:'tikungan'},{name:'Imam',place:'bawah menara'}];
      while(cast.length<3)cast.push(archive.shift());
      var words=shuffle(['PINTU','LANTAI','KACA','ATAP','MEJA','TANGGA','KURSI','SUMUR']).slice(0,cast.length);
      var tracks=cast.map(function(p,i){return {name:p.name,place:p.place,word:words[i]};});
      st.chorus={tracks:tracks,order:shuffle(tracks),step:0,time:(this.nightmare?6:this.hardMode?10:14)+tracks.length*2,age:0};
      if(this.plus) st.chorus.order.reverse();
      var box=$('chorus-lines'),desk=$('chorus-desk');
      box.replaceChildren();desk.replaceChildren();
      shuffle(tracks).forEach((p)=>{
        var row=document.createElement('div');
        row.textContent=p.name+' • “Di '+p.place+'… ketuk '+p.word+'!”';
        box.appendChild(row);
        var btn=document.createElement('button');
        btn.textContent=p.word;btn.type='button';
        btn.onclick=()=>this._chorusChoose(p,btn);
        desk.appendChild(btn);
      });
      $('chorus').hidden=false;
      this._chorusPrompt();
      this._chorusTick(0);
      global.RadioAudio.playPhoneRing();
    }

    _chorusPrompt() {
      var c=this.state.chorus;
      var roll=c.order.slice(c.step).map(p=>p.name);
      if (this.plus) roll.reverse();
      $('chorus-instruction').textContent='Semua bicara serentak. Ketuk kata mereka dari '+(this.plus?'kanan':'kiri')+' — '+roll.join(' • ');
    }

    _chorusChoose(p,button) {
      var st=this.state,c=st.chorus;
      if(this.phase!=='playing'||!c||button.disabled) return;
      if(c.order[c.step]!==p) {
        c.time-=3;
        c.wrong=true;c.frame=-1;
        global.RadioAudio.playStinger('whisper');
        return this._chorusTick(0);
      }
      button.disabled=true;button.style.opacity=.45;
      c.step++;
      global.RadioAudio.playSwitchClick(true);
      if(c.step===c.tracks.length) this._chorusEnd(true);
      else this._chorusPrompt();
    }

    _chorusEnd(ok) {
      var st=this.state,d=st.district;
      d.chorusDone=true;d.cleanMix=ok;
      st.chorus=null;$('chorus').hidden=true;
      if(ok) {
        st.sanity=Math.min(100,st.sanity+10);
        st.nextWindowTimer+=12;
        this._setRadioLog('Semua jalur sunyi. Dari bawah meja, Wawan berbisik, “Terima kasih.”','log-safe');
      } else {
        st.sanity=Math.max(0,st.sanity-18);
        st.nextWindowTimer=2;
        this._setRadioLog('Semua suara menyebut alamat rumahmu. Seseorang mengetuk kaca.','log-danger');
      }
      this._clinic();
    }

    _clinic() {
      var st=this.state, haunted=!!window.Malam?.haunted;
      var d=st.district,beat=window.Malam?.habit?.(d.clinic>d.watch?'klinik':'pos')||1;
      d.tracked=beat>1 || haunted;
      st.spill={stage:window.Malam?.cut?'survey':'choice',time:window.Malam?.cut?95:29,
        code:this.plus?'10110010':'110010',offset:1+Math.floor(Math.random()*4),inverted:this.plus||haunted,found:[],copied:beat>=2||haunted,
        line:haunted?'Kamar 07 minta dibukakan. Di klinik itu cuma ada enam kamar. ':
          beat>=2?'“Mas biasa kirim orang ke '+(d.clinic>d.watch?'klinik':'pos')+', kan?” ':
          d.cleanMix?'Suara Bu Retno kini jelas. ':'Bidan itu hampir tenggelam dalam derau. '};
      $('spill').hidden=false;
      this._showClinic();
      this._tickClinic(0);
    }

    _pulsePattern(p){
      var phase=p.code.slice(p.offset)+p.code.slice(0,p.offset);
      return p.inverted?phase.replace(/[01]/g,c=>c==='1'?'0':'1'):phase;
    }

    _showClinic() {
      var st=this.state,p=st.spill,desk=$('spill-desk');
      var tasks=[];
      if(p.stage==='survey'){
        tasks=['Lorong bersalin','Antena atap','Panel listrik'];
        $('spill-story').textContent=p.line+'“Mas, air sudah sampai lutut saya.” Telusuri tiga kamera klinik lewat radio.';
      } else if(p.stage==='pump'){
        tasks=['← Geser','Geser →','Balik terang / gelap','Kirim ke pompa','Baca meter'];
        $('spill-story').textContent=p.line+' Samakan pulsa bawah dengan atas. Geser memutar urutan. Balik menukar semua tanda terang dan gelap.';
      } else {
        tasks=['Alihkan daya • −14 sinyal','Cek suara bayi','Pertahankan siaran'];
        $('spill-story').textContent=p.line+'“Kabelnya putus. Boleh pinjam daya pemancar untuk pintu darurat?”';
      }
      $('tanks').hidden=p.stage!=='pump';
      [p.code,this._pulsePattern(p)].forEach((bits,i)=>{
        var el=$('tanks').children[i];
        el.textContent=i?'Kirim':'Klinik';
        el.setAttribute('aria-label',(i?'Kirim ':'Klinik ')+bits.split('').join(' '));
        el.dataset.bits=bits;
        for(var bit of bits){
          var pulse=document.createElement('i');pulse.className=bit==='1'?'lit':'unlit';
          pulse.textContent=bit;el.append(pulse);
        }
      });
      desk.replaceChildren();
      tasks.forEach((task,i)=>{
        var b=document.createElement('button');
        b.type='button';b.textContent=task;b.dataset.pump=i;
        b.disabled=p.stage==='survey' && p.found.includes(i);
        b.onclick=()=>this._clinicAct(i);
        desk.appendChild(b);
      });
    }

    _clinicAct(i) {
      var p=this.state.spill;
      if(!p||this.phase!=='playing')return;
      if(p.stage==='survey'){
        if(p.found.includes(i))return;
        if(i===2 && !p.found.includes(0)){
          p.line='Gemboknya berkarat. Cari pemotong rantai di lorong. ';
        }else{
          p.found.push(i);
          p.line=['Pemotong rantai di lorong. Di papan kelahiran, nama terakhir tertulis “Wawan”. ',
            'Antena menangkap pulsa kendali pompa. Sinyalnya terlambat beberapa ketuk. ',
            'Rantai putus. Panel menyala. “Tolong kirim ulang pulsa klinik, Mas.” '][i];
          if(i===2) p.broken=true;
          if(p.found.length===3) p.stage='pump';
        }
      }else if(p.stage==='pump'){
        if(i===3) {
          if(this._pulsePattern(p)===p.code){
            p.stage='choice';p.line='Air surut, tapi pintu bersalin terkunci. ';
          } else {
            p.time-=5;p.line='Suara Bu Retno menjawab dari dua frekuensi. −5 dtk. ';
          }
        } else if(i===4){
          p.line=p.inverted?'Kutub terbalik. Tukar terang dan gelap dulu. ':p.offset?'Meter menunjukkan selisih '+p.offset+' langkah ke kanan. ':'Kedua baris cocok. Kirim sekarang. ';
        } else if(i<2){
          if(p.copied){
            p.copied=false;
            p.inverted=!p.inverted;
            p.line='Seseorang di frekuensi sebelah membalik kutubmu! ';
          }else p.line='';
          p.offset=(p.offset+(i?-1:1)+p.code.length)%p.code.length;
        }else{p.inverted=!p.inverted;p.line='Kutub ditukar. '}
        global.RadioAudio.playSwitchClick(true);
      }else if(i===1){
        p.line='Tidak ada bayi malam ini. Tangis itu keluar dari pengeras suara sendiri. ';
      }else return this._closeClinic(i===0);
      this._showClinic();
    }

    _tickClinic(dt) {
      var st=this.state,p=st.spill;
      p.time-=dt;
      if(p.time<=0)return this._closeClinic(false);
      var sec=Math.ceil(p.time);
      if(sec===p.sec)return;
      p.sec=sec;
      $('spill-time').textContent='KLINIK BUKIT • '+sec+' dtk • sinyal '+Math.ceil(st.stability)+'%';
    }

    _closeClinic(saved) {
      var st=this.state,d=st.district;
      st.spill=null;$('spill').hidden=true;
      d.retno=saved;
      window.Malam?.fate?.(saved);
      if(saved) {
        st.stability=Math.max(1,st.stability-14);
        st.sanity=Math.min(100,st.sanity+8);
        d.closed=-1;
        this._setRadioLog('“Saya di luar, Mas. Jangan angkat kalau nanti ada suara bayi.” Jalan klinik dibuka lagi.','log-safe');
      } else {
        st.stability=Math.min(100,st.stability+10);
        d.closed=4;st.nextWindowTimer=4;
        this._setRadioLog('Siaran aman. Pintu klinik masih terkunci. Dari luar kaca terdengar tangis.','log-danger');
      }
    }

    _chorusTick(dt) {
      var c=this.state.chorus;
      c.age+=dt;c.time-=dt;
      if(c.time<=0) return this._chorusEnd(false);
      var frame=Math.floor(c.age*9);
      if(frame===c.frame)return;
      c.frame=frame;
      $('chorus-clock').textContent='PITA 00 • '+Math.ceil(c.time)+' dtk'+(c.wrong?' • salah urut −3 dtk':'');
      Array.from($('chorus-lines').children).forEach(function(row,i){
        row.style.setProperty('--volume',Math.round(51+36*Math.sin(frame*.7+i*3)+10*Math.sin(frame*2+i))+'%');
      });
    }

    _challenge(call) {
      var a = 1 + Math.floor(Math.random()*7), b = 1 + a%7;
      var d = this.state.district;
      var reverse = this.plus || d.tracked || d.traps%2===1;
      var code = '' + a + b;
      var reply = reverse ? '' + b + a : '' + a + (b+1);
      var fake = reverse ? '' + a + (b+1) : code;
      var safeLine = Math.floor(Math.random()*2);
      call.challenge = {safeLine:safeLine, code:code, reply:reply};
      $('tape').hidden = false;
      $('tape-rule').textContent = 'Dua suara. Pita ' + code + ' • pilih kode ' +
        (reverse ? 'dengan angka terbalik.' : 'dengan angka terakhir ditambah satu.');
      document.querySelectorAll('[data-line]').forEach(function (button,index) {
        button.textContent = 'Jalur ' + (index+1) + ' • ' + (index === safeLine ? reply : fake);
      });
    }

    _loseCaller(data,road) {
      var st = this.state, d = st.district;
      if (!d.missing.includes(data.name)) d.missing.push(data.name);
      d.wrongTurns++;
      if (data.returning) {
        d.lastEvent = data.name + ' hilang lagi';
        return;
      }
      d.closed = Math.random() < .5 ? 4 : 5;
      d.lastEvent = data.name + ' hilang';
      var memory = road == null ? data.loc.split('•').pop().trim() : streetNames[road];
      d.fragments.push({name:data.name, place:memory});
      var lead = data.lines[0];
      var closing = d.wrongTurns>1 ? '“Yang tadi hilang sudah di sini. Sekarang giliran Mas.”' :
        '“Mas, saya masih di ' + memory + '. Kenapa suara Mas ada di sebelah saya?”';
      st.callerQueue.splice((window.Malam?.pressure||0)>.65 || this.plus ? 0 : 1,0,{
        id:'echo_' + data.id, name:data.name, loc:data.loc, isGhost:true, mimic:data,
        archetype:'shadow', lines:[lead,closing,'[dua suara serempak] “Buka jalur saya.”'],
        airFail:'Kedua suara kini terdengar di belakang kaca.'
      });
    }

    _finishDispatch(safe) {
      var st = this.state, r = st.dispatch, d = st.district;
      st.dispatch = null;
      $('dispatch').hidden = true;
      var name = r.data.name;
      d.lastRoad = r.path.length ? r.path[0] : -1;
      if (safe) {
        d.saved.push(name);
        d.lastVoice = r.data;
        if (r.data.returning) {
          d.returned.push(name);
          d.missing = d.missing.filter(function (n) {return n !== name;});
        }
        if (this.plus && d.saved.length%2===1) {
          var twin = r.data;
          st.callerQueue.splice(1,0,{id:'copy_'+twin.id,name:twin.name,loc:twin.loc,isGhost:true,
            archetype:'shadow',lines:[twin.lines[0],'[pita berulang] “Lupakan tadi. Saya belum sampai.”'],
            airFail:'Orang itu sudah pulang. Yang mengudara hanya bayangannya.'});
        }
        d.lastEvent = name + ' di ' + streetNames[r.path[2]];
        if (r.path[2] === 4) d.clinic++;
        else {
          d.watch++;
          st.nextWindowTimer += 10;
          d.closed = d.retno===false ? 4 : -1;
        }
        st.sanity = Math.min(100,st.sanity+7);
        st.stability = Math.min(100,st.stability+8);
        this._setRadioLog(d.lastEvent + '. “Mas, terima kasih. Jangan percaya kalau saya menelepon lagi.”','log-safe');
      } else {
        this._loseCaller(r.data, r.path[r.path.length-1]);
        st.sanity = Math.max(0,st.sanity - (this.nightmare ? 20 : 12));
        st.stability = Math.max(0,st.stability - 9);
        st.nextWindowTimer = Math.min(5,st.nextWindowTimer);
        this._setRadioLog(name + ' hilang. ' + streetNames[d.closed] + ' ditutup. Jangan angkat telepon atas namanya.','log-danger');
      }
    }

    _spawnCaller() {
      var st = this.state;
      if (st.activeCaller || st.callerQueue.length === 0) return;

      var callerData = st.callerQueue.shift();
      if(!st.firstVoice){st.firstVoice=true;window.Malam?.voice?.();}
      var realNow = formatRealClock(new Date());
      var fullText = callerData.lines
        .map(function (line) { return line.replace(/\{TIME\}/g, realNow); })
        .join(' ');

      var maxPatience = this.nightmare ? 11 : this.hardMode ? 14.5 : 18.0;
      st.activeCaller = {
        data: callerData,
        fullText: fullText,
        charIndex: 0,
        charTimer: 0,
        blipTimer: 0,
        vocalHintPlayed: false,
        patience: maxPatience,
        maxPatience: maxPatience
      };

      if (callerData.mimic) this._challenge(st.activeCaller);
      else $('tape').hidden = true;
      global.RadioAudio.playPhoneRing();
      global.RadioAudio.vibrate([60, 50, 60], null);

      this.dom.callerPanel.classList.add('ringing');
      this.dom.callerPanel.classList.remove('ghost-glitch');
      this.dom.callerLed.className = 'caller-led ringing';
      this.dom.callerTitle.textContent = callerData.name + (callerData.returning ? ' • terverifikasi' : ' • masuk');
      this.dom.callerMeta.textContent = callerData.loc;
      this.dom.callerTimerWrap.hidden = false;
      this.dom.callerActions.hidden = false;
      this.dom.callerTranscript.textContent = '';
    }

    _resolveCaller(decision) {
      if (this.phase !== 'playing') return;
      var st = this.state;
      var call = st.activeCaller;
      if (!call) return;

      var data = call.data;
      st.activeCaller = null;
      st.nextCallerTimer = (this.hardMode ? 6 : 8) + Math.random() * 3;

      global.RadioAudio.playSwitchClick(decision === 'air');

      if (decision === 'air') {
        if (data.isGhost) {
          st.sanity = Math.max(0, st.sanity - (this.hardMode ? 26 : 21));
          st.stability = Math.max(0, st.stability - 10);
          st.run.ghostsAired += 1;
          global.RadioAudio.playStinger('ghost');
          global.RadioAudio.vibrate([110, 40, 150], 'heavy');
          this._flashScreen('red');
          this._setRadioLog(data.airFail, 'log-danger');
          if (st.windowState === 'idle') {
            this._triggerWindowThreat(data.archetype || 'kuntilanak');
          }
        } else {
          st.stability = Math.min(100, st.stability + 3);
          this._startDispatch(data);
          st.run.humanAired += 1;
          global.RadioAudio.playConfirmChime();
          this._setRadioLog(data.airReply, 'log-safe');
        }
      } else {
        if (data.isGhost) {
          st.sanity = Math.min(100, st.sanity + 5);
          st.stability = Math.min(100, st.stability + 3);
          st.run.ghostsCut += 1;
          window.Malam?.reply?.(1,.28);
          window.WarungIndieSDK?.achieve?.('fm-block');
          this.stats.ghostsBlocked += 1;
          saveStats(this.stats);
          global.RadioAudio.playConfirmChime();
          this._setRadioLog(st.run.ghostsCut === 3
            ? 'tiga sambungan putus. pita rekaman tetap berputar. “Wawan, kok kamu tinggal aku?”'
            : 'sambungan ' + data.name + ' diputus sebelum sempat naik siaran.', 'log-safe');
        } else {
          st.stability = Math.max(0, st.stability - (this.hardMode ? 9 : 7));
          this._loseCaller(data);
          this._setRadioLog(data.name + ' belum pulang. Kalau suaranya terdengar lagi, jangan diangkat.', 'log-warn');
        }
      }

      if (data.mimic) {
        st.district.traps++;
        if (call.recovered) {
          var source = data.mimic;
          st.callerQueue.unshift(Object.assign({},source,{returning:true,
            lines:['“Mas, dengar saya? Suara satunya hilang.”',source.lines[1],'“Tolong pandu saya sekali lagi.”']}));
          st.nextCallerTimer = 3;
          this._setRadioLog('Jalur asli tersambung. Terima panggilan ' + data.name + ' berikutnya.','log-safe');
        } else if (decision === 'cut') {
          this._setRadioLog('Kedua sambungan terputus. ' + data.name + ' masih belum ditemukan.','log-warn');
        }
      }
      this._renderCallerIdle();
    }

    _renderCallerIdle() {
      $('tape').hidden = true;
      this.dom.callerPanel.classList.remove('ringing', 'ghost-glitch');
      this.dom.callerLed.className = 'caller-led idle';
      this.dom.callerTitle.textContent = 'line 01 • standby';
      this.dom.callerMeta.textContent = this.state.mainTargetFreq.toFixed(1) + ' fm';
      this.dom.callerTimerWrap.hidden = true;
      this.dom.callerActions.hidden = true;
      this._renderLogMessage();
    }

    _setRadioLog(msg, cls) {
      this.state.logMessage = msg;
      this.state.logClass = cls || '';
      if (!this.state.activeCaller && !this.state.relay) {
        this._renderLogMessage();
      }
    }

    _renderLogMessage() {
      var span = document.createElement('span');
      if (this.state.logClass) span.className = this.state.logClass;
      span.textContent = this.state.logMessage;
      this.dom.callerTranscript.innerHTML = '';
      this.dom.callerTranscript.appendChild(span);
    }

    _renderCallerTranscriptText(partialText) {
      var parts = partialText.split(/(\[[^\]]+\])/g);
      var frag = document.createDocumentFragment();
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (!part) continue;
        if (part.charAt(0) === '[' && part.charAt(part.length - 1) === ']') {
          var cue = document.createElement('span');
          cue.className = 'cue-sfx';
          cue.textContent = part;
          frag.appendChild(cue);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      }
      this.dom.callerTranscript.innerHTML = '';
      this.dom.callerTranscript.appendChild(frag);
    }

    // ==================== ACOUSTIC GLASS ENTITY ====================

    _triggerWindowThreat(preferredKind) {
      var st = this.state;
      if (st.windowState !== 'idle') return;
      var kinds = ['shadow', 'kuntilanak', 'old_woman'];
      st.windowState = 'approach';
      st.windowSide = Math.random() < 0.5 ? 'left' : 'right';
      st.windowKind = preferredKind || kinds[Math.floor(Math.random() * kinds.length)];
      st.windowSwitched=false;
      st.windowLure=0;
      st.windowSlide=0;
      st.windowTimer = this.hardMode ? 2.8 : 3.6;
      st.windowExposure = 0;
      st.windowHideProgress = 0;
      st.windowKnockInterval = 0;
      st.spotHeat = 0;

      var sideTxt = st.windowSide === 'left' ? 'kiri' : 'kanan';
      this._setRadioLog(
        'jangkrik di luar mendadak mati. ada bayangan bergerak di sisi ' + sideTxt + ' kaca studio.',
        'log-danger'
      );
      if (this.proAudio) this.proAudio.triggerVacuumSilence(1.25);
      global.RadioAudio.playRelayWarning();
    }

    // ==================== LOOP 8: DREAD-BEAT & JUMPSCARE ====================

    _beginDreadBeat(archetype, title, cause, tip) {
      if (this.phase !== 'playing') return;
      this._clearTransientTimers();
      this.phase = 'dread';
      this.draggingCanvas = false;
      this.draggingSlider = false;
      this.state.spotHeld = false;
      this.dom.btnSpot.classList.remove('held');
      this.dom.spotSub.textContent = 'tahan';
      this.state.dreadTimer = 0.36;
      this.state.scareArchetype = archetype || 'kuntilanak';
      this.state.scareTitle = title;
      this.state.scareCause = cause;
      this.state.scareTip = tip;

      this.dom.hudTop.hidden = true;
      this.dom.consoleDeck.hidden = true;
      this.dom.boothWhisper.hidden = true;
      this.dom.modalHelp.hidden = true;
      this.dom.btnGyroRecenter.hidden = true;
      this.dom.radarTop.classList.remove('active', 'amber');
      this.dom.radarLeft.classList.remove('active');
      this.dom.radarRight.classList.remove('active');

      global.RadioAudio.playDreadBeat();
    }

    _eruptJumpscare() {
      this.phase = 'scare';
      this.state.scareTimer = 0.85;
      global.RadioAudio.playStinger('death');
      global.RadioAudio.vibrate([160, 50, 220], 'heavy');
      if (this.proAudio) {
        this.proAudio.setInfrasound(0);
        this.proAudio.playVocalHorror('shriek_scare', 0, 0, -0.2, 0.95);
      }
    }

    _finishGameOver() {
      this.phase = 'gameover';
      window.Malam?.end();
      this.stats.deaths += 1;
      saveStats(this.stats);
      this._refreshArchiveStats();

      var st = this.state;
      this.dom.gameoverKicker.textContent = formatShiftClock(st.gameMinutes) + ' WIB — OFF AIR';
      this.dom.gameoverTitle.textContent = st.scareTitle;
      this.dom.gameoverReason.textContent = st.scareCause;
      if(st.district.retno!==undefined)this.dom.gameoverReason.textContent+=st.district.retno
        ? ' Bu Retno menelepon studio. Rekaman suaramu menyuruhnya kembali ke klinik.'
        : ' Di kanal darurat, seorang bayi menangis setiap kali lampu ON AIR menyala.';
      this.dom.gameoverTip.textContent = st.scareTip;
      this.dom.gameoverSummary.innerHTML =
        'mode: <strong>' + (window.Malam?.easy ? 'mudah' : this.hardMode ? 'jumat kliwon' : 'normal') + '</strong> • ' +
        'warga on-air: <strong>' + st.run.humanAired + '</strong> • ' +
        'gaib diputus: <strong>' + st.run.ghostsCut + '</strong> • ' +
        'dihalau: <strong>' + (st.run.hijacksCleared + st.run.knocksSurvived) + '</strong>';

      document.title = 'OFF AIR • 99.6 FM';
      this.dom.screenGameOver.hidden = false;
    }

    _beginDawnVictory() {
      if (this.phase !== 'playing') return;
      this._clearTransientTimers();
      this.phase = 'dawn';
      this.draggingCanvas = false;
      this.draggingSlider = false;
      this.state.spotHeld = false;
      this.dom.btnSpot.classList.remove('held');
      this.state.dawnTimer = 2.1;
      this.state.windowState = 'idle';
      this.state.hijackState = 'idle';
      this.dom.hudTop.hidden = true;
      this.dom.consoleDeck.hidden = true;
      this.dom.boothWhisper.hidden = true;
      this.dom.modalHelp.hidden = true;
      this.dom.btnGyroRecenter.hidden = true;
      this.dom.radarTop.classList.remove('active', 'amber');
      this.dom.radarLeft.classList.remove('active');
      this.dom.radarRight.classList.remove('active');

      global.RadioAudio.reset();
      global.RadioAudio.playDawnChime();
      global.RadioAudio.vibrate([60, 60, 100], null);
    }

    _finishVictory() {
      this.phase = 'victory';
      window.Malam?.end();
      var st = this.state;

      // Determine unlocked ending
      var endingId = 'subuh_selamat';
      if (st.secretUnlocked) {
        endingId = 'arsip_999';
      } else if (st.district.saved.length >= 3 && st.district.missing.length === 0 && st.district.retno!==false) {
        endingId = 'jalan_pulang';
      } else if (st.run.humanAired >= 3 && st.run.ghostsAired === 0 && st.stability >= 65) {
        endingId = 'operator_besi';
      }

      this.stats.wins += 1;
      if (this.hardMode) this.stats.hardWins += 1;
      if (this.stats.endings.indexOf(endingId) === -1) {
        this.stats.endings.push(endingId);
      }
      saveStats(this.stats);
      this._refreshArchiveStats();

      var ENDING_META = {
        subuh_selamat: {
          kicker: '04:30 WIB • AKHIR 1/4',
          title: 'FAJAR DI PUNCAK LAWU',
          story: 'kabut pagi perlahan menyingkap siluet pinus dan menara pemancar. kokok ayam dari desa bawah menandakan shift malam berakhir — tapi di kaca luar masih tertinggal bekas telapak tangan basah.',
          logHead: 'catatan pita 04:31 • shift selesai',
          logBody: '"pemancar 99.6 fm aman sampai azan subuh. besok malam saya tidak yakin mau naik ke gardu ini lagi."'
        },
        operator_besi: {
          kicker: '04:30 WIB • AKHIR 2/4',
          title: 'SINYAL BERSIH SAMPAI SUBUH',
          story: 'tanpa satu pun suara asing berhasil lolos ke udara, tabung pemancar mendingin dengan tenang saat langit timur memucat. warga di lereng tidak pernah tahu seberapa dekat siaran ini dibajak.',
          logHead: 'pesan pengelola radio • 04:34',
          logBody: '"kerja bagus malam ini. sinyal paling jernih sejak wawan hilang tiga bulan lalu. gaji lembur sudah ditransfer."'
        },
        jalan_pulang: {
          kicker:'04:30 WIB • AKHIR 4/4',
          title:'SEMUA JALAN PULANG',
          story:'Satu demi satu, mereka sampai di halaman studio. Masing-masing membawa secarik peta tulisan tanganmu. Kamu tak pernah meninggalkan meja siaran.',
          logHead:'Catatan jaga • Pos Ronda',
          logBody:'Di bagian belakang peta ada nomor rumah Wawan. Tinta di sana belum kering.'
        },
        arsip_999: {
          kicker: '04:30 WIB • AKHIR RAHASIA 3/4',
          title: 'FREKUENSI YANG TIDAK TERCATAT',
          story: 'kamu sempat menangkap sinyal terlarang 99.9 fm dan tetap bertahan sampai fajar. di balik panel kayu meja, kabel antena ternyata tidak hanya mengarah ke puncak menara — satu kabel tebal masuk lurus ke sumur tua di bawah lantai gardu.',
          logHead: 'pita cadangan 99.9 fm • 04:32',
          logBody: '"radio rimba tidak pernah dibangun untuk menghibur lembah. ia hanya penutup agar yang di bawah tanah tidak berteriak langsung."'
        }
      };

      // Maps and emergency relays are separate rescues. Keep the map
      // achievement, but give the missing SOS callers a place in the ending.
      var calls = st.relaysDone + (st.relay ? 1 : 0);
      var unanswered = calls - st.rescued;
      var em = ENDING_META[endingId];
      if (endingId === 'jalan_pulang' && unanswered > 0) {
        em.title = unanswered === 1 ? 'SATU SUARA TERTINGGAL' : 'DUA SUARA TERTINGGAL';
        em.story = 'Warga yang kau pandu lewat peta sudah berkumpul di halaman. Dari ruang siaran terdengar desis, lalu seseorang memanggil namamu. Kau duduk lagi di depan mikrofon.';
        em.logBody = 'Di belakang peta, Wawan menulis, “Jangan matikan pemancar dulu, Mas.”';
      }
      var sosLog = calls === 2 ? [
        ' Dua panggilan darurat masih berulang di pita kosong.',
        ' Satu orang pulang. Satu nama masih dibacakan di udara.',
        ' Kedua korban selamat. Mereka sama-sama menyebut Wawan sebagai penunjuk jalan.'
      ][st.rescued] : calls === 1 ? (st.rescued ?
        ' Pos melapor, satu orang ditemukan. Dia bilang Wawan yang mengantar.' :
        ' Satu panggilan darurat masih berulang di pita kosong.') : '';
      this.dom.victoryKicker.textContent = em.kicker;
      this.dom.victoryTitle.textContent = em.title;
      this.dom.victoryStory.textContent = em.story;
      this.dom.victoryLogHead.textContent = em.logHead;
      this.dom.victoryLogBody.textContent = em.logBody + sosLog;

      if(st.district.retno!==undefined)this.dom.victoryLogBody.textContent+=st.district.retno ?
        ' Bu Retno datang membawa gelang bayi. “Wawan itu anak pertama yang saya bantu lahir. Harusnya hari ini dia seumur Mas.”' :
        ' Radio Bu Retno terbungkus kain bedong. Saat kainnya dibuka, suara Wawan minta digendong.';
      if(st.filtered)this.dom.victoryLogBody.textContent+=' Di bagian pita yang kubuang, Wawan masih menghitung mundur.';
      if (st.district.chorusDone) this.dom.victoryLogBody.textContent+=st.district.cleanMix ?
        ' Kuputar lagi pita kosong itu. Untuk pertama kalinya mereka bicara bergantian.' :
        ' Semua orang menyebut alamatku, dengan suaraku sendiri.';
      if (st.district.returned.length) this.dom.victoryLogBody.textContent += ' Suara tiruan ' + st.district.returned.join(', ') + ' masih memanggilmu dari pita yang sudah dihapus.';
      if (st.district.saved.length) this.dom.victoryLogBody.textContent += ' Pulang malam itu — ' + st.district.saved.join(', ') + '.';
      if (st.district.missing.length) this.dom.victoryLogBody.textContent += ' Masih dicari — ' + st.district.missing.join(', ') + '.';
      var allEndings = [
        { id: 'subuh_selamat', lbl: '1. Fajar' },
        { id: 'operator_besi', lbl: '2. Sinyal Bersih' },
        { id: 'arsip_999', lbl: '3. Arsip 99.9' },
        { id: 'jalan_pulang', lbl:'4. Jalan Pulang' }
      ];
      this.dom.victoryEndingsBar.innerHTML = allEndings.map(function (e) {
        var got = this.stats.endings.indexOf(e.id) !== -1;
        return '<span class="ending-chip' + (got ? ' got' : '') + '">' + e.lbl + '</span>';
      }, this).join('');

      this.dom.victorySummary.innerHTML =
        'mode: <strong>' + (window.Malam?.easy ? 'mudah' : this.hardMode ? 'jumat kliwon' : 'normal') + '</strong> • ' +
        'sinyal akhir: <strong>' + Math.round(st.stability) + '%</strong> • ' +
        'warga on-air: <strong>' + st.run.humanAired + '</strong> • ' +
        'gaib diputus: <strong>' + st.run.ghostsCut + '</strong>';

      document.title = '04:30 SUBUH • 99.6 FM SELAMAT';
      this.dom.screenVictory.hidden = false;
    }

    // ==================== MAIN LOOP ====================

    _loop(now) {
      if (window.Malam?.frame && !window.Malam.frame(now)) { this.rafId = requestAnimationFrame(this._nextFrame); return; }
      var dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;
      this.elapsedTime += dt;

      // Update subtle gyro parallax
      if (this.gyro && this.gyro.isEnabled()) {
        this.camParallaxX = lerp(this.camParallaxX, this.gyro.getNormX() * 7.5, clamp(dt * 6, 0, 1));
        this.camParallaxY = lerp(this.camParallaxY, this.gyro.getNormY() * 4.0, clamp(dt * 6, 0, 1));
      } else {
        this.camParallaxX = lerp(this.camParallaxX, Math.sin(this.elapsedTime * 0.45) * 1.4, dt * 2);
        this.camParallaxY = lerp(this.camParallaxY, Math.cos(this.elapsedTime * 0.35) * 0.8, dt * 2);
      }

      if (this.phase === 'playing') {
        this._updatePlaying(dt);
        if (this.phase === 'playing') {
          this._renderBoothScene(dt);
          this._syncHUD();
        }
      } else if (this.phase === 'start') {
        this.state.wavePhase += dt * 6;
        if (Math.random() < dt * 0.06) this.state.lightningAlpha = 0.55;
        this.state.lightningAlpha = Math.max(0, this.state.lightningAlpha - dt * 1.8);
        this._renderBoothScene(dt);
      } else if (this.phase === 'dread') {
        this.state.dreadTimer -= dt;
        this._renderBoothScene(dt);
        if (this.state.dreadTimer <= 0) {
          this._eruptJumpscare();
        }
      } else if (this.phase === 'scare') {
        global.SiaranSet?.hide();
        this.state.scareTimer -= dt;
        var prog = 1 - clamp(this.state.scareTimer / 0.85, 0, 1);
        if (global.HorrorArtisanal) {
          global.HorrorArtisanal.drawLungingScare(this.ctx, W, H, this.state.scareArchetype, prog, {station:this.state.currentFreq});
        }
        if (this.state.scareTimer <= 0) {
          this._finishGameOver();
        }
      } else if (this.phase === 'dawn') {
        this.state.dawnTimer -= dt;
        this.state.gameMinutes = TOTAL_SHIFT_MINUTES;
        this._renderBoothScene(dt);
        if (this.state.dawnTimer <= 0) {
          this._finishVictory();
        }
      }

      this.rafId = requestAnimationFrame(this._nextFrame);
    }

    _updatePlaying(dt) {
      var st = this.state;
      var hard = this.hardMode;

      if (st.dispatch) return this._tickDispatch(dt);
      if(st.spectrum){
        var scan=st.spectrum;
        scan.time-=dt;scan.age+=dt;
        if(scan.time<=0)return this._endSpectrum(false);
        var frame=Math.floor(scan.age*14);
        if(scan.frame!==frame){scan.frame=frame;this._drawBand(scan);}
        return;
      }
      if(st.spill)return this._tickClinic(dt);
      if(st.filtered===undefined && st.gameMinutes>=69 && st.gameMinutes<112 && !st.activeCaller &&
         !st.relay && st.hijackState==='idle' && st.windowState==='idle')return this._openSpectrum();
      if(st.chorus) return this._chorusTick(dt);
      if(!st.district.chorusDone && st.gameMinutes>=112 && (st.gameMinutes<140 || st.relaysDone===2) && !st.activeCaller && !st.relay &&
        st.hijackState==='idle' && st.windowState==='idle') return this._chorusStart();
      st.district.phantom = Math.max(0,st.district.phantom-dt);

      // 1. Shift Clock Progression (00:00 -> 04:30)
      st.gameMinutes += dt / SECONDS_PER_GAME_MIN;
      if (st.gameMinutes >= TOTAL_SHIFT_MINUTES) {
        this._beginDawnVictory();
        return;
      }
      var progress = st.gameMinutes / TOTAL_SHIFT_MINUTES;

      if (!st.relay && st.relaysDone < 2 && st.gameMinutes >= (st.relaysDone ? 140 : 26) &&
          !st.activeCaller && st.windowState === 'idle' && st.hijackState === 'idle') this._startRelay();
      if (st.relay) this._advanceRelay(dt);

      // 2. Storm Lightning & Frequency Drift
      st.nextDriftTimer -= dt;
      if (!st.relay && st.nextDriftTimer <= 0 && st.hijackState === 'idle') {
        var maxOff = hard ? 1.5 : 1.1;
        var offset = (Math.random() * 2 - 1) * maxOff;
        if (Math.abs(offset) < 0.45) offset = offset < 0 ? -0.55 : 0.55;
        st.driftTargetFreq = Math.round((BASE_MAIN_FREQ + offset) * 10) / 10;
        // Leave room for the last 0.1 MHz tuning increment beside 99.9.
        if (Math.abs(st.driftTargetFreq-99.9) < .29) st.driftTargetFreq = 100.2;
        st.nextDriftTimer = (hard ? 18 : 25) + Math.random() * 11;
        st.lightningAlpha = 0.72;
        st.darkBlind = Math.min(0.65, st.darkBlind + 0.35);
        global.RadioAudio.playThunder();
        this._setRadioLog(
          'petir menyambar menara. sinyal bergeser ke ' + st.driftTargetFreq.toFixed(1) + ' fm — geser dial.',
          'log-warn'
        );
      }
      if (Math.abs(st.mainTargetFreq - st.driftTargetFreq) > 0.02) {
        st.mainTargetFreq += (st.driftTargetFreq - st.mainTargetFreq) * Math.min(1, dt * 1.4);
      } else {
        st.mainTargetFreq = st.driftTargetFreq;
      }

      // 2b. Forbidden Number-Station Band (99.9 FM / 88.8 FM)
      var nearForbidden = false;
      for (var fi = 0; fi < FORBIDDEN_FREQS.length; fi++) {
        if (Math.abs(st.currentFreq - FORBIDDEN_FREQS[fi]) <= 0.12) {
          nearForbidden = true;
          break;
        }
      }
      if (!st.relay && nearForbidden && st.hijackState !== 'active') {
        st.forbiddenDwell += dt;
        st.sanity -= dt * 3.2;
        st.forbiddenPulseTimer -= dt;
        if (st.forbiddenPulseTimer <= 0) {
          global.RadioAudio.playNumbersStationPulse();
          st.forbiddenPulseTimer = 0.85;
          var wIdx = Math.floor(Math.random() * NUMBERS_WHISPERS.length);
          this._setRadioLog(NUMBERS_WHISPERS[wIdx], 'log-danger');
        }
        if (st.forbiddenDwell >= 2.4 && !st.secretUnlocked) {
          st.secretUnlocked = true;
          this.dom.logbookSecret.textContent =
            'temuan 99.9 fm: suara angka terbalik menyebut kabel pemancar masuk ke bawah lantai gardu — bukan ke kota.';
          this.dom.logbookSecret.hidden = false;
          this._setRadioLog('catatan rahasia 99.9 fm terekam di buku log. segera keluar dari frekuensi ini.', 'log-warn');
        }
        if (st.forbiddenDwell > 4.5 && st.windowState === 'idle') {
          st.forbiddenDwell = 2.5;
          this._triggerWindowThreat('shadow');
        }
      } else {
        st.forbiddenDwell = Math.max(0, st.forbiddenDwell - dt * 0.6);
      }

      // 3. Broadcast Hijack Lifecycle
      if (st.jamCooldown > 0) {
        st.jamCooldown = Math.max(0, st.jamCooldown - dt);
        this._syncJamButton();
      }
      if (st.hijackState === 'idle') {
        st.nextHijackTimer -= dt * (1 + progress * 0.45);
        if (!st.relay && st.nextHijackTimer <= 0 && st.windowState === 'idle') {
          st.hijackState = 'warning';
          st.hijackTimer = hard ? 2.2 : 2.7;
          st.hijackNoteTimer = 0.2;
          global.RadioAudio.playRelayWarning();
          this._setRadioLog(
            'tembang gamelan menyusup ke jalur ' + st.mainTargetFreq.toFixed(1) + ' fm...',
            'log-danger'
          );
        }
      } else if (st.hijackState === 'warning') {
        st.hijackTimer -= dt;
        st.hijackNoteTimer -= dt;
        if (st.hijackNoteTimer <= 0) {
          global.RadioAudio.playHijackNote(st.hijackNoteStep++, 0.35);
          st.hijackNoteTimer = 0.85;
        }
        if (st.hijackTimer <= 0) {
          st.hijackState = 'active';
          st.hijackDuration = hard ? 16 : 13.5;
          st.hijackTimer = st.hijackDuration;
          st.hijackNoteTimer = 0.05;
          st.hijackMidLaughDone = false;
          this._flashScreen('red');
          global.RadioAudio.vibrate([70, 40, 70], 'light');
          if (this.proAudio) {
            this.proAudio.playVocalHorror('kuntilanak_laugh', Math.random() < 0.5 ? -0.75 : 0.75, 0, -0.5, 0.7);
          }
          this._syncJamButton();
          this._setRadioLog('siaran dibajak! tekan blokir / mute atau pindah cepat ke 104.2 fm.', 'log-danger');
        }
      } else if (st.hijackState === 'active') {
        var onEmergency = Math.abs(st.currentFreq - EMERGENCY_FREQ) <= 0.55;
        st.hijackTimer -= dt * (onEmergency ? 2.6 : 1.0);
        if (!st.hijackMidLaughDone && st.hijackTimer < st.hijackDuration * 0.48 && !onEmergency) {
          st.hijackMidLaughDone = true;
          if (this.proAudio) {
            this.proAudio.playVocalHorror('kuntilanak_laugh', Math.random() < 0.5 ? -0.8 : 0.8, 0, -0.5, 0.62);
          }
        }
        st.hijackNoteTimer -= dt;
        if (st.hijackNoteTimer <= 0) {
          global.RadioAudio.playHijackNote(st.hijackNoteStep++, onEmergency ? 0.22 : 0.9);
          st.hijackNoteTimer = hard ? 0.56 : 0.64;
        }
        if (st.hijackTimer <= 0) {
          st.hijackState = 'idle';
          st.nextHijackTimer = (hard ? 22 : 30) + Math.random() * 14;
          st.run.hijacksCleared += 1;
          this.stats.ghostsBlocked += 1;
          window.WarungIndieSDK?.achieve?.('fm-block');
          saveStats(this.stats);
          this._syncJamButton();
          this._setRadioLog('pembajak mundur. kembalikan jarum ke ' + st.mainTargetFreq.toFixed(1) + ' fm.', 'log-safe');
        }
      }

      // 4. Signal Lock & Stability
      var activeTarget = this._tuningTarget();
      var distToTarget = Math.abs(st.currentFreq - activeTarget);
      var isLocked = inTune(distToTarget, st.relay || hard);
      var distToHijackMain = Math.abs(st.currentFreq - st.mainTargetFreq);

      if (st.relay) {
        st.stability -= dt * .15;
      } else if (st.hijackState === 'active') {
        if (isLocked) {
          st.stability = Math.min(100, st.stability + dt * 1.1);
        } else if (distToHijackMain < 2.3) {
          st.stability -= dt * (hard ? 9.0 : 6.8);
          st.sanity -= dt * (hard ? 7.8 : 6.0);
        } else {
          st.stability -= dt * (hard ? 4.6 : 3.2);
        }
      } else {
        if (isLocked) {
          st.stability = Math.min(100, st.stability + dt * (hard ? 1.3 : 1.7));
        } else {
          var pen = Math.min(6.0, 1.9 + distToTarget * 0.8) * (hard ? 1.25 : 1.0);
          st.stability -= dt * pen;
        }
      }

      // 5. Caller Screening
      if (st.activeCaller) {
        var c = st.activeCaller;
        if (c.charIndex < c.fullText.length) {
          // Bad reception obscures the caller. Tuning back in clears the line.
          c.charTimer += dt * (isLocked ? 44 : 10);
          var nextIdx = Math.min(c.fullText.length, Math.floor(c.charTimer));
          if (nextIdx !== c.charIndex) {
            c.charIndex = nextIdx;
            this._renderCallerTranscriptText(c.fullText.slice(0, c.charIndex));
          }
          c.blipTimer -= dt;
          if (c.blipTimer <= 0) {
            global.RadioAudio.playCallerVoiceBlip(c.data.isGhost);
            c.blipTimer = c.data.isGhost ? 0.14 : 0.12;
          }
        }
        // A caller can still be identified after retuning a completed transcript.
        var reception = isLocked ? c.data.loc : 'derau • cari ' + activeTarget.toFixed(1);
        // A narrow carrier gives an extra listen once per caller. Time lost
        // to static decays gradually so a drifting dial can be corrected.
        if(!c.challenge && !c.isolated && !st.relay && st.hijackState==='idle' && st.windowState==='idle'){
          var centered=distToTarget<=.105;
          c.trace=clamp((c.trace||0)+dt*(centered?1:-1.5),0,1.25);
          if(c.trace>=1.25){
            c.isolated=true;
            c.patience=Math.min(c.maxPatience,c.patience+1.8);
            global.RadioAudio.playDialTick();
            this._setRadioLog(c.data.isGhost?'Gemanya bicara duluan. Putus telepon, Mas.':
              'Napasnya cuma satu. Suara jalanan masuk dari gagang telepon.', c.data.isGhost?'log-warn':'log-safe');
          }else if(isLocked){
            reception=centered?'Saring '+Math.floor(c.trace*80)+'%':
              (st.currentFreq<activeTarget?'▲ ':'▼ ')+activeTarget.toFixed(1)+' • saring';
          }
        }
        // Narrow phone headers can truncate the location. Keep the clue first.
        if(c.isolated && isLocked)reception=(c.data.isGhost?'gema • putus • ':'jernih • ')+c.data.loc;
        if (this.dom.callerMeta.textContent !== reception) this.dom.callerMeta.textContent = reception;
        this.dom.callerPanel.classList.toggle('ghost-glitch', isLocked && c.data.isGhost && c.charIndex > c.fullText.length * 0.52);
        if (isLocked && c.data.isGhost && !c.vocalHintPlayed && c.charIndex > c.fullText.length * 0.28) {
          c.vocalHintPlayed = true;
          if (this.proAudio) {
            var vType = Math.random() < 0.55 ? 'whisper_close' : 'distant_sob';
            this.proAudio.playVocalHorror(vType, 0, 0, -0.3, 0.55);
          }
        }
        c.patience -= dt;
        var pct = clamp((c.patience / c.maxPatience) * 100, 0, 100);
        this.dom.callerTimerBar.style.width = pct.toFixed(1) + '%';
        this.dom.callerTimerBar.style.background = pct < 30 ? '#e03c44' : '#e29d48';

        if (c.patience <= 0) {
          var wasGhost = c.data.isGhost;
          st.activeCaller = null;
          st.nextCallerTimer = (hard ? 6 : 8) + Math.random() * 3;
          if (wasGhost) {
            st.sanity -= 10;
            global.RadioAudio.playStinger('whisper');
            this._setRadioLog('penelepon asing berbisik pelan sebelum sambungan mati sendiri.', 'log-danger');
          } else {
            st.stability -= 5;
            this._loseCaller(c.data);
            this._setRadioLog(c.data.name + ' hilang ketika menunggu. Hati-hati kalau nomor itu muncul lagi.', 'log-warn');
          }
          this._renderCallerIdle();
        }
      } else {
        st.nextCallerTimer -= dt;
        if (!st.relay && st.nextCallerTimer <= 0 && st.windowState === 'idle' && st.hijackState === 'idle' && st.callerQueue.length > 0) {
          this._spawnCaller();
        }
      }

      // 6. Acoustic Glass Entity Lifecycle
      if (st.windowState === 'idle') {
        st.spotHeat = Math.max(0, st.spotHeat - dt * 1.5);
        st.nextWindowTimer -= dt * (1 + progress * 0.35);
        if (!st.relay && st.nextWindowTimer <= 0 && st.hijackState === 'idle') {
          this._triggerWindowThreat();
        }
      } else if (st.windowState === 'approach') {
        st.windowTimer -= dt;
        // The old woman ducks below a sweeping beam and resurfaces at
        // the opposite pane. The white figure follows the light instead.
        if(st.spotHeld && st.windowKind!=='shadow'){
          st.windowLure+=dt;
          if(st.windowKind==='kuntilanak')st.windowTimer-=.48*dt;
          if(st.windowKind==='old_woman' && !st.windowSwitched && st.windowLure>.52 && st.windowTimer>.7){
            st.windowSwitched=true;
            st.windowSlide=.62;
            st.windowSide=st.windowSide==='left'?'right':'left';
            global.RadioAudio.playGlassScratch(st.windowSide);
            this._setRadioLog('Dia merunduk. Kukunya sekarang di kaca sebelah.','log-warn');
          }
        }
        st.windowSlide=Math.max(0,st.windowSlide-dt);
        // Holding SOROT KACA early during approach while shadow is still far pushes back distant shadows!
        if (st.spotHeld && st.windowKind === 'shadow' && st.windowTimer > 1.2) {
          st.spotHeat += dt;
          if (st.spotHeat >= 1.1) {
            st.spotHeat = 0;
            var sSide = st.windowSide;
            st.windowState = 'idle';
            st.nextWindowTimer = (hard ? 34 : 46) + Math.random() * 14;
            st.run.knocksSurvived += 1;
            this.stats.ghostsBlocked += 1;
            saveStats(this.stats);
            global.RadioAudio.playFootstepsRecede(sSide);
            this._setRadioLog('sorotan lampu membuat siluet di luar pagar mundur ke pepohonan.', 'log-safe');
          }
        } else if (!st.spotHeld) {
          st.spotHeat = Math.max(0, st.spotHeat - dt * 0.8);
        }
        if (st.windowState === 'approach' && st.windowTimer <= 0) {
          st.windowState = 'knocking';
          st.windowKnockInterval = 1.85;
          st.glassImpact = .32;
          st.glassDrag = false;
          var sideX = st.windowSide === 'left' ? -1.1 : 1.1;
          global.RadioAudio.playWindowKnock(st.windowSide, 0.95);
          if (this.proAudio) this.proAudio.playSpatialKnock(sideX, 0, 0.5, 3, 0.85);
          global.RadioAudio.vibrate([90, 50, 110], 'heavy');
          if (st.lightOn) {
            this._setRadioLog('kaca studio diketuk keras. segera matikan lampu studio.', 'log-danger');
          } else {
            this._setRadioLog('ada yang menempel di kaca luar... tetap gelap dan diam.', 'log-warn');
          }
        }
      } else if (st.windowState === 'knocking') {
        st.windowKnockInterval -= dt;
        st.glassImpact=Math.max(0,(st.glassImpact||0)-dt);
        // A flash can be shorter than a frame. Resolve a lethal reflected
        // flash even if both switches are already off on the next tick.
        if (st.lightOn || st.spotHeld || st.windowExposure>=st.windowMaxExposure) {
          // Light catches her eye again, undoing a partial retreat.
          st.windowHideProgress = Math.max(0,st.windowHideProgress-dt*1.5);
          st.windowExposure += dt * (st.spotHeld ? 1.65 : 1.0);
          st.sanity -= dt * (hard ? 10.2 : 8.0);
          if (st.windowKnockInterval <= 0) {
            var sx = st.windowSide === 'left' ? -1.1 : 1.1;
            st.glassImpact=.32;
            st.glassDrag=Math.random()>=.5;
            if (!st.glassDrag) {
              global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
              if (this.proAudio) this.proAudio.playSpatialKnock(sx, 0, 0.5, 3, 0.9);
            } else {
              global.RadioAudio.playGlassScratch(st.windowSide);
            }
            global.RadioAudio.vibrate([80, 40, 100], 'light');
            st.windowKnockInterval = hard ? 1.4 : 1.7;
          }
          if (st.windowExposure >= st.windowMaxExposure) {
            this._beginDreadBeat(
              st.windowKind,
              'KACA STUDIO PECAH',
              'lampu yang tetap menyala memperjelas wajahmu di balik kaca kedap suara. retakan menyebar lalu pecah di tengah hujan.',
              'saat jangkrik mati dan kaca diketuk, matikan lampu studio dan jangan tahan sorot kaca sampai langkah menjauh.'
            );
            return;
          }
        } else {
          st.windowHideProgress += dt;
          if (st.windowKnockInterval <= 0) {
            global.RadioAudio.playGlassScratch(st.windowSide);
            st.windowKnockInterval = 2.15;
            st.glassImpact=.32;
            st.glassDrag=true;
          }
          if (st.windowHideProgress >= st.windowHideRequired) {
            this._retreatFromGlass(false);
          }
        }
      }

      // 7. Darkness Claustrophobia & Opt-in Mic
      if (!st.lightOn && st.windowState === 'idle') {
        st.darkClaustrophobiaGrace += dt;
        if (st.darkClaustrophobiaGrace > 4.2) {
          st.sanity -= dt * (hard ? 2.0 : 1.3);
        }
      }
      if (st.micPunishCooldown > 0) st.micPunishCooldown = Math.max(0, st.micPunishCooldown - dt);
      if (st.micAlertTimer > 0) st.micAlertTimer = Math.max(0, st.micAlertTimer - dt);
      if (this.mic && this.mic.isEnabled()) {
        var micRes = this.mic.sample(dt);
        this.micLevel = micRes.level;
        if (micRes.spiked && !st.lightOn && st.windowState !== 'idle' && st.micPunishCooldown <= 0) {
          st.micPunishCooldown = 2.2;
          st.micAlertTimer = 2.6;
          st.sanity = Math.max(0, st.sanity - 15);
          st.windowHideProgress = Math.max(0, st.windowHideProgress - 1.2);
          if (st.windowState === 'approach') st.windowState = 'knocking';
          global.RadioAudio.playWindowKnock(st.windowSide, 1.0);
          global.RadioAudio.vibrate([110, 40, 140], 'heavy');
          this._flashScreen('red');
          this._setRadioLog('suaramu terdengar dari dalam ruang siaran.', 'log-danger');
        }
      } else {
        this.micLevel = 0;
      }

      // 8. Psychological Peripheral Fake-outs & Indonesian Night Realism (Tokek)
      if (st.fakePeekTimer > 0) {
        st.fakePeekTimer = Math.max(0, st.fakePeekTimer - dt);
      } else if (st.windowState === 'idle') {
        st.nextFakePeekTimer -= dt * (0.8 + st.tension * 0.7);
        if (st.nextFakePeekTimer <= 0) {
          st.fakePeekTimer = 0.48;
          st.fakePeekSide = Math.random() < 0.5 ? 'left' : 'right';
          st.fakePeekKind = Math.random() < 0.5 ? 'shadow' : 'kuntilanak';
          st.nextFakePeekTimer = 18 + Math.random() * 18;
        }
      }

      st.nextTokekTimer -= dt;
      if (st.nextTokekTimer <= 0) {
        if (st.windowState === 'idle') global.RadioAudio.playTokek();
        st.nextTokekTimer = 20 + Math.random() * 24;
      }

      st.nextFalseCueTimer -= dt * (0.85 + st.tension * 0.5);
      if (st.nextFalseCueTimer <= 0) {
        if (this.proAudio && st.windowState === 'idle') {
          var cues = ['handle', 'step_behind', 'creak'];
          this.proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
        }
        st.nextFalseCueTimer = (hard ? 22 : 30) + Math.random() * 18;
      }

      // 9. Decay FX & Clamp Meters
      st.lightningAlpha = Math.max(0, st.lightningAlpha - dt * 1.9);
      st.darkBlind = Math.max(0, st.darkBlind - dt * 0.55);
      var targetVU = isLocked
        ? (0.72 + Math.sin(this.elapsedTime * 7) * 0.12)
        : Math.max(0.12, 0.5 - distToTarget * 0.12);
      st.vuLevel += (targetVU - st.vuLevel) * Math.min(1, dt * 8);
      st.wavePhase += dt * (st.hijackState === 'active' || nearForbidden ? 16 : 8);

      st.stability = clamp(st.stability, 0, 100);
      st.sanity = clamp(st.sanity, 0, 100);

      if (st.stability <= 0) {
        this._beginDreadBeat(
          'shadow',
          'PEMANCAR PADAM',
          'sinyal 99.6 fm mati di tengah hujan. tabung pemancar meredup dan pintu kayu gardu terbuka pelan dari luar.',
          'jaga jarum di frekuensi target. saat dibajak gamelan, tekan blokir / mute atau pindah cepat ke 104.2 fm.'
        );
        return;
      }
      if (st.sanity <= 0) {
        this._beginDreadBeat(
          'old_woman',
          'PIKIRAN RUNTUH',
          'bisikan dari headphone dan tembang pelog memenuhi ruang sempit ini. pukul ' + formatShiftClock(st.gameMinutes) + ', kamu mulai ikut bersenandung.',
          'putus penelepon yang tahu jam lokalmu atau diiringi gamelan, dan jangan berlama-lama di frekuensi terlarang 99.9 fm.'
        );
        return;
      }

      // 10. Tension, Heartbeat & Audio Sync
      var tension = Math.max(
        1 - st.sanity / 100,
        st.hijackState === 'active' ? 0.85 : 0,
        nearForbidden ? 0.72 : 0,
        st.windowState === 'knocking' ? 0.95 : (st.windowState === 'approach' ? 0.65 : 0)
      );
      st.tension = tension;

      if (tension > 0.42) {
        st.heartbeatTimer -= dt;
        if (st.heartbeatTimer <= 0) {
          global.RadioAudio.playHeartbeat(tension);
          st.heartbeatTimer = Math.max(0.55, 1.35 - tension * 0.72);
        }
      }

      global.RadioAudio.updateRadioState({
        active: true,
        tuningError: distToTarget,
        // Use the interference bus only. Do not disturb the actual tuning
        // or station lock. The first knock cuts the rising hiss.
        hijackLevel: st.hijackState === 'active' ? (isLocked ? 0.25 : 1.0) :
          st.hijackState==='warning' ? .35 : st.windowState==='approach' ?
            .69*Math.pow(clamp(1-st.windowTimer/(this.hardMode?2.8:3.6),0,1),2) : 0,
        forbiddenLevel: nearForbidden ? 0.9 : 0,
        lightOn: st.lightOn,
        spotOn: st.spotHeld,
        tension: tension,
        silenceCut: st.windowState !== 'idle'
      });
    }

    // ==================== LOOP 1-3: 240x360 ARTISANAL BOOTH RENDERER ====================

    _ridge(bctx,px,dawnMix,st,wx,wy0,ww,wh) {
      // Midnight Mountain Sky behind glass (warms at 04:30 Subuh dawn!)
      var skyG = bctx.createLinearGradient(0, wy0, 0, wy0 + wh);
      if (dawnMix > 0.02) {
        skyG.addColorStop(0, 'rgb(' + Math.round(14 + dawnMix * 36) + ',' + Math.round(22 + dawnMix * 48) + ',' + Math.round(34 + dawnMix * 56) + ')');
        skyG.addColorStop(1, 'rgb(' + Math.round(24 + dawnMix * 130) + ',' + Math.round(32 + dawnMix * 96) + ',' + Math.round(38 + dawnMix * 62) + ')');
      } else {
        skyG.addColorStop(0, '#0a1018');
        skyG.addColorStop(1, '#1a272c');
      }
      bctx.fillStyle = skyG;
      bctx.fillRect(wx, wy0, ww, wh);

      // Sheet lightning behind hilltop trees
      if (st.lightningAlpha > 0.02) {
        bctx.fillStyle = 'rgba(218, 234, 255,' + (st.lightningAlpha * (global.NightOptions?.dim ? .15 : .65)).toFixed(2) + ')';
        bctx.fillRect(wx, wy0, ww, wh);
      }

      // Three ridgelines below the transmitter. Distant house lights blink out
      // progressively when the glass is occupied.
      var valley = bctx.createRadialGradient(146,110,5,142,98,126);
      valley.addColorStop(0,'rgba(104,155,175,.82)');
      valley.addColorStop(.66,'rgba(51,93,112,.58)');
      valley.addColorStop(1,'rgba(28,53,70,.14)');
      bctx.fillStyle=valley; bctx.fillRect(wx,wy0,ww,wh);
      for (var m=0; m<3; m++) {
        bctx.beginPath();
        bctx.moveTo(wx,176);
        for (var ridge=wx; ridge<=wx+ww+2; ridge+=2) {
          var ux=ridge+px*(m+1)*.45;
          var yRidge=99+m*16+Math.sin(ux*.028+m*2)*13+
            Math.cos(ux*.061+m)*5+Math.sin(ux*.82+m*8)*2;
          bctx.lineTo(ridge,yRidge);
        }
        bctx.lineTo(wx+ww,176);bctx.fillStyle=['#385866','#253b48','#111f27'][m];bctx.fill();
        if (m===1) {
          bctx.fillStyle='#efbc76';
          for (var house=0;house<26;house++) {
            if (st.windowState!=='idle' && house%4) continue;
            bctx.fillRect(29+(house*73)%71-px,119+Math.sin(house*37)*4+house%9,house%2+1,1);
          }
        }
      }

    }

    _renderBoothScene(dt, fallback) {
      var bctx = this.bufCtx;
      var st = this.state;
      var HA = global.HorrorArtisanal;
      var studio=!fallback && global.SiaranSet?.available;
      var hand=null;
      // Keep the FM scale legible at arm's length without supersampling
      // the original 2D night-camera path on low-power devices.
      if(studio&&!global.Malam?.lowResolution){
        if(!this.boothFilm)this.boothFilm=global.RitualWorks.art(W,H,null,2);
        bctx=this.boothFilm;
      }
      var px = Math.round(this.camParallaxX);
      var py = Math.round(this.camParallaxY);
      var progress = st.gameMinutes / TOTAL_SHIFT_MINUTES;
      var dawnMix = this.phase === 'dawn'
        ? clamp(1 - st.dawnTimer / 2.1, 0, 1)
        : clamp((progress - 0.84) / 0.16, 0, 0.5);

      // 1. Acoustic Studio Wall Backdrop (pre-baked damp Indonesian plaster)
      if (this.surfaces.plaster) {
        bctx.drawImage(this.surfaces.plaster, 0, 0);
      } else {
        bctx.fillStyle = '#24211d';
        bctx.fillRect(0, 0, W, H);
      }
      // Subtle acoustic foam rib lines on upper wall
      bctx.fillStyle = 'rgba(10, 9, 8, 0.45)';
      for (var wy = 4; wy < 56; wy += 6) {
        bctx.fillRect(0, wy, W, 2);
      }

      // 2. Glowing Recessed "ON AIR" Studio Box (Y: 32..48, right under top HUD)
      var onAirX = 84 + Math.round(px * 0.4);
      var onAirY = 32;
      bctx.fillStyle = '#141110';
      bctx.fillRect(onAirX - 2, onAirY - 2, 76, 18);
      var signActive = st.lightOn || st.hijackState === 'active';
      var signFlicker = global.NightOptions?.dim||boothMotion.matches?true:st.hijackState === 'active'
        ? (Math.sin(this.elapsedTime * 34) > -0.25)
        : (Math.sin(this.elapsedTime * 2.4) > -0.88);
      if (signActive && signFlicker) {
        bctx.fillStyle = st.hijackState === 'active' ? '#ff242c' : '#c82628';
        bctx.fillRect(onAirX, onAirY, 72, 14);
        bctx.fillStyle = '#ffdfd8';
      } else {
        bctx.fillStyle = '#2a1212';
        bctx.fillRect(onAirX, onAirY, 72, 14);
        bctx.fillStyle = '#5c2a2a';
      }
      bctx.font = 'bold 9px monospace';
      bctx.textAlign = 'center';
      bctx.fillText(st.hijackState === 'active' ? 'DIBAJAK' : 'ON AIR', onAirX + 36, onAirY + 10);
      bctx.fillStyle='#ceb38c80';bctx.fillRect(onAirX-2,onAirY+14,76,1);
      bctx.fillStyle=signActive?'#fbb17d55':'#47362d';bctx.fillRect(onAirX,onAirY+1,72,1);
      for(var end of [onAirX-7,onAirX+74]){
        bctx.fillStyle='#52473e';bctx.fillRect(end,onAirY+1,5,13);
        bctx.fillStyle='#b2a88f';bctx.fillRect(end+1,onAirY+6,2,2);
      }
      bctx.textAlign = 'left';

      // 3. Large Dark Acoustic Studio Glass Window (X: 12..228, Y: 52..176)
      var wx = 12, wy0 = 52, ww = 216, wh = 124;
      bctx.save();
      bctx.beginPath();
      bctx.rect(wx, wy0, ww, wh);
      bctx.clip();

      // One 216×124 strip. The visible ridgeline changes only when the
      // camera crosses a whole pixel or the houses lose power. Lightning
      // and dawn still redraw per frame, as do the ward and every threat.
      if(dawnMix>.02||st.lightningAlpha>.02){
        this._ridge(bctx,px,dawnMix,st,wx,wy0,ww,wh);
      }else{
        if(!this.ridge){
          const plate=document.createElement('canvas');
          plate.width=ww;plate.height=wh;
          this.ridge=plate.getContext('2d',{alpha:false,willReadFrequently:true});
          this.ridge.translate(-wx,-wy0);
        }
        const vacant=st.windowState==='idle';
        if(this.ridgeShift!==px||this.ridgeClear!==vacant){
          this._ridge(this.ridge,px,0,st,wx,wy0,ww,wh);
          this.ridgeShift=px;this.ridgeClear=vacant;
        }
        bctx.drawImage(this.ridge.canvas,wx,wy0);
      }

      // Klinik Bukit is visible below the western ridge. The maternity ward
      // keeps its emergency lights on until the relay gets an answer.
      bctx.save();
      bctx.translate(53-px,143);
      var wardOutcome=st.district?.retno;
      var reserve=wardOutcome===true || (wardOutcome!==false &&
        (!st.spill || Math.sin(this.elapsedTime*5)>-.25));
      bctx.fillStyle='#121f27';bctx.fillRect(-20,-14,44,15);
      bctx.fillStyle='#0c141c';
      bctx.beginPath();bctx.moveTo(-24,-14);bctx.lineTo(-14,-21);
      bctx.lineTo(15,-21);bctx.lineTo(27,-14);bctx.fill();
      bctx.fillStyle='#49606a';bctx.fillRect(-21,-15,46,1);
      bctx.fillStyle='#d9dcc4';bctx.fillRect(-5,-26,10,11);
      bctx.fillStyle=reserve?'#31775d':'#35403b';
      bctx.fillRect(-1,-25,2,8);bctx.fillRect(-4,-22,8,2);
      bctx.fillStyle='#101e26';bctx.fillRect(-25,0,56,15);
      for(var ward=0;ward<7;ward++){
        var left=-18+ward*6;
        bctx.fillStyle=reserve?(wardOutcome===true?'#ffe2a0':'#a0d7d7'):'#344852';
        bctx.fillRect(left,-10,3,5);
        if(!reserve)continue;
        bctx.globalAlpha=.42;
        for(var wave=0;wave<4;wave++){
          bctx.fillRect(left+Math.sin(this.elapsedTime*3+wave+ward),2+wave*3,3+wave,1);
        }
        bctx.globalAlpha=1;
      }
      bctx.restore();

      // Outer Courtyard Wire Fence & Hilltop Radio Transmitter Tower
      var tx = 186 - Math.round(px * 1.2);
      bctx.strokeStyle = '#0b1118';
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(tx - 9, wy0 + wh);
      bctx.lineTo(tx, wy0 + 18);
      bctx.lineTo(tx + 9, wy0 + wh);
      // Cross braces on tower
      for (var cy = wy0 + 38; cy < wy0 + wh - 12; cy += 18) {
        var spread = ((cy - (wy0 + 18)) / (wh - 18)) * 9;
        bctx.moveTo(tx - spread, cy);
        bctx.lineTo(tx + spread, cy);
        bctx.lineTo(tx - spread - 1,cy + 17);
        bctx.moveTo(tx - spread,cy); bctx.lineTo(tx + spread + 1,cy+17);
      }
      bctx.stroke();

      bctx.lineWidth=.7;
      bctx.beginPath();
      bctx.moveTo(tx-56,162); bctx.lineTo(tx,77); bctx.lineTo(tx+51,162);
      bctx.moveTo(tx,84); bctx.lineTo(tx,53); bctx.stroke();
      bctx.fillStyle='#111818';
      bctx.fillRect(tx-7,89,14,2); bctx.fillRect(tx-4,77,8,2);
      bctx.fillRect(tx-6,85,2,9); bctx.fillRect(tx+5,84,2,10);
      // Blinking Red Aviation Beacon atop Radio Tower
      if (Math.sin(this.elapsedTime * 3.1) > -0.1) {
        var beacon=bctx.createRadialGradient(tx,68,1,tx,68,18);
        beacon.addColorStop(0,'rgba(255,87,54,.95)');
        beacon.addColorStop(1,'rgba(242,30,26,0)');
        bctx.fillStyle=beacon; bctx.fillRect(tx-18,50,36,36);
        bctx.fillStyle = st.hijackState === 'active' ? '#ff1c24' : '#ff5a42';
        bctx.fillRect(tx - 1, wy0 + 15, 3, 3);
      }

      // Courtyard Chain-Link Silhouette Line
      bctx.fillStyle = '#11191b';
      bctx.fillRect(wx, wy0 + wh - 28, ww, 28);
      bctx.fillStyle = '#202b2e';
      bctx.fillRect(wx, wy0 + wh - 29, ww, 1);

      // Sagging feeder cables, poles and chain-link fence.
      bctx.strokeStyle='#090f13'; bctx.lineWidth=.8;
      for (var wire=0;wire<3;wire++) {
        bctx.beginPath(); bctx.moveTo(-10,53+wire*6);
        bctx.quadraticCurveTo(12,78+wire*4,39,76+wire*3);
        bctx.quadraticCurveTo(109,116+wire*2,tx,90+wire*2);bctx.stroke();
      }
      bctx.fillStyle='#0c1113';bctx.fillRect(37,68,4,100); bctx.fillRect(28,76,22,3);
      if(!this.fence){
        this.fence=new Path2D();
        for (var mesh=0;mesh<238;mesh+=7) {
          this.fence.moveTo(mesh,143);this.fence.lineTo(mesh+18,166);
          this.fence.moveTo(mesh,143);this.fence.lineTo(mesh-18,166);
        }
      }
      bctx.strokeStyle='#080e11';bctx.stroke(this.fence);
      bctx.fillRect(wx,142,ww,2);
      // On long calls the operator's silhouette appears at the foot of the mast.
      if (st.activeCaller && st.activeCaller.vocalHintPlayed && st.windowState === 'idle') {
        bctx.save();
        bctx.globalAlpha = clamp(1 - st.activeCaller.patience/st.activeCaller.maxPatience,0,.86);
        bctx.translate(tx-22,118);
        bctx.fillStyle='#02080b';bctx.beginPath();bctx.ellipse(0,0,3,5,.35,0,6.29);bctx.fill();
        bctx.beginPath();bctx.moveTo(-2,3);bctx.lineTo(-6,8);bctx.lineTo(-8,36);
        bctx.lineTo(6,36); bctx.lineTo(5,8);bctx.lineTo(2,3);bctx.fill();
        bctx.restore();
      }

      // Two traces on the tape cast moving double exposures in the antenna glass.
      var district = st.district;
      if (st.activeCaller?.challenge || district.phantom>0) {
        var pair = !!st.activeCaller?.challenge;
        var name = pair ? st.activeCaller.data.name : district.imprint;
        bctx.save();
        bctx.translate(120,109);
        bctx.globalAlpha = pair ? .56 : Math.min(.45,district.phantom*.36);
        var portrait = this.portraits.shadow?.[stutterFrame];
        if (portrait) {
          for (var sign=-1;sign<=1;sign+=2) {
            bctx.save();
            var lean = Math.sin(this.elapsedTime*1.6+district.phase)*8;
            bctx.translate(sign*(46+lean),Math.sin(this.elapsedTime*3+sign)*5);
            bctx.scale(sign,1);
            bctx.drawImage(portrait,-23,-29,46,58);
            bctx.restore();
          }
        }
        bctx.fillStyle='#e3cf9b';bctx.font='italic 10px Georgia';bctx.textAlign='center';
        bctx.scale(-1,1);bctx.fillText(name,0,25);bctx.restore();
      }
      if(st.spill){
        var pump=st.spill,sec=this.elapsedTime;
        bctx.save();
        bctx.fillStyle='#101f24';bctx.fillRect(29,45,182,106);
        bctx.fillStyle='#384644';bctx.fillRect(94,48,52,93);
        bctx.fillStyle='#101e1c';bctx.fillRect(98,54,44,86);
        bctx.fillStyle='#ae865e';bctx.fillRect(114,58,4,15);bctx.fillRect(108,64,16,4);
        var ghost=this.portraits.shadow?.[stutterFrame];
        if(ghost)bctx.drawImage(ghost,88+Math.sin(sec)*6,69,65,88);
        for(var k=0;k<3;k++){
          bctx.fillStyle='#3f6160';bctx.fillRect(37+k*66,72,26,36);
          bctx.fillStyle='#bfb594';bctx.fillRect(42+k*66,78,16,12);
        }
        for(var band=0;band<27;band++){
          var y=(pump.stage==='choice'?136:101)+Math.sin(sec*3+band)*3;
          bctx.fillStyle=band%2?'#384d51dc':'#2e494ee6';
          bctx.fillRect(28+band*7,y,7,158-y);
          bctx.fillStyle='#91afaf';bctx.fillRect(28+band*7,y,7,1);
        }
        if(!pump.broken) {
          bctx.strokeStyle='#805a37';bctx.lineWidth=2;
          for(var link=0;link<15;link++){
            bctx.beginPath();bctx.ellipse(43+link*11,80+17*Math.sin(link*.225),6,3,link%2 ? .3 : -.3,0,7);bctx.stroke();
          }
        }
        bctx.restore();
      }
      if(st.chorus) {
        var c=st.chorus;
        for(var k=0;k<c.tracks.length;k++){
          bctx.save();
          var gape=(.5+.5*Math.sin(c.age*(9+k)+k))*(c.wrong?16:10);
          bctx.translate(120+((k+.5)/c.tracks.length-.5)*186,94+Math.sin(c.age*2+k)*7);
          bctx.rotate(.19*Math.cos(c.age*3+k));
          bctx.fillStyle='#101215';bctx.fillRect(-19,26,38,62);
          bctx.fillStyle='#887f71';bctx.fillRect(-5,0,10,35);
          var head=this.portraits.shadow?.[stutterFrame];
          if(head)bctx.drawImage(head,-24,-30,48,62);
          bctx.fillStyle='#120a0b';bctx.beginPath();bctx.ellipse(0,9+gape*.5,6,3+gape*.5,0,0,7);bctx.fill();
          bctx.fillStyle='#af916f';bctx.fillRect(-4,11+gape,8,1);
          for(var cord=-1;cord<=1;cord+=2){
            bctx.strokeStyle=cord>0?'#ac8267':'#514442';bctx.lineWidth=1.3;
            bctx.beginPath();bctx.moveTo(cord*6,10);bctx.quadraticCurveTo(cord*(12+gape),28,cord*4,44);bctx.stroke();
          }
          bctx.restore();
        }
      }
      // Falling Rain Streaks Outside Glass (freezes to slow mist when silence cuts!)
      var rainMult = st.windowState !== 'idle' ? 0.14 : 1.0;
      bctx.strokeStyle = 'rgba(174, 202, 218, 0.34)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      for (var rdi = 0; rdi < this.rainDrops.length; rdi++) {
        var rd = this.rainDrops[rdi];
        rd.y += rd.spd * rainMult * dt;
        rd.x -= rd.spd * 0.20 * rainMult * dt;
        if (rd.y > wy0 + wh) { rd.y = wy0 - 6; rd.x = wx + Math.random() * (ww + 24); }
        bctx.moveTo(rd.x, rd.y);
        bctx.lineTo(rd.x - 2, rd.y + rd.len);
      }
      bctx.stroke();

      // ---- LOOP 2: 2-FRAME 6 FPS UNCANNY PORTRAITS BEHIND ACOUSTIC GLASS ----
      var stutterFrame = (Math.floor(this.elapsedTime * 6) & 1);

      // Rare Peripheral Fake-out Glimpse
      if (st.windowState === 'idle' && st.fakePeekTimer > 0 && this.portraits[st.fakePeekKind]) {
        var fp = this.portraits[st.fakePeekKind][stutterFrame];
        var fpx = st.fakePeekSide === 'left' ? 24 : 156;
        bctx.save();
        bctx.globalAlpha = 0.42;
        bctx.drawImage(fp, fpx - px, wy0 + 48, 56, 74);
        bctx.restore();
      }

      // Active Acoustic Glass Entity (Approach -> Pressing Against Glass!)
      if (st.windowState === 'approach' || st.windowState === 'knocking') {
        var eSprites = this.portraits[st.windowKind] || this.portraits.kuntilanak;
        var sp = eSprites ? eSprites[stutterFrame] : null;
        if (sp) {
          var isClose = st.windowState === 'knocking';
          // The hand knocks first. The head moves on the same beat, and recoils
          // into darkness as the listener keeps both light sources off.
          var side = st.windowSide === 'left' ? -1 : 1;
          var distance = clamp(1-st.windowTimer/(this.hardMode ? 2.8 : 3.6),0,1);
          var hiddenFor = isClose ? clamp(st.windowHideProgress/st.windowHideRequired,0,1) : 0;
          // Follow the actual audio event. Pull back before impact, then
          // rebound from the glass or drag the nails down in one stroke.
          var stillPose=boothMotion.matches||global.NightOptions?.still;
          var windup=isClose&&!stillPose?clamp(1-st.windowKnockInterval/.28,0,1):0;
          var impact=isClose&&!stillPose?(st.glassImpact||0)/.32:0;
          var knock=st.glassDrag?0:impact*impact;
          var scrape=st.glassDrag?Math.sin(Math.PI*impact):0;
          var exposure = isClose ? Math.pow(st.windowExposure/st.windowMaxExposure,2) : 0;
          var dw = isClose ? 98 + knock*6 - windup*5 + exposure*36 - hiddenFor*54 : 31 + 55*distance*distance;
          // Only the distant shadow recoils. Losing the beam lets it
          // recover the ground it gave up while the lamp was held.
          var repel=!isClose && st.windowKind==='shadow' && st.windowTimer>1.2
            ? clamp(st.spotHeat/1.1,0,1) : 0;
          if(!stillPose)dw*=1-.35*repel;
          var dh = dw * 1.29;
          if(!isClose && distance>.24){
            bctx.save();
            bctx.fillStyle='rgba(188,213,208,.27)';
            var phase=stillPose?0:Math.floor(this.elapsedTime*8);
            for(var speck=0;speck<distance*distance*48;speck++){
              bctx.fillRect(120+side*(8+(speck*43+phase*13)%73),wy0+12+(speck*19+phase*11)%106,1+speck%7,1);
            }
            bctx.restore();
          }
          var pace=distance*15.708;
          var sway=stillPose?0:isClose?Math.sin(this.elapsedTime*2)*1.2:Math.sin(pace)*dw*.073;
          var ex = 120 + side*(54 + 37*(1-distance)) - dw*.5 - px + sway;
          var ey = wy0+140-dh + (stillPose?0:isClose?knock*3:-Math.sin(pace)*Math.sin(pace)*dw*.06);
          if(!stillPose && repel)ex+=side*repel*8;
          if(st.windowSlide>0 && !isClose){
            var cross=st.windowSlide/.62;
            ex-=side*(54+37*(1-distance))*2*cross*cross*(3-2*cross);
            ey+=Math.sin(Math.PI*cross)*dh*.84;
            bctx.save();
            bctx.strokeStyle='rgba(187,216,210,.48)';
            for(var nail=0;nail<4;nail++){
              bctx.beginPath();bctx.moveTo(120-side*74,wy0+101+nail*4);
              bctx.quadraticCurveTo(120,wy0+147+nail*3,ex+dw*.5,ey+dh*.45+nail*4);
              bctx.stroke();
            }
            bctx.restore();
          }

          // Cold breath condensation fog blooming on acoustic glass when pressing!
          if (isClose) {
            var fogG = bctx.createRadialGradient(ex + dw * 0.5, ey + dh * 0.52, 4, ex + dw * 0.5, ey + dh * 0.52, 46);
            fogG.addColorStop(0, 'rgba(180, 198, 206, 0.24)');
            fogG.addColorStop(1, 'rgba(180, 198, 206, 0)');
            bctx.fillStyle = fogG;
            bctx.fillRect(wx, wy0, ww, wh);
          }

          bctx.save();
          bctx.globalAlpha = isClose ? (st.lightOn || st.spotHeld ? .96 : .68*(1-hiddenFor)) : (st.spotHeld ? .85 : .3+.35*distance);
          // The shoulder on the striking side rises before the knuckles hit.
          bctx.save();bctx.translate(ex+dw*.5-sway*.7,ey+dh*.72);
          bctx.scale(side*dw*.01,dw*.01);
          var shrug=stillPose?0:isClose?windup*11+knock*5-scrape*7:Math.cos(pace)*6;
          var slick=bctx.createLinearGradient(-55,0,55,0);
          slick.addColorStop(0,'#536368');slick.addColorStop(.17,'#1b2426');
          slick.addColorStop(.61,'#070d11');slick.addColorStop(1,'#414644');
          bctx.fillStyle=slick;bctx.beginPath();bctx.moveTo(-14,-13);
          bctx.bezierCurveTo(-11,18,-54,6+shrug,-59,52);bctx.lineTo(-69,114);
          bctx.lineTo(67,114);bctx.lineTo(55,33-shrug);
          bctx.bezierCurveTo(48,5-shrug,18,22,14,-13);bctx.fill();
          for(var seam=-1;seam<=1;seam+=2){
            bctx.beginPath();bctx.moveTo(seam*20,13);
            bctx.lineTo(seam*38,17-shrug*seam);bctx.lineTo(seam*12,65);
            bctx.strokeStyle='#5b615b';bctx.lineWidth=1.3;bctx.stroke();
            for(var lock=0;lock<5;lock++){
              bctx.beginPath();bctx.moveTo(seam*(23+lock*3),-32);
              bctx.quadraticCurveTo(seam*46,12,seam*(29+lock*3)+sway,54+lock*7);
              bctx.strokeStyle=lock===2?'#3a3d3e':'#090b0e';bctx.lineWidth=2;bctx.stroke();
            }
          }
          bctx.restore();
          var jitterX = !stillPose && isClose && st.lightOn ? (Math.random() - 0.5) * 2.5 : 0;
          // A mistuned carrier tears the face into horizontal bands. Locking
          // the receiver makes the features snap back into alignment.
          var drift = Math.abs(st.currentFreq - st.mainTargetFreq);
          var tear = isClose ? Math.min(6, drift*3 + (st.hijackState==='active'?3:0)) : 0;
          if(tear>.3) {
            for(var band=0;band<18;band++){
              var shift = tear*Math.sin(band*.92+Math.floor(this.elapsedTime*10));
              bctx.drawImage(sp,0,sp.height*band/18,sp.width,sp.height/18,
                ex+jitterX+shift,ey+dh*band/18,dw,dh/18+.5);
            }
          } else bctx.drawImage(sp,ex+jitterX,ey,dw,dh);
          bctx.restore();

          // The fingers leave five wet tracks as the palm slides down the pane.
          if (isClose) {
            bctx.save();
            var toward = st.windowSide === 'left' ? -1 : 1;
            var handY = 133 + Math.min(18,st.windowExposure*7) + hiddenFor*40 - windup*10 + scrape*22;
            if(knock>0){
              bctx.strokeStyle='rgba(197,220,226,'+(knock*.7)+')';
              bctx.beginPath();bctx.ellipse(ex+dw*.5+toward*30,handY-7,23-knock*15,17-knock*10,0,0,6.29);bctx.stroke();
            }
            bctx.globalAlpha = 1-hiddenFor*.8;
            // Fold the distal joints toward the palm before the knock.
            // On contact the heel of the hand lands first and the thumb
            // rolls across the glass. Scratching keeps the nails extended.
            var fist=clamp(windup*1.23+knock*.68,0,1);
            bctx.translate(ex+dw*.5+toward*(30-windup*7),handY);
            bctx.scale(toward*(1+knock*.18),1+knock*.12);
            bctx.rotate(-.31*windup+.14*knock-.12*scrape);
            if(studio)hand={x:ex+dw*.5+toward*(30-windup*7),y:handY,
              side:toward,windup:windup,knock:knock,scrape:scrape,hiddenFor:hiddenFor,joints:[]};
            drawKnockingHand(bctx,fist,windup?0:handY-129,stillPose,this.elapsedTime,hand?.joints);
            bctx.restore();
          }

          // Stress Cracks on Acoustic Glass if Player Keeps Light ON!
          if (isClose && st.windowExposure > 1.2) {
            var crackLvl = clamp((st.windowExposure - 1.2) / (st.windowMaxExposure - 1.2), 0, 1);
            drawGlassStress(bctx,side,crackLvl,knock,hiddenFor);
          }
        }
      }

      // Sliding Water Beads on Acoustic Glass
      bctx.fillStyle = 'rgba(198, 220, 232, 0.38)';
      for (var bi = 0; bi < this.glassBeads.length; bi++) {
        var gb = this.glassBeads[bi];
        gb.y += gb.spd * rainMult * dt;
        if (gb.y > wy0 + wh) { gb.y = wy0 + 2; gb.x = wx + 4 + Math.random() * (ww - 8); }
        bctx.fillRect(gb.x | 0, gb.y | 0, 1, 2);
      }

      // Specular spotlight glare across acoustic glass pane when SOROT KACA is held
      if (st.spotHeld) {
        var spX = st.windowState !== 'idle'
          ? (st.windowSide === 'left' ? 76 : 164)
          : (W * 0.5 + Math.sin(this.elapsedTime * 1.4) * 28);
        var glare = bctx.createRadialGradient(spX, wy0 + 66, 6, spX, wy0 + 66, 72);
        glare.addColorStop(0, 'rgba(255, 246, 224, 0.24)');
        glare.addColorStop(0.55, 'rgba(220, 228, 212, 0.08)');
        glare.addColorStop(1, 'rgba(0, 0, 0, 0)');
        bctx.fillStyle = glare;
        bctx.fillRect(wx, wy0, ww, wh);
      }

      bctx.restore();

      if(!studio){
      // 4. Varnished Teak Wooden Window Frame & Mullions
      if (this.surfaces.wood) {
        bctx.drawImage(this.surfaces.wood, 0, 0, W, 6, 0, wy0 - 4, W, 6);
        bctx.drawImage(this.surfaces.wood, 0, 0, W, 8, 0, wy0 + wh - 2, W, 8);
        bctx.drawImage(this.surfaces.wood, 0, 0, 12, wh, 0, wy0, 12, wh);
        bctx.drawImage(this.surfaces.wood, 0, 0, 12, wh, W - 12, wy0, 12, wh);
        bctx.drawImage(this.surfaces.wood, 0, 0, 6, wh, W * 0.5 - 3, wy0, 6, wh);
      } else {
        bctx.fillStyle = '#36271c';
        bctx.fillRect(0, wy0 - 4, W, 6);
        bctx.fillRect(0, wy0 + wh - 2, W, 8);
        bctx.fillRect(0, wy0, 12, wh);
        bctx.fillRect(W - 12, wy0, 12, wh);
        bctx.fillRect(W * 0.5 - 3, wy0, 6, wh);
      }

      // Authentic Indonesian Studio Sill Props: Gooseneck Mic (left), Yellowed Tape Note, Kopi Tubruk (right)
      // A copper mesh capsule, suspended in a two-point shock mount.
      bctx.save();
      bctx.translate(34,149);bctx.rotate(.32);
      bctx.lineWidth=2; bctx.strokeStyle='#090d12';
      bctx.beginPath(); bctx.moveTo(0,12);bctx.quadraticCurveTo(-7,24,4,37);bctx.stroke();
      bctx.strokeStyle='#5e5148';
      bctx.beginPath(); bctx.moveTo(-10,1); bctx.bezierCurveTo(-11,20,10,20,10,1); bctx.stroke();
      var metal=bctx.createLinearGradient(-7,0,7,0);
      metal.addColorStop(0,'#19181b');metal.addColorStop(.28,'#837667');
      metal.addColorStop(.63,'#453c39');metal.addColorStop(1,'#131415');
      bctx.fillStyle=metal; bctx.beginPath(); bctx.roundRect(-7,-16,14,27,6);bctx.fill();
      bctx.fillStyle='#131418';
      for(var grille=0;grille<7;grille++) bctx.fillRect(-5,-12+grille*2,10,1);
      bctx.fillStyle='#9c9280';bctx.fillRect(-1,-13,2,15);
      bctx.fillStyle='#312719';bctx.fillRect(-7,-1,14,2);
      bctx.fillStyle='#d6c9a6';bctx.fillRect(-6,1,12,.8);
      bctx.fillRect(-11,0,3,3);bctx.fillRect(8,0,3,3);
      bctx.fillRect(-7,2,14,3);
      bctx.fillStyle='#ea6037'; bctx.fillRect(1,6,2,2);
      bctx.restore();
      bctx.save();bctx.translate(57,163);bctx.rotate(-.06);
      bctx.fillStyle='#b09a68';bctx.fillRect(0,0,46,16);
      bctx.fillStyle='#5d3e25';bctx.beginPath();bctx.moveTo(41,16);bctx.lineTo(46,12);bctx.lineTo(46,16);bctx.fill();
      bctx.fillStyle='#36231c';bctx.font='bold 7px monospace';bctx.textAlign='left';
      bctx.fillText('104.2 FM',4,10);
      bctx.fillStyle='rgba(92,67,38,.6)'; bctx.fillRect(16,-2,13,4);bctx.restore();
      // A previous operator's badge hangs by its broken lanyard.
      bctx.save();
      bctx.translate(135,50);bctx.rotate(.15*Math.sin(this.elapsedTime*1.32)*(st.windowState==='idle'?.28:1));
      bctx.strokeStyle='#321921';bctx.lineWidth=1.6;
      bctx.beginPath();bctx.moveTo(-7,-6);bctx.lineTo(0,32);bctx.lineTo(5,-7);bctx.stroke();
      bctx.fillStyle='#16171a';bctx.fillRect(-11,33,23,29);
      bctx.fillStyle='#c4b99d';bctx.fillRect(-10,33,21,26);
      bctx.fillStyle='#852e27';bctx.fillRect(-10,33,21,5);
      bctx.fillStyle='#313936';bctx.fillRect(-6,40,12,11);
      bctx.fillStyle='#372822';bctx.fillRect(-3,32,6,3);
      bctx.fillStyle='#b0a897';bctx.fillRect(-2,31,4,2);
      bctx.fillStyle='#d6ba8a';bctx.beginPath();bctx.ellipse(0,44,2.4,3,.15,0,6.29);bctx.fill();
      bctx.fillStyle='#1e1716';bctx.fillRect(-2,41,4,1.7);bctx.fillRect(-2,44,4,.7);
      bctx.fillStyle='#8c7c64';bctx.fillRect(-4,48,8,3);
      bctx.fillStyle='#251b17';bctx.fillRect(-.5,48,1,3);
      bctx.fillStyle='#211c17';bctx.textAlign='center';bctx.font='bold 5px monospace';
      bctx.fillText('WAWAN',0,57);
      if(st.secretUnlocked || st.windowState==='knocking'){
        bctx.strokeStyle='#68271f';bctx.beginPath();bctx.moveTo(-6,40);bctx.lineTo(5,50);bctx.moveTo(-4,51);bctx.lineTo(5,39);bctx.stroke();
      }
      bctx.restore();
      // Glass of Kopi Tubruk (right sill)
      bctx.strokeStyle='#b8b39e8c';bctx.lineWidth=1.3;
      bctx.beginPath();bctx.ellipse(215,170,4,4.5,0,0,6.29);bctx.stroke();
      bctx.fillStyle = '#88847a';bctx.fillRect(201,162,14,16);
      bctx.fillStyle = '#1b110c';
      bctx.fillRect(203, 167, 10, 9);
      bctx.beginPath();bctx.ellipse(208,166,6,2,0,0,6.29);bctx.fill();
      bctx.fillStyle='#e2d2af';bctx.fillRect(202,162,12,.8);bctx.fillRect(204,164,1,10);
      bctx.fillStyle='#765036';bctx.fillRect(205,166,6,.85);

      // Steam reveals the air moving away from the tapping side of the glass.
      bctx.save();bctx.lineWidth=.8;
      for(var vapor=0;vapor<3;vapor++){
        var steamPhase=(this.elapsedTime*.44+vapor/3)%1;
        bctx.strokeStyle='rgba(190,199,201,'+(.44*(1-steamPhase))+')';
        var swaySteam=Math.sin(this.elapsedTime*2+vapor)*3+(st.windowState==='idle'?0:st.windowSide==='left'?6:-6);
        bctx.beginPath();bctx.moveTo(207+vapor,166-steamPhase*14);
        bctx.bezierCurveTo(202,155-steamPhase*14,213+swaySteam,153-steamPhase*14,208+swaySteam,145-steamPhase*14);bctx.stroke();
      }
      bctx.restore();

      // 5. Brushed-Steel Analog Broadcast Console (Y: 180..360)
      if (this.surfaces.steel) {
        bctx.drawImage(this.surfaces.steel, 0, 180, W, H - 180);
      } else {
        bctx.fillStyle = '#2a2c2e';
        bctx.fillRect(0, 180, W, H - 180);
      }
      bctx.fillStyle = '#100e0d';
      bctx.fillRect(0, 180, W, 2);

      }
      // ---- UNOBSTRUCTED INSTRUMENT STRIP (Y: 185..229 — always clear even when caller ringing!) ----
      var scopeX = 10, scopeY = 185, scopeW = 160, scopeH = 25;
      bctx.fillStyle = '#070d09';
      bctx.fillRect(scopeX, scopeY, scopeW, scopeH);
      bctx.strokeStyle = '#3d342c';
      bctx.lineWidth = 1;
      bctx.strokeRect(scopeX, scopeY, scopeW, scopeH);

      // Phosphor CRT Grid
      bctx.fillStyle = 'rgba(72, 214, 134, 0.14)';
      bctx.fillRect(scopeX + 1, scopeY + 13, scopeW - 2, 1);
      for (var gx = scopeX + 20; gx < scopeX + scopeW; gx += 20) {
        bctx.fillRect(gx, scopeY + 1, 1, scopeH - 2);
      }

      // Live Waveform
      var activeTarget = this._tuningTarget();
      var dist = Math.abs(st.currentFreq - activeTarget);
      var locked = inTune(dist, st.relay || this.hardMode);
      var nearForbidden = Math.abs(st.currentFreq - 99.9) <= 0.12 || Math.abs(st.currentFreq - 88.8) <= 0.12;
      var onHijack = (st.hijackState === 'active' && !locked && Math.abs(st.currentFreq - st.mainTargetFreq) < 2.3) || nearForbidden;

      bctx.strokeStyle = onHijack ? '#ff3a42' : (locked ? (st.hijackState === 'active' ? '#f0a848' : '#56e896') : '#9ab2a6');
      bctx.lineWidth = 1.4;
      bctx.beginPath();
      for (var wx2 = scopeX + 2; wx2 < scopeX + scopeW - 2; wx2 += 2) {
        var t = (wx2 - scopeX) * 0.08 + st.wavePhase;
        var yOff = 0;
        if (onHijack) {
          yOff = Math.sin(t * 2.2) * 8 + (Math.random() - 0.5) * 9;
        } else if (locked) {
          yOff = Math.sin(t) * 6.5 * (0.65 + 0.35 * Math.sin(wx2 * 0.05 + this.elapsedTime * 3));
        } else {
          yOff = (Math.random() - 0.5) * Math.min(13, 4 + dist * 2);
        }
        var wy2 = clamp(scopeY + 13 + yOff, scopeY + 2, scopeY + scopeH - 2);
        if (wx2 === scopeX + 2) bctx.moveTo(wx2, wy2);
        else bctx.lineTo(wx2, wy2);
      }
      bctx.stroke();

      // On a clean line a second, inverted trace follows the dead caller.
      if (locked && st.activeCaller && st.activeCaller.data.isGhost && st.activeCaller.vocalHintPlayed) {
        bctx.strokeStyle = 'rgba(255,121,106,0.8)';
        bctx.lineWidth = 1;
        bctx.beginPath();
        for (var ex = 2; ex < scopeW - 1; ex += 2) {
          var ey = Math.sin(ex * 0.08 + st.wavePhase) * 6 + Math.sin(ex * 0.42) * 2;
          bctx.lineTo(scopeX + ex, scopeY + 13 - ey);
        }
        bctx.stroke();
      }

      // Analog Warm-Backlit VU Meter (right of scope: X: 174..230, Y: 185..210)
      var vuX = 174, vuY = 185, vuW = 56, vuH = 25;
      bctx.fillStyle = '#241a10';
      bctx.fillRect(vuX, vuY, vuW, vuH);
      bctx.strokeStyle = '#524030';
      bctx.strokeRect(vuX, vuY, vuW, vuH);
      var vuCx = vuX + vuW * 0.5, vuCy = vuY + vuH - 3;
      bctx.strokeStyle = '#e8a246';
      bctx.lineWidth = 1.4;
      bctx.beginPath();
      bctx.arc(vuCx, vuCy, 15, Math.PI * 1.15, Math.PI * 1.85);
      bctx.stroke();
      bctx.strokeStyle = '#e0363c';
      bctx.beginPath();
      bctx.arc(vuCx, vuCy, 15, Math.PI * 1.66, Math.PI * 1.85);
      bctx.stroke();
      var vuAng = Math.PI * 1.15 + clamp(st.vuLevel, 0, 1) * (Math.PI * 0.70);
      bctx.strokeStyle = '#fff0d8';
      bctx.lineWidth = 1.2;
      bctx.beginPath();
      bctx.moveTo(vuCx, vuCy);
      bctx.lineTo(vuCx + Math.cos(vuAng) * 14, vuCy + Math.sin(vuAng) * 14);
      bctx.stroke();

      // Backlit Sliding FM Scale Strip (Y: 213..229)
      var dialX = 10, dialY = 213, dialW = 220, dialH = 16;
      var freqToX = function (f) { return dialX + 4 + ((f - FREQ_MIN) / (FREQ_MAX - FREQ_MIN)) * (dialW - 8); };
      bctx.fillStyle = '#15100c';
      bctx.fillRect(dialX, dialY, dialW, dialH);
      bctx.strokeStyle = '#47382b';
      bctx.strokeRect(dialX, dialY, dialW, dialH);

      // 104.2 Emergency Band Highlight
      var emX = freqToX(EMERGENCY_FREQ);
      bctx.fillStyle = st.hijackState === 'active' ? 'rgba(232, 164, 66, 0.50)' : 'rgba(232, 164, 66, 0.16)';
      bctx.fillRect(emX - 6, dialY + 1, 12, dialH - 2);

      // Main Target Band Highlight (Green when safe, Crimson when hijacked)
      var mainX = freqToX(st.mainTargetFreq);
      bctx.fillStyle = st.hijackState === 'active'
        ? 'rgba(224, 42, 48, 0.56)'
        : (st.hijackState === 'warning' ? 'rgba(224, 42, 48, 0.30)' : 'rgba(72, 224, 138, 0.38)');
      if (st.relay) {
        bctx.fillStyle = '#d2a94a';
        if (!st.relay.connected) bctx.fillRect(freqToX(st.relay.source)-5, dialY+1, 10, dialH-2);
        else [102.4,106.4].forEach(function (f) { bctx.fillRect(freqToX(f)-5, dialY+1, 10, dialH-2); });
      } else bctx.fillRect(mainX - 7, dialY + 1, 14, dialH - 2);

      // Frequency Scale Ticks
      bctx.fillStyle = '#a48a68';
      for (var f = 88; f <= 108; f++) {
        var tx2 = Math.round(freqToX(f));
        var maj = f % 4 === 0;
        bctx.fillRect(tx2, dialY + 2, 1, maj ? 7 : 4);
      }

      bctx.save();bctx.textAlign='center';bctx.font='6px monospace';
      bctx.textBaseline='alphabetic';bctx.fillStyle='#f1c880';
      for(var mark=88;mark<=108;mark+=4)bctx.fillText(String(mark),freqToX(mark),dialY+14);
      bctx.fillStyle='rgba(255,228,186,.14)';
      bctx.beginPath();bctx.moveTo(47,214);bctx.lineTo(81,214);bctx.lineTo(69,228);bctx.lineTo(35,228);bctx.fill();
      bctx.restore();

      // Red Glowing Tuning Needle
      var needleX = Math.round(freqToX(st.currentFreq));
      bctx.fillStyle = '#ff3e46';
      bctx.fillRect(needleX - 1, dialY, 2, dialH);

      if(!this.receiverFace)this.receiverFace=receiverFace();
      bctx.drawImage(this.receiverFace,0,180,240,85);
      if(studio) {
        var sideLight=st.windowSide==='left'?-1:1;
        if(global.SiaranSet.present(this.dom.canvas,{
          s:st,film:bctx.canvas,t:this.elapsedTime,px:this.camParallaxX,py:this.camParallaxY,
          active:signActive&&signFlicker,freq:(st.currentFreq-FREQ_MIN)/(FREQ_MAX-FREQ_MIN),
          locked:locked,onHijack:onHijack,side:sideLight,dawn:dawnMix,hand:hand,
          beam:st.windowState!=='idle'?44*sideLight:Math.sin(this.elapsedTime*1.4)*28,
          panic:this.phase==='dread'?1:clamp(st.tension,0,1)
        }))return;
        // Rendering can fail during context loss. Finish this frame in 2D
        // without advancing rain, radio timing or any threat a second time.
        return this._renderBoothScene(0,true);
      }
      var knobXs = [118, 148, 178, 208];
      for (var ki = 0; ki < knobXs.length; ki++) {
        var kx = knobXs[ki], ky = 241;
        // Bakelite skirts catch the desk light; each index follows its own circuit.
        bctx.save();bctx.translate(kx,ky);
        bctx.lineWidth=1;bctx.strokeStyle='#b08a61';
        bctx.beginPath();bctx.arc(0,0,5,3,5.4);bctx.stroke();
        var fraction=ki===0?(st.currentFreq-FREQ_MIN)/(FREQ_MAX-FREQ_MIN):
          ki===1?(st.lightOn?1:0):ki===2?(st.spotHeld?1:0):(st.hijackState==='active'?1:0);
        bctx.rotate((fraction-.5)*4.2);
        bctx.fillStyle='#f3c383';bctx.fillRect(-1,-5,2,4);
        bctx.restore();
      }

      // Volumetric Studio Dust Motes
      if (HA) {
        HA.updateAndDrawDust(bctx, this.dustMotes, dt, this.elapsedTime, W, 240,
          st.lightOn ? 'rgba(228, 200, 152, 0.36)' : 'rgba(160, 182, 194, 0.20)');
      }

      // 6. LOOP 3: HORRORARTISANAL PER-PIXEL NIGHT PASS (Bayer 4x4 + Dual-Cone + Chroma!)
      if (HA) {
        var mode = st.spotHeld ? 'flashlight' : (st.lightOn ? 'candle' : 'flashlight');
        var beamCx = st.spotHeld
          ? (st.windowState !== 'idle' ? (st.windowSide === 'left' ? 76 : 164) : (W * 0.5 + Math.sin(this.elapsedTime * 1.4) * 28))
          : W * 0.5;
        var beamCy = st.spotHeld ? 120 : 185;
        var beamRadius = st.spotHeld ? 105 : (st.lightOn ? 158 : 84);
        var beamPower = st.spotHeld ? 1.52 : (st.lightOn ? 1.05 : 0.34);
        var ambient = this.phase === 'dawn'
          ? lerp(0.28, 0.72, dawnMix)
          : (st.lightOn ? 0.42 : 0.09);

        var panic = this.phase === 'dread' ? 1.0 : clamp(st.tension, 0, 1);
        var chroma = (this.phase === 'dread' || onHijack) ? 2 : (panic > 0.55 ? 1 : 0);

        var emissives = [
          { x: scopeX, y: scopeY, w: scopeW, h: scopeH, boost: 0.72 },
          { x: vuX, y: vuY, w: vuW, h: vuH, boost: 0.58 },
          { x: dialX, y: dialY, w: dialW, h: dialH, boost: 0.62 }
        ];
        if (signActive && signFlicker) {
          emissives.push({ x: onAirX - 4, y: onAirY - 3, w: 80, h: 20, boost: 0.95 });
        }

        HA.renderNightPass(bctx, this.ctx, this.outImg, {
          mode: mode,
          beamCx: beamCx,
          beamCy: beamCy,
          beamRadius: beamRadius,
          beamPower: beamPower,
          ambient: ambient,
          flash: st.lightningAlpha * 0.48,
          darkBlind: st.darkBlind,
          panic: panic,
          chromaShift: chroma,
          scanlines: onHijack,
          time: this.elapsedTime,
          emissiveBoxes: emissives
        });
      } else {
        this.ctx.drawImage(this.bufCanvas, 0, 0);
      }
      if (st.boltUntil>this.elapsedTime) {
        // Brass latch on the mullion, teeth facing the pane that was struck.
        var latch=this.ctx;
        latch.save();latch.translate(120,135);latch.scale(st.windowSide==='left'?-1:1,1);
        latch.fillStyle='#402917';latch.fillRect(-6,-13,12,25);
        latch.fillStyle='#997346';latch.fillRect(-4,-11,8,20);
        latch.fillStyle='#19150d';latch.fillRect(-3,-4,6,9);
        latch.fillStyle='#ffde8a';latch.fillRect(0,-1,17,2);latch.fillRect(6,0,3,4);
        latch.strokeStyle='#e8b865';latch.lineWidth=2;
        latch.beginPath();latch.arc(20,0,4,0,Math.PI*2);latch.stroke();latch.restore();
      }
    }

    // ==================== HUD & RADAR SYNC ====================

    _syncHUD() {
      const st=this.state,d=this.dom;
      const clockStr=formatShiftClock(st.gameMinutes);
      const live=st.hijackState==='active',knocking=st.windowState==='knocking';
      readout(d.shiftClock,clockStr);
      const title=(knocking?'[KETUKAN KACA] ':live?'[DIBAJAK] ':'[ON AIR] ')+clockStr+' • 99.6 FM';
      if(document.title!==title)document.title=title;
      readout(d.boothStatusText,live?'DIBAJAK':st.lightOn?'ON AIR':'GELAP');
      const pill='status-pill '+(live?'hijack':st.lightOn?'on-air':'dark-mode');
      if(d.boothStatusPill.className!==pill)d.boothStatusPill.className=pill;

      const badge=st.relay?(st.relay.connected?'PILIH POS':'SOS '+st.relay.source):
                   live?'DARURAT 104.2':'TARGET '+st.mainTargetFreq.toFixed(1);
      readout(d.targetFreqBadge,badge);
      d.targetFreqBadge.classList.toggle('emergency',live||!!st.relay);
      meter(d.valStability,d.barStability,Math.round(st.stability),30);
      meter(d.valSanity,d.barSanity,Math.round(st.sanity),32);

      const fine=!!this.draggingCanvas?.fine;
      if(this.lastReadout!==st.currentFreq || this.lastFine!==fine){
        this.lastReadout=st.currentFreq;
        this.lastFine=fine;
        d.freqReadout.classList.toggle('fine',fine);
        d.freqReadout.innerHTML=st.currentFreq.toFixed(1)+' <small>'+(fine?'¼×':'MHz')+'</small>';
      }
      const dist=Math.abs(st.currentFreq-this._tuningTarget());
      const locked=inTune(dist, st.relay || this.hardMode);
      const nearForbidden=Math.abs(st.currentFreq-99.9)<=.12||Math.abs(st.currentFreq-88.8)<=.12;
      if(nearForbidden)readout(d.signalLockTag,'TERLARANG','lock-chip hijack');
      else if(live&&!locked&&Math.abs(st.currentFreq-st.mainTargetFreq)<2.3)
        readout(d.signalLockTag,'PEMBAJAK','lock-chip hijack');
      else if(locked)readout(d.signalLockTag,live?'CADANGAN':'JERNIH','lock-chip locked');
      else readout(d.signalLockTag,'STATIS','lock-chip static');

      let whisper='',danger=false;
      if(st.micAlertTimer>0){
        whisper='suaramu terdengar dari dalam studio...';danger=true;
      }else if(knocking&&st.lightOn){
        whisper='Ketukan di '+(st.windowSide==='left'?'kiri':'kanan')+' • matikan lampu! '+
          Math.ceil((st.windowMaxExposure-st.windowExposure)/(st.spotHeld?1.65:1))+' dtk';
        danger=true;
      }else if(knocking){
        whisper=st.spotHeld?'Lepas SOROT KACA. Dia masih bisa melihatmu!':
          'Tetap gelap • '+Math.ceil(st.windowHideRequired-st.windowHideProgress)+' dtk lagi';
      }else if(live){
        whisper='siaran dibajak — tekan blokir / mute atau pindah ke 104.2.';danger=true;
      }else if(st.windowState==='idle'&&st.boltUntil>this.elapsedTime){
        whisper='Kunci kuningan mengait. Aman, nyalakan lagi.';
      }else if(st.windowState==='approach'){
        // The beam stops working at 1.2 s. Never ask for a hold that
        // cannot finish before that deadline, even on a partially lit pane.
        var far=st.windowKind==='shadow' && st.windowTimer-1.2 > 1.1-st.spotHeat+.05;
        whisper=far?(st.spotHeld?
          'Bayangan mundur • tahan sorot '+(Math.ceil((1.1-st.spotHeat)*10)/10)+' dtk lagi.':
          'Bayangan jauh • tahan SOROT KACA atau padamkan lampu.'):
          st.spotHeld?'Lepas sorot! '+(st.lightOn?'Matikan lampu studio.':'Tetap gelap.'):
          (st.windowKind==='old_woman'?'Kuku di kaca ':st.windowKind==='shadow'?'Bayangan di kaca ':'Rambut di kaca ')+
          (st.windowSide==='left'?'kiri':'kanan')+' • matikan kedua lampu.';
      }
      if(whisper)readout(d.boothWhisper,whisper,danger?'booth-whisper danger':'booth-whisper');
      if(d.boothWhisper.hidden===!!whisper)d.boothWhisper.hidden=!whisper;

      this._syncMicHUD();
      this.dom.btnBoothLight.classList.toggle('urgent', st.windowState === 'knocking' && st.lightOn);

      // Optical Edge Cues
      var topActive = st.hijackState === 'warning' || st.hijackState === 'active';
      this.dom.radarTop.classList.toggle('active', topActive);
      this.dom.radarTop.classList.toggle('amber', st.hijackState === 'warning');
      this.dom.radarLeft.classList.toggle('active', st.windowState !== 'idle' && st.windowSide === 'left');
      this.dom.radarRight.classList.toggle('active', st.windowState !== 'idle' && st.windowSide === 'right');
    }

    _flashScreen(kind) {
      var el = this.dom.fxFlash;
      if (this._flashTimer) {
        clearTimeout(this._flashTimer);
        this._flashTimer = null;
      }
      el.classList.remove('flash-red', 'flash-amber');
      void el.offsetWidth;
      el.classList.add(kind === 'amber' ? 'flash-amber' : 'flash-red');
      var self = this;
      this._flashTimer = setTimeout(function () {
        self._flashTimer = null;
        el.classList.remove('flash-red', 'flash-amber');
      }, 200);
    }

    _triggerShake(strength) {
      var shell = this.dom.shell;
      if (this._shakeTimer) {
        clearTimeout(this._shakeTimer);
        this._shakeTimer = null;
      }
      shell.classList.remove('shake-light', 'shake-heavy');
      void shell.offsetWidth;
      shell.classList.add(strength === 'heavy' ? 'shake-heavy' : 'shake-light');
      var self = this;
      this._shakeTimer = setTimeout(function () {
        self._shakeTimer = null;
        shell.classList.remove('shake-light', 'shake-heavy');
      }, 440);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    global.Siaran996 = new Siaran996Game();
  });
})(window);
