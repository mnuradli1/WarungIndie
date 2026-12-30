/* Rumah Ningsih. A miniature house, a working treadle and a marionette.
   Coordinates are in metres. The camera follows the player into cover and
   the sewing threads terminate on the actual joints, not a screen anchor. */
(function(win){
  'use strict';
  if(!win.NightStage||!win.Interior3D)return;
  const {sin,cos,PI,min,max,abs}=Math;
  win.RumahNingsih=NightStage.create({build(host){
    const k=Interior3D.create(host,16);
    const {T,scene,camera,group,mat,timber,twill,tin,lime,lit,block,plank,drum,oval,bar,cord,grid,panel,seal,
      sign,halo,shade,key,cone,aim,random:r,clamp,mix,smooth}=k;
    const W=2.242,Z=-1.984;
    const mahogany=timber(0x6d392c),oak=timber(0x815238),walnut=timber(0x352221),cane=timber(0xab7d47),teak=timber(0x764432);
    const iron=tin(0x383334),brass=tin(0xb78b48),chrome=tin(0x989488),steel=tin(0x76695d);
    const plaster=lime(0xa89a71),mould=lime(0x5d5c45),paper=lime(0xe0caa0);
    const black=mat(0x100e13),linen=twill(0xcbb99a),cochineal=twill(0x8e2730);
    const china=mat(0xb9beac,'wet'),cobalt=mat(0x304a56,'wet');
    const thread=new T.MeshBasicMaterial({color:0xcb302c});
    const glowThread=new T.MeshBasicMaterial({color:0xeb4135});
    const ring=(g,m,x,y,z,w,r,n=20)=>k.body(g,new T.TorusGeometry(w,r,6,n),m,x,y,z);
    scene.fog=new T.FogExp2(0x191722,.079);
    const locations={};
    const hinges=[];
    const rose=k.painted(195,195,(g,w,h)=>{
      g.fillStyle='#55434a';g.fillRect(0,0,w,h);
      for(let y=0;y<h+33;y+=39)for(let x=-12;x<w+20;x+=39){
        g.save();g.translate(x+(y%78?19:0),y);
        for(let n=0;n<6;n++){
          g.fillStyle=n%2?'#af765e':'#965457';g.beginPath();g.ellipse(6,3,6,3,.71,0,PI*2);g.fill();
          g.rotate(PI/3);
        }
        g.fillStyle='#d4ac73';g.fillRect(-2,-2,4,4);
        g.restore();
      }
    },{side:T.DoubleSide});
    function base(id,finish,floor,back,side){
      const room=group(),fixed=group(room);
      locations[id]=room;
      if(floor==='wood'){
        for(let j=0;j<27;j++){
          const q=plank(fixed,timber(j%4===0?0x714634:j%3===1?0x613e29:0x694635),0,-.034,Z+.096+j*.189,W*2,.064,.186);
          q.rotation.z+=.001*sin(j*3);
          for(const a of [-1,1])for(let i=0;i<3;i++)drum(fixed,iron,a*(.228+i*.817),.001,Z+.093+j*.189,.008,.003,.008,6);
        }
      }else k.floor(fixed,W*2,5.2,.584,.374,id==='mandi'?0x679298:0x7b7260);
      if(back)block(fixed,finish,0,1.414,Z-.069,W*2+.097,2.889,.137);
      block(fixed,plaster,0,2.837,.472,W*2,.118,5.018);
      for(let j of [-1,1]){
        const g=group(fixed,j*W,0,.521);g.rotation.y=-j*PI/2;
        block(g,side||finish,0,1.37,-.075,5.072,2.827,.146);
        plank(g,walnut,0,.074,.026,5.058,.158,.061);
        plank(g,walnut,0,2.684,.043,5.069,.101,.099);
        if(!side){
          shade(g,0,.132,.029,6.32,1.58,.765,true);
          for(let i=0;i<8;i++){
            const x=r()*4-2;
            cord(g,mould,[[x,2.653,.008],[x+.011,2.43,.008],[x-.023,2.32-r()*.158,.008]],.004,6,4);
          }
        }
      }
      for(let i=0;i<5;i++)plank(fixed,walnut,0,2.743,Z+.211+i*1.041,4.572,.097,.091);
      plank(fixed,walnut,0,2.667,Z+.037,4.588,.154,.072);
      plank(fixed,walnut,0,.077,Z+.018,4.569,.147,.064);
      for(let j of [-1,1])block(fixed,mahogany,j*2.166,1.341,Z+.057,.106,2.764,.113);
      return [room,fixed];
    }
    // All ten doors share the same carved panels and brass fittings. Only
    // their transforms change when a room is blocked or she tries the latch.
    const moulding=(()=>{
      const pivot=new T.Group();
      const sash=group(pivot,-.416,.038,.079),brace=group(pivot,0,.838,.241);
      const leaf=k.door(sash,.415,0,0,.825,2.006,0x754c37,false);
      const knob=group(leaf,.293,1.025,.078);
      knob.name='latch';
      drum(knob,brass,0,0,0,.039,.087).rotation.x=PI/2;
      oval(knob,brass,0,0,.053,.038,.037,.038);
      bar(knob,brass,[0,0,.056],[-.123,0,.058],.012);
      for(const j of [-1,1])block(sash,iron,.047,1+j*.706,.081,.051,.131,.015);
      const rail=plank(brace,oak,0,0,0,1.248,.129,.051,.003);rail.rotation.z+=.537;
      for(let j of [-1,1])oval(brace,iron,j*.398,j*.237,.032,.014,.015,.006);
      seal(knob);seal(sash);seal(brace);
      return pivot;
    })();
    function doorway(room,fixed,x,z,angle,to,crack=.07){
      const wall=group(fixed,x,0,z);wall.rotation.y=angle;
      k.arch(wall,0,0,.048,.879,2.083,walnut);
      block(wall,black,0,1.033,.015,.872,2.024,.018);
      for(let i=-2;i<=2;i++)block(wall,iron,.156*i,2.24,.034,.117,.081,.078);
      const pivot=moulding.clone();room.add(pivot);pivot.position.set(x,0,z);pivot.rotation.y=angle;
      const [sash,brace]=pivot.children,knob=sash.getObjectByName('latch');
      hinges.push({room,to,sash,brace,knob,crack});
      return sash;
    }
    function stool(g,x,y,z,w=.481){
      const q=group(g,x,0,z);
      block(q,oak,0,y-.034,0,w,.068,w,.012);
      for(const a of [-1,1])for(const b of [-1,1]){
        bar(q,cane,[a*w*.36,0,b*w*.36],[a*w*.337,y-.063,b*w*.337],.023,.032);
        if(a===1)plank(q,mahogany,0,.144,b*w*.34,w*.686,.029,.036);
      }
      shade(q,0,.006,0,w*2,w*1.933,.767);
      return q;
    }
    function bench(g,x,z,w,d,y,m=oak) {
      const q=group(g,x,0,z);
      block(q,m,0,y-.044,0,w,.086,d,.012);
      for(let j of [-1,1]){
        plank(q,walnut,0,y-.138,j*(d*.5-.064),w-.115,.101,.046);
        for(let i of [-1,1])block(q,m,j*(w*.5-.089),y*.456,i*(d*.5-.071),.066,y-.081,.066);
      }
      shade(q,0,.012,0,w*1.81,d*1.77,.867);
      return q;
    }
    function curtain(g,x,y,z,w,h,dye) {
      const q=group(g,x,y,z);
      dye.side=T.DoubleSide;
      grid(q,dye,44,16,(u,v)=>[(u-.5)*w*(1-.119*sin(PI*v)),-h*v+.019*cos(u*49),
        .053*sin(u*43+v*3)+.012*sin(u*18-v*4)+.017*sin(v*7)]);
      return q;
    }
    function window(g,x,y,z,w,h){
      const q=group(g,x,y,z);
      const sky=k.painted(194,169,(a,W,H)=>{
        const v=a.createLinearGradient(0,0,0,H);v.addColorStop(0,'#44505d');v.addColorStop(1,'#223748');
        a.fillStyle=v;a.fillRect(0,0,W,H);
        for(let i=-1;i<5;i++){
          const x=i*74,y=79+r()*16;
          a.fillStyle='#16212a';a.beginPath();a.moveTo(x,y+24);a.lineTo(x+51,y);a.lineTo(x+102,y+24);a.fill();
          a.fillRect(x+11,y+23,84,89);
          if(i===1){a.fillStyle='#946644';a.fillRect(x+42,y+39,7,13);}
        }
        for(let j=0;j<550;j++){a.fillStyle='#aec2d061';a.fillRect(r()*W,r()*H,.68,r()**4*6+.41);}
      },{lit:false});
      panel(q,sky,0,0,.007,w,h);
      for(const side of [-1,1]){
        block(q,mahogany,side*w*.5,0,.027,.074,h+.092,.11);
        plank(q,mahogany,0,side*h*.5,.041,w+.097,.083,.158);
      }
      for(let i=-3;i<=3;i++)bar(q,iron,[i*w/8,h*.5,.046],[i*w/8,-h*.5,.046],.011);
      plank(q,teak,0,0,.052,w,.036,.073);
    }
    const [tamu,sitting]=base('tamu',plaster,'tile',true);
    doorway(tamu,sitting,.914,Z,0,'dapur',.803);
    doorway(tamu,sitting,-W,1.124,PI/2,'kamar',.168);
    k.plant(sitting,1.607,.012,-1.423,1.254);
    const console=group(sitting,-.794,0,-1.499);
    block(console,mahogany,0,.326,0,1.139,.592,.586,.015);
    block(console,walnut,0,.629,0,1.216,.063,.66,.009);
    for(let j of [-1,1]){
      const p=group(console,.269*j,.36,.299);
      block(p,walnut,0,0,0,.489,.426,.046);
      for(let i=0;i<17;i++)block(p,cane,(i-8)*.024,0,.03,.011,.403,.013);
      for(let i=0;i<11;i++)plank(p,teak,0,(i-5)*.033,.044,.427,.016,.009);
      ring(p,brass,-j*.146,.012,.059,.043,.007,12);
    }
    // Curved CRT and two antennae. An extra silhouette enters the snow
    // when the doll reaches an adjacent room, including through the loft.
    const tv=group(console,-.019,.677,0);
    block(tv,walnut,0,.33,0,.967,.658,.479,.028);
    block(tv,iron,-.074,.329,.218,.737,.554,.117,.031);
    const tube=k.painted(144,108,()=>{},{lit:false});
    grid(tv,tube,16,16,(u,v)=>[(u-.5)*.665-.077,.324+(.5-v)*.506,.282+.036*sin(u*PI)*sin(v*PI)]);
    for(let j=0;j<3;j++)drum(tv,j===0?brass:steel,.384,.471-j*.127,.251,.047,.068).rotation.x=PI/2;
    for(let i=0;i<14;i++)block(tv,black,.392,.078+i*.006,.247,.116,.003,.014);
    for(let j of [-1,1])bar(tv,iron,[.101,.601,-.09],[j*.396,1.066,-.104],.008);
    const glow=halo(tv,0x85cbf3,-.074,.336,.35,1.879,.515);
    const family=group(sitting,.016,1.883,Z+.101);
    block(family,brass,0,0,0,.679,.754,.078,.008);
    block(family,walnut,0,0,.032,.649,.724,.056,.006);
    const photo=k.painted(162,186,()=>{});
    panel(family,photo,0,0,.063,.546,.609);
    let televisionTick=-1,missing=null;
    const clock=group(sitting,-.867,1.927,Z+.103);
    block(clock,mahogany,0,-.055,0,.411,.737,.158,.014);
    oval(clock,cane,0,.293,0,.199,.127,.065);
    const dial=k.painted(194,194,(a,w,h)=>{
      a.fillStyle='#c5b499';a.fillRect(0,0,w,h);a.fillStyle='#272122';a.translate(97,97);
      a.textAlign='center';a.font='bold 17px serif';a.textBaseline='middle';
      for(let i=1;i<=12;i++)a.fillText(i,73*sin(i*PI/6),-73*cos(i*PI/6));
      a.fillRect(-2,-61,4,62);a.fillRect(-2,-3,46,6);
    });
    panel(clock,dial,0,.103,.093,.303,.303);
    block(clock,black,0,-.24,.087,.21,.274,.011);
    const pendulum=group(tamu,-.867,1.862,Z+.212);
    drum(pendulum,brass,0,-.123,0,.009,.243);
    drum(pendulum,brass,0,-.237,.012,.047,.027).rotation.x=PI/2;
    const lowtable=bench(sitting,.942,-.204,1.083,.631,.558);
    lowtable.rotation.y=-.219;
    block(lowtable,linen,0,.569,0,.997,.012,.558);
    for(let j of [-1,1]) {
      drum(lowtable,china,.24*j,.593,.025,.111,.017,.084);
      drum(lowtable,china,.24*j,.65,.025,.066,.12,.051);
      drum(lowtable,0x461f16,.24*j,.712,.025,.054,.005);
      ring(lowtable,china,.24*j+.062,.655,.025,.032,.008);
    }
    const couch=group(sitting,-1.722,0,.061);couch.rotation.y=1.114;
    block(couch,twill(0x6b4d42),0,.346,0,1.446,.432,.619,.052);
    block(couch,rose,0,.739,-.293,1.433,.629,.173,.032);
    for(let a of [-1,1])block(couch,walnut,.636*a,.536,0,.113,.414,.667,.019);
    for(let i=0;i<9;i++)plank(sitting,oak,1.78,.246+i*.263,.764-i*.152,.666,.064,.182);
    for(let i of [-1,1])bar(sitting,walnut,[1.787+i*.301,.032,.87],[1.787+i*.301,2.759,-.68],.052);
    seal(sitting);

    // The sleeves move independently of the wardrobe door. Ningsih's
    // height mark and fingers appear only when the dress is within earshot.
    const [kamar,bedroom]=base('kamar',lime(0x867258),'wood',true);
    doorway(kamar,bedroom,W,.489,-PI/2,'tamu',.23);
    doorway(kamar,bedroom,-W,1.164,PI/2,'jahit');
    window(bedroom,-.882,1.645,Z+.036,1.042,1.093);
    bar(bedroom,brass,[-1.578,2.303,Z+.292],[-.173,2.303,Z+.292],.022);
    const drape=curtain(kamar,-1.321,2.274,Z+.261,.476,1.616,rose);
    const wardrobe=group(bedroom,.746,0,-1.62);
    block(wardrobe,black,0,1.012,0,1.116,2.064,.527);
    for(let a of [-1,1]) {
      block(wardrobe,walnut,.539*a,1.08,.015,.112,2.163,.644);
      block(wardrobe,mahogany,0,1.09+a*.98,.025,1.224,.201,.686,.01);
      const slab=group(wardrobe,a*.515,.201,.319);
      slab.rotation.y=a>0?.144:0;
      const xx=-a*.233;
      block(slab,oak,xx,.806,0,.424,1.631,.046);
      block(slab,walnut,xx,1.066,.029,.34,.898,.033);
      for(let i=0;i<16;i++)plank(slab,mahogany,xx,.681+i*.052,.046,.313,.035,.037).rotation.x=.148;
      block(slab,mahogany,xx,.326,.026,.343,.477,.027);
      bar(slab,brass,[-.412*a,.709,.09],[-.412*a,.929,.09],.014);
    }
    const fingers=group(kamar,.752,1.107,-1.262);
    for(let i=0;i<4;i++){
      const y=.027*i;
      cord(fingers,mat(0xb09374,'skin'),[[0,y,-.084],[.052,y,.104],[.109,y,.09]],.012,7,6);
      oval(fingers,tin(0x624137),.102,y,.092,.012,.006,.011);
    }
    const mark=group(kamar,-.097,1.529,Z+.027);
    sign(mark,0,0,0,.321,.092,'Ningsih','#ce6249','#301d1a',{font:'serif'});
    for(let i=0;i<7;i++)block(mark,cochineal,.097+i*.016,-.071,.009,.006,.087+r()*.152,.006);
    for(let i=0;i<13;i++)plank(bedroom,walnut,.036,1.304+i*.04,Z+.032,i%3?.043:.091,.004,.021);
    const bed=group(bedroom,-1.036,0,-.216);bed.rotation.y=.103;
    block(bed,walnut,0,.228,0,1.427,.411,2.114,.025);
    block(bed,mahogany,0,.675,-1.012,1.447,.683,.098,.011);
    block(bed,linen,0,.479,0,1.334,.187,1.993,.049);
    block(bed,twill(0xaf8c69),-.099,.649,-.608,.784,.173,.458,.037).rotation.z=-.075;
    drum(bed,twill(0xae977a),.433,.662,-.011,.11,1.43,.102,20).rotation.x=PI/2;
    grid(bed,rose,33,28,(u,v)=>[
      (u-.5)*1.45,.604+.047*sin(u*17+v*4)-.431*smooth(.811,1,v)-.213*smooth(.124,0,u)+.198*smooth(.642,.83,u),-.387+1.537*v]);
    stool(bedroom,.69,.484,-.241,.474);
    k.plant(bedroom,1.708,.01,-1.349,1.073);
    seal(bedroom);seal(fingers);
    function tileBack(fixed,one,two){
      const light=mat(one,'wet'),dark=mat(two,'wet');
      for(let row=0;row<10;row++){
        for(let j=-8;j<=8;j++){
          const x=j*.283,y=.141+row*.283;
          block(fixed,row===4||row===7&&j%2?dark:light,x,y,Z+.026,.279,.279,.051);
        }
      }
    }
    const [dapur,kitchen]=base('dapur',lime(0x8e8962),'tile',true);
    tileBack(kitchen,0xa7ac92,0x658178);
    doorway(dapur,kitchen,-W,.513,PI/2,'tamu',.17);
    doorway(dapur,kitchen,.838,Z+.059,0,'mandi',.114);
    const counter=group(kitchen,-.946,0,-1.593);
    block(counter,timber(0x4c6b63),0,.417,0,2.006,.834,.737);
    plank(counter,china,0,.882,0,2.132,.082,.84,.008);
    for(let i=-1;i<=1;i++){
      const x=.625*i;
      block(counter,timber(0x739180),x,.461,.398,.603,.681,.041);
      block(counter,timber(0x486b5e),x,.458,.424,.477,.581,.028);
      oval(counter,brass,x+.179,.619,.468,.031,.021,.027);
    }
    // Missing knife. Its lighter outline is left on the rail.
    plank(counter,walnut,.055,1.689,.012,1.764,.124,.056);
    for(let i=-3;i<=3;i++){
      const x=i*.201;
      if(i===2){
        block(counter,plaster,x,1.507,.052,.064,.342,.014);
        block(counter,plaster,x,1.718,.052,.033,.131,.013);continue;
      }
      ring(counter,brass,x,1.682,.053,.026,.006,9);
      bar(counter,steel,[x,1.669,.071],[x,1.429,.097],.011);
      oval(counter,i%2?cobalt:iron,x,1.318,.104,.074,.084,.034);
    }
    block(counter,iron,-.224,.966,.053,1.028,.102,.477,.018);
    for(let i of [-1,1]){
      ring(counter,black,-.224+i*.255,1.038,.054,.142,.012).rotation.x=PI/2;
      drum(counter,black,-.224+i*.255,.953,.307,.031,.042).rotation.x=PI/2;
    }
    drum(counter,cobalt,-.477,1.169,.061,.169,.251,.154,22);
    drum(counter,china,-.477,1.307,.061,.142,.036,.178,22);
    oval(counter,black,-.477,1.356,.061,.041,.025,.042);
    for(let j=0;j<3;j++){
      drum(counter,china,.515+j*.126,1.043,.055,.052,.241,.066);
      drum(counter,j===1?cobalt:iron,.515+j*.126,1.178,.055,.064,.043);
    }
    plank(counter,teak,0,2.117,-.079,2.062,.061,.315);
    for(let i=0;i<10;i++)drum(counter,i%2?cobalt:china,-.557,2.159+.019*i,-.067,.157,.024,.11,19);
    for(let i=0;i<5;i++)drum(counter,mat(i%2?0x766347:0x824d42,'wet'),.161+i*.144,2.259,-.106,.064,.238,.061);
    stool(kitchen,-.636,.478,-.181,.536);
    bar(kitchen,iron,[.214,2.251,-1.45],[1.66,2.251,-1.45],.023);
    const redDrapes=[-1,1].map(j=>curtain(dapur,.897+j*.391,2.25,-1.457,.657,2.077,twill(0x7e2934)));
    const bottle=group(kitchen,1.577,0,-.252);
    drum(bottle,tin(0x597051),0,.329,0,.178,.539,.184,19);
    for(let j of [-1,1])oval(bottle,tin(0x597051),0,.329+j*.268,0,.174,.093,.182);
    ring(bottle,iron,0,.736,.014,.106,.018);
    seal(kitchen);

    const [mandi,bath]=base('mandi',lime(0x476561),'tile',true);
    tileBack(bath,0x92a097,0x326968);
    doorway(mandi,bath,-W,.173,PI/2,'jahit');
    doorway(mandi,bath,1.136,Z+.05,0,'dapur',.181);
    const tank=group(bath,-.552,0,-1.262);
    for(let a of [-1,1]){
      block(tank,cobalt,.697*a,.421,0,.101,.842,1.054);
      plank(tank,cobalt,0,.421,a*.465,1.382,.842,.114);
      block(tank,china,.697*a,.852,0,.136,.069,1.085);
      plank(tank,china,0,.85,.469*a,1.481,.07,.141);
    }
    block(tank,mat(0x325d61,'wet'),0,.77,0,1.323,.058,.869);
    for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)block(tank,mat(j%2?0x537e81:0x47686c,'wet'),i*.197,.113+j*.193,.534,.192,.188,.034);
    cord(tank,chrome,[[-.269,0,-.523],[-.269,1.21,-.52],[-.082,1.265,-.449],[-.084,1.258,-.118],[-.084,1.172,-.073]],.032,11,9);
    bar(tank,steel,[-.212,1.327,-.327],[.046,1.327,-.327],.019);
    drum(tank,tin(0x82735a),-.083,1.278,-.329,.027,.118);
    const drop=oval(mandi,lit(0x9ebebd),-.636,1.062,-1.337,.011,.027,.011,8);
    const ripple=ring(mandi,lit(0x749798),-.636,.805,-1.343,.249,.004);
    ripple.rotation.x=PI/2;
    const mirror=group(bath,-.596,1.741,Z+.154);
    block(mirror,iron,0,0,0,.753,.772,.075,.011);
    const reflection=k.painted(213,209,(a,w,h)=>{
      const g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#557273');g.addColorStop(.523,'#23444d');g.addColorStop(1,'#86928b');
      a.fillStyle=g;a.fillRect(0,0,w,h);
      for(let j=0;j<700;j++){a.fillStyle='#f5f6ec24';a.fillRect(r()*w,r()*h,r()*2,r()*12);}
      a.strokeStyle='#d6ddbc66';a.lineWidth=1.6;a.beginPath();a.moveTo(0,11);a.lineTo(42,72);a.lineTo(39,89);a.lineTo(125,209);a.stroke();
    },{lit:false});
    panel(mirror,reflection,0,0,.041,.694,.704);
    // The missing girl is visible only in condensation. The reflected
    // hair and dress terminate at the frame, under the glass scratches.
    const vapor=group(mandi,-.575,1.78,Z+.231);
    const wetHair=mat(0x122129,'wet'),shadowCloth=twill(0x253039);
    oval(vapor,wetHair,.014,.019,-.029,.119,.148,.029,17);
    oval(vapor,0x242927,0,.014,.004,.081,.107,.021,16).rotation.z=-.216;
    drum(vapor,shadowCloth,0,-.115,-.005,.048,.118,.056);
    grid(vapor,shadowCloth,21,13,(u,v)=>{
      const x=2*u-1,w=.072+.159*min(1,Math.sqrt(v*2));
      return [x*w,-.131-v*.233-.018*x*x,-.007+x*.022+.009*cos(u*27)];
    });
    for(let j of [-1,1]){
      for(let n=0;n<15;n++){
        const x=j*(.066+r()*.058),h=.13+.209*r();
        cord(vapor,n%4?wetHair:0x273038,[[.033*j,.125,-.014],[x*.748,.078,.016],[x,.01,.024],
          [x+.015*j,-h*.58,.025],[x*.872,-h,.017]],.004+r()*.008,7,4);
      }
      oval(vapor,0x10181c,j*.031,.021+j*.009,.023,.023,.021,.009);
      oval(vapor,lit(0xd6deb9),j*.031,.021+j*.009,.034,.0045,.0045,.004,7);
    }
    oval(vapor,0x130f16,-.009,-.037,.023,.017,.024,.008);
    bar(vapor,0x464542,[-.167,-.232,.027],[-.066,-.117,.035],.025,.019);
    k.hand(vapor,0x737068,-.066,-.117,.042,-1,.112).rotation.z=2.775;
    const scaleMirror=k.painted(213,209,(a,w,h)=>{
      for(let i=0;i<140;i++){
        a.fillStyle=i%3?'#aedbcb33':'#59787344';
        a.fillRect(r()*w,r()*h,1+r()*1.2,5+r()*74);
      }
      a.strokeStyle='#f6f8fdaa';a.beginPath();a.moveTo(42,72);a.lineTo(39,89);a.lineTo(125,209);a.stroke();
    },{lit:false,opacity:.63});
    panel(mirror,scaleMirror,0,0,.199,.693,.704);
    bar(bath,iron,[-1.598,1.923,-1.827],[-1.123,1.923,-1.827],.017);
    curtain(bath,-1.347,1.926,-1.737,.437,.81,twill(0xb09276));
    stool(bath,.659,.379,-.121);
    const scoop=group(tank,.431,.833,.159);
    drum(scoop,mat(0xa24139,'wet'),0,0,0,.114,.114,.088);
    drum(scoop,mat(0x462829,'wet'),0,.057,0,.097,.004,.096);
    bar(scoop,0x993637,[.091,.04,.015],[.354,.082,.238],.025,.021);
    ring(scoop,cochineal,.348,.029,.247,.068,.005);
    seal(bath);seal(vapor);

    // Sloped rafters support an empty dress and an old shipping chest.
    function parcel(g,x,y,z,w,h,d,tag){
      const q=group(g,x,y,z);
      block(q,timber(0x9d714e),0,h*.5,0,w,h,d,.006);
      block(q,timber(0x654835),0,h*.5,d*.502,.071,h,.011);
      block(q,timber(0xc8a96e),0,h,d*.014,.063,.011,d);
      if(tag)sign(q,-.164*w,h*.489,d*.515,w*.525,min(.174,h*.394),tag,'#35251e','#c4ac80',{edge:true,font:'monospace'});
      for(let a of [-1,1])plank(q,timber(0x745239),0,.504*h+a*(h*.5-.023),d*.5,w,.024,.011);
      shade(q,0,.003,.012,w*1.393,d*1.528,.788);
      return q;
    }
    const [loteng,attic]=base('loteng',timber(0x503528),'wood',true,walnut);
    for(let i=-14;i<=14;i++){
      const h=2.733-abs(i)*.081;
      block(attic,i%2?teakTone():timber(0x53301f),i*.156,h*.5,Z+.026,.151,h,.061);
    }
    function teakTone(){return timber(0x694430);}
    for(let j of [-1,1]){
      const g=group(attic,j*1.16,2.305,.226);
      g.rotation.z=-j*.451;
      for(let n=0;n<11;n++) {
        if(n!==2||j!==-1)block(g,n%2?mahogany:walnut,0,0,n*.453-2.007,2.62,.074,.443);
        else block(g,lit(0x677d9d),0,.118,n*.453-2.007,2.58,.027,.448);
      }
      for(let n=0;n<5;n++)block(g,n%2?oak:walnut,.568*n-1.111,-.071,.119,.114,.109,5.116);
      for(let n=0;n<5;n++)plank(g,oak,0,-.164,n*1.063-1.849,2.72,.116,.147);
      for(let n=0;n<12;n++) {
        const x=j*(1.113+r()*.67),y=1.47+r()*.422;
        cord(attic,twill(0x8a8274),[[j*.55,2.272,-1.557],[x*.811,y*.84,-1.846],[x,y,-1.841]],.0026,7,3);
      }
    }
    plank(attic,mahogany,0,2.079,-.799,3.632,.124,.184);
    const trunk=group(attic,-.851,0,-1.188);trunk.rotation.y=.18;
    block(trunk,walnut,0,.341,0,1.105,.645,.721,.019);
    block(trunk,oak,0,.652,0,1.119,.146,.753,.021);
    for(let j of [-1,1]){
      block(trunk,brass,.329*j,.377,.381,.053,.682,.014);
      block(trunk,brass,.329*j,.723,0,.053,.021,.761);
      for(let y=0;y<6;y++)oval(trunk,iron,.329*j,.101+y*.103,.396,.019,.019,.008,7);
    }
    block(trunk,brass,0,.516,.388,.169,.191,.036,.011);
    oval(trunk,black,0,.516,.411,.017,.029,.006);
    parcel(attic,.761,0,-.874,.727,.571,.656,'PANGGUNG');
    parcel(attic,.788,.573,-.857,.667,.471,.609,'08 NOV').rotation.y=-.234;
    parcel(attic,1.304,.004,-.169,.763,.822,.735,'NISA');
    parcel(attic,-.663,.002,-.142,.69,.386,.597,'KEBAYA');
    const frock=group(loteng,.262,1.947,-.829);
    cord(frock,steel,[[-.286,-.191,0],[0,-.029,0],[.286,-.191,0],[-.286,-.191,0]],.007);
    cord(frock,steel,[[0,-.031,0],[0,.078,0],[.037,.131,0],[.076,.076,0]],.008);
    k.drape(frock,cochineal,[[-.103,.091,.049],[-.176,.207,.087],[-.248,.164,.126],
      [-.416,.137,.091],[-.631,.237,.134],[-.895,.356,.244]],34,.143,16);
    k.drape(frock,linen,[[-.825,.336,.227],[-.872,.361,.252],[-.908,.366,.253]],34,.145,16);
    for(let j of [-1,1])bar(frock,cochineal,[j*.187,-.188,0],[j*.247,-.432,.062],.081,.054);
    seal(attic);seal(frock);
    // Oil-black hand-crank machine, thread tensioner, foot treadle and
    // four bobbins corresponding one-to-one to the live puzzle buttons.
    const [jahit,tailor]=base('jahit',lime(0x9a7364),'wood',true);
    doorway(jahit,tailor,W,.611,-PI/2,'mandi',.18);
    doorway(jahit,tailor,-W,.114,PI/2,'kamar');
    window(tailor,-.821,1.752,Z+.057,.912,1.147);
    curtain(tailor,-1.176,2.446,Z+.239,.418,1.736,twill(0x8e343e));
    const machine=bench(tailor,0,-.674,1.667,.71,.873,teakTone());
    block(machine,iron,0,.901,0,1.223,.068,.548,.021);
    block(machine,brass,0,.939,0,1.147,.019,.486,.004);
    block(machine,black,0,.959,0,1.117,.024,.459,.004);
    const leather=mat(0x22232a,'wet');
    k.drape(machine,leather,[[1.488,.168,.136,.233],[1.413,.219,.126,.253],[1.297,.145,.104,.286],
      [1.11,.109,.137,.318],[.99,.176,.177,.322],[.957,.21,.196,.32]],23,.008);
    block(machine,leather,-.009,1.399,.021,.782,.161,.266,.037);
    plank(machine,brass,-.028,1.449,.156,.602,.012,.009);
    block(machine,leather,-.369,1.293,.021,.182,.338,.244,.032);
    drum(machine,brass,-.384,1.209,.073,.059,.182);
    drum(machine,chrome,-.343,1.066,.094,.013,.184);
    drum(machine,steel,-.343,.988,.09,.003,.065);
    const foot=group(jahit,-.376,1.084,-.574);
    block(foot,steel,.016,0,.024,.076,.017,.077,.003);
    const wheel=group(jahit,.531,1.348,-.543);
    wheel.rotation.y=1.04;
    ring(wheel,iron,0,0,0,.224,.027);
    ring(wheel,brass,0,0,.013,.195,.008);
    drum(wheel,brass,0,0,0,.048,.091).rotation.x=PI/2;
    for(let i=0;i<7;i++)bar(wheel,steel,[0,0,0],[.209*cos(i*PI*2/7),.207*sin(i*PI*2/7),0],.014);
    oval(wheel,mahogany,.158,0,.075,.039,.041,.068);
    for(let i of [-1,1]){
      block(machine,iron,.609*i,.42,0,.08,.866,.311);
      bar(machine,iron,[.593*i,.196,.112],[.393*i,.658,.119],.031);
    }
    for(let i=0;i<11;i++)block(machine,iron,(i-5)*.041,.126,.031,.024,.024,.314).rotation.x=.249;
    const badge=sign(jahit,.023,1.384,-.514,.361,.071,'NINGSIH','#eacf9d','#352622',{edge:true,font:'serif',lit:false});
    const spools=[];
    for(let i=0;i<4;i++){
      const x=-.258+i*.149;
      const q=group(jahit,x,1.588,-.603);
      drum(q,cane,0,0,0,.029,.258);
      for(let side of [-1,1])drum(q,teakTone(),0,.078*side,0,.055,.022);
      const dye=new T.MeshBasicMaterial({color:0xad1730});
      drum(q,dye,0,0,0,.047,.139,.047,18);
      for(let j=0;j<5;j++)drum(q,mahogany,0,-.055+j*.026,0,.048,.006);
      const loose=cord(jahit,lit(0xdfceb0),[[x,1.607,-.552],[x-.079,1.195,-.256],[-.297,1.04,-.458],[-.352,1.058,-.558]],.004);
      const taut=bar(jahit,lit(0xff3332),[x,1.616,-.555],[-.355,1.071,-.532],.005);
      spools.push({q,loose,taut,dye});
    }
    grid(machine,rose,27,21,(u,v)=>[-.871+.642*u,.985-.692*smooth(.417,.716,v)+.018*sin(u*24+v*3),.184+.221*v+.038*sin(u*8+v*4)]);
    const mannequin=group(tailor,1.121,.024,-1.386);mannequin.rotation.y=-.48;
    drum(mannequin,walnut,0,.621,0,.023,1.185);
    drum(mannequin,tin(0x866e61),0,.074,0,.211,.059,.249);
    k.drape(mannequin,linen,[[1.573,.079,.067],[1.474,.087,.085],[1.396,.229,.127],
      [1.201,.205,.152],[1.026,.145,.098],[.872,.208,.158],[.733,.221,.161]],28,.018);
    for(let j of [-1,1]){
      cord(mannequin,twill(0x917f62),[[j*.052,1.461,.083],[j*.076,1.243,.151],[j*.056,1.013,.104],[j*.079,.762,.152]],.004);
      cord(mannequin,cochineal,[[j*.066,1.481,.037],[j*.117,1.204,.139],[j*.184,.904,.127]],.014);
    }
    drum(mannequin,brass,0,1.621,0,.036,.114);
    plank(tailor,walnut,.684,1.982,Z+.13,1.568,.056,.282);
    for(let i=0;i<14;i++){
      drum(tailor,[cochineal,linen,twill(0x694154)][i%3],.018+i*.103,2.107,Z+.16,.041,.196);
      drum(tailor,oak,.018+i*.103,2.213,Z+.16,.048,.018);
    }
    stool(tailor,-1.343,.456,-.59);
    seal(wheel);seal(tailor);

    // Salt is poured out of the packet into a chipped ceramic saucer.
    const salt=group(),dish=group(salt),packet=group(salt);
    const places={dapur:[-.613,.479,-.179],kamar:[.697,.494,-.257],mandi:[.654,.386,-.114],loteng:[-.647,.393,-.123]};
    drum(dish,china,-.027,.039,.073,.137,.055,.079,21);
    ring(dish,cobalt,-.027,.068,.071,.136,.008).rotation.x=PI/2;
    oval(dish,lit(0xd5e9e5),-.028,.069,.073,.092,.034,.072);
    const grains=[];
    for(let j=0;j<31;j++){
      const g=block(salt,lit(j%2?0xf3ece5:0x92c3be),-.018+(r()-.5)*.22,.067+r()*.041,.069+(r()-.5)*.111,.017,.017,.014);
      g.rotation.set(r()*3,r()*3,r()*3);
      grains.push({g,y:g.position.y,z:g.position.z});
    }
    packet.position.set(.068,.001,-.068);
    k.drape(packet,paper,[[.287,.088,.079],[.239,.056,.049],[.203,.039,.043],[.167,.079,.061],[.061,.097,.082],[.012,.093,.072]],19,.118);
    ring(packet,cochineal,0,.199,0,.054,.008).rotation.x=PI/2;
    sign(packet,0,.118,.094,.166,.061,'GARAM','#492523','#cdaa81',{font:'serif',edge:true});
    const glimmer=halo(salt,0x71ede8,0,.147,.082,.939,.73);
    const gathering=ring(salt,lit(0xaffbe4),-.018,.166,.177,.278,.005,32);
    seal(dish);seal(packet);

    // Porcelain cracks follow the ellipsoid. Burgundy lace and a repaired
    // pinafore distinguish this puppet from the photograph on the bureau.
    const doll=k.person(scene,'doll',{suit:0x752432,trim:0xd5b18a,apron:0xe7d2a9});
    const old=k.person(scene,'doll',{suit:0x3b3542,trim:0x897c6c});
    const double=k.person(scene,'shade',{suit:0x23202c,trim:0x29222e});
    const embroidery=group(doll.chest),hairline=group(doll.head),apron=group(doll.skirt);
    const garnet=mat(0x5f131b,'skin');
    const split=(x,y)=>[x,y,.111*Math.sqrt(max(.002,1-(x/.117)**2-(y/.124)**2))+.001];
    for(const path of [
      [[-.024,.103],[-.032,.081],[-.052,.069],[-.044,.041],[-.047,.023]],
      [[-.05,.067],[-.081,.059],[-.087,.042]],
      [[.064,-.011],[.074,-.031],[.056,-.039],[.041,-.061],[.076,-.079]],
      [[.058,-.041],[.078,-.063],[.084,-.059]],
      [[-.017,-.048],[-.026,-.075],[-.008,-.086],[-.016,-.104]]]){
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[xx,yy]=path[i];
        const mid=split((x+xx)/2,(y+yy)/2);
        bar(hairline,walnut,split(x,y),mid,.0012,.00085,5);
        bar(hairline,walnut,mid,split(xx,yy),.00085,.00126,5);
      }
    }
    const eyes=[];
    for(let side of [-1,1]){
      const x=side*.046;
      const eye=oval(hairline,lit(0xff2319),x,.003,.121,.0044,.0046,.0018);
      eye.material=new T.MeshBasicMaterial({color:0x440606});eyes.push(eye);
      ring(hairline,walnut,x,0,.104,.027,.002,16);
      for(let n of [-1,1]){
        oval(hairline,black,x+n*.009,.007,.118,.003,.003,.002,7);
        bar(hairline,cochineal,[x+n*.009,.007,.119],[x-n*.009,-.007,.119],.0015,.0015,5);
      }
      for(let n=0;n<7;n++)bar(hairline,garnet,split(side*(.069+n*.003),-.004*n-.017),split(side*(.074+n*.003),-.003*n-.021),.00073);
      oval(hairline,cochineal,side*.095,.088,.018,.051,.029,.029).rotation.z=side*.449;
      oval(hairline,cochineal,side*.088,.084,-.023,.032,.059,.021).rotation.x=.441;
      oval(hairline,linen,side*.083,.093,.023,.012,.019,.014);
      for(let i=0;i<5;i++) {
        const x=(.066+i*.009)*side;
        cord(hairline,i%2?0x291911:0x482722,[[x*.76,.081,.054],[x,.046,.07],[x*.967,-.024,.071],
          [x+.016*side,-.083,.044],[x+.026*side,-.144,.039]],.0022+i*.0005,9,5);
      }
      const hoof=group(doll.legs[side>0?1:0].shin);
      drum(hoof,twill(0x86604e),0,-.187,0,.059,.239,.046);
      for(let i=0;i<5;i++)drum(hoof,linen,0,-.136-i*.024,0,.062-i*.001,.006);
      oval(hoof,tin(0x211317),0,-.404,.047,.071,.055,.126);
      block(hoof,cochineal,0,-.363,.078,.125,.018,.04,.004);
      oval(hoof,brass,.028*side,-.346,.096,.014,.021,.009);
      drum(hoof,walnut,0,.005,.063,.027,.023).rotation.x=PI/2;
      seal(hoof);
    }
    grid(embroidery,linen,16,15,(u,v)=>{
      const x=(u-.5)*(.224-.066*v);
      return [x,.372-.279*v,.144-.042*v-.023*(u-.5)**2+.004*cos(u*27)];
    });
    for(let i=0;i<5;i++){
      const y=.341-i*.041,z=.149-.006*i;
      for(let j of [-1,1])bar(embroidery,cochineal,[.024*j,y,z],[-.024*j,y-.026,z-.003],.0034);
    }
    grid(apron,twill(0xdabba0),21,16,(u,v)=>[(u-.5)*(.296+.133*v),.912-.388*v+.021*sin(17*u)*v,
      .143+.082*v-.064*((u-.5)*2)**2+.019*sin(u*37-v*3)]);
    for(let i=0;i<23;i++){
      const u=i/22;
      oval(apron,linen,(u-.5)*.431,.521+.021*sin(17*u),.219-.064*((u-.5)*2)**2+.019*sin(u*37-3),.011,.017,.015,7);
      for(let j=0;j<3;j++){
        block(apron,garnet,(u-.5)*.397,.576+.043*j,.218-.064*((u-.5)*2)**2+.019*sin(u*37-2),.011,.009,.004);
      }
    }
    seal(embroidery);seal(apron);seal(hairline);

    // The old kitchen knife still carries two brass rivets. Its clipped
    // point, spine, bevel and edge glint separately under the phone light.
    const knife=group(doll.arms[1].palm,0,-.056,.005);
    const steelBlade=tin(0x9cabb1),edge=tin(0xd3e0d9);steelBlade.side=edge.side=T.DoubleSide;
    block(knife,walnut,0,0,0,.032,.151,.043,.006);
    for(let j of [-1,1])oval(knife,brass,0,.047*j,.021,.006,.006,.004);
    block(knife,brass,0,.086,0,.098,.016,.049,.005);
    grid(knife,steelBlade,3,21,(u,v)=>[(u-.5)*.079*(1-v**6)+.037*v**5,.093+v*.317,.006*sin(u*PI)]);
    grid(knife,edge,1,21,(u,v)=>[(-.039-.013*u)*(1-v**6)+.037*v**5,.093+v*.317,-.002*u]);
    for(let j=0;j<6;j++)bar(knife,garnet,[.028,.133+j*.027,.007],[-.013,.145+j*.026,.009],.002,.0006,4);
    seal(knife);
    const locus=shade(scene,0,.012,0,.917,1.073,.895);
    const needle=lit(0xa12829),up=k.vec(0,1,0);
    const A=k.vec(),B=k.vec(),V=k.vec();
    function link(part,a,b){
      V.copy(b).sub(a);
      const h=V.length();
      part.position.copy(a).lerp(b,.5);part.scale.y=h+.001;
      if(h>.0001)part.quaternion.setFromUnitVectors(up,V.normalize());
    }
    // A string of short sections permits slack, wind and a sharp recoil
    // without making new geometries or replacing a buffer each frame.
    function strand(parent,dye,dia=.003,segments=11){
      const line=group(parent),place=k.links(line,dye,dia,segments,4);
      function pull(a,b,sag=0,wind=0){
        A.copy(a);
        for(let i=0;i<segments;i++){
          const u=(i+1)/segments;
          B.copy(a).lerp(b,u);B.y-=sag*4*u*(1-u);B.x+=wind*sin(u*PI);
          place(i,A,B);A.copy(B);
        }
      }
      return {line,pull};
    }
    const marionette=group(),ropes=[-1,0,1].map(j=>strand(marionette,needle,.0036,9));
    const TVtrap=group(tamu),snare=[];
    for(let i=0;i<5;i++)snare.push(strand(TVtrap,glowThread,.0036,9));
    const tripwire=group();
    cord(tripwire,thread,[[-1.41,.188,.741],[-.201,.103,.73],[.887,.121,.293],[1.639,.139,.022]],.008,12);
    oval(tripwire,brass,-.207,.118,.732,.058,.053,.069);
    plank(tripwire,walnut,-.209,.117,.797,.106,.012,.011);
    const splinters=group();
    for(let j=0;j<18;j++){
      const x=-.831+r()*.526,y=r()*.149;
      bar(splinters,j%2?walnut:mahogany,[x,.005,.412+r()*.1],[x+.125,.074+y,.186],.018,.004,4);
    }
    seal(splinters);
    // Inverse kinematics: the index finger reaches the stitches in her
    // mouth, then the same hand releases and catches the cover.
    const target=k.vec(),joint=k.vec();

    // Someone in the ceiling holds a much smaller duplicate. Each hand
    // reaches the floor on a different beat as the thread pays out.
    const bent=group(),neck=group(bent),jaw=k.visage(neck,'corpse'),joints=[];
    const skin=mat(0x938475,'skin');
    const tresses=group(neck),fall=group(neck);
    oval(tresses,0x161316,.035,-.072,-.039,.101,.102,.087,19);
    for(let i=0;i<52;i++){
      const side=i%2?1:-1;
      const x=side*(.059+r()*.054),h=.284+.221*r(),z=.101-r()*.119;
      const base=.058+side*(.061+.013*r());
      cord(fall,i%5?i%3?0x141115:0x272025:0x3d2c2d,[[base,-.081,.012],
        [x+.023,-.118,z*.943],[x+.033,-.193,z],[x+.046+.025*sin(i),-.266,z+.038],
        [x+.011+sin(3*i)*.029,-h,z+.006]],.003+r()*.009,9,5);
      if(i%3===1)cord(tresses,0x1a171b,[[.071,-.125,.04],[.041+x*.44,-.096,.074],
        [x*.948,-.044-.002*(i%7),.064],[x*.82,.026,.056]],.003+r()*.006,7,4);
    }
    seal(tresses);seal(fall);
    for(let j of [-1,1]){
      const upper=drum(bent,twill(0x352525),0,0,0,.089,1,.061);
      const lower=group(bent),cuff=twill(0x5f2829);
      drum(lower,skin,0,0,0,.032,1,.049);
      for(let i=0;i<8;i++)drum(lower,i%3?cuff:linen,0,-.442+i*.017,0,.064-i*.002,.021);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.014;
        cord(lower,mat(0x675853,'skin'),[[x*.55,-.301,.047],[x+.006,.058,.034],[x*.371,.482,.033]],.0026);
      }
      seal(lower);
      const palm=k.hand(bent,skin,0,0,0,j,.569);palm.scale.setScalar(1.37);
      const tether=strand(bent,thread,.0041,11);
      joints.push({upper,lower,palm,tether,j});
    }
    const spine=drum(bent,twill(0x251a1c),0,0,0,.09,1,.184,9);
    const root=k.vec(),end=k.vec(),handPos=k.vec(),top=k.vec();
    function bendPerson(s,t,still){
      const elapsed=clamp((4.6-s.bent.left)/4.6);
      const fold=still?.72:sin(elapsed*PI*.77);
      const Y=2.452-1.176*fold;
      neck.position.set(.026+.288*fold,Y,.688);
      neck.scale.setScalar(1.524);
      jaw.g.rotation.set(.146,-.141,PI+.51*fold);
      fall.rotation.z=.091*sin(t*1.31)*fold;
      jaw.breath(t,.184+.56*fold);
      link(spine,top.set(.036,3.164,.178),neck.position);
      for(let {j,upper,lower,palm,tether} of joints){
        root.set(.238*j,2.891,.095);
        joint.set(j*(.961-.183*fold),2.035+.141*fold,.513);
        handPos.set(j*(.749-.216*fold),Y-.603+j*.084,.709);
        palm.position.copy(handPos);palm.rotation.z=-.425*j;
        link(upper,root,joint);link(lower,joint,handPos);
        tether.pull(handPos,end.set(-.423,.715,.436),.08,.092*sin(t+j));
      }
    }

    // Physical cover at arm's length. Coordinates span the lens at the rim;
    // a changing field of view must never remove the gap you can peek through.
    const masks={},cover=group(camera,0,0,-.279);
    for(const id in locations){
      const mask=group(cover),pieces=[];
      const add=(x,y,dx,dy,m,w,h)=>{
        const g=group(mask,x,y,0);
        block(g,m,0,0,0,w,h,.128,.009);
        pieces.push({g,x,y,dx,dy});return g;
      };
      const vertical=['dapur','loteng','mandi'].includes(id);
      if(id==='kamar'){
        for(const j of [-1,1]){
          add(1.102*j,0,.481*j,0,walnut,.482,3.23);
          add(0,1.11*j,0,.768*j,oak,3.24,.893);
        }
        for(let i=-3;i<=3;i++){
          const slat=add(0,i*.198-.075,-(i%2?3.51:-3.51),0,mahogany,2.511,.094);
          slat.rotation.x=.374;
          block(slat,oak,0,-.032,.063,2.323,.014,.026);
          for(let j of [-1,1])oval(slat,iron,.784*j,0,.078,.027,.023,.021,7);
        }
      }else if(id==='dapur'){
        for(let j of [-1,1]){
          const x=j*1.231;
          const g=group(mask,x,1.397,0);
          curtain(g,0,0,0,2.133,3.144,twill(j<0?0x691a28:0x50171e));
          block(g,cochineal,-j*.957,-1.491,.041,.074,3.11,.019);
          pieces.push({g,x,y:1.397,dx:2.17*j,dy:0});
        }
      }else if(id==='loteng'){
        for(let j of [-1,1]){
          for(let i=0;i<3;i++){
            const g=add(j*1.116,.836*i-.911,j*1.831,0,teakTone(),1.601,.832);
            block(g,walnut,-j*.628,0,.081,.34,.822,.026);
            block(g,cane,-j*.471,0,.106,.024,.781,.026);
            block(g,timber(0x735439),0,.379,.087,1.511,.053,.04);
          }
        }
        add(0,-1.113,0,-1.397,mahogany,3.41,1.153);
      }else if(id==='mandi'){
        const frame=add(-1.064,0,-1.944,0,walnut,1.743,3.228);
        block(frame,iron,.789,0,.07,.066,2.623,.064);
        block(frame,brass,.86,.213,.092,.147,.34,.033);
        add(0,-1.014,0,-1.441,cobalt,3.313,1.042);
        add(0,-.511,0,-1.438,china,3.262,.054);
        add(0,1.126,0,.68,mahogany,3.267,.704);
      }else{
        add(0,1.009,0,1.316,id==='jahit'?iron:walnut,3.034,1.363);
        add(0,.369,0,1.316,mahogany,3.359,.076);
        add(0,-1.134,0,-1.33,walnut,3.095,.966);
        for(let j of [-1,1])add(j*1.004,0,j*.855,0,id==='jahit'?iron:walnut,.384,2.125);
        if(id==='jahit') {
          const treadle=add(0,-.641,0,-1.044,iron,1.926,.146);
          for(let j=-8;j<=8;j++)block(treadle,steel,j*.093,.042,.044,.042,.134,.098);
        }
      }
      for(const piece of pieces)seal(piece.g);
      masks[id]={mask,pieces,vertical};
    }
    const seam=group(cover);
    for(const j of [-1,1]){
      oval(seam,brass,j*.288,0,.013,.031,.027,.017);
      block(seam,black,j*.288,.002,.031,.029,.004,.007).rotation.z=-.596;
    }
    seal(seam);
    const strands=[strand(seam,needle,.0053,9),strand(seam,needle,.0043,9)];
    // Place the puppet's actual wrist on the seam. The wrist, sleeve and
    // red string all use the same arm when she reaches around the cover.
    const grip=k.vec(),unwind=new T.Quaternion(),facing=new T.Quaternion();
    const clothAxis=k.vec(0,0,1),wristAxis=k.vec(1,0,0);
    function tug(t,yank){
      const rig=doll.arms[0],a=.138-.099*yank;
      const side=seam.rotation.z>0;
      seam.localToWorld(grip.set((side?.188:-.216)+.009*sin(t*14),a,.063));
      // The salt light catches the fingertips as they enter the gap.
      glowSalt.position.copy(grip).lerp(camera.position,.41);
      glowSalt.color.set(0xffc58f);glowSalt.intensity=.009;
      doll.chest.worldToLocal(grip);
      k.reachPoint(rig,grip,0,0,0,3.859);
      rig.arm.getWorldQuaternion(unwind).invert();
      camera.getWorldQuaternion(facing);
      rig.palm.quaternion.copy(unwind).multiply(facing)
        .multiply(unwind.setFromAxisAngle(clothAxis,seam.rotation.z+.069*sin(t*14)))
        .multiply(unwind.setFromAxisAngle(wristAxis,.149+.171*yank));
      rig.palm.scale.setScalar(.721*Math.tan(camera.fov*PI/360));
      rig.fore.scale.x=rig.fore.scale.z=.713;
    }
    function hideView(id,p,yank,inspect,t,fov,aspect){
      cover.visible=p>.002;
      if(!cover.visible)return;
      const half=.279*Math.tan(fov*PI/360);
      cover.scale.set(half*aspect,half,.182);
      for(const name in masks)masks[name].mask.visible=id===name;
      const {pieces,vertical}=masks[id];
      for(const b of pieces)b.g.position.set(b.x+(1-p)*b.dx,b.y+(1-p)*b.dy,0);
      const y=id==='kamar'? .112:.378;
      const x=id==='dapur'?-.226:id==='mandi'?-.194:-.329;
      seam.visible=p>.861;
      seam.position.set(vertical?x:0,vertical?.071:y,.099);
      seam.rotation.z=vertical?PI/2:0;
      const tension=sin(t*13.17)*inspect*.024;
      for(let n=0;n<strands.length;n++){
        strands[n].pull(root.set(-.287,.01*n,.019),end.set(.287,.012*n,.018),.056+n*.028+tension+.148*yank,.026*sin(t*4.171));
      }
    }

    const flecks=group();
    const spray=Array.from({length:48},(_,j)=>oval(flecks,lit(j%3?0xc1e8ef:0x8dd2e4),0,0,0,.018,.021,.022,6));
    const scratches=[];
    for(let j=0;j<12;j++)scratches.push(cord(scene,lit(0x92514b),[[0,0,0],[-.014,-.066,.01],[-.038,-.222,.023]],.0031,6));
    const motes=k.ash(scene,106,3.511,2.526,3.419,0xe9d4c7,.014,.318);
    const ambient=k.wash(0xb7c9cc,0x906451,.419);
    const bulb=key(scene,0xe4a965,.376,2.273,-1.11,1.749,4.957);
    const glint=key(scene,0xff7862,0,.973,-.067,.196,1.394);
    const glowSalt=key(scene,0xb6ecde,.5,.412,-.134,.082,.819);
    const spot=cone(0xffdfac,16,6.578,.733,.951);
    k.shadows(spot);
    cover.traverse(o=>{o.castShadow=o.receiveShadow=false;});
    function estate(s,room,t,still,near,flash){
      const id=room.id,d=s.doll;
      const active=locations[id];
      for(const name in locations)locations[name].visible=name===id;
      for(const item of hinges){
        if(active!==item.room)continue;
        const blocked=!!(s.brace&&s.brace.includes(item.to)&&s.brace.includes(id));
        const turning=d.room===item.to&&d.plan?.to===id;
        item.sash.rotation.y=blocked?0:-item.crack-(turning?.029*sin(t*7.31):0);
        item.knob.rotation.z=turning?-.169+.248*sin(t*4.07):0;
        item.brace.visible=blocked;
        item.brace.rotation.z=blocked&&turning?.026*sin(t*11.39):0;
      }
      for(let j=0;j<scratches.length;j++){
        const m=s.trace;
        const part=scratches[j];
        part.visible=!!m&&s.t<m.until&&j<m.count;
        if(part.visible)part.position.set(m.side*(.871-.046*j),1.281-.015*j,-1.107);
      }
      tripwire.visible=s.trip?.from===id;
      splinters.visible=s.broken===id;
      salt.visible=!!s.saltRooms[id]&&!!places[id];
      glowSalt.intensity=0;glowSalt.color.set(0xb6ecde);
      if(salt.visible){
        const p=s.grabTimer>0?clamp(1-s.grabTimer/s.grabDuration):0;
        salt.position.set(...places[id]);
        packet.position.y=.001+.135*p;packet.rotation.z=.171+.832*p;
        glimmer.material.opacity=.671+.093*sin(t*4);
        gathering.visible=p>0;gathering.scale.setScalar(.51+1.01*p);
        for(let j=0;j<grains.length;j++){
          const v=grains[j],a=clamp(p*1.771-j%7*.101);
          v.g.position.y=v.y+.157*sin(a*PI)-.059*a;
          v.g.position.z=v.z+a*.155;
        }
        glowSalt.position.copy(salt.position);glowSalt.position.y+=.282;
        glowSalt.intensity=.104+.026*sin(t*4);
      }
      if(id==='tamu'){
        const lost=s.saltCount>0;
        if(lost!==missing){
          const a=photo.map.image.getContext('2d');
          a.fillStyle='#baa17d';a.fillRect(0,0,162,186);
          for(let j=-1;j<=1;j++){
            const x=81+j*46,y=j===0?91:55;
            a.fillStyle='#28201d';a.beginPath();a.ellipse(x,y+84,41,76,0,0,PI*2);a.fill();
            if(lost&&j===0)continue;
            a.fillStyle='#332424';a.beginPath();a.ellipse(x,y,23,28,0,0,PI*2);a.fill();
            a.fillStyle='#795741';a.beginPath();a.ellipse(x,y+7,17,18,0,0,PI*2);a.fill();
            for(let i of [-1,1]){a.fillStyle='#211719';a.fillRect(x+i*7-2,y+4,4,3);}
          }
          a.lineWidth=2;a.strokeStyle='#e7d6a3';a.beginPath();a.moveTo(25,0);a.lineTo(92,89);a.lineTo(65,111);a.lineTo(111,186);a.stroke();
          photo.map.needsUpdate=true;missing=lost;
        }
        const alive=!(s.phase==='exorcise'&&s.exorciseTimer<.72);
        const tick=Math.floor(t*16)+(alive?0:3e5)+(near?1e5:0);
        if(tick!==televisionTick){
          televisionTick=tick;
          const c=tube.map.image.getContext('2d');
          c.fillStyle=alive?'#84b5d8':'#171c1e';c.fillRect(0,0,144,108);
          if(alive){
            for(let v=0;v<108;v+=4)for(let u=0;u<144;u+=7){
              const n=sin(13571*(u+v*97+tick*319))*7;
              c.fillStyle=n>1?'#99c5de':n<-4?'#1b2b36':'#e1f6f9';c.fillRect(u,v,7,3);
            }
            if(near){
              c.fillStyle='#07060be0';c.beginPath();c.ellipse(72,58,18,26,.16,0,2*PI);c.fill();
              c.beginPath();c.ellipse(72,107,38,33,0,0,2*PI);c.fill();
            }
            for(let j=0;j<14;j++){c.fillStyle='#07151a16';c.strokeRect(j,j,144-2*j,108-2*j);}
          }
          tube.map.needsUpdate=true;
        }
        glow.material.opacity=alive?.371+.239*s.tvFlicker:.025;
        pendulum.rotation.z=d.inRoom?.228*sin(t*4.939):-.112;
        bulb.position.set(-.784,.981,-.911);
        bulb.color.set(0x84c9fe);bulb.intensity=alive?1.169+.329*s.tvFlicker:.092;
        TVtrap.visible=!!s.tvTrap;
        if(TVtrap.visible){
          const tense=['held','ready'].includes(s.tvStage);
          glowThread.color.set(tense?0xfc5240:0xb1272d);
          for(let i=0;i<snare.length;i++)snare[i].pull(root.set(-1.099+i*.125,.937,-1.15),end.set(.682,.277+.031*i,-.463),
            tense?.034+.018*sin(t*13+i):.238+.043*i,.023);
        }
      }else if(id==='kamar'){
        drape.rotation.z=.037*sin(t*1.432);
        fingers.visible=mark.visible=near;
        fingers.position.x=.742+.018*sin(t*1.93);
        bulb.position.set(-.824,1.866,-1.588);bulb.color.set(0x9ac6e1);bulb.intensity=1.347;
      }else if(id==='dapur'){
        for(let i=0;i<2;i++)redDrapes[i].rotation.z=.027*sin(t*1.264+i);
        bulb.position.set(-.526,2.171,-.699);bulb.color.set(0xcaae77);bulb.intensity=1.421+.168*sin(t*.51);
      }else if(id==='mandi'){
        const u=(1.65*t)%1,w=(u+.33)%1;
        drop.position.y=1.171-.361*min(1,u/.67)**2;drop.visible=u<.67;
        ripple.scale.setScalar(w);ripple.visible=w<.916;
        vapor.visible=near;vapor.position.x=-.579+.026*cos(t*.91)-s.aimX*.041;
        vapor.rotation.z=-.017+.031*sin(t*1.83);
        bulb.position.set(-.762,2.219,-.348);bulb.color.set(0x7ac6bd);bulb.intensity=1.211;
      }else if(id==='loteng'){
        frock.rotation.z=.057*sin(t*1.142);frock.rotation.y=-.149+.19*sin(t*.657);
        bulb.position.set(-.818,2.057,-.689);bulb.color.set(0x91a9c6);bulb.intensity=1.124;
      }else if(id==='jahit'){
        wheel.rotation.z=d.destination?t*4.26:0;
        foot.position.y=1.061+.048*sin(wheel.rotation.z*2);
        badge.visible=!s.threads;
        for(let n=0;n<4;n++){
          const spool=spools[n],taut=!!(s.threads&(1<<n));
          spool.dye.color.set(taut?0xc7262a:0xcdb89d);
          spool.loose.visible=!taut;spool.taut.visible=taut;
          spool.loose.rotation.z=.022*sin(t*2+n);
        }
        bulb.position.set(.342,1.884,-.092);bulb.color.set(0xfbb57f);bulb.intensity=.791;
      }
      ambient.intensity=.371+.838*flash;
      motes.position.set(.136*cos(t*.479),1.41+.158*sin(t*.341),.037*sin(t*.537));
    }

    const twinBadge=sign(scene,-.579,.613,-.341,.291,.076,'N I S A','#f1d9ad','#4c2622',{font:'serif',edge:true,lit:false});
    const stepShade=group(tamu,.959,.018,-1.858);
    oval(stepShade,0x0f0b10,0,1.426,.091,.117,.154,.102);
    k.drape(stepShade,black,[[1.358,.084,.067],[1.262,.187,.127],[.771,.179,.122],[.061,.216,.133]],17);
    seal(stepShade);
    const wrist=k.vec(),peg=k.vec();
    function apparition(s,id,t,still,cam,yank,listen,visible,near,coverAmt){
      const d=s.doll,title=s.phase==='start',dread=s.phase==='dread',splash=s.phase==='exorcise';
      const visitor=!!s.bent&&s.phase==='playing';
      const mimic=s.double?.room===id&&!d.inRoom&&!visitor&&!s.tvTrap;
      const fake=!title&&s.fakeSilhouette.active&&!d.inRoom&&!s.isHiding;
      const mirror=mimic&&s.double.mirror>0;
      const memory=!title&&s.haunt&&!d.inRoom&&!s.bent&&id==='kamar';
      const sneak=!title&&id==='tamu'&&s.tvTrap&&!d.inRoom&&near&&s.tvStage!=='brace';
      const phase=still?0:Math.floor(t*6)/6;
      const walk=still||s.phase!=='playing'?0:d.stride||0;
      const p=dread?.96:splash?.72:clamp(d.proximity||0);
      const close=clamp((p-.51)/.46);
      const jerk=still?0:sin(phase*3+.65);
      const glance=still||!d.glance?0:sin(PI*d.glance/.84);
      const slack=splash?clamp((1.9-s.exorciseTimer)/1.61):0;
      const fade=splash?clamp(s.exorciseTimer/.84):1;
      twinBadge.visible=!!memory;
      double.g.visible=!!mimic;
      if(mimic){
        const notice=clamp(s.double.notice||0);
        double.g.position.set(-.481+.044*sin(t*2.138),.01,.08);
        double.g.rotation.y=.352;
        double.g.scale.setScalar(s.double.hidden?.551:.8);
        double.pose(t,{still,step:t*7.114,stride:notice*.61,crouch:s.double.hidden?.566:0,
          reach:s.double.hidden?.929:0,tilt:.246*sin(t*2)});
      }
      old.g.visible=!!(mirror||memory||visitor||fake)&&!visible;
      if(old.g.visible) {
        old.g.position.set(mirror?-.39:visitor?-.411:fake?s.fakeSilhouette.side*.852:-.562,
          mirror?1.831:memory?.575:.012,mirror?.538:visitor?.496:fake?-1.091:-.372);
        old.g.rotation.set(0,mirror?.124:visitor?-.145:.418,mirror?PI:.061);
        old.g.scale.setScalar(mirror?.429:memory?.357:.471);
        old.pose(phase,{still,tilt:.23,alarm:.741});
      }
      bent.visible=visitor;if(visitor)bendPerson(s,t,still);
      stepShade.visible=!title&&!d.inRoom&&!sneak&&(s.stepEcho>0||sin(t*.7)>.66);
      if(stepShade.visible)stepShade.position.x=.819+.149*sin(t*.819);
      doll.g.visible=!!(visible||sneak||title);
      locus.visible=doll.g.visible;
      marionette.visible=(visible||title)&&fade>.014;
      glint.intensity=0;
      if(doll.g.visible){
        const approach=still?.72:1-min(1,Math.floor(d.moveTimer*3)/16);
        const range=dread?.619:mix(3.313,.783,p);
        const x=title?.182+.024*sin(t*1.14):sneak?1.026-.148*approach:
          dread?0:((d.xOffset||0)*.009+.022*sin(walk))*(1-close*.716)+.014*jerk;
        const z=title?.451:sneak?-1.356+.516*approach:cam.z-range;
        const y=title?.068+.024*sin(t*2.28):((still||dread||splash)?0:.023*abs(sin(walk)))+.009-.691*(1-fade);
        doll.g.position.set(x,y,z);
        doll.g.rotation.set(.062*slack,-.19*x,title?.035*sin(t*1.14):.418*slack);
        const size=title?.695:sneak?.533:.643;
        doll.g.scale.set(size,size*(.41+.59*fade),size);
        doll.pose(phase,{still,stride:walk?.941:0,step:walk,crouch:coverAmt*(.49+.209*yank),
          tilt:.144+.112*jerk+.27*close-.696*listen+.318*glance*(id==='loteng'||id==='mandi'?-1:1),
          pitch:coverAmt*.191-.204*close+.322*slack,alarm:.441*p,
          turn:-x*.163+glance*.456+.113*cos(phase*1.3),gaze:-x*.451,lean:p*.068-.093*slack,
          reachR:.172+close*.399+.086*jerk,reachL:.286+.517*close});
        locus.position.set(x,.012,z);
        for(const eye of eyes)eye.material.color.set(yank>0||dread?0xff251e:p>.713?0xea3e22:0x2a0807);
        knife.visible=!splash&&!title;
        knife.rotation.set(-.19-.58*close,.248+.072*jerk,.802+close*.474);
        doll.arms[0].palm.scale.setScalar(1);
        doll.arms[0].fore.scale.x=doll.arms[0].fore.scale.z=1;
        const grabbing=yank>.001&&cover.visible&&seam.visible;
        if(grabbing)tug(t,yank);
        else if(listen>.001||yank>.001){
          const h=smooth(0,1,listen),g=smooth(0,1,yank);
          target.set(mix(-.286,-.033,h)+.062*g,mix(-.039,.399,h)+.326*g,.239+.036*h+.268*g);
          k.reachPoint(doll.arms[0],target,PI*h-1.24*g);
        }
        if(marionette.visible){
          doll.g.updateMatrixWorld(true);
          for(let i=0;i<3;i++){
            // The string passes behind the cloth as the hand reaches over.
            ropes[i].line.visible=i!==0||!grabbing;
            if(!ropes[i].line.visible)continue;
            const dir=i-1;
            const joint=i===1?doll.head:doll.arms[i===0?0:1].palm;
            wrist.set(0,i===1?.097:0,0);joint.localToWorld(wrist);
            wrist.y+=slack*2.337;
            peg.set(x+.56*dir,2.909,z-.293);
            ropes[i].pull(peg,wrist,.062*(1-p)+.484*slack,dir*slack*.471+.023*sin(t*4+i));
          }
        }
        glint.position.set(x-.192,y+.907,z+.286);
        glint.intensity=splash?.336:.065+.058*close;
        glint.color.set(splash?0x8df6ff:dread||yank>.016?0xff221d:0xf1b28b);
      }
      flecks.visible=splash;
      if(splash){
        const waves=s.particles||[];
        for(let i=0;i<spray.length;i++){
          const obj=spray[i],pt=waves[i];
          obj.visible=!!pt&&pt.life>0;
          if(!obj.visible)continue;
          obj.position.set((pt.x-120)*.0072,.163+(311-pt.y)*.0066,cam.z-.521-slack*(.879+i%7*.082));
          const radius=pt.r*.0065*clamp(pt.life/pt.maxLife);
          obj.scale.set(radius,radius*1.511,radius);
        }
      }
    }
    const cameraPos=k.vec();
    function render({s,room,near},f) {
      const still=f.reducedMotion,t=still?0:s.t,title=s.phase==='start';
      const d=s.doll,dread=s.phase==='dread',ending=s.phase==='exorcise',id=room.id;
      const visible=!title&&(d.inRoom||dread||ending);
      const yank=d.yankState==='telegraph'?still?.771:clamp(1-d.yankTimer/(d.yankLength||1.25)):0;
      const inspect=d.inRoom&&!yank?clamp(d.inspect||0):0;
      const hiding=title||ending||dread?0:smooth(.021,.964,s.hideAnim);
      const nearDoll=visible?smooth(.28,.991,dread?1:d.proximity):0;
      const panic=dread?1:max(s.tension||.113,hiding*clamp((38-s.breath)/38));
      const flash=f.lowFlash?0:s.flashAmt;
      const horizontal=title||dread?0:s.aimX||0,vertical=title||dread?0:s.aimY||0;
      const glance=1-.779*nearDoll;
      const decline=id==='kamar'?.387:id==='tamu'||id==='jahit'?.616:.542;
      const sway=.009+.012*panic;
      const x=.133*horizontal*glance+sway*sin(t*1.412)+.118*hiding*(id==='mandi'?1:id==='kamar'?-1:0);
      const y=1.174-decline*hiding+sway*sin(t*1.853);
      const z=mix(2.644,2.306,hiding)-.129*(still?0:s.roomFade);
      const fov=mix(74,52,smooth(.554,1.403,f.aspect));
      const yaw=horizontal*.283*glance;
      const pitch=dread?-.474:-.112-vertical*.176*glance+(.191+.217*nearDoll)*hiding-.091*nearDoll*(1-hiding);
      const roll=still?0:.011*sin(t*.667)+.036*hiding+.013*panic*sin(t*18);
      cameraPos.set(x,y,z);
      k.cameraView(f,x,y,z,x+yaw,y+pitch,z-1,fov,roll);
      const aimScale=Math.tan(fov*PI/360);
      aim(spot,x+.111,y-.149,z-.102,x+3.011*(yaw+horizontal*aimScale*min(f.aspect,1.72)*.779),
        y+3.011*(pitch-vertical*aimScale*.681),z-3.229);
      spot.intensity=visible?mix(18,1.027,nearDoll):title?15:18.935;
      if(hiding>.7&&!visible)spot.intensity*=.661;
      // In the title her reflection arrives ahead of her. Don't animate a
      // fake warning once the ritual has started.
      const prelude=title&&!still?smooth(.48,.959,sin(t*.569-1.77)):0;
      estate(s,room,t,still,near||prelude>.31,flash);
      hideView(id,hiding,yank,inspect,t,fov,f.aspect);
      apparition(s,id,t,still,cameraPos,yank,title?prelude:inspect,visible,near,hiding);
      return k.draw(f,{strength:dread?1.17:1.433,tint:id==='tamu'?[.921,.953,1.018]:[1,.951,.916],
        grain:.031,flash:flash*.516,blind:s.darkBlind*.812,panic,fringe:.176+.494*nearDoll,
        iris:.072*hiding,tape:id==='tamu'?.154:0,blink:title||still?0:s.roomFade*.788,mist:ending?.283*(1.9-s.exorciseTimer):.022});
    }
    return {scene,render,dispose:k.dispose};
  }});
})(window);
