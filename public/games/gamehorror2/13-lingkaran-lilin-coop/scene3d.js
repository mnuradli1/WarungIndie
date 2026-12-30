/* Lingkaran Lilin. The room knows only the public ritual: flame positions,
 * the current draft, and the visible apparition. Player cards never enter
 * this module or its textures. The public marks stay on the input plane. */
(function(global){
'use strict';
const kit=global.RitualWorks;
if(!kit||!global.NightStage)return;
const {random,clamp,votive}=kit,pi=Math.PI,tau=2*pi;

function pendapa(k,mat){
  const {T,group,box,plane,ball,rod,hoop,cord,braid,print,lit,coat,batch}=k;
  const solid=group(),wood=coat(0x683918,'teak'),wenge=coat(0x3b251e,'teak'),dust=coat(0x866947,'cloth');
  const bamboo=coat(0x735333,'teak'),tar=coat(0x211717,'leather'),bronze=coat(0xc48636,'steel');
  const rand=random(24513);
  // A cold hillside visible through the gaps in split bamboo.
  const moon=print(800,241,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#0b1623');sky.addColorStop(.6,'#516975');sky.addColorStop(1,'#0e1419');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle=kit.gradient(g,467,112,116,'#e9e5ce','#bfd4d5aa','#7298a134','#0c142000');
    g.fillRect(350,0,238,233);
    g.fillStyle='#e7eadf';g.beginPath();g.arc(467,112,18,0,tau);g.fill();
    for(let i=0;i<125;i++){
      const x=rand()*w,y=rand()*h;
      g.fillStyle=i%2?'#50657034':'#09101239';
      g.beginPath();g.ellipse(x,y,26+rand()*156,.3+rand()*2,-.11,0,tau);g.fill();
    }
    for(let i=0;i<3;i++){
      g.fillStyle=['#253642','#112630','#08171c'][i];g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=8)g.lineTo(x,144+24*i+Math.sin(x*.02-2*i)*22+rand()*13);
      g.lineTo(w,h);g.fill();
    }
    for(let i=0;i<46;i++){
      const x=rand()*w,y=126+rand()*72;
      g.strokeStyle='#051014';g.lineWidth=1.6;
      g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x-8,y+50,x,y);g.stroke();
      for(let j=-3;j<=3;j++){
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+j*6,y-14+Math.abs(j)*3,x+j*8,y-7+Math.abs(j)*6);g.stroke();
      }
    }
  });
  plane(solid,0,242,-323,1270,390,moon);
  box(solid,0,29,-183,1132,217,27,wenge);
  box(solid,0,119,-158,1110,53,34,wood);
  box(solid,0,138,-137,1110,8,19,bamboo);
  for(let i=-26;i<=26;i++){
    const x=i*18.6;
    box(solid,x,201,-160,15,131,13,wenge);
    box(solid,x+6,201,-153,2,131,5,bamboo);
    for(let y of [152,245])ball(solid,x+2,y,-151,1.64,1.64,.76,bronze,6);
  }
  for(let y of [161,234,257])box(solid,0,y,-144,1151,7,11,bamboo);
  const lattice=[];
  for(let i=-17;i<18;i++){
    const x=i*27;
    lattice.push([1.45,[x-13,228,-141],[x,258,-139],[x+13,228,-141]]);
  }
  braid(solid,lattice,bronze,3);
  for(let i=-3;i<=3;i++){
    const x=162*i;
    if(i!==0){
      box(solid,x,150,-128,23,326,34,wenge);
      for(let y of [93,105,220,227])box(solid,x,y,-129,28,5,40,bamboo);
      for(let side of [-1,1])rod(solid,[x,138,-114],[x+side*58,232,-138],5.3,wood);
    }
  }
  // A woven wall hanging with a different stitch on both faces of the room.
  const batik=print(89,208,(g,w,h)=>{
    g.fillStyle='#5c2118';g.fillRect(0,0,w,h);
    for(let j=0;j<17;j++)for(let i=0;i<7;i++){
      g.save();g.translate(6+i*13+(j%2)*6,8+j*12);g.rotate(pi*.25);
      g.fillStyle=j%2?'#311218':'#381c18';g.fillRect(-5,-5,10,10);
      g.strokeStyle=j%4?'#c4844b':'#ddaf70';g.lineWidth=.68;g.strokeRect(-4,-4,8,8);
      g.fillStyle='#d5ac69';g.fillRect(-1,-1,2,2);g.restore();
    }
    for(let y of [2,9,196,203]){
      g.fillStyle='#22100e';g.fillRect(0,y,w,4);g.fillStyle='#b68c63';g.fillRect(0,y,w,1);
    }
  },false);
  for(const side of [-1,1]){
    const x=side*265;
    rod(solid,[x-67,238,-110],[x+67,238,-110],3.8,bamboo);
    for(let i=-5;i<=5;i++){
      const strip=plane(solid,x+i*10.12,156,-104+Math.sin(i*1.7)*4,12,163,batik);
      strip.rotation.y=Math.cos(i*1.72)*.51;
      for(let j=-1;j<=1;j++){
        rod(solid,[x+i*10+j*3,74,-103],[x+i*10+j*3+rand()*4,65-rand()*10,-101],.91,dust);
      }
    }
  }
  batch(solid);
  const floor=group(mat.root);
  for(let j=-19;j<=19;j++){
    const x=j*30;
    box(floor,x,0,-6,29.5,671,9,j%3===0?wenge:wood);
    for(let end of [-1,1]){
      for(let side of [-1,1])ball(floor,x+side*9,179*end,-1.41,1.61,1.61,.9,tar,6);
      box(floor,x,(j%3)*58+187*end,-1.8,29,1.6,1,tar);
    }
  }
  // Woven palm mat. A broken outer stripe, braided cord and linen selvedge
  // frame the seats; their original public numbers stay perfectly legible.
  const matSurface=print(262,262,(g,w,h)=>{
    const fib=random(1729);
    g.fillStyle='#a56e3b';g.fillRect(0,0,w,h);
    for(let i=0;i<132;i++)for(let j=0;j<132;j++){
      const along=(i+j)%2;
      g.fillStyle=along?'#704821':'#d4a86c';
      g.globalAlpha=.24+.37*fib();
      g.fillRect(i*2,j*2,along?1.43:2.5,along?2.5:1.35);
    }
    g.globalAlpha=1;g.translate(131,131);
    for(let i=0;i<20;i++){
      const r=129-i*1.5;
      g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=i%2===0?1.21:1.5;
      g.strokeStyle=['#3b2115','#e6b975','#633121','#4a1e17','#3d2116'][i%5];g.stroke();
    }
    for(let i=0;i<90;i++){
      g.rotate(tau/90);g.fillStyle='#411c17';g.fillRect(108,-3,9,6);
      g.fillStyle='#d8ac61';g.fillRect(110,-1,4,2);
    }
    g.beginPath();g.arc(0,0,63,0,tau);
    g.strokeStyle='#682614';g.lineWidth=2.4;g.stroke();
    for(let i=0;i<90;i++){
      g.rotate(tau/90);g.fillStyle=i%2?'#8c2e11':'#e5b966';
      g.fillRect(64,0,4+Math.sin(i*17)*2,1.64);
    }
  },false,2);
  k.mesh(floor,new T.CircleGeometry(111,96),matSurface,0,0,.27);
  for(let radius of [111,113,114.8])hoop(floor,0,0,.1,radius,1.15,radius===113?dust:wenge,72);
  const fray=[];
  for(let j=0;j<122;j++){
    const a=j*tau/122,x=Math.cos(a),y=Math.sin(a);
    fray.push([.73,[x*114,y*114,.1],[x*117-y*3,y*117+x*3,-1],[x*(118+rand()*6),y*(118+rand()*6),-.86]]);
  }
  braid(floor,fray,dust,3);
  batch(floor);
}

