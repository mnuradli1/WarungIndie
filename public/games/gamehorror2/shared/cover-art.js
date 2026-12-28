/* Original anthology cover art. Draw only the visible canvases, once. */
(function () {
  'use strict';
  const art = window.HorrorArtisanal;
  function paint(canvas) {
    const id = Number(canvas.dataset.scene);
    const ctx = canvas.getContext('2d');
    const W = 480, H = 210;
    ctx.scale(canvas.width / W, canvas.height / H);
    let seed = 9821 + id * 79;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const black = '#020506';
    function rect(x,y,w,h,c) {
      ctx.fillStyle=c; ctx.fillRect(x,y,w,h);
    }
    function poly(c,...p) {
      ctx.beginPath(); ctx.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2) ctx.lineTo(p[i],p[i+1]);
      ctx.closePath(); ctx.fillStyle=c; ctx.fill();
    }
    function line(x,y,x1,y1,c,w=1) {
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke();
    }
    function disc(x,y,rx,ry,c,rot=0) {
      ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fill();
    }
    function gradient(x,y,x2,y2,...colors) {
      const g=ctx.createLinearGradient(x,y,x2,y2);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    function glow(x,y,r,c,aspect=1) {
      ctx.save();ctx.translate(x,y);ctx.scale(1,aspect);
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.globalCompositeOperation='lighter';rect(-r,-r,r*2,r*2,g);ctx.restore();
    }
    function text(t,x,y,font,c) {
      ctx.font=font;ctx.fillStyle=c;ctx.fillText(t,x,y);
    }
    function figure(x,y,h,cloak='#050607') {
      ctx.save();ctx.translate(x,y);ctx.scale(h/100,h/100);
      disc(1,10,7,10,'#030405',0.2);
      poly(cloak,-5,16,-13,21,-17,50,-14,72,-11,55,-8,37,-12,82,-7,99,-3,100,0,73,6,101,10,95,9,64,7,32,12,44,15,71,18,67,15,34,12,21,5,16);
      poly('#060607',-6,6,-9,35,-5,26,-2,38,1,14,8,35,8,8);
      ctx.restore();
    }
    function rain(n) {
      for(let i=0;i<n;i++) {
        const x=random()*W,y=random()*H,d=random();
        line(x,y,x-3*d,y+15*d,'rgba(206,222,216,'+(0.03+d*0.14)+')',0.3+d*0.55);
      }
    }
    function tree(x,y,h,w,color) {
      const lean=(random()-.5)*h*.27;
      poly(color,x-w,y,x+w,y,x+lean+w*.28,y-h,x+lean-w*.24,y-h);
      for(let i=0;i<18;i++) {
        const t=0.4+random()*.61, sign=random()<.5?-1:1;
        const bx=x+lean*t,by=y-h*t;
        const ex=bx+sign*h*(.03+.24*random()),ey=by-h*(.03+random()*.18);
        line(bx,by,ex,ey,color,Math.max(.35,w*.29));
        for(let j=0;j<8;j++) {
          const dx=ex+(random()-.5)*h*.16,dy=ey+(random()-.6)*h*.10;
          line(ex,ey,dx,dy,color,.5);
          disc(dx,dy,h*.043*random()+.4,h*.013,color,random()*2);
        }
      }
    }
    function forest() {
      rect(0,0,W,H,gradient(0,0,0,170,'#091117','#52676a','#223230'));
      glow(313,68,116,'#61767b84');
      for(let row=0;row<3;row++) {
        for(let i=0;i<17;i++) tree(random()*W,156+random()*27,87+random()*127,1+row*1.6,['#2c4044','#192b2b','#0d1919'][row]);
        glow(260,123,260,'#657d8028',.24);
      }
    }
    function candle(x,y,h) {
      glow(x,y,90,'#ca49183b',1.4);
      disc(x,y+h,17,4,'#160906');
      rect(x-6,y,12,h,gradient(x-6,y,x+6,y,'#582715','#dda66c','#954723'));
      disc(x,y,6,2,'#ffc178');line(x,y,x-1,y-7,'#160600');
      for (let i=0;i<6;i++) {
        const px=x-5+random()*10;line(px,y,px,y+random()*h*.61,'#ffd19870',1.4);
      }
      glow(x,y-9,31,'#ff7103aa');
      disc(x,y-10,3.1,9,'#ffad26',.17);disc(x,y-9,1.9,5,'#fffbc2');
    }
    function face(kind,x,y,width,pose=0,opacity=1) {
      ctx.save();ctx.globalAlpha=opacity;
      ctx.drawImage(art.bakePortrait(kind,pose,{w:160,h:200,place:id}),x-width/2,y-width*.53,width,width*1.25);
      ctx.restore();
    }
    function corridor(x,y,lit) {
      rect(0,0,W,H,gradient(0,0,0,H,'#05090b',lit,'#040609'));
      for(const sign of [-1,1]) {
        const outer=x+sign*520;
        poly(gradient(x,y,outer,y,lit,'#172124','#030406'),x,y,outer,-161,outer,292);
        for(let i=1;i<9;i++) {
          const d=9*Math.pow(1.69,i);
          const a=x+sign*d,b=x+sign*d*1.4;
          poly('#050808',a,y-d*.38,b,y-d*.54,b,y+d*.44,a,y+d*.31);
          line(a,y-d*.38,a,y+d*.31,'#afb9a566',d*.018);
          line(a,y-d*.38,b,y-d*.54,'#131819',d*.038);
          line(a,y+d*.03,b,y+d*.05,'#5e3129',d*.035);
          if (id===8) line(a,y+d*.12,b,y+d*.164,'#355253',d*.027);
        }
        line(x,y,outer,y+190,'#050809',4);
      }
      for(let i=-6;i<=6;i++)line(x,y,x+i*94,H,'#080a0bb3');
      for(let i=1;i<10;i++)line(0,y+260/i,W,y+260/i,'#0308097a');
      for(let i=0;i<4;i++) {
        let d=15*Math.pow(2.18,i);
        rect(x-d*.27,y-d,d*.54,d*.036,'#c2e0dc');
        glow(x,y-d,d,'#c2eae758',.25);
      }
      glow(x,y,86,lit);
      for(let i=0;i<250;i++)rect(x+(random()-.5)*65,y+random()*105,random()*20,.7,'#d0f7e810');
    }
    function grime() {
      // Broad water stains, fine grain and chemical edge darkening.
      const w=canvas.width,h=canvas.height;
      const pix=ctx.getImageData(0,0,w,h),d=pix.data;
      for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
        const i=(y*w+x)*4, u=x/w, v=y/h;
        const light=(1-.64*Math.pow((u-.5)*2,2)-.37*Math.pow((v-.47)*2,2));
        const mottled=art.vnoise(u*45+id,v*9)*.32+art.vnoise(u*174,v*69)*.25;
        const k=(.91+mottled)*Math.max(.09,light);
        const noise=(random()-.5)*(7+Math.min(d[i+1],85)*.25);
        d[i]=d[i]*k+noise;d[i+1]=d[i+1]*k+noise;d[i+2]=d[i+2]*k+noise;
      }
      ctx.putImageData(pix,0,0);
    }

    rect(0,0,W,H,black);
    if (id===0 || id===14) {
      forest();
      if (id===0) {
        // The upstairs tenancy over an unlit veranda.
        rect(219,65,207,125,'#131b1c');
        poly('#090d0e',198,70,239,30,375,30,443,70);
        for(let i=0;i<68;i++)line(239+i*2,31,201+i*3.57,69,'#4351586e',.79);
        rect(197,67,246,5,black);
        for(let floor=0;floor<2;floor++) {
          const y=76+floor*52;
          for(let i=0;i<6;i++) {
            const x=226+i*34;
            rect(x-2,y-1,24,37,'#21292a');
            rect(x,y,20,36,black);
            if(i===3 && !floor) {
              rect(x,y,20,36,gradient(x,y,x+20,y,'#853a20','#ffe2a1','#bf663b'));
              figure(x+10,y+6,34);glow(x+9,y+15,46,'#ff91414a');
            }
            rect(x+9,y,1,37,'#1f1b17');rect(x,y+9,20,1,'#1b1914');
          }
          rect(210,y+35,223,7,'#070a0b');rect(208,y+21,226,2,'#050807');
          for(let i=0;i<42;i++)rect(212+i*5.33,y+21,.9,15,'#080c0b');
        }
        for(let i=0;i<7;i++)rect(214+i*35.4,70,4,108,black);
        tree(238,206,243,7,'#080b0b');
        tree(431,210,250,13,'#050708');
        for(let i=0;i<5;i++){
          ctx.strokeStyle=black;ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(75,10+i*3);
          ctx.quadraticCurveTo(320,105+i*4,514,15);ctx.stroke();
        }
      } else {
        poly(gradient(0,97,0,210,'#455252','#62605a','#101516'),225,102,252,102,472,210,0,210);
        for(let d=1;d<120;d*=1.85)poly('#e1d6aa',239,104+d,241,104+d,241+d*.038,105+d*1.33,238-d*.038,105+d*1.33);
        glow(221,162,180,'#b4975861',.34);
        figure(278,81,65,'#aab4af');rect(0,177,W,34,'#070808');
        rect(132,0,215,48,'#020405');rect(138,4,203,38,'#15191c');face('kuntilanak',284,24,75,1,.57);
        rect(132,43,215,6,black);
      }
      rain(470);
    } else if(id===16) {
      // A puppet hanging over a television that has lost its signal.
      rect(0,0,W,H,gradient(0,0,W,H,'#142128','#25353f','#09080a'));
      for(let i=0;i<60;i++)rect(random()*W,0,random()*8,random()*H,'#0b060d21');
      rect(57,54,183,126,'#090c0f');rect(64,61,166,110,'#383434');
      rect(72,69,129,92,'#738c9d');
      for(let i=0;i<3300;i++)rect(73+random()*122,70+random()*89,5,1,random()>.5?'#f2ffff88':'#010813a0');
      for(let i=0;i<2;i++)disc(215,85+i*28,9,9,black);
      line(127,54,63,12,black,3);line(129,54,167,7,black,3);
      glow(136,111,160,'#74c9f55c');
      poly('#3b1217',288,116,341,108,397,210,231,210);
      face('boneka',319,90,172,2,.94);
      for(let i=0;i<9;i++)line(171+i*35,0,254+i*16,145+random()*64,'#a34439',.85);
    } else if(id===6) {
      rect(0,0,W,H,gradient(0,0,0,H,'#344652','#090c11'));
      disc(204,137,181,106,'#08090c');
      ctx.save();ctx.translate(211,94);ctx.rotate(Math.PI-.22);face('old_woman',0,0,252,2,.87);ctx.restore();
      for(let y=-60;y<220;y+=31)line(0,y+74,W,y,'#01030599',14);
      rect(289,140,121,51,'#0a0809');text('02:30',300,176,'32px monospace','#fb362e');glow(350,162,90,'#cc0d1246');
    } else if (id===1) {
      rect(0,0,W,H,gradient(75,0,430,0,'#19232a','#725340','#1b1616'));
      for(let x=0;x<W;x+=11) rect(x,0,random()*6,H,'#09050828');
      rect(201,-2,189,222,black);
      face('kuntilanak',308,98,130,0,.72);
      const edge=309;
      rect(204,0,edge-204,H,gradient(204,0,edge,0,'#231710','#574132','#281811'));
      for(let i=0;i<92;i++)rect(205+random()*(edge-206),0,.55,H,'#d2a77925');
      rect(edge-3,0,3,H,'#a7885b');
      rect(355,0,36,H,'#231e19');rect(356,0,2,H,'#795a37');
      if(id===1){
        rect(218,38,67,41,'#170f0c');rect(220,40,63,36,'#806945');
        text('07',233,68,'bold 29px Georgia','#110d0c');glow(247,53,108,'#e7a26050');
        disc(280,146,11,11,gradient(270,138,286,153,'#edd69d','#6e4c20','#100b06'));
      }
    } else if ([2,5,7,8,11].includes(id)) {
      const vx=id===2?155:239;
      if(id===11) {
        rect(0,0,W,H,'#283034');
        for(let i=0;i<3;i++){
          let x=12+i*157;
          rect(x,25,143,142,'#05090c');rect(x+6,31,131,130,gradient(0,31,0,161,'#1b3348','#090e12'));
          for(let j=0;j<6;j++){
            let h=25+random()*79;
            rect(x+7+j*21,161-h,20,h,'#06070a');
            for(let y=166-h;y<154;y+=9)if(random()<.34)rect(x+10+j*21,y,8,3,'#dbad68');
          }
        }
        rect(0,178,W,36,'#121a26');
      } else if(id===5) {
        rect(0,0,W,H,gradient(0,0,0,H,'#131b26','#916139','#101416'));
        for(const side of [-1,1]){
          for(let i=0;i<7;i++){
            let d=17*Math.pow(1.53,i),x=239+side*d;
            rect(x,93-d*.66,side*d*.7,d*1.16,'#332c27');
            rect(x,101-d*.49,side*d*.43,d*.84,'#101215');
            for(let j=0;j<12;j++)line(x,101-d*.49+d*j*.067,x+side*d*.43,101-d*.54+d*j*.067,'#95836966');
            line(x,94-d*.66,x+side*d*.68,90-d,'#07080a',d*.12);
          }
        }
        for(let j=0;j<200;j++)rect(219+random()*43,119+random()*91,random()*13,1,'#ffc17262');
      } else corridor(vx,98,id===7?'#395561':'#52676b');
      if(id===2) {
        rect(290,0,152,H,'#161f1d');rect(299,16,133,157,'#4d5450');rect(308,25,115,137,'#202623');
        rect(320,37,90,31,'#161708');text('0.04',330,60,'bold 24px monospace','#f13517');
        for(let i=0;i<4;i++) {
          rect(321+i*22,90,20,48,'#9b9a86');rect(323+i*22,i===2?114:95,16,20,i===2?'#972f23':'#161714');
        }
        glow(362,50,85,'#db39133a');figure(126,70,69);
      } else if(id===5) {
        ctx.lineWidth=1.15;
        for(let i=0;i<6;i++) {
          ctx.beginPath();ctx.moveTo(-10,random()*59);ctx.quadraticCurveTo(214,92,480,random()*27);ctx.strokeStyle=black;ctx.stroke();
        }
        figure(264,69,61,'#afab93');rain(490);
        rect(110,10,4,190,'#080904');line(110,10,157,22,black,3);glow(157,22,103,'#f4913887');disc(157,24,5,3,'#ffefa9');
      } else if(id===7) {
        rect(0,0,W,H,'#030809dd');
        for(let i=0;i<4100;i++){
          const r=random()*200, ang=random()*Math.PI*2;
          const x=240+r*Math.sin(ang),y=102+r*.47*Math.cos(ang);
          rect(x,y,1,1,'rgba(159,225,232,'+(.15+Math.pow(Math.cos(r/12),10)*.8)+')');
        }
        figure(222,52,99);text('1942',302,126,'bold 26px monospace','#9eb5a967');
      } else if(id===8) {
        figure(249,39,126,'#84928f');face('suster',249,53,37);
        rect(58,18,86,57,'#132624');text('13',76,61,'bold 46px Georgia','#e7ebd9');
        line(0,172,211,143,'#151a18',10);line(0,168,211,139,'#a1a89a',2);
      } else {
        for(const x of [36,107,172,306,371,444]){
          line(x,0,x,53,'#0d1216',6);disc(x,62,13,15,'#899797');disc(x,62,10,12,'#091112');
        }
        for(let i=0;i<5;i++){
          const x=45+i*39;disc(x,103+i*2,18,22,black);disc(x,169,34,56,black);
        }
        face('corpse',369,119,107,1,.54);
        for(let x=295;x<453;x+=27)line(x,5,x-30,197,'#d7f1ff1f');
      }
    } else if (id===3 || id===4) {
      if(id===3){
        face('closeup',288,103,254,0,.56);
        rect(104,0,134,H,'#020404');rect(110,4,122,197,'#102026');
        text('02:07',127,55,'31px Georgia','#e4e6e6');
        for(let j=0;j<3;j++){
          rect(115,70+j*36,112,31,j===2?'#512223':'#223137');
          text(['LARAS','KAMAR 07','PANGGILAN TAK TERJAWAB'][j],120,84+j*36,'bold 7px monospace','#ddd5cd');
          rect(120,91+j*36,random()*47+45,2,'#d2e3ed5c');
        }
        for(let i=0;i<11;i++)line(182,16,random()*170+105,random()*135,'#f6ffff3b',.6);
      } else {
        forest();figure(266,80,90,'#b7c7b2');
        for(let x=0;x<W;x+=23)rect(x,17,6,200,black);
        rect(0,39,W,8,black);rect(0,134,W,9,black);
        rect(0,0,W,H,'#0849164f');text('CAM 04    02:11:08',34,32,'bold 15px monospace','#d3ebcb');
        for(let y=0;y<H;y+=3) rect(0,y,W,1,'#01060286');
      }
    } else if (id===9) {
      for(let j=0;j<2;j++)for(let i=0;i<3;i++){
        const x=i*160+3,y=j*105+2;
        rect(x,y,155,101,gradient(x,y,x+140,y+94,'#131c1f','#76878a','#202e35'));
        rect(x+5,y+5,145,91,'#102027');rect(x+6,y+6,143,89,'#404e50');
        rect(x+14,y+14,39,24,black);text('0'+(i+j*3+1),x+18,y+33,'18px monospace','#c4cac6');
        rect(x+67,y+33,20,38,'#162023');rect(x+71,y+37,12,31,'#99a4a3');
      }
      rect(163,56,155,64,black);face('corpse',245,101,105,0,.74);
      rect(163,109,155,13,'#798489');rect(163,122,155,78,'#263238');
      for(let i=0;i<4;i++)disc(194+i*9,113,4.5,14-random()*5,gradient(191+i*9,110,198+i*9,113,'#343b39','#b1ada0','#5e5d5d'),-.16);
    } else if (id===10 || id===13) {
      rect(0,108,W,130,gradient(0,108,0,210,'#120b07','#543523','#0e0906'));
      if(id===10) {
        face('old_woman',254,69,154,1,.61);rect(0,134,W,100,'#160e0a');
        for(let i=0;i<6;i++){
          const x=133+i*37;rect(x,149,27,53,i===2?'#782619':'#98835e');line(x+13,153,x+13,181,'#36291f',1.3);
        }
        candle(93,64,110);candle(382,85,81);
      } else {
        for(let i=0;i<6;i++) {
          const a=i*1.047;
          figure(240+157*Math.cos(a),13+25*Math.sin(a),115);
          candle(240+145*Math.cos(a),94+43*Math.sin(a),39);
        }
        disc(240,145,43,13,'#160907');
      }
    } else if (id===12 || id===15) {
      forest();rect(0,0,W,H,'#030608ad');rain(390);
      for(const x of [88,310,411])rect(x,0,9,H,black);
      face('kuntilanak',330,88,103,0,.47);rect(0,130,480,80,'#161213');
      if (id===12) {
        rect(114,16,124,41,'#c41911');text('ON AIR',127,45,'bold 25px monospace','#ffe4bb');glow(176,34,90,'#fe1d1238');
        rect(104,123,255,67,'#292725');rect(113,131,236,28,'#060909');
        for(let i=0;i<53;i++)rect(119+i*4.2,132,1,i%4?6:13,'#c49160');
        rect(241,130,2,27,'#fc4831');text('99.6',259,181,'bold 20px monospace','#f39251');
        disc(204,104,21,36,'#0a0c0d');for(let y=82;y<130;y+=5)line(190,y,218,y,'#655b51',2);rect(197,136,13,58,black);
      } else {
        rect(167,0,2,42,black);disc(168,44,9,13,'#ffdc9a');glow(168,48,179,'#ff982189');
        for(let i=0;i<6;i++){
          let x=98+i*43;poly('#90784c',x,167,x+21,124-random()*15,x+46,163);
          line(x+29,139,x+24,170,'#392714',2);
        }
        rect(309,128,51,48,'#746c5c');disc(335,128,25,7,'#170b08');glow(335,98,27,'#eefaff28',1.74);
      }
    }
    grime();
  }
  // Reuse the original plate for the keepsake print. Game pages request
  // this file only after a player chooses to open their card.
  window.NightCovers={paint};
  const scenes=document.querySelectorAll('canvas[data-scene]');
  const drawn=new WeakSet();
  function once(c){
    if(drawn.has(c))return;
    paint(c);drawn.add(c);
  }
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        once(entry.target);
      }
    }, {rootMargin:'320px'});
    scenes.forEach(c=>observer.observe(c));
  } else scenes.forEach(once);

  const $=id=>document.getElementById(id);
  if(!$('play-now'))return;
  const titles=['Kamar 07','Meteran Mati','HP Hilang','CCTV Pos Ronda','Gang Buntu','Ketindihan 02:30',
    'Gema Bunker','Bangsal 13','Shift Kamar Jenazah','Meja Jelangkung','Gerbong 06','Siaran 99.6 FM',
    'Lingkaran Lilin','Alas Roban','Angkringan 02:00','Petak Umpet Boneka'];
  const cards=Array.from(document.querySelectorAll('.grid a.card'));
  const hero=document.querySelector('.panorama canvas'),deck=document.querySelector('.program');
  let saved=0;
  try{saved=Number(localStorage.getItem('ronda.resume'))}catch{}
  let current=cards[saved-1]||cards.find(card=>!card.classList.contains('cleared'))||cards[0];
  const ticks=cards.map(()=>$('pick-meter').appendChild(document.createElement('i')));
  let displayed;
  function pick(dir=0){
    const series=cards.filter(c=>!c.classList.contains('hidden-card'));
    const index=series.indexOf(current);
    current=series[index<0?0:(index+dir+series.length)%series.length];
    if(!current)return;
    const n=cards.indexOf(current);
    const title=titles[n],ref=new URL(current.href).searchParams;
    const mode=[ref.has('plus')?'NG+':'',ref.has('cut')?'CUT':''].filter(Boolean).join(' · ');
    $('pick-back').disabled=$('pick-forward').disabled=series.length<2;
    $('pick-id').textContent='KISAH '+String(n+1).padStart(2,'0')+' / 16'+(mode?' · '+mode:'');
    $('play-now').href=current.href;
    $('play-now').textContent=n+1===saved?'Buka lagi':current.classList.contains('cleared')?'Main lagi':'Mainkan';
    ticks.forEach((tick,i)=>{
      tick.classList.toggle('here',i===n);
      tick.classList.toggle('seen',cards[i].classList.contains('cleared'));
    });
    if(displayed===current)return;
    $('pick-title').textContent=title;
    $('pick-hook').textContent=current.querySelector('p').textContent;
    $('pick-meta').textContent=current.querySelector('.meta-row span').textContent;
    if(!displayed&&n===0)once(hero);
    else {
      const art=current.querySelector('canvas');
      once(art);
      // Reuse the chapter painting at menu resolution. Never repaint it on key repeat.
      const ctx=hero.getContext('2d');ctx.resetTransform();
      ctx.drawImage(art,0,0,hero.width,hero.height);
      drawn.add(hero);
      if(!window.NightOptions?.still&&!window.NightOptions?.gentle&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        hero.animate([{opacity:.5,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:330,easing:'ease-out'});
      }
    }
    displayed=current;
  }
  $('pick-forward').onclick=()=>pick(1);
  $('pick-back').onclick=()=>pick(-1);
  deck.addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pick(e.key==='ArrowLeft'?-1:1)}
  });
  let finger;
  deck.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button,a,select'))return;
    finger=e;
    if(deck.hasPointerCapture?.(e.pointerId)||e.isTrusted)deck.setPointerCapture?.(e.pointerId);
  });
  function release(e){if(e.pointerId===finger?.pointerId)finger=null}
  deck.addEventListener('pointercancel',release);
  deck.addEventListener('lostpointercapture',release);
  deck.addEventListener('pointerup',e=>{
    if(!finger||e.pointerId!==finger.pointerId)return;
    const dx=e.clientX-finger.clientX,dy=e.clientY-finger.clientY;finger=null;
    if(Math.abs(dx)>44&&Math.abs(dx)>1.6*Math.abs(dy))pick(dx<0?1:-1);
  });
  document.querySelector('.filter-bar').addEventListener('click',e=>{if(e.target.closest('.filter-pill'))pick()});
  window.addEventListener('malam:routes',()=>pick());
  pick();
})();
