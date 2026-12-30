// Gerobak Mbok Wening. Modelled in cm, with independently moving lid,
// serving bowl, charcoal, steam, and the hand reaching in from the fence.
(function(global){
  'use strict';
  const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=x=>Math.min(1,Math.max(0,x));
  function build(T,scene,bind,glow){
    let seed=392178;
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
    const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:47,specular:0x4f4844,side:T.DoubleSide});
    const ceramic=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x241f1a,side:T.DoubleSide});
    const kit=global.NightVisitors.geometry(T,ceramic), tin=global.NightVisitors.geometry(T,metal);
    const {bone,ball,rod,box,loft,seam,tone}=kit;
    const root=bone(scene,0,.941,0);
    root.scale.setScalar(.01);
    function loop(g,node,col,x,y,z,rx,rz,r,segments=20,drop=0) {
      let last;
      for(let i=0;i<=segments;i++){
        const a=TAU*i/segments, p=[x+sin(a)*rx,y+sin(3*a)*drop,z+cos(a)*rz];
        if(last)g.rod(node,col,last,p,r,r,5);
        last=p;
      }
    }
    function lathe(g,node,col,rows,n=24,warp) {
      g.loft(node,col,rows.map(([y,r,k])=>[y,r,r,0,0,k]),n,warp);
    }
    const soot=0x211e1a, ash=0x675a4e, clay=0x793a25, tan=0xbe945c;
    // Charcoal grate, two vents framed with fired clay and ash, foot rings.
    const hearth=bone(root,-72,0,2);
    lathe(kit,hearth,clay,[[.1,.01],[.1,14],[1,15.4],[2.7,15.36],[3,14.5],[7,14.56,.79],
      [14,15.6],[18,17,.56],[18.5,17.94],[20,18],[20.36,17,.76],[20.33,14.46,.3],[15,13,.41],[15,.1,.1]],32);
    loop(kit,hearth,0x643422,0,3.2,0,14.85,14.85,.56,32);
    loop(kit,hearth,0x351e17,0,17.1,0,17.13,17.13,.65,32);
    box(hearth,0x1f110c,0,9,14.75,14,7.3,1.4,[-.06,0,0]);
    for(const j of [-1,1])box(hearth,clay,j*7.2,9,14.83,1.54,8.7,1.59);
    const coals=bone(hearth);
    for(let i=0;i<31;i++){
      const a=random()*TAU,d=random()*13.58;
      ball(hearth,random()>.67?0x564944:soot,sin(a)*d,18.2+random()*2,cos(a)*d,2.72,1.6,2.71,[a,0,a*.25],6);
    }
    for(let j=0;j<18;j++){
      const a=j/18*TAU;
      ball(coals,j%2?0xff7b25:0xf6420d,sin(a)*12.22,19.7+random(),cos(a)*12.22,1.74,.74,1.66,[a*.1,0,0],6);
      ball(coals,j%2?0xfb902b:0xdb3c0b,(random()-.5)*11,6.34+random()*3,15.6,1.35,.92,.76,[0,0,a],6);
    }
    for(let i=0;i<7;i++)rod(hearth,soot,[-6+2*i,5,16],[-6+2*i,13,16],.35);
    for(let j=0;j<3;j++){
      const a=TAU*j/3+.45;
      box(hearth,0x38251a,sin(a)*14,20,cos(a)*14,4.4,5.5,6,[0,a,0]);
    }
    const emberLight=new T.PointLight(0xff6624,.11,.58,1.2);
    emberLight.position.set(-.72,1.029,.262);scene.add(emberLight);

    // Brushed aluminium, scale lines, soot ring, rivets, wire bail and a
    // black wooden grip. The water level decides the weight of the kettle.
    const pot=bone(hearth,0,21.1,0),lid=bone(pot,0,18.7,0);
    const steel=0x777f7f, bright=0xa8a699;
    lathe(tin,pot,steel,[[0,.1],[0,11.68,.23],[.76,12.2,.27],[1.24,12.65,.61],[3,13.5,.73],
      [6.13,13.99],[12.34,13.74],[14.9,13],[16.8,11.51],[18.1,9.36],[18.6,8.26],
      [19.1,8.54,.7],[19.42,7.7,.29],[19.3,.2,.12]],32);
    for(let i=0;i<4;i++)loop(tin,pot,i%2?bright:0x56534a,0,[3,5,13,18][i],0,[13.65,14,13.74,9.59][i],[13.65,14,13.74,9.59][i],.165,30);
    for(let n=0;n<81;n++){
      const a=random()*TAU,y=3+random()*10;
      const r=13.98-.01*(y-8)**2;
      tin.rod(pot,random()>.5?0x424242:0xb4b2ab,[r*sin(a),y,r*cos(a)],[r*sin(a+.056),y+random()*.21,r*cos(a+.056)],.034,.025,4);
    }
    lathe(tin,lid,bright,[[0,8.36],[.43,8.95],[.7,8.65],[1.1,7.3],[2.92,5.1],[3.71,1.7],[3.96,.1]],28);
    lathe(tin,lid,soot,[[3.45,1.4],[4.44,1.18],[5.27,2],[6.53,1.89],[6.76,.1]],14);
    const sp=[[9.68,5.3,1.2],[14,6.8,1.2],[17,9.3,1.2],[18.42,14,1.2],[21.84,18.81,1.2],[24.62,20.13,1.2]];
    for(let i=1;i<sp.length;i++)tin.rod(pot,steel,sp[i-1],sp[i],4-(i-1)*.46,4-i*.46,16);
    tin.rod(pot,bright,[24.5,20.09,1.2],[25.09,20.38,1.2],2,2.15,16);
    tin.rod(pot,soot,[25.08,20.37,1.2],[25.24,20.44,1.2],1.71,1.71,16);
    for(const s of [-1,1]){
      tin.box(pot,bright,s*10.8,15.7,3,2.8,6,2.93,[0,0,s*.27]);
      tin.ball(pot,soot,s*11.49,16.88,4.61,1.1,1.08,.61);
      tin.seam(pot,0x312f2b,[[s*11.7,16,4],[s*12,26.12,3.8],[s*10.1,31.2,3.54],[s*5.6,34,3.54]],.61);
    }
    tin.rod(pot,soot,[-6.6,33.94,3.54],[6.6,33.94,3.54],1.72,1.72,12);
    for(let i=0;i<12;i++)tin.rod(pot,i%3?0x382e24:0x5c422d,[-5.83+i,34,3.54],[-5.47+i,34,3.54],1.76,1.76,12);
    const steamTex=glow(T,'rgba(232,238,236,.39)','rgba(206,220,218,.13)');
    const puffs=[];
    for(let i=0;i<9;i++){
      const puff=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false}));
      pot.add(puff);puffs.push(puff);
    }

    // Woven bamboo serving tray. Each parcel has a crease, a folded flap,
    // a lidi and a different paper colour. The foreground is grilled skewers.
    const tray=bone(root,-24.5,0,20);
    loft(tray,0x866443,[[0,21,17],[.5,22,18],[2,26,21],[2.87,26.3,21.43],[2.8,25.74,20.8],[1.6,21,17],[1.47,.1,.1]],36);
    for(let j=0;j<4;j++)loop(kit,tray,j%2?0x835427:tan,0,.7+j*.71,0,23.7+j*.86,19.24+j*.74,.48,40);
    for(let i=0;i<52;i++){
      const a=i*TAU/52;
      rod(tray,0x583821,[sin(a)*23.14,.74,cos(a)*18.68],[sin(a)*26.81,3.26,cos(a)*21.88],.28,.36,4);
    }
    for(let i=0;i<3;i++){
      const x=(i-1)*11,z=.71*(i-1);
      ball(tray,i%2?0x344422:0x46532a,x,2.35,z,10.8,.4,18.3,[0,.37*i-.38,0],14);
      rod(tray,0x778152,[x,2.75,-14],[x+.58,2.75,15],.14,.08);
    }
    for(let j=0;j<6;j++){
      const wrap=bone(tray,-12+(j%3)*11.77+(j>2?1:-1),3.53+(j>2?.1:1.42),j<3?-11:-1.45);
      wrap.rotation.y=random()*.43-.215;
      const paper=j%3===0?0x43502e:j%3===1?0x9f7643:0xad8b54;
      box(wrap,paper,0,2,0,11.41,4.21,9.86);
      for(const s of [-1,1]){
        box(wrap,tone(paper,s<0?1:1.18),0,5.44,s*2.04,11.41,1.23,5.94,[s*.67,0,0]);
        box(wrap,tone(paper,.86),s*5.14,4,0,1,4.24,7.87,[0,0,s*.46]);
      }
      box(wrap,tone(paper,.75),0,7,.12,11.58,.71,2.26);
      rod(wrap,0xbc9d6d,[-3.41,7.55,-1.7],[3,7.88,1.64],.13,.1);
    }
    for(let sk=0;sk<4;sk++){
      const x=sk%2?8.4:-8.4,z=6.17+sk*2.05;
      rod(tray,0xf5d18d,[x-10.1,3.6,z+.62],[x+9.7,4.2,z-.28],.21,.14);
      for(let i=0;i<4;i++){
        const xx=x-3.71+i*2.75;
        ball(tray,sk===2?0x9b5d2e:i%2?0x65321a:0x8c4321,xx,4.07,z,1.65,1.54,1.51,[0,random(),random()],8);
        for(let j=0;j<3;j++)ball(tray,0x361d0c,xx+random()-.51,5.42,z+random(),.47,.29,.4);
      }
    }
    // Enamel cup, loose tea leaves, and a noodle bowl that replaces the
    // cup while preparing noodles. The drink lands next to the receipt.
    const dish=bone(root,12.7,0,9),mug=bone(dish),bowl=bone(dish);
    const rim=0xe0ce9e,green=0x305750;
    lathe(kit,mug,green,[[0,4],[1,4.7],[10.84,5.28],[11.05,4.76],[1.26,4.18],[1,.1]],24);
    loop(kit,mug,rim,0,11,0,5.17,5.17,.36,22);
    seam(mug,green,[[4.47,9.32,0],[7.85,9.2,0],[8.7,7.69,0],[8.4,4,0],[7.25,3.22,0],[4.17,3.14,0]],.66);
    for(let i=0;i<83;i++){
      const a=TAU*random(),y=1.06+random()*9.73,radius=4.67+y*.053;
      ball(mug,i%6?0xaeb3a0:soot,sin(a)*radius,y,cos(a)*radius,.13+random()*.22,.22,.16);
    }
    const coffee=bone(mug,0,10.1,0), tea=bone(mug,0,10.1,0), ginger=bone(mug,0,10.1,0);
    for(const [node,col] of [[coffee,0x170f09],[tea,0x704124],[ginger,0xbf873e]]){
      lathe(tin,node,col,[[0,4.73],[.17,4.82],[.14,.01]],22);
      for(let i=0;i<12;i++){
        const a=random()*TAU,r=3.8+random()*.56;
        tin.ball(node,tone(col,2.2),sin(a)*r,.19,cos(a)*r,.24,.13,.19);
      }
    }
    for(let i=0;i<3;i++)ball(ginger,0xdca453,i*1.34-1.26,.26,.65-i,1.73,.32,1,[0,.84,0]);
    rod(tea,0x67522d,[-1.3,.48,-3.5],[1.39,.64,3.16],.16);
    lathe(kit,bowl,rim,[[0,4.6],[.82,4.84],[2,6.27],[4.44,9.45],[7.85,10.76],[8.12,10.23],[5,9.67],[2,6.1],[1,.13]],26);
    loop(kit,bowl,0x533f32,0,7.48,0,10.68,10.68,.31,24);
    lathe(tin,bowl,0xa7702e,[[5,9.62],[6.46,9.84],[6.56,.1]],24);
    for(let j=0;j<14;j++){
      const a=random()*TAU,r=random()*5.12;
      loop(kit,bowl,j%2?0xc49952:0xdcc584,cos(a)*r,6.68+random(),sin(a)*r,2+random()*2,1+random()*2,.26,10,.49);
      ball(bowl,0x427046,sin(a)*r,7.88,cos(a)*r,.47,.26,.86,[0,a,0]);
    }
    rod(bowl,ash,[4.53,6,2],[14.62,13.84,5],.43);
    const brew=bone(dish,0,10);
    const wisps=[];
    for(let i=0;i<5;i++){
      const puff=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false}));
      brew.add(puff);wisps.push(puff);
    }
    const jar=bone(root,76,.01,0);
    const glass=new T.Mesh(new T.CylinderGeometry(11.07,11.39,31.6,28,1,true),new T.MeshStandardMaterial({
      color:0xd6ebdb,transparent:true,roughness:.09,opacity:.185,depthWrite:false,side:T.DoubleSide,metalness:.22
    }));
    glass.position.y=16.8;jar.add(glass);
    const burgundy=0x902919;
    lathe(tin,jar,burgundy,[[32.5,11.76],[33.1,12.52],[34.37,12.46],[35.54,11.82],[35.84,10.8],[35.3,9.68],[35.5,.1]],26);
    lathe(tin,jar,0x57221d,[[35.34,1.78],[36.1,2.11],[37,2.76],[38.33,2.43],[38.68,.23]],16);
    for(const y of [1.11,2.07,31.24,32.45])loop(tin,jar,0x86938b,0,y,0,11.24,11.24,.29);
    for(let i=0;i<11;i++){
      const x=sin(i*3.1)*1.54;
      const chip=bone(jar,x,2.78+i*2.66,cos(i*2.75)*1.7);
      chip.rotation.set(sin(i)*.17,i*2.66,sin(i+1)*.26);
      loft(chip,i%2?0xc69f66:0xe1c492,[[-.95,.12,.08],[-.88,7.83,6.74],[-.12,8.47,7.7],[.74,7.9,7.26],[.97,.23,.06]],20,
        (p,a,n)=>{p.y+=sin(4*a)*.56;p.x*=1+.1*sin(a*7);return .83+random()*.25});
      for(let j=0;j<14;j++){
        const a=TAU*j/14;
        rod(chip,0xe5c791,[sin(a)*7,-.5,cos(a)*5.64],[sin(a)*8.29,1,cos(a)*7.45],.71,.27,4);
      }
    }
    const salt=bone(root,99,.16,20),grain=bone(salt,0,1.42,0);
    lathe(kit,salt,0xa9b0a8,[[.05,5.61],[.5,5.72],[1.85,9],[2.59,9.11],[2.63,8.41],[1.42,6.64],[1.29,.12]]);
    loop(kit,salt,green,0,2.66,0,8.91,8.91,.21);
    lathe(kit,grain,0xd7ceb2,[[0,6.5],[.7,6.14],[1.77,5.33],[3.12,2.53],[3.96,.1]],18,
      (p,a,n)=>{p.y+=.52*sin(a*5+n);return .81+random()*.26});
    for(let i=0;i<43;i++){
      const a=random()*TAU,r=random()*8.34;
      ball(grain,i%3?0xcac9bc:0xe0dcbd,sin(a)*r,Math.max(.34,3.71-r*.53)+random()*.54,cos(a)*r,.34,.33,.44);
    }
    // A bracelet on the wrist ties the theft to the neighbouring ward.
    const reach=bone(root),hand=bone(reach);
    const pale=0x839486,stain=0x281b16;
    loft(hand,pale,[[-17,2.22,3,-118],[-10,6.14,5,-82],[-6,5.04,4.3,-52],[-4,4.24,5,-39.26],[0,4.16,5.62,-24.45],
      [3,4.64,4.34,-11],[5,3.73,3,-3],[7,1.74,2,-2]],14);
    ball(hand,pale,0,4.83,3,5.73,3.2,7.4,[.15,0,.05],12);
    box(hand,0xb9bb9b,0,5.53,-5.71,9.22,6.52,2.63,[-.32,0,0]);
    for(let i=0;i<9;i++)box(hand,0x352e2b,-3.65+i*.83,8.95,-6,.21,.37,1.2,[-.32,0,0]);
    const tips=[];
    for(let k=0;k<5;k++){
      const f=bone(hand,-4.87+k*2.27,5.43,k===0?4.22:7.33);
      const len=[7,12,13.5,12.31,9.51][k];
      const knuckle=bone(f,0,1.81,len*.55);
      rod(f,pale,[0,0,0],[0,1.81,len*.56],1.24,1);
      ball(f,tone(pale,.83),0,1.83,len*.55,1.11,1.14,1.3);
      rod(knuckle,pale,[0,0,0],[0,-2.73,len*.42],.99,.76);
      seam(knuckle,stain,[[0,-2.4,len*.41],[0,-3.78,len*.52],[0,-7.84,len*.57]],.65,.04);
      tips.push({k,f,knuckle});
    }
    const particles=bone(root);
    const saltRain=[];
    for(let i=0;i<23;i++){
      const a=TAU*i/23;
      saltRain.push({a,d:random(),r:random(),speed:.7+random()*.48});
    }
    const snow=new T.InstancedMesh(new T.OctahedronGeometry(.39),new T.MeshBasicMaterial({color:0xe4d5b6}),saltRain.length);
    particles.add(snow);snow.frustumCulled=false;
    kit.finish();tin.finish();
    const embers=coals.children[0];
    embers.material=new T.MeshBasicMaterial({vertexColors:true});
    for(const obj of [salt,grain])bind(obj.children.find(o=>o.isMesh),'btn-salt');
    for(const sel of [pot,lid,hearth])bind(sel.children.find(o=>o.isMesh),'pour');
    for(const node of [hand,...tips.map(item=>item.f)])bind(node.children.find(o=>o.isMesh),'watch-fence');
    const temporary=new T.Matrix4();
    let lift=0;
    function update(state,t,frame){
      const potStatus=state.pot;
      const fill=clamp((state.kettle??3)/3);
      const heat=potStatus&&fill?potStatus.value*.01:.09;
      const ready=!!potStatus?.ready;
      const quiet=frame.reducedMotion;
      const animate=quiet?0:1;
      const serving=state.flow==='serving';
      const amount=serving?clamp(1-(state.flowTimer||0)/1.38):0;
      const recipe=state.pot?.id||state.current?.cooked||state.servedMenuId;
      const pour=state.bill || potStatus?.steeped;
      lift+=((pour?1:0)-lift)*(quiet?1:1-Math.exp(-frame.dt*9));
      pot.position.set(6.4*lift,21.1+4.2*lift,0);
      pot.rotation.z=-lift*.248+animate*heat*.006*cos(t*11);
      lid.position.y=18.73+heat*.4+animate*heat*heat*.68*Math.abs(sin(t*21.17));
      lid.rotation.x=animate*heat*.037*sin(t*21.17);
      coals.scale.y=.985+heat*.036;
      embers.material.color.setScalar(.42+.33*heat+(ready?.21:0));
      emberLight.intensity=.094+heat*.082+(frame.lowFlash?0:.023*sin(t*9.72));
      for(let i=0;i<puffs.length;i++){
        const q=puffs[i],f=((quiet?.82:t)*(.54+heat*.43)+i/puffs.length)%1;
        q.visible=fill>0;
        q.position.set(25.1+sin(i+t*1.45*animate)*5*f+f*7,20.81+f*(33+heat*18),1.12+sin(i*4)*f*4.8);
        q.scale.setScalar(6+f*17);
        q.material.opacity=(1-f)*(.23+.52*heat);
      }
      mug.visible=recipe!=='mie';bowl.visible=!mug.visible;
      coffee.visible=recipe!=='teh'&&recipe!=='jahe';tea.visible=recipe==='teh';ginger.visible=recipe==='jahe';
      dish.position.set(12.7-7.81*amount,2.12*amount,8-30*amount);
      dish.rotation.y=-amount*.74;
      brew.visible=!!(serving||state.bill||potStatus?.steeped);
      for(let i=0;i<wisps.length;i++){
        const q=wisps[i],p=(t*.8*animate+i/wisps.length)%1;
        q.position.set(sin(i*2.7+t*.71)*2.61,p*25,cos(i*1.93)*2.75);
        q.scale.setScalar(5+p*12);q.material.opacity=(1-p)*.48;
      }
      grain.visible=state.saltLeft>0;
      grain.scale.y=clamp(.28+(state.saltLeft||0)*.24);
      const away=potStatus?.retreat>0;
      const value=away?(potStatus.reach||0)*potStatus.retreat/.32:state.fence||0;
      reach.visible=!!potStatus && value>.405 && (away||potStatus.stalker&&!potStatus.watched);
      if(reach.visible){
        const s=clamp((value-.41)/2.99);
        reach.position.set(-39.5+3.8*s,13+20*(1-s)-s*4,-51+38*s);
        reach.rotation.y=.12;
        hand.rotation.x=.06+.29*s;
        hand.rotation.z=.13+sin(t*3.4)*.068*animate;
        for(const {f,k,knuckle} of tips){
          f.rotation.y=(k-2)*.17;
          f.rotation.x=-.21*animate*sin(t*5.23+k);
          knuckle.rotation.x=-.28+.42*s+.18*animate*sin(t*5+k);
        }
      }
      const sprinkle=clamp((3.2-(state.saltRevealTimer||0))/.62);
      particles.visible=sprinkle>0&&sprinkle<1&&!quiet;
      if(particles.visible)for(let i=0;i<saltRain.length;i++){
        const {a,d,r,speed}=saltRain[i],s=sprinkle*speed;
        temporary.makeTranslation(54*(1-s)+cos(a)*d*24*s,2+sin(s*3.12)*53+r*27*s,31-88*s+sin(a)*d*20);
        snow.setMatrixAt(i,temporary);
      }
      if(particles.visible)snow.instanceMatrix.needsUpdate=true;
    }
    return {update,embers};
  }
  global.AngkringanProps={build};
})(window);
