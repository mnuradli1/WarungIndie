import {motion,fighter,meatball,bowlPose,flight,walk,counterPoint} from './rig.mjs';
import {moves,rounds,sweet,callAt,descriptions} from './duel.mjs';
import {Tanding,statusOf,phaseNames,stageAt,responseNames,centerWindow} from './tanding.mjs';
import {neighbourhood,dressStreet} from './kampung.mjs';

const ink='#141521',cream='#fff7d9',yellow='#ffcf23',red='#ed3420',mint='#51fbc4';
const PI=Math.PI, TAU=2*PI;
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionMedia.matches;
motionMedia.addEventListener?.('change',event=>{reduced=event.matches});
const picture=src=>{const im=new Image();im.src='assets/'+src+'.webp';return im};
const bg=picture('gang'),atlas=picture('pesilat'),faces=picture('reaksi');
export const ready=Promise.all([bg.decode(),atlas.decode(),faces.decode()]);
function poly(g,fill,pts,edge,width=2){
  g.beginPath();
  for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.closePath();g.fillStyle=fill;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
function oval(g,x,y,w,h,fill){
  g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
}
function arc(g,x,y,r,from,to,c,width){
  g.beginPath();g.arc(x,y,r,from,to);g.strokeStyle=c;g.lineWidth=width;g.stroke()
}
function text(g,str,x,y,size,c=cream,line=0,font='Komik',b=ink){
  g.save();g.translate(x,y);g.fillStyle=c;g.font=(font==='Komik'?'400 ':'800 ')+size+'px '+font+',sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  if(line){g.strokeStyle=b;g.lineWidth=line;g.strokeText(str,0,0)}
  g.fillText(str,0,0);g.restore()
}
function band(g,y,w,h,c=ink){
  g.save();g.translate(0,y);
  poly(g,c,[-w-4,-h+2,w+9,-h-2,w-2,-h+7,w+6,-h+5,w-4,h-5,w+5,h-4,-w-7,h,-w,h-6,-w-10,h-4,-w+2,0,-w-6,3]);g.restore()
}
// A drum face and the ink plate share their center line, keeping the
// playing area free even in a short landscape window.
const shield=new Path2D('M-24 -19L0 -27L24 -19Q24 14 0 29Q-24 14 -24 -19M-17 -13Q-16 9 0 20Q16 9 17 -13L0 -19Z');
function sign(g,i,x,y,size,c){
  g.save();g.translate(x,y);g.scale(size,size);
  if(i===1){
    g.fillStyle=c;g.fill(shield);
    poly(g,c,[0,-13,11,-9,8,4,0,13])
  }else{
    if(i===0)g.scale(-1,1);
    poly(g,c,[-27,-9,0,-9,0,-25,28,0,0,25,0,9,-27,9])
  }
  g.restore()
}
function clockFace(g,progress,zone,c,move,hide){
  oval(g,0,0,48,48,ink);arc(g,0,0,48,0,TAU,cream,2);
  arc(g,0,0,40,0,TAU,'#716369',6);
  arc(g,0,0,40,-PI/2,-PI/2+TAU*zone,yellow,10);
  if(progress>.001)arc(g,0,0,40,-PI/2,-PI/2+TAU*progress,c,4);
  const x=Math.sin(TAU*progress)*40,y=-Math.cos(TAU*progress)*40;
  oval(g,x,y,7,7,ink);oval(g,x,y,5,5,c);
  if(hide)text(g,'!',0,1,54,c);else sign(g,move,0,0,.93,c)
}
function cue(g,n,t,duel){
  const dt=n.hit-t,rem=clamp(dt/n.lead),sweetSpot=dt<=sweet+1e-8;
  const locked=n.input!=null,correct=n.input===n.move;
  const c=locked?(correct?mint:'#ff9275'):sweetSpot?yellow:cream;
  const blind=duel.hideMoves;
  const first=!duel.wave&&!duel.index&&!duel.practice;
  const pop=reduced?1:1+.055*(1-smooth((t-n.cue)/.16))+(sweetSpot&&!locked?.025:0);
  const m=moves[n.move];
  g.save();g.scale(pop,pop);
  g.save();g.translate(18,0);g.rotate(-.018);
  band(g,0,113,38,ink);
  if(sweetSpot&&!locked)poly(g,yellow,[-62,33,99,30,88,35,-54,37]);
  let instruction=blind?'Baca kuda-kuda':first?'Ketuk atau Spasi':m.threat;
  if(duel.wave===2)instruction=(blind?'Jurus ':'Balas ')+(n.i%3+1)+'/3'+(blind?'':'  •  '+m.sound);
  if(n.early)instruction=duel.wave===2?'Balas '+(n.i%3+1)+'/3 • Ulangi':'Ulangi sekarang';
  if(duel.premium)instruction=blind?'Baca kuda-kuda':n.early?'Coba lagi!':m.threat;
  if(sweetSpot)instruction='Sekarang!';
  if(locked)instruction=correct?'Siap!':'Salah jurus';
  const name=blind&&!locked?(duel.premium?'Bertahan!':'Balas!'):m.name;
  text(g,instruction.toUpperCase(),15,-19,20,locked?c:yellow,0,'Judul');
  text(g,name,15,12,42,c);
  g.restore();
  g.translate(-95,0);clockFace(g,rem,sweet/n.lead,c,n.move,blind&&!locked);
  g.restore()
}
function echo(g,call,t,blind,premature){
  const intro=['Dengar dulu','Ulangi pola','Pola berubah'][call.part];
  g.save();
  band(g,1,146,46);
  text(g,premature?'Tunggu aba-aba!':intro,0,-28,28,premature?'#ff9a70':cream);
  for(let i=0;i<3;i++){
    const tap=call.taps[i],x=(i-1)*86;
    const hot=i===call.index,played=i<=call.index;
    const accent=!reduced&&hot?1+.14*(1-smooth((t-tap.at)/.18)):1;
    g.save();g.translate(x,14);g.scale(accent,accent);g.rotate(-.03);
    const fill=hot?yellow:played?mint:'#342f3f';
    poly(g,fill,[-37,-20,40,-22,35,22,-40,23],played?ink:cream,2);
    if(!blind)sign(g,tap.move,-19,-1,.49,played?ink:cream);
    text(g,moves[tap.move].sound,blind?0:13,0,blind?23:19,played?ink:cream);
    g.restore()
  }
  g.restore()
}
function feedback(g,n,t,duel){
  const a=t-n.time,miss=n.result==='miss',perfect=n.result==='perfect';
  const f=smooth(a/.051)*smooth((1.03-a)/.15);
  g.globalAlpha=f;g.rotate(-.04);
  if(!reduced)g.scale(.9+.1*f,.9+.1*f);
  const textSize=miss?40:48;
  text(g,descriptions[n.code]+'!',0,-14,textSize,miss?'#ff8963':perfect?yellow:cream,8);
  let sub;
  if(miss){
    sub=(n.code==='wrong'?'PILIH '+moves[n.move].name.toUpperCase():n.code==='early'?'TUNGGU ABA-ABA':n.delta==null?'BELUM MENEKAN':('TELAT '+Math.round(n.delta*1000/(duel.speed||1))+' MS'));
    if(!duel.practice)sub+='   −1 BAKSO'
  }else{
    const dt=Math.round(n.delta*1000/(duel.speed||1));
    const offset=dt===0?'TEPAT':Math.abs(dt)+' MS '+(dt>0?'LEWAT':'AWAL');
    sub=(duel.practice?'':'+'+n.change+' POIN   •   ')+(n.heal?'+1 BAKSO':offset)
  }
  band(g,24,sub.length>22?127:110,15);
  text(g,sub,0,24,20,n.heal?mint:cream,0,'Judul')
}
function caption(g,d,t){
  if(d.premium)return duelCaption(g,d,t);
  const n=d.last,call=callAt(d,t),wave=d.wave;
  const early=d.current?.early;
  if(d.active){cue(g,d.active,t,d);return}
  if(call){echo(g,call,t,d.hideMoves,!!early);return}
  if(early&&d.current && t<d.current.cue){
    band(g,0,129,37);text(g,'Terlalu cepat!',0,-11,35,'#ff9378');
    text(g,'TUNGGU ABA-ABA',0,18,20,cream,0,'Judul');return
  }
  if(n&&t-n.time<1.03){feedback(g,n,t,d);return}
  if(n?.final&&d.balls){
    text(g,d.practice?'Selesai!':wave===2?'Sampai!':'Lanjut!',0,0,48,yellow,8);return
  }
  if(t<(wave===2?.61:d.notes[0].cue)){
    const end=wave===2?.62:d.notes[0].cue;
    const f=smooth(t/.155)*smooth((end-t)/.16);
    g.globalAlpha=f;g.translate(reduced?0:(1-f)*-48,0);g.rotate(-.034);
    band(g,-12,141,31);
    text(g,rounds[wave].name,0,-13,45,yellow,3);
    band(g,28,112,17,'#b8261b');
    const tip=d.practice?'LATIHAN • '+Math.round((d.speed||1)*100)+'%':rounds[wave].title.toUpperCase();
    text(g,tip,0,28,21,cream,0,'Judul')
  }
}
// Three short brush marks follow the actual limb that identifies the move.
function tell(g,m,wave){
  if(m.bait>.08){
    g.save();g.translate(...m.back);g.globalAlpha=m.bait;
    for(let i=0;i<3;i++){
      g.rotate(-.37);poly(g,'#ff8853',[-27,16,-43,22,-30,8],ink,2)
    }
    g.restore();return
  }
  if(m.wind<.12 || m.strike>.12)return;
  const anchor=m.move===0?m.foot:m.move===2&&m.elbow?m.elbow.p:m.front;
  const offs=m.move===0?[12,-4]:m.move===1?[12,2]:[2,-2];
  g.save();g.translate(anchor[0]+offs[0],anchor[1]+offs[1]);g.globalAlpha=m.wind;
  g.rotate(m.move===0?-.54:m.move===1?.24:-.03);
  for(let i=0;i<3;i++){
    const len=i===1?32:22;
    g.rotate(-.38);
    poly(g,yellow,[23,0,23+len,-5,24,6],ink,2)
  }
  g.restore();
  if(wave!==1){
    g.save();g.translate(...m.back);g.globalAlpha=m.wind;
    poly(g,cream,[-52,11,-24,12,-49,6,-22,9,-37,-2,-16,7,-23,16],ink,1.6);
    g.restore()
  }
}
function flash(g,x,y,lifetime,c,hard){
  const f=clamp(lifetime/.32);
  if(f<=0||f>=1)return;
  if(reduced){arc(g,x,y,23,0,TAU,c,4);return}
  g.save();g.translate(x,y);g.globalAlpha=1-f**2;
  const s=.3+.8*Math.sin(Math.pow(f,.48)*PI);g.scale(s,s);
  for(let i=0;i<17;i++){
    g.rotate(TAU/17);
    const len=(hard?1.3:1)*(i%2?53:81+13*Math.sin(i*3));
    poly(g,i%3?c:cream,[4,0,len,4,22,13],i%3?ink:undefined,1.6)
  }
  arc(g,0,0,91*f,0,TAU,cream,4*(1-f));
  oval(g,0,0,24,24,cream);
  g.restore()
}
const brush=new Path2D('M-102 13Q-29 -78 95 -23L75 -22L106 -10Q1 -39 -94 18L-55 -11Z');
function streak(g,x,y,r,tilt,c,v){
  if(reduced||v<.1)return;
  g.save();g.translate(x,y);g.rotate(tilt);g.globalAlpha=v;
  g.scale(r/100,r/100);
  g.fillStyle=c;g.fill(brush);
  g.beginPath();g.moveTo(-64,17);g.quadraticCurveTo(0,-29,104,-6);g.strokeStyle=cream;g.lineWidth=4;g.stroke();
  g.restore()
}
function impact(g,m,t,duel){
  const n=duel.last;if(!n)return;
  const a=t-n.time,ok=n.result!=='miss',perfect=n.result==='perfect';
  const pt=ok&&n.manual&&n.counterAt!=null&&t>=n.counterAt&&t<=n.counterAt+.406?counterPoint(motion(duel,true,n.counterAt)):null;
  const x=pt?pt[0]-118:ok?[70,51,45][n.move]:-77;
  const y=pt?pt[1]:ok?[-161,-170,-154][n.move]:-181;
  if(a<.27){
    if(!ok||n.move===1)flash(g,ok?-19:x,y,a*1.38,ok?'#61fff6':'#ff632a',false);
    else streak(g,-44,y,94,n.move===0?-.5:.1,cream,Math.sin(PI*clamp(a/.26)));
  }
  const d=ok?n.counterAt==null?-1:t-n.counterAt:a;
  const block=n.answer==='block',great=n.manual?n.answer==='bull':perfect;
  if(ok&&d>0&&d<.32){
    g.save();g.translate(x,y);
    if(n.manual)g.scale(.74,.74);
    flash(g,0,0,d,block?'#ff7855':great?yellow:cream,n.cinema||n.final);g.restore()
  }
  if(d>0&&d<.405){
    g.save();g.translate(x+(ok?n.manual?77+49*d:19+32*d:-50-29*d),y-(ok?n.manual?72:87:60)-59*d);
    g.rotate(ok?-.17:.12);
    const s=reduced?1:1+.12*Math.sin(PI*clamp(d/.18));g.scale(s,s);
    g.globalAlpha=clamp((.405-d)/.11);
    text(g,block?'TAK!':ok?['DUG!','PLAK!','BUK!'][n.move]:'ADUH!',0,0,35,ok&&!block?yellow:'#ff7146',7);
    g.restore();
  }
  const ball=flight(duel,m,t);
  if(ball){
    const {y,r,angle,lost}=ball,x=ball.x-118;
    if(!lost){
      const height=4*m.toss*(1-m.toss);
      oval(g,x,y,r+9,r+9,'#fff4838c');
      if(!reduced)for(let i=0;i<6;i++){
        const f=i*2.74+angle;
        oval(g,x+Math.cos(f)*height*35,y+Math.sin(f)*height*31,2,3,cream)
      }
    }else if(!reduced){
      for(let i=0;i<10;i++){
        const yy=y+a*(i-1)*21;
        if(yy<0)oval(g,x+Math.sin(i*2)*89*a,yy,2+i%3,4,'#fca31a')
      }
    }
    meatball(g,x,y,r,angle)
  }
  if(t>=n.catchAt&&t<n.catchAt+.137){
    const pot=bowlPose(m);
    g.save();g.translate(pot.x-118,pot.y-18);g.scale(.48,.48);
    flash(g,0,0,(t-n.catchAt)*2.35,mint,false);g.restore();
  }
}
function dust(g,x,y,v){
  if(reduced||v<=.01)return;
  g.save();g.globalAlpha=v*.72;
  for(let i=0;i<6;i++){
    const xx=x+(i-3)*17;
    oval(g,xx,y-5-i%2*4,12+i,5+i%4*3,'#ffe4a4')
  }
  g.restore()
}
function shadow(g,x,w){
  oval(g,x,-1,w,13,'#4a1d265e');
  oval(g,x,-2,w*.75,7,'#24142847')
}
function backplate(g,w,h,ground,wave,t,pan,zoom,duel){
  const ratio=bg.width/bg.height;
  const height=Math.max(w/ratio,h),width=ratio*height,over=width-w;
  const y=Math.max(h-height,Math.min(0,ground-.818*height));
  // Horizontal framing changes with each stretch of the alley.
  const base=over*[.28,.55,.81][wave];
  const x= -base;
  g.save();g.translate(w/2-pan*.22,h/2);g.scale(1+(zoom-1)*.36,1+(zoom-1)*.36);
  g.translate(-w/2,-h/2);
  g.drawImage(bg,x,y,width,height);
  neighbourhood(g,x,y,width,height,w,duel,t,reduced);g.restore();
  dressStreet(g,w,h,duel.look,t,reduced);
  if(wave){g.fillStyle=wave===2?'#c4381c2b':'#2267a81a';g.fillRect(0,0,w,h)}
  if(reduced)return;
  for(let i=0;i<13;i++){
    const x=(i*237+t*(16+i%5*6))%(w+100)-50;
    const y=(23*i*i+t*(13+(i%4)*8))%(h+50)-30;
    g.save();g.translate(x,y);g.rotate(i*7+t*1.3);
    oval(g,0,0,4+i%4,1+i%2,i%3?'#fce47e':'#93882d');g.restore()
  }
}
export function render(canvas,duel,tail=0){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!atlas.complete||!bg.complete)return;
  const dpr=Math.min(devicePixelRatio||1,2,1800/Math.max(w,h));
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  const g=canvas.getContext('2d',{alpha:false});
  g.setTransform(dpr,0,0,dpr,0,0);
  const t=duel.t+tail,wave=duel.wave;
  const tall=w<=h, scale=Math.min(w/565,h/(tall?705:600)),ground=h*(tall?.722:.796);
  const m=motion(duel,true,t),e=motion(duel,false,t);
  const n=duel.last,a=t-(n?.time??-5),miss=n?.result==='miss';
  const premium=duel.premium;
  const sweep=n?.counterAt!=null?t-n.counterAt:-99;
  const close=reduced?0:premium?
    n?.landed?smooth((sweep+.125)/.126)*(1-smooth((sweep-.196)/.37))*(n.cinema?1:.63):0:
    n?.cinema?smooth(a/.142)*(1-smooth((t-n.hit-.42)/.248)):0;
  const bump=Math.max(0,1-Math.abs(miss?a-.05:t-(n?.counterAt??-5)-.041)/.148);
  const jolt=reduced?0:bump**2*6;
  const zoom=reduced?1:1+(premium?tall?.072:.163:tall?.067:.107)*close+.022*bump;
  const pan=(premium&&!tall?-26:tall?16:27)*scale*close;
  backplate(g,w,h,ground,wave,t,pan,zoom,duel);
  if(!reduced&&miss&&a<.32){g.fillStyle='rgba(236,32,12,'+(.3*(1-a/.32))+')';g.fillRect(0,0,w,h)}
  if(close>0){
    g.save();g.translate(w*.5,h*.48);g.scale(w,h);
    g.fillStyle='rgba(23,16,34,'+.25*close+')';g.fillRect(-.5,-.5,1,1);
    g.globalAlpha=close*.6;
    for(let i=0;i<48;i++){
      g.rotate(TAU/48);
      poly(g,i%3?cream:ink,[.75,-.024,.32+.12*Math.sin(23*i+a*10),0,.75,.003])
    }
    g.restore()
  }
  g.save();g.translate(w/2+pan+jolt*Math.cos(t*96),ground+jolt*Math.sin(t*116));
  g.scale(scale*zoom,scale*zoom);g.lineJoin='round';
  if(premium&&close)g.rotate((n.move===0?-.034:.023)*close);
  const intro=reduced?0:122*(1-smooth(t/.68));
  const arrival=!duel.practice&&wave===2&&n?.final&&duel.balls?
    premium?n.cleared?smooth((t-n.close-.625)/.801):0:smooth((a-.82)/.83):0;
  const hx=-118-intro*.52+arrival*118,ex=118+intro+arrival*(w/(2*scale)+110);
  if(intro>0){
    walk(m,63.44,1-intro/122);walk(e,122,1-intro/122)
  }
  if(arrival>0)walk(m,118,arrival);
  if(arrival>0&&!reduced){
    g.save();g.globalAlpha=arrival;
    for(let i=0;i<38;i++){
      g.save();
      const fx=160*Math.sin(i*41)+130*arrival*Math.sign(Math.sin(i*41));
      const fy=-55-((i*41)%320)*Math.sin((a-.79)*2.24);
      g.translate(fx,fy);g.rotate(t*5+i*3);
      g.fillStyle=[red,yellow,cream,mint][i%4];g.fillRect(-3,-7,6,14);g.restore()
    }
    g.restore()
  }
  if(premium)footprint(g,ex,e,duel,t);
  shadow(g,hx+m.x*.7,105);if(arrival<.82)shadow(g,ex-e.x*.7,109);
  for(const [root,pose,dir] of [[hx,m,1],[ex,e,-1]]){
    if(root===ex&&arrival>.8)continue;
    for(const p of [pose.back,pose.foot]){
      const amount=clamp(1+(p[1]+16)/35);
      if(amount>0)oval(g,root+dir*(p[0]+8),0,30*amount,4*amount,'#23152590')
    }
  }
  dust(g,hx-70,-5,Math.max(m.counter,m.recoil,m.strike)*.8);
  dust(g,ex+60,-5,Math.max(e.strike,e.recoil));
  if(e.strike>.16)streak(g,23,-169,108,3.14+(e.move===0?.48:e.move===2?-.7:0),'#ff663e',e.strike);
  if(m.counter>.16)streak(g,-44,-161,118,-.34,yellow,m.counter);
  const drawHero=()=>{g.save();g.translate(hx,0);fighter(g,atlas,0,m,duel.balls,reduced?0:t,faces);g.restore()};
  const drawEnemy=()=>{g.save();g.translate(ex,-76*Math.sin(PI*arrival));g.scale(-1,1);g.globalAlpha=1-smooth((arrival-.42)/.38);fighter(g,atlas,wave+1,e,0,reduced?0:t,faces);tell(g,e,wave);g.restore()};
  if(m.counter>.04||m.def){drawEnemy();drawHero()}else{drawHero();drawEnemy()}
  if(premium&&e.guard>.18)closedGuard(g,ex,e);
  impact(g,m,t,duel);
  g.restore();
  const top=duel.hudHeight??h*(tall?.172:.11);
  const limit=ground-298*scale;
  const cy=(top+limit)*.5;
  const ui=Math.min(w/336,h/(tall?608:592),Math.max(.51,(limit-top)/109));
  g.save();g.translate(w/2,cy);g.scale(ui,ui);
  caption(g,duel,t);
  g.restore()
}

