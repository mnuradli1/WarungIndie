// Boneka tinta. Kepala, tangan, tubuh dan sepatu bergerak pada engsel terpisah.
const ink='#201323',honey='#ffb068',peach='#ffcb89',shadow='#c55d3b',gold='#ffcf45'
const paths=new Map()
let c
function path(shape,fill,line=ink,w=2.2){
  let p=paths.get(shape)
  if(!p){p=new Path2D(shape);paths.set(shape,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
}
function oval(x,y,a,b,color,l=null,w=1.6){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2)
  if(color){c.fillStyle=color;c.fill()}
  if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke()}
}
function at(x,y,r=0,a=1,b=a){c.save();c.translate(x,y);c.rotate(r);c.scale(a,b)}
function end(){c.restore()}
function line(x,y,X,Y,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
// Fixed ink layers share small transparent canvases. The rigs still articulate
// each limb, eye line, head, torso and guest independently in world space.
const layers=new Map()
function printLayer(key,x,y,w,h,paint,v,u){
  let paper=layers.get(key)
  if(!paper){
    const dst=c
    paper=document.createElement('canvas')
    paper.width=2*w;paper.height=2*h
    c=paper.getContext('2d')
    c.setTransform(2,0,0,2,-x*2,-y*2)
    c.lineCap=c.lineJoin='round'
    paint(v,u)
    c=dst
    layers.set(key,paper)
  }
  c.drawImage(paper,x,y,w,h)
}
let petals
function flower(x,y,r,color='#ffedaa'){
  if(!petals){
    petals=new Path2D()
    for(let i=1;i<=5;i++){
      const a=i*Math.PI*.4,xx=-Math.sin(a)*3,yy=Math.cos(a)*3
      petals.moveTo(xx+1.6*Math.cos(a),yy+1.6*Math.sin(a))
      petals.ellipse(xx,yy,1.6,2.8,a,0,Math.PI*2)
    }
  }
  at(x,y,.22,r)
  c.fillStyle=color;c.fill(petals)
  oval(0,0,1.6,1.6,'#db6415')
  end()
}
function flex(x,y,k,l,X,Y,col,w){
  for (let i=0;i<2;i++){
    let color=i?col:ink,z=i?w:w+4
    c.beginPath();c.moveTo(x,y);c.lineTo(k,l);c.lineTo(X,Y)
    c.lineJoin='round';c.lineWidth=z;c.strokeStyle=color;c.stroke()
  }
}
function shoe(x,y,a,far){
  at(x,y,a)
  path('M-5 -4 Q-2 -9 3 -6 Q14 -6 12 -1 Q9 2 -5 0 Z',far?'#251824':'#53363a',ink,2.5)
  path('M-4 -1 L10 -2',null,'#f8b861',1.55)
  end()
}
function eye(x,y,a,b,look,blink,pitch=0){
  if(blink){line(x-a,y,x+a,y,2.1,ink);return}
  oval(x,y,a,b,'#fffee8',ink,1.6)
  oval(x+look*(a-2.6),y+.5+pitch,2.15,b*.61,ink)
  oval(x+look*(a-2.6)+.45,y-.9+pitch,.85,1.15,'white')
}
function boy(panic,blink){
  path('M-14 12 Q-26 6 -20 -8 Q-27 -12 -26 -20 Q-22 -17 -15 -18 Q-16 -23 -11 -26 Q-12 -19 -3 -21 Q8 -28 14 -21 Q24 -21 24 -8 L17 7 Z','#432839')
  path('M-14 6 Q-17 -10 -8 -14 Q5 -19 16 -12 Q21 -9 19 0 L23 4 Q24 7 19 7 Q17 22 4 21 Q-6 22 -13 14 Q-23 17 -23 8 Q-23 1 -14 6Z',honey,ink,2.6)
  path('M-12 5 Q-8 20 11 19 C4 24 -9 19 -13 12 Q-19 16 -21 8 Q-18 9 -16 6Z',shadow,null)
  path('M-19 9 Q-17 7 -15 11 M-11 13 L-9 11 M-8 14 L-6 12',null,'#963428',1.3)
  oval(17,9,2,2,'#fa8356')
  eye(13.7,-.4,4.8,6.7,.75,blink)
  eye(2.6,.5,6.3,7.2,.7,blink)
  path('M-5 -5 Q-3 -12 1 -10 L6 -7 M11 -8 L15 -11 L18 -10',null,ink,2.9)
  path('M8 5 L12 5 L11 7',null,'#7d2e20',1.25)
  if(panic){
    oval(8,13.6,5.5,5,ink);oval(8,15,3.5,2,'#ff5466')
  }else{
    path('M-1 14 Q6 7 15 11 L16 15 Q8 14 4 17 Q0 18 -1 14Z','#fff3d4',ink,1.6)
    path('M5 13 L6 15 M10 12 L11 14',null,shadow,.85)
  }
  path('M-15 7 Q-21 1 -19 -10 Q-25 -9 -27 -15 Q-22 -13 -13 -20 Q-18 -22 -14 -29 Q-13 -24 -3 -24 Q6 -25 9 -31 Q11 -24 8 -22 Q21 -26 25 -18 Q31 -11 22 -6 Q14 -4 8 -15 Q-1 -10 -9 -11 L-11 4Z',ink,ink,1.8)
  path('M-20 -13 Q-9 -22 1 -19 Q-13 -16 -14 -9 M5 -20 Q19 -25 24 -13 Q18 -18 13 -15','#604252',null)
  path('M-25 -16 Q-17 -14 -11 -23 M0 -24 Q7 -25 9 -30 M14 -22 Q23 -23 26 -15',null,'#ffc062',1.7)
  path('M-9 -4 Q-17 6 -10 7 Q-6 6 -9 -4Z','#bcffff',ink,1.1)
}
export function hero(ctx,h,t,danger,hidden,relief){
  c=ctx
  const motion=Math.min(1,Math.hypot(h.vx,h.vy)/135),swing=Math.sin(h.stride)*motion
  const sneak=h.bend||0,pass=h.hand||0,cast=h.throwing?Math.sin(Math.PI*h.throwing/.48):0
  const crouch=(hidden?6:danger?3:0)+sneak*6, lift=Math.abs(swing)*(3-sneak*2)+Math.sin(t*4)*1.1
  at(h.x,h.y,0,h.face,1)
  for(let i of [-1,1]){
    const liftFoot=Math.max(0,Math.cos(h.stride)*i)*motion*(8+sneak*3)
    let x=i*5+i*swing*(6+6*Math.abs(h.vx)/166),y=-2-liftFoot+i*swing*h.vy*.041
    flex(i*5,-26-lift+crouch,x*.7+5+crouch/2+sneak*4,-15-liftFoot-sneak*2,x,y-4,i<0?'#352536':'#504052',8)
    shoe(x,y,(-swing*i)*.2+sneak*(.12+liftFoot*.017),i<0)
  }
  at(1,-26-lift+crouch,.08+motion*.17+sneak*.15-pass*.18)
  let hand=22+swing*9
  if(cast||pass||h.tray){
    const a=25+pass*12+cast*10,b=-14-6*pass-29*cast-swing*1.3
    flex(8,-20,19,-4-10*cast,a,b,honey,7)
    oval(a,b,4.9,5.2,peach,ink,2)
    if(h.tray&&!cast){
      at(a+3,b-3,-.08-motion*.17-sneak*.15+pass*.18-swing*.068,.83)
      tray(t,swing);end()
    }
  }else if(hidden&&!motion){
    flex(9,-20,25,-16,26,-37,honey,7)
    for(let j of [-1,1]){
      line(26,-39,26+j*5,-47,6,ink)
      line(26,-39,26+j*5,-47,3.3,peach)
    }
    oval(26,-36,5,5.5,peach,ink,2)
  }else{
    flex(9,-20,hand-5,-8,hand,-13+swing*7,honey,6.8)
    oval(hand,-13+swing*7,4.8,5,peach,ink,2)
  }
  path('M-13 -22 Q-1 -34 11 -26 L17 -15 L12 -12 L14 2 Q-1 6 -17 3 L-14 -12Z',h.look==='senja'?'#ec6527':h.look==='festival'?'#314ddb':'#049b9c',ink,2.7)
  path('M-14 2 L-12 -13 L3 -23 L-5 -4 L11 2Z',h.look==='senja'?'#a1243f':h.look==='festival'?'#322471':'#005968',null)
  path('M1 -25 L5 -15 L10 -25 M5 -15 L8 2',null,ink,1.6)
  flower(1,-9,.8);flower(12,-18,.57);flower(-8,0,.65)
  if(h.tray){
    path('M-10 -24 L-8 -13 L9 -13 L10 -23 L14 1 Q3 10 -14 5Z','#fef2c9',ink,1.7)
    line(-10,1,11,0,2,'#bd2c42')
  }
  if(h.press){
    at(5,-24,h.swing*.62+.1)
    path('M-7 0 L0 13 L6 0',null,'#ffd334',2.3)
    passCard(0,18,.65);end()
  }
  let x=-16-swing*(h.bags?6:9),y=h.bags?-9+swing*4:-4+swing*9
  flex(-9,-20,x-4,-10,x,y,honey,7)
  path('M-3 -18 Q-10 -29 -17 -24 L-23 -13 L-11 -8Z',h.look==='senja'?'#d34426':h.look==='festival'?'#263fd4':'#067d84',ink,2)
  flower(-14,-17,.95)
  if(h.bags){
    at(x,y,h.swing*h.face-.14)
    souvenir(c,0,13,0,.7)
    end()
  }
  oval(x,y,5,5.5,peach,ink,2)
  at(3+motion*3,-42,-.12+Math.sin(t*3)*.038-swing*.05)
  const blink=(t>0&&t%3.7<.085)||relief>.78||hidden&&!motion
  if(h.closeup)boy(danger,blink)
  else printLayer('boy'+(danger?2:0)+(blink?1:0),-34,-36,68,63,boy,danger,blink)
  if(h.look==='festival'){
    path('M-19 -8 Q4 -14 23 -10 L21 -15 Q3 -19 -20 -13Z','#fff6dd',ink,1.3)
    path('M-20 -13 Q7 -20 22 -15 L20 -20 Q4 -24 -21 -18Z','#ff2450',ink,1.3)
    at(-19,-13,swing*.2)
    path('M0 0 Q-8 11 -17 8 L-13 4 L-19 -3 L-3 -4Z','#e9203f',ink,1.7)
    flower(-2,-1,1.22);end()
  }
  if(h.look==='senja'){
    at(-6,-16,-.025+Math.sin(t*4)*.02)
    path('M-16 7 Q-23 -4 -9 -11 Q-2 -19 15 -8 L24 3 Q-5 2 -16 7Z','#8a243d',ink,2)
    path('M-18 1 Q0 -8 21 0 M-12 -4 L-4 -1 L3 -8 L13 -1',null,gold,2.4)
    end()
  }
  if(h.tray){
    at(-1,-20,-.05)
    path('M-21 9 L-19 -9 Q1 -17 18 -11 L21 5Z','#302335',ink,2.6)
    path('M-14 -9 L-13 5 L-7 5 L-3 -10Z','#61435f',null)
    path('M-19 6 Q-1 2 20 2',null,gold,2)
    end()
  }
  end();end();end()
}
const kebayas=[['#f22474','#a50b52'],['#a559ed','#612977'],['#ff613e','#ba2641'],['#c63f90','#8e1c4e'],['#fc3862','#a61950']]
function makeup(){
  path('M-21 8 C-30 -14 -8 -24 9 -18 Q26 -14 20 7Z','#43283b',ink,2.5)
  path('M-17 -5 Q0 -19 16 -6 L19 1 Q27 11 15 16 Q1 27 -13 16 Q-25 16 -19 5 Z',honey,ink,2.7)
  path('M-17 3 Q-19 10 -6 13 Q5 23 17 13 Q3 25 -11 16 Q-23 15 -17 3',shadow,null)
  path('M-18 3 Q-29 -12 -9 -18 Q7 -24 18 -12 Q21 -8 20 -2 Q12 -2 4 -13 Q-4 -8 -15 -5 L-14 2Z',ink)
  path('M-20 -6 Q-16 -17 1 -17 Q-4 -14 -6 -11Z M3 -17 Q16 -14 16 -8Z','#74505d',null)
  path('M-21 -17 Q-18 -28 -8 -24 M4 -19 Q15 -18 19 -10',null,'#ffd052',1.5)
  flower(-19,-11,1.1,gold)
  for(let j of [-1,1]){
    oval(j*17,9,3.5,4,gold,ink,1.4)
    oval(j*17,8,1,1,'white')
    oval(j*12,7,3.9,2.25,'#f68059')
  }
}
function face(look,shout,pose,i,blink,pitch,headX){
  const bunX=-13*headX
  const bunY=-15-4*pitch
  oval(bunX,bunY,12,11,'#3a2231',ink,2.6)
  oval(bunX-1,bunY+2,11,7,ink)
  printLayer('makeup',-30,-32,60,60,makeup)
  at(headX*3,pitch*2.4)
  eye(-5,1,5.45,4.35,look,blink||pose,pitch*1.5)
  eye(7,1,5.25,4.35,look,blink||pose,pitch*1.5)
  path('M-12 -5 Q-10 -11 -3 -5 M3 -5 Q10 -12 12 -6',null,ink,2.15)
  path('M-15 -4 Q-3 -3 1 3 Q-11 10 -15 -4 M1 3 Q6 -3 16 -4 Q12 10 1 3Z','#ac355013',ink,2)
  path('M-10 0 L-6 1 M9 1 L12 0',null,'white',1.3)
  path('M-1 6 Q2 3 5 6',null,'#922832',1.3)
  path(shout||pose?'M-6 8 Q0 10 10 7 Q8 17 3 17 Q-2 17 -6 8Z':'M-5 9 Q2 11 10 7 Q2 17 -5 9Z','#bb1748',ink,1.65)
  if(shout||pose)path('M-4 9 Q1 11 8 8 Q5 13 -2 11Z','#fffae6',null)
  end()
}
function dress(i){
  const [col,dark]=kebayas[i]
  path('M-17 -22 Q-1 -34 16 -22 Q21 -15 15 -8 L21 5 L6 10 L1 5 L-12 10 L-22 6 L-17 -6 Q-22 -14 -17 -22Z',col,ink,2.6)
  path('M-15 -7 L3 -4 L-12 8 L-19 5 M4 -5 L16 0 L8 0 L7 7',dark,null)
  path('M-12 -20 Q-1 -1 14 -20',null,'#fff0aa',3)
  flower(-11,2,.58);flower(12,3,.56)
}
export function aunt(ctx,q,t,flash){
  c=ctx
  const f=Math.cos(q.a),pitch=Math.sin(q.a),side=Math.cos(q.shoulders),headX=Math.cos(q.head)
  const pose=flash>0, clap=pose?Math.sin(t*15):0
  const greet=!q.alert&&q.wave?Math.sin(Math.PI*q.wave/1.43):0
  const grab=!q.alert&&q.glance?.active
  const sway=Math.sin(t*4.5+q.phase),step=Math.sin(q.stride)*Math.min(1,q.speed/17)
  const [col]=kebayas[q.i]
  at(q.x,q.y)
  for(const j of [-1,1]){
    at(7*j+step*j*(q.dx?6:1.1),-1+step*j*(q.dy?4:2),0,side<-.25?-1:1,1)
    shoe(0,0,step*j*.12,j<0);end()
  }
  at(side*2,-25+sway*.85-Math.abs(clap*3)-Math.abs(step)*1.6,sway*.029+side*.11,1-Math.abs(side)*.1,1)
  path('M-15 -5 L16 -5 L19 18 Q7 23 -18 19Z','#713141')
  path('M-12 7 L-16 17 M-7 16 L0 6 M4 16 L10 8 M15 10 L12 17',null,'#ffae43',3)
  for(let j of [-1,1]){
    let h=(j>0)===(f>=0)&&q.alert
    let x=pose?24: h?35:17, y=pose?-33+clap*3:h?-19+pitch*15:-6+j*side*4+j*step*4
    if(greet&&j===(f>0?1:-1)){x+=greet*(11+Math.sin(t*21)*6);y-=greet*34}
    else if(grab){x+=6+j*7*f;y-=j===(f>0?1:-1)?20:2}
    flex(j*13,-18,j*(23+greet*3),-10+(pose?-10:-greet*12),j*x,y,col,10)
    oval(j*x,y,4.7,5.1,honey,ink,2)
    if(pose) {
      line(j*x,y-3,j*(x+3),y-10,3,honey);line(j*x,y-3,j*(x-3),y-9,3,honey)
    }
  }
  printLayer('kebaya'+q.i,-25,-36,50,51,dress,q.i)
  flower(2+side*4,-6,.9,gold)
  const gaze=pose?0:headX
  at(4*gaze,-38+(pose?0:pitch*3),q.alert?-.17*gaze:gaze*.11+sway*.03-.065*q.turn)
  face(pose?0:f,q.alert||!!grab,pose,q.i,t>0&&(t+q.phase+5)%3.4<.09,pose?0:pitch,gaze)
  if(q.alert&&!pose){
    line(19,0,26,-4,2.5,gold)
    line(21,5,29,6,2,gold)
  }
  end();end();end()
}
function guest(j){
  const tone=j===-1?'#c97843':j===1?'#ffb765':'#f99c56'
  const shirt=j===-1?'#348588':j===1?'#6a4a83':'#f4b22c'
  line(-5,-14,-6,0,7,ink);line(5,-14,6,0,7,ink)
  if(j)flex(9*j,-23,18*j,-19,22*j,-39,shirt,6)
  if(j){oval(22*j,-40,4,5,tone,ink);line(22*j,-42,19*j,-48,3,tone);line(22*j,-41,25*j,-48,3,tone)}
  path('M-12 -24 Q0 -35 12 -24 L15 -6 L-15 -6Z',shirt,ink,2.4)
  flower(-6,-13,.7);flower(8,-20,.48)
  if(j>0)oval(0,-38,18,22,'#8f6b9b',ink,2.4)
  oval(0,-38,14,15,tone,ink,2.2)
  if(j<=0)path('M-14 -38 Q-22 -53 -8 -54 Q8 -60 15 -51 L15 -40 L9 -47 Q3 -41 -10 -45Z',ink)
  if(j===-1)path('M-15 -46 L-14 -59 Q0 -62 14 -59 L15 -46Z','#392c42',ink)
  path('M-10 -37 Q-7 -42 -4 -37 M4 -37 Q7 -42 10 -37 M-5 -33 Q0 -25 5 -33Z','white',ink,1.9)
  if(!j){
    path('M-11 -23 H-5 V-26 H5 V-23 H11 V-10 H-11Z','#314351',ink)
    oval(0,-16,5,5,'#72efe4',ink)
    oval(1,-17,2,2,'white')
    oval(-10,-15,3.5,4,tone,ink);oval(10,-15,3.5,4,tone,ink)
  }
}
export function crowd(ctx,o,t){
  c=ctx
  at(o.x,o.y-2)
  for(let j of [-1,1,0]){
    at(j*30,j?1:8,Math.sin(t*3+j)*.03+j*.16)
    printLayer('guest'+j,-30,-67,60,74,guest,j)
    end()
  }
  end()
}
export function souvenir(ctx,x,y,r,s=1) {
  c=ctx;at(x,y,r,s)
  path('M-6 -9 C-7 -27 7 -27 6 -9',null,ink,4)
  path('M-6 -9 C-7 -27 7 -27 6 -9',null,gold,1.6)
  path('M-13 -11 L11 -11 L16 13 L-15 13Z','#ff333d',ink,2.65)
  path('M9 -9 L10 10 L-12 10 L-3 12 L14 12Z','#ac1647',null)
  path('M-10 -7 H6 M-11 9 H8',null,gold,1.25)
  flower(-1,1,1.48,'#fff2aa')
  end()
}

// A server goes around the stationary trolley at the end of each trip.
// The two hands are constrained to the handle, while his weight shifts under braking.
function server(t,clock,still){
  const endStop=t.stop===0||t.stop===2
  const turning=t.trips+t.elapsed>4&&endStop&&t.wait>0
  const f=turning?Math.max(0,Math.min(1,(2.35-t.wait)/1.46)):1
  const side=Math.cos(f*Math.PI)*t.dir, back=Math.sin(f*Math.PI)
  const speed=Math.min(1,Math.abs(t.vx)/110+back)
  const mark=turning?f*26:t.step
  const stride=Math.sin(mark)*speed
  const lean=t.warning?.22:0
  const x=side*92,y=10-back*49
  const dir=side>0?-1:1
  at(x,y,0,dir,1)
  for(let j of [-1,1]){
    const dx=j*(6+stride*12),dy=-2-7*Math.max(0,j*Math.cos(mark))*speed
    flex(j*4,-26,dx*.7+2,-13,dx,dy-4,j===-1?'#382638':'#56334a',8)
    shoe(dx,dy,-.16*stride*j,j===-1)
  }
  const rise=Math.abs(stride)*2
  at(0,-24-rise,.025+speed*.18-lean)
  path('M-16 3 Q-17 -18 -11 -26 L8 -27 Q15 -22 12 2Z','#fff5ce',ink,2.4)
  path('M-14 -21 L-8 -25 Q-6 -5 4 -6 L12 -12 L12 3 L-15 4Z','#ad2343')
  path('M-14 -3 L10 -3 M-11 1 L10 1',null,gold,1.3)
  path('M-8 -26 L-2 -15 L3 -19 L8 -15 L9 -24',null,'#964838',1.4)
  flower(-10,-10,.56)
  at(2,-41,-.08+lean*.85)
  path('M-14 -3 Q-18 18 3 18 Q17 18 16 5 L19 4 L14 -9 L-10 -10Z',honey,ink,2.4)
  path('M-15 -2 L-10 6 Q-14 0 -18 5 Q-20 9 -12 10 Q-10 16 6 16 Q-13 25 -17 6Z',shadow,null)
  oval(-12,6,3.9,4.6,honey,ink,1.6)
  path('M-15 4 L-19 -17 L17 -15 L17 -8 Q8 -4 -9 -4 L-9 4Z',ink)
  path('M-18 -11 L-18 -24 Q0 -29 14 -23 L17 -9 Q-4 -5 -18 -11Z','#423143',ink,2.5)
  path('M-15 -20 L-12 -9 L-5 -9 L-2 -23Z','#624c59',null)
  path('M-17 -11 Q1 -8 16 -10',null,gold,1.7)
  eye(1,1,5.2,5.6,1,false);eye(11,.7,4.2,5,1,false)
  path('M-6 -5 L4 -7 M8 -6 L13 -7',null,ink,2.3)
  if(t.warning||t.waitingForSpace)oval(8,11,4,4.1,'#a41638',ink)
  else path('M-1 9 Q6 17 13 8 Q4 10 -1 9Z','white',ink,1.3)
  path('M-7 -2 Q-11 6 -7 6 Q-4 6 -7 -2Z','#83f8ff',ink,1.1)
  end();end()
  const reach=1-back
  const elbow=9+9*reach
  flex(-8,-40,elbow-8,-28-rise,15+reach*8,-32,honey,7)
  path('M-15 -44 Q-13 -53 -4 -48 L3 -37 L-10 -31Z','#ffebbf')
  line(-10,-34,1,-40,2,'#d85a32')
  oval(16+reach*8,-33,5,5.2,peach,ink,1.7)
  end()
}
function wheel(x,angle){
  at(x,15,angle)
  oval(0,0,8.2,8.2,'#51414e',ink,2.3)
  oval(0,0,5.2,5.2,'#281e2a','#c1afa5',1.45)
  line(-4,0,4,0,1.5,'#e0d9c1');line(0,-4,0,4,1.5,'#e0d9c1')
  oval(0,0,2.5,2.5,gold,ink,1)
  end()
}
export function trolley(ctx,t,clock,still){
  c=ctx
  at(t.x,t.y)
  const moving=Math.min(1,Math.abs(t.vx)/120)
  const bump=still?0:Math.sin(t.wheel*2)*moving
  server(t,clock,still)
  for(const j of [-1,1]){
    line(56*j,-20,68*j,-22,7,ink)
    line(56*j,-20,68*j,-22,3,gold)
    line(57*j,-17,57*j,9,6,ink)
    line(57*j,-17,57*j,9,3,'#d8b47d')
    wheel(j*51,still?0:t.wheel)
    oval(j*65,4,4,5,t.warning?'#ff2150':'#9f3444',ink)
    if(t.warning)oval(j*65,3,2,2.6,'#fff887')
  }
  at(0,bump)
  path('M-65 -26 L-58 -46 L56 -46 L65 -26 L65 8 L-65 8Z','#156c68',ink,2.9)
  path('M-62 -24 H62 V5 H-62Z','#0a4146',null)
  path('M-63 -22 Q-39 6 -13 -20 Q7 4 26 -23 Q40 -6 63 -21',null,gold,2.5)
  path('M-64 4 H64 L65 11 H-64Z','#d17f35',ink,2.2)
  line(-61,6,62,6,2,'#ffde72')
  path('M-66 -29 L-58 -47 H58 L66 -29 V-22 H-66Z','#bb2244',ink,2.2)
  line(-63,-27,63,-27,2.6,'#ffcc48')
  flower(-14,-17,1,gold);flower(25,-17,1,gold)
  for(let i=0;i<5;i++){
    const x=-45+(t.warning?1:0)*i*t.dir*.7-bump*.33*i
    oval(x,-34-i*3.2,14,5,'#fff3c9',ink,1.5)
    oval(x,-34-i*3.2,9,3.2,'#c3d7c7')
  }
  for(const x of [-9,34]){
    at(x,-40+x*.018,(still?0:bump)*.015)
    oval(0,3,22,6,'#5d4e54',ink,1.8)
    path('M-20 1 Q-19 -17 0 -19 Q18 -17 20 1 Q2 8 -20 1Z','#a0b2bb',ink,2)
    path('M-3 -17 Q-15 -15 -17 -2 L-11 0 Q-10 -11 -3 -17Z','#fffde4',null)
    path('M9 -14 Q14 -10 17 0 L9 2Z','#425065',null)
    line(-19,1,19,1,2.5,'#ffd261')
    oval(0,-19,5,3.4,gold,ink,1.6)
    if(!still){
      const f=(clock*.86+(x>0?.5:0))%1
      c.globalAlpha=.77*(1-f)
      at(-13,-14-24*f,.1-t.dir*moving*.55)
      path('M0 0 C8 -8 -8 -8 1 -17',null,'#fff9d4',2.5)
      end();c.globalAlpha=1
    }
    end()
  }
  end();end()
}

// A full glass bobs a little behind the rim and the tray tilts against the wrist.
function tray(t,s=0){
 oval(0,1,20,4,ink)
 oval(0,-2,21,4,'#efffff',ink,1.7)
 line(-14,0,12,0,1.8,'#7c9eb9')
 for(const j of [-1,1]){
   at(j*7,-3,-s*.064+Math.sin(t*4+j)*.022)
   path('M-6 -15 L6 -15 L4 0 L-4 0Z','#d6ffff',ink,1.5)
   path('M-5 -11 L5 -11 L3 -1 L-3 -1Z','#ee6b23',null)
   line(-3,-12,-2,-5,1.6,'#fffeb6')
   line(1,-9,3,-19,1.5,ink)
   line(3,-19,6,-20,1.4,ink)
   oval(-3,-14,3.6,3.6,gold,ink,1.1)
   end()
 }
}
function passCard(x,y,s){
 at(x,y,.13,s)
 path('M-10 -6 H10 V8 H-10Z','#fffbe1',ink,1.8)
 path('M-10 -7 H10 V-2 H-10Z','#e42565',ink,1)
 oval(-5,2,2.8,3,'#2272a4')
 line(0,1,7,1,1.6,ink);line(0,5,5,5,1.3,ink)
 end()
}
export function token(ctx,id,x,y,t,k=1,r=0){
 c=ctx;at(x,y,r,k)
 if(id==='danu')tray(t,0);else passCard(0,-7,1.25)
 end()
}
function camera(){
 path('M-14 -6 H-9 L-6 -10 H3 L6 -6 H14 V8 H-14Z','#56355b',ink,2.2)
 path('M-14 -5 H13 V-2 H-14Z','#efe7cc',null)
 oval(2,1,7,7,'#92e6e5',ink,2)
 oval(2,1,4.7,4.7,'#25395b',ink)
 oval(4,0,2,2,'#fff6e4')
 line(-11,2,-8,2,2,gold)
}
function cookHead(){
 path('M-16 -8 Q-19 8 -12 17 Q-4 24 12 17 L17 10 L21 5 L16 1 L16 -14 Z','#d77346',ink,2.6)
 path('M-11 -10 L14 -10 L16 1 L20 5 L15 8 Q11 20 -3 17 Q-12 13 -11 -10Z','#f49b57',null)
 path('M-15 6 Q-18 0 -22 5 Q-23 13 -13 12Z','#e69055',ink,1.6)
 path('M-17 7 L-16 0 L-19 -13 L14 -12 L17 -5 Q10 -1 -9 -3 L-11 6Z',ink)
 path('M-21 -9 L-19 -26 Q-6 -31 16 -26 L19 -10 Q-2 -4 -21 -9Z','#451f33',ink,2.6)
 path('M-18 -24 L-17 -12 L-9 -10 L-6 -26Z','#794158',null)
 path('M-20 -12 Q-4 -9 17 -14 M-13 -20 L-9 -17 L-4 -21',null,gold,1.6)
 path('M-8 -4 L2 -5 M8 -6 L14 -5',null,ink,2.7)
 path('M-3 10 Q3 5 6 8 Q9 5 15 9 Q11 12 6 10 Q0 13 -3 10Z',ink,ink,1.2)
 path('M1 13 Q8 18 12 12Z','#fffee2',ink,1.4)
}
function lensHead(){
 path('M-21 20 Q-19 7 -23 1 C-27 -25 2 -37 16 -19 Q28 -10 21 15 L24 24 Q9 17 -6 26Z','#f99f23',ink,2.5)
 path('M-20 6 Q-23 -26 8 -22 Q-15 -18 -13 10 L-7 20 L-18 17Z',gold,null)
 path('M-10 -8 Q-14 12 -3 17 Q12 22 17 9 L21 5 L17 2 Q16 -7 8 -13 Q1 -8 -10 -8Z',peach,ink,1.9)
 path('M-11 -7 Q-13 9 -4 14 Q-2 16 6 18 Q-13 21 -11 -7Z',honey,null)
 path('M-6 -4 L2 -7 M9 -7 L13 -6',null,ink,2)
 path('M-3 10 Q4 13 12 8 Q10 21 -3 10Z','#bd2656',ink,1.5)
 path('M-2 10 L11 8 L8 11 L2 12Z','#fffde8',null)
 oval(-7,8,3,1.7,'#ed6a61')
 path('M-18 1 Q-18 -15 -6 -18 M-17 9 Q-10 24 6 19',null,'#af3a39',1.6)
 flower(-15,9,1,'#ffeded')
}

// Each guest has a different resting pose, gaze, handoff and post-handoff gesture.
export function helper(ctx,p,t,pass=0,face=-1,close=false){
 c=ctx
 const danu=p.id==='danu',s=Math.sin(3.1*t+(danu?0:1.6)),blink=t>0&&(t+(danu?.8:1.7))%3.2<.1
 const cheer=p.got&&!pass?Math.sin(t*6)*.5+.5:0
 const jacket=danu?'#b12440':'#136b7e',accent=danu?'#fce6b9':'#58d9bd'
 at(p.x,p.y,0,face,1)
 for(const j of [-1,1]){
   flex(j*6,-24,j*7,-15,j*8,-6,danu?'#3e2c40':'#762846',8)
   shoe(j*8,-2,0,j<0)
 }
 at(0,-23+s*.86-pass*3,pass*.18+s*.023)
 if(!danu){
   path('M-14 -1 L11 -2 L20 15 Q0 20 -18 16Z','#9e3260')
   path('M-12 14 L-8 9 L-3 14 L2 9 L7 14 L12 9 L14 13',null,gold,1.5)
 }
 path('M-16 5 Q-16 -24 -7 -27 L10 -25 Q14 -20 16 4Z',jacket,ink,2.7)
 path('M-8 -23 L0 -10 L10 -22 L6 -25 L-6 -26Z',accent,ink,1.7)
 path('M-12 -4 Q-1 -1 14 -5 M3 -15 L5 2',null,gold,1.5)
 if(danu)flower(-8,-8,.66)
 else path('M-9 -22 L2 1 L13 -22',null,ink,3)
 const x=23+pass*15,y=-11-9*pass-16*cheer
 flex(11,-18,22,-4-pass*7,x,y,accent,8)
 oval(x,y,5,5,honey,ink,2)
 if(danu&&!p.got&&!close){
   at(x,y-4,-s*.023,.81);tray(t);end()
 }else if(!danu&&!p.got&&!close)passCard(x+2,y-4,.95)
 const farX=danu?-20:-8,farY=danu?-3:-12-cheer*7
 flex(-11,-20,-23,-8,farX,farY,jacket,9)
 oval(farX,farY,5,5,peach,ink,2)
 at(2+pass*3,-42+s*.65,-pass*.18+s*.055)
 if(close)(danu?cookHead:lensHead)()
 else printLayer(danu?'Danu':'Rara',-30,-33,58,65,danu?cookHead:lensHead)
 const f=pass>.4?.96:.55+.3*Math.sin(t*1.7)
 eye(-1,2,5.5,5.4,f,blink);eye(10.6,1.6,4.4,5,f,blink)
 if(!danu){
   oval(-1,2,7,7,null,'#362640',1.6);oval(11,1.5,5.9,6.8,null,'#362640',1.6)
   line(-10,0,-7,1,1.7,ink);line(16,1,19,0,1.5,ink)
 }
 end()
 if(!danu){
   at(1,farY+4,-.23+s*.13,.9);camera();end()
 }
 end();end()
}
