/* Room 07, reconstructed from the four prints. Panning the rear camera
   rotates around one point. The selfie and the stolen wallpaper look back. */
(function(win){
  'use strict';
  if(!win.NightStage||!win.Interior3D)return;
  const {PI,sin,cos,min,max,abs}=Math;
  win.LarasLens=NightStage.create({build(host){
    const k=Interior3D.create(host,3);
    const {T,scene,group,mat,timber,twill,tin,lime,lit,block,plank,drum,oval,bar,cord,grid,panel,seal,
      sign,halo,shade,key,cone,aim,random:r,clamp,mix,smooth}=k;
    const shell=group(),W=1.977,doorZ=-1.957;
    const wood=timber(0x533729),mould=timber(0x392523),brass=tin(0xa77e49),iron=tin(0x4e5047);
    const frame=lime(0x726551),wall=lime(0x897d62),paper=lime(0xcab098),cable=0x211815;
    const port=group(shell,-W,0,0),starboard=group(shell,W,0,0);
    port.rotation.y=PI/2;starboard.rotation.y=-PI/2;
    scene.fog=new T.FogExp2(0x162732,.093);
    k.floor(shell,W*2,4.212,.113,.401,0x776d60);
    block(shell,wall,0,2.81,.114,4.09,.12,4.286);
    block(shell,wall,0,1.376,2.284,4.036,2.89,.142);
    for(const j of [-1,1]) {
      block(shell,wall,j*1.254,1.36,doorZ-.072,1.499,2.836,.153);
      plank(shell,mould,j*1.256,.11,doorZ+.029,1.445,.211,.056);
      for(let i=0;i<5;i++)block(shell,mould,j*(.72+.276*i),2.74,.11,.039,.072,4.277);
      block(port,wall,1.469*j,1.39,-.067,1.367,2.784,.14);
    }
    block(shell,wall,0,2.476,doorZ-.07,1.052,.619,.157);
    block(port,frame,0,.374,-.071,1.657,.756,.157);
    block(port,wall,0,2.519,-.071,1.657,.533,.157);
    // A recess in the wall makes the cracked mirror a second, impossible
    // room. The window in the reflection stays behind the silvering.
    block(starboard,wall,-.972,1.39,-.067,2.189,2.784,.14);
    block(starboard,wall,1.557,1.39,-.071,1.253,2.781,.14);
    block(starboard,wall,.532,.341,-.071,.833,.683,.14);
    block(starboard,wall,.532,2.435,-.071,.833,.672,.14);
    for(const a of [port,starboard]){
      plank(a,mould,.059,.087,.053,4.229,.172,.064);
      plank(a,mould,.066,2.677,.043,4.264,.111,.08);
      for(let j=0;j<3;j++)bar(a,iron,[-2.096,2.571-.033*j,.056],[2.09,2.571-.033*j,.056],.012);
      for(let i=0;i<11;i++){
        const x=1.28+r()*.656,g=group(a,x,2.66,.009);
        cord(g,0x59533e,[[0,0,0],[.005,-.18,0],[-.02,-.213,0],[.014,-.25-r()*.36,0]],.003,6,3);
      }
      for(let j=0;j<8;j++)block(a,brass,j*.534-1.862,2.551,.064,.043,.111,.019);
    }
    for(let i=0;i<4;i++){
      cord(shell,i%2?cable:0x705346,[[-1.972,2.544-i*.021,-1.901],[-.36,2.277-i*.049,-1.819],
        [.82,2.321-i*.053,-1.865],[1.929,2.433-i*.029,-1.918]],.007,9);
    }
    // A locked room is also a physical progress display. The digits are
    // supplied by the current negative sequence, including the second run.
    const jamb=group(shell,0,0,doorZ+.011);
    k.arch(jamb,0,0,.021,1.065,2.204,mould);
    block(jamb,timber(0x231d1a),0,1.12,-.759,1.341,2.714,.1);
    const hinge=group(scene,-.507,.042,doorZ+.029);
    const leaf=k.door(hinge,.507,0,0,1.006,2.128,0x644033);
    block(leaf,brass,0,1.639,.083,.266,.189,.021,.008);
    sign(leaf,0,1.639,.098,.246,.169,'07','#f0dba6','#392620',{edge:true,font:'serif'});
    for(let i=0;i<7;i++){
      const x=(i-3)*.031;
      cord(leaf,timber(i%2?0x2f1f1d:0x9b7150),[[x+.105,1.458-r()*.057,.056],
        [x+.021,1.213,.056],[x-.013,1.114-r()*.05,.056]],.0033,6);
    }
    for(let i=0;i<3;i++)drum(leaf,brass,-.489,.337+i*.69,.039,.022,.141);
    const mounts=[.102,.652];
    for(const x of mounts){
      block(jamb,brass,x,1.184,.147,.083,.191,.037,.004);
      for(let j of [-1,1])oval(jamb,iron,x,1.184+j*.063,.169,.01,.01,.006);
    }
    const ring=new T.TorusGeometry(.018,.004,5,11);
    const links=[];
    for(let i=0;i<15;i++){
      const q=k.body(scene,ring,i%2?brass:iron);
      q.scale.x=1.48;
      links.push(q);
    }
    const lock=group(),casework=group(lock);
    block(casework,brass,0,-.152,0,.312,.177,.082,.012);
    cord(casework,tin(0xc7ba9e),[[-.048,-.087,.004],[-.048,-.021,.004],[0,.011,.004],[.048,-.023,.004],[.048,-.087,.004]],.01);
    const digits=new T.MeshBasicMaterial({map:k.film(288,84,()=>{})});
    panel(lock,digits,0,-.147,.044,.269,.104);
    let lastCode='';
    for(let n=0;n<5;n++)block(casework,brass,(n-2)*.068,-.146,.049,.009,.11,.004);
    seal(casework);seal(hinge);
    k.switchBox(jamb,.884,1.359,.073,0x997e5e);
    k.calendar(jamb,1.35,1.61,.046,11,8);
    const crack=new T.MeshBasicMaterial({color:0x84b8aa});
    block(jamb,crack,0,.015,.036,.985,.031,.057);
    const gap=key(scene,0x8fbedd,0,.108,doorZ+.156,.234,1.76);
    const toes=[-1,1].map(j=>oval(scene,0x140f12,.271*j,.021,doorZ+.048,.06,.034,.119));
    // Film clips. Every sheet shows the same doorway a little later.
    const prints=[];
    function print(parent,x,y,z,n,scale=1) {
      const g=group(parent,x,y,z);
      g.scale.setScalar(scale);
      block(g,paper,0,0,0,.166,.221,.004);
      const dye=k.painted(118,139,(c,w,h)=>{
        c.fillStyle=n%2?'#68614f':'#6a726a';c.fillRect(0,0,w,h);
        c.fillStyle='#141c20';c.fillRect(30,11,55,109);
        c.fillStyle='#30352c';c.fillRect(35+8*n,15,47-8*n,103);
        c.fillStyle='#b1a778';c.fillRect(36,118,44,2);
        c.fillStyle='#171717';c.fillRect(88,27,20,27);
        if(n&&win.HorrorArtisanal?.bakePortrait){
          const face=win.HorrorArtisanal.bakePortrait(n===1?'shadow':'corpse',0);
          const d=19+n*21;
          if(face)c.drawImage(face,48-d*.39,101-d*.8,d,d);
        }
        for(let j=0;j<172;j++){c.fillStyle=r()>.6?'#11182722':'#ead3c433';c.fillRect(r()*w,r()*h,r()+.45,r()*1.7);}
      });
      panel(g,dye,0,.014,.003,.146,.17);
      block(g,timber(0xb98f55),0,.097,.004,.018,.061,.024,.002);
      return g;
    }
    for(let i=0;i<3;i++)print(jamb,-.758+.017*i,1.614-i*.224,.071,i,1.084).rotation.z=.096;
    k.plant(jamb,-1.174,.01,.377,1.14);
    // Shallow shelves, table lamp and a darkroom beside the front door.
    const desk=group(jamb,1.375,0,.412);
    block(desk,wood,0,.401,0,.978,.791,.511,.009);
    plank(desk,mould,0,.834,0,1.063,.087,.583,.008);
    for(let i=0;i<3;i++){
      plank(desk,timber(0x794b2e),0,.211+i*.218,.266,.907,.201,.034,.006);
      for(let j of [-1,1])oval(desk,brass,j*.168,.211+i*.218,.289,.027,.021,.018);
    }
    const lamp=group(desk,.201,.886,-.055);
    drum(lamp,iron,0,.03,0,.093,.049,.121);
    bar(lamp,brass,[0,.013,0],[.12,.334,0],.015);
    bar(lamp,brass,[.12,.334,0],[-.04,.462,.071],.014);
    drum(lamp,0x562923,-.057,.409,.083,.051,.107,.138,21).rotation.z=-.27;
    oval(lamp,lit(0xff5a2e),-.073,.354,.082,.057,.038,.057);
    const red=key(scene,0xee421d,1.493,1.171,-1.401,.584,2.994);
    halo(lamp,0xd94d23,-.084,.328,.122,.674,.38);
    const tray=group(desk,-.154,.914,.061);
    block(tray,mat(0x3f2923,'wet'),0,0,0,.426,.046,.254);
    for(const i of [-1,1]) {
      block(tray,0x69594b,0,.026,.139*i,.46,.056,.025);
      block(tray,0x69594b,.225*i,.026,0,.022,.056,.285);
    }
    print(tray,-.023,.033,0,2,.82).rotation.x=-PI/2;
    for(let j=0;j<2;j++)drum(desk,tin(j?0x6c4439:0x30404b),.316-j*.116,.941,.094,.049,.123);

    // Rain streaks are two different depths behind the security grille.
    block(port,lit(0x29404e),0,1.699,-3.291,6.57,4.117,.067);
    const street=group(port,0,0,-2.156);
    for(let j=-3;j<=3;j++){
      const x=.72*j,z=r()*.801,y=.61+r()*.45;
      block(street,0x202325,x,y,z,.779,y*2,.775);
      const roof=block(street,tin(0x332e31),x,2*y+.045,z,.787,.074,.966);
      roof.rotation.x=.324;
      for(let i of [-1,1])block(street,j%2?lit(0x60513a):0x121a1b,x+.118*i,y*1.38,z+.402,.143,.255,.016);
    }
    for(let j of [-1,1]){
      const trunk=group(street,1.44*j,0,1.119);
      bar(trunk,0x1d2523,[0,0,.043],[0,3.18,0],.096,.033);
      for(let i=0;i<12;i++){
        const x=r()*.92-.46,y=2.013+r()*.942;
        bar(trunk,0x212728,[0,1.725+r(),0],[x,y,0],.024,.006);
        oval(trunk,0x17211f,x,y,.113*r(),.31,.166,.234,6);
      }
    }
    for(let i=0;i<3;i++)cord(street,cable,[[-2.15,2.83+i*.067,.66],[.42,2.29+i*.051,.73],[2.47,2.88+i*.08,.66]],.015);
    bar(street,iron,[.696,0,1.481],[.696,1.932,1.481],.028);
    cord(street,iron,[[.696,1.91,1.481],[.69,2.132,1.481],[.47,2.172,1.481],[.276,2.083,1.481]],.021);
    drum(street,iron,.274,2.043,1.481,.043,.088,.117);
    oval(street,lit(0xffebad),.274,1.986,1.481,.088,.045,.064);
    halo(street,0xffeca1,.274,1.964,1.544,1.738,.844);
    const rainlight=key(scene,0x85bccc,-1.844,1.59,-.27,1.66,3.758);
    const rain=group(scene,-2.162,1.482,0);
    const shower=k.rain(rain,215,2.225,2.426,-.055,-.167,i=>[
      r()*.359-.383,r(),r()*1.852-.926,.034+r()*.064,i%5?0x708a8e:0xadada3]);
    for(const side of [-1,1]){
      block(port,wood,.742*side,1.493,.056,.081,1.65,.121);
      plank(port,wood,0,1.485+side*.741,.061,1.586,.083,.135);
      plank(port,iron,0,1.482+side*.64,.033,1.482,.038,.071);
    }
    for(let j=-4;j<=4;j++)bar(port,iron,[j*.157,.736,.052],[j*.157,2.182,.052],.013);
    plank(port,wood,0,.702,.091,1.707,.083,.342,.007);
    const panes=k.painted(275,300,(g,w,h)=>{
      g.fillStyle='#30596049';g.fillRect(0,0,w,h);
      for(let i=0;i<505;i++){
        const x=r()*w,y=r()*h,s=.27+r()*1.71;
        g.fillStyle='#0f171b99';g.beginPath();g.ellipse(x,y,s,s*1.76,0,0,PI*2);g.fill();
        g.fillStyle='#c7e6e955';g.fillRect(x+.03,y+1,s*.61,s*1.27);
        if(i%5===0){g.fillStyle='#52828143';g.fillRect(x+.31,y,s*.733,-r()*87);}
      }
    },{lit:false,opacity:.724});
    panel(port,panes,0,1.47,-.039,1.548,1.531);
    bar(port,brass,[-1.013,2.359,.221],[1.008,2.359,.221],.022);
    const curtain=group(scene,-W+.25,2.333,.885);
    curtain.rotation.y=PI/2;
    grid(curtain,twill(0xa87353),49,19,(u,v)=>[
      (u-.54)*(.539+.125*v-.093*sin(v*PI)),-1.998*v+.023*cos(42*u),.063*sin(49*u+2*v)+.028*sin(6*v)]);
    for(let i=0;i<8;i++){
      const link=k.body(port,ring,brass,-1.129+i*.067,2.369,.229);link.rotation.y=PI/2;
    }
    cord(port,cable,[[-.942,.627,.176],[-.457,.559,.234],[.285,.562,.248],[.861,.634,.173]],.006);
    for(let i=0;i<4;i++){
      const p=print(scene,-W+.278,.466+(i===0||i===3?.043:0),.517-.322*i,i,1.288);
      p.rotation.y=PI/2;prints.push(p);
    }
    const watcher=group(scene,-W-.382,.018,0);
    oval(watcher,0x141617,0,1.55,0,.122,.177,.11);
    k.drape(watcher,0x141617,[[1.49,.063,.069],[1.26,.24,.115],[.67,.188,.146],[.06,.254,.169]]);
    seal(watcher);
    // The wardrobe slides. Its mirror has no physical reflection of the
    // phone, only an older occupant looking out from behind cracked glass.
    const cupboard=group(starboard,-.526,.017,.212);
    block(cupboard,mould,0,1.079,-.185,1.051,2.061,.054);
    for(let j of [-1,1]){
      block(cupboard,wood,.482*j,1.069,0,.079,2.142,.419);
      plank(cupboard,wood,0,1.088+1.012*j,.014,1.098,.116,.483,.009);
    }
    for(let i=0;i<4;i++)plank(cupboard,timber(0x765037),0,.517*i+.183,.028,.911,.037,.446);
    for(let j=0;j<4;j++)block(cupboard,twill([0x5d493a,0x5a5553,0x794244,0xac967b][j]),.132,.283+j*.079,.013,.532,.077,.339,.014);
    for(let j=0;j<6;j++)block(cupboard,timber(j%2?0x4a5245:0x726342),-.079+j*.093,.883,.091,.084,.304+j*.013,.221);
    for(let j of [-1,1]){
      const a=group(cupboard,j*.453,.098,.231);if(j===1)a.rotation.y=.316;
      const b=group(a,-j*.213,0,0);
      block(b,timber(j<0?0x6d4632:0x80583a),0,1,0,.42,1.921,.052);
      for(let y of [.581,1.431]){
        block(b,mould,0,y,.028,.357,.757,.02);
        block(b,wood,0,y,.042,.314,.713,.014);
      }
      bar(b,brass,[-.153*j,.951,.074],[-.153*j,1.151,.074],.019);
    }
    const mirror=group(starboard,.529,.736,.083);
    for(let j of [-1,1]){
      block(mirror,brass,j*.41,.651,0,.071,1.505,.101,.008);
      plank(mirror,brass,0,.651+.699*j,0,.86,.088,.101,.009);
      block(mirror,mould,.394*j,.654,-.526,.071,1.505,1.113);
    }
    block(mirror,mat(0x557282,'wet'),0,.687,-1.008,1.243,2.223,.065);
    block(mirror,lit(0x294b58),-.115,.879,-.957,.691,.757,.039);
    for(let j=-1;j<=1;j++)block(mirror,iron,-.117+.226*j,.892,-.919,.028,.817,.073);
    plank(mirror,iron,-.111,.916,-.912,.693,.034,.042);
    const silver=k.painted(256,448,(c,w,h)=>{
      const bloom=c.createLinearGradient(0,0,w,h);
      bloom.addColorStop(0,'#889999a9');bloom.addColorStop(.27,'#557b8644');
      bloom.addColorStop(.49,'#bddad93a');bloom.addColorStop(1,'#13232999');
      c.fillStyle=bloom;c.fillRect(0,0,w,h);
      for(let i=0;i<490;i++){
        c.fillStyle='#c4c8a044';c.fillRect(r()*w,r()*h,r()*3,r()*3);
      }
      for(let n=0;n<13;n++){
        const a=n*.498+r()*.181,hops=3+(n%4)*3;
        c.beginPath();c.moveTo(113,181);
        for(let j=1;j<hops;j++){
          const d=j*26;
          c.lineTo(113+d*cos(a)+r()*11,181+d*sin(a)+r()*13);
        }
        c.strokeStyle='#cbd8d382';c.lineWidth=n%3?.88:1.66;c.stroke();
      }
    },{lit:false,opacity:.472});
    panel(mirror,silver,0,.641,.027,.767,1.369);
    // Same face and shirt as the owner, moving independently behind the crack.
    const reflected=group(scene,W+.317,1.469,.543);reflected.rotation.y=-PI/2;
    const lost=k.visage(reflected,'tenant');
    lost.g.scale.setScalar(1.528);
    const uniform=group(reflected);
    k.drape(uniform,twill(0x344349),[[-.11,.049,.051],[-.171,.128,.115],[-.233,.267,.112],[-.74,.216,.126]]);
    const glassHand=k.hand(uniform,lost.skin,-.114,-.228,.252,1,.217);
    glassHand.rotation.z=PI+.247;
    bar(uniform,lost.skin,[-.114,-.228,.252],[-.205,-.496,.097],.031,.043);
    for(const a of [-1,1])cord(uniform,twill(0x222830),[[0,-.111,.041],[.096*a,-.156,.098],[0,-.245,.134]],.009);
    seal(uniform);
    block(starboard,wood,.532,.649,.154,.978,.081,.379,.009);
    for(let i=0;i<5;i++){
      const a=.256+i*.116,h=.062+r()*.134;
      drum(starboard,mat(i%2?0x744640:0x566d67,'wet'),a,.683+h*.5,.193,.036,h,.044);
      drum(starboard,brass,a,.693+h,.193,.023,.033);
    }

    // A mattress, an open notebook and the empty charger face the selfie cam.
    const bed=group(shell,-.35,0,1.781);
    block(bed,mould,0,.212,0,1.996,.396,.977,.028);
    block(bed,twill(0xb9a992),0,.489,0,1.937,.172,.958,.042);
    block(bed,twill(0x897867),.551,.616,0,.567,.143,.72,.057).rotation.y=-.141;
    grid(bed,twill(0x725a52),26,20,(u,v)=>[(u-.69)*1.274,.59-.321*smooth(.823,1,v)+.014*sin(u*35+v),-.497+1.103*v]);
    block(bed,paper,-.33,.647,.081,.348,.017,.257).rotation.y=.213;
    cord(bed,cable,[[1.101,.718,.341],[.963,.076,.419],[.906,.514,-.477],[.441,.598,-.331],[.141,.594,-.304]],.009);
    const reader=k.person(scene,'tenant',{suit:0x344349,trim:0x222830});
    const gripAnchor=k.vec(),silence=k.vec();
    const handset=group(),casing=group(handset);
    block(casing,tin(0x111a24),0,0,0,.121,.222,.018,.007);
    block(casing,tin(0x556e79),-.061,.032,0,.004,.047,.011);
    const phone=new T.MeshBasicMaterial({map:k.film(156,282,()=>{})});
    const phonePanel=panel(handset,phone,0,.002,-.011,.106,.198);
    phonePanel.rotation.y=PI;
    const grip=tin(0x54493f);
    const fingers=mat(0xae8062,'skin');
    oval(casing,fingers,-.029,-.069,.043,.043,.063,.024);
    cord(casing,fingers,[[-.024,-.077,.034],[.014,-.058,.019],[.045,-.024,.015],[.056,-.004,.004]],.013,9,7);
    for(let i=0;i<4;i++){
      const y=-.024-.018*i;
      cord(casing,fingers,[[-.031,y,.052],[-.075,y-.016,.015],[-.059,y,-.018],[-.035+i*.004,y+.002,-.021]],.008,8,7);
      oval(casing,mat(0xc58e70,'wet'),-.04+i*.004,y+.002,-.029,.0067,.005,.0017,7);
    }
    block(casing,grip,0,.105,-.011,.036,.003,.004);
    seal(casing);
    const glow=halo(handset,0x8ab9ce,0,.017,-.014,.498,.28);
    const faces={pocong:k.person(scene,'pocong'),kuntilanak:k.person(scene,'kuntilanak',{suit:0xabaaa2})};
    const ghostlight=key(scene,0x91c7bb,0,1.53,.363,.121,1.833);
    const fill=k.wash(0xb1c2d1,0x896852,.416);
    const torch=cone(0xbcd7c1,4.31,4.882,.772,.947);
    const lint=k.ash(scene,67,3.641,2.558,3.821,0xbee2dc,.012,.249);
    seal(shell);
    k.shadows(torch);
    function chain(s,pad,t,still,stage){
      const pull=s.haunt.phase==='active'?s.haunt.approach:0,sag=mix(.166,.043,pull);
      const swing=still?0:sin(t*4)*(.036+.13*pull+.28*s.flashBurnTimer);
      const ajar=stage===1?.795:0;
      hinge.rotation.y=ajar;
      for(let j=0;j<15;j++){
        const u=j/14,link=links[j];
        link.position.set(mix(...mounts,u),1.177-sag*4*u*(1-u),doorZ+.196-(1-u)*ajar*.49);
        link.rotation.set(j%2?.893:-.38,-ajar*.52,Math.atan((2*u-1)*4*sag/.55));
      }
      lock.position.copy(links[7].position);
      lock.rotation.z=swing;
      const count=s.corruptNoteUnlocked?4:s.timeline?.next||0;
      const code=pad.slice(0,count).padEnd(4,'·');
      if(code!==lastCode){
        const c=digits.map.image.getContext('2d');
        c.fillStyle='#1c1411';c.fillRect(0,0,288,84);
        c.fillStyle='#655036';c.fillRect(0,4,288,4);
        c.textAlign='center';c.font='bold 63px monospace';
        for(let j=0;j<4;j++){
          c.fillStyle=j<count?'#ffedc1':'#806f53';
          c.fillText(code[j],36+72*j,65);
        }
        lastCode=code;digits.map.needsUpdate=true;
      }
      gap.intensity=s.haunt.phase==='active'&&s.haunt.dir===1?.116:.216;
      for(let j=0;j<2;j++)toes[j].position.x=(j?1:-1)*mix(.336,.124,clamp((s.elapsedSec||0)/90));
    }
    let readKey='';
    function tablet(pad,amt,bare){
      const draft=bare?'Laras':pad.slice(0,min(4,1+Math.floor(4*amt))).padEnd(4,'_');
      const key=draft+Math.round(amt*74);
      if(key===readKey)return;
      readKey=key;
      const c=phone.map.image.getContext('2d');
      c.fillStyle='#253a4a';c.fillRect(0,0,156,282);
      c.fillStyle='#8cc5ca';c.fillRect(8,28,140,196);
      c.fillStyle='#172539';c.font='bold 17px sans-serif';c.textAlign='center';
      c.fillText(bare?'AKUN':'MENYALIN',78,74);
      c.font='bold 39px monospace';c.fillText(draft,78,135);
      c.fillRect(19,171,119*amt,9);c.fillStyle='#d6edeb';
      c.fillRect(53,258,51,5);phone.map.needsUpdate=true;
    }
    let yaw=0,previous='';
    function render({s,pad,wallpaper,overlay,tension,blind,soft},f){
      const home=wallpaper!=null;
      const front=home?wallpaper===2:s.camMode==='front';
      const h=s.haunt,still=f.reducedMotion,t=still?0:f.time;
      const flashed=!home&&s.flashRevealTimer>0,flash=flashed?(soft||f.lowFlash?.133:1):0;
      const pinned=h.still>0&&h.phase==='active';
      const reel=h.phase==='recoil';
      const reading=!!s.reader?.active;
      const copy=reading?clamp(s.reader.clock/(s.plus?4.8:7)):0;
      const danger=home?(wallpaper===2?.625:.087):tension;
      const possible=['active','warning','recoil'].includes(h.phase)&&s.camDir===h.dir;
      const dangerHere=front?(home||s.frontGhostVisible):home?wallpaper===1:possible;
      const phantom=faces[front||home?'kuntilanak':h.ghostType]||faces.kuntilanak;
      for(const face of Object.values(faces))face.g.visible=dangerHere&&face===phantom;
      const amount=h.phase==='warning'?.134:clamp(h.approach);
      const mode=front?'front':home?'wall':'rear';
      const look=front?PI:home?(wallpaper===1?-.119:-.588):(s.camDir-1)*PI/2;
      // Optical stabiliser settles quickly on a new subject. During a live
      // encounter it must coincide with the first frame that can be hit.
      if(still||previous!==mode||dangerHere||flashed)yaw=look;
      else yaw=mix(yaw,look,1-Math.exp(-f.dt*24));
      if(abs(yaw-look)<.003)yaw=look;
      previous=mode;
      const dx=sin(yaw),dz=-cos(yaw);
      const drift=still||pinned?0:.021;
      const settle=still?0:(look-yaw)*.068;
      const shake=still?0:(flashed?.018:danger*.003);
      const x=home&&!front?(wallpaper===1?.178:1.263):drift*cos(t*.818)+shake*sin(t*41);
      const y=(front?1.536:home?1.31:1.315)+drift*sin(t*1.763);
      const z=home&&!front?1.753:drift*sin(t*.788);
      const ang=front?-.066:home?-.013:dangerHere?.04+.252*amount*amount:-.071;
      const fov=front?mix(68,47,smooth(.51,1.169,f.aspect)):home?(wallpaper===1?57:84):mix(77,64,smooth(.712,1.398,f.aspect));
      k.cameraView(f,x,y,z,x+dx,y+ang+shake*cos(t*29),z+dz,fov,drift*.441*sin(t*1.19)+settle);
      aim(torch,x-dz*.052,y+.058,z+dx*.067,x+dx*2,y+ang*2,z+dz*2);
      torch.intensity=(front?.203:home?13.9:5.3)+flash*(front?.113:6.43);
      fill.intensity=(home?.72:front?.243:.43)+.59*flash;
      rainlight.intensity=front?.397:1.856;
      red.intensity=front?.201:.51;
      lint.position.set(.118*cos(t*.59),1.29+.093*cos(t*.313),.113*sin(t*.381));
      curtain.rotation.z=.038*sin(t*1.139);
      shower(t);
      for(let n=0;n<4;n++)prints[n].rotation.z=.064*sin(t*1.3+n)-.084+n*.057;
      watcher.visible=home&&wallpaper===0&&sin(t*.45)>.47;
      watcher.position.z=.774*sin(t*.47+.925);
      reflected.visible=!front;
      const split=still?.528:smooth(.143,.911,sin(t*.641));
      lost.g.position.x=.037*sin(t*.68);
      lost.g.rotation.set(.174-.23*split,.229-.466*split,-.106+.174*split);
      lost.breath(t,.119+.321*flash,.286-split*.414,still?0:clamp(1-abs(t%3.91-.094)*13));
      chain(s,pad,t,still,wallpaper);
      reader.g.visible=front;
      handset.visible=front&&(reading||home);
      ghostlight.intensity=0;
      if(!front&&!home&&s.camDir===2){
        ghostlight.position.set(W-.096,1.551,.337);
        ghostlight.intensity=.101+.042*split+.078*flash;
      }
      if(front){
        const lean=still?.537:Math.sqrt(copy);
        reader.g.position.set(.103,home?-.043:-.066,home?.784:.612);
        reader.g.rotation.y=PI+.195;
        reader.pose(t,{still,turn:.539-.193*lean,tilt:-.118-.141*copy,pitch:.19+.154*lean,reachL:.487,
          gaze:-.47+.26*lean,alarm:.079+.108*copy,blink:still?0:clamp(1-abs(t%3.61-.061)*15)});
        handset.position.set(-.099,1.344+.015*lean,home?.485:.397);
        handset.rotation.set(-.056,-.098,-.114-.031*sin(t*2.56));
        reader.arms[1].palm.visible=!handset.visible;
        if(handset.visible){
          tablet(pad,copy,home);glow.material.opacity=.17+.04*sin(t*3);
          handset.localToWorld(gripAnchor.set(-.029,-.112,.056));
          reader.chest.worldToLocal(gripAnchor);
          k.reachPoint(reader.arms[1],gripAnchor,0);
        }
        if(dangerHere){
          phantom.g.position.set(-.18-.013*lean,.052-.048*copy,home?1.01:.902-.091*lean);
          phantom.g.rotation.y=PI-.176;
          phantom.pose(t,{still,turn:-.143,pitch:.109,tilt:.232-.49*lean,
            alarm:.19+.442*copy,lean:.073+lean*.049,reachL:.466+.391*lean});
          if(reading){
            // The hand entering the selfie belongs to the figure behind him.
            // Keep it on the moving jaw as the copying meter approaches full.
            reader.head.localToWorld(silence.set(-.143+.046*copy,-.119+.061*copy,.107+.012*lean));
            phantom.chest.worldToLocal(silence);
            k.reachPoint(phantom.arms[0],silence,-.057,.094,1.654,1.159);
          }
          ghostlight.position.set(-.281,1.46,.548);ghostlight.intensity=.091+.068*copy;
        }
      }else if(dangerHere){
        const age=still||pinned?0:t;
        const dist=mix(1.61,.613,smooth(.01,1,amount))+(reel?.134:0);
        const sidestep=.079*sin(age*2.49)*(1-amount)+.017*sin(age*13)*amount;
        const X=home?.379:x+dx*dist+dz*sidestep;
        const Z=home?doorZ-.095:z+dz*dist-dx*sidestep;
        phantom.g.position.set(X,-.086+amount*.031,Z);
        phantom.g.rotation.y=home?.28:-yaw;
        phantom.pose(age,{still:still||pinned,turn:reel?-.654:.076*sin(age*1.858),tilt:(reel?.461:.169)-.387*amount,
          pitch:.084+amount*.045,alarm:reel?.91:.116+.61*amount,step:amount*29,stride:reel?0:.461,
          lean:reel?-.147:.097*amount,reachL:.19+amount*.712,reachR:.213+amount*.539});
        ghostlight.position.set(X-dx*.315-dz*.16,1.419,Z-dz*.315+dx*.16);
        ghostlight.intensity=home?.089:.117+.043*amount;
        if(!home)torch.intensity*=mix(1,.104,amount);
      }
      k.draw(f,{strength:front?1.16:1.498,tint:home?[1,.938,.894]:front?[.849,.947,1.04]:flashed?[1,.988,.944]:[.671,1.087,.852],
        tape:front?.49:home?.072:.23,mono:home?.084:front?.21:flashed?.03:.46,
        fringe:.11+danger*.414,grain:home?.029:.049,panic:danger,flash:flash*.48,
        static:!home&&s.account?.spoof&&dangerHere?.059:0,blind:blind||0});
      if(overlay)k.overlay(overlay);
      return true;
    }
    return {scene,render,dispose:k.dispose};
  }});
})(window);