// The false step leaves a hollow mark. The real heel produces a solid
// stamp and a short fan of dust. This cue survives muted, arrow-free play.
function footprint(g,ex,e,d,t){
  const n=d.current;
  if(!n||t<n.start||t>n.hit-.055)return;
  const fake=n.fakeAt!=null&&t<n.wind;
  const c=fake?'#ff8161':yellow;
  const amount=fake?1:1-smooth((t-n.cue-.22)/.45);
  if(!amount)return;
  g.save();g.translate(ex+73,-2);g.globalAlpha=amount;
  if(!fake)oval(g,0,0,50,10,c);
  g.save();g.scale(1,.23);
  arc(g,0,0,52,0,TAU,ink,7);arc(g,0,0,52,0,TAU,c,4);
  g.restore();
  if(fake){
    for(let i=0;i<2;i++){
      const x=12+i*12;
      poly(g,cream,[x,-25,x+6,-25,x+6,-6,x,-6],ink,1.8)
    }
  }else{
    const burst=clamp((t-n.wind)/.255);
    if(!reduced)g.scale(1+burst*.14,1+burst*.14);
    poly(g,c,[18,-11,37,-42,34,-21,50,-23,27,-6],ink,2.2);
    poly(g,c,[-2,-22,3,-44,9,-24],ink,2.2)
  }
  g.restore()
}
function closedGuard(g,ex,e){
  if(e.guard<=.26)return;
  g.save();g.globalAlpha=e.guard*.91;g.translate(ex-74,-171);
  g.scale(.69,.69);sign(g,1,0,0,1.28,ink);sign(g,1,0,0,1,cream);g.restore()
}
function panel(g,main,sub,highlight=yellow,swatch=ink){
  g.save();g.rotate(-.024);
  band(g,0,135,42,swatch);
  text(g,main,0,-11,main.length>12?34:40,highlight,swatch===ink?0:4);
  text(g,sub,0,22,sub.length>24?18:21,cream,0,'Judul');
  g.restore()
}
function replyMeter(g,p,t,wait){
  const hit=wait?'Tunggu':'Balas!';
  const c=wait?cream:yellow;
  g.save();g.rotate(-.015);
  band(g,0,138,47);
  text(g,hit,-64,-14,wait?36:40,c);
  const sub=wait?p.slow?'KUNCI LAMA':'KILAT':'KETUK / SPASI';
  text(g,sub,61,-13,21,wait?'#ff9974':mint,0,'Judul');
  const x=time=>-114+228*clamp((time-p.hit)/(p.close-p.hit));
  g.fillStyle='#6f5d62';g.fillRect(-114,14,228,14);
  g.fillStyle=yellow;g.fillRect(x(p.open),14,114-x(p.open),14);
  g.fillStyle='#117267';g.fillRect(x(p.ideal-centerWindow),14,x(p.ideal+centerWindow)-x(p.ideal-centerWindow),14);
  g.fillStyle=cream;g.fillRect(x(p.ideal)-1.7,12,3.4,18);
  const xx=x(t);
  poly(g,cream,[xx-8,6,xx+8,6,xx+3,15,xx+3,31,xx-3,31,xx-3,15],ink,2);
  g.restore()
}
function duelCaption(g,d,t){
  const state=statusOf(d,t),n=d.current,p=d.last;
  if(state==='defend'&&d.active){cue(g,d.active,t,d);return}
  if(state==='fake'){
    panel(g,n.early?'Kepancing!':'Tipuan!','TUMIT NAIK • TUNGGU', '#ff9365');return
  }
  if(state==='plant'){
    panel(g,'Kaki menapak','BERSIAP BERTAHAN',mint);return
  }
  if(state==='counter'||state==='hold'){
    replyMeter(g,p,t,state==='hold');return
  }
  if(state==='hurt'){feedback(g,p,t,d);return}
  if(state==='answer'){
    const aim=p.counterAt!=null&&t<p.counterAt;
    const main=aim?moves[p.move].reply:responseNames[p.answer];
    const sub=p.answer==='late'?'CELAH TERLEWAT':p.answer==='block'?'MASIH DIKUNCI':
      aim?'SERANGAN BALIK':p.broke?(d.practice?'BALASAN MASUK!':d.wave===2?'SEGEL PECAH!':'LOLOS!'):
      d.practice?'BALASAN MASUK!':'+'+p.change+' POIN';
    panel(g,main,sub,p.landed?yellow:'#ff8963',p.answer==='bull'&&!aim?'#b1211b':ink);return
  }
  if(d.stopAt!=null||d.end==='lost'){
    panel(g,d.loss==='bakso'?'Aduh, kuah!':'Masih terkunci','COBA LAGI','#ff9674');return
  }
  if(!n){
    if(d.practice)panel(g,'Latihan usai',d.landed+' / '+d.notes.length+' BALASAN KENA');
    else if(d.wave===2)panel(g,'Jalan dibuka!','BAKSO AMAN, BANG!');
    else panel(g,'Permisi, Bang!',rounds[d.wave+1].name.toUpperCase()+' MENUNGGU');
    return
  }
  const stage=stageAt(d,t),boss=d.wave===2&&!d.practice;
  if(!p||boss&&stage!==p.phase){
    const main=d.practice?d.lesson?'Latih ronde':'Latih balasan':boss?'Ronde '+(stage+1)+' • '+phaseNames[stage]:rounds[d.wave].name;
    const sub=d.practice?'TEKAN TOMBOL EMAS':boss?['1 BALASAN HARUS KENA','AWAS LANGKAH TIPU','BACA BUKAAN LENGAN'][stage]:
      d.wave?'TUNGGU KAKI MENAPAK':'BERTAHAN, LALU BALAS';
    panel(g,main,sub);return
  }
  if(p.cleared||p.broke)panel(g,d.practice?'Bagus!':p.cleared?'Lolos!':'Kuah aman!',d.practice?'PERHATIKAN KAKI':'JAGA MANGKUKMU',mint);
  else panel(g,'Siap lagi!',n.slow?'TUNGGU BUKAAN':'AWASI KAKINYA')
}

