// 1000 × 440 stage. Each moving part uses a local joint or contact point.
const Stage=(()=>{
  const primary=document.getElementById("stage")
  let c,wardrobe=Portal.look
  const ink="#16131b",white="#fffbed",gold="#ffd11e",red="#ff3223",teal="#5de4c6",blue="#31496d",skin="#ffb162",orange="#ff9914"
  const bg=new Image()
  bg.src="assets/warung.webp"
  const pi=Math.PI,sin=Math.sin,cos=Math.cos
  const clamp=n=>Math.min(1,Math.max(0,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  const mix=(a,b,t)=>a+(b-a)*t
  const arc=t=>4*t*(1-t)
  const hop=t=>sin(t*pi*3)*(1-t)
  const curves=new Map()
  function shape(path,color,sw=5,outline=ink){
    if(color){c.fillStyle=color;c.fill(path)}
    if(sw){c.lineWidth=sw;c.strokeStyle=outline;c.stroke(path)}
  }
  function p(d,...args){
    let path=curves.get(d)
    if(!path){
      path=new Path2D(d)
      if(curves.size<500)curves.set(d,path)
    }
    shape(path,...args)
  }
  function paint(fill,sw=5,outline=ink){
    if(fill){c.fillStyle=fill;c.fill()}
    if(sw){c.lineWidth=sw;c.strokeStyle=outline;c.stroke()}
  }
  function e(x,y,w,h,fill,sw,outline){
    c.beginPath()
    c.ellipse(x,y,w,h,0,0,2*pi)
    paint(fill,sw,outline)
  }
  function line(x,y,u,v,sw=5,color=ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
    c.lineWidth=sw;c.strokeStyle=color;c.stroke()
  }
  function box(x,y,w,h,r,fill,sw,outline){
    c.beginPath()
    if(c.roundRect)c.roundRect(x,y,w,h,r)
    else c.rect(x,y,w,h)
    paint(fill,sw,outline)
  }
  function joint(x,y,angle=0,sx=1,sy=sx){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)
  }
  function pop(){c.restore()}
  const shadow=(x,w,y=367)=>e(x,y,w,13,"#461b14a1",0)
  function burst(x,y,k,angle=0){
    if(k<=0)return
    joint(x,y,angle,k)
    p("M-19 25 -55 -27 -14 -10 -12 -60 14 -14 46 -33 28 16",gold,5)
    pop()
  }
  function shine(x,y,k){
    joint(x,y,.1,k)
    p("M0 -35 7 -8 30 0 7 7 0 36 -6 8 -32 0 -7 -6Z",white,3)
    pop()
  }
  function puff(x,y,k){
    joint(x,y,0,k)
    p("M-51 18Q-84 0 -51 -15Q-50 -46 -21 -37Q-8 -72 21 -45Q59 -54 59 -19Q93 3 59 14Q51 47 22 39Q-10 57 -28 36Q-50 42 -51 18Z",white,4)
    pop()
  }
  function faceEye(x,y,w,h,look,blink,dy=0){
    if(blink){joint(x,y,0,w/16);p("M-15 3Q0 -12 15 2",null,5);pop();return}
    e(x,y,w,h,white,4)
    e(x+look*w*.46,y+3+dy,w*.38,h*.47,ink,0)
    e(x+look*w*.46+2,y-1+dy,2.3,2.3,white,0)
  }
  function jali(x,y,k,t,mood,kick,raise,pose={}){
    const happy=mood===1,alarm=mood<0
    const breath=sin(t*pi*2)
    joint(x,y,0,k)
    // Torso, apron, reaching forearm, then neck.
    joint(0,0,-.045+kick*.16+(pose.lean||0))
    p("M-110 0Q-107 -117 -49 -143L27 -135Q85 -108 95 0Z",gold,7)
    p("M-103 0Q-81 -77 -54 -107L-17 -69 1 0","#ef831b",0)
    p("M-57 -134Q-20 -135 -18 -84L43 -87 41 -127 59 -114 65 -86 84 0 -19 0Q-32 -35 -42 -78L-71 -122Z",blue,6)
    p("M-31 -71 -25 -62 60 -68M10 -42 49 -45 52 -14 16 -14Z",null,3,"#a2c0dc")
    joint(-76,-92,raise*-.72-.22)
    p("M-23 -7Q-7 -68 31 -20L38 35 -30 42Z",gold,6)
    p("M-19 40Q-30 100 6 99L106 73 98 44 24 61 28 36Z",skin)
    p("M-15 49 3 65 20 51 22 37Z","#e37430",0)
    joint(108,59,raise*.42)
    p("M-12 -13Q-8 -40 2 -38Q14 -36 10 -20Q43 -41 49 -29Q52 -21 31 -9Q58 -15 55 -2Q52 6 30 6Q47 14 37 22Q23 30 -11 15",skin)
    p("M-3 -11Q20 -10 15 9",null,3)
    pop();pop()
    p("M-45 -179 -40 -122Q-10 -98 17 -119L23 -177Z",skin)
    p("M-43 -172 -40 -129 17 -118 22 -175Z","#bc4820",0)
    joint(-3,-196+breath*3-kick*14,(alarm?-.155-.12*kick:.06+.04*breath)+(pose.tilt||0))
    // Fabric strips trail the head.
    joint(-68,-24,.22*breath+kick*.4)
    p("M1 -5Q-27 -32 -48 -22T-121 -52L-102 -20 -116 -12Q-62 1 -47 -6T1 8Z",red)
    p("M-7 1Q-48 -10 -52 29T-110 42L-85 55 -90 68Q-53 61 -40 36T0 9Z",red)
    pop()
    p("M-65 10Q-107 0 -110 -43L-88 -31Q-122 -62 -100 -91Q-98 -69 -78 -70Q-89 -104 -54 -115Q-62 -88 -44 -90Q-39 -133 8 -125Q-17 -111 7 -99Q46 -125 65 -97Q43 -100 46 -86Q79 -89 84 -56L51 -60 13 -33 -44 39Z",ink,6)
    p("M-87 -74Q-80 -62 -49 -69M-40 -85Q-33 -103 -16 -107M4 -84Q24 -103 38 -99",null,5,"#495163")
    p("M-58 -27Q-28 -95 37 -66Q75 -51 62 12L68 56Q68 89 26 83L-12 62Q-38 43 -51 29Q-85 37 -86 5Q-87 -17 -58 -8Z",skin,6)
    p("M-49 27Q-20 58 19 64L43 80 22 79 -15 60Z","#e97635",0)
    p("M-75 5Q-59 -1 -62 17",null,4)
    p("M-83 -19Q-42 -99 53 -81L69 -60Q-12 -83 -63 0Z",red,5)
    p("M-59 -41Q-19 -80 32 -73",null,4,"#ffad71")
    if(wardrobe==="senja"){
      p("M-83 -19Q-42 -99 53 -81L69 -60Q-12 -83 -63 0Z","#443275",5)
      p("M-62 -31Q-30 -82 39 -74",null,3,gold)
      for(let n=0;n<4;n++){joint(-43+n*28,-54-15*sin(n*.78),-.46+n*.164,.48);p("M0 -19 11 -3 0 10 -11 -3Z",gold,3);pop()}
      p("M52 -85Q60 -128 93 -136L73 -114 88 -111 63 -84Z","#ffa729",5)
    }else if(wardrobe==="festival"){
      joint(-8,-78,.085+kick*.085)
      p("M-83 3 -59 -32 2 -65 86 -3 -28 -5Z",white,6)
      p("M-83 3 3 -5 71 -39 86 -3 0 -4 4 -60Z",red,4)
      p("M-75 4 -26 -17 1 -7 32 -18 84 -2",null,3,"#9d4426")
      e(4,-18,13,13,gold,3)
      pop()
    }
    p("M-64 -18 -46 -39 -49 7 -60 -5Z",ink)
    faceEye(44,-17,17,26,pose.gaze??1,happy||pose.blink,pose.dy||0)
    faceEye(7,-15,23,29,pose.gaze??1,happy||pose.blink,pose.dy||0)
    p("M-23 -46Q-12 -61 7 -52M32 -53 50 -55",null,6)
    if(pose.lips){
      e(23,42,12,11,ink,3);p("M19 47 Q25 39 30 45","#ff7194",1)
      p("M-3 32Q5 39 0 46",null,3)
    }else if(happy){
      p("M-4 18Q31 32 61 17Q50 65 14 46Z",white,5)
      p("M8 33 50 34",null,2)
    }else{
      p("M0 30Q18 2 49 20Q70 38 51 65Q16 69 0 30Z",ink,5)
      p("M10 24Q26 11 49 24L37 33 14 31Z",white,0)
      p("M20 54Q22 36 35 46Q54 39 51 60Q32 66 20 54Z","#ff6680",0)
    }
    p("M33 8Q57 -17 83 -9C114 2 81 29 44 19","#ff9e4d",5)
    e(77,-3,8,4,white,0)
    if(pose.cheek)printMark(-26,23,.65,-.43)
    if(alarm){
      if(!pose.cheek)p("M-27 0Q-5 30 -23 32Q-40 28 -27 0Z","#82f6ff",3)
      burst(78,-74,.65+.19*kick,.42)
    }
    pop();pop();pop()
  }
  function paw(x,y,angle,up=false){
    joint(x,y,angle)
    p("M-24 3Q-29 -21 -15 -23Q-8 -34 1 -25Q14 -32 23 -14Q37 12 11 23Q-19 31 -24 3Z",white,5)
    if(up){
      e(0,6,11,8,"#ff7383",2)
      for(let i=-1;i<2;i++)e(i*12,-10+Math.abs(i)*5,4,6,"#ff7383",2)
    }else p("M-10 21 -11 11M3 24 4 13",null,3)
    pop()
  }
  // Cat origin is at the hip. The front paw reaches beyond the left cheek.
  function oyen(x,y,k,rot,t,s,mood,jump,blow,pose={}){
    const grip=s.cat==="grip"||s.cat==="fly",flying=s.cat==="fly"
    const happy=mood===1||s.cat==="play"||s.bite
    const wiggle=sin(t*pi*2)
    joint(x,y,rot,k)
    joint(51,-49,-.46+.24*wiggle)
    p("M-5 21C138 45 161 -90 105 -91Q73 -89 86 -57C101 -22 42 -4 0 -11Z",orange,6)
    p("M91 -34 94 -48 134 -42 131 -26ZM68 -11 95 -24 111 4 89 14Z",ink,0)
    p("M87 -64Q81 -94 111 -88Q127 -87 132 -62L118 -67 112 -58 103 -66Z",white,0)
    pop()
    joint(0,-50,0,1-jump*.06,1+jump*.08)
    e(0,-22,84,79,orange,7)
    p("M54 -55 81 -43 82 -19 52 -30ZM50 -8 78 1 69 18 41 9Z","#6e3115",0)
    e(-16,-11,56,60,white,0)
    pop()
    for(const h of [-1,1]){
      joint(h*41,-21,h*(flying?-.64+.3*wiggle:.16))
      e(0,-5,26,32,orange,5)
      paw(0,14,-.16*h,flying)
      pop()
    }
    if(wardrobe!=="klasik"){
      joint(-20,-85,-.12+.11*wiggle)
      const sash=wardrobe==="senja"?"#41306c":"#fa3124"
      p("M-56 -22Q12 -5 79 -23L79 -1Q19 19 -46 6Z",sash,5)
      p("M-42 -1 -4 27 31 1",sash,4)
      e(-4,20,16,15,gold,4);line(-13,20,4,21,3);e(-9,12,4,3,white,0)
      pop()
    }
    joint(-12,-142+wiggle*3-jump*11,.065*wiggle-.11*jump+(pose.tilt||0))
    // Each ear turns around its base. The two twitches have a slight lag.
    for(const side of [-1,1]){
      const twitch=sin(pi*clamp((t-.54-.038*side)*5))*.13
      joint(57*side,-38,side*(twitch+.1*jump+(pose.ears||0)),side,1)
      p("M-36 5 Q-9 -34 32 -51 Q43 -51 31 33Z",orange,6)
      p("M-13 -5 24 -36 21 5Z","#ff7c7b",3)
      pop()
    }
    p("M-83 -12Q-71 -67 0 -65Q66 -66 80 -12Q113 17 69 48Q12 84 -50 56Q-106 34 -83 -12Z",orange,7)
    p("M-26 -59 -13 -62 -16 -37ZM-2 -63 11 -61 4 -35ZM26 -60 36 -55 23 -38ZM-82 -9 -58 -1 -85 3ZM-86 12 -64 20 -83 26ZM82 -16 57 -5 85 -6ZM87 6 62 14 85 19Z","#7e331c",1)
    p("M-69 27Q-61 3 -22 0Q0 -4 18 2Q62 -1 69 25Q55 62 5 66Q-57 65 -69 27Z",white,0)
    const blink=(happy&&!s.bonk)||blow>.32||pose.blink
    faceEye(-31,-13,23,29,pose.gaze??-.6,blink,pose.dy||0)
    faceEye(15,-14,24,30,pose.gaze??-.8,blink,pose.dy||0)
    if(pose.poker){
      p("M-28 20Q-22 34 -8 19Q3 34 16 19",null,4)
    }else if(blow>.1){
      e(-32,26,32,25,white,2)
      e(22,26,26,23,white,2)
      e(-19,23,9,7,ink,0)
    }else{
      p("M-38 19Q-20 25 -6 14Q7 27 26 18Q17 60 -9 56Q-32 53 -38 19Z",ink,3)
      p("M-28 42Q-20 30 -8 36Q1 30 11 38Q-4 61 -23 47Z","#ff758b",0)
      p("M-44 13Q-24 27 -7 11Q12 28 32 12",null,4)
    }
    p("M-21 5Q-15 -4 1 1Q10 6 -8 14Q-17 13 -21 5Z","#ff7390",3)
    p("M-50 15 -110 5M-51 23 -111 31M50 14 111 3M52 23 105 31",null,3)
    if(s.dust){
      for(let i=0;i<15;i++)e(52*cos(i*1.3)-5,21+sin(i*1.3)*20,12,11,"#fffcf5",1)
      e(-13,23,9,5,ink,0)
    }
    if(s.bite||s.dust){
      for(let i=0;i<10;i++)e(-34+i*6,38+sin(i)*8,8,8,s.bite?"#ffbdce":white,0)
      e(-68,-26,9,10,white,1)
    }
    if(wardrobe!=="klasik"){
      joint(59,-49,.15*wiggle)
      if(wardrobe==="festival"){
        p("M-3 0 -20 -28 -36 -15 -23 7 -3 5 22 18 48 5 38 -16Z",red,5)
        p("M-30 -26 -20 -28 -5 -3 -17 -4Z M9 8 42 -2 47 7 21 15Z",white,3)
      }else for(let i=0;i<5;i++){c.rotate(pi*.4);e(0,-16,12,16,"#ff6382",3)}
      e(0,0,12,11,gold,4)
      pop()
    }
    if(s.bonk){cube(-7,-85,.17,1.56);burst(28,-110,.7)}
    if(s.sneeze)burst(-90,-66,.6,-.68)
    pop()
    joint(52,-84,pose.wave?1.1+.13*wiggle:flying?.3+wiggle*.35:s.cat==="play"?.15+wiggle*.45:.22)
    e(6,0,23,40,orange,5)
    paw(5,(flying||pose.wave)?-35:28,.1,flying||pose.wave)
    pop()
    if(pose.free){pop();return}
    if(grip){
      p("M-50 -77Q-104 -69 -108 -151L-80 -158Q-69 -108 -35 -108",orange)
      paw(-96,-164,.2)
    }else{
      joint(-52,-84,jump*.45)
      e(-6,0,23,38,orange,5)
      paw(-10,31,.1)
      pop()
    }
    pop()
  }
  function fan(x,y,t,speed){
    joint(x,y,-.035)
    p("M-74 -1 -66 -23Q-55 -36 -28 -34L-36 -133 -10 -137 12 -34Q44 -30 55 -26L71 0Z",teal,6)
    p("M-52 -9 49 -9M-21 -101 -12 -42",null,4,white)
    for(let i=0;i<3;i++)box(-16+i*18,-31,14,11,2,i===2&&speed?red:gold,3)
    joint(0,-135,0,.77,1)
    e(-23,0,93,96,"#268781",7)
    e(0,0,100,104,teal,6)
    e(0,0,91,95,"#194555",4)
    joint(0,0,t)
    for(let i=0;i<4;i++){
      c.rotate(pi*.5)
      p("M-5 -3Q-87 -70 -26 -86Q32 -89 8 -13Z","#a9ffe0",3)
    }
    pop()
    for(let i=0;i<18;i++){
      const a=i*pi/9
      line(7,0,91*cos(a),93*sin(a),3)
    }
    e(4,0,70,73,null,3)
    e(7,0,25,28,teal,5)
    p("M-5 -10Q-1 -20 10 -17",null,4,white)
    pop();pop()
  }
  // The fan cage and the still blades can share a raster while at rest.
  let idleFan
  function drawIdleFan(){
    if(!idleFan){
      const main=c
      idleFan=document.createElement("canvas")
      idleFan.width=440;idleFan.height=570
      c=idleFan.getContext("2d")
      c.lineJoin="round";c.lineCap="round"
      c.scale(2,2)
      fan(110,267,0,0)
      c=main
    }
    c.drawImage(idleFan,17,98,220,285)
  }
  function wind(x,y,t,w){
    c.save();c.globalAlpha=Math.min(1,w)
    for(let i=0;i<7;i++){
      joint(x+(t*600+71*i)%480,y+i*27+sin(i+t*8)*13,.03+(i-3)*.055)
      p("M0 0Q99 -26 214 -5Q116 -13 0 0",white,1,"#447b95")
      pop()
    }
    pop()
  }
  function umbrella(x,y,k,angle,open){
    joint(x,y,angle,k)
    line(0,1,0,-151,11)
    line(0,-18,0,-145,4,white)
    p("M0 -21 0 0C0 30 -43 29 -43 0",null,17)
    p("M0 -21 0 0C0 30 -43 29 -43 0",null,9,"#e57a21")
    joint(0,-130,0,.088+.912*open,1)
    p("M-175 91Q-143 0 0 0Q131 -4 175 91Q140 63 107 86Q58 57 2 81Q-59 62 -101 85Q-146 68 -175 91Z",red,7)
    p("M-169 83Q-120 4 0 1Q-67 11 -101 80Q-137 67 -169 83ZM0 1Q66 16 107 81Q51 55 3 78Z","#c30d26",3)
    p("M-81 36Q-62 20 -27 14M19 9Q56 12 76 25",null,6,"#ffae7f")
    pop()
    if(open<.24)box(-18,-93,36,13,6,"#af1125",4)
    pop()
  }
  function paper(x,y,angle,k){
    joint(x,y,angle,k)
    p("M-59 -35 55 -40Q73 -18 55 12L65 31 -57 33Q-69 21 -56 0Z",white,5)
    for(let j=0;j<4;j++){
      line(-38,-22+12*j,3,-23+12*j,3)
      line(20,-23+12*j,38,-24+12*j,3)
    }
    pop()
  }
  function cube(x,y,a,k){
    joint(x,y,a,k)
    box(-20,-20,40,40,6,"#86e1ff",4)
    p("M-15 -11 10 -14 13 6 -10 14Z","#d6faff",1)
    line(-11,-9,1,-12,4,white)
    pop()
  }
  function cup(x,y,k,fill,s,stir=0){
    joint(x,y,0,k)
    box(55,-141,62,103,26,"#c0eeef",6)
    box(64,-124,37,68,13,"#5d5651",4)
    p("M-78 -159Q-19 -177 77 -159L66 -8Q10 7 -66 -7Z","#bce2eac7",6)
    e(0,-158,77,14,"#5f888a",5)
    if(fill){
      const h=132*fill
      box(-63,-18-h,126,h,4,s.sweet?"#d46912":"#99451b",0)
      e(0,-18-h,63,10,"#ffad19",3)
      if(stir)e(0,-18-h,40*stir,8,null,4,white)
      line(-46,-22,-51,-8-h,7,"#ffa52d")
    }
    if(s.sugar&&!s.sweet&&!s.dust)p("M-61 -15Q-8 -63 61 -19Q35 -8 -61 -15Z",white,3)
    if(s.ice&&!s.melt){
      for(let i=0;i<(s.bonk?2:3);i++)cube(-36+i*36,-46-99*fill+(i%2?-14:1),i-.6,.93)
    }
    p("M-62 -139 -55 -36M47 -71 44 -31M-39 -156 -8 -160",null,6,white)
    p("M-58 -10Q-1 1 56 -11",null,4,ink)
    pop()
  }
  function kettle(x,y,k,angle){
    joint(x,y,angle,k)
    p("M-45 -46C-61 -153 82 -140 62 -33",null,21)
    p("M-45 -46C-61 -153 82 -140 62 -33",null,10,red)
    p("M-76 -56Q-12 -80 76 -56L94 69Q7 103 -88 67L-80 26Q-129 22 -157 -46L-126 -46Q-106 -18 -74 -13Z",red,6)
    e(0,-63,75,13,red,5);e(0,-83,18,11,ink,4)
    for(let j=0;j<6;j++)e(23*cos(j*pi/3),10+23*sin(j*pi/3),13,13,white,0)
    e(0,10,12,12,gold,0)
    p("M50 -34 61 39M-50 -63 -23 -66",null,6,white)
    pop()
  }
  function steam(x,y,t){
    c.save();c.globalAlpha=.77
    for(let i=0;i<3;i++){
      joint(x+i*38-38,y-((t*46+i*12)%47),.12*sin(t*8+i))
      p("M10 0C45 -20 -26 -44 25 -92C-4 -35 62 -30 10 0",white,1,"#66748a")
      pop()
    }
    pop()
  }
  function ball(x,y,t){
    joint(x,y,t)
    e(0,0,39,39,"#c41025",6)
    e(-4,-5,32,32,red,0)
    p("M-4 -28 6 -10 28 -8 13 7 17 26 -2 17 -18 27 -16 7 -29 -7 -10 -11Z",gold,3)
    e(-20,-21,7,5,white,0)
    pop()
  }
  function plate(x,y){
    e(x,y+7,138,30,"#99b9c4",6)
    e(x,y,144,26,white,5)
    e(x,y,122,16,"#75a94e",3)
  }
  function fish(x,y,a,bones=false,k=1){
    joint(x,y,a,k)
    p("M50 0 108 -40 96 -4 111 36Z",bones?white:red)
    if(bones){
      line(-78,0,89,0,12)
      line(-78,0,89,0,6,white)
      for(let x=-25;x<64;x+=22){
        line(x-8,-18,x+1,18,10)
        line(x-8,-18,x+1,18,5,white)
      }
      p("M-103 0Q-90 -33 -52 -27L-47 26Q-83 25 -103 0Z",white)
    }else{
      p("M-108 -2Q-64 -67 84 -4Q41 36 -55 29Q-85 23 -108 -2Z","#f57919",6)
      p("M-100 0Q-33 29 73 1Q-11 53 -100 0Z","#ffcf68",0)
      p("M-52 -28Q-33 0 -51 28M-15 -27 -31 -10M10 -24 -10 -4M36 -19 20 -2M55 -13 43 0",null,6)
    }
    e(-74,-8,11,11,white,4)
    e(-78,-7,5,6,ink,0)
    pop()
  }
  function lid(x,y,a){
    joint(x,y,a)
    e(0,-118,25,17,ink,3)
    p("M-138 0Q-115 -113 0 -110Q114 -110 138 0Z","#8ba7b5",6)
    p("M-121 -3Q-94 -103 1 -105Q-56 -65 -43 -5ZM44 -93Q99 -61 111 -4L80 -2Q82 -49 44 -93Z","#e9f6fc",0)
    p("M-89 -47Q-59 -89 -31 -87M10 -97 49 -58",null,8,white)
    e(0,2,149,13,"#d2e4ef",5)
    pop()
  }
  function cake(x,y,bite){
    joint(x,y)
    e(0,0,143,23,white,6)
    box(-119,-108,238,108,20,"#ed9254",6)
    box(-116,-62,232,22,7,"#fff4ba",3)
    p("M-119 -98C-141 -132 -38 -142 39 -130Q121 -126 121 -97L116 -58Q95 -42 84 -72T52 -56Q35 -26 23 -61Q8 -87 -6 -66Q-31 -43 -40 -60Q-74 -88 -84 -56Q-122 -25 -119 -98Z","#ff87aa",6)
    e(0,-101,117,27,"#ffced4",4)
    for(let i of [-85,-51,51,85]){
      if(bite&&i>0)continue
      joint(i,-121+Math.abs(i)*.15,i*.004)
      e(0,3,23,11,white,3)
      p("M-19 -10Q-9 -45 12 -30Q28 -12 14 -4Q-8 3 -19 -10Z",red,4)
      p("M-9 -31 -17 -42 0 -38 7 -47 8 -32Z","#58c777",3)
      e(-8,-16,4,5,white,0)
      pop()
    }
    if(bite)p("M49 -103Q92 -122 114 -97L107 -81 90 -76 77 -84 62 -74Z","#cf7b40",3)
    pop()
  }
  function flame(x,y,t,k=1){
    joint(x,y,.2*sin(t*14),k)
    p("M-2 0Q-28 -4 1 -49C-4 -32 40 -8 -2 0Z","#ff5919",4)
    p("M-2 -3Q-13 -9 3 -27Q14 -9 -2 -3Z",gold,0)
    pop()
  }
  function candle(x,y,t,a,lit){
    joint(x,y,a)
    box(-11,-68,22,71,5,"#279df0",5)
    for(let i=0;i<3;i++)line(-7,-11-i*20,7,-18-i*20,6,white)
    line(0,-68,0,-80)
    if(lit)flame(0,-77,t)
    pop()
  }
  function confetti(t,drop=0){
    const colors=[red,gold,white,"#fa72b8","#33e59b","#1396ee"]
    for(let i=0;i<64;i++){
      const y=((i*59+t*110)%500)-66+drop
      joint((i*219.7)%980+12*sin(t*4+i),y,i+t*4)
      box(0,0,9,20,1,colors[i%6],2)
      pop()
    }
  }
  function camera(x,y){
    joint(x,y,-.08)
    box(-75,-101,58,38,5,white,5)
    box(-110,-69,218,131,12,ink,6)
    box(-108,-67,214,36,8,"#bebcc0",4)
    e(13,0,65,65,"#576578",5)
    e(13,0,51,51,"#44659b",7)
    e(13,0,37,37,ink,5)
    e(32,-21,14,13,white,0)
    box(-93,-55,24,12,4,red,3)
    pop()
  }
  const dye="#1c27b3",shade="#101359"
  const between=(t,a,b)=>ease((t-a)/(b-a))
  function printMark(x,y,k,a=0){
    joint(x,y,a,k)
    p("M-25 26C-29 15 -14 -3 -2 -4C11 -6 31 14 26 26S5 28 -1 29S-21 38 -25 26Z",dye,1.8,shade)
    for(let [u,v,r] of [[-30,-5,-.55],[-11,-23,-.22],[11,-24,.2],[30,-6,.55]]){
      joint(u,v,r);e(0,0,8.5,12.5,dye,1.6,shade);pop()
    }
    for(let i=0;i<18;i++)e(17*sin(i*2.4),16+7*cos(i*4),i%3===0?1.2:.66,.85,"#dfc9ec95",0)
    for(let i of [-1,1])e(i*36,16+i*8,1.35,1.5,dye,0)
    pop()
  }
  function letter(x,y,k,angle,stamped,flat=1){
    joint(x,y,angle,k,k*flat)
    p("M-110 -116L116 -112 109 101 69 124 -110 120Z","#e79a56",6)
    p("M-114 -121L115 -119 107 96 69 120 -114 115Z","#fff8df",5)
    p("M69 120L75 91 108 95Z","#ffc884",4)
    p("M-98 -96 10 -95 8 -71 -99 -72Z",red,1)
    for(let i=0;i<4;i++)line(-95,-46+29*i,i<2?80:-24,-47+29*i,6,"#6c6571")
    line(-95,69,-52,68,5,"#928779")
    p("M-106 -70 -79 -115 M-105 -85 -92 -110 M76 -108 98 -108 99 -88",null,2,"#ad865f")
    if(stamped)printMark(42,49,1.34,-.24)
    pop()
  }
  function inkBox(x,y,k,f){
    joint(x,y,-.04,k)
    box(-87,-14,174,49,10,"#bd1432",6)
    line(-73,24,66,24,3,"#ff907e")
    box(-86,-34,173,53,12,"#ff6651",5)
    box(-73,-26,146,36,6,dye,4)
    for(let j=0;j<35;j++)e(-65+(j*17)%130,-21+(j*8)%25,2.5,1.3,j%2?shade:"#4563ff",0)
    line(-62,-19,-36,-19,3,"#a3cafa")
    const r=1-2.6*f
    joint(0,-36,0,1,r<0?Math.min(-.08,r):Math.max(.08,r))
    box(-86,-2,172,58,9,red,6)
    if(r<0){
      box(-72,7,144,43,6,"#cc1220",3)
      line(-64,45,63,45,3,"#ff8d63")
      for(let i=0;i<6;i++)line(18+7*i,40,42+4*i,22,2,"#8b2524")
    }else{
      line(-76,10,56,10,6,"#ff997b")
      box(-33,16,66,26,8,"#fff7b7",3)
      printMark(0,29,.31)
    }
    pop()
    for(let i of [-1,1])box(i*51-10,-39,21,12,4,"#ffc647",3)
    pop()
  }
  function cloth(x,y,a,size,marked){
    joint(x,y,a,size)
    p("M-63 -20L-45 -37 50 -41 73 20 45 40 -59 35Z","#eca116",5)
    p("M-61 -29L49 -42 61 19 -56 33Z",gold,4)
    for(let i=-2;i<=2;i++)line(20*i-4,-28-i*2,20*i+2,26-2*i,8,"#fffac3be")
    for(let j=-1;j<=1;j++)line(-54,-1+j*17,54,-12+j*17,8,"#fffac3be")
    if(marked){
      printMark(4,-6,.93,-.27)
      e(-34,3,5,4,dye,0)
      e(-44,-6,3,3,dye,0)
    }
    pop()
  }
  function padDrop(x,y,k,a){
    joint(x,y,a,k)
    p("M0 -21C-1 -14 -12 -1 -11 5Q-8 18 4 14Q21 10 0 -21Z",dye,2,shade)
    e(-5,4,2,3,"#adbfff",0);pop()
  }
  function stampPaw(x,y,k,wet,front=1,squash=0,a=0){
    joint(x,y,a,k*(1+squash*.21),k*(1-squash*.26))
    p("M-38 19Q-52 10 -44 -12Q-40 -27 -29 -27C-19 -49 -6 -43 2 -38Q21 -45 29 -28Q43 -28 46 -7Q52 39 9 43Q-18 46 -38 19Z",white,5)
    p("M-37 -20Q-49 17 3 37Q-38 36 -43 5Z","#f4b254",0)
    if(front>.26){
      joint(0,0,0,front)
      if(wet)printMark(1,-1,1.04,.09)
      else{
        p("M-25 24C-24 13 -11 1 -1 0Q14 0 23 18C29 36 5 24 0 26Q-24 34 -25 24Z","#ff7e97",3)
        for(let j of [-3,-1,1,3])e(j*9,-19+(Math.abs(j)-1)*6,7,10,"#ff7d8c",3)
      }
      pop()
    }else{
      p("M-23 32Q-30 16 -25 9M-5 40Q-11 23 -5 14M16 39Q9 28 16 16",null,3)
    }
    pop()
  }
  // A two-part reach keeps the shoulder attached even when the contact
  // point remains fixed on the desk. The elbow trails the paw slightly.
  function foreleg(x,y,px,py,size){
    const dx=px-x,dy=py-y,len=Math.max(1,Math.hypot(dx,dy))
    joint(x,y,Math.atan2(dy,dx),len/140,size)
    p("M-3 -27Q51 -22 66 -25Q92 -24 141 -22L139 20Q85 37 48 30Q-22 28 -3 -27Z",orange,5)
    p("M3 4Q41 23 135 4L133 16Q18 48 3 4Z","#d25d11",0)
    p("M29 -23 39 9 52 -21ZM58 -23 76 5 81 -21ZM44 27 68 9 60 29Z","#693017",2)
    p("M101 -21 120 -8 106 -4 116 6 101 20",null,4,white)
    pop()
  }
  function arm(x,y,px,py,angle,scale=1,redThumb=false){
    const elbowX=mix(x,px,.38),elbowY=Math.max(y,py)+20*scale
    line(x-14,y-8,elbowX,elbowY,53,ink)
    line(x-14,y-8,elbowX,elbowY,42,gold)
    x=mix(x,elbowX,.67);y=mix(y,elbowY,.67)
    for(const [stroke,width] of [[ink,44],[skin,33]]){
      line(x,y,elbowX,elbowY,width*scale,stroke)
      line(elbowX,elbowY,px,py,width*scale,stroke)
    }
    line(elbowX,elbowY+10,px,py+10,6*scale,"#e87637")
    line(elbowX,elbowY-10,mix(elbowX,px,.66),mix(elbowY,py,.66)-9,3*scale,"#ffe099")
    joint(px,py,angle,scale)
    p("M-10 -13Q8 -37 31 -24L45 -20Q60 -8 46 12Q39 23 14 22Q-7 22 -12 13",skin,5)
    p("M36 -4Q56 1 42 15M26 6L35 19",null,3)
    p("M14 1Q31 1 34 -16L36 -40C37 -60 16 -62 12 -40Q10 -32 1 -26L-6 -23",redThumb?"#fe6846":skin,5)
    p("M19 -41L20 -48 29 -46 30 -39",null,3,"#ffe4b5")
    pop()
  }
  function stampWord(text,x,y,a,k,color=gold){
    if(k<=.001)return
    joint(x,y,a,k)
    c.textAlign="center";c.font="400 70px Bangers, sans-serif"
    c.strokeStyle=ink;c.lineWidth=14;c.fillStyle=color
    c.strokeText(text,0,0);c.fillText(text,0,0)
    pop()
  }
  function energy(cx,cy,r,col,count=18){
    for(let i=0;i<count;i++){
      const a=2*pi*i/count
      joint(cx,cy,a)
      const reach=r*(1+(i*7%11)*.024)
      c.beginPath();c.moveTo(reach,0);c.lineTo(reach+35+i%4*19,4);c.lineTo(reach+50,-3)
      c.closePath();c.fillStyle=col;c.fill()
      pop()
    }
  }
  function lens(x,y){
    joint(x,y,.27)
    line(-62,60,-137,129,29);line(-62,60,-137,129,16,"#5c485e")
    e(0,0,86,86,"#c9fcff55",16)
    e(0,0,84,84,null,6,"#b0c7d4")
    p("M-63 -24Q-44 -64 -9 -67M16 -65 35 -56",null,10,white)
    pop()
  }
  function stampScene(item,t,result,still){
    const {before,after,id}=item
    if(result)return stampEnding(after)
    const act=still?"still":id
    const s=t<item.reveal?before:after
    const phase=(a,b)=>between(t,a,b)
    const envelope=(a,b,d,e)=>phase(a,b)*(1-phase(d,e))
    const squash=act==="stamp"?envelope(.35,.405,.58,.65):0
    const anticipation=act==="stamp"?envelope(.015,.21,.24,.38):0
    const showMark=act!=="stamp"||t>=item.reveal
    const cheek=act==="stamp"&&after.cheek
    const lunge=cheek?envelope(.692,.83,.87,1):0
    const land=act==="cat"?phase(.09,.505):s.cat?1:0
    const bob=act==="cat"?arc(land):0
    const reach=act==="stamp"&&after.cat?envelope(.225,.394,.59,.715):0
    const inspect=act==="wipe"?envelope(.09,.27,.72,.9):0
    const hit=act==="stamp"&&after.stamp==="jempol"
    const flip=act==="ink"?phase(.17,.52):s.ink?1:0
    const jump=act==="cat"?envelope(.34,.514,.54,.64):0
    const stunned=hit||after.stamp==="kering"||after.stamp==="meja"
    const shock=act==="stamp"&&stunned&&t>.67
    // A short hold at impact before Jali and the camera react.
    const kick=still?0:act==="stamp"?-.39*anticipation+.29*hop(phase(.66,.99)):act==="cat"?.25*hop(phase(.49,.84)):0
    const spotlight=act==="stamp"?envelope(.1,.386,.749,.988):0
    const z=1+.15*spotlight+.09*lunge
    joint((1-z)*535,(1-z)*326,0,z)
    const jx=224+185*lunge+64*inspect+26*reach+(act==="ink"?103*envelope(.025,.225,.46,.77):0)
    const jy=347+3*sin(t*pi*2)
    let cx=807+393*(1-land)-136*reach-166*lunge-66*inspect
    const cy=344-98*bob+18*jump+22*reach-20*lunge
    const wet=s.wet
    const ok=s.stamp==="surat"&&!s.wet
    const alarm=(s.stamp==="meja"&&showMark)||shock||s.cheek&&(!cheek||t>.848)
    const leaning=-.08*anticipation+.09*reach+.105*lunge
    jali(jx,jy,1,t,ok?1:alarm?-1:0,kick,.13+anticipation*.6+.36*lunge,{
      lean:leaning,lips:!alarm&&!ok,tilt:leaning,gaze:alarm?.4:.9,dy:alarm?2:7,
      cheek:s.cheek&&(!cheek||t>.853),blink:squash>.92||jump>.85
    })
    if(land>0){
      shadow(cx,100-36*bob)
      oyen(cx,cy,1.04,-.063-.23*reach-.26*lunge+.15*bob,t,{...s,cat:"sit"},ok||s.cheek&&t>.88?1:0,bob,0,
        {free:true,tilt:-.06*inspect-.08*anticipation,ears:.43*squash+.37*jump-.13*anticipation,
         dy:reach?8:5,poker:!ok&&!alarm,blink:jump>.62||squash>.64||inspect>.84,wave:!!s.cheek&&t>.88})
    }
    const tablePrint=s.stamp==="meja"&&showMark
    if(tablePrint)printMark(533,338,1.24,-.295)
    const placing=act==="letter"?phase(.065,.475):s.letter?1:0
    const lx=(tablePrint?357:491)-(1-placing)*98,ly=313-(1-placing)*379
    if(placing>0){
      shadow(lx,111,ly+56)
      letter(lx,ly,1,-.064+(1-placing)*.95,s.stamp==="surat"&&showMark,.518)
      if(act==="letter"&&t<.75){
        const grab=envelope(.035,.238,.445,.743)
        arm(304,256,mix(300,Math.max(365,lx-58),grab),mix(274,Math.max(112,ly-42),grab),1.18,.92)
      }
    }
    shadow(693,85,396)
    inkBox(697,370,.86,flip)
    if(act==="ink"&&t>.04&&t<.754){
      const e=envelope(.04,.215,.46,.754)
      arm(jx+74,242,mix(328,617,e),mix(260,367-88*flip,e),-1.05,.84)
      if(flip>.7)shine(726,281,arc(phase(.4,.63)))
    }
    // Before Oyen arrives, a closed tin and a blank desk are valid states.
    if(land>0){
      let px=cx-119,py=cy-113
      if(act==="cat"){
        px=mix(px,693,jump);py=mix(py,323,jump)
        if(s.wet&&t>=item.reveal&&t<.8)for(let i=0;i<4;i++){
          const h=phase(item.reveal,.8)
          padDrop(674+(i%2?-1:1)*(45+66*h),329-(i+1)*24*arc(h),1-h,-1.2+i*.7)
        }
      }
      if(act==="stamp"){
        px=mix(px-45*anticipation,533,reach);py=mix(py-69*anticipation,325,reach)
        px=mix(px,395,lunge);py=mix(py,177,lunge)
      }
      if(act==="wipe"){
        px=mix(px,588,inspect);py=mix(py,217,inspect)
      }
      foreleg(cx-58,cy-78,px+9,py,1)
      const down=Math.max(squash,reach,jump,lunge)
      stampPaw(px,py,1.11+.27*reach+.18*inspect,wet,1-down,down,-.27+.22*reach)
      if(squash>.62)energy(px,py,75,gold,13)
      if(cheek&&t>.828&&t<.966)burst(431,110,arc(phase(.828,.966)),.53)
      if(wet&&down<.2&&inspect<.5)padDrop(px-36,py+47+sin(t*2*pi)*6,.57,.2)
    }
    if(act==="wipe"&&t<.92){
      const miss=!before.cat
      const drag=phase(.05,.29)
      const wx=miss?310+775*phase(0,.84):mix(304,586,drag)+33*sin(9*pi*t)*inspect-191*phase(.71,.917)
      const wy=miss?228-129*arc(phase(.07,.78)):mix(290,209,inspect)+15*cos(10*pi*t)*inspect+91*phase(.69,.92)
      if(!miss||t<.35)arm(jx+69,258,wx-46,wy+12,-.2,1)
      cloth(wx,wy,miss?t*10:.29*sin(7*pi*t),1.15,s.wipe==="biru")
    }else if(s.wipe&&s.wipe!=="angin")cloth(349,378,-.24,1,s.wipe==="biru")
    if(hit){
      const reach=envelope(.072,.37,.57,.829)
      const px=mix(320,511,reach),py=mix(230,297,reach)
      arm(jx+64,252,px,py,1.95*reach,1.2,t>.4)
      if(t>.397&&t<.72)burst(553,264,1.2,.2)
    }else if(s.stamp==="jempol")arm(285,238,317,213,.15,1.25,true)
    if(showMark&&s.stamp==="kering"&&act==="stamp")stampWord("?",538,236,.07,phase(.66,.77)*1.3)
    if(act!=="still"){
      const contact=act==="stamp"?.40:act==="cat"?.504:act==="wipe"?.23:act==="ink"?.36:.42
      const word=phase(contact,contact+.075)*(1-phase(contact+.204,contact+.314))
      stampWord(item.word,486,act==="stamp"?156:112,-.14,word)
      if(cheek)stampWord("PLAK!",532,95,.09,phase(.85,.91),white)
    }
    pop()
  }
  function stampEnding(s){
    const wet=s.wet
    const mark=s.stamp
    const success=mark==="surat"&&!s.cheek
    const cat=(x,y,k,tilt,face,pose={})=>oyen(x,y,k,tilt,.5,s,face,0,0,{free:true,...pose})
    const desk=(x,y)=>{
      joint(x,y,.087)
      for(let u of [-201,192])box(u,29,34,125,3,"#965126",7)
      box(-256,-34,514,110,9,"#d17033",7)
      p("M-267 -55 230 -71 264 -15 -245 16Z","#f4a455",7)
      p("M-232 -30 26 -38M91 -30 201 -37M-216 30 -101 27M49 53 222 48M-187 62 -115 58",null,3,"#944716")
      printMark(12,5,1.61,-.18)
      pop()
    }
    if(mark==="meja"){
      // The entire counter has become the signed document.
      energy(501,223,253,"#fff4a8")
      jali(248,377,1,.8,-1,-.32,.23,{tilt:.19,lips:true,dy:-4})
      cat(766,332,.98,.18,0,{poker:true,dy:5})
      desk(522,252)
      arm(298,289,333,287,.67,1)
      foreleg(727,259,672,297,1)
      stampPaw(658,300,.81,wet,1,0,-.21)
      letter(822,351,.61,.32,false)
      inkBox(218,385,.55,1)
      p("M131 293 80 273M136 313 58 302M889 258 936 233M901 278 960 263",null,6,ink)
      if(s.wipe==="biru")cloth(408,369,.13,.73,true)
      return
    }
    if(mark==="jempol"){
      jali(262,374,1.05,1,-1,0,.24,{lips:true,dy:6})
      cat(805,345,1.08,.1,1,{wave:true,ears:.25})
      inkBox(671,365,.83,1)
      letter(554,340,.94,.02,false,.42)
      energy(440,166,97,"#fffad3")
      arm(332,278,397,243,-.035,2.68,true)
      joint(455,105,-.08)
      p("M-28 17 27 44 21 57 -32 32Z","#fff1bd",4)
      p("M-42 24Q-59 39 -42 61M48 9Q69 30 55 54",null,5)
      pop()
      burst(386,85,.88,-.72)
      foreleg(737,267,692,224,1);stampPaw(681,219,1.13,wet,1,0,-.24)
      if(s.wipe==="biru")cloth(568,369,-.18,.88,true)
      return
    }
    if(mark==="kering"){
      jali(216,376,1.04,1,0,.09,.44,{dy:7,lean:.09,lips:true,tilt:.09})
      cat(828,352,1.03,-.16,0,{ears:.33,poker:true,dy:8})
      inkBox(745,380,.56,1)
      letter(500,238,1.31,-.11,false)
      arm(292,283,381,357,-.15,.94)
      lens(531,255)
      foreleg(768,276,713,239,.96)
      stampPaw(700,244,1,false)
      if(s.wipe==="biru")cloth(707,331,.2,1.35,true)
      stampWord("?!",667,118,.23,1.27)
      return
    }
    if(s.cheek){
      energy(256,167,153,"#fffdf0")
      jali(259,409,1.27,1,-1,.1,.28,{cheek:true,gaze:-1,dy:7,tilt:.13})
      cat(831,354,1.13,-.07,1,{wave:true})
      foreleg(750,274,650,212,1)
      stampPaw(631,193,1.87,true,1,.04,-.4)
      padDrop(574,260,.9,.34);padDrop(690,108,.78,.76)
      letter(453,298,.99,-.08,true)
      arm(318,285,362,306,.32,1)
      inkBox(681,388,.61,1)
      return
    }
    if(success){
      confetti(2)
      energy(489,206,207,"#fffde0")
      jali(236,352,1.03,.5,1,0,.2)
      cat(798,343,1.085,.07,1,{wave:true})
      letter(489,205,1.33,.072,true)
      arm(308,259,335,198,.02,1.01)
      foreleg(747,262,691,182,1)
      stampPaw(680,171,1.34,false,1,0,-.28)
      inkBox(726,380,.64,1)
      cloth(322,375,-.13,.82,true)
      shine(632,84,.98);shine(388,328,.77)
    }
  }

  function flags(t){
    if(wardrobe==="klasik")return
    c.fillStyle=wardrobe==="senja"?"#ff753645":"#ffc1470d"
    c.fillRect(-350,-55,1700,550)
    if(wardrobe==="senja"){
      e(812,52,46,46,"#fffbac",0)
      p("M750 68Q764 63 774 70 799 48 814 68 847 60 869 74L740 77Z","#ff9969",2)
    }
    for(const edge of [0,1]){
      joint(edge?1000:0,0,0,edge?-1:1,1)
      p("M-120 -6Q76 61 341 -34",null,5)
      for(let n=0;n<4;n++){
        joint(n*63+25,14-n*n*2,.16*sin(6*t+n)+.07)
        if(wardrobe==="senja"&&n%2===0){
          line(0,-10,0,16,3)
          e(0,36,23,29,red,4)
          e(0,36,14,27,"#ff9d25",2)
          line(0,15,0,57,4,"#fff58b");line(-11,9,11,9,6);line(-10,62,10,62,6);line(0,65,0,83,6,gold)
        }else{
          p("M-27 -3 27 -4 0 46Z",n%2?white:red,4)
          p("M-18 10 0 46 4 24Z","#311d3329",0)
        }
        pop()
      }
      pop()
    }
  }
  const filters=["","","#ffb73827","#ff6e952e","#ffae312b","#ff9f2526"]
  const backdrop=document.createElement("canvas")
  let backdropFor=-1
  function drawSet(index,w,h,thumb){
    function paintSet(g){
      g.drawImage(bg,0,0,w,h)
      if(filters[index]){g.fillStyle=filters[index];g.fillRect(0,0,w,h)}
    }
    if(!bg.naturalWidth||location.protocol==="file:"&&!/^(blob:|data:)/.test(bg.src)){c.fillStyle="#6cdfff";c.fillRect(0,0,w,h);return}
    // Keep one screen-resolution background. Review/album miniatures must
    // not evict it or change its dimensions while a film is paused.
    if(thumb){paintSet(c);return}
    if(backdropFor!==index||backdrop.width!==w||backdrop.height!==h){
      backdropFor=index
      backdrop.width=w;backdrop.height=h
      const g=backdrop.getContext("2d",{alpha:false})
      g.imageSmoothingQuality="medium"
      paintSet(g)
    }
    c.drawImage(backdrop,0,0)
  }
  function draw(index,item,u,result,reduced=false,canvas=primary,still=""){
    wardrobe=Portal.look
    const thumb=canvas!==primary
    const width=thumb?canvas.width:canvas.clientWidth,height=thumb?canvas.height:canvas.clientHeight
    if(still){
      const snapshot=still==="before"?item.before:item.after
      item={...item,id:"still",before:snapshot,after:snapshot}
    }
    c=canvas.getContext("2d",{alpha:false})
    if(!width||!height)return
    const scale=thumb?1:Math.min(2,Math.max(1.45,window.devicePixelRatio||1),1500/width)
    const w=Math.round(width*scale),h=Math.round(height*scale)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    c.setTransform(1,0,0,1,0,0)
    c.lineJoin="round";c.lineCap="round"
    const {id,before,after}=item
    const end=!!result,win=result?.win
    const t=still||end?1:reduced?(u<item.reveal?0:1):u
    const q=ease((t-.12)/.48),throwing=arc(q)
    const impact=end||reduced?0:Math.max(0,1-Math.abs(t-.49)*10)
    const s=t<(item.reveal??.32)?before:after
    const moving=name=>id===name&&!end&&!reduced&&!still
    const kick=end?0:hop(q)
    const face=end?win?1:-1:(s.eaten||s.loose||s.bonk||s.bite||s.fell?-1:s.sweet||s.covered||s.blown||s.cat==="fly"?1:0)
    const focus=({cat:765,fan:220,open:700,pop:740,snap:270,ball:800})[id]||512
    const zoom=reduced||still||index===5?1:1+(end?.034:.063*arc(t))
    c.save()
    c.translate((1-zoom)*focus*w/1000, (1-zoom)*h*.53+(index===5?0:impact*h*.009))
    c.scale(zoom,zoom)
    drawSet(index,w,h,thumb)
    const sy=h/440,sx=Math.min(w/1000,sy*1.21)
    c.translate((w-1000*sx)/2,0)
    c.scale(sx,sy)
    flags(t)
    if(index===5){stampScene(item,t,result,reduced||!!still);c.restore();return}
    const gust=moving("fan")?ease((t-.075)/.2)*(1-ease((t-.62)/.31)):0
    const isPhoto=index===4&&(end||still==="photo"),photo=isPhoto?s.shot:null
    const cat=isPhoto?photo.cat:s.cat
    const lift=moving("fan")&&after.cat==="fly"?q:cat==="fly"?1:0
    const angle=moving("fan")&&after.cat==="fly"?-.24*throwing:0
    const incoming=moving("cat")?q:1
    const jump=moving("cat")?throwing:0
    let cx= (index===0||index===4?703:789)+64*lift+330*(1-incoming)
    let cy=343-76*lift-121*jump
    let ck=.94-.17*lift
    if(index===1){cx=790;cy=335}
    if(isPhoto&&cat){cx=531;cy=cat==="fly"?316:348;ck=cat==="fly"?.95:1.06}
    const x=index===0?351:index===2?288:228
    const hand=end?win?.54:.05:throwing*.72
    if(!isPhoto)jali(x,351,index===2?.9:1,t,face,kick,hand)
    if(!isPhoto&&(index===0||index===2||index===4)){
      shadow(130,87)
      if(moving("fan"))fan(127,365,t*37,gust)
      else drawIdleFan()
      if(gust>.02)wind(190,133,t,gust)
    }
    if(index===0){
      const fl=moving("fan")&&after.loose?q:s.loose?1:0
      if(fl>0)for(let i=0;i<3;i++){
        const p=clamp(fl*1.28-i*.105)
        paper(490+260*p+i*81,364-309*p-123*arc(p)+i*61,pi*p*1.5+i,.51)
      }
      paper(mix(477,402,fl),mix(367,166,fl)-71*arc(fl),.1+fl*1.35,1.34-.4*fl)
      if(moving("press")||s.press){
        const down=moving("press")?q:1
        shadow(482,68,383)
        cup(482,377-475*(1-down),.74,1,{ice:true,sweet:true})
      }
    }
    if(index===0||index===4){
      const opening=moving("open")?q:(isPhoto?photo.open:s.open)?1:0
      const launch=moving("fan")&&after.away?q:(isPhoto?photo.away:s.away)?1:0
      const held=cat==="fly"||cat==="grip"
      const ux=held&&id!=="cat"||end&&held?cx-77*ck:isPhoto?482:630
      const uy=held&&id!=="cat"||end&&held?cy-176*ck:181
      if(!isPhoto||photo.open||photo.cat==="grip")umbrella(ux+launch*215,uy+12*launch,ck*(.90+.09*hop(opening)),-.16+launch*.48+angle,opening)
    }
    if(index===1){
      const pour=moving("pour")?q:s.pour?1:0
      const tea={...s}
      if(moving("ice")&&q<.81)tea.ice=false
      shadow(506,114,372)
      if(win){
        for(let d of [-1,1]){
          line(491+26*d,193,497+95*d,83,15)
          line(491+26*d,193,497+95*d,83,7,d===1?red:gold)
        }
      }
      cup(499,372,1.25,pour,tea,moving("stir")?throwing:0)
      if(s.pour&&(!s.ice||s.melt))steam(492,164,t)
      if(end&&s.dust){puff(669,171,.57);puff(608,122,.41)}
      if(end&&s.melt&&!s.dust&&!s.bonk){
        e(607,371,70,9,"#74e9fd",3)
        e(670,385,17,5,"#74e9fd",3)
        p("M631 184Q591 244 634 247Q671 246 631 184Z","#73deef",4)
        e(624,228,5,9,white,0)
      }
      if(moving("pour")&&throwing>.01){
        const k=ease(q*3)*(1-ease((q-.78)*5))
        if(q>.13&&q<.85){
          p("M555 82Q483 81 485 182L511 182Q503 87 577 101Z","#e78214",3)
          line(526,99,493,154,5,gold)
        }
        kettle(654,57, .82*k,-.65)
      }
      if(moving("sugar")||moving("stir")){
        const stir=id==="stir",r=ease(t/.22)*(1-ease((t-.56)/.23))
        const xx=stir?486+sin(t*37)*43:514
        joint(xx,(stir?278:89)-420*(1-r),stir?sin(t*31)*.27:.94+.54*q)
        box(-8,-220,16,218,7,"#b3c8d9",4)
        e(0,0,22,39,"#e2e9f1",5)
        pop()
        if(!stir)for(let i=0;i<20;i++){
          const z=(q-.01*i)*1.8
          if(z>=0&&z<1)e(484+cos(i)*22,78+z*z*171,6,6,white,2)
        }
      }
      if(moving("ice")&&q<.81)for(let i=0;i<3;i++)cube(453+i*48,-133+q*q*(s.pour?441:628)-i*25,5*q+i,1.2)
      if(moving("stir")&&after.bonk)cube(505+285*q,180-40*q-124*throwing,q*9,1.15)
      if(s.dust&&moving("stir"))for(let i=0;i<22;i++)e(529+240*q+sin(i)*39,247-129*throwing+cos(i)*57,6,6,white,1)
    }
    if(index===2){
      shadow(517,157,375)
      const dx=moving("lid")?1-q:0
      const drop=moving("fish")?1-q:0
      const eaten=after.eaten&&!before.eaten&&!reduced?q:s.eaten?1:0
      const high=s.lid&&!s.covered&&s.fish&&!s.eaten
      if(s.lid&&!s.covered)lid(517,358-dx*405,.12*dx)
      if(moving("fish")||s.fish){
        const level=high?221:356
        plate(518,level-drop*446)
        if(!s.eaten||eaten<1){
          fish(518+222*eaten,level-31-446*drop-146*eaten-89*arc(eaten),-.13+eaten*.48,false,1-eaten*.64)
          if(!s.cool&&!s.eaten&&drop<.2)steam(520,level-69,t)
        }
        if(s.eaten)fish(520,level-26,-.08,true,.88)
      }
      if(s.covered){
        lid(518,352-dx*391,s.cool?-.23*dx:.11*sin(24*t))
        if(!s.cool&&dx<.4){
          steam(415,325,t);steam(633,316,t+.2)
          puff(561,187,.68);puff(480,129,.45)
        }
      }
    }
    if(index===3){
      shadow(499,142,376)
      if(moving("cake")||s.cake)cake(497,365-(moving("cake")?439*(1-q):0),s.bite)
      if(end&&s.light&&!s.lit&&!s.blown&&!s.fell){
        line(356,361,293,274,18);line(356,361,293,274,9,"#f9bb74")
        e(291,270,13,17,"#4f352f",4);steam(282,249,t)
      }
      if(moving("stick")||s.stick){
        const d=moving("stick")?1-q:0
        const fall=after.fell?1-d:0
        candle(492-134*fall,248+135*fall-d*342,t,fall*-1.49,s.lit)
        if(end&&fall)burst(280,343,.69,-.53)
      }
      if(moving("light")&&throwing>.01){
        joint(488+120*(1-throwing),163-52*(1-throwing),-.44,throwing)
        line(0,0,161,2,15);line(0,0,161,2,8,"#ffc566")
        flame(0,0,t)
        pop()
      }
      if(s.blown)steam(492,155,t)
    }
    const kitty=cat||index===1
    if(kitty||moving("cat")){
      const blow=moving("pop")&&after.blown?throwing:0
      shadow(cx,116-45*lift,373)
      oyen(cx,cy,ck,angle-.09*lift+.19*jump,t,{...s,cat},face,jump+kick*.21,blow)
      if(blow>.1){
        joint(709,224,-.09,-1,1)
        p("M0 0Q110 -25 184 -15M-5 11Q102 10 193 14",null,7,white)
        pop()
      }
      if(end&&!win)burst(cx+95,cy-185,.62,.54)
      if(end&&index===0&&cat==="grip"){
        joint(839,125,-.16)
        p("M-39 0Q-75 -22 -3 -24Q50 -24 44 6T-13 17Q-31 -2 9 -3",null,6)
        pop()
      }
      if(end&&index===0&&cat==="sit"&&!s.loose){
        joint(849,132,.14)
        c.font="400 62px Bangers, sans-serif";c.strokeStyle=ink;c.fillStyle=white;c.lineWidth=11
        c.strokeText("?!",0,0);c.fillText("?!",0,0);pop()
      }
    }
    if(index===2||index===4){
      const b=moving("ball")?q:1
      if(isPhoto?photo.ball:s.ball&&!s.lost||moving("ball")){
        const dest=index===4?cx-41:cx+74
        const destY=index===4?cy+28:355
        const lost=!isPhoto&&after.lost
        const bx=mix(-90,lost?1095:dest,b)
        if(!lost||b<1)ball(bx, (lost?348:destY)-Math.abs(sin(b*pi*2))*172,b*7)
      }
    }
    if(index===4&&!isPhoto){
      camera(322,253-(moving("snap")?throwing*96:0))
      if(moving("snap")&&t>.23&&t<.46){
        shine(285,73,1.75)
        c.fillStyle="rgba(255,255,255,"+Math.max(0,.82-(t-.23)*3.8)+")"
        c.fillRect(-1000,-500,3000,1500)
      }
    }
    if(isPhoto?photo.confetti:s.pop&&(!s.age||s.age<=1)){
      confetti(t,moving("pop")?-426*(1-q):0)
    }
    if(!end&&!still&&!reduced&&t>.13&&t<.86){
      const k=ease((t-.13)/.1)*(1-ease((t-.64)/.2))
      const left=focus>555
      joint(left?337:704,112,left?-.16:.105,k*(1+.09*hop(q)))
      c.font="400 70px Bangers, sans-serif";c.textAlign="center"
      c.lineWidth=14;c.strokeStyle=ink;c.fillStyle=gold
      c.strokeText(item.word,0,0);c.fillText(item.word,0,0)
      pop()
    }
    if(end){
      if(win){
        shine(521,81,.87);shine(868,123,.68);shine(166,204,.62)
        if(index!==4)confetti(2)
      }else if(s.loose)puff(548,80,.49)
    }
    c.restore()
    if(isPhoto){
      c.lineWidth=16;c.strokeStyle=white;c.strokeRect(0,0,w,h)
      c.lineWidth=3;c.strokeStyle=ink;c.strokeRect(8,8,w-16,h-16)
    }
  }
  // Shared ink, articulated actors and props. The caller retains its own
  // canvas and clock. All drawing happens synchronously within a single pass.
  const tools={p,e,box,line,joint,pop,jali,oyen,fan,paw,arm,foreleg,shine,burst,puff,stampWord,confetti,fish,cake,cup,cube,wind,energy,flags,drawSet}
  function rig(ctx,look=Portal.look){c=ctx;wardrobe=look;return tools}
  return {draw,rig,ready:bg.decode().catch(()=>{})}
})()




