/* Pasar Kliwon. Objects left in pawn hang above the visitor's chair.
 * The paper, the wager knot and the revealed slips still use the same
 * lettering and deal rules as the canvas edition. */
(function (global) {
'use strict';
const kit=global.RitualWorks;
if(!kit||!global.NightStage)return;
const {clamp,random,head,votive}=kit,pi=Math.PI;

function pendopo(k) {
  const {group,box,plane,lit,coat,ball,rod,braid,print,shade,glow,hoop,batch}=k;
  const timber=coat(0x824220,'teak'), iron=coat(0x4c4438,'steel');
  const gold=coat(0xb68136,'steel'),grain=coat(0x592a19,'teak');
  const set=group(),rand=random(1841);
  // Broken clerestory. Moonlight is interrupted by a person passing
  // behind one shutter, always on the side mentioned by its owner.
  box(set,0,95,-256,1210,410,9,coat(0x211c17,'cloth'));
  box(set,0,-116,-198,1140,9,690,grain);
  const watchers=[],screens=[];
  for(const side of [-1,1]){
    const wall=group(set,side*119,71,-158);
    box(wall,0,24,-23,105,213,8,0x170e09);
    const lattice=lit(0x724432).clone();screens.push(lattice);
    plane(wall,0,29,-18,79,149,lattice);
    const watcher=group(null,side*119,96,-167);
    watchers.push(watcher);
    ball(watcher,0,9,0,11,15,10,lit(0x080607)).rotation.z=side*.2;
    ball(watcher,0,-34,0,21,38,8,lit(0x0d0907));
    for(let x=-36;x<=36;x+=9)box(wall,x,24,0,4.1,156,4,grain);
    for(const y of [-31,28,79,99])box(wall,0,y,3,84,4.2,6,timber);
    for(let i=-3;i<=3;i++)for(const y of [-19,91]){
      const key=box(wall,i*10,y,4,6.1,6.1,3,gold);
      key.rotation.z=pi/4;
    }
    const arches=[];
    for(let post=-1;post<=1;post+=2){
      box(wall,post*41,28,1,11,224,11,timber);
      for(let j=0;j<11;j++){
        const x=post*41,y=j*13-40;
        arches.push([.87,[x-1,y,7],[x+3,y+6,7],[x,y+11,7],[x-3,y+5,7],[x-1,y,7]]);
      }
    }
    braid(wall,arches,gold);
    for(let n=0;n<5;n++){
      const rack=group(set,side*(213+n*99),-21,-114+n*9);
      // Recesses, cupboard doors, old applications still wound in red thread.
      box(rack,0,95,-9,94,201,15,grain);
      for(let j=0;j<5;j++){
        box(rack,0,25+j*35,9,97,4,53,timber);
        for(let i=0;i<10;i++){
          const h=12+rand()*17,x=-42+i*9;
          const book=box(rack,x,27+j*35+h*.5,16,7.8,h,21,i%4===0?grain:i%3===0?0x9c7442:0x493b2c);
          book.rotation.z=(rand()-.5)*.15;
          box(rack,x,31+j*35,26.8,6,1.84,.45,j%2?0xad8856:0x843428);
        }
        box(rack,0,39+j*35,-13,94,28,4,0x180e09);
      }
      box(rack,side*48,100,20,9,222,29,timber);
      box(rack,0,213,5,100,7,38,gold);
      box(rack,0,231,-15,93,26,7,lit(0x312d26));
      for(let n=-4;n<=4;n++)box(rack,n*11,231,-4,3,26,7,grain);
    }
    // Outer posts and the old hanging oil lanterns frame a wide screen.
    for(let level=0;level<3;level++){
      const x=side*(202+level*124),z=2+level*36;
      box(set,x,54,z-36,18,374,20,timber);
      for(const y of [45,135,183])box(set,x,y,z-36,23,6,26,gold);
      rod(set,[x,133,z-36],[x-side*44,183,z-36],6,grain,7,6);
      const lx=x+side*47;
      rod(set,[lx,198,z],[lx,126,z],1.1,iron);
      ball(set,lx,106,z,17,22,17,lit(level===0?0xaf5720:0x8e4322));
      for(let y=-15;y<=15;y+=5) {
        const r=Math.sqrt(1-(y/22)**2)*17;
        hoop(set,lx,106+y,z,r,.78,grain,16).rotation.x=pi/2;
      }
      box(set,lx,86,z,22,4,22,iron);box(set,lx,126,z,22,4,22,iron);
      glow(set,lx,106,z+16,106,125,0xff7424,.47);
    }
    // Narrow pinned bamboo shades on both sides of the deep doorway.
    for(let i=0;i<9;i++){
      const plank=box(set,side*(13+i*7),97,-192,6.4,202,7,grain);
      plank.rotation.y=side*.16;
    }
    box(set,side*61,67,-169,4.5,212,16,timber);
  }
  for(let i=0;i<6;i++)box(set,0,200+i*32,-222+i*81,1140,8,17,timber);
  box(set,0,183,-100,432,13,15,grain);
  box(set,0,173,-100,320,3,18,gold);
  const panel=print(210,41,(g,w,h)=>{
    g.fillStyle='#291208';g.fillRect(0,0,w,h);g.strokeStyle='#956338';g.lineWidth=2;
    g.strokeRect(3,3,w-6,h-6);g.fillStyle='#efc382';
    g.font='bold 18px Georgia';g.textAlign='center';g.fillText('P A S A R   K L I W O N',w/2,27);
  },false);
  plane(set,0,163,-135,119,23,panel);
  // The auction numbers match the four objects caught in the opening light.
  const tags=[];
  for(const [i,x] of [-112,-81,81,112].entries()){
    const tag=group(null,x,177,-69);
    const wire=coat(0xb69869,'cloth');
    rod(tag,[-3,0,0],[0,-31,0],.52,wire);
    rod(tag,[2,0,0],[0,-31,0],.52,wire);
    const label=print(44,32,(g,w,h)=>{
      g.fillStyle='#a77d49';g.fillRect(0,0,w,h);g.strokeStyle='#451e0d';g.strokeRect(2,2,w-4,h-4);
      g.font='bold 24px monospace';g.textAlign='center';g.fillStyle='#34170e';g.fillText('0'+(i+1),22,24);
    });
    plane(tag,0,-18,1,15,11,label);
    const shine=lit(0x76542f).clone();
    hoop(tag,0,-34,0,5,1.29,shine);
    if(i%2){
      box(tag,0,-44,0,2,12,2,shine);
      box(tag,2,-48,0,4,2,1.5,shine);
    }else ball(tag,0,-40,0,2.6,3,2.5,0x901b13);
    tags.push({tag,shine});
  }
  batch(set);
  const chairs=[];
  for(const side of [-1,1]){
    const stand=group(null,side*112,28,-108);
    stand.rotation.y=-side*.42;
    const frame=group(stand);
    box(frame,0,2,-2,55,7,15,timber);box(frame,0,85,-2,55,9,13,timber);
    box(frame,0,48,-3,55,5,8,grain);
    for(let i=-2;i<=2;i++){
      const x=11*i;
      box(frame,x,40,0,4.4,89,6,timber);
      ball(frame,x,59,1,4.6,12,4,gold);
      ball(frame,x,59,4,2,9,1.6,grain);
      for(const y of [35,39,74,77])box(frame,x,y,2,7,2,5,gold);
    }
    const tenant=group(stand,0,0,16);
    ball(tenant,0,6,0,21,29,15,0x140b09);
    ball(tenant,-5,37,5,12,16,11,0x211512);
    rod(tenant,[-8,22,7],[15,0,27],6,0x34231e,5);
    const hand=ball(tenant,15,0,29,5,9,3,0x995c3d);
    const signal=lit(0x725038).clone();
    for(let j=0;j<4;j++)rod(tenant,[12+j*2,1,28],[10+j*3,14-Math.abs(j-2),29],1.2,signal);
    batch(frame);batch(tenant);chairs.push({side,stand,tenant,signal});
  }
  const far=group();
  for(const side of [-1,1])box(far,side*46,45,-140,7,142,7,timber);
  for(let j=0;j<3;j++)box(far,0,54+j*26,-141,97,7,7,timber);
  batch(far);
  return function play(s,t,draft){
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      const crossing=s.testimony?i===s.testimony.tell:i&&s.askedThisDeal;
      watchers[i].visible=!!crossing;
      watchers[i].position.x=side*119+Math.sin(t*.85)*23;
      screens[i].color.setHex(crossing?0x99523c:0x673c29);
      const ch=chairs[i],p=s.chairs?.fill?.[i]||0;
      ch.tenant.visible=p>.02;
      ch.stand.position.x=side*(112-p*6);
      ch.tenant.position.y=-35+p*47;
      ch.tenant.rotation.z=side*.08+Math.sin(t*.85+i)*.035;
      ch.signal.color.setHex(s.chairs?.side===i?0xf9cd99:0x886142);
    }
    const lost=s.playerMaxCandles+s.entityMaxCandles-s.playerCandles-s.entityCandles;
    tags.forEach(({tag,shine},i)=>{
      const claimed=s.askedThisDeal&&i===Math.min(3,lost);
      tag.rotation.z=Math.sin(t*2.16+i)*(.05+draft*.35)+(claimed?.21:0);
      shine.color.setHex(claimed?0xf7d479:0x9d6b35);
    });
  };
}

function dealer(k) {
  const {group,box,plane,ball,lit,coat,drum,rod,link,hoop,braid,print,glow,batch}=k;
  const torso=group(null,0,33,-90);
  const skin=coat(0xa37752).clone();
  const dress=print(144,118,(g,w,h)=>{
    g.fillStyle='#3c211a';g.fillRect(0,0,w,h);
    for(let i=0;i<13;i++)for(let j=0;j<12;j++){
      g.save();g.translate(i*12+(j%2)*6,j*11);
      g.rotate(pi*.23);g.lineWidth=1;g.strokeStyle='#9d6331';g.strokeRect(-3.3,-3.3,6.6,6.6);
      g.fillStyle='#d0a050';g.fillRect(-.85,-.85,1.7,1.7);g.restore();
    }
  },false);
  ball(torso,0,4,0,42,35,19,dress,22);
  const neck=drum(null,0,0,0,8.4,11.1,1,skin);
  const trim=coat(0xa6763a,'steel');
  const pendant=group(torso);
  for(let i=-2;i<=2;i++){
    const leaf=ball(pendant,i*2.7,18+Math.abs(i)*1.3,17.9,1.7,4.5,1.52,trim);
    leaf.rotation.z=-i*.4;
    ball(pendant,i*2.7,18+Math.abs(i)*1.3,19.32,.78,1.8,.71,0x4c1d15).rotation.z=-i*.4;
  }
  batch(pendant);
  ball(torso,0,21,17,4,6,1.3,coat(0xc59642,'steel'));
  const line=[];
  for(let s of [-1,1]){
    ball(torso,s*35,15,-1,15,12,13,dress);
    for(let i=0;i<3;i++)line.push([.81, [s*(25-i*3),24,7],[s*(19-i*2),21,15],[s*3,13-i*3,20]]);
  }
  braid(torso,line,0xb9803d);
  const hands=[];
  for(const side of [-1,1]){
    const arm=drum(null,0,0,0,9,13,1,dress);
    const fore=drum(null,0,0,0,6,9,1,dress);
    const hand=group();
    const band=lit(0xff5b35).clone();
    ball(hand,0,4,-2,8.9,4.6,10.4,skin);
    hoop(hand,0,5,-7,7,.97,band).scale.y=.7;
    if(side>0)ball(hand,3,10,-7,2.1,2.3,2.3,coat(0xe7c469,'steel'));
    const digits=[];
    for(let j=0;j<4;j++){
      const f=group(hand,(j-1.5)*3.9,3.6,3);
      const length=[9,13,14,10][side>0?3-j:j];
      rod(f,[0,0,0],[0,1.6,length*.48],1.94,skin,1.7);
      rod(f,[0,1.6,length*.48],[0,-.6,length],1.78,skin,1.34);
      ball(f,0,-.34,length,1.41,1.39,1.85,0xb3936a);
      ball(f,0,.68,length-.65,1.12,.41,1.93,0x28170e);
      k.weld(f);
      digits.push(f);
    }
    rod(hand,[-side*6,2,-4],[-side*12,2,4],2.3,skin,2);
    ball(hand,-side*12,2,5,1.9,1.7,3.4,skin);
    k.weld(hand);
    hands.push({side,arm,fore,band,hand,digits});
  }
  k.weld(torso);
  const skulls={};
  const thread=group();
  for(let i=-1;i<=1;i++)rod(thread,[i*3,0,0],[i*4,-22,4],.55,0x731910);
  const peeker=group();
  ball(peeker,0,0,0,24,32,22,lit(0x090604));
  ball(peeker,0,-69,0,36,51,18,lit(0x080505));
  const peekerEyes=lit(0xeead7d);
  for(let d of [-1,1])ball(peeker,d*9,-3,21,2,1.3,.6,peekerEyes);
  return (s,t,kind,still)=>{
    if(!skulls[kind]){
      const h=head(k,null,kind,43);
      const locks=[], strands=[],rand=random(811);
      // Strands cling to the cheeks. In the second round they drape down
      // the front of the kebaya, long before the chair moves.
      for(let i=0;i<63;i++){
        const side=i%2?1:-1;
        const u=rand(),v=rand(),drop=(kind==='old_woman'?28:kind==='shadow'?10:46)+rand()*21;
        const x=side*(8+12*u);
        const path=[.36+rand()*.91,[x*.2,23+v*3,-2],[x*.86,20,11+v*3],
          [side*(11+7*u),6,11+(1-u)*5],[side*(14+10*u),-10,11+v*8],
          [side*(15+12*u),-drop*.78,18+v*11],[side*(18+18*u),-drop,21+v*12]];
        (i%7===0?strands:locks).push(path);
      }
      braid(h.root,locks,coat(0x130e0e,'cloth'));
      braid(h.root,strands,coat(kind==='old_woman'?0x867264:0x2c241e,'cloth'));
      const ornament=group(h.root);
      if(kind==='old_woman'){
        // A brass pin anchors Ratri's greying bun. Little coins sway in
        // the light when she turns her head to consider the wager.
        ball(ornament,-5,19,-14,16,11,13,coat(0x332821,'cloth'),15);
        rod(ornament,[-25,25,-5],[16,13,-16],.91,trim);
        for(let j=0;j<4;j++){
          ball(ornament,-24+j,24-j,-4,1.69,1.48,1.65,trim);
          rod(ornament,[-24+j,24-j,-4],[-23+j,19-j*3,-3],.24,trim);
          hoop(ornament,-23+j,19-j*3,-3,1.51,.56,trim,12);
        }
      }else if(kind==='kuntilanak'){
        const petals=coat(0xe1d4ac,'cloth');
        const fringe=[];
        for(let j=0;j<23;j++){
          const off=rand()*11;
          fringe.push([.24+rand()*.49,[11-off,23,-3],[5-off,17,13],[-3-off,7,18],
            [-7-off,-8,20],[-12-off,-24,18],[-11-off,-50,19+off]]);
        }
        braid(ornament,fringe,coat(0x100d0d,'cloth'));
        for(let j=0;j<9;j++){
          const flower=group(ornament,14+Math.sin(j*.47)*3,21-j*5,12+Math.cos(j*.75)*2);
          for(let i=0;i<5;i++){
            const a=i*pi*.4;
            ball(flower,Math.sin(a)*1.64,Math.cos(a)*1.64,0,1.25,1.89,.72,petals,6).rotation.z=-a;
          }
          ball(flower,0,0,.5,1.17,1.17,.71,trim,6);
        }
      }else{
        // Four lengths of faded twine seal the mouth of the last visitor.
        const wrap=coat(0x613d29,'weave');
        for(let i=0;i<3;i++){
          const sash=hoop(ornament,0,10+i*3,1,19.1,2.68,wrap);
          sash.rotation.x=pi*.48;sash.rotation.y=.17-i*.064;
        }
        for(let side of [-1,1]){
          const knot=ball(ornament,side*5,17,17,8,4,6,wrap);
          knot.rotation.z=side*.74;
        }
        const binds=[];
        for(let i=0;i<4;i++){
          const x=i*2.86-5;
          binds.push([.39,[x,-7,17.8],[x+.77,-12,19.9],[x-.84,-15,17.9],[x-.38,-21-i*2,15]]);
        }
        braid(ornament,binds,0x921f12);
      }
      batch(ornament);
      skulls[kind]=h;
    }
    for(const key in skulls)skulls[key].root.visible=key===kind;
    const h=skulls[kind],lean=s.answerPose||0,pivot=s.shoulderPose||0,prox=s.entityProximity;
    const lunge=s.entityLunge||0;
    const hurt=still?0:Math.sin(s.entityHurt*8)*s.entityHurt;
    const inhale=Math.sin(t*1.6)*1.65;
    const scale=1.29+prox*.13;
    torso.position.x=pivot*6+lean*8;
    torso.position.y=32+inhale*.6;
    torso.rotation.z=-.092*pivot-.1*lean;
    skin.color.set(kind==='old_woman'?0x9a7253:kind==='kuntilanak'?0xb0a592:0x4a4241);
    dress.color.set(kind==='old_woman'?0xf5d9b1:kind==='kuntilanak'?0xa3c5d9:0x736b6a);
    h.root.position.set(lean*14+hurt*9+pivot*8,100+inhale-prox*16-lunge*5,-108+prox*66+lunge*42);
    link(neck,torso.position.x,torso.position.y+24,-90,
      h.root.position.x,h.root.position.y-14,h.root.position.z-5);
    h.root.rotation.set(.22+prox*.11-hurt*.16,-lean*.37-pivot*.18+Math.sin(t*.55)*.035,-s.entityTilt-lean*.16);
    h.root.scale.setScalar(scale);
    h.animate(.06+lunge*.76+s.entityHurt*.35+(s.testimony?Math.abs(Math.sin(t*10))*.19:0),
      kind==='shadow'?0:Math.max(0,Math.sin(t*1.25)*80-79),
      pivot*.63-lean-s.lookX*.35,s.entityAngryGlow);
    thread.visible=!!s.surgeOwed;
    thread.position.copy(h.root.position);
    thread.position.y-=14;thread.position.z+=24;
    thread.rotation.z=Math.sin(t*3)*.13;
    for(const {side,arm,fore,band,hand,digits} of hands){
      const reach=Math.max(0,side*(s.reachPose||0));
      const poised=s.intent&&side===(s.intent.target==='player'?-1:1);
      const tremor=poised&&!s.intent.certain?Math.sin(t*29)*2:0;
      const forward=(s.reading?.style==='nekat'&&side<0)||(s.reading?.style==='hati-hati'&&side>0);
      const x=side*(66-lunge*12-reach*11)+tremor;
      const y=36.9-lunge*6-reach*9-tremor-(forward?5:0),z=-57+lunge*9+reach*10;
      link(arm,torso.position.x+side*34,torso.position.y+16,-86,side*55,35,-87);
      link(fore,side*55,35,-87,x,y+5,z-6);
      hand.position.set(x,y,z);hand.rotation.y=-side*.2+reach*.12;
      hand.rotation.x=-.08-(poised?.17:0);
      band.color.setHex(side<0?poised?0xff652f:0x7c2116:poised?0xffefca:0x786757);
      for(let j=0;j<4;j++){
        const tap=j===(side<0?2:1)?Math.sin(s.fingerTapAnim*pi)*.38:0;
        digits[j].rotation.x=.17-tap-(poised?Math.max(0,Math.sin(t*5.5-j*.7))*.25:0);
        digits[j].rotation.y=(j-1.5)*.08+Math.sin(t*2+j)*.035;
      }
    }
    peeker.visible=s.peekerAlpha>.04;
    peeker.position.set(s.peekerSide*(140-s.peekerAlpha*52),65,76);
    peeker.rotation.z=s.peekerSide*.4;
  };
}

function doll(k,table) {
  const {group,box,rod,braid,shade,coat,ball,drum,plane,batch,link}=k;
  const bamboo=coat(0xb9833c,'teak'),twine=0xc8ac7c,root=table.place(110,213,1);
  const shadeMark=shade(table.root,0,0,1.29,53,19);
  const figure=group(root),arms=group(figure);
  rod(figure,[0,-1,0],[0,33,1],1.53,bamboo,1.44);
  rod(arms,[-16,0,0],[16,0,0],1.74,bamboo);
  for(let j=-13;j<=13;j+=6.5){
    rod(arms,[j-.6,0,0],[j+.6,0,0],1.88,0x562d14);
  }
  arms.position.y=20;
  const batik=drum(figure,0,12,0,9.5,12.6,16,coat(0x543121,'cloth'),10);
  batik.scale.z*=.28;
  for(let side of [-1,1]){
    for(let j=0;j<3;j++){
      rod(figure,[side*(7-j),20,2.25],[-side*(3+j),5,4],.46,twine);
      box(figure,side*(6+j),9+j*4,3.3,1.5,1.5,.4,0xcea458).rotation.z=pi/4;
    }
  }
  for(let j=0;j<8;j++)ball(arms,8+Math.sin(j)*1.25,-j*1.7,3.5,1.38,1.6,1.46,j%2?0xc6b370:0xfae5ac,6);
  const shell=group(arms,0,12,0);
  ball(shell,0,0,0,8.3,9.5,8,coat(0x724329,'teak'),20);
  const locks=[];
  for(let j=0;j<19;j++){
    let side=j%2?1:-1;
    locks.push([.42,[0,8,-1],[side*5,7.5,1],[side*(7+j%3),-2,3],[side*(6+j%5),-11-(j%9),Math.sin(j*1.9)*5]]);
  }
  braid(shell,locks,0x160e0d);
  for(let i=0;i<4;i++){
    const band=drum(shell,0,1+i*1.5,0,8.41-i*.4,8.57-i*.4,2.3,coat(i%2?0xdfcaa0:0xb9a681,'cloth'),20);
    band.rotation.z=i%2?.14:-.09;
  }
  const jaw=ball(shell,0,-3,7.68,3.4,.7,.54,0x120506);
  const stitches=group(shell,0,-3,8.21);
  for(let i=-1;i<=1;i++)rod(stitches,[i*2,-3,0],[i*2.4,2.7,0],.26,0xd9c39a);
  const hooks=[];
  for(const s of [-1,1]){
    const grip=group(root);
    ball(grip,0,0,0,5,7,4.7,0x3a2418);
    const digits=[];
    for(let i=0;i<4;i++){
      const f=group(grip,0,-3+i*2,1);
      rod(f,[0,0,0],[-s*6,4,2],1.29,0x8d694e);
      rod(f,[-s*6,4,2],[-s*10,-1,4],1.04,0xab8264);
      ball(f,-s*10,-1,4,1.2,1.4,1.12,0x21110c,6);
      k.weld(f);
      digits.push(f);
    }
    hooks.push({s,grip,digits});
  }
  k.weld(figure);k.weld(arms);k.weld(shell,jaw);batch(stitches);
  return (s,t,draft,still)=>{
    const e=s.holdEvent,force=e?.kind==='surge'?clamp(e.elapsed*1.45)*(1-clamp(e.progress)):0;
    const xyz=table.uv(s.dollX,s.dollY+8);
    root.position.set(xyz[0],xyz[1],1.55);
    root.scale.setScalar(xyz[2]);
    figure.rotation.x=.22+force*.24;
    figure.rotation.z=still?0:-s.dollTilt+Math.sin(t*2.1)*.03+Math.sin(t*24)*force*.08;
    arms.rotation.y=still?0:Math.sin(t*.91)*.17;
    shell.position.y=11+force*5.8;
    shell.rotation.z=.13-force*.54+(s.surgeOwed?Math.sin(Math.floor(t*6)*6.93)*.24:Math.sin(t*1.8)*.056);
    jaw.scale.y=.7+force*2.84;stitches.visible=force>.25;
    shadeMark.position.set(xyz[0]+11+draft*9,xyz[1]-1,1.26);
    shadeMark.rotation.z=-.2;
    for(const {s:side,grip,digits} of hooks){
      grip.visible=force>.05;
      grip.position.set(side*(33-force*10),9+force*12,-3);
      grip.rotation.z=side*(.3-force*.6);
      for(let i=0;i<4;i++)digits[i].rotation.z=side*.5*clamp(2*force-i*.25);
    }
  };
}

function altar(k) {
  const {group,box,ball,plane,coat,lit,rod,braid,shade,drum,tilt,panel,turned,glow,batch}=k;
  const table=tilt(205,0,.83),root=table.root;
  const stand=group(root);
  const far=table.uv(120,151)[1];
  const teak=coat(0x80472b,'teak'),dark=coat(0x582914,'teak'),rim=coat(0xae6a31,'steel');
  for(let i=-3;i<=3;i++) {
    box(stand,i*37,far-176,-6,36.5,352,12,Math.abs(i)%2?dark:teak);
    for(const y of [far-7,far-172])ball(stand,i*37,y,0,1.28,1.28,.49,rim,6);
  }
  box(stand,0,far-2,1,257,5,3,dark);
  box(stand,0,far-4,1.2,257,1.5,2,rim);
  for(const side of [-1,1]){
    box(stand,side*126,far-176,1,4,352,3,dark);
    const shelf=group(stand,side*208,far-136,-34);
    box(shelf,0,0,0,129,273,8,dark);
    for(let i=0;i<7;i++){
      const book=group(shelf,17-25*(i%2),87-33*i,11);
      book.rotation.z=side*(.15+Math.sin(i*4)*.38);
      box(book,0,0,0,52,27,14,0x482724);
      box(book,0,0,0,50,25,10,0xb08859);
      box(book,0,0,7.6,11,17,1,0xc5a46c);
      for(let j=-1;j<=1;j++)box(book,0,j*4,8.5,8,1,1,0x472314);
      box(book,17,0,0,3,28,15,0x9c612f);
    }
    const jar=table.place(120+side*156,193,-26);
    turned(jar,[[1,0],[15,1],[18,15],[21,27],[11,36],[11,43],[13,44],[13,47],[10,48],[9,38]],coat(0x365251,'steel'));
    for(let j=0;j<5;j++)rod(jar,[0,40,0],[Math.sin(j*11)*21,70+Math.sin(j)*19,Math.cos(j*6)*4],.64,teak);
  }
  batch(stand);
  // Paper is a live ink texture attached to the sloping top, not a HUD.
  const left=table.uv(37,204),right=table.uv(183,204);
  const top=table.uv(120,169),bottom=table.uv(120,240);
  const sheet=panel(root,(left[0]+right[0])/2,(top[1]+bottom[1])/2,.93,146,71,3);
  sheet.o.scale.set(right[0]-left[0],top[1]-bottom[1],1);
  sheet.m.transparent=false;sheet.m.alphaTest=.06;sheet.m.depthWrite=true;
  sheet.m.color.setScalar(1.95);
  const dollPose=doll(k,table);
  const deck=table.place(194,234,1),stack=group(deck);
  // Instances are inserted from the table up. Drawing a smaller deck
  // shortens each of the three buffers without rebuilding any geometry.
  const bamboo=coat(0xbe8650,'teak');
  const twine=coat(0x752017,'cloth');
  for(let i=0;i<8;i++){
    const g=group(stack,0,i*2.84+.9,0);
    g.rotation.y=.025*Math.sin(i*18);
    box(g,0,0,0,23,2.57,16,bamboo);
    for(let s of [-1,1])box(g,7*s,0,0,2.4,2.9,16.7,twine);
    box(g,0,1.4,0,4.3,.55,4.3,0x98210d).rotation.y=pi/4;
  }
  batch(stack);
  const slips=stack.children.filter(o=>o.isInstancedMesh);
  const clue=glow(deck,0,22,0,49,49,0xff6a16,0);
  const incense=table.place(29,230,1);
  turned(incense,[[1,0],[8,0],[7,2],[4,3],[4,5],[10,7],[11,13],[9,14],[8,12],[0,11]],rim);
  for(let p=0;p<14;p++)ball(incense,Math.sin(p*11)*5,12.6,Math.cos(p*11)*6,1.4,1.58,1.2,p%4===1?lit(0xe24b13):0x221312,6);
  for(let p=-1;p<=1;p++){
    rod(incense,[p*3,13,0],[p*6,28,0],.59,0x89381e);
    ball(incense,p*6,28,0,.7,1,.6,lit(0xff7729),6);
  }
  const coal=glow(incense,0,15,0,41,36,0xff7825,.32);
  const flowers=table.place(45,248,1);
  for(let i=0;i<11;i++){
    const x=Math.sin(i*13)*13,z=Math.cos(i*27)*9;
    for(let j=0;j<4;j++)ball(flowers,x+Math.cos(j*pi/2)*1.4,1.2,z+Math.sin(j*pi/2)*1.4,1.55,1,1.85,0xe8cf88,6);
    ball(flowers,x,2,z,1.3,1.1,1.45,0xad7e28,6);
  }
  braid(flowers,[[.68,[-15,0,-25],[18,0,-4],[7,2,6],[-3,1,4],[14,1,14],[45,1,8]]],0x97231b,28);
  batch(flowers);batch(incense);
  const candles=[];
  for(let row=0;row<2;row++)for(let j=0;j<4;j++){
    const mount=table.place(120,205,.75);
    const under=shade(root,0,0,.85,25,61,.72);
    const candle=votive(k,mount,!row,true);
    const pledge=drum(mount,0,9,0,3.23,3.23,2.3,lit(0xf05322));
    candles.push({row,j,candle,mount,under,pledge});
  }
  let oldSheet;
  return (d,t,level,still)=>{
    const s=d.s,draft=d.draft, count=s.phase==='start'?4:s.deck.length;
    const base=s.phase==='dismiss_ritual'?'dismiss':'plain';
    if(base!==oldSheet||s.dollActiveLetter||base==='dismiss'){
      sheet.draw(d.paper);oldSheet=s.dollActiveLetter?'active':base;
    }
    sheet.m.color.setScalar(.84+1.81*level+(s.dollActiveLetter?.length?.32:0));
    dollPose(s,t,draft,still);
    stack.visible=count>0;
    for(const part of slips)part.count=Math.min(count,8)*(part.instanceMatrix.count/8);
    clue.visible=!!(count&&s.phase!=='start'&&(s.playerPeek||s.mantraActive));
    clue.position.y=Math.min(count,8)*2.84+4;
    clue.material.color.setHex(s.playerPeek?s.playerPeek==='kutukan'?0xf82217:0x72ffdb:0xe37a2e);
    clue.material.opacity=.74+.21*Math.sin(t*8);
    coal.material.opacity=.35+Math.sin(t*5)*.09+clamp(s.incenseFx)*.39;
    for(const {row,j,candle,mount,under,pledge} of candles){
      const max=row?s.playerMaxCandles:s.entityMaxCandles, lit=row?s.playerCandles:s.entityCandles;
      mount.visible=under.visible=j<max;
      if(j>=max)continue;
      const {x,y}=d.candlePos(row?'player':'entity',j,max);
      const [u,v,scale]=table.uv(x,y+2);
      mount.position.set(u,v,.85);mount.scale.setScalar(scale);
      const wind=draft*5.8+(s.mantraActive?-.58:0);
      under.position.set(u*1.08+draft*8,v-15,.84);under.rotation.z=-u*.006;
      pledge.visible=!!row&&j===lit-1&&!!s.wager&&!s.wager.result;
      candle.burn(t+j*1.1+row,j<lit,row?29:21,wind,1-draft*.37,draft>.35);
    }
  };
}

global.JelangkungSet=global.NightStage.create({
  build(env) {
    const k=kit.make(env,360,510);
    const room=pendopo(k),guest=dealer(k),dress=altar(k),ink=k.glass(298,2);
    const skylight=k.ambient(0xdbc4c0,0xb46437,.38);
    k.sun(70,116,-218,0x79a9c8,1.48);
    const face=k.bulb(null,-92,64,-9,0xffb585,19600,385);
    const near=k.bulb(null,11,8,123,0xffbc69,35600,371);
    const darken=k.veil(.61);
    return {scene:k.scene,render(d,frame){
      const s=d.s,still=frame.reducedMotion,t=still?0:s.time;
      const level=(s.playerCandles+s.entityCandles)/Math.max(1,s.playerMaxCandles+s.entityMaxCandles);
      const fl=frame.lowFlash?1:.96+.045*Math.cos(t*15)+.044*Math.sin(t*23);
      near.intensity=(22000+17500*s.playerCandles/s.playerMaxCandles)*fl;
      face.intensity=(7800+14200*level+6500*s.entityAngryGlow)*fl;
      near.color.setHex(d.draft>.35?0xadcfff:0xffb963);
      skylight.intensity=.19+level*.14;
      room(s,t,d.draft);guest(s,t,d.kind,still);dress(d,t,level,still);
      ink.draw(d.effects);
      darken(clamp(s.darkBlind*.84,0,.96),0,clamp(d.draft,.0,.65));
      k.view(frame,still?0:s.lookX*17,still?0:Math.sin(t*.68)*1.4);
      k.show();
    }};
  }
});
})(window);
