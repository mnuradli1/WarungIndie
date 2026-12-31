// Root coordinates are relative to the mat. Positive x points at the opponent.
// The opponent's rig is mirrored only when painted. All phases use the song clock.
import {callAt,catchDelay,counterDelay} from './duel.mjs';

const ramp=(t,a,b)=>curve((t-a)/(b-a));
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const planted=[-73,-17];
const toe=[73,-16];
function step(from,to,u,h=19){
  // The sole leaves the floor before horizontal travel and lands after it.
  const p=point(from,to,ramp(u,.08,.92));
  p[1]-=h*Math.sin(Math.PI*clamp(u));
  return p
}
export function motion(duel,hero,t) {
  const old=duel.last, future=duel.current;
  const fake=future?.fakeAt!=null&&t>=future.fakeAt&&t<future.wind;
  const live=future && (fake||t>=future.wind)?future:null;
  const n=live||old;
  const age=t-(n?.hit??100),resolved=n?.result!=null;
  const reaction=t-(n?.time??100);
  const manual=!!n?.manual,move=fake?n.fake:n?.move,wave=duel.wave;
  const body=hero?0:wave+1;
  const ok=n && (n.result==='perfect'||n.result==='ok'||n.input===n.move);
  const def=!!ok;
  const miss=n?.result==='miss', perfect=n?.result==='perfect';
  const lastAge=old?t-old.hit:99;
  const tossStart=old?.manual?(old?.tossAt??-1):(old?.time??-1);
  const toss=hero&&(old?.manual?old.tossAt!=null:old?.result==='perfect')&&t>tossStart&&t<old.catchAt ?
    (t-tossStart)/(old.catchAt-tossStart):0;
  const final=!!n?.final && (hero?duel.end==='lost':def&&(!manual||n.landed));
  const stage=t-(n?.wind??100);
  const half=wave===1 || (wave===2&&move!==0);
  const load=ramp(stage,0,half?.18:.237);
  const release=ramp(age,-.205,-.035);
  const wind=load*(1-release);
  const snap=wave===1?.147:wave===2?.183:.19;
  // Hold contact through the inclusive late window. A late counter still
  // peaks on the same eighth note; presentation time never delays the score.
  const out=n?ramp(age,-snap,-.004):0;
  const retract=resolved?ramp(t,Math.max(n.time,n.hit+.052),n.hit+.292):0;
  const strike=out*(1-retract);
  const respond=n?.at==null?0:ramp(t,n.at,n.at+.068);
  const dodge=def?respond*Math.max(.29*(1-retract),strike):0;
  // Tanding waits with the weapon chambered. Only the second press starts
  // a forward stroke. Blocked attempts connect with crossed forearms.
  const action=manual?n.counterAt!=null?t-n.counterAt+counterDelay:-99:age;
  const blocked=manual&&n.answer==='block';
  const hold=manual?blocked?.035:n.answer==='bull'?.113:.073:perfect?.099:.054;
  const counter=def?pulse(action,manual?.094:Math.max(.064,(n.at??0)-n.hit+.026),counterDelay,counterDelay+hold,blocked?.479:.626):0;
  const contact=hero&&!blocked?reaction:action-counterDelay;
  const hurt=hero?miss||blocked:resolved&&def&&(!manual||n.landed);
  const guard=manual&&resolved&&def?pulse(t,n.hit+.136,n.hit+.36,blocked?n.counterAt+.124:n.open-.103,blocked?n.counterAt+.45:n.open+.009):0;
  const bait=fake?pulse(t,n.fakeAt,n.fakeAt+.198,n.wind-.176,n.wind):0;
  const gap=manual&&def&&!blocked?pulse(t,n.open-.15,n.open,n.counterAt??n.close,(n.counterAt??n.close)+.29):0;
  // The blocked arm folds with the recoiling shoulder, then stays tucked.
  const recoil=hurt?blocked?pulse(contact,.026,.105,.214,.491):pulse(contact,.023,.105,.168,final?.964:.425):0;
  const slide=hurt&&final?ramp(contact,.085,.563):0;
  const phase=t*4*Math.PI;
  const waiting=1-Math.max(wind,strike,counter,recoil);
  const bob=Math.sin(phase+[0,.62,1.91,1.34][body])*waiting;
  const stance=[0,3,-3,7][body];
  let x=bob*3,y=-114+stance+bob*(body===3?2:3.4),lean=.13+bob*.035,head=-.08,torque=0;
  let front=[92+bob*3,-161+bob*4],fa=-1.28,fist=false;
  let rear=hero?[-69,-139+bob*3]:[35,-134+bob*5],ra=hero?-.03:-.93;
  let back=[...planted],foot=[...toe],turn=0,backTurn=.09,elbow=null,shrug=0;
  const place=(amt,px,py,r,f,ang,b)=>{
    if(!amt)return;
    x=mix(x,px,amt);y=mix(y,py,amt);lean=mix(lean,r,amt);
    front=point(front,f,amt);fa=mix(fa,ang,amt);
    if(b)rear=point(rear,b,amt)
  };
  if(!hero){
    // An open guard during the call. No attacking silhouette until the reply.
    const call=callAt(duel,t);
    if(call && call.index>=0){
      const dt=t-call.taps[call.index].at;
      const tap=pulse(dt,0,.062,.097,.26)*(1-load);
      const stand=ramp(t,call.show,call.start)*(1-ramp(t,call.end-.51,call.end-.31));
      place(stand,-7,-120+tap*4,.03,[60,-151+tap*13],-.13,[32,-128]);
      head+=tap*.12
    }
    // The knee, coiled fist and overhead elbow are exclusive silhouettes.
    // Jambul visibly settles onto his back foot. Tika leads twice with the
    // shoulder. Kumis borrows each preparation at its original orientation.
    const weight=wind*(half?.38:1);
    // The two pulses lift the same shoulder; neither crosses to another
    // attack's silhouette. The second motion starts in time with the cue.
    const pulses=pulse(stage,0,.088,.124,.237)+pulse(stage,.21,.315,.378,.533);
    shrug=half?(1-release)*(pulses*12+wind*5):wind*1.7;
    const shoulder=half?wind*(.81+pulses*.66):wind*.25;
    torque=shoulder*(-.148)+pulse(age,-.285,-.158,-.105,.093)*.269;
    if(move===0){
      place(wind,-24-weight*19,-108-6*weight,-.158,[67,-163],-1.14,[0,-149]);
      place(strike,32,-122,-.315,[67,-182],-.86,[-44,-144]);
      // Tuck before extending; the pivot foot never changes ground position.
      const lift=ramp(stage,.053,.25)*(1-ramp(age,.212,.436));
      foot=point(toe,[29,-108],lift);
      foot=point(foot,[175,-165],strike);
      foot[1]-=17*Math.sin(Math.PI*strike);
      turn=-.58*strike+.45*lift*(1-strike);
      head+=.076*weight;
    }else if(move===1){
      place(wind,-13-19*weight,half?-108:-85,half?-.045:-.125,[half?23:9,half?-143:-121],half?-.43:.05,half?[70,-141]:[63,-164]);
      const reach=n.input===null||def ? 119 : 166;
      const follow=miss&&n.input===null?ramp(reaction,0,.045)*47:0;
      place(strike,def?25:35,-103,.28,[reach+follow,-173],0,[51,-128]);
      fist=wind+strike>.08;
      foot=step(toe,[99,-16],pulse(age,-.26,-.045,.13,.4),14)
    }else if(move===2){
      place(wind,-10-12*weight,-124+3*weight,.13,[38,-278],-1.6,[11,-148]);
      if(wind>.001)elbow={amt:wind,p:[68,-225-shrug]};
      place(strike,41,-111,.389,[174,-208],.26,[64,-118]);
      front[1]-=21*Math.sin(Math.PI*strike);
      fist=wind+strike>.12;
      foot=step(toe,[99,-16],pulse(age,-.28,-.052,.134,.404));
    }
    if(bait){
      // His toe remains on the ground even when he sells a false shoulder.
      // The raised back sandal distinguishes this from every true strike.
      back=step(planted,[-41,-62],bait,6);backTurn+=.83*bait;
      if(move===0)place(bait,25,-94,.32,[40,-182],-.87,[-13,-147]);
      if(move===1)place(bait,37,-96,-.19,[18,-133],.08,[78,-163]);
      if(move===2)place(bait,30,-121,.17,[42,-252],-1.71,[64,-133]);
      head+=.19*bait;fist=move!==0
    }
    if(manual){
      place(guard,15,-91,.18,[73,-144],-1.83,[71,-190]);
      if(guard>.018){
        elbow={amt:guard,p:[67,-125]};ra=mix(ra,1.32,guard);
        head+=.18*guard;fist=true
      }
      place(gap,21,-117,.024,[44,-96],-.39,[-29,-129]);
      head-=gap*.14;
      if(!blocked)place(counter,26,-108,.14,[51,-103],-.67,[4,-124])
    }else if(def)place(counter,22,-108,.14,[106,-122],-1.06,[44,-132]);
    // Shoulder leads the wrist. Head stays on the line of sight.
    front[1]-=shoulder*(move===0?5:9);
    head-=torque*.38;
  }else{
    if(manual&&def){
      const prep=pulse(age,.146,.319,n.close-n.hit,n.close-n.hit+.266)*(1-ramp(action,.111,.246));
      const punch=pulse(action,.077,.149,.224,.336);
      place(prep,-17,-99,-.1,move===1?[11,-163]:[72,-170],-.63,[-71,-137]);
      shrug+=punch*12;head+=.11*prep;
      if(move===1&&prep>.19)fist=true;
      if(punch)lean+=punch*.16
    }
    if(move===0){
      place(dodge,-34,-100,-.58,[9,-153],-1.21,[-90,-129]);
      place(counter,28,-125,-.33,[52,-173],-1.22,[-49,-151]);
      const chamber=def?pulse(action,.018,.157,.347,.575):0;
      foot=point(foot,[52,-89],chamber);foot=point(foot,[167,-167],counter);
      turn=.24*chamber-.72*counter
    }else if(move===1){
      place(dodge,10,-103,.18,[94,-156],-1.59,[-49,-149]);
      place(counter,45,-115,.328,[manual?172:160,-165],-1.15,[-11,-151]);
      if(def)foot=step(toe,[103,-16],pulse(action,.052,.221,.363,.604),17)
    }else if(move===2){
      place(dodge,24,-57,.784,[119,-99],-.77,[-17,-99]);
      place(counter,51,-95,.37,[119,-113],-.57,[8,-120]);
      if(def)foot=step(toe,[117,-16],(manual?Math.max(pulse(age,-.14,.03,.162,.388),pulse(action,.08,.222,.355,.608)):pulse(age,-.14,.03,.349,.608))*respond,14);
      fist=counter>.1;
      if(counter>0)elbow={amt:counter,p:[164,-155]}
    }
    if(n?.input!=null&&!def)place(.4*respond*(1-retract),-26,-92,-.2,[66,-132],-.45,[-79,-137]);
    torque=counter*.145+(manual?.123*pulse(action,.088,.157,.213,.33):0);
  }
  if(hurt){
    place(recoil,blocked?-21:-38,-98,blocked?-.22:-.42,[23,-173],-1.7,[-86,-127]);
    if(blocked&&elbow)elbow.amt*=1-recoil;
    head-=.34*recoil;
    if(!hero)ra=-.93-1.95*recoil;
    // Front foot lifts in recoil and returns. The support foot stays planted.
    foot=point(foot,[50,-45],recoil);turn-=recoil*.39;
    if(final){
      place(slide,-59,-62,-.18,[14,-59],-.1,[-92,-73]);
      foot=point(foot,[32,-16],slide);head+=.48*slide;torque*=1-slide
    }
  }
  if(hero&&old?.final&&wave===2&&duel.balls&&!duel.practice&&(!old.manual||old.cleared)){
    const up=old.manual?ramp(t,old.close+.63,old.close+1.3):ramp(lastAge,.91,1.52);
    place(up,2,-123,-.065,[86,-179],-1.21,[-64,-217]);
    head+=up*(.11+.078*Math.sin(t*11));fa+=up*.21*Math.sin(t*14)
  }
  let slosh=0;
  if(hero){
    const caught=old?.manual?old.catchAt!=null?t-old.catchAt:-1:old?.result==='perfect'?lastAge-catchDelay:-1;
    const bounce=caught>=0?Math.sin(caught*30)*Math.exp(-caught*10):0;
    const jolt=old?.result==='miss'?pulse(t-old.time,0,.081,.109,.38):0;
    rear[1]+=bounce*12-10*Math.sin(Math.PI*clamp((t-tossStart)/.155));
    const swing=manual?pulse(action,.248,.327,.375,.543):0;
    ra+=-.15*dodge+.095*counter-.205*jolt+.12*bounce-.12*swing;
    slosh=clamp(.5+.18*dodge-(manual?.34:.16)*counter+.34*jolt-.32*bounce+.29*swing)*2-1;
    if(toss>0)head-=.21*Math.sin(toss*Math.PI)
  }
  if(manual){
    const angle=lean+torque,c=Math.cos(angle),s=Math.sin(angle);
    const shoulder=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
    if(!hero)rear=reachable(rear,shoulder(-20,-73),103);
    if(elbow){
      const root=shoulder(18+shrug*.41,-70-shrug);
      // Stay within both upper-arm and forearm reach at intermediate poses.
      let p=elbow.p;
      for(let i=0;i<3;i++)p=reachable(reachable(p,root,64),front,64);
      elbow={amt:elbow.amt,p}
    }
  }
  const flinch=hurt&&contact>=.034&&contact<(final?.96:.38);
  const worried=hero&&(flinch||toss>0&&toss<.89||slide>.3);
  return {x,y,lean,torque,shrug,head,front,fa,fist,elbow,rear,ra,back,foot,turn,backTurn,
    toss,slosh,recoil,wind,strike,counter,slide,move,def,flinch,worried,guard,bait,gap,look:duel.look}
}

