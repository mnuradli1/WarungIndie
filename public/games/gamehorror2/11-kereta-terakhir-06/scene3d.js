/* KA Malam. Windows are mirrors onto the game's exact testimony plates.
 * Seats, luggage, straps, passengers and the driver's cab occupy the aisle. */
(function(global){
'use strict';
const kit=global.RitualWorks;
if(!kit||!global.NightStage)return;
const {clamp,random,head}=kit,pi=Math.PI;

function coachwork(k,coach) {
  const {group,box,plane,ball,coat,lit,print,hoop,rod,glow,shade,braid,batch}=k;
  const fixed=group(coach),steel=coat(0x617783,'steel'),trim=coat(0xacc1bc,'steel');
  const marine=coat(0x354750,'steel'),rubber=coat(0x141b20,'leather');
  const maroon=coat(0x7c302a,'cloth'),seat=coat(0x205873,'cloth');
  const rand=random(6988);
  const stencil=(text,w,h,color,bg='#172127',size=14)=>{
    return print(w,h,(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=color;
      g.font='bold '+size+'px monospace';g.textAlign='center';g.textBaseline='middle';
      g.fillText(text,w*.5,h*.5,w*.92);
    },false);
  };
  box(fixed,0,0,-23,1120,448,11,steel);
  box(fixed,0,-82,-3,1120,96,22,marine);
  // A curved ceiling rib, cargo grates and sockets for each fluorescent.
  box(fixed,0,168,-1,1120,94,21,marine);
  for(let i=0;i<6;i++){
    const t=i*pi/11;
    const slat=box(fixed,0,154+34*Math.sin(t),19-37*Math.cos(t),1120,13.9,8,steel);
    slat.rotation.x=t;
  }
  box(fixed,0,190,202,1120,7,365,steel);
  for(let j=-9;j<=9;j++){
    box(fixed,j*55,183,155,2.4,4.2,310,rubber);
    rod(fixed,[j*55,134,-4],[j*55,171,24],3.1,marine);
    for(let y of [106,155])ball(fixed,j*55,y,12,1.17,1.17,.78,trim,6);
  }
  // Rubber seals, chrome aperture trim and screw heads on the window frame.
  for(let x of [-86,0,86]){
    box(fixed,x,42,-8,85,141,8,rubber);
    for(let side of [-1,1]){
      box(fixed,x+side*41.5,42,1,3.7,133,4,trim);
      box(fixed,x+side*40,42,2,1.5,131,4,rubber);
      box(fixed,x,42+side*65,1,84,4,5,trim);
      for(let y of [-20,100])ball(fixed,x+side*42,y,4.2,.72,.72,.35,rubber,6);
    }
    box(fixed,x,-25,5,81,4,7,rubber);
    box(fixed,x,-23,5,80,1,7,trim);
  }
  box(fixed,0,113,2,282,6,8,steel);
  box(fixed,0,137,5,200,23,6,rubber);
  box(fixed,0,137,8,196,20,2,marine);
  box(fixed,0,137,9,190,19,2,lit(0x0b0d10));
  for(let x of [-97,97])for(let y of [128,145])ball(fixed,x,y,9,1.3,1.3,1,trim,6);
  box(fixed,0,160,14,211,15,13,rubber);
  box(fixed,0,160,19,208,12,9,steel);
  const tubes=[];
  for(let x of [-47,47]){
    const tube=lit(0xcdecdc).clone();
    rod(coach,[x-43,160,27],[x+43,160,27],2.72,tube,2.72,12);
    for(let d of [-45,45])box(fixed,x+d,160,27,5,8,6,marine);
    const bloom=glow(coach,x,159,30,188,63,0xaaffdc,.32);
    tubes.push({tube,bloom});
  }
  // Priority bench, upholstered in individual panels. Creases catch the
  // light above the indent left by a passenger who has just stepped out.
  for(let i=0;i<3;i++){
    const x=(i-1)*86;
    const vinyl=i===0?maroon:seat;
    box(fixed,x,-54,9,84,13,52,rubber);
    const back=box(fixed,x,-35,4,84,40,10,vinyl);back.rotation.x=-.1;
    box(fixed,x,-53,30,84,8,36,vinyl);
    rod(fixed,[x-42,-50,47],[x+42,-50,47],4.5,vinyl);
    box(fixed,x,-59,28,85,4,43,steel);
    box(fixed,x,-62,30,84,5,46,marine);
    shade(fixed,x,-56,48,76,21,.72);
    for(let j=-36;j<=36;j+=12){
      box(fixed,x+j,-35,10.4,1.53,27,2,vinyl);
      box(fixed,x+j,-49,32,1.1,.6,26,rubber);
    }
    for(let j=-27;j<=27;j+=18){
      ball(fixed,x+j,-37,10.37,1.62,1.62,.92,vinyl,7);
      box(fixed,x+j,-71,8,8,17,5,steel);
    }
    box(fixed,x,-60,54,16,4,.5,rubber);
    plane(fixed,x,-60,54.4,15,3.9,stencil(['04A','04B','04C'][i],64,16,'#eed7ac'));
  }
  // Sliding steel doors beyond the three seats. One end is chained off.
  const closedDoor=stencil('PINTU   OTOMATIS',128,19,'#ddd5c2','#622119',12);
  const route=print(238,70,(g,w,h)=>{
    g.fillStyle='#dbdac6';g.fillRect(0,0,w,h);g.fillStyle='#261712';
    g.font='bold 9px monospace';g.fillText('KA MALAM  •  JALUR SELATAN',8,12);
    g.fillStyle='#208192';g.fillRect(12,29,208,4);
    for(let i=0;i<6;i++){
      const x=16+i*40;
      g.beginPath();g.fillStyle=i===4?'#b82a22':'#152834';
      g.arc(x,31,5,0,pi*2);g.fill();
      g.fillStyle='#102030';g.font='bold 10px monospace';g.fillText('0'+(6-i),x-5,49);
    }
    g.fillStyle='#99251b';g.fillRect(111,55,114,8);
    for(let i=0;i<120;i++){g.fillStyle='#7a614522';g.fillRect(rand()*w,rand()*h,rand()*7,1)}
  },false);
  for(const d of [-1,1]){
    const x=d*206;
    box(fixed,x,23,-5,131,237,13,marine);
    box(fixed,x,17,4,120,210,12,rubber);
    for(let i of [-1,1]){
      const bx=x+i*28;
      box(fixed,bx,14,10,53.8,207,11,steel);
      box(fixed,bx,51,16,43,97,6,rubber);
      plane(fixed,bx,51,19.4,37,89,lit(0x0f202e));
      box(fixed,bx,-30,16,49,12,2,maroon);
      box(fixed,bx,-21,16,49,1.5,1,trim);
      rod(fixed,[bx+17*i,-8,22],[bx+17*i,-60,22],1.75,trim);
      plane(fixed,bx,108,16.1,46,7,closedDoor);
      for(let r=0;r<6;r++)box(fixed,bx,-55-r*3.1,16,31,1.6,2,marine);
      for(let j=0;j<5;j++){
        plane(fixed,bx+rand()*23-11,15+rand()*72,20,2+rand()*1.8,2,lit(0x354758));
      }
    }
    box(fixed,x,132,9,127,18,24,steel);
    box(fixed,x,136,24,115,2,7,rubber);
    box(fixed,x,152,6,120,19,16,marine);
    plane(fixed,x,153,15,94,18,route);
    for(let i=0;i<2;i++){
      const xx=d*(137+140*i);
      rod(fixed,[xx,-99,48],[xx,157,48],3.24,trim);
      for(let y of [-84,-11,81,123])rod(fixed,[xx,y,48],[xx,y+8,48],3.75,marine);
      rod(fixed,[xx,113,49],[xx,136,100],2.26,trim);
      box(fixed,xx,-3,50,7,23,1.75,maroon);
    }
    for(let panel=0;panel<3;panel++){
      const xx=d*(317+89*panel);
      box(fixed,xx,33,-8,83,150,11,marine);
      plane(fixed,xx,37,0,77,118,lit(0x09141e));
      box(fixed,xx,-39,4,84,40,14,seat);
      box(fixed,xx,-60,15,84,9,67,seat);
      rod(fixed,[xx,148,-4],[xx,130,58],3,steel);
    }
    for(let j=0;j<5;j++)rod(fixed,[d*270,125,12+j*10],[d*510,125,12+j*10],1.42,steel);
  }
  const notice=stencil('DILARANG  MEROKOK',142,20,'#ece7d4','#7b2320',12);
  plane(fixed,103,135,6,51,7,notice);
  plane(fixed,-113,133,6,27,21,stencil('06',64,48,'#dadcd1','#263637',32));
  const chain=[];
  for(let j=0;j<14;j++){
    const x=151+j*8,y=-13-16*Math.sin(j/13*pi);
    chain.push([.83,[x-5,y,32],[x,y+3,32],[x+5,y,32],[x,y-3,32],[x-5,y,32]]);
  }
  braid(fixed,chain,0xbb883f);
  // Floor corrugations converge down the aisle. No rail crosses a footprint.
  box(fixed,0,-97,120,1170,8,310,coat(0x445356,'steel'));
  for(let j=-33;j<=33;j++)box(fixed,j*16,-92.7,117,1.6,1.2,300,marine);
  for(let j=0;j<6;j++)box(fixed,0,-92,26+j*58,1090,1,1.7,steel);
  const floorMarks=group(coach);
  for(const d of [-1,1]){
    const dx=d*190;
    for(let j=0;j<15;j++)box(fixed,dx+j*8-56,-91,50,4,1,14,0xb49a55).rotation.y=.55;
    const puddle=shade(floorMarks,dx,-91,105,136,85,.5);
    puddle.rotation.x=-pi/2;
  }
  for(let i=0;i<18;i++){
    const x=(i%2?1:-1)*(112+rand()*190),z=rand()*150+13;
    const stub=box(fixed,x,-90.79,z,14,1,7,i%3?0x95846a:0x78776c);
    stub.rotation.y=rand()*pi;stub.rotation.x=.1;
  }
  // The overnight case and its reversed label are independent of the LED.
  const trunk=group(fixed,-47,-79,24),leather=coat(0x783d25,'leather');
  box(trunk,0,0,0,45,24,23,leather);box(trunk,0,7,0,46,6,24,leather);
  box(trunk,0,4,12,46,1,1,rubber);
  for(const d of [-1,1]){
    box(trunk,d*14,0,12,4,24,2,rubber);
    box(trunk,d*14,4,14,6,5,2,0xa67442);
    box(trunk,d*5,13,1,2,7,3,rubber);
  }
  box(trunk,0,16,1,11,2,3,rubber);
  const labels=['06','60'].map(str=>plane(coach,-47,-79,38,12,13,stencil(str,31,32,'#221203','#e9c179',16)));
  for(let o of labels)o.rotation.z=-.15;
  batch(fixed);
  return function run(s,frame){
    labels[0].visible=!s.isCursedLed;labels[1].visible=!labels[0].visible;
    for(let j=0;j<2;j++){
      const t=tubes[j],power=s.tunnelState==='warning'?clamp((s.tunnelTimer-(j?.16:1.09))/.72):s.lightPower;
      const bright=frame.lowFlash?Math.min(1,power):power;
      t.tube.color.setRGB(.032+.69*bright,.055+.9*bright,.048+.76*bright);
      t.bloom.material.opacity=.39*bright;
    }
  };
}

function cab(k){
  const {group,box,rod,ball,hoop,plane,glow,lit,print,coat,batch}=k;
  const root=group(),shell=group(root);
  const console=coat(0x354751,'steel'),steel=coat(0x758d8c,'steel'),black=coat(0x121315,'leather');
  box(shell,0,0,-39,1030,511,25,console);
  box(shell,0,154,-12,274,46,17,black);
  const glass=k.panel(root,0,53,0,204,162,2,false);
  for(const side of [-1,1]){
    box(shell,side*104,53,-1,8,167,6,steel);
    box(shell,0,53+side*84,-1,214,8,6,steel);
    box(shell,side*206,4,0,160,450,19,console);
    box(shell,side*205,50,10,116,159,13,steel);
    box(shell,side*205,50,18,108,151,12,black);
    plane(shell,side*205,50,24.1,103,147,lit(0x081622));
    for(let j=-3;j<=3;j++)box(shell,side*115,14+j*40,-8,16,32,13,console);
    box(shell,side*261,0,64,56,523,127,black);
    for(let j=0;j<8;j++){
      box(shell,side*(173+j*8),-53,10,4,15,8,black);
      box(shell,side*(173+j*8),-55,12,3,4,8,j%3?steel:0xb94226);
    }
    rod(shell,[side*130,156,0],[side*280,156,0],3.85,steel);
  }
  box(shell,0,52,2,2.3,162,7,black);
  box(shell,0,-112,-4,687,158,17,console);
  box(shell,0,-121,8,235,168,16,black);
  box(shell,0,-118,12,226,158,14,console);
  box(shell,0,-37,8,264,8,30,steel);
  for(let x=-100;x<=100;x+=20)box(shell,x,-131,20,13,3,2,steel);
  for(let x=-92;x<=92;x+=184)for(const y of [-116,-62])ball(shell,x,y,20,2,2,1,steel,8);
  const glassArm=group(root,-90,-24,2);
  rod(glassArm,[0,0,0],[66,36,0],1.2,black);
  box(glassArm,70,41,0,2,66,2,black).rotation.z=.67;
  const hazard=lit(0xdb3036).clone();
  const lamps=[];
  for(let side of [-1,1]){
    box(shell,side*86,-51,20,17,12,3,black);
    box(shell,side*86,-51,23,14,8,3,hazard);
    lamps.push(glow(root,side*86,-51,28,53,49,0xef3221,.5));
  }
  // Clockwork speedometer and a real rack that reveals each brass notch
  // as the emergency brake is held. The progress source is still gameplay.
  const dial=group(shell,-48,-82,20);
  hoop(dial,0,0,1.9,22,2.8,black);
  hoop(dial,0,0,3,21.7,1.35,steel);
  plane(dial,0,0,3.4,42,42,print(46,46,g=>{
    g.fillStyle='#0e1e20';g.beginPath();g.arc(23,23,22,0,2*pi);g.fill();
    g.save();g.translate(23,23);g.rotate(pi*.7);
    for(let i=0;i<=20;i++){
      g.fillStyle=i>16?'#e14a28':'#d2c9a1';g.fillRect(i%5?17:14,-.46,i%5?3:6,.92);g.rotate(pi*.08);
    }
    g.restore();g.font='bold 5px monospace';g.fillText('KM/J',17,35);
  },true,3,true));
  const needle=group(root,-48,-82,24);
  box(needle,7,0,.12,22,1.23,1,lit(0xff5a37));
  ball(needle,0,0,1,2,2,1.1,steel);
  box(shell,42,-82,21,31,68,4,black);
  const rack=group(root,42,-82,25),teeth=[];
  for(let j=0;j<=10;j++){
    const pair=group(rack,0,22-j*4.3,0);
    for(const side of [-1,1])box(pair,side*10,0,0,6,1.6,3,steel);
    teeth.push(pair);
  }
  const knob=group(rack,0,0,6);
  const grip=lit(0x782322).clone();
  rod(knob,[-16,0,0],[16,0,0],4.7,grip,4.7,16);
  for(const side of [-1,1])rod(knob,[side*16,0,0],[side*19,0,0],5.1,steel,5.1,12);
  for(let j=-15;j<=15;j+=3)hoop(knob,j,0,0,4.66,.47,0x4c0d0b,12).rotation.y=pi*.5;
  batch(knob);
  const shaft=rod(rack,[0,-25,0],[0,0,4],2.5,steel);
  const brass=lit(0xd69d4c);
  plane(shell,42,-122,23,47,10,print(94,20,g=>{
    g.fillStyle='#491411';g.fillRect(0,0,94,20);g.fillStyle='#dbd2ad';
    g.font='bold 12px monospace';g.fillText('REM DARURAT',6,14);
  }));
  batch(shell);
  function run(s,f,draw){
    glass.draw(g=>{g.translate(-18,-56);draw(g)});
    const active=s.locoPhase==='brake',r=s.brakeProgress/100;
    grip.color.set(active?0xff3333:0x8a2024);
    const flash=f.lowFlash?.52:.52+.47*Math.sin(s.time*8);
    hazard.color.setRGB(.16+flash*.76,.034*flash,.028*flash);
    for(const lamp of lamps)lamp.material.opacity=flash*.6;
    needle.rotation.z=-pi*(.7+Math.min(1.6,s.trainSpeed));
    glassArm.rotation.z=f.reducedMotion?0:.24+.25*Math.sin(s.time*2.1);
    knob.position.y=22-43*r;
    k.link(shaft,0,-25,0,0,knob.position.y,6);
    for(let j=0;j<teeth.length;j++)for(const tooth of teeth[j].children)tooth.material=j<10*r?brass:steel;
  }
  return {root,run};
}

global.KeretaSet=global.NightStage.create({build(env){
  const k=kit.make(env,380,550),coach=k.group();
  k.scene.background=new k.T.Color(0x010606);
  const coachLight=coachwork(k,coach),grip=grips(k,coach),ghost=aisleShadow(k,coach);
  const riders=[0,1,2].map(i=>passenger(k,coach,i));
  const pane=k.panel(coach,0,42,0,284,136);
  const mirrorDepth=96,ratio=1-mirrorDepth/k.depth;
  const mirror=k.plane(coach,0,42,mirrorDepth,284*ratio,136*ratio,pane.m.clone());
  mirror.renderOrder=8;
  const led=k.panel(coach,0,137,10.6,188,18,2,false);
  const spark=k.glow(coach,0,136,16,216,49,0xff5223,.33);
  const indicator=k.panel(null,0,0,1,284,380);
  indicator.o.renderOrder=25;indicator.m.depthTest=false;
  const fill=k.ambient(0xb2c9dd,0x58616b,.64);
  const edge=k.sun(90,90,-64,0x96cfdf,.92);
  const tube=k.bulb(null,-52,143,114,0xb9deef,34500,388);
  const exit=k.bulb(null,169,-18,99,0xf26a40,13000,311);
  const darken=k.veil(.74);
  let engine;
  return {scene:k.scene,render(d,f){
    const {s}=d,driving=s.carriage===1&&s.screen==='game',black=s.tunnelState==='blackout';
    if(driving&&!engine)engine=cab(k);
    if(engine)engine.root.visible=driving;
    coach.visible=!driving;
    const pan=driving?0:d.pan;
    const cy=d.cy-111*s.duckBlend;
    k.view(f,0,0,d.zoom);
    k.camera.position.set(pan,cy,k.depth);
    k.camera.rotation.x=-.143*s.duckBlend;
    const flash=f.lowFlash?0:s.sparkFlash;
    const power=black?flash*.54:f.lowFlash&&s.tunnelState==='open'?1:s.lightPower;
    fill.intensity=.075+.72*power+.73*s.dawnGlow;
    edge.intensity=.04+1.09*power;
    tube.intensity=42500*power;
    exit.intensity=(driving?23500:13100)*power;
    const dim=clamp(s.darkBlind+(black?.19:0),.0,.89);
    darken(dim,s.duckBlend,s.tension);
    ghost(s,f,!driving&&d.active,pan,d.archetype);
    if(driving){
      engine.run(s,f,d.windshield);
    }else{
      coachLight(s,f);grip(s,f);
      for(const rider of riders)rider(s,f);
      pane.draw(g=>{g.translate(0,-80);d.windowGlass(g)});
      pane.m.color.setScalar(.15+.91*power);
      mirror.visible=s.reflectBlend>.015||!!s.identity;
      if(mirror.visible){
        mirror.position.set(pan*(1-ratio),42*ratio+cy*(1-ratio),mirrorDepth);
        mirror.material.opacity=s.identity?.86:.6*s.reflectBlend;
      }
      led.draw(g=>{
        g.fillStyle='#0b0f10';g.fillRect(0,0,188,18);
        g.strokeStyle=s.isCursedLed?'#a42b20':'#212e32';g.strokeRect(.5,.5,187,17);
        g.font='bold 9px monospace';g.fillStyle=s.isCursedLed?'#ff4634':'#ff9746';
        const line=s.ledText||'GERBONG 06 • KA MALAM 00:40';
        const segment=Math.max(196,g.measureText(line).width+28);
        const left=188-s.ledScroll%segment;
        g.fillText(line,left,12);g.fillText(line,left-segment,12);
        g.fillStyle='#03090b62';for(let j=0;j<188;j+=2)g.fillRect(j,2,.5,13);
      });
      led.m.color.setScalar(.16+power*.84);
      spark.material.opacity=power*(s.isCursedLed?.49:.19);
    }
    indicator.o.visible=d.showInk;
    if(d.showInk)indicator.draw(d.ink);
    k.show();
  }};
}});

// The real passengers are not the clue. They move, blink and brace according
// to the timetable, even if their reflection has just stopped doing so.
function passenger(k,coach,index){
  const {group,box,ball,cord,rod,link,hoop,coat,shade,batch}=k;
  const seat=group(coach,(index-1)*82,-42,29);
  const legs=group(seat),body=group(seat),jacket=group(body);
  const wool=coat(0x334553,'cloth').clone(),denim=coat(0x1c252c,'cloth'),sole=coat(0x141212,'leather');
  const collar=coat(0x978775,'cloth'),skin=coat(0xb57953),zip=coat(0x997f63,'steel');
  shade(legs,0,-6.1,0,62,28,.96).rotation.x=-pi/2;
  for(const side of [-1,1]){
    const x=side*9;
    rod(legs,[x,0,-6],[x*1.28,1.72,24],9,denim,7.1,10);
    ball(legs,x*1.28,1,24,7.1,7.9,7.3,denim);
    rod(legs,[x*1.28,1,24],[x*1.52,-41,24],7.1,denim,5.5);
    for(let j=0;j<3;j++){
      const crease=ball(legs,x*1.4,-31-j*3.5,24,6,2.75,6.5,denim,7);
      crease.rotation.z=side*(.3-j*.26);
    }
    const shoe=group(legs,x*1.53,-45,27);
    shoe.rotation.y=side*.28;
    ball(shoe,0,0,2,6,4.3,11.5,sole);
    ball(shoe,0,-2.82,2,6.4,2,11.8,denim);
    for(let j=0;j<3;j++)box(shoe,0,4-j*.26,j*2.21,7.1,.75,1.15,0x564e43);
    shade(legs,x*1.53,-48,29,28,45,.86).rotation.x=-pi/2;
  }
  batch(legs);
  ball(jacket,0,17,-1,17,25,10,wool,14);
  ball(jacket,0,30,-2,22,10,10,wool);
  rod(jacket,[0,33,-1],[0,44,2],7,skin,5.5);
  box(jacket,0,18,9.1,1,29,1,zip);
  for(const side of [-1,1]){
    const collarTip=ball(jacket,5*side,31,8,4.4,9,1.6,collar);
    collarTip.rotation.z=-side*.49;
    box(jacket,side*9,21,8,8,1.35,1.9,wool).rotation.y=side*.31;
    ball(jacket,side*9,20,9,1,1,.73,zip,6);
  }
  batch(jacket);
  const face=head(k,body,'human',index+71);
  face.root.scale.set(.61,.66,.65);
  const hood=group(face.root),hat=group(face.root),spectacles=group(face.root);
  ball(hood,0,0,-8,24,31,18,wool);
  ball(hood,0,22,1,20,7,19,wool);
  ball(hood,0,-29,-5,24,15,18,wool);
  ball(hat,0,17,0,19.9,10,17.7,wool);
  ball(hat,0,14,14,19,2.8,14,wool);
  box(hat,0,20,17,12,4,1,collar);
  for(const side of [-1,1]){
    const fold=ball(hood,side*17,-8,2,6.2,31,13,wool);
    fold.rotation.z=side*.12;
    cord(hood,[[0,25,15],[14*side,18,15],[17*side,-5,13],[21*side,-29,14]],1.3,collar);
    hoop(spectacles,side*7,1,17.5,6,.78,zip,14).scale.y=4.5;
    rod(spectacles,[side*12,1,17.5],[side*17,3,0],.74,zip);
  }
  rod(spectacles,[-2,1,17.5],[2,1,17.5],.68,zip);
  batch(hood);batch(hat);batch(spectacles);
  const bag=group(seat,0,16,15),hide=coat(0x593528,'leather');
  box(bag,0,0,0,30,18,13,hide);
  box(bag,0,3,6,31,10,3,0x48281b);
  box(bag,0,1,8,4,6,1,zip);
  cord(bag,[[-11,6,-2],[-8,12,-2],[8,12,-2],[11,6,-2]],1.27,hide);
  const arms=[];
  for(const side of [-1,1]){
    const upper=rod(seat,[0,0,0],[0,1,0],6.42,wool,5.37);
    const lower=rod(seat,[0,0,0],[0,1,0],5.43,wool,4.1);
    const elbow=ball(seat,0,0,0,5.38,5.29,5.4,wool);
    const hand=group(seat);
    ball(hand,0,0,0,3.7,4.81,2.6,skin);
    ball(hand,side*3,1,1.6,1.23,3.2,1.1,skin);
    for(let f=-1.5;f<2;f++)ball(hand,f*1.69,4.6-.49*f*f,0,.88,4.21-.69*f*f,.98,skin,7);
    batch(hand);
    arms.push((r,nudge)=>{
      const front=index===1?side===1:side===index-1;
      const arc=Math.sin(r*pi);
      const lift=front?r:0;
      const ex=side*(20+arc*5+lift*3),ey=8+lift*16,ez=6+9*lift+arc*5;
      const hx=side*(10+(index===1?-7:3)*lift+(arc*4));
      const hy=10+(bag.visible?12:0)*(1-lift)+(index===1?22:32)*lift;
      const hz=21+(bag.visible?4:0)*(1-lift)-lift*(index===1?2:9);
      link(upper,side*17+nudge,29,0,ex,ey,ez);
      elbow.position.set(ex,ey,ez);
      link(lower,ex,ey,ez,hx,hy,hz);
      hand.position.set(hx,hy,hz);
      hand.rotation.set(1.38*(1-lift),side*.39,side*(1.21-1.16*lift));
    });
  }
  let last;
  function choose(s){
    if(last===s)return;
    last=s;
    hood.visible=s.hijab||s.hood;hat.visible=s.name==='jaket';
    spectacles.visible=s.name==='kemeja';bag.visible=s.bag;
    wool.color.set(({jaket:0x354958,kerudung:0x673c4e,hoodie:0x43464d,kemeja:0x45645b})[s.name]||s.coat);
  }
  return function run(s,f){
    const p=s.passengers[index];
    if(!(seat.visible=!!p?.present))return;
    choose(p.style);
    const still=f.reducedMotion;
    const phase=p.phase;
    let brace=s.tunnelState==='warning'?clamp(((s.hardMode?2.1:2.5)-s.tunnelTimer-phase*.13)/.72)
      :s.tunnelState==='blackout'?clamp(s.tunnelTimer/.7):0;
    brace=still?+(s.tunnelState!=='open'):brace*brace*(3-2*brace);
    const startle=still?0:clamp(1-(s.time-(p.knockAt??-1))/.78);
    const lead=index===0?-1:1;
    const sway=still?0:Math.sin(s.swayPhase+phase);
    const turn=lead*(brace*2.9+startle+sway*.76);
    body.position.set(turn,(still?0:Math.sin(s.time*1.35+phase)*.59)+startle*2,0);
    body.rotation.x=.09+brace*.15-startle*.19;
    face.root.position.set(0,52-3*brace,3.2);
    face.root.rotation.set(.12+brace*.24-.15*startle,-lead*(.24+.39*brace+.72*startle),p.headTilt+.07*sway);
    face.animate(startle*.09,Math.max(brace*.57,still?0:clamp((Math.cos(s.time*1.83+phase)-.99)*100)),-lead*(.11+startle));
    for(const arm of arms)arm(brace,turn);
  };
}

function grips(k,coach){
  const {page,box,hoop,ball,coat,rod}=k;
  const steel=coat(0x8b9b9a,'steel'),walnut=coat(0x49251e,'leather');
  rod(coach,[-390,94,118],[390,94,118],2.22,steel,2.22,12);
  const handles=Array.from({length:5},(_,i)=>{
    const pivot=page(20+i*50,70,118,coach);
    box(pivot,0,0,0,8,9,7,0x18252c);box(pivot,0,0,4,5,9,2,steel);
    ball(pivot,0,0,5,1.25,1.25,1,0x333335,6);
    box(pivot,0,-12,0,4.8,18,3.1,walnut);
    box(pivot,0,-11,1.6,1.65,19,.36,steel);
    const ring=hoop(pivot,0,-26,0,6,1.98,steel);
    const bead=ball(pivot,0,0,3,1.03,3,1.22,0x50131b);
    return {pivot,ring,bead};
  });
  const pale=k.lit(0xd3d9cb);
  return (s,f)=>{
    handles.forEach(({pivot,ring,bead},i)=>{
      const inverted=i===s.invertedStrapIndex;
      const swing=inverted?Math.sin(s.time*1.4)*.04:Math.sin(s.swayPhase*1.05+i*.65)*(.16*s.trainSpeed);
      pivot.rotation.z=(inverted?pi:0)-(f.reducedMotion?0:swing);
      bead.visible=inverted;bead.position.y=-14+(f.reducedMotion?5:(s.time*28)%26);
      ring.material=inverted?pale:steel;
    });
  };
}

function aisleShadow(k,coach){
  const {T,group,page,ball,link,rod,drum,coat,braid,batch}=k;
  const mark=page(120,315,184,coach),figure=group(mark);
  const linen=coat(0xb2aba2,'cloth').clone(),grime=coat(0x696356,'cloth');
  const skin=coat(0x8a6452),bones=coat(0xa78262);
  const faces={};
  const contact=k.shade(mark,0,1,0,68,33,.94);
  contact.rotation.x=-pi*.5;
  const shroud=group(figure);
  ball(shroud,0,135,0,51,32,30,linen);
  drum(shroud,0,85,0,39,25,104,linen,20);
  const hem=[];
  for(let j=0;j<14;j++){
    const a=j*pi/7,c=Math.cos(a),s=Math.sin(a);
    hem.push([1.51,[c*43,144,s*25],[c*36,114,s*33],[c*30,68,s*29],[c*24,32+s*7,s*25]]);
    ball(shroud,c*24,44,s*18,4,25+Math.sin(j*9)*8,5,linen);
  }
  braid(shroud,hem,grime,8);
  for(const y of [119,66]){
    const wrap=k.hoop(shroud,0,y,0,y>90?39:32,3.26,grime);
    wrap.rotation.x=pi*.5+.075;
  }
  batch(shroud);
  const step=[];
  for(const side of [-1,1]){
    const leg=rod(figure,[0,0,0],[0,1,0],6.5,skin,4.5);
    const foot=group(figure);
    ball(foot,1,4,0,10,4,5,skin);
    for(let i=0;i<5;i++)ball(foot,9-i*.74,2.9,i*1.91-3.8,3,1.26,1.3,bones,6);
    batch(foot);
    step.push({side,leg,foot});
  }
  // The emergency spill stays in the scene between blackouts. This
  // avoids changing the program for every surface as the player ducks.
  const light=k.bulb(null,0,0,0,0xdbe4b7,0,165);
  return function run(s,f,active,pan,kind){
    const blink=f.lowFlash?.17:s.sparkFlash;
    mark.visible=active&&s.tunnelState==='blackout'&&(s.duckBlend>.15||blink>.08);
    light.intensity=mark.visible?2500+blink*5500:0;
    if(!mark.visible)return;
    if(!faces[kind]){
      const visage=head(k,figure,kind==='shadow'?'corpse':kind,74);
      visage.root.position.set(0,184,14);
      visage.root.scale.setScalar(1.93);
      faces[kind]=visage;
    }
    for(const key in faces)faces[key].root.visible=key===kind;
    const ghost=faces[kind];
    linen.color.set(kind==='pocong'?0xb2aba2:kind==='old_woman'?0x704b38:0x343536);
    const d=s.duckBlend,x=s.aisle?.x||0;
    const pace=120+240*.39*x;
    const base=k.project(pace,318,184);
    // Keep each foot on the corrugated floor as the viewer crouches.
    mark.position.set(base[0]+pan,-90,base[2]);
    mark.localToWorld(light.position.set(0,15,73));
    figure.scale.setScalar((1+.32*s.blackoutExposure)*(1-d*.21));
    const stride=f.reducedMotion?0:(s.aisle?.walk||0)*240*.39/36;
    const dir=s.aisle?.listen?-Math.sign(x)||1:s.aisle?.dir||1;
    ghost.root.rotation.set(.11+.3*d,-x*.64,.14*x);
    ghost.animate(.18+.56*(s.blackoutExposure||0),0,-x,.68);
    shroud.rotation.z=.035*Math.sin(stride*pi*2);
    for(const {leg,foot,side} of step){
      const cycle=(stride+(side>0?.5:0))%1,flight=Math.max(0,cycle*2-1);
      const footX=dir*(9-36*cycle+36*flight*flight*(3-2*flight));
      const lift=Math.sin(flight*pi)*7;
      foot.position.set(footX,lift,side*7);
      foot.rotation.y=dir>0?0:pi;
      foot.rotation.z=.31*Math.sin(flight*pi*2);
      link(leg,0,42,side*6,footX,lift+4,side*7);
    }
  };
}
})(window);