function guardians(k){
  const {group,box,ball,rod,cord,hoop,coat,lit,braid,batch}=k;
  const bark=coat(0x582816,'teak'),gilt=coat(0xb8752f,'steel'),eye=lit(0xf2cf95);
  const strings=group(),masks=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*68,y=i===1?151:135;
    const pivot=group(null,x,y+28,-98);
    rod(strings,[x,231,-138],[x,y+28,-98],1.3,bark);
    const sculpture=group(pivot,0,-28,0),frame=group(sculpture);
    const timber=coat([0xac6c2f,0x863926,0xbc8c58][i],'teak').clone();
    ball(frame,0,-4,-3,16,24,6,bark,14);
    ball(frame,0,3,0,18,19,9,timber,15);
    ball(frame,0,-7,1,13,16,7,timber,15);
    ball(frame,0,-2,10,3.59,8,5,timber);
    ball(frame,0,-12,7.6,6,3.8,1.7,0x290e0c);
    const slit=group(sculpture,0,-1,0),filigree=[];
    for(let side of [-1,1]){
      const pupil=ball(slit,side*7.4,1,8.43,2.1,3.37,2.22,eye);
      ball(frame,7.54*side,1,8.1,5.8,4.85,1.72,0x0c0907);
      ball(frame,8*side,5.9,8,8,1.34,.9,bark).rotation.z=.32*side;
      ball(frame,7*side,-6,8.1,4.9,2.15,1.49,bark).rotation.z=.26*side;
      for(let tooth=0;tooth<3;tooth++)box(frame,(tooth+.58)*side*1.4,-10.7,9.6,1.31,2.6+(tooth===2?2:0),1,0xbb9660);
      hoop(frame,side*16,-9,2,4.1,.9,gilt,12);
      filigree.push([1.06,[side*2,6,10],[side*8,13,8],[side*17,13,4],[side*21,21,1],[side*24,19,1]]);
      filigree.push([1.37,[side*9,-13,8],[side*17,-3,3],[side*22,6,0],[side*20,14,0]]);
    }
    braid(frame,filigree,gilt,7);
    for(let tine=-2;tine<=2;tine++){
      const crown=ball(frame,tine*5,19-Math.abs(tine)*2.4,4,3.4,10,2.7,timber);
      crown.rotation.z=-tine*.32;
      ball(frame,tine*5,22-Math.abs(tine)*2.5,7,1.4,2.5,1.5,gilt);
    }
    batch(frame);batch(slit);
    masks.push({pivot,sculpture,slit,timber});
  }
  batch(strings);
  return (d,f)=>masks.forEach(({pivot,sculpture,slit,timber},i)=>{
    const lit=d.wicks[i].burning;
    slit.visible=!lit;
    timber.color.set(lit?[0xac6c2f,0x863926,0xbc8c58][i]:0x766f61);
    pivot.rotation.z=f.reducedMotion?0:Math.sin(d.t*2+i)*(.014+d.draft*.19);
    sculpture.rotation.x=lit?.14:-.084;
    sculpture.rotation.y=(1-i)*.21+(f.reducedMotion||lit?0:Math.sin(d.t*1.28+i)*.12);
  });
}