function reachable(point,root,limit){
  const dx=point[0]-root[0],dy=point[1]-root[1];
  const r=Math.hypot(dx,dy);
  return r<=limit?point:[root[0]+dx*limit/r,root[1]+dy*limit/r]
}

// Match a gait cycle to a translating root. The supporting sole remains fixed
// in world coordinates. The second step lands before another decision opens.
export function walk(m,distance,u){
  if(u<=0||u>=1)return;
  for(const [key,phase] of [['back',0],['foot',1]]){
    let arrived=0, lift=0;
    for(let i=0;i<2;i++){
      const f=clamp(4*u-2*i-phase);
      arrived+=curve(f)*.5;lift+=Math.sin(Math.PI*f)
    }
    m[key][0]+=distance*(arrived-u);
    m[key][1]-=lift*20
  }
  m.y+=4*Math.sin(4*u*Math.PI)
}
export function bowlPose(m){
  // Heel of the hand supports the foot of the bowl at every angle.
  const c=Math.cos(m.ra),s=Math.sin(m.ra);
  return {x:m.rear[0]-20*c+23*s,y:m.rear[1]-20*s-23*c,r:m.ra,slosh:m.slosh}
}
export function flight(duel,m,t){
  const n=duel.last;
  if(!n)return null;
  const lost=n.result==='miss';
  const launch=lost?n.time:n.manual?n.tossAt:n.result==='perfect'?n.time:null;
  if(launch==null||t<launch)return null;
  const a=t-launch;
  if(a>=(lost?1.06:n.catchAt-launch))return null;
  const start=bowlPose(motion(duel,true,launch));
  if(lost){
    const landing=(241+Math.sqrt(241*241-4*495*start.y))/(2*495);
    const b=Math.max(0,a-landing);
    return {x:start.x+121*a,y:b>0?Math.min(-11,-11-118*b+470*b*b):Math.min(-11,start.y-11-241*a+495*a*a),r:11,angle:a*10,lost:true}
  }
  const finish=bowlPose(motion(duel,true,n.catchAt));
  const u=clamp(a/(n.catchAt-launch)),height=4*u*(1-u);
  const arc=n.move===2?120:138;
  return {x:mix(start.x,finish.x,u)-height*(n.move===2?64:19),
    y:mix(start.y,finish.y,u)-12-height*arc,
    r:10+height*(n.cinema?8:4),angle:u*Math.PI*2,lost:false}
}
export function fighter(ctx,atlas,id,m,balls,t,reactions){
  g=ctx;g.save();g.lineCap='round';g.lineJoin='round';
  const hero=!id, wide=[1,.95,.91,1.28][id];
  const p=hero&&looks[m.look]?looks[m.look]:costumes[id], skin=['#f89c58','#e88b4b','#ffac66','#df8548'][id],shade='#b95332';
  const {x,y,back,foot,turn,backTurn,rear,ra,front,fa,lean,head,toss}=m;
  const pitch=lean+m.torque;
  const local=(u,v)=>[x+u*Math.cos(pitch)-v*Math.sin(pitch),y+u*Math.sin(pitch)+v*Math.cos(pitch)];
  leg([x-12,y],back,backTurn,p,true,wide);
  const armBehind=()=>arm(local(-20,-73),rear,{angle:ra,elbow:hero?-1:1,fist:!hero},p,true,id,wide,skin,shade);
  if(!hero)armBehind();
  leg([x+14,y-1],foot,turn,p,false,wide);
  g.save();g.translate(x,y);g.rotate(pitch);
  if(hero&&looks[m.look])scarf(p,m.look,t,m);
  torso(p,id,wide);
  if(hero&&looks[m.look])pin(p,m.look);
  g.restore();
  if(hero)armBehind();
  const neck=local(4,-94);
  g.save();g.translate(...neck);
  g.rotate(lean*.6+head);
  if(hero)ribbon(t,m);
  let w=[91,85,85,98][id];
  const reacting=reactions && (m.worried || m.flinch);
  const sheet=reacting?reactions:atlas, ratio=sheet.naturalWidth/1254;
  const rect=heads[id].map(n=>n*ratio);
  if(hero && m.worried && (m.toss>.28 || m.recoil>.35))g.scale(-1,1);
  g.drawImage(sheet,...rect,-w*.45,-w*.84,w,w*heads[id][3]/heads[id][2]);
  if(hero&&m.worried){
    draw('M-39 -47Q-56 -36 -48 -31Q-39 -27 -39 -47','#94f9ff',1.8);
    draw('M-42 -40L-47 -35',null,1.4,white)
  }
  g.restore();
  arm(local(18+m.shrug*.41,-70-m.shrug),front,{angle:fa,fist:m.fist,pivot:m.elbow},p,false,id,wide,skin,shade);
  if(hero){
    const pot=bowlPose(m);
    g.save();g.translate(pot.x,pot.y);g.rotate(pot.r);
    bowl(balls,toss,t,pot.slosh);g.restore();
  }
  g.restore()
}
// Character space uses a planted baseline at y=0 and forward along +x.
// Foot and palm targets remain in ground space as the trunk pitches.
const ink='#191522', gold='#ffcb24', white='#fff2cb';
const costumes=[
  ['#f54222','#9a1f25','#ff9452','#253049','#131a30','#485873',gold],
  ['#623880','#32203e','#ad76ba','#312a40','#211629','#5a4861','#ff3679'],
  ['#109c91','#084458','#6bd6b9','#143355','#111c32','#45698b','#ffcb35'],
  ['#30293d','#160f25','#54465c','#632533','#331829','#904047','#ffbd25']
];
const looks={
  senja:['#007b87','#064465','#53dfcc','#572850','#2e193b','#9e4671','#ff9943'],
  festival:['#f8eac9','#b35e36','#fffcdf','#144f6d','#192844','#3895a1','#fb2825']
};
const heads=[[55,15,560,600],[675,32,536,578],[71,630,540,591],[632,633,583,599]];
let g;
const clamp=v=>Math.max(0,Math.min(1,v));
const curve=t=>(t=clamp(t),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
const point=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
const cache=new Map();
function draw(d,c=ink,w=0,b=ink){
  let path=cache.get(d);
  if(!path){path=new Path2D(d);cache.set(d,path)}
  if(c){g.fillStyle=c;g.fill(path)}
  if(w){g.strokeStyle=b;g.lineWidth=w;g.stroke(path)}
}
function ellipse(x,y,w,h,c,s=0){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);
  g.fillStyle=c;g.fill();
  if(s){g.strokeStyle=ink;g.lineWidth=s;g.stroke()}
}
function link(a,b,paint){
  g.save();g.translate(...a);
  g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
  g.scale(Math.hypot(a[0]-b[0],a[1]-b[1])/60,1);
  paint();g.restore()
}
function bend(a,b,l1,l2,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.max(.1,Math.hypot(dx,dy));
  const d=Math.max(Math.abs(l1-l2)+.01,Math.min(dist,l1+l2));
  const f=(l1*l1-l2*l2+d*d)/(2*d);
  const h=Math.sqrt(Math.max(0,l1*l1-f*f))*side;
  return [a[0]+(f*dx-h*dy)/dist,a[1]+(f*dy+h*dx)/dist];
}
function leg(root,foot,rot,p,far,wide){
  const reach=Math.hypot(foot[0]-root[0],foot[1]-root[1]);
  const knee=far?bend(root,foot,Math.min(70,reach*.55),Math.min(64,reach*.486),-1):bend(root,foot,72,64,-1);
  if(far)knee[1]=Math.min(knee[1],-37);
  const col=far?p[4]:p[3], hi=far?p[3]:p[5];
  link(root,knee,()=>{
    g.scale(1,wide);
    draw('M-9 -17Q3 -32 35 -27L48 -24L53 -27L65 -19Q80 0 64 17L54 23L39 19Q-15 31 -15 6Z',col,4);
    draw('M-9 9L49 13L24 10L70 4L61 17L52 20L37 16L-5 20Z',p[4]);
    draw('M0 -21Q23 -30 48 -20L26 -18L54 -9L12 -14Z',hi);
    draw('M56 -24L44 -7L63 -17L51 -11L66 -11L51 -9M25 10L58 17L47 13');
    draw('M14 6L6 14M18 7L10 15M22 8L14 16M26 9L18 17M29 10L22 17',null,.9);
  });
  link(knee,foot,()=>{
    g.scale(1,wide);
    draw('M0 -19Q10 -22 29 -16L46 -18L44 -13L56 -14L59 11L51 14L47 18L35 15Q17 23 2 19L-6 14',col,4);
    draw('M-3 -15L16 -17L45 -11L16 -10L33 -4L11 -6L0 4Z',hi);
    draw('M-9 14L19 4L3 14L39 9L23 15L47 14L54 9L46 16L34 13L12 19Z',p[4]);
    draw('M41 -15L33 0L45 -11L39 2L46 -4L41 7L50 14L50 -12Z');
    draw('M48 -13L57 -13L59 12L48 13Z',p[6],2);
    draw('M51 -11V9',null,1.4)
  });
  g.save();g.translate(...foot);g.rotate(rot);
  draw('M-13 -5L5 -6Q16 0 27 2Q35 3 33 13L25 16L-15 14L-16 6Z',far?p[4]:p[1],4);
  draw('M-15 9Q-3 12 15 10Q17 1 28 3Q33 4 33 12L28 15L-15 14Z',white,2.4);
  draw('M-9 5L0 1L9 2L-3 7ZM4 -4L11 0L6 2Z',p[6]);
  g.restore();
}
function hand(at,angle,fist,skin,shade){
  g.save();g.translate(...at);g.rotate(angle);
  if(fist){
    draw('M-5 -9L6 -13L13 -16L24 -11L26 -3L23 10L14 14L-5 10Z',skin,3.5);
    draw('M-4 4L9 6L13 10L21 7L24 -1L22 10L14 13L-4 9',shade);
    draw('M6 2L12 -1L17 4L23 1M10 -1L9 -7M14 9L17 4M21 0L22 -5',null,1.8);
    draw('M7 -11L14 -14L22 -10L15 -11L13 -7Z',white);
  }else{
    draw('M-4 8L8 10L30 9Q37 9 37 6L42 5Q47 3 43 0L45 -2Q46 -6 38 -6L31 -9L15 -11L20 -18Q21 -23 16 -21L5 -14L-5 -5Z',skin,3.3);
    draw('M-3 1L9 4L43 2L41 5L34 6L34 8L10 9L-3 7Z',shade);
    draw('M20 -3L42 -3M18 2L42 1M23 5L35 6M7 -4L14 -9L15 -5M13 2L8 6',null,1.4);
    draw('M1 -7L16 -19L13 -13L8 -10L21 -9L30 -7L8 -7Z',white);
  }
  g.restore();
}
export function meatball(ctx,x,y,size,angle=0){
  g=ctx;g.save();g.translate(x,y);g.rotate(angle);g.scale(size/10,size/10);
  ellipse(0,0,10,10,'#c45624',2);
  ellipse(-1.3,-1.7,8.6,7.4,'#fbad53');
  draw('M-7 -3Q-5 -9 2 -8L-2 -4L-4 -5Z',white);
  ellipse(4,0,1.4,1.7,'#cb5819');ellipse(-3,4,1,1,'#d37931');g.restore()
}
function bowl(n,toss,t,slosh){
  draw('M-19 7L-16 14Q0 19 16 14L19 7',white,3);
  ellipse(0,-8,37,10,'#fc9627',3.5);
  g.save();g.translate(0,-8);g.rotate(-slosh*.235);
  ellipse(0,-1,33,8,'#ffa621');
  draw('M-32 -2Q-25 -8 -13 -7L-17 -5Q-24 -5 -32 -2','#fff594');
  g.translate(slosh*5,8);
  for(let i=0;i<n;i++){
    let x=[-1,-18,17,-9,9][i], y=[-12,-8,-8,-5,-5][i];
    if(i===0 && toss>0) continue;
    meatball(g,x,y,9.2,i*.75)
  }
  draw('M-28 -7L-15 -13L-12 -9L-3 -16L0 -12L-11 -5M14 -7L21 -18L27 -16L21 -8','#82bc2a',1.4);
  g.restore();
  if(Math.abs(slosh)>.31){
    g.save();g.scale(Math.sign(slosh),1);
    ellipse(33,-13-12*Math.abs(slosh),2.2,3.6,'#ffc54a',1);
    ellipse(39,-8-20*Math.abs(slosh),1.3,2.2,'#ffff90');g.restore()
  }
  draw('M-37 -8Q-2 6 37 -8Q31 12 6 13L-7 13Q-31 12 -37 -8',white,3.5);
  draw('M-31 -2Q0 7 31 -2M-24 4Q-20 1 -16 6T-8 6T0 6T8 6T16 6T24 4',null,2.2,'#1763a4');
  if(!toss && n>0) for(let i=0;i<2;i++){
    g.save();g.translate(i*22-20,-22-(t*24+i*13)%24);g.globalAlpha*=.7*(1-(t*24+i*13)%24/24);
    draw('M0 4Q5 0 0 -5T1 -14',null,2,white);g.restore()
  }
}
function arm(a,b,pose,p,far,id,wide,skin,shade){
  const pivot=bend(a,b,49,49,pose.elbow??1);
  const elbow=pose.pivot?point(pivot,pose.pivot.p,pose.pivot.amt):pivot;
  const wrap=id===0?'#2c2535':p[6];
  link(a,elbow,()=>{
    g.scale(1,wide);
    draw('M-2 -17Q14 -21 27 -16Q39 -17 59 -11Q72 3 61 12L55 13Q42 17 26 16L-2 14Z',skin,3.6);
    draw('M18 5Q37 14 50 1L60 8L54 12L36 15L22 14Z',shade);
    draw('M24 -9L38 -12L55 -9L37 -7Z','#ffd185');
    draw('M48 -4L58 -9M44 7L55 3M37 11L45 8',null,1.3);
    draw('M-9 -16Q3 -26 18 -21L32 -20L29 -16L36 -14Q29 -1 36 14L10 20Q-17 24 -17 6L-16 -7Z',far?p[1]:p[0],3.6);
    draw('M-14 -3L-8 -15L15 -20L29 -18L8 -14L18 -13L-5 -10Z',p[2]);
    draw('M-14 6L28 4L13 8L29 9L34 13L12 18L-5 18Z',p[1]);
    draw('M13 14L20 2L28 -2L20 6L29 2L31 -9L29 12Z');
    if(id!==0)draw('M26 -15Q20 -3 28 13',null,3,p[6]);
  });
  link(elbow,b,()=>{
    g.scale(1,wide);
    draw('M0 -11Q23 -19 56 -9L61 8Q22 17 3 14L-6 8',skin,3.6);
    draw('M-6 1L13 7L46 4L39 11L8 13L0 11Z',shade);
    draw('M-1 -9L15 -13L36 -10L12 -9L6 -6Z','#ffdc91');
    draw('M31 -13L46 -13L58 -11L61 11L50 10L40 13L30 13L32 7L27 6Z',wrap,3);
    draw('M33 -12L39 11M39 -10L46 9M48 -12L51 8L54 -8',null,1.8);
    draw('M30 -6L34 -12L55 -9L44 -6Z',id?'#fff08a':'#736278')
  });
  if(far&&!id){
    g.save();g.translate(...b);g.rotate(pose.angle);g.scale(-1,1);
    hand([0,0],0,false,skin,shade);g.restore()
  }else hand(b,pose.angle,pose.fist,skin,shade)
}
function torso(p,id,wide){
  g.save();g.scale(wide,1);
  draw('M-25 -71L-15 -88L18 -93L37 -75L40 -52L32 -35L28 -21L34 6L14 15L-22 9L-42 11L-30 -21L-38 -52Z',p[0],4.5);
  draw('M-32 -68L-15 -32L-18 -25L-8 -14L-24 1L-39 8L-28 -17L-35 -52ZM19 -31L34 -40L26 -26L28 -19L19 -21L27 -13L19 -12Z',p[1]);
  draw('M-40 1Q-57 15 -70 10L-50 0L-57 0L-34 -20L-24 -26L-28 -6Z',p[0],3);
  draw('M-55 7L-33 -3L-39 5Z',p[2]);
  draw('M-14 -82L22 -88L32 -71L20 -50L24 -12L-2 -9L2 -43Z',id?p[1]:white,2.4);
  draw('M-16 -82L-10 -106L17 -104L22 -79L13 -63Z','#c36132',3);
  draw('M-19 -93L-3 -74L9 -47L-17 -64L-13 -68L-24 -75Z',p[2],2.5);
  draw('M21 -93L14 -50L34 -75L29 -76L31 -83Z',p[2],2.5);
  draw('M-17 -89L4 -57L-11 -68L-8 -68L-19 -76Z',p[0]);
  draw('M-29 -44L-10 -34L-23 -37L-11 -23L-21 -27L-10 -14L-22 -19ZM3 -33L17 -39L5 -30L18 -29L3 -27M22 -45L34 -55L25 -41Z');
  draw('M-30 -17Q-11 -9 26 -18L32 -6L2 -3L-25 -5Z',p[6],3);
  draw('M-4 -6L26 -15L16 -10L28 -11L11 -6Z',p[1]);
  draw('M-24 -12Q-33 2 -52 5L-42 9L-48 24Q-24 10 -16 -8Z',p[6],3);
  draw('M-27 -15L-15 -11L-18 0L-30 -3Z',p[6],2.5);
  if(id===3)draw('M-26 -81L6 -49L26 -78M11 -49L18 -22',null,3,gold);
  g.restore();
}
function ribbon(t,m){
  g.save();g.translate(-22,-39);
  for(let i=0;i<2;i++){
    g.save();g.rotate(.17*Math.sin(t*9+i*2)-i*.37+m.counter*.34-m.recoil*.36);
    draw('M3 2Q-23 -14 -50 -4Q-72 3 -94 -6L-78 8L-87 12Q-72 17 -46 8Q-29 1 4 14Z',m.look==='festival'?(i?white:'#fa3531'):gold,2.6);
    draw('M-5 7L-39 2L-48 6L-71 10L-44 8L-26 6Z','#e87022');
    g.restore()
  }
  g.restore()
}