// Three sampled, fully articulated poses teach the two decisions in one strip.
export function primer(canvas,look){
  if(!atlas.complete||!faces.complete)return;
  const d=new Tanding({practice:true,seed:'RT11'});d.look=look;
  const g=canvas.getContext('2d');
  g.save();g.scale(canvas.width/900,canvas.height/212);g.lineJoin='round';
  g.fillStyle=ink;g.fillRect(0,0,900,212);
  function paint(col,bg,pose,flip,tx,ty,scale){
    const base=col*300;
    g.save();g.translate(base,0);
    g.beginPath();g.moveTo(12,0);g.lineTo(300,0);g.lineTo(288,212);g.lineTo(0,212);g.clip();
    g.fillStyle=bg;g.fillRect(0,0,300,212);
    g.translate(150,98);g.save();
    for(let k=0;k<23;k++){
      g.rotate(TAU/23);
      poly(g,'#fffaac77',[31,0,238,-22,236,9])
    }
    g.restore();
    g.translate(tx-150,ty-98);g.scale(flip?-scale:scale,scale);
    fighter(g,atlas,flip?3:0,pose,5,0,faces);
    g.restore();
  }
  d.index=1;const n=d.current;
  paint(0,'#f67d5a',motion(d,false,n.fakeAt+.36),true,134,218,.81);
  g.save();g.translate(160,168);arc(g,0,0,30,0,TAU,cream,8);arc(g,0,0,36,0,TAU,ink,4);g.restore();
  paint(1,'#43bdaa',motion(d,false,n.cue+.21),true,132,202,.70);
  g.save();g.translate(488,190);arc(g,0,0,31,0,TAU,yellow,8);g.restore();
  d.t=n.hit-.111;d.play(n.move);d.update(.111);
  d.update(n.ideal-d.t);d.play(3);d.update(0);
  paint(2,'#ffbf30',motion(d,true,n.counterAt),false,101,217,.8);
  g.save();g.translate(847,66);g.scale(.56,.56);flash(g,0,0,.096,cream,false);g.restore();
  g.restore()
}