function offerings(k,mat,points){
  const {group,ball,rod,hoop,cord,turned,coat,shade,glow,lit,braid,batch}=k;
  const fixed=group(mat.root);
  const bronze=coat(0xb6883f,'steel'),clay=coat(0x81391e,'teak'),peat=coat(0x140d0d,'cloth');
  const petal=coat(0xf7dfab,'cloth'),seed=coat(0xc59633),tea=coat(0x475538,'cloth');
  const rand=random(1733);
  const arc=[];
  for(let i=0;i<3;i++){
    const a=points[i],b=points[(i+1)%3];
    const [ax,ay]=mat.uv(a.x,a.y+6),[bx,by]=mat.uv(b.x,b.y+6);
    arc.push([.87,[ax,ay,.89],[(ax+bx)*.58,(ay+by)*.58,1],[bx,by,.83]]);
    shade(fixed,ax+3,ay+1,1,48,31,.87);
  }
  braid(fixed,arc,0x8e1d14);
  for(let i=0;i<28;i++){
    const a=rand()*tau,r=32+rand()*68;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(Math.abs(x)<44&&Math.abs(y)<33)continue;
    const blossom=group(fixed,x,y,1.2);
    for(let j=0;j<5;j++){
      const b=j*tau/5;
      const dot=ball(blossom,Math.sin(b)*1.56,Math.cos(b)*1.56,0,1.17,1.84,.61,petal,6);
      dot.rotation.z=-b;
    }
    ball(blossom,0,0,.51,1.19,1.19,.67,seed,6);
    ball(blossom,-4.3,0,0,3.7,1.3,.61,tea,6).rotation.z=a;
  }
  // Hand-turned offerings, rice, tied turmeric and banana leaves.
  for(let side of [-1,1]){
    const jars=mat.place(120+side*172,192,.65);
    for(let j=0;j<5;j++){
      const jar=group(jars,side*(j%3)*36,0,-Math.floor(j/3)*42);
      jar.scale.setScalar(.78+rand()*.53);
      turned(jar,[[0,0],[10,0],[16,6],[17,14],[14,21],[8,25],[7,29],[8,31],[6,31],[5,25],[0,21]],j===2?bronze:clay);
      hoop(jar,0,27,0,8.27,1.28,peat).rotation.x=pi/2;
      hoop(jar,0,14,0,17.09,.84,bronze).rotation.x=pi/2;
      if(j===1||j>2){
        for(let leaf=-2;leaf<=2;leaf++){
          const blade=ball(jar,leaf*4,41,rand()*7,3.71,20+rand()*9,1.68,tea);
          blade.rotation.z=-leaf*.33;
          blade.rotation.y=rand()*pi;
        }
      }else{
        ball(jar,0,30,0,6,6,6,petal);
        ball(jar,0,36,0,4,2,3,seed);
      }
    }
    shade(jars,side*30,.13,0,160,91,.87).rotation.x=-pi*.5;
    batch(jars);
  }
  batch(fixed);
  const pan=mat.place(120,201,1),bowl=group(pan);
  turned(bowl,[[0,0],[7,0],[7.5,1.5],[5.5,2.1],[5.5,4],[11,5.6],[12.7,10],[11,11],[9,9],[0,6]],bronze);
  ball(bowl,0,9,0,9.91,2.66,10,peat);
  for(let j=0;j<12;j++)ball(bowl,rand()*14-7,10+rand()*1.2,rand()*12-6,1.5,.7,1.74,j%3?lit(0xa53d16):lit(0xff9a2c),7);
  const hairs=[];
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    const x=Math.cos(a),z=Math.sin(a);
    hairs.push([.38,[x*8,4,z*8],[x*11,3,z*11],[x*14-z*4,0,z*14+x*4],[x*22-z*3,-.1,z*20+x*3]]);
  }
  braid(bowl,hairs,peat,7);batch(bowl);
  const coals=glow(pan,0,11,0,32,32,0xfe5725,.42);
  const sticks=[];
  for(const side of [-1,1]){
    const incense=group(pan,side*3,10,1);
    rod(incense,[0,0,0],[0,23,0],.67,0x50231a);
    ball(incense,0,23,0,.91,1.5,.92,lit(0xff5424));
    sticks.push({incense,side});
  }
  return (d,f)=>{
    coals.material.opacity=f.lowFlash?.33:.38+.07*Math.sin(d.t*6);
    for(const {incense,side} of sticks)incense.rotation.z=side*.39-d.wind*.02;
  };
}