// A pair of cloth tails moves independently of the spine. The senja brooch
// is a brass sun. The festival sash carries the two colours of the pennant.
function scarf(p,look,t,m){
  g.save();g.translate(-27,-71);
  g.rotate(-.26+.099*Math.sin(t*7)+.29*m.counter-.19*m.recoil);
  draw('M15 -3 Q-10 -16 -37 -3T-83 0L-72 9 -78 17Q-52 24 -31 12T12 15Z',p[6],3);
  draw('M9 4Q-7 -8 -31 5T-75 9L-78 16Q-49 21 -30 11T8 14Z',look==='senja'?'#ffe159':white);
  draw('M-65 4L-58 13M-57 3L-50 12M-46 2L-42 8',null,1.3);g.restore()
}
function pin(p,look){
  draw('M-27 -83L-7 -74L24 -85L18 -71L-3 -63L-27 -72Z',p[6],2.5);
  draw('M-25 -72L-2 -65L15 -72L11 -65L-3 -60Z',white,1.8);
  if(look==='senja'){
    draw('M-13 -63L-6 -70 -4 -64 6 -66 3 -59 9 -53 0 -52 -5 -44 -9 -52 -17 -53 -12 -58Z',gold,1.9);
    ellipse(-5,-58,4,4,'#fc7b28',1.2)
  }else{
    draw('M-13 -66L-5 -57L2 -66L15 -60 4 -50 -6 -55 -15 -50 -23 -59Z',p[6],2);
    draw('M-4 -57L11 -60 5 -54Z',white)
  }
}
export function counterPoint(m){
  if(m.move===0)return [m.foot[0]+24*Math.cos(m.turn),m.foot[1]+24*Math.sin(m.turn)];
  if(m.move===2&&m.elbow)return [m.elbow.p[0]+7,m.elbow.p[1]];
  return [m.front[0]+15*Math.cos(m.fa),m.front[1]+15*Math.sin(m.fa)]
}
