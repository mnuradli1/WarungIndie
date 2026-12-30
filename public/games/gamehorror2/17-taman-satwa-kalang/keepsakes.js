"use strict";
// The visitor trail is a collection of actual park fittings. Geometry is
// assembled on first approach. Both sides are readable without billboarding.
const keepsakes17=(()=>{
  const hardware=gateworks17.hardware, bins=new Map(), plates=new Map();
  const coal=0x1c2321, iron=0x37423f, jade=0x195349, red=0xb33822,
    dark=0x311e14, brass=0xd39f54, edge=0x94603b, ivory=0xe8ca8e;
  const both=[-1,1];
  let last, prior;
  function label(root,title,sub,y,z,w,h,fill="#f3d7a2",ink="#2b2419",back=false) {
    let key=[title,sub,fill,ink].join("|"),material=plates.get(key);
    if(!material) {
      const map=texture(384,128,c=>{
        c.fillStyle=fill;c.fillRect(0,0,384,128);
        c.fillStyle=c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(6,6,372,116);
        c.textAlign="center";
        c.font="bold 54px Georgia";c.fillText(title,192,63,335);
        c.fillRect(35,76,314,2);
        c.font="bold 24px monospace";c.fillText(sub,192,107,320);
        for(const x of [17,367])for(const y of [17,111]){
          c.beginPath();c.arc(x,y,5,0,2*pi);c.fill();
        }
        let seed=23;
        const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
        for(let i=0;i<750;i++){
          c.fillStyle=i%2?"#fcdf970f":"#2c160717";
          c.fillRect(384*r(),128*r(),1+4*r(),1+r()*2);
        }
      });
      // Painted enamel, readable both in full sun and under the UV beam.
      material=new T.MeshBasicMaterial({map});
      plates.set(key,material);
    }
    const m=new T.Mesh(new T.PlaneGeometry(w,h),material);
    root.add(m);m.position.set(0,y,z);
    if(back) {
      const reverse=m.clone();reverse.position.z=-z;reverse.rotation.y=pi;
      root.add(reverse);
    }
    return m;
  }
  function ticket(g,x,y,z) {
    const sheet=label(g,"ADMIT TWO","KALANG  •  N° 017",y,z,.31,.144,"#ffeeaf","#9f301e");
    sheet.position.x=x;sheet.rotation.z=.055;sheet.rotation.x=-.4;
    return sheet;
  }
  function pedestal(b,r) {
    b(coal,0,.045,0,.77,.09,.59);
    b(iron,0,.115,0,.63,.08,.49);
    b(jade,0,.54,0,.5,.79,.38);
    for(const s of both){
      b(iron,.225*s,.52,.194,.038,.71,.024);
      for(const y of [.11,.88])r(brass,.244*s,y,.208,.047,.05,0,true);
    }
    for(let i=0;i<6;i++)b(coal,0,.27+.041*i,.194,.31,.019,.019);
    b(edge,0,.79,0,.535,.043,.4);
  }
  function kiosk(g){
    hardware(g,(b,r)=>{
      pedestal(b,r);
      b(coal,0,1.17,0,.79,.64,.5);
      b(red,0,1.22,0,.735,.51,.55);
      for(const s of both){
        b(edge,s*.365,1.21,.27,.043,.54,.04);
        r(iron,s*.262,1.096,.299,.116,.067,0,true);
        r(brass,s*.262,1.096,.34,.078,.031,0,true);
        b(coal,s*.262,1.097,.36,.045,.012,.018,s*.23);
      }
      b(edge,0,1.47,0,.855,.04,.61);
      b(jade,0,1.51,0,.89,.06,.645);
      b(iron,0,1.556,0,.78,.032,.535);
      b(brass,0,1.103,.286,.384,.099,.033);
      b(coal,0,1.103,.31,.345,.056,.037);
      b(iron,0,.94,.378,.48,.034,.247);
      b(brass,0,.961,.492,.48,.055,.028);
      // Brass bell and side lever.
      r(dark,0,1.598,0,.29,.075);
      for(let i=0;i<5;i++)r(i===0?edge:brass,0,1.648+.017*i,0,.23-i*i*.009,.025);
      r(dark,0,1.73,0,.041,.05);
      r(brass,0,1.77,0,.082,.034);
      b(iron,.421,1.14,0,.116,.107,.121);
      r(brass,.475,1.256,0,.04,.31);
      r(dark,.475,1.442,0,.099,.124);
    });
    label(g,"LAST TICKET","KALANG ZOO  /  017",1.334,.296,.65,.21,undefined,undefined,true);
    const paper=ticket(g,0,1.052,.38);
    return {y:1.09,z:.445,move(t,on){paper.visible=on;paper.rotation.x=-.53+(reduce?0:.062*Math.sin(3*t))}};
  }
  function deer(g) {
    // A scorched coin viewer. The red service lead has torn free.
    hardware(g,(b,r)=>{
      r(coal,0,.052,0,.81,.104);
      r(edge,0,.135,0,.56,.11);
      r(jade,0,.694,0,.18,1.05);
      r(brass,0,1.13,0,.29,.12);
      for(const s of both){
        b(iron,.28*s,1.29,0,.07,.42,.13,-.17*s);
        r(brass,.3*s,1.42,.08,.124,.056,0,true);
        r(iron,.128*s,1.46,0,.24,.41,0,true);
        r(edge,.128*s,1.46,.208,.194,.11,0,true);
        r(coal,.128*s,1.46,.26,.138,.061,0,true);
        r(0x588883,.128*s,1.46,.296,.085,.007,0,true);
      }
      b(jade,0,.98,0,.7,.245,.282);
      b(coal,0,1.229,.215,.122,.189,.033);
      b(brass,0,1.222,.242,.015,.117,.02);
      b(red,.135,.65,0,.034,.69,.033,.03);
      b(coal,.182,.381,.05,.05,.28,.045,-.33);
    });
    label(g,"DEER FENCE","017   /   1 COIN",.98,.15,.641,.194,undefined,undefined,true);
    return {y:.5,z:.08,angle:-.35};
  }
  function alarm(g) {
    hardware(g,(b,r)=>{
      r(coal,0,.06,0,.69,.12);
      r(iron,0,.145,0,.49,.103);
      r(red,0,.64,0,.233,.98);
      for(const y of [.29,.78,.88])r(dark,0,y,0,.26,.049);
      b(coal,0,1.31,0,.67,.94,.32);
      b(red,0,1.29,0,.616,.861,.366);
      b(dark,0,1.79,0,.752,.085,.442);
      b(red,0,1.85,0,.715,.055,.438);
      r(coal,0,1.553,.197,.385,.039,0,true);
      r(red,0,1.553,.248,.35,.074,0,true);
      r(0xe25734,0,1.553,.29,.279,.041,0,true);
      r(brass,0,1.553,.319,.069,.043,0,true);
      b(dark,0,1.003,.194,.36,.187,.08);
      for(const s of both){
        b(iron,s*.139,1.015,.254,.045,.13,.144);
        for(const y of [.91,1.68])r(ivory,s*.252,y,.199,.033,.04,0,true);
      }
      b(ivory,0,1.014,.325,.343,.077,.093);
      r(iron,0,1.915,0,.248,.08);
      r(red,0,2.02,0,.19,.152);
      r(edge,0,2.096,0,.145,.026);
    });
    label(g,"FIRE ALARM","PULL DOWN",1.223,.209,.552,.191,"#fff1bf","#892415",true);
    const beacon=glow(0,2,.108,0xff400c,1.32,.6,g);
    return {y:1,z:.37,move(t,on){
      beacon.visible=on;
      beacon.material.opacity=reduce?.54:.32+.29*Math.sin(t*4.3);
    }};
  }
  function feed(g,spot) {
    const trough=spot.label==="Empty trough";
    const width=trough?1.16:.93;
    hardware(g,(b,r)=>{
      for(const s of both){
        for(const x of [-1,1]){
          b(iron,x*(width*.5-.071),.447,s*.25,.084,.852,.08);
          b(coal,x*(width*.5-.071),.056,s*.25,.132,.104,.119);
        }
        for(let j=0;j<4;j++){
          b([edge,0x62432c,0x986439,edge][j],0,.358+.137*j,s*.287,width,.127,.064);
          b(0x533821,s*width*.48,.358+.137*j,0,.052,.127,.59);
        }
        b(iron,s*width*.4,.582,.32,.067,.62,.044);
        for(let y of [.361,.77])r(ivory,s*width*.4,y,.346,.031,.023,0,true);
      }
      b(coal,0,.526,0,width-.036,.058,.495);
      if(!trough){
        for(let i=0;i<4;i++)b(i%2?edge:0x65402b,0,.95+.128*i,-.31,width,.121,.071);
        for(const s of both)b(iron,s*.31,1.101,-.26,.055,.46,.052);
        b(brass,0,.844,.308,.176,.04,.095);
      }
    });
    const ration=hardware(g,(b,r)=>{
      if(trough){
        b(0x715033,0,.737,0,1.03,.336,.492);
        // Split the sack. The ration is a loose mix of hay, fruit and roots.
        for(let i=0;i<41;i++){
          const a=i*2.39996,l=Math.sqrt((i+1)/42);
          const x=.47*Math.cos(a)*l,z=.204*Math.sin(a)*l,y=.933+.061*(1-l);
          if(i%3===0){
            r(i%2?0xa42b18:0x919531,x,y,z,.097,.086);
            r(0x45321b,x,y+.049,z,.014,.031,.44);
          }else if(i%3===1)r(0xd75f15,x,y+.012,z,.053,.175,.91-i*.38);
          else b(0xd8ad54,x,y,z,.171,.036,.073,.38*Math.cos(i));
        }
        return;
      }
      for(const s of both){
        const x=s*.195;
        b(0x836633,x,.712,0,.337,.34,.431);
        b(0xc39150,x,.89,0,.312,.224,.391);
        b(ivory,x,1.001,0,.257,.047,.066);
        b(0x774528,x,.93,.197,.268,.083,.012);
        b(red,x,.92,.204,.038,.064,.009);
      }
      for(let i=0;i<17;i++) {
        b(0xcaaa5e, .32*Math.cos(i*9), .859+.01*Math.sin(i), .243*Math.sin(i*5),
          .021,.14+i%4*.03,.016,i*2.3);
      }
    });
    label(g,trough?"FEED HERE":"FEED CRATE",trough?"SOUTH / 06":"ONE RATION",.573,.35,width*.69,.22,"#f4ce83","#392b16",true);
    if(!trough)return {y:1,z:.26,move(t,on){ration.visible=on}};
    const animal=trailFawn17(g);
    animal.root.position.set(1.03,0,-.1);
    animal.root.rotation.y=-1.43;
    animal.root.name="Ration fawn";
    return {y:.76,z:.33,move(t,on){
      const ate=!on&&run.route.choices[0]==="satwa";
      ration.visible=ate; ration.scale.y=.9;
      const lift=mode==="film"?T.MathUtils.smoothstep(t-3.6,.48,1.6):
        reduce?0:T.MathUtils.smoothstep(Math.sin(t*.87+.83),.75,.997);
      animal.pose(t,ate?.805-.88*lift+(reduce?0:.067*Math.sin(t*6.6)):-.118,
        ate?.74*lift:.83+(reduce?0:.081*Math.sin(t*1.83)),ate?0:.024);
    }};
  }
  function satchel(g,spot) {
    const first=spot===nightStops[3][0], cloth=first?0xa03724:0x21526c;
    hardware(g,(b,r)=>{
      for(const s of both){
        r(iron,s*.408,.86,0,.069,1.72);
        r(edge,s*.408,1.724,0,.111,.082);
        b(coal,s*.408,.05,0,.154,.097,.155);
      }
      for(const y of [.25,1.58])b(jade,0,y,0,.88,.086,.074);
      for(let j=-4;j<=4;j++)r(iron,.083*j,.93,0,.019,1.33);
      // Rubber piping, top handle, brass clasps and a small water flask.
      b(coal,0,1.529,.105,.216,.041,.091);
      for(const s of both)b(dark,s*.092,1.44,.12,.037,.185,.059);
      b(dark,0,1.04,.136,.566,.661,.262);
      b(cloth,0,1.04,.181,.551,.623,.241);
      b(cloth,0,1.277,.298,.556,.217,.105);
      b(edge,0,1.167,.345,.56,.023,.032);
      b(cloth,0,.89,.319,.501,.239,.113);
      b(dark,0,.954,.38,.482,.02,.016);
      for(const s of both){
        b(dark,s*.201,1.155,.362,.054,.417,.019);
        b(brass,s*.201,1.1,.38,.082,.067,.02);
        b(coal,s*.201,1.1,.392,.055,.039,.012);
        for(let i=0;i<5;i++)r(brass,s*.2,.99+i*.029,.379,.012,.011,0,true);
      }
      r(0x498079,-.309,1.002,.195,.138,.317);
      r(ivory,-.309,1.176,.195,.093,.054);
      r(red,-.309,1.218,.195,.111,.034);
      r(iron,.198,.972,.443,.06,.15,0,true);
    });
    label(g,"FIELD TRIP",first?"CLASS A  /  16":"CLASS A  /  17",1.273,.353,.295,.112);
    const band=hardware(g,(b,r)=>{
      r(0xffcb26,0,-.027,0,.104,.073,0,true);
      b(0xf3bf19,0,-.226,.035,.102,.391,.021);
      b(0xd98913,.022,-.19,-.03,.091,.323,.02,.11);
      b(0xffe696,0,-.158,.046,.086,.125,.013);
      b(0x9a461b,0,-.11,.055,.075,.024,.013);
      for(let i=0;i<4;i++)r(dark,0,-.272-i*.038,.047,.018,.01,0,true);
    });
    // The torn yellow stub reappears beside the compass on the next leg.
    const serial=label(band,first?"16":"17","KALANG",-.159,.055,.119,.067,"#ffe29a","#4a1f18");
    serial.rotation.z=.058;
    band.position.set(.197,.986,.488);
    return {y:.71,z:.542,angle:-pi/2,move(t,on){
      band.visible=on;
      band.rotation.z=reduce?0:.098*Math.sin(t*2.4)+.034*Math.sin(t*5.31);
    }};
  }
  function cabinet(g,spot) {
    const id=nightStops[5].indexOf(spot);
    hardware(g,(b,r)=>{
      for(const s of both){
        b(iron,.243*s,.362,0,.083,.72,.136);
        b(coal,.243*s,.044,0,.23,.088,.4);
        r(edge,.12*s,.327,0,.061,.65);
      }
      b(coal,0,1.14,0,.885,1.15,.422);
      b(iron,0,1.14,.214,.798,1.084,.036);
      b(jade,0,1.139,.24,.729,1.036,.038);
      for(const s of both) {
        b(edge,s*.398,1.13,.23,.045,1.072,.022);
        for(const y of [.65,1.61])r(brass,s*.393,y,.245,.041,.03,0,true);
        b(dark,s*.166,1.185,.282,.201,.327,.053);
        r(ivory,s*.166,1.188,.34,.08,.286);
        for(const y of [1.053,1.323])r(brass,s*.166,y,.34,.118,.065);
        b(coal,s*.166,.859,.307,.214,.226,.104);
        r(iron,s*.166,.874,.414,.146,.147,0,true);
        b(red,s*.166,.874,.499,.171,.058,.088,.45*s);
      }
      b(iron,0,1.75,0,.978,.092,.573);
      b(edge,0,1.68,.282,.962,.04,.052);
      b(dark,0,.657,.277,.68,.061,.042);
      for(let i=0;i<6;i++)b(brass,(i-2.5)*.103,.659,.311,.056,.054,.029,-.41);
    });
    label(g,spot.label.toUpperCase(),"017  /  CIRCUIT 0"+(id+1),1.497,.264,.681,.191,"#f9dda3","#7e2619",true);
    materials["#80ffa8"]??=new T.MeshBasicMaterial({color:0x80ffa8});
    const lamps=both.map(s=>box("#ffa844",s*.166,1.186,.387,.064,.177,.016,0,0,0,g));
    return {y:1.16,z:.405,angle:[pi/2,-pi/2,-pi/2][id],move(t,on){
      const one=run.route.contacts & (1<<id);
      for(let i=0;i<2;i++)lamps[i].material=materials[(!on||(!i&&one))?"#80ffa8":"#ffa844"];
    }};
  }
  function register(g,spot){
    const boy=spot===nightStops[8][1], blue=0x3087bd;
    // The operator keeps two carbon files. A strand from each spool
    // crosses the old admission stub, the only part you take with you.
    hardware(g,(b,r)=>{
      b(dark,0,.743,0,.782,1.304,.514);
      b(edge,0,.093,0,.833,.18,.588);
      b(edge,0,1.414,0,.847,.069,.578);
      b(dark,0,1.46,0,.83,.027,.56);
      for(const s of both)b(edge,s*.368,.8,.268,.056,1.23,.062);
      for(let i=0;i<4;i++){
        const y=.292+i*.193;
        b(i===2?0x784026:0x643522,0,y,.269,.659,.179,.044);
        b(brass,0,y,.304,.188,.078,.019);
        b(ivory,0,y,.315,.151,.055,.009);
        for(const s of both){
          r(brass,.238*s,y,.31,.05,.055,0,true);
          r(iron,.238*s,y,.352,.068,.036,0,true);
        }
      }
      b(coal,0,1.053,.282,.658,.163,.06);
      b(edge,0,1.019,.396,.653,.079,.358);
      b(brass,0,1.033,.576,.652,.107,.024);
      b(dark,0,1.031,.59,.258,.037,.015);
      for(const s of both)b(edge,s*.309,1.073,.396,.04,.118,.352);
      r(blue,-.244,1.592,.022,.142,.188);
      for(const y of [1.495,1.692])r(brass,-.244,y,.022,.184,.035);
      for(let j=0;j<5;j++)r(0x4ab2c9,-.244,1.52+j*.032,.022,.151,.009);
      r(iron,.251,1.527,.022,.211,.101);
      r(dark,.251,1.603,.022,.047,.094);
      r(brass,.251,1.676,.022,.097,.071);
    });
    label(g,boy?"BIMA":"RATRI",boy?"ENTRY 017  /  PUPIL":"ENTRY 016  /  NURSE",1.269,.319,.653,.209,undefined,undefined,true);
    const set=groupIn(g);
    const paper=ticket(set,0,1.15,.41);
    paper.scale.setScalar(1.42);
    paper.rotation.x=-.62;
    hardware(set,(b,r)=>{
      r(0xe8eedf,.163,1.187,.456,.013,.273,-.53);
      r(blue,.143,1.133,.458,.019,.122,-.31);
      r(blue,.098,1.085,.489,.016,.072,1.23);
      r(blue,.045,1.097,.488,.016,.044,1.91);
    });
    set.name="Blue thread";
    return {y:1.15,z:.499,angle:boy?-pi/2:pi/2,move(t,on){
      set.visible=on;
      set.rotation.z=reduce?0:.009*Math.sin(2.72*t);
    }};
  }
  const designs={ "Ratri’s ticket":register,"017 ticket":register,
    "West fuse":cabinet,"Platform fuse":cabinet,"Pump fuse":cabinet,
    "First wristband":satchel,"Yellow wristband":satchel,"Feed crate":feed,"Empty trough":feed,"Last ticket":kiosk,"Deer fence":deer,"Fire alarm":alarm };
  function build(spot){
    const root=groupIn(scene,spot.x,0,spot.z);
    root.name="Keeper trail / "+spot.label;
    const spec=designs[spot.label](root,spot);
    const light=glow(0,spec.y,spec.z,0xffab3f,1.25,.3,root);
    shadow(0,0,2.6,1.93,root);
    root.rotation.y=spec.angle||0;
    const model={root,light,spec};
    bins.set(spot,model);
    return model;
  }
  function draw(spot,t,on,recall=false){
    if(!spot||!designs[spot.label]||(!recall&&distance(p,spot)>39))return;
    const {root,light,spec}=bins.get(spot)||build(spot);
    root.visible=true;
    light.visible=on;
    light.material.opacity=reduce?.34:.33+.085*Math.sin(t*3);
    spec.move?.(t,on);
    return root;
  }
  function hide(){
    if(last)last.visible=false;
    if(prior)prior.visible=false;
  }
  function frame(t,q,spot){
    if(q.chapter===3 && q.step===0)prior=draw(nightStops[2][1],t,false);
    else if(q.step>0)prior=draw(nightStops[q.chapter][q.step-1],t,false);
    last=draw(spot,t,true);
    return !!last;
  }
  function solid(x,z,r) {
    const q=run?.route;
    if(q?.mode!=="campaign")return false;
    if((q.chapter===2 && q.step===1)||(q.chapter===3&&!q.step)){
      if((x+51.97)**2+(z+20.1)**2 < (.27+r)**2 ||
          (Math.abs(x+53)<.57+r && Math.abs(z+20)<.32+r))return true;
    }
    const stops=nightStops[q.chapter];
    for(let i=Math.max(0,q.step-1);i<=q.step&&i<stops.length;i++){
      const a=stops[i]; if(!designs[a.label])continue;
      if((x-a.x)**2+(z-a.z)**2 < (.36+r)**2)return true;
    }
    return false;
  }
  return {hide,frame,solid,label,recall(spot,t){last=draw(spot,t,false,true)}};
})();
