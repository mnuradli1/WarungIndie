'use strict';
// Seluruh kebijakan digambar dalam satu ruang, dari garis atap sampai air
// selokan. Foto awal dan akhir memakai lensa, titik hilang & waktu yang sama.
const Pelataran=(()=>{
  const {citra,batasi,halus,garis,oval,benda,tinta}=Panggung;
  const barang=['pelataran','kanopi','orkes','sumbat','palang','gerobak','kursi','jalan-oyen','kembang'];
  const tujuan={tenda:[251,259],jalan:[343,337],musik:[441,257],got:[336,411]};
  const pi=Math.PI;
  function topeng(list){
    const p=new Path2D();
    list.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();
    return p;
  }
  const buntut=topeng([[0,0],[130,0],[130,90],[100,116],[65,143],[48,168],[0,181]]);
  const kaki1=topeng([[100,220],[95,245],[50,267],[59,320],[0,320],[0,206]]);
  const kaki2=topeng([[169,221],[161,244],[145,320],[202,320],[187,275],[218,231],[208,220]]);
  const kaki3=topeng([[221,221],[207,241],[259,306],[315,305],[310,216]]);
  const kaki4=topeng([[74,247],[96,229],[115,238],[127,268],[148,275],[144,308],[95,303],[77,281]]);
  const tubuh=topeng([[51,159],[91,121],[146,100],[186,128],[177,19],[320,29],[318,202],[249,218],[224,243],[206,256],[170,238],[154,252],[121,246],[75,257],[42,235],[9,232],[36,203]]);
  function kucing(c,x,y,w,t,balik){
    const i=citra('jalan-oyen');if(!i)return;
    const fase=Math.sin(t*9.9),angkat=Math.sin(t*19.8);
    oval(c,x,y+1,w*.41,w*.057,'#39212875');
    c.save();c.translate(x,y+angkat*w*.012);c.scale((balik?-1:1)*w/320,w/320*296/352);c.translate(-160,-315);
    function bagian(mask,px,py,sudut){
      c.save();c.translate(px,py);c.rotate(sudut);c.translate(-px,-py);
      c.clip(mask);c.drawImage(i,0,0,320,320);c.restore();
    }
    bagian(buntut,54,153,.13*Math.sin(t*3));
    bagian(kaki3,235,229,fase*.26);
    bagian(kaki4,96,242,-fase*.22);
    bagian(tubuh,165,183,.009*angkat);
    bagian(kaki1,79,220,fase*.22);
    bagian(kaki2,190,226,-fase*.25);c.restore();
  }
  function gerobak(c,x,y,w,t,jalan){
    const i=citra('gerobak');if(!i)return;
    oval(c,x,y-3,w*.43,w*.081,'#43263259');
    c.save();c.translate(x-w/2,y-w*370/344+(jalan?Math.sin(t*17):0));
    c.scale(w/320,w/320*370/344);c.drawImage(i,0,0,320,320);
    if(jalan){
      c.save();c.translate(135,254);c.scale(1,1.05);c.rotate(t*1.13);
      c.beginPath();c.arc(0,0,47,0,pi*2);c.clip();c.drawImage(i,-135,-254,320,320);c.restore();
    }
    for(let j=0;j<3;j++){
      const f=(t*.83+j*.33)%1;
      c.globalAlpha=.84*(1-f);c.beginPath();c.moveTo(138+22*j,111-f*69);
      c.bezierCurveTo(103+25*j,94-f*67,184+20*j,85-f*66,141+21*j,56-f*72);
      c.strokeStyle='#fffbe7';c.lineWidth=6+4*f;c.stroke();
    }
    c.restore();
  }
  function nyala(c,x,y,ukuran,warna){
    c.save();c.translate(x,y);c.scale(ukuran,ukuran);c.beginPath();
    c.moveTo(0,-1);c.lineTo(.19,-.21);c.lineTo(.78,0);c.lineTo(.17,.17);
    c.lineTo(0,1);c.lineTo(-.19,.19);c.lineTo(-.78,0);c.lineTo(-.16,-.21);
    c.closePath();c.fillStyle=warna;c.fill();c.restore();
  }
  function hias(c,t,tema,siap,y0){
    const senja=tema==='senja',meriah=tema==='festival';
    const jumlah=senja?10:meriah?17:19;
    const warna=['#dc2829','#fff8da','#1ca691','#ffbd2a'];
    const jatuh=x=>y0+Math.sin(x/657*pi)*(senja?50:41);
    c.beginPath();c.moveTo(0,y0);
    for(let a=1;a<=60;a++)c.lineTo(a*11,jatuh(a*11));
    c.strokeStyle=tinta;c.lineWidth=2;c.stroke();
    for(let j=0;j<jumlah;j++){
      const x=(j+.5)*660/jumlah,y=jatuh(x);
      c.save();c.translate(x,y);c.rotate(.092*Math.sin(t*2.4+j*.93));
      if(senja){
        garis(c,0,0,0,39,tinta,1.6);oval(c,0,17,11,14,'#ed4724',tinta,1.55);
        oval(c,0,18,5.5,11.7,'#ffab23');oval(c,0,19,3.2,7.5,'#ffeb88');
        garis(c,-5,4,5,4,tinta,3);garis(c,-5,31,5,31,tinta,3);
        garis(c,0,33,0,43,'#d4371c',3);
      }else if(meriah){
        c.fillStyle=j%3===2?'#faac1b':'#ea302f';c.fillRect(-14,-2,28,14);
        c.fillStyle='#fffee0';c.fillRect(-14,12,28,13);
        c.strokeStyle=tinta;c.lineWidth=1.5;c.strokeRect(-14,-2,28,27);
        if(j%3===2)nyala(c,0,12,8,tinta);
      }else if(siap){
        c.fillStyle=warna[j%4];c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);
        c.lineTo(2+Math.sin(t*3+j)*4,22);c.closePath();c.fill();c.strokeStyle=tinta;c.lineWidth=1.4;c.stroke();
      }
      c.restore();
    }
  }
  function langit(c,t,tema){
    if(tema==='senja'){
      const g=c.createLinearGradient(0,0,0,490);
      g.addColorStop(0,'#77315297');g.addColorStop(.4,'#ff873460');g.addColorStop(1,'#5c165854');
      c.fillStyle=g;c.fillRect(0,0,660,495);
      oval(c,310,81,31,31,'#ffda6cf0');oval(c,310,81,26,26,'#fff1a6');
    }
    for(let j=0;j<4;j++){
      const x=(185+((t*22+j*23)%335)), y=37+8*Math.sin(t*.77+j*2)+j*8;
      const dy=5+3*Math.sin(t*8.1+j*1.3);
      c.beginPath();c.moveTo(x-9,y-dy);c.quadraticCurveTo(x-3,y-dy,x,y);
      c.quadraticCurveTo(x+2,y-dy-1,x+9,y-dy);c.lineWidth=1.9;c.strokeStyle='#312337';c.stroke();
    }
  }
  function mendung(c,t){
    const g=c.createLinearGradient(0,0,0,470);
    g.addColorStop(0,'#243159bf');g.addColorStop(.45,'#25406978');g.addColorStop(1,'#2364883c');
    c.fillStyle=g;c.fillRect(0,0,660,494);
    c.save();
    c.beginPath();c.moveTo(157,0);c.lineTo(249,95);c.lineTo(379,114);c.lineTo(515,0);c.closePath();c.clip();
    for(let j=0;j<7;j++){
      const x=218+j*35+12*Math.sin(t*.47);
      oval(c,x,22+8*Math.sin(j*9),43,33,'#647589','#34364a',2.5);
      oval(c,x+5,4,42,37,'#96a6ae');
    }
    c.restore();
    for(let j=0;j<13;j++){
      const u=(j*.17+t*.61)%1;
      const x=76+j*44;
      oval(c,x,282+(19*j)%91,13*u,4*u,'','rgba(253,255,253,'+(1-u)*.68+')',1.5);
    }
  }
  function angin(c,t,terbang){
    for(let i=0;i<8;i++){
      const a=(t*(i%2?127:83)+i*107)%760-60,y=94+i*33+14*Math.sin(i+t*3.5);
      c.save();c.translate(a,y);c.rotate(.08*Math.sin(t+i));
      for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(-81-26*j,6*j);c.bezierCurveTo(-22,27,14,-9,3,-14);
        c.strokeStyle='#fffde5ba';c.lineWidth=1.9;c.stroke();
      }
      c.rotate(t*4.2+i*.34);oval(c,0,0,8,3.4,'#9eac21',tinta,1.25);c.restore();
    }
    if(terbang){
      c.save();c.translate(362,451);c.rotate(-.26);
      for(let j=0;j<3;j++)oval(c,0,0,43,10,'#ec305c',tinta,1.9,j*.8-.61);
      oval(c,0,0,10,10,'#ff91ad',tinta,2);c.restore();
    }
  }
  function defile(c,t,pindah){
    for(let j=0;j<3;j++){
      const x=273+j*49,y=196+(j%2)*8;
      garis(c,x,y,x,103,'#62372c',3.4);
      c.save();c.translate(x,102);
      c.rotate(-.05+Math.sin(3*t+j)*.06);
      const v=Math.cos(4*t+j)*4;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(17,13+v,37,6+v);c.lineTo(37,30+v);
      c.quadraticCurveTo(21,37+v,0,24);c.closePath();c.fillStyle=j%2?'#ffc21f':'#dc3627';c.fill();c.lineWidth=1.6;c.strokeStyle=tinta;c.stroke();
      nyala(c,16,16+v*.45,9,'#fff4b4');c.restore();
    }
    if(pindah)garis(c,236,212,267,202,'#ffeb7c',3);
  }
  function selokan(c,t,jernih,basah){
    if(basah){
      c.beginPath();c.moveTo(80,450);c.bezierCurveTo(44,387,182,393,220,383);
      c.bezierCurveTo(245,349,416,370,429,385);c.bezierCurveTo(573,399,614,451,504,466);
      c.closePath();c.fillStyle='#418797ac';c.fill();c.strokeStyle='#2d475c';c.lineWidth=3;c.stroke();
      for(let j=0;j<13;j++){
        const a=(t*.87+j*.142)%1;
        oval(c,142+j*28,401+(j*37)%43,a*23,a*5,'','rgba(237,255,245,'+(1-a)+')',1.8);
      }
    }
    c.fillStyle=jernih?'#21b4c4a1':'#674422b3';c.fillRect(0,464,660,11);
    for(let j=0;j<18;j++){
      const x=(j*59+(jernih?73:5)*t)%674-10;
      garis(c,x,467+j%7,x+6+j%22,467+j%7,jernih?'#d4fff8':'#ad945c',1.7);
    }
    if(!jernih){
      oval(c,320,468,116,11,'#35182765');benda(c,'sumbat',329,478,208,.006*Math.sin(t));
      for(let j=0;j<5;j++){
        const x=272+j*25+6*Math.cos(t*5+j), y=398-j%3*5+5*Math.sin(t*7+j);
        oval(c,x,y,1.9,1.75,'#311c19');oval(c,x+2,y-2,2,.89,'#ffffda');
      }
    }
  }
  function panggung(c,t,kecil,hiasan,geser,akustik){
    const x=geser?486:433+23*akustik,y=geser?330:319-19*akustik,w=geser?185:205-72*akustik;
    const denyut=Math.max(0,Math.sin(t*8.9));
    oval(c,x-7,y+2,w*.51,9,'#40203165');
    benda(c,'orkes',x,y,w*(1+(kecil?.001:.032)*denyut),kecil?0:Math.sin(t*9)*.027);
    if(kecil){
      for(const a of [-1,1])nyala(c,x+a*53,y-27,6+5*denyut,'#fff7ac');
    }else{
      for(let j=0;j<3;j++){
        c.beginPath();c.arc(x-74,y-118,27+j*9+denyut*7,pi*.78,pi*1.26);
        c.strokeStyle=j===1?'#ed3026':'#351829';c.lineWidth=4-j*.55;c.stroke();
      }
    }
    if(hiasan){benda(c,'kembang',x+66,y+11,59);benda(c,'kembang',x-64,y+10,53)}
  }
  function pemandangan(c,s,t,tema,formasi,gerak,alas){
    const i=citra('pelataran'),{f}=s;
    c.fillStyle='#f5c465';c.fillRect(0,0,660,495);if(i)c.drawImage(i,0,0,660,495);
    if(alas){
      // Tepi jalan di depan kamera. Sisakan area terpisah untuk tombol
      // album, supaya aliran air dan kaki Oyen tetap terbaca pada ponsel.
      if(i)c.drawImage(i,0,805,i.naturalWidth,81,0,494,660,alas+2);
      c.fillStyle='#632a2059';c.fillRect(0,494,660,alas+2);
      garis(c,0,495,660,495,'#451d21',2);
    }
    langit(c,t,tema);
    const rapi=f.tenda;
    const jalan=f.jalan;
    const lampau=gerak?.dulu?.f;
    const ubah=halus(((gerak?.t||0)-.13)/.58);
    const bagian=k=>{
      const kini=Number(f[k]);
      return lampau?Number(lampau[k])*(1-ubah)+kini*ubah:kini;
    };
    const ramping=bagian('tenda'),roda=bagian('jalan'),air=bagian('got');
    const xt=262-68*ramping,yt=325-31*ramping,wt=234-81*ramping;
    const basah=!!(s.badai&&s.cuaca===0&&!jalan);
    const dekor=s.hias||{},usai=s.i>=4;
    const lewat=usai&&s.cuaca===1,banter=usai&&s.cuaca===3,hembus=usai&&s.cuaca===2;
    if(basah)mendung(c,t);
    if(lewat)defile(c,t,s.badai&&!f.musik);
    if(jalan){
      c.save();c.strokeStyle='#ffe594';c.lineWidth=3;c.setLineDash([14,10]);
      for(const d of [-1,1])garis(c,330+d*15,233,330+d*96,437,'#fff4bb',3.4);
      c.restore();
    }
    panggung(c,t,f.musik,dekor.nb,lewat&&s.badai&&!f.musik,bagian('musik'));
    oval(c,xt,yt-2,wt*.51,11,'#33162259');
    benda(c,'kanopi',xt,yt,wt,(rapi?0:banter&&s.badai?-.193:-.056)+Math.sin(t*(banter?9:2.5))*(rapi?.004:banter?.031:.015));
    if(ramping>.02)benda(c,'kursi',xt-41,yt+12,57*ramping,.19*(1-ramping));
    if(dekor.ed){benda(c,'kembang',xt-66,yt+24,68);benda(c,'kembang',xt+55,yt+13,60)}
    const xx=402+roda*(-90+Math.sin(t*.64)*47);
    gerobak(c,xx,355+roda*(5+Math.sin(t*.64)*13),109+roda*5,t,roda>.02);
    if(roda<1){
      const tarik=halus(roda*1.34),x=311-456*tarik;
      oval(c,x,391,102,11,'#391d2060');
      benda(c,'palang',x,398-24*Math.sin(tarik*pi),189,Math.sin(t*2.6)*.007-tarik*.28);
    }
    if(tema==='festival'){benda(c,'kembang',95,367,79);benda(c,'kembang',542,343,70)}
    selokan(c,t,f.got,basah);
    if(air>0&&air<1){
      if(f.got)benda(c,'sumbat',329+450*air,478-83*Math.sin(air*pi),208-54*air,.54*air);
      for(let i=0;i<10;i++){
        const h=24+47*(i%3)/3;
        oval(c,254+17*i+air*(i-5)*14,467-Math.sin(air*pi)*h,3,6,'#7de9e5','#175165',1,air-.5);
      }
    }
    if(hembus)angin(c,t,s.badai&&!f.got);
    if(banter&&!f.musik){
      for(let k=0;k<3;k++){
        const z=(t*1.3+k*.333)%1;
        c.beginPath();c.arc(389,218,31+104*z,pi*.75,pi*1.285);
        c.strokeStyle='rgba(255,255,219,'+(1-z)+')';c.lineWidth=5;c.stroke();
      }
    }
    const kt=(t*46+157)%1090,balik=kt>545;
    kucing(c,61+(balik?1090-kt:kt),420+Math.sin(t*.52)*8,71,t,balik);
    if(basah){
      for(let j=0;j<77;j++){
        const x=(j*79+675-(t*27)%675)%675,y=(j*53+(t*340)%532)%532;
        garis(c,x,y,x+4,y-19,'#e5ffffce',1.9);
      }
    }
    if(formasi||tema!=='classic')hias(c,t,tema,true,formasi?48:62);
    if(gerak&&gerak.o&&gerak.t<.82){
      const p=halus(gerak.t/.82);
      const [x,y]=tujuan[gerak.q.k];
      for(let j=0;j<8;j++){
        const a=j*pi/4-.27,u=Math.cos(a),v=Math.sin(a);
        const d=44+p*99,g=33*(1-p);
        garis(c,x+u*d,y+v*d,x+u*(d+g),y+v*(d+g),j%2?'#fffbe0':'#f33223',4*(1-p)+.25);
      }
    }
  }
  function gambar(c,w,h,s,t,opt={}){
    const {dulu,q,o}=opt,tema=Gerbang.look;
    const diam=!!opt.diam, foto=!!opt.foto, fokus=q?.k;
    const gerak=o&&!diam&&!foto?halus(t/.48)*(1-halus((t-.78)/.91)):0;
    const alas=opt.langsung?batasi((fokus==='got'||o?.atur?.got!==undefined?101:67)*Math.min(1,300/h)+8,42,109):0;
    const tinggi=495+alas;
    const skala=Math.max(w/658,h/(tinggi-2))*(1+.24*gerak);
    // Saat layar pendek, buang sedikit langit di atas. Jaga tepi got.
    const xx=batasi(tujuan[fokus]?.[0]||330,w*.5/skala,660-w*.5/skala);
    const yy=tujuan[fokus]?.[1]||247;
    const panX=330+(xx-330)*gerak,panY=batasi(tinggi-h*.5/skala+(yy-(tinggi-h*.5/skala))*gerak,h*.5/skala,tinggi-h*.5/skala);
    c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
    c.translate(w/2,h/2);c.scale(skala,skala);c.rotate(gerak*(fokus==='tenda'?-.047:.033));
    c.translate(-panX,-panY);
    pemandangan(c,o&&dulu&&t<.135&&!diam?dulu:s,diam?0:t+(opt.waktu||0),tema,!!s.hias?.ed||!!s.hias?.nb,diam?null:opt,alas);
    c.restore();
  }
  return {barang,gambar,nyala,hias};
})();