function shrine(k,mat,points){
  const {group,ball,hoop,rod,cord,coat,batch}=k;
  const soot=coat(0x160e11,'leather'),twine=coat(0xc83720,'cloth');
  const candles=points.map((p,i)=>{
    const anchor=mat.place(p.x,p.y+6,1.3);
    const candle=votive(k,anchor,false);
    const light=k.bulb(anchor,0,31,1,0xffab58,1000,182);
    const tar=group(candle.top),ribbon=group(anchor),tails=group(ribbon);
    const oil=[];
    ball(tar,0,.6,0,4.6,.89,4.4,soot);
    for(let j=0;j<3;j++){
      const drop=group(tar,(j-1)*3,0,j===1?4.68:3.54);
      const spill=rod(drop,[0,0,0],[0,-1,0],1.16,soot);
      const bead=ball(drop,0,0,.1,1.31,2.04,1.21,soot);
      oil.push({spill,bead});
    }
    for(const side of [-1,1]){
      const knot=hoop(ribbon,side*3,0,5,3.1,.73,k.lit(0xf2542f),12);
      knot.scale.y=1.76;knot.rotation.z=side*.51;
      hoop(ribbon,0,0,0,5.01,.88,twine,18).rotation.x=pi*.5+side*.31;
      cord(tails,[[side,0,5],[side*10,-3,5],[side*13,-10,7],[side*18,-9,8]],.85,twine);
    }
    batch(tails);
    const shadow=k.shade(mat.root,...mat.uv(p.x,p.y+6).slice(0,2),1.05,40,34,.64);
    return {anchor,candle,light,tar,ribbon,tails,oil,shadow};
  });
  return (d,f)=>{
    candles.forEach(({anchor,candle,light,tar,ribbon,tails,oil,shadow},i)=>{
      const wick=d.wicks[i],lit=wick.burning;
      // Body height is measured along the normal of the inclined prayer mat.
      const h=wick.height*1.4-2.1;
      const sway=wick.pull+d.wind*(wick.pull?.18:1);
      const power=d.power;
      const t=f.reducedMotion||f.lowFlash?i*3:d.t+i*3;
      candle.burn(t,lit,h,sway,power,d.draft>.35);
      light.position.set(sway,h+10,3);
      light.color.set(d.draft>.35?0x7da8e8:0xffaa57);
      light.intensity=lit?(3300+Math.sin(t*17.8)*114)*power:0;
      tar.visible=lit&&wick.oily;ribbon.visible=wick.tied;
      shadow.rotation.z=sway*.14;
      if(tar.visible)oil.forEach(({spill,bead},j)=>{
        const length=3+((t*4+j*5)%(h-2));
        spill.scale.y=length;spill.position.y=-length*.5;
        bead.position.y=-length;
      });
      if(ribbon.visible){
        ribbon.position.y=h*.55+2;
        tails.scale.set(1+wick.tug*.56,1-.69*wick.tug,1);
      }
    });
  };
}

