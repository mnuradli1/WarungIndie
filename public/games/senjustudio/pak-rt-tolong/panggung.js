'use strict';
// Pemain dan properti dipakai bersama oleh adegan langsung dan cetak ulang.
// Posisi anatomi diukur pada lembar kontak persegi 320 unit per figur.
const Panggung=(()=>{
  const arsip=new Map(),lokal=location.protocol==='file:';
  let antri=[],pita=false,siap=()=>{};
  function ambil(id){
    if(!id)return;
    if(arsip.has(id)){
      const i=arsip.get(id);arsip.delete(id);arsip.set(id,i);return;
    }
    if(lokal&&!window.pitaRT){
      if(!antri.includes(id))antri.push(id);
      if(!pita){
        pita=true;
        const el=document.createElement('script');
        el.onload=()=>{const list=antri;antri=[];list.forEach(ambil)};
        el.src='assets/pita.js';document.head.appendChild(el);
      }
      return;
    }
    const src=lokal?window.pitaRT[id]:'assets/'+id+(id==='poster'?'.svg':'.webp');
    if(!src)return;
    const i=new Image();
    arsip.set(id,i);
    // Satu adegan penuh dengan dua pasangan membutuhkan maks 23 entri.
    if(arsip.size>25)arsip.delete(arsip.keys().next().value);
    i.onload=()=>siap();
    i.decoding='async';
    i.src=src;
  }
  function hangat(...list){list.forEach(ambil)}
  function citra(id){
    const i=arsip.get(id);
    return i?.complete&&i.naturalWidth?i:null;
  }
  const tinta='#211522';
  const batasi=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const halus=x=>{x=batasi(x);return x*x*(3-2*x)};
  function garis(c,x0,y0,x,y,warna=tinta,tebal=3){
    c.strokeStyle=warna;c.lineWidth=tebal;
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke();
  }
  function oval(c,x,y,rx,ry,w,tepi='',lebar=1,r=0){
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);
    if(w){c.fillStyle=w;c.fill()}
    if(tepi){c.strokeStyle=tepi;c.lineWidth=lebar;c.stroke()}
  }
  // Gambar berjangkar pada alas di tengah. Skala selalu seragam.
  function benda(c,id,x,y,w,sudut=0,pantul=false){
    const i=citra(id);if(!i)return;
    const h=w*i.naturalHeight/i.naturalWidth;
    c.save();c.translate(x,y);c.rotate(sudut);if(pantul)c.scale(-1,1);
    c.drawImage(i,-w/2,-h,w,h);c.restore();
  }
  function latar(c,id,w,h,poros=.5,atas=.5){
    const i=citra(id);if(!i){c.fillStyle='#e3b666';c.fillRect(0,0,w,h);return}
    const d=Math.max(w/i.naturalWidth,h/i.naturalHeight);
    c.drawImage(i,(w-d*i.naturalWidth)*poros,(h-d*i.naturalHeight)*atas,d*i.naturalWidth,d*i.naturalHeight);
  }
  // Mulut [pusat, setengah sumbu X/Y, sudut], lalu mata kiri dan kanan
  // [pusat putih, jari-jari, letak pupil asli]. Mata tertawa dibiarkan.
  const muka={
    'ask-e':[[206,118,15,27,-.29],[176,71,13,10,185,74],[207,65,7,9,213,68]],
    'ask-d':[[220,119,18,15,-.72],[188,77,10,7,195,75],[217,63,7,8,221,66]],
    'ask-n':[[203,132,12,20,.20],[180,83,13,12,190,86],[213,77,7,11,217,81]],
    'ask-b':[[198,122,21,16,-.19],[174,82,10,10,182,85],[201,73,8,10,204,77]],
    'tagih-e':[[216,129,17,14,-.67],[179,88,12,9,185,86],[209,80,8,9,214,80]],
    'tagih-d':[[199,130,16,13,-.55],[159,97,11,6,167,95],[189,75,8,10,195,78]],
    'tagih-n':[[186,162,10,16,.39],[160,117,13,9,171,114],[197,103,7,11,201,104]],
    'tagih-b':[[187,144,18,19,-.39],[156,97,13,12,166,102],[184,86,8,12,190,91]],
    'ingat-e':[[160,114,14,21,-.36],[157,64,7,9,162,65]],
    'ingat-d':[[177,125,18,12,-.17],[149,79,10,10,157,83],[175,72,7,10,179,75]],
    'ingat-n':[[177,137,14,9,-.22],[152,99,13,9,162,102],[185,90,7,11,190,91]],
    'ingat-b':[[177,151,20,11,-.53],[147,108,12,13,157,112],[175,97,9,11,180,103]],
    'senang-e':[[205,117,17,26,-.42]],
    'senang-d':[[201,119,22,19,-.22]],
    'senang-n':[[205,130,18,24,-.31]],
    'senang-b':[[188,124,20,22,-.36]],
    'kesal-e':[[217,117,17,8,-.44],[177,91,12,6,187,91],[208,84,7,4,212,84]],
    'kesal-d':[[204,141,24,17,-.53]],
    'kesal-n':[[183,143,15,11,-.51]],
    'kesal-b':[[188,137,22,21,-.47],[153,90,13,11,164,90],[181,80,8,9,187,85]]
  };
  const skin={e:'#ffbd83',b:'#f69955',n:'#ffbd85',d:'#f59952'};
  // Jeda sesuai tanda baca. Tiga suku awal bertepatan dengan aksen gumam.
  function fonem(teks){
    let t=.13;
    const seq=[];
    for(const m of teks.toLowerCase().matchAll(/[aiueo]+|[.,?!]/g)){
      if(/[.,?!]/.test(m[0])){if(seq.length>=3)t+=.18;continue}
      const huruf=m[0][0],a='ou'.includes(huruf)?.6:huruf==='a'?1:.36;
      seq.push([t,a,huruf]);
      t=seq.length===1?.315:seq.length===2?.53:t+(.146+(.012*(m.index%4)));
      if(t>3.65)break;
    }
    return seq;
  }
  function bibir(c,jaw,t,seq,kulit,pipi){
    if(!seq||t<.04||t>(seq.at(-1)?.[0]||0)+.2)return;
    const [x,y,rx,ry,rot]=jaw;
    let a=null;
    for(let i=seq.length-1;i>=0;i--)if(seq[i][0]<=t+.06){a=seq[i];break}
    const v=a?Math.max(0,1-Math.abs(t-a[0]-.026)/.093):0;
    let buka=.14+v*(a?a[1]:.2);
    if(pipi)buka=.1+.65*buka;
    // Rahang menutup dari bawah, gigi atas tetap dekat bibir.
    c.save();c.translate(x,y);c.rotate(rot);
    const w=rx*(a&&'ou'.includes(a[2])?.82:1),h=ry*buka,y0=-.37*ry+.39*h;
    oval(c,0,0,rx*1.16,ry*1.17,kulit);
    c.translate(0,y0);
    c.beginPath();c.moveTo(-w,-h*.75);
    c.quadraticCurveTo(0,-h*(pipi?1.72:.56),w,-h*.77);
    c.bezierCurveTo(w*.9,h*.93,w*.51,h*1.12,0,h);
    c.bezierCurveTo(-w*.64,h,-w*.94,h*.2,-w,-h*.75);
    c.closePath();c.fillStyle='#47121b';c.fill();
    c.strokeStyle='#241320';c.lineWidth=2.5;c.stroke();c.clip();
    if(buka>.27){
      oval(c,-w*.13,h*.91,w*.9,h*.47,'#e94b55');
      oval(c,.3,-h*.94,w,h*.59,'#fffbee');
    }
    c.restore();
  }
  function ekspresi(c,id,t,ucap,seq,baik){
    const data=muka[id];if(!data)return;
    const warga=id.at(-1), kulit=skin[warga];
    const ketuk=(t+(ucap?0:1.12)+warga.charCodeAt(0)*.073+13)%3.71;
    const kelip=ketuk<.111||(id.startsWith('tagih')&&ketuk>.185&&ketuk<.25);
    const lirik=baik?Math.sin(t*4.6)*.45-.58:ketuk>1.3&&ketuk<2.36?-1:-.19;
    c.save();c.scale(1/320,1/320);c.lineCap='round';
    for(let j=1;j<data.length;j++){
      const [x,y,rx,ry,px,py]=data[j];
      if(kelip){
        oval(c,x,y,rx+1.5,ry+1.8,kulit);
        c.beginPath();c.moveTo(x-rx,y);c.quadraticCurveTo(x,y+ry*.65,x+rx,y-2);
        c.strokeStyle=tinta;c.lineWidth=2.2;c.stroke();
      }else{
        c.save();oval(c,x,y,rx-.15,ry-.22,'#fffaf0');c.clip();
        const dx=lirik*(baik?1:rx*.66),dy=Math.sin(t*2.7+j*.02)*.6;
        const r=batasi(ry*.39,2.35,4.25);
        oval(c,px+dx,py+dy,r*.78,r*1.13,tinta);
        oval(c,px+dx+.6,py+dy-1.65,1,1.1,'#fff');c.restore();
      }
    }
    if(ucap)bibir(c,data[0],t,seq,kulit,/kesal|tagih/.test(id));
    c.restore();
  }
  // Roset lomba merah putih atau peniti matahari terbenam, disematkan
  // pada bahu masing-masing di dalam sistem koordinat figur.
  function tanda(c,id,t,tema){
    if(tema==='classic')return;
    const w=id.at(-1),[x,y]=({e:[75,199],b:[86,191],d:[95,176],n:[73,197]})[w];
    const f=tema==='festival';
    c.save();c.scale(1/320,1/320);c.translate(x,y);
    c.rotate(-.2);
    c.save();c.rotate(.11*Math.sin(t*4.2));
    for(const a of [-1,1]){
      c.beginPath();c.moveTo(a*10,5);c.lineTo(a*14,26);c.lineTo(a*7,23);c.lineTo(a*3,29);c.lineTo(0,5);
      c.fillStyle=f?(a>0?'#e6281c':'#fff8e1'):'#ffd325';c.fill();
      c.strokeStyle=tinta;c.lineWidth=1.7;c.stroke();
    }
    c.restore();
    oval(c,0,0,16.4,16.4,f?'#f2b623':'#ffcb40',tinta,2.1);
    if(f){
      oval(c,0,0,13.1,13.1,'#fff9df',tinta,1.5);
      c.fillStyle='#e62422';c.beginPath();c.arc(0,0,12.3,Math.PI,Math.PI*2);c.fill();
    }else{
      oval(c,0,0,13.5,13.5,'#702953',tinta,1.4);
      oval(c,1,1,7.5,7.5,'#ff872d');
      for(const j of [4,8])garis(c,j===4?-10:-7,j,j===4?10:7,j,'#ffeb95',1.75);
      oval(c,-5,-8,1.6,1.6,'#fffbde');
    }
    oval(c,6,-6,2.15,2.15,'#ffffffbf');c.restore();
  }
  const sendi=new Map();
  function potongan(id){
    if(sendi.has(id))return sendi.get(id);
    const r=Panel.ruas[id];if(!r)return null;
    const [w,h]=Panel.sizes[id]||[620,610],[x,y,deg,points]=r;
    const tubuh=new Path2D(),tangan=new Path2D();
    tubuh.moveTo(0,0);tubuh.lineTo(1,0);tubuh.lineTo(1,points[0][1]/h);
    tangan.moveTo(1,0);
    for(const [a,b] of points){
      tangan.lineTo(a/w,b/h);
      tubuh.lineTo((a+(b>y-16?10:0))/w,(b-(b>y?14:0))/h);
    }
    tangan.lineTo(1,1);tangan.closePath();tubuh.lineTo(1,1);tubuh.lineTo(0,1);tubuh.closePath();
    const hit={tubuh,tangan,x:x/w,y:y/h,rot:deg*Math.PI/180};
    sendi.set(id,hit);return hit;
  }
  function aktor(c,id,x,y,w,balik,t,aktif,seq,baik,diam=false){
    const i=citra(id);
    if(!i)return;
    const tinggi=w*i.naturalHeight/i.naturalWidth;
    const u=diam?4:t;
    const masuk=1-halus(u/.34), tekuk=Math.sin(batasi(u/.52)*Math.PI*2)*.041;
    const omong=aktif&&seq&&u<(seq.at(-1)?.[0]||0)+.25;
    const mantul=diam?0:Math.sin(u*(omong?13:2.72)+(aktif?.3:1.42));
    const seru=id.startsWith('senang')?-1:1;
    const gegas=diam?0:Math.sin(batasi((u-.18)/.39)*Math.PI)*.09;
    const ayun=diam?0:(omong?.012:.005)*mantul+tekuk*seru;
    c.save();c.translate(x+(balik?1:-1)*masuk*w*.21,y+w*(masuk*.16+mantul*.013-gegas*.6));
    if(balik)c.scale(-1,1);
    c.rotate(ayun);
    c.translate(-w/2,-tinggi);c.scale(w,tinggi);
    const r=diam?null:potongan(id);
    if(r){
      c.save();c.clip(r.tubuh);c.drawImage(i,0,0,1,1);c.restore();
      c.save();c.translate(r.x,r.y);
      c.rotate(r.rot*(Math.sin(u*5.4)*.25+tekuk*11+gegas*6+mantul*.12));
      c.translate(-r.x,-r.y);c.clip(r.tangan);c.drawImage(i,0,0,1,1);c.restore();
    }else c.drawImage(i,0,0,1,1);
    tanda(c,id,diam?0:u,Gerbang.look);
    if(!diam)ekspresi(c,id,u,aktif,seq,baik);
    c.restore();
  }
  return {hangat,citra,ketika:f=>siap=f,batasi,halus,garis,oval,benda,latar,fonem,aktor,muka,tinta,ekspresi,tanda};
})();
