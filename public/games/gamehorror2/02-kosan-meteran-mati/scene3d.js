/* Blok B. Coordinates are derived from the live door and clue table.
   Walking, turning and crouching share the same path as the stalker AI. */
(function(win) {
  'use strict';
  if(!win.NightStage||!win.Interior3D)return;
  const {sin,cos,PI,min,max,abs}=Math;
  win.MeteranStage=function(doors,scraps) {
    return NightStage.create({build(host){
      const k=Interior3D.create(host,2);
      const {T,scene,group,mat,timber,twill,tin,lime,lit,block,plank,drum,oval,bar,cord,grid,panel,seal,
        sign,halo,shade,key,cone,aim,random:r,clamp,mix,smooth}=k;
      const geom=group(),mid=-3.93,unit=1.69,Z=d=>-unit*d,end=Z(5.45),gate=Z(-.75);
      const iron=tin(0x454640),bronze=tin(0xa48153),pvc=lime(0x96998a),wire=0x201917;
      const pale=lime(0xaaa481),coat=lime(0x4f796e),band=lime(0x32483e);
      scene.fog=new T.FogExp2(0x18232a,.086);
      // Elevated sill and damp skirting. The ends of the corridor are
      // orienting landmarks when the power fails.
      block(geom,lime(0x83745f),0,2.842,mid,2.54,.122,10.73);
      k.floor(geom,2.4,10.75,mid,.40,0x586464);
      for(let j=0;j<7;j++){
        const z=gate-.557-j*1.565;
        plank(geom,coat,0,2.754,z,2.4,.09,.088);
        for(let a of [-1,1])block(geom,lime(0x966951),a*1.09,2.653,z,.108,.232,.091);
      }
      const grate=[];
      for(let side of [-1,1]) {
        const x=side*1.184;
        block(geom,pale,x,2.29,mid,.12,1.06,10.7);
        const bay=(near,far)=>{
          if(far<=near)return;
          const z=Z((near+far)*.5),w=(far-near)*unit;
          block(geom,pale,x,1.529,z,.12,.743,w);
          block(geom,coat,x,.655,z,.12,1.075,w);
          block(geom,band,x,.084,z,.158,.165,w);
          block(geom,band,side*1.103,1.19,z,.043,.061,w);
          const q=group(geom,side*1.122,.508,z);q.rotation.y=-side*PI/2;
          shade(q,0,-.354,.003,w*2.91,1.29,.64,true);
          for(let n=0;n<Math.floor(w*3+.5);n++){
            const dx=side*(1.11+r()*.003),y=.74+r()*.12,p=z+(r()-.5)*w*.69;
            cord(geom,lime(0x475947),[[dx,y,p],[dx,y-.086,p-.054],[dx,y-.184,p+.012],[dx,y-.41,p+.083]],.004,7,3);
          }
        };
        let a=-.75;
        for(const door of doors.filter(d=>d.side===side)){
          bay(a,door.z-.252);a=door.z+.252;
        }
        bay(a,5.45);
        for(let i=0;i<4;i++){
          const x=side*(1.059-i*.026),y=2.447-i*.026;
          bar(geom,i===1?iron:pvc,[x,y,1.23],[x,y,end],i===2?.026:.017);
          for(let j=0;j<10;j++)drum(geom,iron,x,y,1-j*1.088,.031,.035).rotation.x=PI/2;
        }
        for(let j=0;j<8;j++){
          const z=1-j*1.284;
          const x=side*1.087;
          const cables=group(scene,x,2.374,z);
          for(let i=0;i<3;i++){
            const y=-.026*i;
            cord(cables,wire,[[0,y,0],[-side*.091,y-.08-i*.01,-.25],[-side*.127,y-.1-i*.033,-.667],[0,y,-1.284]],.008,8);
          }
          grate.push(seal(cables));
          block(geom,tin(0x6b6150),x,2.355,z,.079,.138,.041);
        }
        for(const f of [1.35,4.32])k.switchBox(geom,side*1.075,1.316,Z(f),0x8e8b71);
      }
      block(geom,pale,0,1.067,end-.066,2.37,2.135,.12);
      block(geom,coat,0,.59,end+.004,2.375,1.18,.036);
      plank(geom,band,0,1.191,end+.008,2.372,.063,.049);
      plank(geom,iron,0,2.764,end,2.37,.133,.13);
      const pane=new T.MeshBasicMaterial({color:0x304351});
      block(geom,pane,0,2.426,end-.902,4.04,1.693,.06);
      for(let i=-6;i<=6;i++)block(geom,iron,i*.182,2.443,end,.025,.683,.034);
      for(const y of [2.176,2.453,2.711])plank(geom,iron,0,y,end,2.369,.042,.062);
      const rainfall=group(scene,0,2.42,end-.055);
      const shower=k.rain(rainfall,70,1.48,2.151,.212,0,()=>[(r()-.5)*2.3,r(),0,.093,0x889e9d]);
      for(let i=0;i<3;i++) {
        const x=(i-1)*.123;
        cord(geom,iron,[[sideOf(i)*1.10,2.491-i*.026,end+.12],[x,2.254,end+.138],[x,1.566,end+.13]],.018,7,6);
        drum(geom,bronze,x,1.848,end+.132,.031,.081);
      }
      function sideOf(i){return i===0?-1:1;}
      // Meter box has four distinct switches. Its LCD follows the same
      // percentage and units as the little charge strip above the alley.
      const meter=group(geom,0,1.394,end+.079);
      const shell=tin(0xa59a81),rim=tin(0x504537);
      block(meter,rim,0,0,0,.628,.748,.152,.014);
      block(meter,shell,0,0,.072,.589,.713,.073,.013);
      block(meter,lime(0x36312d),0,.162,.125,.512,.231,.063,.014);
      const lcd=new T.MeshBasicMaterial({map:k.film(256,96,(g,w,h)=>g.clearRect(0,0,w,h))});
      const lcdCtx=lcd.map.image.getContext('2d');
      let digits='';
      panel(meter,lcd,-.033,.168,.16,.314,.109);
      sign(meter,-.027,.302,.116,.374,.052,'PLN  •  07 / BLOK B','#34251b','#b5a482',{font:'monospace'});
      sign(meter,0,-.296,.116,.431,.067,'AWAS  TEGANGAN  LISTRIK','#16110c','#dc9e39',{edge:true});
      const lamp=new T.MeshBasicMaterial({color:0xff2b12});
      oval(meter,lamp,.182,.18,.167,.018,.018,.009);
      const light=halo(meter,0xeb2614,.183,.18,.202,.47,.95);
      const levers=[];
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.126;
        block(meter,lime(0xd2c7a4),x,-.124,.149,.12,.236,.093,.007);
        block(meter,tin(0x352d28),x,-.125,.201,.086,.113,.026);
        const lever=group(scene,x,1.274,end+.291);
        block(lever,tin(j===3?0xb5423c:0x3e5849),0,0,.032,.081,.041,.09,.007);
        block(lever,tin(0x181e1b),0,.013,.068,.09,.01,.015);
        levers.push(seal(lever));
        for(const y of [-.222,-.028])drum(meter,iron,x,y,.201,.014,.018).rotation.x=PI/2;
        for(let i of [-1,1])cord(meter,i<0?0x95291a:0x312b28,[[x+i*.021,.019,.177],[x+i*.024,.047,.146],[x+i*.034,.018,.119]],.006,7);
      }
      shade(meter,0,0,-.029,1.136,1.342,.84,true);
      for(let j=0;j<3;j++) {
        const x=(j-1)*.117;
        bar(geom,iron,[x,1.076,end+.11],[x,.384,end+.11],.026);
        drum(geom,pvc,x,.492,end+.11,.042,.036);
      }
      k.plant(geom,.814,0,end+.387,.86);
      // Door from the courtyard. A chained grille explains the dead end.
      for(let j=-7;j<=7;j++)bar(geom,iron,[j*.15,0,gate],[j*.15,2.88,gate],.018);
      for(let j=0;j<5;j++)plank(geom,iron,0,j*.631,gate,2.38,.055,.053);
      block(geom,0x151e20,0,1.32,gate+1,3,3,.15);
      const exit=group(geom,0,1.678,gate-.048);exit.rotation.y=PI;
      sign(exit,0,0,0,.611,.141,'TUTUP  22.00','#e7dbaa','#663425',{edge:true});
      block(geom,bronze,0,1.229,gate-.041,.086,.109,.039,.011);
      for(let j=0;j<8;j++){
        const q=k.body(geom,new T.TorusGeometry(.029,.006,4,10),iron,(j-4)*.043,1.295+.038*sin(j*.94),gate-.032);
        q.scale.x=1.41;q.rotation.x=(j%2?.96:-.42);
      }

      // Residents sleep behind actual inward-swinging doors. Every plaque,
      // sandal, padlock and scrap keeps the coordinates used by interaction.
      function slippers(x,z,tint,single) {
        for(let j=0;j<(single?1:2);j++){
          const sole=group(geom,x+.067*j,.019,z-.18*j);
          sole.rotation.y=j?1.16:1.81;
          oval(sole,tint,0,0,0,.064,.017,.147);
          for(let side of [-1,1])cord(sole,tin(0xb5b395),[[.051*side,.011,.025],[.036*side,.061,-.054],[0,.025,-.088]],.007);
        }
      }
      // One mould for five residents. The number is sewn on the BACK as
      // promised by the caption. In the beam the same face turns five times.
      const mask=k.visage(scene,'kuntilanak',host.quality!=='detail');
      mask.breath(0,.631,0);
      seal(mask.g,true);mask.g.removeFromParent();
      function tenant(room,index) {
        const person=group(scene),clothes=group(person),skull=mask.g.clone();
        person.add(skull);skull.position.set(0,1.527,0);skull.scale.setScalar(1.129);
        const shirt=twill([0x847c6f,0x835143,0x556362,0x724e56,0x967f69][index%5]);
        const sarong=twill(index%3===1?0x483330:0x2a2a36),hem=twill(0x8c7b6d);
        const skin=mat(0xa29275,'skin'),limbs=[];
        k.drape(clothes,shirt,[[1.423,.088,.079],[1.356,.211,.12],[1.226,.184,.129],
          [1.018,.159,.112],[.897,.169,.119],[.812,.204,.137]],24,.047);
        k.drape(clothes,sarong,[[.877,.167,.117],[.804,.191,.131],[.703,.188,.133],
          [.465,.199,.147],[.283,.201,.159],[.244,.217,.163]],28,.072,9);
        for(let j=0;j<4;j++){
          const y=.279+j*.045;
          k.drape(clothes,j%2?hem:shirt,[[y+.014,.211,.171],[y,.211,.171]],28,.057,9);
        }
        drum(clothes,skin,0,1.436,0,.064,.131);
        for(let j=0;j<5;j++)oval(clothes,0xb2a798,.004,1.246-j*.071,.129-.004*j,.012,.012,.009,6);
        for(let side of [-1,1]) {
          bar(clothes,skin,[side*.094,.417,0],[side*.097,.052,-.019],.052,.041);
          oval(clothes,skin,side*.092,.033,.042,.055,.039,.124);
          const pivot=group(person,side*.183,1.325,.013);
          const sleeve=group(pivot),elbow=group(pivot,0,-.268,0);
          oval(sleeve,shirt,0,0,0,.071,.069,.069);
          k.drape(sleeve,shirt,[[0,.067,.066],[-.092,.068,.063],[-.128,.061,.063],
            [-.151,.071,.067],[-.181,.059,.061],[-.218,.062,.06],[-.24,.058,.056]],14,.024);
          drum(sleeve,hem,0,-.216,0,.063,.009,.064);
          oval(sleeve,skin,0,-.259,0,.046,.051,.046);
          k.drape(elbow,skin,[[.013,.043,.04],[-.054,.046,.044,.003*side],
            [-.103,.04,.039,.004*side],[-.174,.032,.031,.003*side],
            [-.227,.026,.024],[-.247,.026,.023]],12,.006);
          k.hand(elbow,skin,0,-.246,0,-side,.51);
          if(index===2||index===4)for(let i=0;i<3;i++)drum(elbow,bronze,0,-.219-.009*i,0,.034,.005);
          seal(sleeve);seal(elbow,true);limbs.push({pivot,elbow,side});
        }
        // Paper room tag held by two loose black stitches.
        sign(person,0,1.184,-.153,.184,.14,room.num,'#281c16','#c7b18b',{font:'monospace',age:false}).rotation.y=PI;
        for(let i of [-1,1])bar(clothes,0x23201f,[.068*i,1.237,-.161],[.079*i,1.287,-.108],.006);
        seal(clothes);
        return {person,skull,limbs};
      }
      const rooms=doors.map((d,i)=>{
        const xx=d.side*1.112,zz=Z(d.z);
        const wood=timber(new T.Color(d.color).multiplyScalar(1.8).getHex());
        const frame=group(geom,xx,0,zz);frame.rotation.y=-d.side*PI/2;
        block(frame,lime(d.owned?0x52412d:0x241c1b),0,1.207,-.76,1.55,2.53,.157);
        block(frame,0x2d221e,0,.016,-.358,1.54,.024,.754);
        for(const s of [-1,1])block(frame,0x2b2524,s*.463,1.122,-.28,.061,2.334,.626);
        k.arch(frame,0,0,.028,.867,2.105,timber(0x554433));
        const pivot=group(scene,xx,0,zz);pivot.rotation.y=-d.side*PI/2;
        const leaf=group(pivot,-.414,0,.021);
        const obj=k.door(leaf,.414,.045,0,.823,2.023,new T.Color(d.color).multiplyScalar(1.24).getHex());
        block(obj,tin(0x2a2723),0,1.527,.078,.251,.163,.017,.006);
        sign(obj,0,1.524,.091,.227,.143,d.num,d.cursed?'#f8c2a2':'#e4dabe',d.wet?'#233e3e':'#433229',{edge:true,font:'serif'});
        for(const j of [-1,1])oval(obj,bronze,j*.111,1.526,.094,.006,.006,.004);
        if(d.cursed){
          block(obj,iron,.334,.831,.081,.119,.181,.043,.012);
          cord(obj,bronze,[[.299,.806,.128],[.299,.885,.124],[.329,.896,.124],[.36,.861,.124],[.36,.799,.124]],.012);
          block(obj,bronze,.332,.799,.128,.088,.082,.055,.005);
          for(let n=0;n<5;n++)bar(obj,timber(0x2c201a),[.085+n*.011,1.371-r()*.02,.054],[.035+n*.02,1.12-r()*.041,.054],.004,.001,4);
        }
        if(d.sandals)slippers(.82,zz+.206,mat(0x396275,'wet'));
        const glow=new T.MeshBasicMaterial({color:d.owned?0xffce78:0x2a140a});
        block(frame,glow,0,.026,.037,.82,.038,.031);
        shade(frame,0,.014,.113,1.73,.49,.84);
        for(let j=0;j<4;j++)plank(frame,wood,0,2.224+j*.044,.076,.714,.028,.038);
        block(frame,0x171512,0,2.286,.073,.761,.223,.018);
        seal(leaf);
        return {d,leaf,glow,zz,...(!d.owned&&!d.wet?tenant(d,i):{})};
      });
      const papers=scraps.map((s,i)=>{
        const g=group(scene,s.side*1.003,1.335,Z(s.z));
        g.rotation.set(0,-s.side*1.351,[-.113,.121,-.09][i]);
        const sheet=k.painted(142,198,(c,w,h)=>{
          c.fillStyle=i===1?'#dad2b4':'#e7d3a1';c.fillRect(0,0,w,h);
          c.fillStyle=i===1?'#262e26':'#583429';c.font='bold 14px monospace';
          c.fillText(['KAMAR 04','NOTA CUCI','TOKEN PLN'][i],17,24);
          for(let j=0;j<13;j++)c.fillRect(16,36+j*10,49+r()*61,j%2?1:2);
          c.font='italic 15px serif';c.fillText(['Raka','Nadia','Raka'][i],74,182);
        });
        grid(g,sheet,8,12,(u,v)=>[(u-.5)*.162,(.5-v)*.212,.006*sin(v*15)+.017*u*v]);
        block(g,0xb09970,0,.101,.005,.083,.034,.01);
        return {s,g};
      });

      // Moveable clothes rack. The legs scrape the tiled path after the
      // player drags it across to obstruct the pursuit.
      const rack=group(scene,.853,0,Z(2.85)),bars=group(rack);
      const laundry=[];
      for(const j of [-1,1]) {
        bar(bars,iron,[0,.035,.448*j],[0,1.656,.448*j],.02);
        bar(bars,iron,[-.249,.035,.448*j],[.184,.035,.448*j],.021);
        for(const s of [-1,1])oval(bars,0x28251f,[0,.162,-.198][s>0?1:2],.035,.448*j,.046,.039,.021);
      }
      bar(bars,pvc,[0,1.656,-.448],[0,1.656,.448],.022);
      for(let j=0;j<3;j++){
        const cloth=group(rack,0,1.637,.273-j*.285);
        const w=[.59,.363,.492][j],l=[.965,1.193,.766][j];
        cloth.rotation.y=j*.316+.118;
        bar(cloth,pvc,[-w*.49,-.14,0],[w*.49,-.14,0],.014);
        cord(cloth,0x8f8172,[[-w*.49,-.14,0],[0,-.026,0],[w*.49,-.14,0]],.006);
        const fabric=twill([0x844444,0x826745,0xacac9b][j]);
        grid(cloth,fabric,23,14,(u,v)=>[
          (u-.5)*w*(j===1?1:v>.22?.68:.93),-.128-l*v,.023*sin(u*31+v*2.61)+.041*cos(v*4)]);
        fabric.side=T.DoubleSide;
        for(let i of [-1,1])block(cloth,tin(0xb69265),i*.146,-.152,.015,.026,.083,.031);
        laundry.push(seal(cloth));
      }
      seal(bars);
      shade(rack,0,.005,0,.91,1.17,.89);
      slippers(-.683,Z(3.68),mat(0x734735,'wet'),true);

      // Patches of water. The broken reflection slides toward the walker
      // as they duck, using a virtual light source under the tiled floor.
      const tubes=[1.65,3.55].map((z,i)=>{
        z=Z(z);
        const m=new T.MeshBasicMaterial({color:0xb4e5c9});
        plank(geom,iron,0,2.674,z,1.082,.068,.166);
        for(const j of [-1,1]){
          block(geom,pvc,.498*j,2.612,z,.073,.122,.177,.006);
          bar(geom,m,[-.497,2.626,z+j*.043],[.497,2.626,z+j*.043],.022);
          bar(geom,iron,[j*.331,2.654,z],[j*.331,2.799,z],.012);
        }
        const water=k.painted(192,192,(c,w,h)=>{
          for(let n=0;n<84;n++){
            const v=(r()-.5)*2,dist=1-v*v;
            const len=(.02+r()*.48)*dist;
            c.fillStyle='rgba(210,255,228,'+(.16+.79*dist*r())+')';
            c.fillRect((.24+r()*.52-len*.5)*w,(v+1)*h/2,len*w,.5+r()*2.8);
          }
        },{lit:false,opacity:.43});
        water.blending=T.AdditiveBlending;
        const reflection=panel(scene,water,0,.005,z,.87,.48);reflection.rotation.x=-PI/2;
        const gleam=halo(scene,0x8dffd2,0,2.52,z,2.17,.75);gleam.scale.y=.71;
        const source=key(scene,i?0x9ccbd5:0xc9e3ae,0,2.388,z,3.7,5.32);
        return {source,m,gleam,reflection,z};
      });
      for(const depth of [3.68,4.52]){
        const z=Z(depth);
        for(let j=0;j<19;j++){
          const stain=oval(geom,mat(0x435257,'wet'),-.653+r()*.44,.001,z+(r()-.5)*.766,.028+r()*.13,.003,.034+r()*.19);
          stain.rotation.y=r()*3;
        }
      }
      const prints=[];
      for(let j=0;j<12;j++){
        const side=j%2?-1:1;
        const wet=group(scene,-.313+.176*side,.003,Z(2.16+.235*j));
        wet.rotation.y=side*.132;
        const varnish=mat(0x273639,'wet');
        oval(wet,varnish,0,0,-.059,.033,.004,.043);
        oval(wet,varnish,side*.018,0,0,.021,.004,.059);
        oval(wet,varnish,0,0,.061,.051,.004,.041);
        for(let n=0;n<5;n++)oval(wet,varnish,(n-2)*.021*side,0,.129-.006*n,.014-.001*n,.004,.017,7);
        prints.push(seal(wet));
      }
      const token=group(),ribbon=group(token);
      drum(token,tin(0xd09839),0,0,0,.041,.009,.041,18);
      drum(token,lit(0xe8c46e),0,0,0,.036,.011,.036,18);
      for(let j of [-1,1])plank(ribbon,twill(0x943227),0,.008*j,.007,.09,.002,.022);
      for(let i=0;i<11;i++)block(ribbon,twill(0x983a2a),i*.012+.051,.012*sin(i*.5),0,.012,.002,.023);
      const glint=halo(token,0xf2bb60,0,.036,0,.36,.77);
      seal(ribbon);
      const falseShape=group();
      oval(falseShape,0x0d0c10,0,1.543,.044,.118,.155,.143);
      k.drape(falseShape,0x0d0c10,[[1.62,.089,.073],[1.349,.225,.109],[.19,.173,.148],[.024,.243,.138]],17);
      seal(falseShape);
      const ghosts={pocong:k.person(scene,'pocong'),kuntilanak:k.person(scene,'kuntilanak',{suit:0xb7af9f})};
      const contact=shade(scene,0,.009,0,.822,1.178,.88);
      const ambient=k.wash(0xadb9c6,0x6b786f,.43);
      const boiler=key(scene,0xff7034,-.783,.147,Z(.34),.4,2.08);
      const ghostGlow=key(scene,0x84a2c7,0,1.632,Z(2.15),.21,1.34);
      const flash=cone(0xffe7bc,14,8,.507,.783);
      const mist=k.ash(scene,105,2.442,2.7,9.3,0xe8e4c5,.016,.32);
      seal(geom);
      k.shadows(flash);

      function setMeter(s,t,low){
        const next=max(0,s.kwh).toFixed(1);
        if(digits!==next){
          digits=next;
          const c=lcdCtx;
          c.fillStyle=s.powerOut?'#281914':s.kwh<16?'#d0804b':'#93b87c';c.fillRect(0,0,256,96);
          c.fillStyle=s.powerOut?'#b75540':'#1a2c21';
          c.font='bold 65px monospace';c.fillText(next,11,72);
          c.font='bold 21px monospace';c.fillText('kWh',192,67);
          lcd.map.needsUpdate=true;
        }
        const on=low||s.tripNeedReturn||Math.floor(t*(s.kwh<20?3.2:1.7))%2;
        lamp.color.set(s.tripNeedReturn?0x89ff83:on?0xff4924:0x59110a);
        light.material.color.copy(lamp.color);light.visible=!!on;
        for(let j=0;j<4;j++)levers[j].rotation.x=(s.mcb[j]?-.69:.69);
      }

      function haunt(s,t,still,camZ) {
        const st=s.stalker,fake=s.fakeout,c=s.coins;
        falseShape.visible=!!fake.active;
        if(fake.active)falseShape.position.set(fake.xOff*1.63,.005,Z(fake.depth));
        token.visible=c?.remaining>0&&c.castAt!==undefined;
        if(token.visible){
          const age=s.time-c.castAt;
          const u=still?1:c.learned?sin(min(1,age/1.1)*PI):min(1,age/.88);
          const h=u<.54?sin(u*PI/.54)*.93:abs(sin((u-.54)*PI/.23))*.37*(1-u);
          token.position.set(.212+.146*sin(u*5),.01+h+(1-u)*.092,Z(mix(c.castFrom,c.target,u)));
          token.rotation.set(sin(u*22)*(1-u),u*14,u*5*PI);
          ribbon.visible=!!c.wrapped;
          glint.material.opacity=.47+.29*sin(t*16);
        }
        const lunge=s.phase==='dread';
        const active=lunge||st.state!=='dormant';
        const g=ghosts[lunge?s.scareArchetype:st.archetype]||ghosts.pocong;
        for(const ghost of Object.values(ghosts))ghost.g.visible=active&&ghost===g;
        ghostGlow.intensity=0;contact.visible=active;
        if(!active)return;
        const glare=lunge?1:clamp(st.glareTime/(s.nightmare?1.25:1.55));
        const emerging=lunge?0:st.state==='door_peek'?1:clamp(st.emerging||0);
        const step=(st.travel||0)*PI/.31;
        const movement=still?0:st.motion||0,retreat=st.state==='retreating';
        const z=lunge?camZ-s.facing*(still?.88:.64+s.dreadTimer*2.4):Z(st.depth),diff=camZ-z,dir=diff>0?1:-1;
        const passing=!lunge&&st.state==='passing';
        // Once it commits to the pass it keeps its direction even after
        // crossing the player. A feint turns only the neck at first.
        const walkDir=passing&&st.passFrom!==undefined?Math.sign(st.passFrom-st.passTo):
          !lunge&&retreat&&!st.waitForHandle?-dir:dir;
        const sneak=abs(diff)<.86?1-smooth(.04,.86,abs(diff)):0;
        const x=lunge?0:mix(st.sideOffset*2.08+(passing?0:sneak*(st.sideOffset<0?-.31:.31)),-1.005,emerging);
        const twist=retreat&&s.pursuit?.feint?smooth(3,1.5,st.timer):0;
        const snap=smooth(.46,.57,glare);
        g.g.position.set(x,.012,z);
        g.g.rotation.y=(walkDir===-1?PI:0)+emerging*.81*dir+twist*.82;
        g.pose(t,{still,step,stride:movement,turn:-emerging*.46*dir+twist*1.31,
          tilt:.224+glare*.239-snap*.59-(passing?st.sideOffset*1.15:emerging*.44*dir),
          pitch:.139-.2*snap+s.crouchAmt*.216,lean:glare*.121,
          reachL:glare*.76+(passing?.38:0),reachR:glare*.49+emerging*.43,
          alarm:.11+.84*glare,sway:emerging*.174*dir,gaze:clamp(-dir*x,-1,1)});
        ghostGlow.position.set(x+.223,1.565,z+dir*.46);
        ghostGlow.intensity=.126+.26*glare;
        contact.position.set(x,.009,z);
      }

      function render(s,f){
        const still=f.reducedMotion,t=still?0:s.time;
        const weight=still?0:(s.strideWeight||0)*(1-s.crouchAmt);
        const step=s.walkPhase;
        const x=.044*sin(step-.23)*weight+.004*sin(t*1.7);
        const y=1.454-.534*smooth(0,1,s.crouchAmt)+(.032*cos(step*2)+.005*cos(step*4))*weight+.009*sin(t*1.24);
        const z=max(end+1.43,Z(s.depth));
        // The entrance gate is a dead end. During the return leg, guide
        // the eye toward the unlocked door instead of the grille.
        const home=s.facing<0&&s.tripNeedReturn&&s.phase!=='dread'?smooth(1.39,.61,s.depth):0;
        const yaw=(s.facing===1?0:PI)+(still?0:PI*s.turnAnim)+(s.aimX-.5)*.44+
          home*Math.atan2(1.104,z*-1+Z(.35));
        const h=sin(yaw),a=cos(yaw),angle=(s.aimY-.48)*.336;
        const fov=mix(78,65,smooth(.6,1.52,f.aspect));
        const tan=Math.tan(fov*PI/360);
        const twitch=still?0:.012*(s.panic||0);
        const bx=(s.aimX-.5)*tan*min(1.8,f.aspect)*1.66+twitch*sin(t*28);
        const by=(s.aimY-.5)*tan*1.66+twitch*cos(t*27);
        const power=s.fluoPower*(f.lowFlash?.94:s.fluoFlicker);
        const crowd=s.procession||{open:0,turn:0};
        const thunder=f.lowFlash?0:s.lightning,dawn=s.dawnAmt||0;
        const dark=(s.darkBlind||0)*(1-crowd.open);
        k.cameraView(f,x,y,z,x+h,y-.066-angle,z-a,fov,-.013*weight*sin(step)+twitch*sin(t*5));
        aim(flash,x-.104*a,y-.175,z-.084*h,x+3.4*(h+a*bx),y-.215-3.4*(by+angle),z+3.4*(-a+h*bx));
        flash.intensity=s.torchOn&&!s.crouched?mix(3.2,18,smooth(.58,2.24,s.facing>0?z-end:gate-z))*(1-.13*s.panic):0;
        if(s.phase==='dread')flash.intensity=1.96+s.dreadTimer*8;
        else if(s.stalker.state!=='dormant'&&(s.stalker.depth-s.depth)*s.facing>0)
          flash.intensity*=mix(.108,1,smooth(.41,1.44,abs(s.stalker.depth-s.depth)));
        ambient.intensity=.245+.285*power+.438*crowd.open+1.01*thunder+1.26*dawn;
        boiler.intensity=s.tripNeedReturn?.69:.11;
        pane.color.setRGB(.052+.54*thunder+.47*dawn,.074+.62*thunder+.48*dawn,.118+.88*thunder+.37*dawn);
        shower(t);
        mist.position.set(.12*cos(t*.43),1.325+.142*sin(t*.5),mid+.315*sin(t*.21));
        for(const o of tubes){
          const p=power+.185*crowd.open;
          o.source.intensity=p*6.21;
          o.m.color.setRGB(.039+1.09*p,.049+1.29*p,.051+.932*p);
          o.gleam.material.opacity=p*.72;
          o.reflection.position.z=mix(z,o.z,y/(y+2.62));
          o.reflection.material.opacity=.28*p;
        }
        for(const room of rooms){
          const {d,leaf,glow,zz,person,skull}=room;
          const amount=max(d.cursed?s.stalker.door05Crack:0,person?crowd.open:0);
          leaf.rotation.y=amount*1.33+(d.cursed&&!still?.009*sin(t*3):0);
          glow.color.set(d.owned?(s.tripNeedReturn?0xffce78:0x6f4132):amount>.3?0x99613e:0x2a1817);
          if(person){
            person.visible=crowd.open>.06;
            if(person.visible){
              const n=clamp((crowd.turn-.015*d.z)*1.09);
              person.position.set(d.side*mix(1.363,.791,crowd.open),0,zz);
              const towards=Math.atan2(-person.position.x,z-zz);
              const pulse=still?0:sin(t*2.12+d.z*3);
              const twist=smooth(.336,.89,n),fear=smooth(.426,1,n);
              person.rotation.y=towards+(1-n*.566)*PI*d.side;
              skull.rotation.set(.219-n*.28+.021*pulse,-twist*.438*PI*d.side,
                d.side*(.079+.312*fear)+.03*pulse);
              for(const {pivot,elbow,side} of room.limbs){
                const high=side===d.side?1:.63;
                pivot.rotation.set(-.117-fear*.452*high,side*.193,side*(.143+.047*pulse+.161*fear));
                elbow.rotation.set(-.028-high*twist*1.956,-.119*side,side*.092);
              }
            }
          }
        }
        for(const item of papers)item.g.visible=!s.loreFound[item.s.id];
        for(let j=0;j<prints.length;j++)prints[j].visible=j<4+s.tripStage*2;
        const ai=s.pursuit;
        for(let i=0;i<grate.length;i++)grate[i].rotation.z=(.007+.017*(ai?.rattle||0))*(still?0:sin(t*11+i+(ai?.rhythm||0)));
        const across=ai?.rack?1:0;
        rack.position.x+=(mix(.853,.104,across)-rack.position.x)*(still?1:min(1,f.dt*9));
        rack.rotation.y=(.853-rack.position.x)*1.69;
        for(let i=0;i<laundry.length;i++)laundry[i].rotation.z=still?0:(.075+(ai?.flank>0?.318:0))*sin(t*3+i*.7);
        setMeter(s,s.time,f.lowFlash);
        haunt(s,t,still,z);
        return k.draw(f,{strength:1.41,tint:[.939,.991,1.017],panic:s.phase==='dread'?1:s.panic,blind:dark,
          flash:thunder*.29,grain:.025,fringe:s.panic*.54,iris:.126*s.crouchAmt,mist:.11+.26*dawn});
      }
      return {scene,render,dispose:k.dispose};
    }});
  };
})(window);