function crawler(k,mat){
  const {T,group,ball,rod,link,coat,braid,weld}=k;
  const dark=coat(0x19171a,'cloth'),rag=coat(0x544e48,'cloth');
  const hulk=group(),torso=group(hulk),skull=group(torso);
  // The authored two-frame portrait is wrapped over a bowed shell. A brow,
  // sockets, cheeks and chin catch the moving key light of the three wicks.
  const geometry=new T.PlaneGeometry(88,114,40,52);
  const coord=geometry.attributes.position;
  for(let i=0;i<coord.count;i++){
    const x=coord.getX(i),y=coord.getY(i)+4;
    const contour=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
    const face=30*Math.sqrt(Math.max(0,1-(x/42)**2-(y/60)**2));
    const eyes=contour(11,7,7,6)+contour(-11,7,7,6);
    coord.setZ(i,face+7*contour(0,0,5,14)-4*eyes+3*contour(0,-19,13,4));
  }
  geometry.computeVertexNormals();
  const film=k.texture(null,true);
  const lacquer=new T.MeshPhongMaterial({map:film,emissiveMap:film,emissive:0x999999,
    specular:0x403933,shininess:23,transparent:true,alphaTest:.06,depthWrite:false});
  const face=k.mesh(skull,geometry,lacquer);
  face.renderOrder=5;
  const mantle=group(torso);
  // Block the masks behind the transparent fringe of the moving portrait.
  ball(skull,0,2,-7,24.7,33,13.2,coat(0x0d090b,'cloth'),16);
  const pool=k.shade(mat.root,0,0,1.61,1,1,.97);
  const contact=k.shade(mat.root,0,0,1.65,1,1,.93);
  // Shape the torn cloth on rings, with a bias seam cut down the front.
  // The same fabric travels down the arms, along link()'s local Y axis.
  const cloth=rag.clone();
  cloth.vertexColors=true;
  cloth.side=T.DoubleSide;
  const tunic=[
    [-18,8,9,-10],[-28,11,11,-11],[-32,20,13,-12],[-36,32,15,-14],
    [-41,37,17,-14],[-47,35,18,-14],[-51,31,19,-15],[-56,28,17,-17],
    [-64,25,17,-19],[-71,24,17,-24],[-75,26,20,-30],[-83,33,23,-41],[-91,39,28,-57]
  ];
  function drape(parent,sleeve){
    const len=sleeve?9:tunic.length-1,n=sleeve?20:48;
    const g=new T.PlaneGeometry(1,1,n,len),pos=g.attributes.position;
    const colors=new Float32Array(pos.count*3);
    const widths=[6,9,11,10.2,9,10,8.3,8.8,9.3,8];
    for(let i=0;i<=len;i++)for(let j=0;j<=n;j++){
      const a=j*tau/n,t=i/len,v=i*(n+1)+j;
      const pleat=Math.cos((sleeve?6:13)*a+t*2)+.6*Math.cos((sleeve?8:18)*a-3*t);
      const thread=.5+.5*Math.sin(a*(sleeve?7:19)+.33);
      const hem=i===len?thread*thread:0;
      let value;
      if(sleeve){
        const r=widths[i]+pleat*(.52+.41*t);
        pos.setXYZ(v,r*Math.sin(a),t*1.04-.6+.12*hem+.014*pleat,r*Math.cos(a));
        value=(i===len-1?.22:i===len?.64:1)*(.68+.16*pleat);
      }else{
        const [y,w,r,z]=tunic[i];
        const neck=Math.pow(Math.max(0,Math.cos(a)),6)*Math.sin(t*pi);
        const fold=pleat*(.54+1.2*t)+neck*Math.sin(25*t)*.96;
        pos.setXYZ(v,(w+fold)*Math.sin(a),y-9*hem-2.7*neck+.36*pleat,z+(r+fold)*Math.cos(a));
        value=Math.max(.06,1-.9*t*t)*(.71+.18*pleat)-.04*hem;
      }
      colors.set([value,value*.94,value*.85],v*3);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
    return k.mesh(parent,g,cloth);
  }
  drape(mantle,false);
  const thread=coat(0x94754c),bead=coat(0xb89158,'steel');
  for(let side of [-1,1]){
    const edge=[[side*12,-30,0],[side*8,-37,4],[side*4,-44,5.8],[-side*3,-52,5]];
    k.cord(mantle,edge,1.1,dark,10);
    k.cord(mantle,edge.map(([x,y,z])=>[x+side*.8,y,z+1]),.33,thread,10);
    for(let j=0;j<7;j++){
      const x=side*(3.1+j*1.7),y=-53+j*1.77;
      ball(mantle,x,y,6-j*.39,.84,1.04,.84,j%2?bead:thread,6);
    }
  }
  for(let i=0;i<3;i++){
    const knot=group(mantle,1-i,-52-i*6.4,6-i*2);
    rod(knot,[-3,0,0],[2,.6,0],.54,thread);
    ball(knot,2,.6,0,1.3,.89,1,bead,7);
    weld(knot);
  }
  const hair=[],rand=random(3103);
  for(let side of [-1,1]){
    for(let strand=0;strand<22;strand++){
      const shift=rand()*9;
      const x=side*(23+shift*1.54);
      hair.push([.47+rand()*1.12,[side*5,36,-3],[x*.85,22,4],[x,-8,5+shift],[x*1.13,-32,8],[x*1.31,-49,21],[x+side*5,-54-rand()*30,17+rand()*8]]);
    }
  }
  // At the knot the top of the hair stays fixed but the long ends drag
  // across the sleeve and recoil independently of the face.
  const tresses=group(torso,0,29,0);
  for(const line of hair)for(let i=1;i<line.length;i++)line[i][1]-=29;
  braid(tresses,hair,dark,11);
  weld(mantle);
  // Keep the light count stable. Hiding a light with the visitor would
  // relink every lit shader on the first glimpse of the figure.
  const chestLight=k.bulb(null,0,0,0,0xff8d4d,0,162);
  const hands=[];
  const knuckle=coat(0x806453,'leather'),claw=coat(0x291918);
  for(const side of [-1,1]){
    const upper=drape(hulk,true);
    const lower=rod(hulk,[0,0,0],[0,1,0],5.64,knuckle,3.99);
    const elbow=ball(hulk,0,0,0,5.51,6.11,6.29,knuckle);
    const wrist=group(hulk),palm=group(wrist);
    ball(palm,0,-4,1,7.36,8.13,3.15,knuckle);
    ball(palm,-side*4,-3,2,3.2,5.7,2.6,knuckle);
    const fingers=group(wrist,0,-17,4),thumb=group(wrist,-side*5,-2,2);
    rod(thumb,[0,0,0],[-side*5,-5,3],2.24,knuckle,1.61);
    rod(thumb,[-side*5,-5,3],[-side*5.9,-11,6],1.63,knuckle,1.18);
    rod(thumb,[-side*5.9,-11,6],[-side*5.4,-14,9],1.16,claw,.24);
    // The four long fingers fold at the knuckles. Nails close towards
    // the wick while the thumb opposes them on the other side.
    for(let i=0;i<4;i++){
      const x=side*(i-1.5)*3.34,y=[-18.3,-20,-18.9,-16.2][i];
      const tx=x*(1.44+.13*i),ty=y+17,len=[6.9,8.1,7.7,6.2][i];
      rod(palm,[x*.4,1,3],[x,-8,4],.83,knuckle,.56);
      ball(palm,x,-8,2,1.88,2.18,1.76,knuckle,7);
      rod(palm,[x,-8,2],[tx,y,4],1.56,knuckle,1.08);
      ball(fingers,tx,ty,0,1.29,1.5,1.31,knuckle,7);
      rod(fingers,[tx,ty,0],[tx*1.14,ty-len,3.61],1.24,knuckle,.91);
      rod(fingers,[tx*1.14,ty-len,3.61],[tx*1.12,ty-len-3.6,7.5],.97,claw,.58);
      rod(fingers,[tx*1.12,ty-len-3.6,7.5],[tx,ty-len-4.5,10.4],.65,claw,.11);
    }
    weld(palm);weld(fingers);weld(thumb);
    hands.push((d,f)=>{
      const reaches=d.target&&side===(d.target.x>d.x?1:-1);
      const grip=reaches?d.reach:0;
      const drag=f.reducedMotion?0:Math.sin(d.t*4+side)*3.7;
      const hx=side*(47+drag)*(1-grip)+grip*(d.target?d.target.x-d.x:0);
      const hy=-74+(d.target?(d.y-d.target.y+96)*grip:0);
      const hz=27+grip*27;
      const ex=side*(63+drag-9*grip),ey=-55-grip*14,ez=8+grip*11;
      link(upper,side*30,-41,-15,ex,ey,ez);
      elbow.position.set(ex,ey,ez);
      link(lower,ex,ey,ez,hx,hy,hz);
      wrist.position.set(hx,hy,hz);
      wrist.rotation.set(.28+.31*grip,-side*.28,-side*(.21+grip*.3));
      fingers.rotation.x=.07-.54*grip-.24*d.ward+drag*.045;
      thumb.rotation.y=side*(.09+grip*.5+d.ward*.26);
    });
  }
  return (d,f)=>{
    const h=d.visitor;
    hulk.visible=pool.visible=contact.visible=!!h;
    if(!h){chestLight.intensity=0;return}
    const a=clamp(h.alpha);
    const depth=-114+a*92+h.reach*8;
    const drift=f.reducedMotion?0:Math.sin(d.t*2.42);
    hulk.position.set(...k.project(h.x,h.y-26*(1-a),depth));
    const sz=h.size/88*(1-depth/k.depth)*(.52+.43*a);
    hulk.scale.setScalar(sz);
    // Project the hem onto the sloped floor, including the retreat in depth.
    const r=1-(depth-sz*23)/k.depth;
    const [x,y,p]=mat.uv(120+hulk.position.x/r,180-(hulk.position.y-87*sz)/r);
    const spread=p*sz/r;
    pool.position.set(x,y+5*spread,1.61);
    pool.scale.set(190*spread,104*spread,1);
    contact.position.set(x,y,1.65);
    contact.scale.set(112*spread,38*spread,1);
    if(film.image!==h.portrait){film.image=h.portrait;film.needsUpdate=true;}
    lacquer.opacity=a;
    lacquer.emissive.setScalar(.12+.35*a);
    skull.rotation.set(.08-.24*h.reach,.16*drift,-.18*h.reach-.082*drift);
    torso.rotation.z=.041*drift;
    tresses.rotation.z=.053*drift;
    tresses.rotation.x=-.062*h.ward+.045*h.reach;
    skull.localToWorld(chestLight.position.set(0,-20,87));
    chestLight.intensity=760+h.ward*13600;
    for(const move of hands)move(h,f);
  };
}

// Palm leaves hang from the two rafters. Their motion follows the public
// wind direction. The leading pair folds over when the player ties it.
function janur(k){
  const {group,rod,ball,box,cord,weld,coat,lit,hoop}=k;
  const twig=coat(0x956037),twine=coat(0x955337),leaf=coat(0xb7a251),edge=coat(0xffde72);
  const red=coat(0xa12817),dry=coat(0x816738),gold=lit(0xe9cf73),celadon=lit(0xffefaf);
  const sets=[-1,1].map(side=>{
    const root=group(),pendant=group(root,0,-82,0),sails=[];
    cord(root,[[0,0,0],[.6,-24,.2],[-.3,-72,0],[0,-83,0]],.66,twine,6);
    for(const s of [-1,1]){
      rod(root,[0,-57,0],[s*15,-85,0],.46,leaf,.42,6);
      for(let j=0;j<2;j++){
        const reed=group(pendant,s*(j?5:12),-4,0);
        const l=j?43:31;
        rod(reed,[0,0,0],[0,-l,0],j?1.98:1.54,j?leaf:dry,.82,6);
        for(let y of [-4,-7,-l+3])rod(reed,[0,y,0],[0,y-.8,0],y<-8?1.16:2.03,twig,undefined,6);
        const tip=box(reed,0,-l-6,0,2.9,14,.39,j?leaf:edge);tip.rotation.z=.205*s;
        weld(reed);sails.push({reed,j,s});
      }
    }
    rod(pendant,[-17,0,0],[17,0,0],1.3,twig,1.08,7);
    for(let x of [-13,-5,5,13])rod(pendant,[x-1,.2,0],[x+1,.2,0],1.81,twine,1.81,6);
    // An open diamond, woven over and under the two opposing strips.
    for(let i=0;i<5;i++){
      const a=box(pendant,(i-2)*2.46,-8+(i-2)*2.46,2,2.96,16,.6,i%2?leaf:edge);
      a.rotation.z=-pi*.25;
      const b=box(pendant,(i-2)*2.46,-8-(i-2)*2.46,2.45,2.7,16,.61,i%2?dry:leaf);
      b.rotation.z=pi*.25;
    }
    hoop(pendant,0,-18,0,2.1,.67,red);
    const bead=ball(pendant,0,-8,3,2.9,3.1,2.12,red,8);
    const tassel=group(pendant,0,-19,1);
    ball(tassel,0,-.8,0,1.78,2.1,1.64,red,7);
    for(let j=-3;j<=3;j++)rod(tassel,[j*.36,-3,0],[j*1.38,-15-j%2,0],.51,j%2?red:edge,.22,5);
    weld(tassel);weld(pendant,bead);weld(root);
    return {root,pendant,sails,bead,tassel,side};
  });
  return(d,f)=>{
    const w=Math.max(240,360*f.aspect),h=w/f.aspect;
    const z=111,scale=(1-z/k.depth)*clamp(w/448,.74,1);
    const t=f.reducedMotion?0:d.t;
    for(const {root,pendant,sails,bead,tassel,side} of sets){
      const direction=Math.sign(d.wind),lead=direction===-side;
      const knot=lead?d.leaf:0;
      const gust=direction*d.draft*(1-knot*.93);
      root.position.set(...k.project(120+side*w*(w<340?.403:.37),180-h*.5-5,z));
      root.scale.setScalar(scale);
      root.rotation.z=f.reducedMotion?0:.024*Math.sin(t*1.28+side)+gust*(.089+.032*Math.sin(t*6+side));
      pendant.rotation.y=f.reducedMotion?0:side*.21*Math.sin(t*1.34+side)+gust*.36;
      bead.material=lead?knot===1?celadon:gold:red;
      for(const {reed,s,j} of sails){
        reed.rotation.z=s*(.056+j*.088-(j?.8:.56)*knot)+(f.reducedMotion?0:
          gust*(.26+.1*Math.sin(t*7.1+j+s))+.033*Math.sin(t*1.7+side+j));
      }
      tassel.rotation.z=f.reducedMotion?0:gust*.56+.1*Math.sin(t*2+side);
    }
  };
}

function prayingHands(k){
  const {group,rod,ball,coat,hoop,braid,batch}=k;
  const flesh=coat(0xa66b50,'leather'),knuckle=coat(0xbb815b,'leather'),nail=coat(0xd6a182);
  const cotton=coat(0x46242a,'cloth'),hem=coat(0x995637,'weave'),knot=coat(0x582117);
  const arms=[-1,1].map(side=>{
    const anchor=group(),hand=group(anchor),wrist=group(hand),digits=[];
    ball(wrist,0,0,0,12.72,15.23,5.19,flesh,14);
    ball(wrist,-6,-2,-1,6.75,9.61,5.39,flesh,12);
    rod(wrist,[0,-6,0],[0,-28,-1],10.2,flesh,11.48,14);
    rod(wrist,[0,-21,-1],[17,-192,24],14.2,cotton,32.3,16);
    for(let j=0;j<3;j++){
      const r=hoop(wrist,0,-23-j*2,-.5,14.27+j*.28,.91,j===1?knot:hem,17);
      r.rotation.x=pi*.5;
    }
    for(let j=0;j<3;j++){
      const fold=ball(wrist,j*2.2,-34-j*13,0,15+j*1.68,5,15+j*1.65,cotton);
      fold.rotation.z=j%2?.38:-.3;
    }
    const veins=[];
    for(let i=0;i<5;i++){
      const x=i*5-10;
      const finger=group(hand,x,i?7:-1,0);
      const length=[14,22,25,22,17][i];
      const r=i?2.45:3.26;
      const curve=[r,[0,0,0],[.38,length*.36,1.25],[-.35,length*.65,.45],[-1,length,-1.4]];
      braid(finger,[curve],flesh,10);
      ball(finger,-1,length-1,-1.35,r,r*.94,r,knuckle,8);
      ball(finger,-1,length-1,.86,r*.71,2.53,.49,nail,7).rotation.x=-.21;
      ball(wrist,x,i?8:1,.09,r*1.18,r*1.34,r*1.4,knuckle,7);
      if(i)veins.push([.32,[x,7,3.67],[x*.79,1,4.91],[x*.56,-11,8.84],[x*.31,-22,9.46]]);
      digits.push(finger);
    }
    braid(wrist,veins,0x603425,7);
    batch(wrist);
    return {anchor,hand,side,digits};
  });
  return (d,f)=>{
    const t=f.reducedMotion?0:d.t,q=d.guard;
    const lean=d.draft*6;
    for(const {anchor,hand,side,digits} of arms){
      const z=146-24*q;
      anchor.position.set(...k.project(120+d.gesture*11+side*(74-q*25-lean+2*Math.sin(t*1.8)),266-q*39-lean+side*d.gesture*6,z));
      const scale=1-z/k.depth;
      anchor.scale.set(scale*side,scale,scale);
      hand.rotation.set(-.25-.16*q,.17+.22*q,-.57+.38*q);
      digits.forEach((digit,i)=>{
        digit.rotation.z=i===0?.58:(2.5-i)*.079+.12*q;
        digit.rotation.x=-.13-.22*q+.071*Math.sin(t*2.9+i);
      });
    }
  };
}

global.LingkaranSet=global.NightStage.create({build(env){
  const k=kit.make(env,360,515),mat=k.tilt(200,0,.76);
  k.scene.background=new k.T.Color(0x050609);
  const masks=guardians(k),ghost=crawler(k,mat),hands=prayingHands(k),leaves=janur(k);
  const ink=k.glass(227,2);
  const fill=k.ambient(0xb6d4e6,0x7c5341,.42);
  const moon=k.sun(-83,205,-240,0x71adca,.72);
  const wall=k.bulb(null,0,106,21,0xff9759,15200,247);
  const edge=k.bulb(null,129,113,-26,0x719fc4,14700,275);
  const darken=k.veil(.74);
  let fire,props,warmed=false;
  return {scene:k.scene,render(d,f){
    if(!fire){
      pendapa(k,mat);
      props=offerings(k,mat,d.points);fire=shrine(k,mat,d.points);
    }
    const flash=f.lowFlash?0:d.flash;
    const lit=d.wicks.filter(w=>w.burning).length/3;
    fill.intensity=.16+lit*.3+d.dawn*.9+flash*.54;
    moon.intensity=.73+1.02*d.dawn+flash*.48;
    wall.intensity=10300*lit*d.power+7500*d.dawn;
    edge.intensity=6300+3900*d.draft;
    const x=f.reducedMotion?0:d.gx*.39,y=f.reducedMotion?0:d.gy*.39;
    k.view(f,x,y);
    masks(d,f);fire(d,f);props(d,f);ghost(d,f);hands(d,f);leaves(d,f);
    ink.tex.image=d.marks;ink.tex.needsUpdate=true;
    darken(clamp(d.dark,0,.86),0,d.panic);
    if(!warmed){
      // compile() alone still left 87 buffers for the first raised hand.
      // Exercise the real opaque, skinned and alpha-tested paths once
      // behind a one-pixel scissor, before any turn has been dealt.
      // The dummy contains no portrait or card. The public pass clears it.
      const renderer=env.renderer,scissor=renderer.getScissor(new k.T.Vector4());
      const hadScissor=renderer.getScissorTest();
      const swatch=document.createElement('canvas');
      swatch.width=96;swatch.height=124;
      swatch.getContext('2d').fillRect(0,0,96,124);
      ghost({t:0,visitor:{x:120,y:102,size:92,alpha:.92,portrait:swatch,
        t:0,ward:.1,reach:.36,target:null}},f);
      renderer.setScissor(0,0,1,1);
      renderer.setScissorTest(true);
      try{k.show()}finally{
        renderer.setScissor(scissor);
        renderer.setScissorTest(hadScissor);
        ghost(d,f);
      }
      warmed=true;
    }
    k.show();
  }};
}});
})(window);
