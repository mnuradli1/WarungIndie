// Pos Jemuran — one ink pass for motion, pause, replay and the printed strip.
const PostArt=(()=>{
  "use strict"
  const K=Kiriman,{sin,cos,PI}=Math
  const ink="#19131b",milk="#fff9e9",paper="#fff0c1",red="#f23226",blue="#17699a",teal="#00a998",gold="#ffdb29",pink="#ff87aa"
  const sat=x=>Math.max(0,Math.min(x,1)),arc=x=>4*x*(1-x)
  const mix=(a,b,t)=>a+(b-a)*t
  const ease=x=>sat(x)**2*(3-2*sat(x))
  const ramp=(x,a,b)=>ease((x-a)/(b-a))
  const pulse=(x,a,b,d)=>ramp(x,a,b)*(1-ramp(x,b,d))
  const spoken=c=>K.cast[c.who]+(c.say?" · “"+c.say+"”":"")
  let c,R
  function setup(canvas,look,w=1000,h=440,alpha=false){
    c=canvas.getContext("2d",{alpha})
    R=Stage.rig(c,look)
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    c.globalAlpha=1
    c.lineJoin=c.lineCap="round"
    c.textBaseline="alphabetic";c.textAlign="center"
    c.imageSmoothingQuality=canvas.width>=1000?"medium":"low"
  }
  function text(str,x,y,px,max,col=ink,display=false,left=false){
    c.fillStyle=col;c.textAlign=left?"left":"center"
    c.font=(display?"400 ":"1000 ")+px+"px "+(display?"Bangers":"Nunito")+", sans-serif"
    c.fillText(str,x,y,max)
    c.textAlign="center"
  }
  function captionLines(s,limit=18){
    if(s.length<=limit)return [s]
    const center=Math.floor(s.length/2)
    let idx=center
    for(let i=0;i<6;i++){
      if(s[center-i]===" "){idx=center-i;break}
      if(s[center+i]===" "){idx=center+i;break}
    }
    return [s.slice(0,idx).trimEnd(),s.slice(idx).trimStart()]
  }
  function speech(card,scale=1,tilt=0){
    if(!card.say||scale<.02)return
    const {joint,pop,p,box}=R,lines=captionLines(card.say,15),side=card.who?1:-1
    const wide=Math.max(216,Math.min(523,Math.max(...lines.map(s=>s.length))*24+67))
    const h=lines.length>1?99:76
    const cx=card.who?514:448
    joint(cx,60,side*.034+tilt,scale)
    box(-wide/2+4,-h/2+5,wide,h,38,ink,6)
    box(-wide/2,-h/2,wide,h,38,"#fffef5",6)
    joint(side*(wide*.25),h/2,0,side,1)
    p("M-20 -4Q15 26 78 25Q31 13 26 -4","#fffef5",6)
    p("M-19 -8 26 -8 23 5 -10 5Z","#fffef5",0)
    pop()
    if(lines.length===1)text(lines[0],0,14,43,wide-39)
    else for(const [i,line] of lines.entries())text(line,0,36*i-5,36,wide-40)
    pop()
  }
  function wheel(x,y,k,t){
    const {joint,pop,e,line}=R
    joint(x,y,t,k)
    e(0,0,31,31,ink);e(0,0,26,26,"#78c6cf",4)
    e(0,0,19,19,"#285380",3)
    for(let j=0;j<4;j++){c.rotate(PI*.5);line(-2,0,1,22,6,milk)}
    e(0,0,8,8,gold,4)
    pop()
  }
  function bow(x,y,k,a,fall=0){
    const {p,joint,pop}=R
    joint(x,y,a,k)
    for(const side of [-1,1]){
      joint(0,2,side*fall,side,1)
      p("M-5 6Q10 45 39 70L36 47 63 47Q22 26 19 1Z","#d21a29",5)
      p("M0 -4Q55 -82 67 -36L67 -5Q53 31 0 9Z",red,6)
      p("M16 -8Q37 -39 48 -29M19 2 41 1",null,5,"#ffa283")
      pop()
    }
    R.box(-16,-14,33,36,11,red,5)
    R.line(4,-5,5,7,6,"#ffad78")
    pop()
  }
  function cargo(p,x,y,k,angle=0){
    R.joint(x,y,angle,k)
    if(p===0)R.fish(0,0,-.105,false,1.05)
    if(p===1){R.joint(0,53,0,.755);R.cake(0,0,false);R.pop()}
    if(p===2){
      R.line(-11,-7,-28,-115,16,ink);R.line(-11,-7,-28,-115,9,red)
      R.cup(-12,81,.92,.82,{sweet:true,ice:true})
    }
    R.pop()
  }
  function spring(x,y,scale,amount,turn=0){
    const {joint,pop,line,box,p}=R
    joint(x,y,turn,scale)
    box(-80,-8,151,34,7,"#498fa0",6)
    box(-92,8,180,24,5,"#2d475a",6)
    const len=73+amount*82
    for(let j=0;j<9;j++){
      const start=4-len+(j-1)*len/9
      for(const [w,col] of [[22,ink],[12,"#fff7bc"]])line(j%2?32:-32,start+len/9,j%2?-32:32,start,w,col)
    }
    joint(0,2-len)
    box(-60,-18,120,33,7,blue,6)
    box(-72,-32,144,22,8,"#76e8d5",6)
    p("M-30 -33 -29 -58Q0 -88 26 -59L26 -33Z",red,5)
    line(-14,-55,3,-59,5,"#ffbe9c")
    pop();pop()
  }
  function handle(x,y,k,angle,on,brake=false){
    const {joint,pop,p,line,box,e}=R
    joint(x,y,0,k)
    p("M-83 1 -62 -36 56 -36 73 -1Z",brake?"#8d8199":"#258685",6)
    box(-94,1,178,21,6,brake?"#604e63":"#0a6474",6)
    joint(-5,-27,angle)
    line(0,0,0,-102,30,ink);line(0,0,0,-102,20,"#bbdfe3")
    line(-3,-36,-3,-87,4,milk)
    e(0,-112,31,30,brake?red:on?gold:teal,6)
    e(-11,-121,10,7,milk,0)
    pop()
    e(-5,-26,26,26,gold,6);e(-5,-26,14,14,ink,0)
    if(brake)line(-13,-26,3,-26,7,milk)
    else p("M-8 -34 5 -26 -8 -17Z",milk,0)
    pop()
  }
  function basket(x,y,k,a,p,loaded,tied,appearance=1){
    const {joint,pop,line,box,e}=R
    joint(x,y,a,k)
    e(0,0,105,22,"#6d3524",6)
    if(loaded)cargo(p,0,p===2?-25:-19,p===0?.79:.69)
    R.p("M-104 -2Q-34 15 104 -2L86 81Q8 98 -84 84Z","#ef9c33",6)
    R.p("M-97 19 -60 23 -47 84 -85 81Z M77 17 100 11 85 81 62 84Z","#b65e22",0)
    for(let i=0;i<6;i++){
      const u=-84+i*33
      line(u,15,u*.82,82,12,"#6e331a")
      line(u,15,u*.82,82,6,"#ffdb65")
    }
    for(let j=0;j<3;j++){
      const q=24+22*j
      line(-87+2*j,q,87-2*j,q,5,"#65321e")
      for(let i=0;i<3;i++)line(-78+60*i+j%2*12,q+8,-51+60*i+j%2*12,q+8,6,"#ffcc57")
    }
    box(-111,-9,222,25,9,"#ffd84f",6)
    for(let i=-98;i<103;i+=27)line(i,-3,i+5,10,4,"#a85327")
    if(tied){
      box(-16,-7,32,96,4,red,4)
      bow(0,8,.87*appearance,-.035,a)
    }else{
      box(-34,29,68,43,5,milk,5)
      R.p("M-31 32 0 53 30 33",null,4)
      R.e(0,52,8,8,red,3)
    }
    pop()
  }
  function iconProp(p,x,y,k,t=0){
    const {joint,pop,fan}=R
    joint(x,y,-.085,k)
    if(p<3)cargo(p,0,0,1.15)
    if(p===3)bow(0,-6,1.34,-.087)
    if(p===4)spring(0,84,.93,.62,.15)
    if(p===5){joint(0,97,0,.85);fan(0,0,.6+t,1);pop()}
    if(p===6)handle(0,76,1,-.39,true,true)
    if(p===7){
      for(let j=0;j<3;j++)R.line(-132+12*j,12-25*j,-17,12-25*j,7,ink)
      basket(13,-42,.94,-.17,0,false,true)
      R.burst(98,-46,.53,.48)
    }
    pop()
  }
  function thumb(canvas,card,look){
    const w=320,h=202
    setup(canvas,look,w,h)
    c.fillStyle=["#55d3da","#ff9bb6","#6bdcce","#ffbe40","#f5d93f","#67d0ff","#ff8967","#69dbb8"][card.p]
    c.fillRect(0,0,w,h)
    const {joint,pop,line,e,p,jali,oyen}=R
    joint(207,107)
    for(let i=0;i<22;i++){c.rotate(.2856);p("M40 0 380 12 336 55Z","#fff4d962",0)}
    pop()
    for(let j=0;j<6;j++)for(let i=0;i<9-j;i++)e(312-i*14-j%2*7,j*14+5,4-j*.43,4-j*.43,"#2a14223e",0)
    line(0,190,305,230,58,"#27253036")
    if(card.who)oyen(96,225,.795,-.07,.6,{},card.p===4?0:1,0,0,{gaze:1,wave:true,ears:.14})
    else jali(94,255,.742,.7,card.p===5?-1:1,.07,.7,{tilt:-.12})
    iconProp(card.p,225,110,.85)
    R.shine(167,32,.51)
  }
  function lineSet(post,t,s,speed,wind){
    const {joint,pop,p,e,line,box}=R
    // Painted posts, knotted cord and a second washing line behind the trolley.
    p("M186 97Q511 223 875 85",null,4)
    for(let i=0;i<3;i++){
      joint(516+i*69,156-3*i*i,-.1-.18*sin(t*6.2+i)-.7*wind,.74)
      if(i===1){
        p("M-39 -5 -22 -8Q-6 8 11 -8L36 -6 59 21 36 34 25 23 26 71 -32 69 -29 22 -38 30 -58 18Z","#fa765e",5)
        line(-20,40,19,39,9,milk);line(-10,29,4,50,6,milk)
      }else{
        p("M-24 -8 10 -8 11 38Q34 38 35 58Q33 73 13 71L-25 63Z",milk,5)
        line(-20,13,7,13,10,i===2?red:blue)
      }
      box(-10,-11,14,28,3,gold,4)
      pop()
    }
    for(const [x,sign] of [[297,-1],[729,1]]){
      joint(x,0,0,sign,1)
      p("M-17 372 -9 118Q2 104 15 114L22 370Z","#bb6328",5)
      p("M-12 354 -6 126 1 121 -4 351Z","#ffca75",0)
      p("M5 127 9 214M4 181 8 254M8 271Q13 272 14 325",null,3,"#833e1f")
      for(let j=0;j<4;j++)line(-14,153+j*8,16,156+j*7,6,"#f1c253")
      box(-33,336,77,38,5,"#4f7192",6);box(-48,365,105,14,4,"#1d465c",5)
      pop()
      wheel(x,133,.9,speed*11)
    }
    line(300,123,729,123,10);line(300,122,729,122,4,paper)
    joint(859,68,.046+sin(t*6.28)*.027)
    box(-67,-28,134,57,8,ink)
    box(-70,-34,134,57,7,gold,6)
    text("Pos "+post.pos,-3,12,46,111,ink,true)
    pop()
  }
  // The power gauge describes the current step, never a predicted solution.
  function meter(s,need){
    const value=s.launched?s.force:s.charge+s.wind
    const {joint,pop,box,p}=R
    joint(504,397,-.022)
    box(-118,-31,236,62,12,ink,4)
    box(-117,-35,234,62,12,milk,5)
    p("M-72 -30 -99 0 -80 1 -87 22 -51 -11 -74 -11Z",gold,4)
    for(let i=0;i<6;i++)box(-42+i*12,-20,10,32,3,i<value?(i>=s.charge&&!s.launched?"#38ccde":value>need?red:teal):"#eadfc4",2)
    text(value+"/"+need,70,12,41,66,value>need?"#bc2516":ink,true)
    pop()
  }
  function mess(p,x,y,k,tilt){
    const {joint,pop,e,line}=R
    joint(x,y,tilt,k)
    if(p===0){
      R.fish(-3,10,-.21,false,.84)
      for(let j=0;j<3;j++)e(-62+j*55,44-j%2*7,4,10,"#6ae2ff",2)
    }else{
      const col=p===1?"#fff4e5":"#bc571e"
      for(let i=0;i<9;i++){
        e(-61+15*i,21+sin(2*i)*9,20,15+i%3*7,col,2)
        if(i%3===1)line(-61+15*i,23,-61+15*i,51+(i%2)*9,8,col)
      }
      if(p===1){
        for(let j=0;j<5;j++)e(-49+22*j,12+j%2*14,16,13,pink,1)
        e(-12,1,15,14,red,3);line(-14,-11,-5,-25,6,"#1f854a")
      }else{
        R.cube(-44,-31,-.27,1.7);R.cube(38,-6,-.25,1.3)
      }
    }
    pop()
  }
  function phantom(x,y,f){
    if(f<.006)return
    const {joint,pop,p,line,e,shine}=R
    joint(x,y,-.13+.13*sin(PI*f),f)
    p("M-67 32 Q-83 -5 -53 -32 L-56 -84 -21 -58 Q5 -68 28 -54 L69 -78 55 -31 Q94 34 44 59 Q-2 90 4 133 Q-31 114 -24 90 Q-49 96 -53 65 Q-84 78 -67 32Z","#eaffffef",5)
    p("M-48 40Q-62 68 -88 48M45 30Q88 65 96 26",null,17,ink)
    p("M-48 38Q-62 66 -88 46M45 28Q88 63 96 24",null,9,milk)
    for(const d of [-1,1]){
      e(29*d,-7,10,17,ink,0)
      e(29*d+3,-13,3,4,milk,0)
      line(31*d,18,56*d,20,6,pink)
    }
    e(0,21,11,15,ink,0)
    shine(-85,-49,.57);shine(95,-22,.47);pop()
  }
  function paint(canvas,post,step=null,u=0,options={}){
    const final=!!options.final,still=!!options.still,preview=!step
    const reduced=!!options.reduce
    const at=step?.at??.5
    // Print the state after impact while the arm or paw still follows through.
    const peak=step?.before.launched?.666:step?.c.p===7?.823:step?.c.p===5?.621:at+.025
    const t=final?1:still?peak:reduced&&step?(u<at?0:1):u
    const x0=378
    const before=step?.before||K.initial(),after=step?.after||before
    const state=final||t>=at?after:before
    const card=step?.c||options.card||post.deck[0],actor=card.who
    const is=which=>!!step&&card.p===which&&!final
    const food=post.deck.find(a=>a.p<3).p
    const arrived=state.launched,issue=state.issue
    const good=issue==="win",failed=!!issue&&!good
    const late=before.launched&&!final
    const go=is(7)
    const release=go?ramp(t,.235,.69):arrived?1:0
    const miss=after.issue==="short"||after.issue==="over"
    const dx=after.issue==="over"?447:Math.max(31,Math.min(298,274*after.distance/post.pos))
    const endX=x0+dx
    const hover=preview?(options.breath||0):0
    const cycle=preview?hover:t,beat=sin(cycle*2*PI)
    const jump=arc(release)
    const impact=preview||final||still||reduced?0:pulse(t,at-.078,at,at+.094)
    const flyingFood=(is(5)&&!before.lost&&after.lost)||(go&&after.issue==="spill")
    const flight=!flyingFood?0:is(5)?ramp(t,.31,.58):ramp(t,.395,.69)
    const wind=is(5)?pulse(t,.12,.36,.94):!arrived&&before.wind?ramp(.37-t,0,.37):0
    const doAction=step&&!final
    const prep=doAction?pulse(t,.015,.16,.32):0
    const act=doAction?pulse(t,.17,go?.274:Math.max(.35,at-.024),go?.47:.896):0
    const flick=doAction?pulse(t,.51,.69,.92):0
    const yank=is(4)&&!late?pulse(t,.125,.493,.62):0
    const shake=sin(53*t)*impact
    const bowed=is(3)&&!late&&t>=at
    const hit=go||is(5)&&after.lost
    const whoTakesHit=state.culprit
    const landing=go?ramp(t,.665,.74):arrived?1:0
    // Rack focus into the punchline on the last beat. The same pose at 1.0
    // is used by a natural finish, Skip and the bottom-right printed panel.
    const finale=final?1:!reduced&&!still&&!options.review&&step?.n===post.deck.length-1?ramp(t,.756,.995):0
    const pose=key=>issue===key?finale:0
    const paired=pose("win"),ghost=pose("empty"),spill=pose("spill")
    const blow=pose("wind"),knot=pose("locked"),jam=pose("short"),roof=pose("over")
    const focus=go?mix(340,endX,release):is(5)&&after.lost?mix(410,actor?815:183,flight):actor?670:312
    const close=reduced||preview?0:final?.036:still?(go?.046:.068):go?.088*jump+.046*landing:.056*arc(t)
    const cam=1+mix(close,.036,finale)
    const pan=mix(focus,issue==="over"?687:issue==="wind"||issue==="spill"?whoTakesHit?654:338:500,finale)
    setup(canvas,post.look)
    const {joint,pop,p,e,line,box,jali,oyen,arm,foreleg,paw,shine,burst,stampWord}=R
    c.save()
    c.translate((1-cam)*pan,220*(1-cam)+(hit?7:2)*shake)
    c.scale(cam,cam)
    // Cache the plate at stage resolution. Hand-drawn parallax moves more
    // than the distant palm trees as the camera follows the pulley.
    c.save()
    const bw=canvas.width,bh=canvas.height
    c.scale(1000/bw,440/bh)
    R.drawSet(6,bw,bh,canvas.width===420)
    c.restore()
    R.flags(cycle)
    lineSet(post,cycle,state,release,wind)
    if(go&&jump>.02){
      c.save();c.globalAlpha=.62*jump
      for(let j=0;j<12;j++){
        const z=(j*123+release*420)%730-75,y=174+(j*27)%166
        line(z,y,z+78+j%4*28,y+1,3+j%2*3,milk)
      }
      c.restore()
    }
    const bx=x0+dx*release+shake*(miss?8:5)+(arrived&&issue==="short"?beat*7:0)
    const by=239+5*beat+22*jump+landing*(after.issue==="short"?51:after.issue==="over"?-84:0)
    const tilt=.048*beat-.21*jump+.136*shake+(arrived?issue==="short"?.24:issue==="over"?-.324:0:0)
    const carrierY=130+(arrived&&issue==="over"?-20:0)
    const hx=bx+Math.sin(tilt)*71
    if(arrived&&issue==="over"){
      p("M660 229 876 140 1032 170 1020 310 813 283Z","#994520",7)
      p("M645 223 867 126 1050 177 1048 265 793 274Z","#dd5121",6)
      for(let i=0;i<8;i++){
        line(867+i*33,138+i*7,715+i*42,225+i*5,14,"#902419")
        line(867+i*33,134+i*7,715+i*42,221+i*5,6,"#ffbd60")
      }
      line(695,218,891,133,5,milk);burst(931,159,.67,.63)
    }
    c.save();c.globalAlpha=1-spill
    line(hx,carrierY,bx-74,by,7);line(hx,carrierY,bx+74,by,7)
    line(hx,carrierY,bx-74,by,2,paper);line(hx,carrierY,bx+74,by,2,paper)
    c.restore()
    wheel(hx,carrierY-12,.68,release*17)
    const stolen=issue==="wind"||issue==="spill"||flight>0
    const put=doAction&&card.p<3
    const inBasket=state.loaded&&!stolen&&!(put&&t<at)
    if(!paired&&!spill)basket(bx,by,.832,tilt,food,inBasket,state.tied,bowed?1+.39*impact:1)
    if(arrived&&issue==="short"){
      joint(bx-36,by+12,.11,1)
      p("M-57 -16Q-40 -28 -12 -16L-11 39Q18 43 22 64Q17 86 -38 74L-51 69Z",milk,5)
      line(-51,-4,-19,-4,9,red)
      pop()
    }
    if(arrived&&issue==="locked")stampWord("?!",bx+27,by-34,.08,.72)
    if(arrived&&issue==="empty"){R.puff(bx,by-36,.54);R.puff(bx-34,by-84,.22);phantom(mix(bx,476,ghost),by-45-14*ghost,ghost)}
    if(good){
      shine(bx-93,by-70,.81);shine(bx+90,by+14,.69)
      if(final||go)R.confetti(cycle,go?-280*(1-landing):0)
    }
    const hitLi=(issue==="wind"||issue==="spill")&&whoTakesHit===0
    const hitCat=(issue==="wind"||issue==="spill")&&whoTakesHit===1
    const j=actor===0?1:0,o=1-j
    const liMove=act*j,catMove=act*o
    const leap=good&&!final?pulse(t,.701,.829,.975)*(1-paired):0
    const jx=159+135*paired+10*beat+32*liMove-17*prep*j-(hitLi?18+impact*11:0)+
      71*roof+39*jam+39*knot+spill*(hitLi?166:33)+blow*(hitLi?62:2)
    const jy=381+9*paired+11*prep*j-12*liMove-38*leap+11*impact*(hitLi?1:0)+
      spill*(hitLi?35:9)-22*roof+38*ghost+21*knot+17*jam
    const ox=836-132*paired-16*catMove+11*prep*o+(hitCat?24:0)-(issue==="over"?74:0)-
      161*roof-45*jam-34*knot-spill*(hitCat?187:51)-blow*(hitCat?89:23)
    const oy=368+8*paired+10*prep*o-21*catMove-54*leap+(issue==="over"?24:0)-
      73*roof-35*ghost-39*blow-18*jam+14*spill
    const sad=failed||late
    const interest=doAction&&t<.5
    const liMood=paired||good&&!late||preview&&actor===1||!hitLi&&(spill||blow)?1:sad?-1:0
    const catMood=paired||good&&!late||preview&&actor===0||knot||!hitCat&&(spill||blow)?1:sad?-1:0
    const catTilt=-.065*beat-.13*catMove+.18*prep*o+(hitCat?.113:0)+.24*blow-.28*jam+.4*roof+.19*ghost-.14*spill
    const jk=.926+spill*(hitLi?.016:.04)-.042*ghost-.064*roof,ok=1.027+(hitCat?.16:.04)*spill-.047*ghost
    e(jx,386,119,15,"#562114a1",0);e(ox,377,107,14,"#562114a1",0)
    const lean=liMove*.099-.07*prep*j+(hitLi?-.11:0)-.16*ghost+.15*roof+.11*jam+.085*knot
    jali(jx,jy,jk,cycle,liMood,liMove*.49+impact*(hitLi?1:.16),paired+liMove*.76+prep*.2+ghost*.83+roof*.53,
      {tilt:.09*beat-.19*prep*j+(hitLi?-.18:0)-.21*roof-.12*jam,lean,
      gaze:issue==="over"?1:.87,dy:go?-3:2-7*roof,lips:interest&&actor===1||late||ghost>.6||jam>.54,blink:hitLi||liMove>.94||preview&&hover>.78&&hover<.823})
    oyen(ox,oy,ok,catTilt,cycle,{},catMood,catMove*.84+leap+.68*ghost+.49*roof,.29*wind*o,
      {free:true,gaze:issue==="over"?1:-.86,ears:-.28*prep-.21*impact+.067*beat+.47*jam-.37*ghost,
      tilt:catMove*-.08+.05*beat-.19*roof,poker:interest&&!j||failed&&!hitCat&&finale<.2||jam>.3,blink:hitCat||catMove>.95||preview&&hover>.33&&hover<.38,
      wave:good||preview&&!!actor||ghost>.3||roof>.4||blow>.5||knot>.3,dy:go?-3:1-8*roof})
    let jpx=jx+103+liMove*44-17*prep*j,jpy=jy-45-66*liMove+12*prep*j
    let opx=ox-101-catMove*54+16*prep*o,opy=oy-47-67*catMove+12*prep*o
    if(go&&!paired){jpy+=35*liMove;opy+=31*catMove}
    jpx+=67*paired+24*knot+21*jam+38*roof-55*ghost-41*spill
    jpy-=156*paired+60*knot+49*jam+112*roof+122*ghost+87*blow+88*spill
    opx-=82*paired+101*jam-68*ghost-59*blow-267*roof+18*knot
    opy-=149*paired+36*jam+134*ghost+112*blow+76*roof+82*spill+32*knot
    if(jam){
      const ax=jpx+26,ay=jpy
      line(ax-58,ay+43,bx-47,by-33,19)
      line(ax-58,ay+43,bx-47,by-33,10,"#f0c05b")
      line(bx-47,by-33,bx-71,by-77,16)
      line(bx-47,by-33,bx-71,by-77,8,"#f0c05b")
      burst(bx-71,by-78,.59*jam)
    }
    const tx=actor?696:299
    if(is(4)&&!late){
      if(j){jpx=304;jpy=281-yank*64}
      else{opx=701;opy=281-yank*64}
    }
    arm(jx+43,jy-92,jpx,jpy,paired?-.46:-.1-.29*liMove,.855)
    foreleg(ox-46+115*roof,oy-79,opx,opy,.89);paw(opx,opy,paired?-.638:.16+.12*catMove,paired||catMove>.77)
    if(paired){
      burst(491,159,.82,-.094);shine(484,180,.83)
      shine(768,186,.54);shine(366,253,.5)
    }
    const fx=hitLi?jx+(lean-.045)*173+14:ox+ok*(sin(catTilt)*142-13)
    const fy=hitLi?jy-jk*179:oy-ok*cos(catTilt)*132
    if(blow){
      const sign=hitCat?1:-1
      joint(hitCat?332:679,376,0,.88*blow*sign,.88*blow)
      R.fan(0,0,t*27,1);R.wind(4,-235,t,.95);pop()
      for(let i=0;i<4;i++){
        joint(fx-sign*(83+i*38),fy-58+sin(i*4)*41+i*20,i*3*sign,blow)
        p("M-18 11Q-23 -26 26 -25L15 3Q0 26 -18 11Z",i%2?gold:milk,4)
        pop()
      }
    }
    if(hitLi||hitCat)mess(food,fx,fy,hitLi?jk:ok,hitLi?-.179:catTilt)
    if(spill){
      // A loose package unhooks and lands upside down on its recipient.
      basket(mix(bx,fx,spill),mix(by,fy-(hitLi?89:101),spill)-105*arc(spill),.92,PI*spill+.16,food,false,false)
      for(let i=0;i<3;i++){
        const sign=i%2?1:-1
        joint(fx+(103+i*11)*sign,fy+i*37-45,sign*(1.1+i*.52),spill)
        p("M-6 24Q-25 -2 -3 -27Q26 8 6 20Z",food===2?"#ef8433":food===1?pink:"#76e3ef",4)
        pop()
      }
    }
    if(knot){
      joint(ox-14,oy-64,-.05,knot)
      p("M-45 -4C-82 -66 -120 102 -183 -8",null,17,ink)
      p("M-45 -4C-82 -66 -120 102 -183 -8",null,10,red)
      bow(0,0,1.23,-.04);pop()
      shine(ox+75,oy-115,.69*knot)
    }
    if(jam){
      joint(ox-9,oy-197,.52,.84*jam)
      p("M-34 -51Q-14 -80 22 -62L22 -15Q67 -26 74 4Q75 34 9 27L-34 8Z",milk,5)
      line(-29,-42,18,-42,10,blue);line(-29,-27,17,-27,5,blue)
      pop()
    }
    const waiting=(!state.loaded&&!state.lost)&&!put
    if(waiting)cargo(food,194+157*knot,345-101*knot,.643+.12*knot,-.07+.21*knot)
    if(put){
      const from=actor?718:217,to=late?actor?734:217:before.tied?273:x0
      const m=ramp(t,.148,at)
      if(t<at||before.tied||late){
        const carry=late?pulse(t,.1,.42,.84):arc(m)
        cargo(food,mix(from,to,m),mix(332,late?326:before.tied?342:217,m)-carry*127,.69,-.14+carry*.32)
        if(before.tied&&t>=at)burst(326,221,.66+impact*.31)
      }
    }
    if(is(3)&&(!state.tied||late)){
      const f=ramp(t,.18,at)
      bow(mix(tx,late?tx:x0,f),mix(308,late?286:246,f)-arc(f)*68,.74+act*.12,.21+f*-.29,act*.35)
    }
    if(is(5)){
      joint(actor?649:313,378,0,actor?-.61:.61,.61)
      R.fan(0,0,wind?31*t:0,wind);pop()
      if(wind>.005){
        joint(actor?628:325,174,0,actor?-.66:.66,.8)
        R.wind(0,0,t,wind);pop()
      }
    }
    if(is(4)){
      const v=late?.42**2:yank
      spring(tx,366,.753,v,late?-.25*flick:shake*.04)
      if(late&&flick>.18)R.puff(actor?773:230,218,flick*.47)
    }
    if(is(6)||go&&!arrived||preview){
      const n=preview?607:actor?660:304
      handle(n,365,.732,-.56+1.08*act,t>.3,is(6))
    }
    if(flyingFood&&flight>0&&flight<1){
      const x=after.culprit?ox-17:jx+13,y=after.culprit?oy-137:jy-158
      cargo(food,mix(go?x0+80:x0,x,flight),mix(223,y,flight)-arc(flight)*114,.81,flight*5.9)
    }
    if(hit&&impact>.01){burst(bx+74,by,.91*impact,.94);burst(bx-78,by,impact*.92,-.98)}
    if(preview){
      // A sealed letter on the counter points to the craft behind this scene.
      joint(478,351,.11)
      box(-79,-47,154,96,7,paper,6);p("M-76 -43 0 7 71 -42M-75 45 -19 -4M74 45 18 -6",null,5)
      e(0,5,20,20,red,4);R.paw(0,5,-.21,true);pop()
      shine(555,310,.68+.12*beat)
    }
    if(paired)basket(bx-34*paired,by+56*paired,.83,.048,food,true,true)
    c.restore()
    if(!preview)meter(state,K.target(post))
    if(final){
      const word=({win:"Tos!",wind:"Plak!",spill:"Plok!",empty:"Lho?!",locked:"Hah?!",short:"Klek!",over:"Bablas!"})[issue]
      stampWord(word,issue==="over"?468:503,98,-.074,1.18,good?gold:milk)
    }else{
      if(doAction&&t>=at){
        const a=issue==="over"?489:actor?318:617
        const k=still||reduced?.71:.66+impact*.28
        stampWord(step.word,a,go?184:173,actor?-.117:.088,k,failed?milk:gold)
      }
      if(preview||step&&card.say){
        const show=still||reduced||preview?1:ramp(t,.045,.15)
        speech(card,show,preview?.009*beat:0)
      }
    }
    // A fast diagonal paper gutter separates panels. Never covers contact.
    if(doAction&&step.n>0&&!reduced&&!still&&t<.105){
      const k=t/.105
      joint(-88+1221*k,202,.285)
      box(-58,-460,131,900,0,milk,10)
      line(43,-450,43,444,7,red)
      for(let j=0;j<14;j++)line(-49,j*46-318,12,j*46-345,11,j%2?red:blue)
      pop()
    }
  }
  function sheet(post,film){
    const out=document.createElement("canvas")
    const tile=document.createElement("canvas")
    const cols=2,rows=Math.ceil((film.steps.length+1)/cols)
    out.width=1720;out.height=192+rows*479+105
    tile.width=1100;tile.height=484
    const w=out.width,h=out.height
    const reset=()=>setup(out,post.look,w,h)
    reset()
    c.fillStyle=milk;c.fillRect(0,0,w,h)
    const stripe=at=>{
      for(let i=0;i<=w/42;i++)R.line(i*42-14,at+14,i*42+12,at-11,14,i%2?"#ce3126":blue)
    }
    stripe(6);stripe(h-6)
    for(let j=0;j<7;j++)for(let i=0;i<16-j;i++)R.e(46+i*13-j%2*6,35+j*13,4,4,"#9b654827",0)
    R.joint(312,98,-.035)
    R.stampWord("Komik Kiriman",0,30,0,1.29,gold)
    R.pop()
    text("POS JEMURAN",871,87,61,417,ink,true)
    text("Gang Gara-Gara  •  Kampung Apes RT 11",873,134,27,504)
    R.joint(1420,101,.033);R.box(-230,-53,463,101,9,ink)
    text("Pos "+post.pos+"   /   "+film.item.short,0,0,49,398,gold,true)
    text("Target "+film.need+" tenaga",0,34,28,400,milk)
    R.pop()
    const panels=film.steps.concat(null)
    for(let i=0;i<panels.length;i++){
      const item=panels[i],last=!item
      const special=last&&i%2===0
      const x=43+825*(i%2),y=184+479*Math.floor(i/2)
      paint(tile,post,item||film.steps.at(-1),1,{still:true,final:last})
      reset()
      R.box(x+5,y+5,806,450,1,ink,6)
      R.box(x,y,806,450,1,last?(film.success?"#81e6be":gold):paper,7)
      c.drawImage(tile,x+3,y+3,800,352)
      R.line(x,y+358,x+805,y+358,6)
      if(item){
        R.joint(x+42,y+42,-.06)
        R.e(0,0,32,32,ink,5)
        text(String(i+1),0,18,49,46,milk,true)
        R.pop()
        text(K.cast[item.c.who]+"  /  "+K.words(item.c),x+20,y+398,37,770,ink,true,true)
        text(item.reaction,x+19,y+434,27,770,ink,false,true)
      }else{
        text(film.title+"   •   "+film.score+" poin",x+402,y+399,41,766,ink,true)
        text(film.detail,x+402,y+435,26,769)
      }
      if(special){
        R.joint(1264,y+221,-.042)
        R.box(-372,-166,744,332,29,ink,7)
        R.box(-378,-172,744,332,29,film.success?"#68e7c0":"#ffd535",8)
        R.box(-363,-157,714,302,20,null,4)
        text(film.title,-3,-33,91,650,ink,true)
        text("TENAGA  "+film.state.force+" / "+film.need,-6,69,69,620,ink,true)
        for(const d of [-1,1])R.shine(d*312,68,1.12)
        R.pop()
      }
    }
    reset()
    text("Salah Urutan!  •  Senju Studio",46,h-61,36,741,ink,true,true)
    text("Komik buatan pemain   /   "+film.steps.length+" panel   /   "+post.look,1274,h-58,29,755)
    tile.width=tile.height=1
    return out
  }
  return {paint,thumb,sheet,spoken}
})()
