/* Kamar 07. An ordinary occupied room, seen from a mattress on the floor.
   The wardrobe, glass and boarded transom have separate working interiors. */
(function (win) {
  'use strict';
  if (!win.NightStage || !win.Interior3D) return;
  const {sin,cos,PI,max,min,abs}=Math;
  win.Kamar07Stage=NightStage.create({build(host) {
    const k=Interior3D.create(host,1);
    const {T,scene,group,mat,lit,lime,timber,twill,tin,block,plank,drum,oval,bar,cord,panel,grid,seal,
      shade,halo,key,cone,aim,cameraView,random:r,sign,mix,clamp,smooth}=k;
    const shell=group(),wood=timber(0x825135),brass=tin(0xd5a45e),black=tin(0x302929);
    const chalk=lime(0x988574),trim=timber(0x5f402e);
    const X=-2.24,D=2.24,H=3.08;
    // The apertures are real holes. Gaps reveal the neighbour's roof or
    // receding concrete in the inner corridor instead of a blue plane.
    function wall(x0,x1,bot,top,m=chalk){
      block(shell,m,(x0+x1)/2,(bot+top)/2,-.073,x1-x0,top-bot,.144);
    }
    wall(-3.6,X-.766,0,H);wall(X+.766,D-.55,0,H);wall(D+.55,3.6,0,H);
    wall(X-.766,X+.766,0,.76);wall(X-.766,X+.766,2.27,H);
    wall(D-.55,D+.55,2.48,H);
    for(const s of [-1,1]){
      block(shell,lime(0x746753),3.56*s,H/2,2.2,.11,H,4.76);
      block(shell,wood,3.49*s,.091,2.21,.075,.182,4.48);
      block(shell,trim,s*3.485,H-.106,2.22,.109,.18,4.57);
    }
    k.floor(shell,7.16,4.6,2.28,.46,0x68645a);
    block(shell,lime(0x696454),0,H+.047,2,7.4,.102,5);
    for(let i=-3;i<=3;i++)block(shell,timber(0x584134),i*1.06,H-.044,2.2,.105,.1,4.56);
    for(const [cx,w] of [[-.958,5.296],[3.177,.77]])plank(shell,wood,cx,.083,.028,w,.166,.065,.004);
    plank(shell,trim,0,H-.12,.051,7.15,.165,.106,.013);
    // Rain has eaten through the limewash below the jamb and the ceiling seam.
    for(let j=0;j<9;j++){
      const x=-3.38+.81*j;
      const start=2.985-r()*.16;
      const p=[[x,start,.006]];
      for(let a=0;a<6;a++)p.push([x+(r()-.5)*.12,start-(a+1)*.071,.006]);
      cord(shell,0x463d31,p,.0023+r()*.003,13,3);
    }
    const stainWall=k.painted(512,256,(c,w,h)=>{
      for(let j=0;j<270;j++){
        const x=r()*w,y=r()**2*h*.85;
        const q=c.createLinearGradient(0,0,0,y+10);
        q.addColorStop(0,'#351f15b2');q.addColorStop(.3,'#423d24a0');q.addColorStop(1,'#43352000');
        c.strokeStyle=q;c.lineWidth=r()*12+.3;c.beginPath();c.moveTo(x,0);
        c.bezierCurveTo(x+5,y*.36,x-7,y*.83,x+r()*19-9,y);c.stroke();
      }
    },{opacity:.618});
    panel(shell,stainWall,X,.45,.008,1.69,.62);
    for(let i=0;i<6;i++)shade(shell,-3+i*1.19,.06,.04,2.35,.79,.77,true);
    // Window, burglar bars, shutters and a wet curtain pulled off its hook.
    const metal=tin(0x44443b);
    k.arch(shell,X,.75,.015,1.542,1.525,wood);
    plank(shell,wood,X,.747,.042,1.686,.087,.224,.009);
    plank(shell,trim,X,2.274,.047,1.64,.067,.154);
    bar(shell,metal,[X-1,2.432,.16],[X+.975,2.432,.16],.016);
    for(let a=-3;a<=3;a++)bar(shell,metal,[X+a*.214,.776,.01],[X+a*.214,2.28,.01],.013);
    for(let y of [1,2.08])plank(shell,metal,X,y,.014,1.55,.026,.026);
    for(let s of [-1,1]){
      const x=X+s*.832;
      bar(shell,metal,[x,2.43,.07],[x,2.43,.16],.014);
      oval(shell,brass,x,2.43,.16,.026,.028,.029);
    }
    const curtain=group(scene,X-.818,2.41,.151);
    const velvet=twill(0x743e3a),edge=twill(0xb47d5b);
    const shadeCloth=grid(curtain,velvet,43,28,(u,v)=>[
      u*(.46-.102*sin(PI*v))-.047*sin(PI*v),
      v*(-1.86+.018*sin(u*39)),.043*sin(u*36+sin(v*4))+.14*v*v+.025]);
    shadeCloth.material.side=T.DoubleSide;
    const knots=group(curtain);
    bar(knots,edge,[-.031,-.923,.122],[.34,-.95,.128],.031);
    cord(knots,edge,[[.21,-.93,.148],[.19,-.982,.167],[.25,-1.02,.149],[.29,-1.23,.194]],.009);
    for(let j=0;j<8;j++)drum(shell,brass,X-.798+.044*j,2.418,.157,.019,.015).rotation.z=PI/2;
    const moon=lit(0x142931);
    block(shell,moon,X,2.1,-8.6,18,9,.3);
    block(shell,lime(0x272931),X,0,-3.15,8,3.28,.36);
    for(let j=-4;j<5;j++)block(shell,tin(0x333638),X+j*.72,1.65,-3.1,.705,.08,1.31).rotation.x=.22;
    for(let j=-22;j<=22;j++)block(shell,tin(0x565851),X+j*.141,1.693,-3.10,.027,.012,1.34).rotation.x=.22;
    const tank=group(shell,X-.17,1.71,-3.3);
    drum(tank,0x1e2426,0,.41,0,.434,.861,.42,26);
    for(let j=0;j<6;j++)drum(tank,tin(0x536267),0,.064+.14*j,0,.438,.031,.438,22);
    drum(tank,0x1b1e23,0,.885,0,.33,.102);
    for(let j=0;j<2;j++)bar(shell,metal,[X+.4+j*.33,1.21,-2.93],[X+.4+j*.33,2.93,-2.93],.023);
    for(let j=0;j<9;j++)bar(shell,metal,[X+.4,1.31+j*.19,-2.915],[X+.73,1.31+j*.19,-2.916],.021);
    for(let j=-1;j<2;j++){
      block(shell,lit(j===1?0xf09b4e:0x644d31),X-.23+j*1.46,.987,-2.961,.65,.595,.018);
      block(shell,0x211d18,X-.23+j*1.46,.987,-2.941,.043,.605,.024);
    }
    cord(shell,0x141415,[[X-2.81,2.85,-1.4],[X-.43,2.5,-1.65],[X+1.42,2.96,-1.8]],.015,17);
    const leafage=group(scene,X-.744,.66,-.448);
    for(let n=0;n<9;n++){
      const a=n*1.32,d=.415+r()*.49,hh=.25+r()*.32;
      grid(leafage,mat(n%2?0x2c4232:0x384330,'wet'),6,13,(u,v)=>{
        const s=(u-.5)*.22*sin(PI*v);
        return [v*d*cos(a)+s*sin(a),sin(2.27*v)*hh+abs(s)*.81-.06*v,v*d*sin(a)-s*cos(a)];
      });
    }
    seal(leafage);
    const rainG=group(scene,X,1.433,-.134);
    const shower=k.rain(rainG,128,3.2,2.344,.192,0,j=>[
      r()*2.18-1.07,r(),-r()*.37,.073+r()*.05,j%3?0x647c83:0x293939]);
    const dew=k.painted(138,248,(c,w,h)=>{
      // Streaks continue down the pane when the fingers pull away.
      c.fillStyle='#bfdae2ac';
      c.beginPath();c.ellipse(69,117,33,41,-.12,0,2*PI);c.fill();
      for(let i=0;i<5;i++){
        const x=[28,44,69,97,118][i],y=[83,35,22,32,53][i];
        c.lineCap='round';c.lineWidth=i===0?16:12;c.strokeStyle='#d8ebfac8';
        c.beginPath();c.moveTo(69+(x-69)*.59,i===0?128:95);c.lineTo(x,y);c.stroke();
        const drop=c.createLinearGradient(0,y,0,h);
        drop.addColorStop(0,'#cce4f78f');drop.addColorStop(1,'#cce4f700');
        c.fillStyle=drop;c.fillRect(x-2,y,4,h-y);
      }
      c.globalCompositeOperation='destination-out';
      for(let n=0;n<590;n++)c.fillRect(r()*w,r()*h,1+r()*4,2+r()*6);
    },{lit:false,opacity:.69});
    const blot=panel(scene,dew,X+.326,1.384,.039,.168,.316);
    k.switchBox(shell,-1.32,.639,.023);
    cord(shell,0x241c17,[[-1.32,.641,.063],[-1.404,.461,.117],[-1.503,.037,.213],[-1.27,.015,.42],[-1.083,.037,.335]],.009);
    k.plant(shell,-3.29,0,.31,.94);
    k.plant(shell,-1.346,0,.134,.62);
    // Folded raincoat on a hook, tempting a false positive.
    const coat=group(shell,-1.013,1.875,.125);
    bar(coat,brass,[0,0,-.13],[0,0,.072],.012);
    k.drape(coat,twill(0x252531),[[.024,.04,.03],[0,.06,.04],[-.19,.191,.099],[-.42,.162,.105],[-.83,.224,.122],[-.958,.19,.1]],28,.14,9);
    cord(coat,twill(0x413f40),[[0,.024,.031],[.034,-.155,.071],[.082,-.431,.127],[.051,-.79,.12]],.007);
    shade(shell,-1.03,1.338,.013,.83,1.72,.88,true);

    // Freestanding teak cabinet. Each leaf has its own pivot and real depth.
    const walnut=timber(0x643924),burl=timber(0x966240),hub=group(shell);
    block(hub,0x1b1518,0,1.046,.051,1.332,1.99,.06);
    for(const s of [-1,1]) {
      block(hub,walnut,s*.662,1.018,.327,.064,1.918,.603,.012);
      block(hub,burl,s*.679,1.03,.65,.076,1.974,.082,.01);
      for(const z of [.1,.57])block(hub,trim,s*.599,.062,z,.091,.122,.091,.011);
      block(hub,walnut,s*.674,1.879,.683,.102,.081,.049);
      block(hub,walnut,s*.674,.222,.683,.102,.081,.049);
      for(const f of [-1,1])block(hub,burl,s*.679+f*.017,1.008,.696,.011,1.428,.017,.004);
    }
    for(const y of [.135,1.955]){
      plank(hub,walnut,0,y,.376,1.432,.119,.71,.009);
      plank(hub,burl,0,y+.016,.721,1.461,.029,.033,.006);
    }
    plank(hub,trim,0,2.057,.395,1.513,.099,.747,.01);
    plank(hub,walnut,0,2.114,.408,1.576,.056,.781,.008);
    block(hub,trim,0,1.045,.408,.042,1.931,.498);
    const hinge=group(scene,-.638,1.041,.671);
    const leaf=group(hinge,.317,0,0);
    block(leaf,burl,0,0,0,.631,1.662,.046,.007);
    for(let q=0;q<2;q++){
      const yy=q===0?.388:-.401,hh=q===0?.747:.695;
      block(leaf,walnut,0,yy,.027,.472,hh,.034,.007);
      block(leaf,burl,0,yy,.049,.391,hh-.119,.035,.012);
      for(let s of [-1,1]){
        block(leaf,trim,s*.221,yy,.047,.025,hh-.03,.024,.007);
        plank(leaf,trim,0,yy+s*(hh*.5-.031),.047,.444,.042,.027,.006);
        const stem=timber(0x6a442e);
        cord(leaf,stem,[[0,yy-.173,.072],[s*.095,yy-.079,.072],[s*.109,yy+.128,.071],[s*.021,yy+.199,.071]],.012,14,6);
        for(let i=0;i<4;i++){
          oval(leaf,stem,s*(.04+i*.018),yy+.128-i*.052,.071,.023,.044,.009,9).rotation.z=.65*s;
        }
      }
      oval(leaf,brass,0,yy+.146,.081,.013,.019,.006);
    }
    for(let y of [-.67,.67])block(hinge,tin(0x866039),.016,y,.047,.033,.089,.02,.007);
    for(const s of [-1,1]){
      const obj=s>0?hub:leaf,x=s>0?.054:.257,y=s>0?1.03:-.011,z=s>0?.736:.063;
      cord(obj,brass,[[x,y-.074,z],[x,y-.062,z+.025],[x,y+.056,z+.029],[x,y+.07,z]],.011,9,8);
      for(const j of [-1,1])oval(obj,tin(0xaa8149),x,y+j*.074,z,.017,.023,.012);
    }
    seal(hinge);
    // The silvering is translucent. The reflected corner and the watcher
    // behind it do not rotate with the real leaf.
    const glassMat=new T.MeshPhongMaterial({color:0x54717c,opacity:.25,transparent:true,shininess:92,specular:0x1e292d,depthWrite:false});
    panel(hub,glassMat,.33,1.048,.727,.505,1.415);
    block(hub,lime(0x26252b),.355,1.047,.104,.56,1.621,.046);
    block(hub,0x25221e,.491,1.041,.173,.054,1.531,.054);
    const glassBehind=k.painted(256,576,(c,w,h)=>{
      const light=c.createRadialGradient(93,231,16,102,165,340);
      light.addColorStop(0,'#697775');light.addColorStop(.43,'#3f5455');light.addColorStop(1,'#171c21');
      c.fillStyle=light;c.fillRect(0,0,w,h);
      c.fillStyle='#22262b';c.fillRect(20,0,12,h);c.fillRect(95,0,11,h);c.fillRect(172,0,13,h);
      c.fillRect(0,77,w,11);c.fillRect(0,318,w,8);c.fillRect(0,393,w,12);
      c.fillStyle='#121716';c.fillRect(0,407,w,169);
      for(let j=0;j<260;j++){
        c.fillStyle=r()<.64?'#b1bfa727':'#090a0b25';c.fillRect(r()*w,r()*h,1,r()*11);
      }
      c.fillStyle='#181b1d';c.beginPath();c.moveTo(0,410);c.lineTo(41,288);c.lineTo(83,277);
      c.lineTo(105,296);c.lineTo(139,408);c.fill();
      c.fillStyle='#2f3633';c.fillRect(0,426,w,19);
    },{lit:false});
    panel(hub,glassBehind,.33,1.047,.199,.609,1.52);
    for(const s of [-1,1]){
      block(hub,burl,.333+.292*s,1.04,.675,.079,1.67,.089,.009);
      block(hub,tin(0xbfa586),.333+.25*s,1.04,.713,.014,1.414,.022,.004);
      plank(hub,walnut,.336,1.04+.767*s,.681,.565,.123,.079,.011);
      plank(hub,tin(0xbfa586),.336,1.04+.697*s,.732,.506,.018,.022,.004);
    }
    const fracture=group(scene,.332,1.045,.738);
    for(let i=0;i<6;i++){
      const a=i*PI/3.1;
      cord(fracture,lit(0x937967),[[0,0,0],[sin(a+.3)*.09,cos(a+.23)*.152,0],[sin(a)*.224,cos(a)*.416,0]],.002,4);
    }
    seal(fracture);
    const stain=group(scene,.335,1.113,.72);
    for(let q=0;q<21;q++){
      const x=.44*(r()-.5),y=(r()-.5)*1.163;
      bar(stain,tin(0x8aa0a3),[x,y,0],[x+.005,y-.13*r(),0],.0017,.0008);
    }
    seal(stain);
    const box=group(hub,.243,2.15,.391);
    block(box,lime(0x8e714f),0,.135,0,.582,.265,.47,.009);
    block(box,0x6b4a2f,0,.247,.239,.591,.053,.015);
    block(box,tin(0x997a49),.036,.134,.25,.065,.265,.014);
    sign(box,-.127,.124,.241,.21,.104,['LARAS','07'],'#442c1b','#ac9366',{font:'monospace'});
    box.rotation.y=-.139;
    // A talisman is left on the right-hand handle. It moves to the door
    // after the combination puzzle, never disappearing between turns.
    const tether=group();
    const ring=k.body(tether,new T.TorusGeometry(.026,.005,6,22),brass,0,0,0);
    bar(tether,brass,[0,-.022,0],[0,-.138,0],.008);
    for(let j=0;j<3;j++)block(tether,brass,-.011,-.102-j*.015,0,.028,.009,.014);
    const tag=group(tether);
    block(tag,mat(0x9d2821,'wet'),.057,-.077,0,.088,.118,.012,.007);
    sign(tag,.057,-.08,.009,.074,.064,'07','#ead0a1','#942b20',{font:'serif',edge:true});
    tag.rotation.z=.173;
    seal(tether);
    shade(shell,0,.004,.586,2.318,.918,.97);
    shade(shell,-.09,1.172,.001,2.038,2.861,.92,true);
    // The clock becomes a physical clue during the false dawn.
    function clock(parent,x,y,z,r) {
      const g=group(parent,x,y,z),casework=group(g);
      g.scale.setScalar(r);
      drum(casework,tin(0x543a2c),0,0,-.067,1,.143,1,40).rotation.x=PI/2;
      drum(casework,lime(0xeacda0),0,0,.017,.879,.063,.879,40).rotation.x=PI/2;
      for(let j=0;j<12;j++){
        block(casework,0x34231d,.756*sin(j*PI/6),.756*cos(j*PI/6),.061,.035,j%3?.095:.154,.028).rotation.z=-j*PI/6;
      }
      drum(casework,brass,0,0,.115,.055,.13).rotation.x=PI/2;
      seal(casework);
      const hands=[];
      for(let j=0;j<3;j++){
        const b=group(g,0,0,.086+.028*j);
        const l=[.453,.677,.737][j];block(b,j===2?0x87291e:0x22191a,0,l*.436,0,j===2?.018:.051,l,.023);
        hands.push(b);
      }
      const crack=group(g);
      for(let j=0;j<5;j++){
        const a=PI*.4*j;
        cord(crack,0x491713,[[0,0,.166],[.33*sin(a+.34),.33*cos(a+.34),.166],[.85*sin(a),.85*cos(a),.166]],.021,4);
      }
      seal(crack);
      return {g,crack,hands};
    }
    const real=clock(scene,.97,2.011,.102,.159);
    const dreams=[X,0,D].map((x,i)=>clock(scene,x*.833,1.506,1.291,.326));
    const digits=['04:30','00:00'].map(text=>sign(scene,.967,1.781,.088,.32,.096,text,'#eda959','#1a100a',{lit:false,font:'monospace'}));
    k.calendar(hub,.953,1.39,.057);
    shade(hub,.953,1.355,.004,.688,.851,.77,true);
    shade(hub,1,1.978,.004,.567,.571,.83,true);
    k.switchBox(hub,1.416,1.191,.079,0xa39578);

    // Door, strike plate, keyway and the light from a corridor one floor up.
    k.arch(shell,D,0,.024,1.118,2.494,trim);
    block(shell,lit(0x412810),D,1.262,-.524,1.94,2.544,.083);
    block(shell,lit(0xe2943b),D,.052,-.017,1.11,.076,.08);
    const crackGlow=halo(scene,0xffab4b,D,.052,.046,.95,.34);
    for(let i=0;i<4;i++)plank(shell,wood,D,2.217+i*.065,.012,1.141,.043,.057,.006).rotation.x=-.351;
    const peep=group(scene,D,2.312,-.025);
    for(const i of [-1,1]){
      oval(peep,lit(0xcdc2ac),i*.055,0,.032,.026,.011,.012);
      oval(peep,0x1d160e,i*.055,0,.043,.007,.008,.006);
    }
    const entrance=group(scene,D+.551,.074,.039);
    const leafD=k.door(entrance,-.551,0,0,1.1,2.113,0x885239,false);
    const panelD=group(leafD,0,1.527,.075);
    block(panelD,tin(0x261c12),0,0,0,.318,.167,.026,.011);
    sign(panelD,0,0,.014,.291,.147,'07','#deb772','#2b221a',{font:'serif',edge:true});
    for(const s of [-1,1])oval(panelD,brass,.137*s,0,.022,.009,.009,.006);
    panelD.rotation.z=-.065;
    for(let i=0;i<17;i++){
      const x=.089+r()*.11,y=.615+r()*.631;
      bar(leafD,timber(0x341e14),[x,y,.049],[x-.045+r()*.012,y-.093*r(),.049],.003,.0008);
    }
    const knob=group(scene,D-.41,1.009,.185),bolt=group(scene,D-.51,1.286,.152);
    plank(shell,tin(0x78675b),D-.507,1.285,.131,.263,.088,.027,.01);
    for(const px of [-.11,.11])for(const py of [-.022,.022])oval(shell,0x27211f,D-.507+px,1.285+py,.147,.008,.008,.004);
    for(const x of [-.576,-.461])block(shell,tin(0x463f38),D+x,1.284,.162,.028,.055,.031,.006);
    plank(bolt,tin(0xc8b6a4),0,0,0,.196,.016,.017);
    drum(bolt,tin(0xb09162),.045,0,.033,.014,.07).rotation.x=PI/2;
    block(shell,tin(0x946d4b),D-.41,.971,.103,.097,.213,.032,.008);
    drum(knob,brass,0,0,-.041,.044,.083).rotation.x=PI/2;
    plank(knob,brass,.064,0,.013,.165,.035,.046,.007);
    const feet=group(scene,D,.027,.034);
    for(const i of [-1,1])oval(feet,0x100c0a,.145*i,.014,0,.081,.028,.04);
    const tea=group(scene,D+.325,.025,.261);
    const porcelain=tin(0xb4c4ba);
    drum(tea,porcelain,0,.073,0,.076,.136,.058,20);
    drum(tea,0x3b1a0f,0,.142,0,.069,.009,.069,22);
    drum(tea,tin(0x775237),0,.132,0,.077,.005,.077,20);
    cord(tea,porcelain,[[.068,.103,0],[.114,.106,.003],[.123,.057,.003],[.071,.044,.003]],.011,11,6);
    oval(tea,0x8f3029,-.033,.142,.062,.025,.007,.01);
    shade(shell,D+.318,.003,.257,.49,.416,.77);
    seal(tea);seal(entrance);seal(feet);seal(knob);seal(bolt);
    const breach=group(scene,D,.03,.083);
    k.hand(breach,mat(0xb6a491,'skin'),.068,0,0,-1,.43).rotation.x=-1.45;
    k.hand(breach,mat(0xb6a491,'skin'),-.066,0,0,1,.47).rotation.x=-1.48;
    // A mosquito coil, a medicine bottle and a radio on the far shelf.
    plank(shell,trim,3.229,.875,.312,.574,.095,.637,.008);
    for(const s of [-1,1])block(shell,trim,3.229+s*.229,.433,.39,.056,.87,.056);
    block(shell,0x3f3023,3.228,1.041,.174,.421,.24,.158,.013);
    for(let j=0;j<11;j++)block(shell,tin(0x796147),3.08+j*.017,1.041,.262,.008,.171,.019);
    panel(shell,lit(0x8d5929),3.339,1.066,.272,.116,.057);
    drum(shell,tin(0x877362),3.358,.994,.273,.031,.024).rotation.x=PI/2;
    drum(shell,tin(0x73513b),3.127,1.013,.419,.044,.192);
    drum(shell,0xa2ae9d,3.127,1.111,.419,.031,.04);
    const coil=group(shell,3.322,.945,.436);
    drum(coil,0x342b23,0,-.015,0,.11,.015,.112,18);
    const curve=[];
    for(let i=0;i<86;i++)curve.push([i*.00116*sin(i*.37),0,i*.00116*cos(i*.37)]);
    cord(coil,0x304537,curve,.005,88);
    oval(coil,lit(0xe37644),...curve[85],.006,.006,.006);
    // Blanket folds occupy a near depth, independent of the wall pan.
    const blanket=group(scene,0,0,2.89);
    grid(blanket,twill(0x323e48),65,36,(u,v)=>{
      const x=(u-.5)*2.15,z=v*1.5-.83;
      const knee=Math.exp(-(x*x*7+z*z*4));
      return [x,.39+.16*knee+.027*sin(u*38+v*6)+.011*cos(u*117-v*6),z];
    });
    plank(shell,timber(0x513324),0,.261,2.015,2.15,.351,.104,.016);
    seal(shell);seal(blanket);
    // A sole resident travels to each active opening. Her image can still
    // appear in the glass while she is outside.
    const resident=k.person(scene,'kuntilanak');
    // When she hangs upside down, gravity pulls the wet locks away from
    // her shoulders. Three heavy bunches settle at different rates.
    const hairFall=group(resident.head,0,.101,-.011),locks=[];
    for(let i=0;i<3;i++){
      const bundle=group(hairFall);
      for(let j=0;j<22;j++){
        const a=(j+i/3)*2.4,p=sin(a)*.076,q=cos(a)*.082;
        const length=.236+.347*(.5+.5*cos(j*58.11+i*6.84));
        const width=.007+.012*(.5+.5*sin(a*3.04));
        grid(bundle,mat(j%7?0x100e12:0x322220),2,11,(u,v)=>{
          const wave=.012*sin(v*9.41+a),swell=1+.39*sin(v*PI);
          const rib=(.5-u)*width*(1-.935*v*v);
          return [swell*p+wave+rib+v*v*.053*sin(j*3.71),
            -.048+length*v,q*(1.047+.203*sin(v*3.91))+abs(rib)*.736+.008*cos(v*8-a)];
        });
      }
      locks.push(seal(bundle));
    }
    const reflected=group(),mirror=k.visage(reflected,'kuntilanak'),body=group(reflected);
    const cuff=twill(0x75655d),nightdress=twill(0x969488);
    drum(body,mirror.skin,0,-.137,0,.062,.143,.073);
    k.drape(body,nightdress,[[-.148,.064,.057],[-.175,.109,.077],[-.205,.184,.111],
      [-.275,.204,.135],[-.427,.186,.113],[-.56,.177,.127],[-.801,.208,.153],[-1.193,.217,.156]],32,.046);
    for(let s of [-1,1]){
      cord(body,cuff,[[s*.061,-.151,.035],[s*.101,-.192,.076],[0,-.268,.148]],.012,8);
      cord(body,nightdress,[[s*.137,-.249,0],[s*.184,-.267,.012],[s*.194,-.52,.026],
        [s*.118,-.716,.172]],.051,10,7);
      k.hand(body,mirror.skin,s*.112,-.713,.177,-s,.23).rotation.z=-s*.57;
    }
    seal(body);
    const wrist=k.vec();
    function placeHand(i,point,pitch,yaw,roll,reach){
      resident.chest.worldToLocal(point);
      k.reachPoint(resident.arms[i],point,pitch,yaw,roll,reach);
    }
    const foldHand=group();
    bar(foldHand,mirror.skin,[0,.893,-.133],[0,.118,0],.066,.034);
    k.hand(foldHand,mirror.skin,0,.146,0,-1,.68);
    const cast=group(scene,.994,1.563,.037);
    oval(cast,0x151414,.115,.063,.006,.129,.218,.018);
    oval(cast,0x151414,.115,-.546,.011,.265,.472,.018);
    const flashes=[];
    for(let j=0;j<7;j++){
      const plane=panel(scene,new T.MeshBasicMaterial({color:0x050708,transparent:true,opacity:.31,depthWrite:false}),-1.249+j*.651,1.53,.812,.091,4.14);
      plane.rotation.z=-.464;flashes.push(plane);
    }
    const dust=k.ash(scene,230,5.8,2.98,2.24,0xd7c5b0,.011,.37);
    const air=k.wash(0xa7c5d6,0x8f6045,.38);
    const sky=key(scene,0x8bc3eb,X,1.585,.304,1.23,4.98);
    const corridor=key(scene,0xffa255,D,.208,.158,.37,1.58);
    const spot=cone(0xffe6c6,16,6.4,.616,.91);
    const eye=key(scene,0xb4dce9,0,1,0,.4,.92);
    const shadeM=new T.Color(0x142935),warmM=new T.Color(0xf1bb92);
    const zones=['window','wardrobe','door'];

    k.shadows(spot);
    reflected.traverse(o=>{o.castShadow=false;});
    let activated=-100,prior='wardrobe';
    function setClock(obj,m,h,s) {
      obj.hands[0].rotation.z=-h;
      obj.hands[1].rotation.z=-m;
      obj.hands[2].rotation.z=-s;
    }
    function render(s,f) {
      const t=s.realSec,still=f.reducedMotion;
      const time=still?0:t,minute=s.gameMin||0;
      const threat=s.threat,kind=threat?.kind,p=clamp(threat?.stage||0);
      const ritual=s.ritual||{},keyAt=s.key?.place,wrong=s.waking?.active?s.waking:null;
      const dawn=wrong?.91:s.mode==='dawn'?s.dawnProgress:smooth(126,150,minute)*.4;
      const lightning=(s.lightning||0)*(f.lowFlash?.17:1);
      const flip=s.mode==='playing'?s.fold?.amount||0:0,mode=s.mode;
      const pan=mode==='title'&&still?.48:s.pan;
      const pos=clamp((pan-.5)*2.25,-1,1);
      const x=pos*1.42,tx=pos*2.21,ty=1.167-(s.tiltY||0)*.009;
      const kick=still?0:clamp((threat?.kick||0)/.29);
      const blink=clamp(s.eyelidAmt||0),pressure=clamp((s.bpm-70)/91);
      const rise=still?0:sin(s.breathPhase||0)*(.018+.016*pressure);
      const wide=smooth(.55,1.5,f.aspect);
      const z=3.485-.277*wide+.117*abs(pos);
      const cy=1.16+rise+.045*kick;
      const shake=still?0:sin(t*78)*kick;
      cameraView(f,x+shake*.022,cy,z,tx+shake*.073,ty+.008*sin(time*.726),.14,
        69-10*wide+min(7,max(0,.49-f.aspect)*36),still?(flip>.85?PI:0):PI*smooth(.04,1,flip)+.019*shake);
      const shine=clamp(1-(s.flashCd||0)*.16);
      const battery=.52+.48*clamp((s.battery??100)/100);
      let beam=(mode==='title'?12.7:16.9)*battery;
      if(!f.lowFlash&&(p>.45||s.battery<22)&&sin(t*41.3)*sin(t*17.7)>.715)beam*=.52;
      aim(spot,x-.423,cy-.205,z-.13,tx+.095*sin(time),ty+.085+.071*cos(time*.78),.21);
      spot.intensity=beam*(1-blink*.68)+shine*.27;
      blanket.position.x=x*.73;
      blanket.position.y=rise*.74;
      blanket.rotation.y=pos*-.15;
      air.intensity=.388+lightning*.86+dawn*1.43;
      moon.color.copy(shadeM).lerp(warmM,dawn).multiplyScalar(1+lightning*9);
      sky.intensity=.962+5.2*lightning+dawn*5.16;
      corridor.intensity=.497+.049*sin(time*1.3);
      crackGlow.material.opacity=.36+.07*sin(time*.86);
      dust.position.set(.23*sin(time*.39),1.5+.088*sin(time*.71),1.43);
      dust.rotation.y=.026*sin(time*.6);
      cast.visible=!!s.lightningGhostShadow&&lightning>.14;
      for(const a of flashes){a.visible=lightning>.12;a.material.opacity=lightning*.34;}
      leafage.rotation.z=.072*sin(time*1.31);
      rainG.visible=dawn<.62;
      if(rainG.visible)shower(time);
      curtain.scale.x=(ritual.step>0?.44:1)+sin(time)*.032;
      curtain.rotation.x=-.068-.042*sin(time*1.7);
      knots.visible=ritual.step>0;
      blot.visible=t<s.printUntil;
      dew.opacity=.651*smooth(0,.75,(s.printUntil||0)-t);
      const hingeOpen=clamp(s.wardrobeOpen||0);
      const hitch=kind==='wardrobe'&&threat.timer<.41&&!still?sin(32*threat.timer)*.039:0;
      hinge.rotation.y=-hingeOpen*1.46-hitch;
      const recoil=sin((threat?.flinch||0)*PI/.82);
      if(keyAt!==prior){activated=t;prior=keyAt;}
      tether.visible=keyAt==='wardrobe'||keyAt==='locked';
      const carry=still?0:smooth(0,.59,t-activated);
      tether.position.set(keyAt==='locked'?D-.41:.054,keyAt==='locked'?.951:1.079,keyAt==='locked'?.227:.799);
      tether.rotation.z=(keyAt==='locked'?.12:.029+hingeOpen*.39)*sin(time*3.36)+.29*(1-carry);
      const watched=!!(s.watch&&s.watch.until>t),trace=mode==='title'||watched||s.answeredUnknown||sin(time*.458)>.71;
      reflected.visible=!!trace&&kind!=='wardrobe';
      reflected.position.set(.326+clamp(.5-pan,-.32,.32)*.097,1.393+.021*sin(time*1.64),watched?.433:.358);
      mirror.g.rotation.set(.071+.043*cos(time*2.1),-.34+pos*.31,watched?.37:-.198);
      mirror.g.scale.setScalar(watched?1.553:1.17);
      mirror.breath(time,watched?.45:0,pos);
      fracture.visible=watched;
      glassMat.opacity=trace?.19:.278;
      setClock(real,s.clockGlitchTimer>0?-time*12:minute*PI/30,(120+minute)*PI/360,s.clockGlitchTimer>0?-time*6:Math.floor(t)*PI/30);
      real.crack.visible=s.clockGlitchTimer>0;
      digits[0].visible=ritual.step>=3&&(!ritual.swapped||ritual.found);
      digits[1].visible=ritual.step>=3&&ritual.swapped&&!ritual.found;
      entrance.rotation.y=kick*.029;
      bolt.position.x=D-.51+(keyAt==='locked'?-.047:s.holdingBolt?-.039:(s.doorTwistAmt||0)*.034)+kick*.011;
      knob.rotation.z=-(s.doorTwistAmt||0)*.97;
      knob.position.z=.185+kick*.035;
      peep.visible=s.bovenEyes>.06;
      peep.position.x=D+.045*sin(time*.86);
      feet.visible=s.feetUnderDoor>.05||s.phantom?.kind==='under_door';
      feet.position.x=D+.047*sin(time*1.97);
      breach.visible=kind==='door'&&p>.25;
      breach.position.z=.024+smooth(.26,.91,p)*(s.holdingBolt?.06:.18);
      breach.scale.z=.68+.18*sin(time*5);
      tea.visible=ritual.step>=2;
      tea.rotation.z=(ritual.swapped?PI:0)+.139*shake;
      tea.position.y=(ritual.swapped?.163:.017)+.049*abs(shake);
      foldHand.visible=flip>.017;
      foldHand.position.set(s.fold?.target==='window'?X*.836:.11,2.471-.638*flip,1.058);
      foldHand.scale.setScalar(1.39+.21*flip);
      foldHand.rotation.z=.18+.098*cos(time*4);
      for(let j=0;j<3;j++){
        const face=dreams[j],zone=zones[j];
        face.g.visible=!!wrong;
        if(!wrong)continue;
        const dir=wrong.target===zone?-1:1,m=30+dir*wrong.dial;
        face.crack.visible=!!wrong.cracks[zone];
        setClock(face,m*PI/30,(4+m/60)*PI/6,dir*wrong.dial*2);
      }

      // Follow the narrative position of the apparition. A thumb reaches the
      // grille just after the scrape. The ceiling grip slackens as eyes shut.
      const phantom=s.phantom?.kind==='window_shadow';
      resident.g.visible=false;eye.intensity=0;
      hairFall.visible=kind==='ceiling'&&!phantom;
      resident.face.veil.visible=!hairFall.visible;
      resident.g.rotation.set(0,0,0);resident.g.scale.setScalar(1);
      if(kind==='window'||phantom){
        const scrape=still?0:t-(threat?.scratchAt??Infinity);
        const lag=smooth(0,.156,scrape)*(1-smooth(.156,.51,scrape));
        resident.g.visible=true;
        resident.g.position.set(X+.098+.047*sin(time*1.6),-.178+.37*p,-.967+.425*p-.09*lag);
        resident.g.scale.setScalar(1.09);
        resident.pose(time,{alarm:p*.81,lean:.052,pitch:0,turn:.374,tilt:-.23+lag*.17,reachL:.81-.22*lag,reachR:.64,still,gaze:.21});
        if(p>.172&&!phantom){
          const slide=smooth(.172,.69,p);
          wrist.set(X+.326,1.361-.067*lag,-.417+.379*slide-.031*lag);
          placeHand(1,wrist,-.193,.058,PI+.042*lag,1.27);
        }
        if(!phantom){eye.position.set(X+.205,1.541,.29);eye.intensity=.17+p*.39;}
      }else if(kind==='wardrobe'){
        const opening=smooth(.08,.78,p);
        resident.g.visible=true;
        resident.g.position.set(-.245+.064*opening,.17,.162+opening*.118-.063*recoil);
        resident.pose(time,{alarm:opening,turn:.055,lean:.131,pitch:.124,tilt:.12+opening*.38-.26*recoil,
          reachL:.48*opening,reachR:.064*opening,still});
        // The arm grows too long as it pushes the leaf. The wrist stays
        // hooked on the inner lip until she recoils.
        if(hingeOpen>.087){
          const hook=smooth(.11,.59,hingeOpen);
          hinge.localToWorld(wrist.set(.702,.157-.11*p+.009*sin(time*5),-.054+.03*hook-.116*recoil));
          placeHand(0,wrist,-.151,-.049+.183*hinge.rotation.y,-.776-.213*hook,2.364);
        }
        eye.position.set(-.305,1.447,.762);eye.intensity=.041+opening*.068;
      }else if(kind==='ceiling'){
        const drop=1-clamp((threat.holdProgress||0)/max(.01,threat.holdNeeded||2.6));
        const gripTime=t-(threat.regrip??-1);
        const lurch=still||gripTime>.46?0:sin(gripTime*PI/.46);
        resident.g.visible=true;resident.g.rotation.z=PI;
        resident.g.rotation.y=-.29*pos;
        resident.g.position.set((tx+x)*.5,3.903-p*1.094+.23*(1-drop)-lurch*.124,1.59);
        resident.pose(time,{alarm:p,lean:.168,turn:-pos*.24,pitch:-.42,tilt:-.227+.12*lurch,
          reachL:.75+.2*sin(time*3.73)*drop,reachR:.75-.2*sin(time*3.73)*drop,still});
        for(let i=0;i<locks.length;i++){
          const shift=still?0:sin(time*(1.623+i*.319)+i);
          locks[i].rotation.set(.167+.046*shift+.084*lurch*(i-1),.052*shift,
            .198-.176*lurch+.063*shift+.046*(i-1));
        }
        eye.position.set((tx+x)*.5,1.9,2.18);eye.intensity=.116;
      }else if(wrong&&(wrong.locked||wrong.rare||wrong.dial>13)){
        resident.g.visible=true;
        resident.g.position.set(dreams[zones.indexOf(wrong.target)].g.position.x,-.478+.057*cos(time*2),1.165);
        resident.pose(time,{alarm:wrong.locked?1:.25,turn:-pos*.18,tilt:.218,reach:.528,still});
      }
      return k.draw(f,{iris:blink*(1-flip*.82),blind:s.darkBlind,panic:pressure,
        flash:(s.flashAmt||0)*.85+lightning*.224,strength:1.51+dawn*.136,
        tint:[1,.973+dawn*.032,.96-.14*dawn],grain:.025,fringe:mode==='dread'?.54:0});
    }
    return {scene,render,dispose:k.dispose};
  }});
})(window);
