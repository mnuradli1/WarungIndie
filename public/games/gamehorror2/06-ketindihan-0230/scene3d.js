/* Kamar Nenek. All measurements are metres, +Z toward the pillows. */
(function (W) {
  'use strict';
  if (!W.NightStage || !W.NightTunnels) return;
  W.KetindihanStage=W.NightStage.create({build});

  function build(api) {
    const k=W.NightTunnels.forge(api);
    const {T,scene,renderer,box,pane,mesh,group,rod,link,wire,oval,finish,unlit,texture,
      surface,pack,pool,glow,random,clamp}=k;
    const {cos,sin,abs,exp,PI}=Math,r=random(372);
    const glass=k.glass(240,380);
    const camera=new T.PerspectiveCamera(67,1,.024,19);
    scene.background=new T.Color('#050608');
    scene.fog=new T.FogExp2('#141820',.075);
    k.air('#95aace','#746060',.83);
    k.key('#abc5f6',.4,-2,3,1);
    const moon=k.lamp('#8dc7ff',4.6,-1.68,1.72,-2.38,4.75);
    const hall=k.lamp('#ff9947',8.3,.33,1.86,-4.57,4.6);
    const red=k.lamp('#ff3838',.21,1.29,1.06,-1.04,1.4);
    const bedLamp=k.lamp('#f9c697',.53,.42,1.43,.98,1.6);
    const house=group(scene);
    const plaster=finish('#8b8972','plaster',66,2,2);
    const stain=finish('#544c46','plaster',825,1,2);
    const wood=finish('#67432f','wood',57);
    const ebony=finish('#3c2822','wood',21);
    const brass=finish('#a88a56','steel',785);
    const fabric=finish('#9c9c97','linen',342);
    const bone='#d8bf86',iron='#36332f';
    // Frame a real hallway. A silhouette can walk past the jamb without clipping.
    box(house,plaster,0,2.81,-3.54,5.72,1,.1);
    box(house,wood,0,2.33,-3.43,5.65,.07,.09);
    for(const side of [-1,1]) {
      box(house,plaster,1.685*side,1.16,-3.54,2.26,2.32,.1);
      box(house,plaster,2.79*side,1.57,-.77,.14,3.16,5.5);
      box(house,stain,.82*side,1.16,-5.56,.08,2.32,4);
      box(house,wood,side*.577,1.16,-3.49,.094,2.32,.23);
      for(let i=0;i<6;i++)box(house,ebony,side*2.7,.66,-3+i*.86,.09,1.34,.052);
      box(house,ebony,side*2.7,1.32,-.82,.13,.08,5.58);
      box(house,ebony,side*2.7,3.06,-.82,.26,.23,5.58);
    }
    box(house,stain,0,1.26,-7.5,1.72,2.52,.08);
    box(house,'#392b21',0,2.34,-5.5,1.67,.08,3.95);
    box(house,'#573e25',0,.01,-5.5,1.67,.04,3.95);
    box(house,ebony,.41,1.147,-3.74,.385,2.29,.045).rotation.y=-.93;
    oval(house,brass,.245,1.138,-3.868,.043,.043,.047);
    const halogen=unlit('#fff6ae');
    box(house,halogen,0,2.303,-4.7,.34,.04,.09);
    const hallBloom=glow(scene,'#ffb85a',0,2.232,-4.38,1.5,1.45,.29);
    for(let j=0;j<10;j++) {
      box(house,j%3?'#473d34':'#3b3025',0,.0,-3.2+j*.56,5.58,.02,.553);
      box(house,wood,0,3.17,-3.2+j*.56,5.58,.075,.549);
      if(j%2===0)box(house,ebony,0,3.06,-3.2+j*.56,5.65,.16,.114);
    }
    // Ventilation blocks above the door, shadows at the foot of the wall.
    for(let n=-5;n<=5;n++) {
      box(house,'#171619',n*.155,2.616,-3.479,.125,.183,.063);
      for(const a of [-1,1])box(house,'#938674',n*.155,2.616,-3.435,.016,.212,.026).rotation.z=a*.55;
    }
    pool(scene,'#000000',0,.028,-3.04,6,1.08,.94);
    pool(scene,'#000103',.1,.03,-.38,3.61,4.35,.9);

    // Behind the glass. Each raindrop moves only on the window plane.
    const west=group(house,-1.995,1.569,-3.35);
    const rainCanvas=surface(192,256,(g,w,h,q)=>{
      const haze=g.createLinearGradient(0,0,0,h);
      haze.addColorStop(0,'#263843');haze.addColorStop(.45,'#719ab9');haze.addColorStop(1,'#28424b');
      g.fillStyle=haze;g.fillRect(0,0,w,h);
      for(let i=0;i<80;i++) {
        g.strokeStyle=i%2?'#d6eaf633':'#101e2f1f';g.lineWidth=q()*2.6;
        g.beginPath();let x=q()*w;
        for(let y=0;y<h;y+=12)g.lineTo(x+=q()*4-2,y);
        g.stroke();
      }
    });
    const weather=texture(rainCanvas);
    pane(west,unlit('#ffffff',{map:weather}),0,0,0,1.32,1.53);
    const wet=surface(128,256,(g,w,h,q)=>{
      for(let i=0;i<270;i++){
        g.fillStyle=i%2?'#afced764':'#ebf8fa52';g.fillRect(q()*w,q()*h,.55+q()*.92,q()**3*19+1);
      }
    });
    const drizzle=texture(wet,2,1);drizzle.wrapT=T.RepeatWrapping;
    pane(west,unlit('#d5edff',{map:drizzle,transparent:true,depthWrite:false}),0,0,.047,1.32,1.53);
    for(let s=-1;s<=1;s++)box(west,wood,s*.646,0,.06,.052,1.61,.135);
    for(let s of [-1,1])box(west,wood,0,s*.78,.076,1.39,.055,.182);
    for(let i=0;i<10;i++)box(west,'#342f2a',0,-.695+i*.155,.098,1.31,.027,.144).rotation.x=-.43;
    rod(west,brass,0,.96,.09,.025,1.57).rotation.z=PI/2;
    const curtain=finish('#77888d','linen',236,1,2);
    for(let i=0;i<2;i++){
      const hem=new T.PlaneGeometry(.46,1.97,20,10),v=hem.attributes.position;
      for(let j=0;j<v.count;j++){
        const y=v.getY(j),x=v.getX(j);
        v.setXYZ(j,x+(i?1:-1)*(.143*cos(y*2.4)+.013*sin(x*35)),y,.072*sin(x*47)+.055*cos(y*2.43));
      }
      hem.computeVertexNormals();mesh(west,hem,curtain,(i?1:-1)*.51,-.065,.21);
      wire(west,'#895030',[[i?.712:-.712,.06,.22],[i?.62:-.62,.008,.395],[i?.45:-.45,.046,.2]],.015);
      for(let j=0;j<4;j++)rod(west,'#9a9068',(i?1:-1)*(.23+j*.113),.945,.143,.024,.095);
    }
    const apparition=W.HorrorArtisanal?.bakePortrait('kuntilanak',1,{w:144,h:180});
    const stalker=group(scene,-2.18,1.51,-3.321);
    oval(stalker,'#181719',0,-.28,0,.292,.446,.009);
    if(apparition)pane(stalker,unlit('#c5d9e0',{map:texture(apparition),transparent:true,alphaTest:.19}),0,.094,.014,.54,.67);
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=s*(.265+.026*i);
      link(stalker,'#b9b2a3',[x*.89,-.281,.025],[x,-.075-.009*(i-2)**2,.034],.016,.01);
      oval(stalker,'#452e24',x,-.08-.009*(i-2)**2,.037,.012,.024,.008,true);
    }
    pack(stalker);
    const smears=surface(144,144,(g,w,h,q)=>{
      const mist=g.createRadialGradient(74,70,7,74,70,70);
      mist.addColorStop(0,'#c2dacfdf');mist.addColorStop(1,'#77919900');g.fillStyle=mist;g.fillRect(0,0,w,h);
      for(let i=-2;i<=2;i++){
        let x=72+i*13;g.lineWidth=3;g.strokeStyle='#1f2427ae';g.beginPath();
        g.moveTo(x,28+q()*14);g.bezierCurveTo(x+6,54,x+5,77,x-7,92+q()*24);g.stroke();
      }
    });
    const imitation=pane(scene,unlit('#fff',{map:texture(smears),transparent:true,depthWrite:false}),0,0,0,.63,.63);
    const watchGlow=glow(scene,'#87cdff',-1.77,1.62,-3.052,2.57,2.72,.17);

    // Reality test. Both photographic prints hang to the left of the bed.
    const face=W.HorrorArtisanal?.bakePortrait('old_woman',0,{w:105,h:138});
    const print=surface(128,159,(g,w,h,q)=>{
      g.fillStyle='#c7ad82';g.fillRect(0,0,w,h);
      g.fillStyle='#574636';g.fillRect(7,7,w-14,h-14);
      if(face)g.drawImage(face,12,16,105,138);
      g.fillStyle='#151519';g.rotate(-.76);g.fillRect(-85,29,151,13);g.rotate(.76);
      for(let j=0;j<33;j++){
        g.strokeStyle=j%2?'#bfa680ce':'#e6dbc14e';g.beginPath();
        const x=42+q()*37;g.moveTo(x,47+q()*28);g.lineTo(x+13,99+q()*14);g.stroke();
      }
    });
    const album=unlit('#b4bac4',{map:texture(print)});
    const portraits=[1.84,1.157].map((y,i)=>{
      let p=group(scene,-.944,y,-3.38);
      wire(p,'#4e3827',[[-.165,.195,-.04],[0,.368,-.07],[.165,.195,-.04]],.007);
      oval(p,brass,0,.366,-.054,.02,.019,.014,true);
      box(p,wood,0,0,0,.428,.523,.08);box(p,brass,0,0,.046,.381,.48,.017);
      pane(p,album,0,0,.06,.34,.428);
      p.rotation.z=i?.088:-.05;return p;
    });
    // Teak cupboard with a real hinged door.
    const wardrobe=group(house,1.69,1.177,-2.78);
    box(wardrobe,'#190f0e',0,0,-.237,1.57,2.297,.316);
    box(wardrobe,'#050509',0,.02,.058,1.45,2.06,.329);
    for(const side of [-1,1]){
      box(wardrobe,wood,side*.745,0,0,.086,2.24,.901);
      box(wardrobe,wood,0,side*1.051,.016,1.662,.09,.924);
      box(wardrobe,brass,0,side*.997,.471,1.546,.014,.032);
      for(let j=-1;j<=1;j++)box(wardrobe,brass,side*.673,j*.749,.489,.042,.104,.03);
    }
    const doors=[-1,1].map(s=>{
      const p=group(scene,1.69+s*.697,1.177,-2.352);
      p.rotation.y=s*.033;
      box(p,wood,-s*.34,0,0,.684,1.945,.079);
      for(let i=0;i<2;i++){
        let y=i?.298:-.679,h=i?1.206:.456;
        box(p,ebony,-s*.34,y,.055,.541,h,.026);
        box(p,wood,-s*.34,y,.066,.484,h-.088,.028);
      }
      for(let i=0;i<13;i++)box(p,'#2e211b',-s*.339,.74-i*.03,.082,.416,.011,.012);
      rod(p,brass,-s*.586,-.072,.137,.016,.226);
      for(let y of [.038,-.184])box(p,brass,-s*.586,y,.095,.026,.037,.112);
      oval(p,'#0e0a09',-s*.587,-.27,.056,.015,.032,.009);
      pack(p);return p;
    });
    const fingers=group(scene,1.653,1.55,-2.289);
    for(let i=-2;i<=1;i++){
      let y=i*.039,x=.084-.011*i*i;
      wire(fingers,'#b5a289',[[.02,y,-.15],[.025,y,-.02],[-x/2,y,.03],[-x,y-.007,.025]],.013);
      oval(fingers,'#4d352a',-x,y,.033,.017,.009,.005,true);
    }
    oval(fingers,'#352522',.046,.207,-.12,.09,.054,.036);
    oval(fingers,unlit('#d7c59d'),.046,.207,-.088,.04,.015,.029);
    oval(fingers,'#130508',.041,.207,-.057,.013,.025,.015);
    pack(fingers);
    // Alarm. The seven-segment clock is a physical object and a puzzle clue.
    const table=group(house,1.246,.413,-1.43);table.rotation.y=-.34;
    box(table,ebony,0,0,0,.762,.79,.71);
    box(table,wood,0,.419,0,.842,.054,.76);
    for(let i=0;i<3;i++){
      let y=-.235+i*.235;
      box(table,wood,0,y,.356,.674,.205,.047);
      oval(table,brass,0,y,.401,.054,.025,.03,true);
    }
    rod(table,'#67685f',.236,.559,.155,.054,.215,.061);
    rod(table,'#271c18',.236,.58,.15,.044,.183,.053);
    for(let i=0;i<3;i++)box(table,['#6f4130',bone,'#526050'][i],.005,.468+i*.04,-.048,.36,.037,.41).rotation.y=-i*.064;
    box(table,'#231f21',0,.688,.014,.463,.206,.153);
    box(table,'#71645a',0,.792,.014,.158,.019,.085);
    box(table,'#131014',0,.681,.1,.43,.176,.018);
    const digits=surface(256,88);
    const dtex=texture(digits);
    pane(table,unlit('#ffffff',{map:dtex}),0,.682,.114,.398,.152);
    const lampGlow=glow(table,'#ff2936',0,.685,.143,.49,.27,.24);
    let oldTime='';
    function clock(value){
      if(oldTime===value)return;
      oldTime=value;
      const g=digits.getContext('2d');
      g.fillStyle='#160e11';g.fillRect(0,0,256,88);
      g.translate(11,6);g.fillStyle='#ff5c44';g.shadowBlur=10;g.shadowColor='#ff1206';
      for(const c of String(value)){
        if(c===':'){g.fillRect(3,19,8,8);g.fillRect(3,51,8,8);g.translate(22,0);continue}
        const lit=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][c]||'g';
        for(const [a,x,y,hor] of [['a',6,0,1],['b',38,6],['c',38,41],['d',6,69,1],['e',0,41],['f',0,6],['g',6,34,1]]){
          g.fillStyle=lit.includes(a)?'#ff6048':'#33191b';g.fillRect(x,y,hor?31:6,hor?6:28);
        }
        g.translate(53,0);
      }
      g.setTransform(1,0,0,1,0,0);dtex.needsUpdate=true;
    }

    // Ceiling fan spins about its spindle. Positive fan angle moves to the right
    // at the far edge of the disk when seen from below.
    rod(house,iron,0,2.791,-2.042,.03,.557);
    rod(house,'#977650',0,2.995,-2.042,.062,.181,.13);
    const fan=group(scene,0,2.508,-2.042);
    rod(fan,iron,0,0,0,.162,.13,.139,20);
    rod(fan,brass,0,-.067,0,.118,.026,.126,20);
    oval(fan,bone,0,-.113,0,.098,.043,.098);
    for(let i=0;i<3;i++){
      let arm=group(fan);arm.rotation.y=i*PI*2/3;
      box(arm,'#373431',.574,0,0,.817,.034,.164).rotation.x=.123;
      box(arm,'#635643',.927,-.019,0,.04,.024,.164).rotation.x=.123;
      box(arm,'#a7895a',.19,.008,0,.228,.044,.079);
      for(let s of [-1,1])oval(arm,'#d8bb85',.233,-.016,s*.028,.011,.005,.011,true);
    }
    pack(fan);
    const bobbin=group(scene,-.754,2.968,-1.248);
    const thread=rod(bobbin,'#b7322a',0,-.75,0,.0045,1.5);
    const spool=group(bobbin,0,-1.516,0);
    rod(spool,wood,0,-.072,0,.033,.136);
    for(let tip of [0,-.141])rod(spool,brass,0,tip,0,.057,.018);
    const coils=rod(spool,'#9a1a12',0,-.072,0,.042,.108,.042,16);
    wire(spool,'#b12516',[[.04,-.102,0],[.062,-.172,.01],[.011,-.22,.02],[.026,-.31,.026]],.004);
    // A stopped pendulum is another tell when the room falls silent.
    const pendulumCase=group(house,.796,1.832,-3.2);
    box(pendulumCase,wood,0,-.055,0,.294,.768,.19);
    box(pendulumCase,'#141619',0,-.209,.119,.235,.385,.071);
    for(let i=0;i<2;i++)box(pendulumCase,brass,0,-.445+i*.748,.05,.331,.035,.22);
    rod(pendulumCase,brass,0,.147,.157,.137,.049,.137,20).rotation.x=PI/2;
    rod(pendulumCase,'#c1b294',0,.147,.186,.117,.016,.117,20).rotation.x=PI/2;
    for(let i=0;i<12;i++)box(pendulumCase,'#3f3726',sin(i*PI/6)*.097,.147+cos(i*PI/6)*.097,.195,.009,.022,.013).rotation.z=-i*PI/6;
    box(pendulumCase,'#191616',0,.101,.199,.015,.096,.009);
    box(pendulumCase,'#191616',.031,.155,.201,.076,.015,.01).rotation.z=.271;
    const pendulum=group(scene,.796,1.796,-3.032);
    rod(pendulum,'#b09665',0,-.149,0,.007,.28);
    oval(pendulum,brass,0,-.282,0,.046,.048,.019);
    // Slatted teak canopy, nightstand clutter and curtain shadows.
    for(const s of [-1,1]){
      box(house,wood,s*.788,.351,-.153,.08,.241,2.72);
      for(let z of [-1.572,1.37]){
        rod(house,ebony,.791*s,.352,z,.046,.78,.057);
        oval(house,brass,.791*s,.781,z,.072,.085,.071);
      }
      wire(house,'#171315',[[s*2.712,2.928,-3.34],[s*2.29,2.746,-3.38],[s*.614,2.826,-3.39],[0,2.907,-3.39]],.012);
      for(let i=0;i<4;i++){
        box(house,'#523824',s*2.38,.082+i*.085,-1.82,.418,.071,.441).rotation.y=i*.35;
        box(house,'#ab9a6c',s*2.38,.082+i*.085,-1.81,.395,.045,.44).rotation.y=i*.35;
      }
    }
    box(house,fabric,0,.394,-.078,1.546,.269,2.786);
    const pegs=group(house,2.48,1.725,-.422);
    box(pegs,wood,.17,0,0,.132,.176,1.198);
    for(let i=-2;i<=2;i++){
      rod(pegs,brass,.069,0,.232*i,.017,.123).rotation.z=PI/2;
      oval(pegs,brass,-.005,0,.232*i,.026,.026,.026,true);
      if(i%2)rod(pegs,fabric,0,-.377,.232*i,.176,.682,.029).rotation.x=i*.167;
    }
    const leaves=group(house,-2.39,.459,-1.636);
    rod(leaves,'#63503e',0,-.184,0,.147,.39,.214);
    rod(leaves,'#362b21',0,.011,0,.209,.03);
    for(let i=0;i<19;i++){
      let s=r()*PI*2,y=r()*.6+.3,x=(.42+r()*.28)*cos(s),z=.44*sin(s);
      let end=[x*.6,y*.78,z*.58];
      link(leaves,'#414531',[0,0,0],end,.01);
      let o=oval(leaves,i%2?'#3c513e':'#304136',...end,.08,.28,.041,true);
      o.rotation.set(z*2,s,-x*1.38);
    }
    pack(house);
    // The quilt is one continuous deformed mesh. Keep the body outline fixed,
    // depress the surface under each planted hand and compress it on exhale.
    const quilt=new T.PlaneGeometry(1.79,2.906,57,72);
    quilt.rotateX(-PI/2);
    const position=quilt.attributes.position,base=new Float32Array(position.count),cols=[];
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i);
      const knee=.14*exp(-((abs(x)-.182)**2*51+(z+.241)**2*4.18));
      const foot=.09*exp(-((abs(x)-.186)**2*39+(z+1.147)**2*22));
      const torso=.146*exp(-(x*x*12+(z-.75)**2*3));
      const crease=.028*sin(x*32+z*4.6+2*sin(z*4.8+x*7))+.014*cos(x*57-z*17)*sin(z*3.9)+.009*sin(33*z+x*12);
      const roll=.28*clamp((abs(x)-.734)*6)**2+.22*clamp((-z-1.274)*5.5)**2;
      const rest=exp(-((x+.135)**2*36+(z-.724)**2*28));
      base[i]=.598+knee+foot+torso+crease*(1-.93*rest)-roll-.068*rest;
      const band=sin((x*.67-z)*15+crease*5);
      let shade=.48+.38*clamp(5*(band-.31));
      if(abs(z+1.12)<.079||abs(z+.983)<.016||abs(z-.625)<.052)shade*=.51;
      cols.push(shade*.72,shade*.86,shade);
    }
    quilt.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    const sheet=finish('#abb6c3','linen',84,3,5,{vertexColors:true});
    mesh(scene,quilt,sheet,0,0,0);
    const pressure=pool(scene,'#020006',0,.777,-.71,1.33,1.63,.76);
    let previousSag=-2,lastCloth=-5;
    function wrinkle(t,sag,contact,phase){
      if(t-lastCloth<1/23&&t>=lastCloth&&abs(previousSag-sag)<.023)return;
      lastCloth=t;previousSag=sag;
      let breath=.014*sin(t*1.69);
      for(let i=0;i<base.length;i++){
        const x=position.getX(i),z=position.getZ(i);
        const dz=z-contact-Math.sign(x)*.109*cos(phase);
        const pinch=sag*exp(-((abs(x)-.328)**2*55+dz*dz*21));
        position.setY(i,base[i]+breath*clamp(z+.29)-pinch*.142-sag*.034);
      }
      position.needsUpdate=true;quilt.computeVertexNormals();
    }
    // The only hand that can still move.
    const hand=group(scene,-.109,.746,.762);
    const skin='#b59580';
    const blood=pool(scene,'#180905',-.112,.715,.748,.25,.42,.74);
    const pulse=new T.MeshBasicMaterial({color:'#fbd396',opacity:0,transparent:true,depthWrite:false});
    const nerve=mesh(hand,new T.RingGeometry(.955,1,32),pulse,.019,.033,-.091);
    oval(hand,skin,0,0,0,.049,.024,.078);
    link(hand,skin,[0,0,.045],[-.062,-.057,.231],.034,.047);
    link(hand,fabric,[-.024,-.015,.108],[-.117,-.082,.324],.064,.076);
    const tips=[];
    for(let i=-2;i<=2;i++){
      let x=i*.019,thumb=i===2,L=thumb?.057:.092-abs(i)*.01;
      const digit=group(hand,x,0,thumb?-.012:-.045);
      digit.rotation.y=-i*(thumb?.39:.083);
      link(digit,skin,[0,0,0],[0,.009,-L*.58],.012,.01);
      link(digit,skin,[0,.009,-L*.58],[0,0,-L],.01,.008);
      oval(digit,'#d0b39a',0,.008,-L*.9,.0063,.004,.01,true);
      tips.push(digit);
    }
    hand.rotation.y=-.105;
    // An afterimage remains at the threshold as the visitor reaches the chest.
    const second=group(scene,0,.13,-4.13);
    oval(second,'#121214',0,1.39,0,.147,.195,.139,true);
    rod(second,'#101015',0,.64,0,.21,1.206,.26);
    for(const s of [-1,1])link(second,'#101015',[0,1.27,0],[s*.372,.509,0],.112,.058);
    pack(second);
    const hag=W.NightTunnels.visitor(k,scene,'old_woman','#715d59');
    // Bring the warning hand to the mouth on either side of the head tilt.
    // All vectors are in chest space so it also works as she climbs.
    const down=new T.Vector3(0,-1,0),goal=new T.Vector3(),reachAxis=new T.Vector3();
    const hinge=new T.Vector3(),bias=new T.Vector3(),a=new T.Quaternion(),b=new T.Quaternion();
    const raised=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),PI);
    function hushHand({shoulder,elbow,wrist},amount){
      hag.neck.updateMatrix();hag.scalp.updateMatrix();
      goal.set(.013,-.178,.198).applyMatrix4(hag.scalp.matrix).applyMatrix4(hag.neck.matrix);
      reachAxis.copy(goal).sub(shoulder.position);
      const span=reachAxis.length();reachAxis.normalize();
      bias.set(-.69,-.67,.93);
      bias.addScaledVector(reachAxis,-bias.dot(reachAxis)).normalize();
      const mid=(.308*.308-.303*.303+span*span)/(2*span);
      hinge.copy(shoulder.position).addScaledVector(reachAxis,mid).addScaledVector(bias,Math.sqrt(Math.max(0,.308*.308-mid*mid)));
      a.setFromUnitVectors(down,reachAxis.copy(hinge).sub(shoulder.position).normalize());
      b.setFromUnitVectors(down,reachAxis.copy(goal).sub(hinge).normalize());
      shoulder.quaternion.slerp(a,amount);
      elbow.quaternion.slerp(a.invert().multiply(b),amount);
      wrist.quaternion.slerp(b.invert().multiply(hag.neck.quaternion).multiply(raised),amount);
    }
    const breathCloud=glow(scene,'#daa89d',0,1.32,.8,.19,.088,.15);
    const particles=new T.BufferGeometry(),coords=[];
    for(let i=0;i<83;i++)coords.push(r()*3.7-2.28,r()*2.406+.32,-3.07+r()*3.78);
    particles.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const dust=new T.Points(particles,new T.PointsMaterial({size:.0056,color:'#c6cfe1',transparent:true,opacity:.35,depthWrite:false}));
    scene.add(dust);
    function crawl(s,playing,dist,t,still,panic){
      const u=clamp((dist-.269)/.731),w=clamp(u*2.8),forward=clamp(dist/.269);
      const phase=dist*PI*9;
      const y=1.83-.351*w+.035*cos(phase*2)*w-.107*u;
      const z=-4.52+2.52*forward+u*2.616;
      const under=s.under?.active;
      const hush=s.entityState==='warn_stare'?clamp(1-s.entityTimer/(s.hard?1.15:1.45)):
        s.entityState==='staring'&&!s.gazeFoiled?1:0;
      const active=!s.wake&&!under;
      hag.actor.visible=active;
      hag.actor.position.set((still?0:.056*sin(phase))+.045*s.lookX*hush,y-1.81,z);
      hag.pose(t,phase,w*.81,w*1.071,still);
      hag.neck.rotation.y+=s.gazeFoiled?-.93:s.lookX*.22;
      hag.neck.rotation.z+=hush*.66+w*.258;
      hag.neck.rotation.x+=.21*(1-w)-.175*u;
      hag.chest.rotation.z=.091*cos(phase)*w;
      hag.legs.forEach(leg=>leg.visible=w<.45);
      for(const {shoulder,elbow,wrist,side} of hag.arms) {
        shoulder.rotation.x+=w*(.2+.405*side*sin(phase));
        shoulder.rotation.z+=side*.135*w;
        elbow.rotation.x+=w*.527;
        wrist.rotation.x=w*(-.778+.467*side*sin(phase));
        if(side<0&&hush)hushHand(hag.arms[0],hush);
      }
      second.visible=playing&&active&&s.escapes&&s.clockFrozen&&dist>=.32;
      pressure.visible=active&&u>0;
      pressure.position.z=z+.184;
      pressure.material.opacity=w*.765;
      breathCloud.visible=active&&u>.81;breathCloud.position.z=z+.423;
      breathCloud.material.opacity=.066+.114*(still?0:abs(sin(t*2.15)));
      wrinkle(t,playing?s.bedSag:0,z+.257,phase);
      bedLamp.intensity=.47+u*.251+panic*.09;
    }

    return {scene,render({state:s,t,playing,pn,rhythm:b,drawMotor,drawUnderCloth,drawEyelashFringe},frame){
      const still=frame.reducedMotion;
      const eye=playing?s.lookX:still?0:.27*sin(t*.22);
      const dread=s.mode==='dread'?clamp(1-s.dreadTimer/.35):0;
      const tilt=still?0:sin(t*(1.5+pn*2.7))*.008;
      const w=s.wake;
      const angle=playing?s.fanAngle:still?.29:t*1.15;
      const crush=playing?s.chest:0;
      const turning=playing&&s.wardActive?s.wardThreat:0;
      const wetGlass=playing&&s.winActive?s.winThreat:0;
      const dist=playing?s.entityDist:.082;
      const overShoulder=playing&&s.periphT>0;
      const reach=s.motor?.reach||0;
      const twitch=playing?s.fingerTwitch:0;
      camera.aspect=frame.aspect;
      camera.fov=frame.aspect<.595?74:frame.aspect<1?68:61;
      camera.zoom=1+dread*(still?.1:.28);
      camera.position.set(.048*eye,1.048+(w?.045:0)+tilt*.87-.068*crush,1.385);
      camera.rotation.set(.014+tilt*.66+.037*crush,-.408*eye,still?0:-.022*eye+pn*.004*sin(t*14),'YXZ');
      camera.updateProjectionMatrix();
      fan.rotation.y=-angle;
      moon.intensity=4.56+(still?0:.58*sin(angle*3))-.96*crush+(w?1.7:0);
      hall.intensity=playing&&s.clockFrozen&&!w?1.49:8.6+sin(t*2.51)*.47;
      hallBloom.material.opacity=.034*hall.intensity;
      pendulum.rotation.z=playing&&s.clockFrozen?.11:.295*cos(t*PI);
      portraits[1].visible=!!(w&&w.portraits===2);
      doors[0].rotation.y=-.036-.327*turning;
      fingers.visible=turning>0||overShoulder&&s.periphSide>0;
      fingers.position.set(1.654,.947+.603*turning,-2.308+turning*.268);
      red.intensity=.22+turning*.44;
      lampGlow.material.opacity=.215+.04*sin(t*3);
      stalker.visible=wetGlass>0||overShoulder&&s.periphSide<0;
      stalker.position.set(-2.177+(still?0:.061*cos(t*2.035)),1.083+wetGlass*.649,-3.321);
      watchGlow.material.opacity=.159+.218*wetGlass;
      drizzle.offset.y=still?0:t*.286;
      dust.position.y=still?0:.192*sin(t*.65);
      dust.position.x=still?0:.188*cos(t*.32);
      dust.visible=!still;
      clock(w?w.clock:playing?s.clockDisplay:'02:30');
      const turns=Math.min(5,s.under?.grips||0);
      bobbin.rotation.z=still?0:.072*sin(t*1.63)+pn*.098*cos(t*3.7);
      spool.position.y=-1.438-turns*.086;
      thread.scale.y=-spool.position.y;
      thread.position.y=spool.position.y*.5;
      coils.scale.y=.111-turns*.013;
      coils.position.y=-.13+coils.scale.y/2;
      imitation.visible=playing&&!w&&b&&(b.visit>0||b.echo>0||b.listen>0);
      if(imitation.visible){
        imitation.position.set(b.side<0?-1.74:1.37,1.804-.04*(b.pattern%6),b.side<0?-3.021:-2.006);
        imitation.material.opacity=clamp(Math.max(b.visit,b.echo*2,b.listen)*2)*(.788+.163*cos(t*5));
      }
      hand.position.y=.764+twitch*.037+reach*.081;
      hand.position.z=.689-twitch*.051;
      const pulseSize=.025+(1-twitch)*.05;
      nerve.scale.set(pulseSize,pulseSize,1);
      nerve.visible=twitch>.05;nerve.position.y=.024+twitch*.068;
      pulse.opacity=twitch*.78;blood.material.opacity=.68-.5*twitch;
      hand.rotation.x=.095+.47*twitch;
      for(let i=0;i<tips.length;i++)tips[i].rotation.x=-.218+(i===3?1.236:.33)*twitch+.033*sin(t*1.27+i);
      crawl(s,playing,dist,t,still,pn);
      const g=glass.begin(frame,t);
      if(playing&&!w)drawMotor(g,t);
      if(playing&&s.under?.active){
        drawUnderCloth(g,s.under,t);
        if(frame.aspect>240/380){
          g.save();
          const feather=g.createLinearGradient(0,0,240,0);
          feather.addColorStop(0,'#0000');feather.addColorStop(.14,'#000');
          feather.addColorStop(.86,'#000');feather.addColorStop(1,'#0000');
          g.globalCompositeOperation='destination-in';g.fillStyle=feather;g.fillRect(0,0,240,380);g.restore();
        }
      }
      if(playing&&s.lid>.08&&s.lid<.94&&frame.aspect<.84)drawEyelashFringe(g,s.lid);
      glass.end(frame,{lid:playing?s.lid:0,panic:pn+.4*crush,blind:crush*.189});
      renderer.render(scene,camera);
    }};
  }
})(window);
