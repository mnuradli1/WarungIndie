/* Rimba FM — a studio built around the authored transmitter and live
 * receiver. The operator sees the very same signal the caller system reads. */
(function(global){
'use strict';
const kit=global.RitualWorks;
if(!kit||!global.NightStage)return;
const {random,clamp}=kit,pi=Math.PI,tau=2*pi;

// Multiple pieces of glass sample one framebuffer upload per broadcast.
// Index the UVs of each plane, never the shared texture's offset.
function panes(k){
  const source=k.texture(null,true);
  return {
    from(canvas){source.image=canvas;source.needsUpdate=true;},
    pane(u,v,w,h,z,root){
      const g=k.page(u+w/2,v+h/2,z,root);
      const m=new k.T.MeshBasicMaterial({map:source,toneMapped:false});
      const geo=new k.T.PlaneGeometry(w,h);
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(u+w*uv.getX(i))/240,1-(v+h*(1-uv.getY(i)))/360);
      return k.mesh(g,geo,m);
    }
  };
}

function lining(k,film){
  const {group,box,ball,rod,cord,braid,plane,coat,print,lit,glow,batch}=k;
  const fixed=group(),teak=coat(0x653e26,'teak'),warm=coat(0xb5652f,'teak');
  const foam=coat(0x29292a,'cloth'),rib=coat(0x454444,'cloth'),dark=coat(0x161517,'cloth');
  const brass=coat(0xad7550,'steel'),thread=coat(0x0c0d12,'leather');
  const rand=random(99600);
  box(fixed,0,36,-107,1140,550,18,dark);
  // Staggered acoustic treatment. Each tile alternates wedge direction.
  for(let j=-1;j<7;j++)for(let i=-11;i<=11;i++){
    const x=i*46,y=j*46+10;
    if(Math.abs(x)<130&&y<142)continue;
    const tile=group(fixed,x,y,-94);
    if((i+j)&1)tile.rotation.z=pi/2;
    box(tile,0,0,0,46,46,8,dark);
    for(let wedge=-2;wedge<=2;wedge++){
      const ridge=box(tile,0,wedge*9,7,45,6.4,6.4,(i+j)%4?rib:foam);
      ridge.rotation.x=pi*.25;
    }
  }
  // The shallow acoustic chamber between the booth and the transmitter.
  const seal=group(fixed,0,65,-52);
  for(let side of [-1,1]){
    box(seal,side*127,0,0,18,174,64,teak);
    box(seal,side*120,0,34,7,168,7,warm);
    box(seal,0,side*76,0,248,13,60,teak);
    box(seal,0,side*68,29,236,4,8,warm);
    box(seal,side*115,0,30,4,134,8,thread);
    for(let y=-61;y<=61;y+=30)ball(seal,side*121,y,38,1.3,1.3,.62,brass,6);
  }
  box(seal,0,0,16,4,138,24,teak);
  box(seal,-1,0,28,.85,138,1,warm);
  const glass=film.pane(12,52,216,124,-68);
  const line=film.pane(84,32,72,14,1);
  // A wall clock above the sign takes its time from this particular shift.
  // On short screens its mounting bracket is just outside the camera gate.
  const clock=k.page(120,-3,-40);
  k.drum(clock,0,0,0,25,26,7,coat(0x45291b,'teak'),32).rotation.x=pi/2;
  k.hoop(clock,0,0,4,22.2,1.63,brass,36);
  plane(clock,0,0,4.36,44,44,print(96,96,g=>{
    g.beginPath();g.arc(48,48,47,0,tau);g.fillStyle='#bda780';g.fill();
    g.strokeStyle='#664532';g.stroke();
    g.save();g.translate(48,48);
    for(let j=0;j<60;j++){
      g.fillStyle='#382116';g.fillRect(-.8,-43,1.68,j%5?3:7);g.rotate(tau/60);
    }
    g.restore();
    g.fillStyle='#382116';g.textAlign='center';g.textBaseline='middle';g.font='bold 11px Georgia';
    for(let j=1;j<=12;j++)g.fillText(j,48+Math.sin(j*pi/6)*30,48-Math.cos(j*pi/6)*30);
    g.font='bold 6px monospace';g.fillText('BUKIT',48,60);
  },true,1,true));
  const short=group(clock,0,0,5),long=group(clock,0,0,5.65);
  box(short,0,5,.1,1.36,13,.84,lit(0x291514));
  box(long,0,7,0,.88,20,.56,lit(0x471812));
  ball(clock,0,0,6.6,1.6,1.6,1.2,brass);
  box(fixed,0,141,-11,90,23,17,thread);
  box(fixed,0,141,-3,78,18,6,brass);
  for(const x of [-40,40])ball(fixed,x,141,-1,1.42,1.42,.92,brass,7);
  const light=glow(null,0,143,9,180,57,0xff331e,.38);
  for(let i=0;i<4;i++){
    const x=-37+i*3.52;
    cord(fixed,[[x,146,-13],[x-3,161,-11],[-96,163+i*3,-27],[-126,185+i*4,-56],[-226,182,-63]],1.31,i%2?thread:0x502d21);
  }
  // Patch cords pulled through the edge of a scorched relay cabinet.
  const wires=[];
  for(let side of [-1,1]){
    box(fixed,side*294,31,-72,68,318,32,teak);
    box(fixed,side*294,26,-50,60,294,24,foam);
    for(let shelf=0;shelf<3;shelf++){
      const y=55+shelf*33;
      box(fixed,side*294,y,-32,56,30,17,dark);
      for(let j=0;j<6;j++){
        box(fixed,side*294,y-6+j*2.5,-23,47,1,1,rib);
        if(j%2===0)ball(fixed,side*(275+j*3),y+10,-23,1,1,.95,j===0?lit(0xcc5433):brass,7);
      }
    }
    for(let j=0;j<6;j++){
      const x=side*(276+(j%3)*13),y=36-11*Math.floor(j/3);
      box(fixed,x,y,-37,11,8,9,brass);
      rod(fixed,[x,y,-33],[x,y,-24],1.98,thread);
      wires.push([1.3,[x,y,-26],[x+side*1.5,y-2,-12],[x-side*3,y-38,-9],
        [x-32*side,y-52-j*4,15],[x-61*side,y-25-rand()*48,24]]);
    }
    box(fixed,side*402,8,-60,127,425,14,teak);
    box(fixed,side*402,63,-52,86,151,9,rib);
    plane(fixed,side*402,63,-45,74,138,lit(0x07131d));
  }
  braid(fixed,wires,thread,14);
  box(fixed,0,-2,-20,990,12,90,teak);
  box(fixed,0,-109,-15,920,197,76,foam);
  box(fixed,0,-17,11,930,12,37,warm);
  for(let x of [-261,-188,204,279]){
    box(fixed,x,-3,35,57,1,38,coat(0xe0c49c,'cloth')).rotation.y=.13;
  }
  batch(fixed);
  return (d,f)=>{
    const s=d.s,emergency=s.hijackState==='active';
    const day=.2*d.dawn,hit=f.lowFlash?0:s.lightningAlpha*.44;
    line.material.color.setScalar(d.active?1:.36);
    clock.visible=f.aspect<.495;
    short.rotation.z=-tau*s.gameMinutes/720;
    long.rotation.z=-tau*s.gameMinutes/60;
    light.material.opacity=d.active?(emergency?.58:.3):.035;
    glass.material.color.setScalar(.74+day+hit+(s.spotHeld?.46:0));
  };
}

function boom(k){
  const {group,box,rod,ball,hoop,drum,coat,cord,braid,turned,batch}=k;
  const arm=k.page(26,120,58),staticArm=group(arm);
  const collar=coat(0xb07d4d,'steel'),mesh=coat(0x795333,'weave'),steel=coat(0x525151,'steel');
  const rubber=coat(0x111216,'leather'),thread=coat(0x55362a,'leather');
  // Spring-balanced metal arm, twin aluminium extrusions, slack mic cable.
  for(let h of [-3.4,3.4]){
    rod(staticArm,[-122,-53+h,15],[-79,36+h,5],1.68,steel);
    rod(staticArm,[-79,36+h,5],[-8,24+h,0],1.92,steel);
    rod(staticArm,[-8,24+h,0],[0,22,0],1.41,collar);
  }
  cord(staticArm,[[-128,-46,11],[-96,-8,1],[-78,37,4],[-73,26,4],[-62,20,3],[-44,13,4],[-12,22,2],[0,23,0]],1.51,rubber,30);
  for(let x of [-79,-6])rod(staticArm,[x,x<-20?36:24,-1],[x,x<-20?36:24,9],4.8,rubber);
  for(let j=0;j<19;j++){
    const ring=hoop(staticArm,-72+j*1.81,32-j*.32,4,1.73,.55,collar,8);
    ring.rotation.y=1.41;ring.rotation.z=-.15;
  }
  const silk=group(arm);
  silk.rotation.z=-.15;
  turned(silk,[[0,-23],[6,-23],[8,-21],[8,6],[7.6,14],[5,17],[0,17]],rubber,24);
  turned(silk,[[0,0],[7.5,0],[8.44,2],[8.55,10],[8.17,13],[7,15],[5,16],[0,17]],mesh,24);
  drum(silk,0,19,0,2.6,4.1,6,steel);
  for(let y of [-20,-4,1,15])drum(silk,0,y,0,8.69,8.69,1.8,collar,24);
  const grill=[];
  for(let y=2;y<14;y+=1.65){
    const line=[.33];
    for(let i=0;i<9;i++)line.push([Math.cos(i*pi/8)*8.55,y,Math.sin(i*pi/8)*8.55]);
    grill.push(line);
  }
  for(let i=0;i<19;i++){
    const a=pi*i/18;
    grill.push([.24,[Math.cos(a)*8.62,1,Math.sin(a)*8.62],[Math.cos(a)*8.68,8,Math.sin(a)*8.68],[Math.cos(a)*8.44,14,Math.sin(a)*8.44]]);
  }
  braid(silk,grill,collar,8);
  const band=[];
  for(let y of [-14,-6]){
    hoop(silk,0,y,0,15,.97,steel).rotation.x=pi*.5;
    for(let j=0;j<8;j++){
      const a=j*pi*.25,b=a+.42;
      band.push([.52,[Math.cos(a)*15,y,Math.sin(a)*15],[Math.cos(b)*8,y+4,Math.sin(b)*8],[Math.cos(b+.32)*15,y,Math.sin(b+.32)*15]]);
    }
  }
  braid(silk,band,thread,4);
  box(silk,0,-12,8,6,11,2,collar);ball(silk,0,-12,9.5,2,3,1,rubber);
  const led=k.lit(0xf0381f).clone();
  ball(silk,0,-17,8.6,1.4,1.4,1,led);
  batch(silk);batch(staticArm);
  return (d,f)=>{
    const s=d.s;
    led.color.set(d.active?0xe74a25:0x341411);
    silk.rotation.z=-.15+(f.reducedMotion?0:Math.sin(d.t*2)*.012+(s.glassImpact||0)*.17*d.side);
  };
}

function sill(k){
  const {group,box,rod,ball,print,plane,braid,turned,hoop,drum,coat,cord,batch}=k;
  const latch=coat(0x806345,'steel'),strap=coat(0x561e1d,'cloth');
  const clip=k.page(132,52,16),tag=group(clip);
  const latchRoot=k.page(120,135,-9),bolt=group(latchRoot);
  box(bolt,0,0,0,10,23,4,latch);
  box(bolt,0,0,2.6,5.6,10,1,0x291a0f);
  const key=coat(0xffce6e,'steel').clone();
  key.emissive.set(0x894515);
  rod(bolt,[0,0,4],[17,0,4],1.1,key);
  box(bolt,5,-2,4,3,5,2,key);
  hoop(bolt,20,0,4,4,1.24,key);
  box(tag,0,-34,0,21,27,1.6,0x362920);
  plane(tag,0,-34,1,19,25,print(57,75,g=>{
    g.fillStyle='#ded2ad';g.fillRect(0,0,57,75);
    g.fillStyle='#9d302a';g.fillRect(0,0,57,13);
    g.font='bold 9px monospace';g.fillStyle='#e8dcb9';g.fillText('RIMBA FM',6,10);
    g.fillStyle='#223438';g.fillRect(10,15,37,40);
    g.fillStyle='#766759';g.beginPath();g.ellipse(28,56,16,12,0,pi,2*pi);g.fill();
    g.fillStyle='#bb906a';g.beginPath();g.ellipse(28,33,10,13,.04,0,tau);g.fill();
    g.fillStyle='#30221c';g.beginPath();g.ellipse(28,29,11,10,0,pi,2*pi);g.fill();
    g.fillRect(21,33,5,2);g.fillRect(30,33,5,2);g.fillRect(25,40,7,1);
    g.font='bold 13px monospace';g.fillText('WAWAN',9,68);
  },false));
  rod(tag,[-7,4,0],[0,-22,0],1.32,strap);
  rod(tag,[6,4,0],[0,-22,0],1.32,strap);
  box(tag,0,-21.5,1.3,5,3,2,latch);
  const cross=group(clip);
  for(let side of [-1,1])rod(cross,[7*side,-25,1.1],[-7*side,-39,1.1],.67,0x50120e);
  const cup=k.page(215,174,21),mug=group(cup);
  const amber=coat(0x95563a,'steel'),white=coat(0xcdc39d,'steel');
  turned(mug,[[0,0],[9,.1],[12,1.5],[12.6,18],[12.6,22],[11,22],[10,19],[0,18]],white);
  turned(mug,[[12.26,5],[12.44,8],[12.69,17]],amber);
  hoop(mug,14,12,0,6.9,1.97,white,17).scale.x=5.37;
  drum(mug,0,19.6,0,11,10.7,1.3,0x160d0a);
  for(let y of [4,16,20])hoop(mug,0,y,0,12.7,.6,0x291918).rotation.x=pi*.5;
  cord(mug,[[4,20,-1],[7,24,-3],[14,33,-6]],.82,latch);
  k.shade(mug,0,-.35,0,56,27,.94).rotation.x=-pi/2;
  plane(mug,0,10,12.6,14,6,print(56,24,g=>{
    g.fillStyle='#4b2718';g.fillRect(0,0,56,24);
    g.fillStyle='#e9ba72';g.font='bold 13px monospace';g.fillText('RIMBA',7,17);
  },false));
  const wisps=[];
  for(let j=0;j<4;j++){
    const w=group(cup,-4+2*j,19,0);
    const m=k.lit(0xc4b896,.26).clone();
    cord(w,[[0,0,0],[2,5,j],[1,9,4],[2-j*1.7,16,0]],.57,m,10);
    wisps.push({w,m});
  }
  batch(tag);batch(mug);
  return (d,f)=>{
    const s=d.s,impact=s.glassImpact||0;
    latchRoot.visible=s.boltUntil>d.t;
    latchRoot.scale.x=Math.abs(latchRoot.scale.x)*d.side;
    cross.visible=s.secretUnlocked||s.windowState==='knocking';
    clip.rotation.z=f.reducedMotion?0:Math.sin(d.t*1.32)*(s.windowState==='idle'?.046:.143)+d.side*impact*.74;
    clip.rotation.x=f.reducedMotion?0:impact*.24;
    mug.rotation.z=f.reducedMotion?0:-d.side*impact*.12;
    wisps.forEach(({w,m},i)=>{
      const age=f.reducedMotion?.35:(d.t*.45+i*.25)%1;
      m.opacity=.23*Math.sin(age*pi);
      w.position.y=19+age*19;
      w.rotation.z=(f.reducedMotion?0:.18*Math.sin(d.t+i))+(s.windowState==='knocking'?.54*d.side:0);
    });
  };
}

function receiver(k,film){
  const {group,box,ball,rod,hoop,drum,plane,print,coat,batch}=k;
  const bakelite=coat(0x251d19,'leather'),nickel=coat(0x9d856c,'steel'),rose=coat(0x833723,'teak');
  const steel=coat(0x54463e,'steel'),brass=coat(0xcb8843,'steel');
  const shell=k.page(120,180,61);
  // Preserve the exact active channel, CRT trace, VU reading and forbidden bands.
  film.pane(10,185,160,25,70);
  film.pane(174,185,56,25,70);
  film.pane(10,213,220,16,70);
  box(shell,0,-49,-8,239,96,28,bakelite);
  box(shell,0,-44,4,237,86,7,steel);
  for(const [x,y,w,h] of [[-30,-17,160,25],[82,-17,56,25],[0,-40,220,16]]){
    for(let side of [-1,1]){
      box(shell,x+side*(w*.5),y,8,1.4,h+2,6,nickel);
      box(shell,x,y+side*(h*.5+.2),8,w+1,1.35,6,nickel);
    }
  }
  for(let side of [-1,1]){
    box(shell,side*119,-44,1,6,90,27,rose);
    for(let i=0;i<4;i++){
      ball(shell,side*114,-7-22*i,8.2,1.65,1.65,1,nickel,7);
      box(shell,side*114,-7-22*i,9,2.72,.49,.5,bakelite).rotation.z=i*.45;
    }
  }
  box(shell,-63,-64,8,89,25,4,bakelite);
  for(let i=0;i<23;i++)box(shell,-104+3.74*i,-64,11,1.26,22,3,steel);
  plane(shell,-67,-68,12.67,64,9,print(135,18,g=>{
    g.fillStyle='#292321';g.fillRect(0,0,135,18);g.font='bold 11px monospace';
    g.fillStyle='#d5ae72';g.fillText('RIMBA  •  99.6 FM',8,14);
  }));
  const knobs=[];
  for(let i=0;i<4;i++){
    const x=i*29-2;
    hoop(shell,x,-60,10,8.9,1.6,nickel);
    const grip=k.page(120+x,241,76);
    drum(grip,0,0,0,7.79,8,5.7,bakelite,24).rotation.x=pi/2;
    drum(grip,0,0,3,6.4,6.9,1,steel,24).rotation.x=pi/2;
    box(grip,0,5.1,4,1.72,5.3,1,k.lit(0xf0b46d));
    for(let j=0;j<15;j++)box(grip,7.7*Math.cos(j*tau/15),7.7*Math.sin(j*tau/15),2,1.1,.67,2,bakelite).rotation.z=tau*j/15;
    batch(grip);
    knobs.push(grip);
    plane(shell,x,-74,9,24,7,print(57,15,g=>{
      g.fillStyle='#251b13';g.fillRect(0,0,57,15);
      g.fillStyle='#d7c8a7';g.font='bold 9px monospace';
      g.fillText(['CARI FM','LAMPU','SOROT','DARURAT'][i],5,11);
    },false));
  }
  // Jack field below the radio. Cloth cords hang by the two live sockets.
  for(let j=0;j<10;j++){
    const x=-94+21*j;
    hoop(shell,x,-88,7,3.61,1.37,nickel,12);
    drum(shell,x,-88,5,3.5,3.5,6,bakelite).rotation.x=pi*.5;
  }
  for(let i=0;i<3;i++){
    const x=-94+21*i,v=95-21*i;
    rod(shell,[x,-88,8],[x,-88,17],2.55,brass);
    rod(shell,[v,-88,8],[v,-88,17],2.55,brass);
    k.cord(shell,[[x,-88,17],[x,-95,25],[-26,-119+i*5,19],[v,-100,29],[v,-88,17]],
      1.82,i===1?0x722516:bakelite,28);
  }
  batch(shell);
  const glow=k.glow(null,-28,-23,92,178,53,0x26db88,.13);
  return d=>{
    const r=d.s;
    const values=[d.freq,+r.lightOn,+r.spotHeld,+(r.hijackState==='active')];
    for(let i=0;i<knobs.length;i++)knobs[i].rotation.z=(.5-values[i])*4.2;
    glow.material.color.set(d.onHijack?0xf13821:d.locked?0x26db88:0x629998);
  };
}

function archive(k){
  const {group,box,ball,drum,rod,hoop,plane,print,cord,coat,batch}=k;
  const black=coat(0x131214,'leather'),oak=coat(0x7c452e,'teak'),steel=coat(0x826e59,'steel');
  const brass=coat(0x937042,'steel'),silver=coat(0xb3b5ab,'steel'),paper=coat(0xdfc397,'cloth');
  const fixed=group(),rand=random(1320);
  const deck=group(fixed,183,-1,1);
  deck.rotation.y=-.18;
  box(deck,0,52,-4,97,114,71,oak);
  box(deck,0,52,29,93,108,9,steel);
  box(deck,0,69,34,90,62,2,black);
  box(deck,0,22,34,90,25,3,oak);
  const spools=[];
  for(let side of [-1,1]){
    const x=side*22;
    const disc=group(null,183+Math.cos(.18)*x-Math.sin(.18)*39,72,1+Math.sin(.18)*x+Math.cos(.18)*39);
    disc.rotation.y=-.18;
    const reel=group(disc);
    drum(reel,0,0,0,21,21,7,black,28).rotation.x=pi*.5;
    hoop(reel,0,0,3.8,20,.85,silver);
    hoop(reel,0,0,4.1,18.5,1.56,oak);
    drum(reel,0,0,4,8,8,1,silver).rotation.x=pi*.5;
    drum(reel,0,0,6,3,3,4,brass).rotation.x=pi*.5;
    for(let i=0;i<3;i++){
      const spoke=group(reel);
      spoke.rotation.z=i*tau/3;
      box(spoke,0,11.5,5,6.7,16,1.48,steel).rotation.z=.12;
      ball(spoke,0,12,6,1.4,2.4,1,black);
    }
    batch(reel);spools.push(reel);
    cord(deck,[[x*1.86,69,40],[x*1.71,53,40],[x,42,40],[0,42,40]],1,black);
    drum(deck,x,40,39,3,3,6,brass).rotation.x=pi*.5;
    box(deck,side*49,58,20,5,119,38,oak);
  }
  const red=k.lit(0xc1321e).clone();
  for(let i=0;i<7;i++){
    box(deck,i*10-30,21,39,9,14,8,i===0?red:i===4?black:paper);
    box(deck,i*10-30,21,44,6,2,.5,black);
  }
  plane(deck,0,104,35,72,7,print(134,16,g=>{
    g.fillStyle='#271918';g.fillRect(0,0,134,16);g.fillStyle='#ddc9a3';g.font='bold 11px monospace';
    g.fillText('ARSIP • JULI 1996',10,12);
  },false));
  // A monitor with a moving cone. The original station patch hangs above it.
  const boxLeft=group(fixed,-186,47,0);
  boxLeft.rotation.y=.11;
  box(boxLeft,0,0,0,98,105,68,oak);
  box(boxLeft,0,0,34,92,99,6,black);
  for(let corner of [-1,1]){
    ball(boxLeft,39*corner,44,38,2,2,1,brass,8);
    ball(boxLeft,39*corner,-44,38,2,2,1,brass,8);
    drum(boxLeft,23*corner,32,37,8,9,6,steel).rotation.x=pi*.5;
    ball(boxLeft,23*corner,32,39,6,6,3,black);
  }
  for(let i=0;i<3;i++)hoop(boxLeft,0,-10,38,34-i*2,1.67,i===0?brass:steel);
  const cone=group(null,-181.76,37,37.76);
  cone.rotation.y=.11;
  drum(cone,0,0,0,9,30,8,coat(0x353235,'cloth'),28).rotation.x=-pi*.5;
  ball(cone,0,0,3,10,10,5,black,14);
  const map=print(182,88,g=>{
    g.fillStyle='#d1b990';g.fillRect(0,0,182,88);g.fillStyle='#7d1718';
    g.font='bold 13px serif';g.fillText('POS SIARAN • BUKIT',14,19);
    g.strokeStyle='#815c46';
    for(let i=0;i<7;i++){
      g.beginPath();g.moveTo(8,51+i*4);
      for(let j=0;j<12;j++)g.lineTo(7+j*15,46+i*4+Math.sin(j*1.22+i*.24)*8);g.stroke();
    }
    g.fillStyle='#8f251a';g.beginPath();g.arc(97,47,4,0,tau);g.fill();
    g.fillStyle='#261117';g.font='bold 9px monospace';g.fillText('KLINIK',107,44);
  },false);
  const chart=group(fixed,-209,138,-57);
  chart.rotation.z=-.082;
  plane(chart,0,0,0,101,49,map);
  box(chart,11,23,.4,24,6,.5,paper);ball(chart,-38,19,0,2.5,2.5,2,0x631b17);
  // Rotary faders set into the desk either side. The level lamps follow the VU.
  const rows=[];
  for(let side of [-1,1]){
    const rack=group(fixed,side*178,-59,95);
    rack.rotation.y=-side*.29;
    box(rack,0,0,0,87,111,25,black);
    box(rack,0,0,13,83,105,6,coat(0x575455,'steel'));
    for(let i=0;i<6;i++){
      const x=i*12.7-32;
      box(rack,x,-9,17,3,51,2,black);
      box(rack,x,-24+rand()*36,19,10,9,6,i<4?paper:oak);
      drum(rack,x,36,18,4.5,5,8,steel).rotation.x=pi/2;
      box(rack,x,43,16,5,2,1,i<3?red:brass);
      for(let j=0;j<7;j++)box(rack,x+3,-33+j*7,16.4,2.7,1,1,black);
    }
    const bank=group(null,...rack.position.toArray());
    bank.rotation.y=rack.rotation.y;
    const bars=[];
    for(let j=0;j<8;j++){
      const m=k.lit(j<6?0x78c595:0xe35b39).clone();
      box(bank,j*8.5-30,24,16.8,6,2.8,1,m);bars.push(m);
    }
    rows.push(bars);
  }
  batch(fixed);
  let turn=0;
  return (d,f)=>{
    const s=d.s;
    red.color.set(d.active?0xe75834:0x4b291b);
    if(!f.reducedMotion)turn+=Math.min(f.dt,.08)*(s.activeCaller?2.23:s.lightOn?.62:.11);
    spools[0].rotation.z=turn;spools[1].rotation.z=turn*.86;
    cone.position.z=37.76+(f.reducedMotion?0:s.vuLevel*3.17);
    for(const bars of rows)for(let i=0;i<8;i++){
      const on=i<s.vuLevel*8;
      bars[i].color.set(on?(i<6?0x6ad49a:0xe55536):0x201916);
    }
  };
}

// A single wrist rig is driven by the original authored screen-space
// joints, including the exact winding, knuckle impact and scraping beats.
function knockingHand(k){
  const {group,ball,rod,link,coat,braid,batch}=k;
  const root=group(),palm=group(root);
  const bone=coat(0xb89e7c,'leather'),skin=coat(0x987758,'leather');
  const nail=coat(0x46251e),dirt=coat(0x3b211f);
  ball(palm,0,0,0,10.45,11.98,4.3,skin,14);
  ball(palm,-5,-1.8,1,5.2,8.8,3.7,bone);
  rod(palm,[0,-7,0],[2,-50,-12],6.92,skin,12.88,14);
  braid(palm,[
    [.34,[-8,2,4],[1,0,4.35],[6,-4,4]],
    [.51,[-7,-3,4],[1,4,4.26],[7,6,4]],
    [.47,[0,-7,4],[3,-15,4.9],[0,-28,4],[-5,-38,0]],
    [.29,[3,-16,4.9],[-1,-19,5.4],[-4,-26,4.6]]
  ],dirt);
  batch(palm);
  const digits=[];
  for(let i=0;i<5;i++){
    const first=rod(root,[0,0,0],[0,1,0],2.4,skin,2.1);
    const tip=rod(root,[0,0,0],[0,1,0],2.1,bone,1.56);
    const knuckle=ball(root,0,0,0,2.55,2.9,2.81,bone);
    const claw=ball(root,0,0,0,1.72,3.81,1.12,nail);
    digits.push((j)=>{
      const {x,y,u,v,a,b,flex,width}=j,z=2+flex*4;
      link(first,x,-y,1,u,-v,z);
      link(tip,u,-v,z,a,-b,2-flex*3);
      first.scale.x=first.scale.z=2.51*width;
      tip.scale.x=tip.scale.z=2.12*width;
      knuckle.position.set(u,-v,z);claw.position.set(a,-b,2.72-flex*3);
      claw.quaternion.copy(tip.quaternion);
    });
  }
  return d=>{
    const h=d.hand;
    if(!(root.visible=!!h))return;
    const z=-38-12*h.windup+8*h.knock;
    root.position.set(...k.project(h.x,h.y,z));
    const f=(1-z/k.depth)*(1+.16*h.knock)*(1-.43*h.hiddenFor);
    root.scale.set(h.side*f,f,f);
    root.rotation.z=h.side*(.31*h.windup-.14*h.knock+.12*h.scrape);
    h.joints.forEach((j,i)=>digits[i](j));
  };
}

global.SiaranSet=global.NightStage.create({build(env){
  const k=kit.make(env,360,495),film=panes(k);
  k.scene.background=new k.T.Color(0x050408);
  const room=lining(k,film),mic=boom(k),props=sill(k),radio=receiver(k,film);
  const tapes=archive(k),haunt=knockingHand(k);
  const ambient=k.ambient(0xe0ccc3,0x61361f,1);
  const moon=k.sun(97,105,-132,0x67abdd,.97);
  const pilot=k.bulb(null,0,137,43,0xe4472a,8800,170);
  const lamp=k.bulb(null,-125,101,106,0xffbd7a,43000,386);
  const beam=k.bulb(null,0,60,42,0xd0ecff,0,217);
  const vu=k.bulb(null,105,14,146,0x8ccbc5,10700,284);
  const darken=k.veil(.68);
  return {scene:k.scene,render(d,f){
    const s=d.s;
    const on=+s.lightOn;
    const lightning=f.lowFlash?0:s.lightningAlpha;
    film.from(d.film);
    k.view(f,f.reducedMotion?0:-d.px*1.86,f.reducedMotion?0:d.py);
    ambient.intensity=.22+.55*on+.7*d.dawn+.24*lightning;
    moon.intensity=.61+1.4*lightning+d.dawn*1.4;
    pilot.intensity=d.active?(s.hijackState==='active'?15000:6050):300;
    lamp.intensity=420+32800*on+14300*d.dawn;
    beam.position.x=d.beam;
    beam.intensity=s.spotHeld?16500:0;
    vu.intensity=on?9500:1100;
    room(d,f);mic(d,f);props(d,f);radio(d);tapes(d,f);haunt(d);
    darken(clamp(s.darkBlind,0,.84),0,d.panic);
    k.show();
  }};
}});
})(window);
