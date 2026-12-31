// The wall is part of the original painted plate. Its neighbours are small
// articulated ink drawings anchored to that plate, behind the fighting plane.
const ink='#292036',cream='#fff1c5',gold='#ffc340';
const paths=new Map(),tau=2*Math.PI;
function line(g,d,c=ink,w=2,edge=ink){
  let p=paths.get(d);
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(c){g.fillStyle=c;g.fill(p)}
  if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke(p)}
}
function dot(g,x,y,rx,ry,fill,stroke=0){
  g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fill();
  if(stroke){g.strokeStyle=ink;g.lineWidth=stroke;g.stroke()}
}
const colors=[
  ['#ffb35d','#4e958f','#1d6270','#26212a'],
  ['#fda064','#dc6268','#99395e','#a72a50'],
  ['#faac56','#f4c33b','#e85a28','#306d55'],
  ['#b5693e','#4ca2bf','#30547c','#332133'],
  ['#f9aa53','#eb6930','#a83127','#be372a'],
  ['#db8d4c','#9d7db4','#604a7c','#ffa231']
];
function sleeve(g,x,dir,v,p,cheer){
  g.save();g.translate(x,-4);g.scale(dir,1);
  g.rotate(.25-v*(cheer?.78:.47));
  line(g,'M-6 2Q-13 -5 -8 -10L7 -18L17 -7L4 4Z',p[1]);
  line(g,'M5 -14Q7 -20 9 -27L8 -33 11 -37 15 -36 16 -40 20 -40 22 -37 25 -36 27 -30 23 -24 19 -22 16 -11 12 -8Z',p[0],1.7);
  line(g,'M10 -30L19 -31 17 -26M14 -35L15 -32M19 -36L20 -32M9 -18L16 -17',null,1.2);
  if(cheer)line(g,'M9 -21L19 -19 18 -15 7 -18Z',cream,1.3);
  g.restore()
}
function fan(g,x,y,size,id,dir,t,impulse,miss,reduced){
  const p=colors[id],i=impulse;
  const wobble=reduced?0:Math.sin(t*6+id*2.3);
  const jump=reduced?0:i*(miss?5:-8)+wobble*1.4;
  g.save();g.translate(x,y);g.scale(dir*size,size);
  g.lineCap='round';g.lineJoin='round';
  g.translate(0,jump);
  sleeve(g,-11,-1,i+Math.max(0,wobble)*.15,p,!miss&&i>.1);
  line(g,'M-18 19L-17 -8 Q-15 -17 -4 -16L9 -16Q20 -14 20 -4L21 22Z',p[1],2.3);
  line(g,'M-17 -4L-11 -7 -4 3 10 -4 3 4 -7 2 -20 13Z',p[2],0);
  line(g,'M-7 -14L1 -3 9 -14',null,3,cream);
  g.save();g.translate(1,-29);
  g.rotate((i*(miss?-.14:.13)+.051*wobble)*dir);
  if(id===1)line(g,'M-23 31L-19 -2Q-18 -24 2 -24Q22 -23 20 1L21 28 3 22 -5 28Z',p[3],2.6);
  if(id===3){
    for(let j=0;j<9;j++)dot(g,17*Math.sin(j*.54-2.16),-15*Math.cos(j*.54-2.16)-3,8,8,p[3],1.5)
  }
  if(id===5)line(g,'M-27 -4L-3 -28L26 -6Z',gold,2.4);
  dot(g,-13,5,5.5,6,p[0],2);
  line(g,'M-13 0Q-14 -16 -1 -15Q15 -17 16 -4L18 6 21 9 16 11Q15 20 3 20L-5 18Q-14 13 -13 0Z',p[0],2.1);
  line(g,'M-12 -2L-7 -4 -8 9 -2 17 -8 14 -12 8Z','#9d4c38',0);
  line(g,'M-11 -3L-15 4 -16 -8Q-10 -20 3 -18L16 -14 17 -8 7 -12 9 -7 3 -9 -9 -5 -7 1Z',ink,1.4);
  if(id===0){
    line(g,'M-17 -4L-20 -20Q-4 -26 13 -22L17 -9Z','#282339');
    line(g,'M-18 -8L14 -13',null,2,'#755e86');
    for(const xx of [-3,11])dot(g,xx,3,6.6,6.2,'#ffeab4',2);
    line(g,'M-8 1L-14 3M3 3L6 3M-12 4L-15 6',null,1.8);
    line(g,'M-4 12Q5 5 14 11L16 13 7 12 5 11 2 13Z',ink,1.2)
  }else if(id===1){
    line(g,'M-17 3Q-19 -20 -1 -21Q15 -21 18 -6L3 -14 -13 -5 -10 9 -2 19 -18 14Z','#f79a77',1.5);
    line(g,'M-10 -12Q-6 -16 3 -16',null,1.6,cream)
  }else if(id===2){
    line(g,'M-18 -5Q-23 -23 -6 -24Q11 -27 15 -12L28 -10Q28 -7 22 -6L8 -6Z',p[3],2.5);
    line(g,'M-11 -20Q-1 -26 4 -18L4 -10 -10 -10Z',cream,1.2);
    line(g,'M-6 -17L-2 -14 -6 -12Z',p[1],1)
  }else if(id===4||id===3){
    line(g,'M-17 -9L16 -14 16 -8 -17 -3Z',id===4?p[3]:cream,1.8);
    if(id===4)line(g,'M-15 -8L-34 -17 -25 -6 -34 -4 -28 3Z',p[3],1.6)
  }else if(id===5){
    line(g,'M-27 -6L-4 -27 28 -8 26 -4 -25 -2Z',gold,2);
    line(g,'M-18 -7L-5 -20 -10 -7M0 -19L8 -8 5 -17 16 -9',null,1.3,'#a0462e')
  }
  const open=i>.14;
  if(!reduced&&Math.sin(t*2.12+id*1.24)>.993&&!open){
    line(g,'M-6 4L0 4M8 3L14 3',null,2)
  }else for(const xx of [-2,11]){
    if(open&&id!==0)dot(g,xx,3,4.4,5,cream,1.1);
    dot(g,xx+1,open?2:3,1.7,open?2:2.5,ink)
  }
  if(id!==0){
    line(g,miss&&open?'M-8 -1L0 -5M9 -5L15 -2':'M-7 -2L1 -1M9 -1L15 -4',null,1.9);
    if(open&&miss)dot(g,6,13,3.7,4.4,ink);
    else if(open){
      line(g,'M-3 11Q4 13 13 9Q9 21 3 18Z',ink,1.2);
      line(g,'M2 17Q5 14 9 16L7 18Z','#ff7c74',0)
    }else line(g,'M1 13Q7 16 12 11',null,1.7)
  }else if(open)dot(g,6,15,2.4,2.6,ink);
  g.restore();
  if(i>.08||id===4)sleeve(g,12,1,i*.84+Math.max(0,-wobble)*.16,p,i>.1);
  g.restore();
  if(i<.13){dot(g,x+dir*11*size,y,5.7*size,3.4*size,p[0],1.4*size)}
}
export function neighbourhood(g,x,y,w,h,screen,duel,t,reduced){
  const n=duel.last;
  const miss=n?.result==='miss'||n?.answer==='block';
  const hit=n?.counterAt??(miss?n?.time:null);
  const age=hit==null?99:t-hit;
  const time=reduced?0:t;
  const scale=h/592;
  // Steam is visible whenever the cart enters the frame.
  if(x+.18*w>=0&&x<screen){
    g.save();g.translate(x+w*.064,y+h*.49);g.scale(scale,scale);
    for(let j=0;j<3;j++){
      const f=(time*.52+j/3)%1;
      g.save();g.translate(j*12-11+3*Math.sin(time*5+j*1.2),-8-32*f);
      g.globalAlpha=.78*Math.sin(f*Math.PI);
      line(g,'M0 0Q9 -8 1 -16T3 -30',null,2.3,cream);g.restore()
    }
    g.restore()
  }
  if(!duel.premium)return;
  const wall=y+.49*h;
  g.save();g.beginPath();g.rect(0,0,screen,wall+2*scale);g.clip();
  const visible=screen/w;
  const positions=visible>.72?[.222,.251,.334,.69,.72,.778]:visible>.5?
    [.213,.254,.34,.696,.734,.795]:[];
  if(!positions.length){
    const l=-x/w,r=l+visible;
    // Keep the centre clear for hands and the soup arc.
    const left=Math.max(.202,l+.039*visible),right=Math.min(.79,r-.039*visible);
    for(const xx of [left,left+.032,right-.032,right]){
      if(Math.abs(xx-(l+r)/2)>.238*visible)positions.push(xx)
    }
  }
  for(let j=0;j<positions.length;j++){
    const xx=x+positions[j]*w;
    if(xx<-scale*30||xx>screen+scale*30)continue;
    const id=(j+duel.wave*2)%6;
    const offset=age-.052-.044*(id%3);
    const reaction=offset>=0&&offset<.75?(reduced?.6:Math.sin(Math.PI*(offset/.75)**.61)):0;
    g.save();g.globalAlpha=.91;
    fan(g,xx,wall+(j%2?3:-1)*scale,scale*(.86+.1*Math.sin(j*4.1)),id,
      xx<screen*.5?1:-1,time,reaction,miss,reduced);
    g.restore()
  }
  g.restore();
  // Fingertips hook over the lip of the wall after the torso is clipped.
  for(let j=0;j<positions.length;j++){
    const xx=x+positions[j]*w;
    if(xx<-scale*30||xx>screen+scale*30||age>=.07&&age<.82)continue;
    const sign=xx<screen*.5?1:-1;
    dot(g,xx+sign*10*scale,wall+scale,5.8*scale,3*scale,colors[(j+duel.wave*2)%6][0],1.4*scale)
  }
}
export function dressStreet(g,w,h,look,t,reduced){
  if(look!=='senja'&&look!=='festival')return;
  const sunset=look==='senja';
  if(sunset){
    const dusk=g.createLinearGradient(0,0,0,h);
    dusk.addColorStop(0,'#371454a9');dusk.addColorStop(.42,'#e8542668');
    dusk.addColorStop(.72,'#ff883343');dusk.addColorStop(1,'#3c234076');
    g.fillStyle=dusk;g.fillRect(0,0,w,h)
  }
  const sc=Math.min(h/590,w/620);
  const time=reduced?0:t;
  for(const dir of [1,-1]){
    g.save();g.translate(dir===1?0:w,0);g.scale(dir,1);
    g.beginPath();g.moveTo(0,h*.245);g.quadraticCurveTo(w*.24,h*.171,w*.38,-4);
    g.strokeStyle=ink;g.lineWidth=Math.max(sc*2,1.4);g.stroke();
    for(let j=0;j<5;j++){
      const u=j*.174+.064;
      const xx=w*(.48*u-.10*u*u),yy=h*(.245-.148*u-.097*u*u)-4*u*u;
      g.save();g.translate(xx,yy);g.scale(sc,sc);
      g.rotate(.14*Math.sin(time*3+j*2.37+dir*.8)+(sunset?0:-.26));
      if(sunset){
        line(g,'M0 0V11M0 44V56',null,2);
        dot(g,0,27,29,31,'#ffdb4925');
        dot(g,0,27,15,20,'#ff682d',2.2);
        dot(g,-1,26,9,17,'#ffbd39');
        line(g,'M-9 9H9V13H-9ZM-9 41H9V45H-9Z',ink,1.4);
        line(g,'M-13 20Q-1 24 13 20M-14 29Q-1 33 14 29',null,1.5,'#992b2e');
        dot(g,-6,25,3.5,8,cream);
        line(g,'M-4 49L3 49 5 61 -1 57 -4 60Z',gold,1.4)
      }else{
        line(g,'M-18 0L18 -2 7 38 -5 49 -7 36Z','#ee3327',2.1);
        line(g,'M-11 20L13 17 7 38 -5 48 -7 36Z',cream,1.6);
        line(g,'M-15 0L-4 36 -4 25Z','#8f3026',0)
      }
      g.restore()
    }
    g.restore()
  }
}
