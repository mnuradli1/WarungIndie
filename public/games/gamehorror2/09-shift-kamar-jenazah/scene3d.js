/* RSUD Melati • ruang pendingin. The steel face of the bank lies at z=0.
   Camera and pointer projection use exactly the same physical plane. */
(function(W){
  'use strict';
  if(!W.NightStage||!W.NightTunnels)return;
  W.KamarStage=W.NightStage.create({build});
  function build(api){
    const k=W.NightTunnels.forge(api);
    const {T,scene,renderer,box,pane,mesh,group,rod,link,wire,oval,finish,unlit,sign,
      texture,surface,pack,pool,glow,random,clamp}=k;
    const {sin,cos,PI,abs,exp,sqrt}=Math,r=random(1644);
    const room=group(scene),home=group(room),slab=group(scene),station=group(slab);
    const camera=new T.PerspectiveCamera(51,1,1.5,1300),focus=477;
    scene.background=new T.Color('#03090a');
    const light=k.air('#a3cfd6','#79878a',.81);
    const spill=k.key('#76a2b0',.47,12,122,78);
    const lamp=k.lamp('#d6fffa',33500,-14,145,67,295);
    const search=k.lamp('#fff4d7',9600,0,0,79,162);
    const emergency=k.lamp('#f28356',9200,-203,64,63,249);
    const red=k.lamp('#e53e28',1800,8,0,36,118);
    const brass='#ae9767',iron='#455155',gasket='#151a1c',rubber='#0a1618';
    const tin=finish('#60909a','steel',13,2,2);
    const steel=finish('#9daeb3','steel',66,2,3);
    const nickel=finish('#4e676d','steel',42);
    const bronze=finish('#a97a43','steel',119);
    const porcelain=finish('#a1aaa0','plaster',119);
    const linen=finish('#a5ad9c','linen',201);
    const stain=finish('#596865','plaster',490,4,2);
    const blueTube=unlit('#c6fffb'),glass=unlit('#89b7c1'),hot=unlit('#ff4b35');
    const drawers=[],spectres=[],vials=[];
    const film=k.glass(240,360,[
      'uniform float cold;',
      'void coat(inout vec4 ink,vec2 uv,vec2 film){',
      'vec2 p=uv-.5;',
      'float i=smoothstep(.13,.43,dot(p,p));',
      'float mist=i*cold*(.13+.07*sin(uv.x*83.+tick*.67)+.022*sin(uv.y*61.));',
      'ink.rgb+=vec3(.28,.41,.47)*mist;ink.a+=mist*(1.-ink.a);',
      '}'
    ].join('\n'),{cold:{value:.5}});
    const painted=surface(512,512,(g,w,h,q)=>{
      g.fillStyle='#263437';g.fillRect(0,0,w,h);
      for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
        const shade=66+Math.floor(q()*24);
        g.fillStyle='rgb('+shade+','+(shade+16)+','+(shade+16)+')';
        g.fillRect(x,y,62,62);
        g.fillStyle='#bcc6bd51';g.fillRect(x+1,y+1,60,2);g.fillRect(x+1,y+1,2,60);
        g.fillStyle='#091b1b6e';g.fillRect(x+60,y+1,2,60);g.fillRect(x+1,y+60,59,2);
        if(q()<.25){
          g.strokeStyle='#1b2525a4';g.beginPath();g.moveTo(x,y+12);g.lineTo(x+25,y+32);
          g.lineTo(x+31,y+30);g.lineTo(x+54,y+62);g.stroke();
        }
      }
      for(let j=0;j<95;j++){
        const x=q()*w,y=q()*h,a=q()*PI;
        g.fillStyle=j%2?'#8ba59518':'#442a1f18';
        g.beginPath();g.ellipse(x,y,8+q()*59,q()*16,a,0,PI*2);g.fill();
      }
      k.weather(g,13,35);
    });
    const tile=new T.MeshPhongMaterial({map:texture(painted,7,4),specular:0x667979,shininess:22});
    // Air handling trunk, return grille and lamps.
    box(home,tile,0,74,-63,1200,302,6);
    box(home,tile,0,-78,181,1200,4,544);
    box(home,stain,0,162,179,1200,5,540);
    for(const s of [-1,1]){
      box(home,iron,0,111+s*33,-58,1120,4,5);
      box(home,tile,s*393,42,154,5,243,430);
      rod(home,nickel,s*107,139,183,6.1,482).rotation.x=PI/2;
      for(let i=0;i<6;i++)rod(home,tin,s*107,139,i*72,7.31,4).rotation.x=PI/2;
      rod(home,'#363d3b',s*83,142,179,2.6,482).rotation.x=PI/2;
      for(let j=-2;j<=2;j++){
        box(home,nickel,s*121,29+j*29,-42,23,6,19);
        box(home,iron,s*134,29+j*29,-42,7,3,9);
      }
      for(let j=0;j<3;j++)rod(home,j===2?bronze:tin,s*(118+j*6),29,-32-j*6,2.22,221);
      for(let i=0;i<3;i++){
        const z=i*87-42;
        box(home,iron,0,151,z,258,5.2,4.1);
        box(home,nickel,0,145,z,122,7,16);
        for(const side of [-1,1])rod(home,blueTube,0,141,z+side*4.8,1.49,115).rotation.z=PI/2;
      }
    }
    // The frosted transom warms with the dawn ending.
    box(home,iron,-6,106,-56,194,31,7);
    for(let i=0;i<11;i++){
      const x=-91+i*16.97;
      box(home,glass,x,106,-51,15.21,25,3.4);
      box(home,'#698388',x,106,-49,16.14,1.43,1.53);
    }
    box(home,gasket,0,16,-42,223,162,16);
    for(const s of [-1,1]){
      box(home,nickel,s*111,16,-26,7,170,55);
      box(home,tin,s*108,16,-3,2,167,8);
      box(home,nickel,0,16+s*80,-26,218,6,54);
    }
    box(home,nickel,0,16,-7,216,4,16);
    for(let i=-1;i<=1;i+=2)box(home,iron,i*34.5,17,-6,6.71,152,13);
    // Rack cooling compressor to the left. The belt and blades halt on blackout.
    box(home,nickel,-223,-14,-35,118,117,39);
    box(home,'#304343',-225,-19,-12,104,99,9);
    for(let j=0;j<3;j++){
      const x=-263+j*38;
      box(home,iron,x,-25,-8,29,66,8);
      for(let i=0;i<15;i++)box(home,'#182626',x,-53+i*4,-3.9,23,2.5,2);
    }
    box(home,'#192225',-212,57,-46,108,24,9);
    pane(home,sign('RSUD  MELATI','#e6e5d6','#2a4b4d',400,76,44),-212,60,-40,104,17);
    pane(home,sign('RUANG PENDINGIN','#171c1d','#c5b58f',396,66,35),-212,37,-13,87,14);
    const vent=group(room,-167,-10,2);
    rod(home,gasket,-167,-10,1,26,4,26,30).rotation.x=PI/2;
    for(let i=0;i<6;i++){
      const h=group(vent);h.rotation.z=PI/3*i;
      oval(h,'#425762',0,12,1,6,11,2,true).rotation.y=.33;
    }
    rod(vent,iron,0,0,3,4.71,6).rotation.x=PI/2;
    for(let i=-4;i<=4;i++){
      const len=2*sqrt(620-i*i*25);
      box(home,'#374d50',-167+i*5,-10,7,.74,len,1);
    }
    pack(vent);
    box(home,iron,-162,63,-22,16,21,9);
    oval(home,hot,-162,63,-16,5.09,7.02,4.79);
    const amberGlow=glow(room,'#f54b28',-162,63,-7,120,114,.53);
    // Stainless sink, trap, waterline and a row of brown reagent bottles.
    box(home,tin,190,-11,-22,104,8,56);
    box(home,iron,190,-4,-19,88,8,46);
    box(home,nickel,190,-13,-4,92,21,12);
    for(const s of [-1,1]){
      box(home,nickel,190+s*43,-44,-25,4,58,4);
      rod(home,steel,189+s*16,4,-33,2.3,13);
      box(home,brass,189+s*16,11,-33,9,1.74,3.32);
    }
    wire(home,steel,[[186,-1,-31],[186,26,-31],[186,26,0],[186,19,0]],2.39);
    wire(home,iron,[[186,-18,-15],[186,-54,-15],[201,-55,-16],[201,-41,-28],[201,-41,-54]],3.72);
    const drip=oval(room,unlit('#b1ebe2'),186,12,0,1.12,2.1,1.14,true);
    box(home,iron,205,32,-48,124,3,23);
    for(let j=0;j<8;j++){
      const x=157+13*j;
      rod(home,j%2?bronze:iron,x,42,-46,3.85,16.4);
      rod(home,'#afb4a4',x,42,-46,3.91,6.3);
      rod(home,'#202624',x,51,-46,3.1,2.31);
    }
    box(home,'#34413b',234,72,-41,55,52,15);
    box(home,'#9aa999',234,72,-32,47,46,3);
    box(home,'#792c29',234,72,-30,7,27,1);
    box(home,'#792c29',234,72,-30,27,7,1);
    pane(home,sign('WAJIB MASKER','#e3dbbd','#4a2e26',300,64,35),315,53,-58,85,17);
    box(home,iron,313,5,-41,71,160,29);
    box(home,stain,313,4,-23,64,154,8);
    box(home,'#121e20',313,34,-16,42,38,5);
    for(let j=-3;j<=3;j++)box(home,'#4c6564',313+j*5,34,-12,.97,36,.97);
    box(home,brass,293,3,-11,3,14,7);
    for(const s of [-1,1]){
      for(let j=-2;j<=2;j++){
        const x=s*(122+45*j);
        box(home,iron,x,-75.76,209,38,.41,27);
        for(let i=-4;i<=4;i++)box(home,'#192324',x+3.72*i,-75.46,209,2,.51,23);
      }
    }
    // Foreground. Each sample corresponds to its real drawer, in order.
    const rack=group(home,-58,-71,124);rack.rotation.y=.2;
    box(rack,gasket,0,0,0,72,7,24);
    for(let j=0;j<6;j++){
      const x=-27.5+j*11;
      rod(rack,tin,x,11,0,3.39,23);
      rod(rack,'#5a1613',x,5.5,0,3.51,10.8);
      rod(rack,'#d9d7bd',x,15,0,3.6,6.2);
      rod(rack,'#a03825',x,23,0,3.9,3.7);
      const light=unlit('#5e5b4b');
      box(rack,light,x,15,3.54,1.1,3.48,.39);
      vials.push(light);
    }
    box(rack,nickel,0,12,3.93,72,2,1.05);
    const table=group(home,95,-69,188);table.rotation.y=.368;
    box(table,steel,0,11,0,81,5,75);
    for(let s of [-1,1])for(let a of [-1,1])rod(table,tin,s*36,5,a*31,1.67,16);
    for(let j=0;j<5;j++)box(table,j%2?linen:porcelain,4,16+j*2.27,0,42+r()*6,2.61,48).rotation.y=.083*j;
    wire(table,nickel,[[-32,17,5],[-30,17,31],[-29,16,35],[-21,16,37],[-21,16,31],[-28,17,31]],.86);
    // A separate cooling relay displays the same precision as the HUD.
    box(home,'#283333',69,105,1,63,18,7);
    box(home,'#091216',69,105,4,59,15,3);
    const led=surface(256,64),digital=texture(led);
    pane(home,unlit('#ffffff',{map:digital}),69,105,6,56,13);
    let previous='';
    function readout(s){
      const value=s.roomTemp.toFixed(1)+' °C';
      if(value===previous)return;
      previous=value;
      const g=led.getContext('2d');
      g.fillStyle='#030909';g.fillRect(0,0,256,64);g.textAlign='center';g.textBaseline='middle';
      g.fillStyle=s.roomTemp>-1?'#f86c56':'#95efdf';g.font='bold 49px monospace';
      g.fillText(value,128,36);digital.needsUpdate=true;
    }
    pack(home);

    // Six independently sprung doors. The face plane sits at z=0, directly
    // under LOCKER_RECTS. The rail remains fixed when the leaf is forced.
    const condensation=surface(128,128,(g,w,h,q)=>{
      const v=g.createRadialGradient(66,65,2,65,65,63);
      v.addColorStop(0,'#c9e3dccc');v.addColorStop(1,'#cbf7ef00');
      g.fillStyle=v;g.fillRect(0,0,w,h);
      for(let j=0;j<170;j++){
        g.fillStyle='#e4ffff34';g.fillRect(q()*w,q()*h,1.25,2+q()*4);
      }
    });
    const mist=texture(condensation);
    const printCanvas=surface(128,128,(g,w,h,q)=>{
      g.fillStyle='#c1e0d7';g.beginPath();g.ellipse(61,82,30,34,.21,0,PI*2);g.fill();
      for(let j=-2;j<=2;j++){
        g.beginPath();g.ellipse(64+j*18,36+abs(j)**2*5.42,6.5,26-j*.71,j*.14,0,PI*2);g.fill();
      }
      g.globalCompositeOperation='destination-out';g.fillStyle='#0000004f';
      for(let i=0;i<670;i++)g.fillRect(q()*w,q()*h,2,6);
    },914);
    const print=pane(room,unlit('#cdfcf4',{map:texture(printCanvas),opacity:.62,transparent:true,depthWrite:false}),0,0,9,37,39);
    const greenLight=glow(room,'#68ffba',0,0,10,73,64,.68);
    const transferCard=sign('RM  ?','#68261d','#dfcd9e',165,64,34);
    const scratching=group(room),marks=[],knock=group(room),talons=[];
    for(let j=0;j<3;j++){
      const mark=group(scratching,-j*2.1,j*4.43,0);
      link(mark,'#9baead',[-27,-11,0],[-2,0,0],.39,.27);
      link(mark,'#222126',[-26,-10,0],[-2,.7,0],.48,.31);
      marks.push(mark);
    }
    for(let j=0;j<4;j++){
      const hand=group(knock,0,j*3.4,0);
      link(hand,'#a58e76',[2,0,-7],[0,0,1],1.81,1.53);
      link(hand,'#b0a288',[0,0,1],[-5,-.67,1.3],1.56,1.29);
      oval(hand,'#45302b',-5,-.54,2.1,1.61,.92,.55,true);
      talons.push(hand);
    }
    const fog=pane(room,unlit('#b6eff0',{map:mist,transparent:true,opacity:.42,depthWrite:false}),0,0,2,47,47);
    const faceMesh=new T.PlaneGeometry(39,45,18,26);
    const vertex=faceMesh.attributes.position;
    for(let i=0;i<vertex.count;i++){
      const x=vertex.getX(i),y=vertex.getY(i);
      vertex.setZ(i,9.16*sqrt(Math.max(0,1-(x/17.4)**2-(y/22.1)**2))+1.64*exp(-x*x*.071));
    }
    faceMesh.computeVertexNormals();
    function drawer(q,i,skin,face){
      const bank=group(room,q.x+q.w*.5-120,180-q.y-q.h*.5,0);
      const leaf=group(bank),fixed=group(leaf),rim=group(bank),cavity=group(bank);
      const edge=unlit('#355051');
      for(let side of [-1,1]){
        box(rim,nickel,side*31.62,0,-9,2.46,72,24);
        box(rim,nickel,0,side*34.69,-9,64,2.66,24);
        box(rim,edge,side*31.62,0,3,.91,70.1,.8);
        box(rim,edge,0,side*34.69,3,64,.92,.8);
        for(let up of [-1,1])oval(rim,'#b6baaa',side*31.62,up*31,3,.86,.83,.76,true);
      }
      // Actual recess with a separate head and hand in procession poses.
      box(rim,'#080d0e',0,0,-28,63,69,5);
      for(let i=0;i<8;i++)box(rim,'#162529',0,30-i*8,-24,60,2,2);
      oval(cavity,'#625951',0,-16,-16,22,16.33,8.31,true);
      const death=unlit('#aea695',{map:face,alphaTest:.19});
      const skull=mesh(cavity,faceMesh,death,0,2,-14);
      const reach=group(cavity);
      for(let d=0;d<4;d++){
        const x=d*3.26;
        link(reach,'#b8a891',[x,4,-4],[x,-2,0],1.33,1.04);
        link(reach,'#a88871',[x,-2,0],[x,-6,1.7],1.15,.87);
        oval(reach,'#442e2a',x,-6,2.51,.77,1.12,.38,true);
      }
      pack(reach);
      box(fixed,gasket,0,0,-4.66,61.67,67.5,8.71);
      const livery=new T.MeshPhongMaterial({map:texture(skin),specular:0x4f6767,shininess:28});
      pane(fixed,livery,0,0,.05,61.32,67.5);
      // Stencilled serial, patient card, verification tally and lamp.
      box(fixed,'#212d2d',-14,21,.79,21,14,1.21);
      pane(fixed,sign('0'+(i+1),'#c0d2bb','#1c2627',192,118,94,431+i),-14,21,1.47,20,13);
      box(fixed,'#263c3e',12.94,21,.79,23.63,13.62,1.23);
      const indexCard=unlit('#394b48');
      box(fixed,indexCard,12.94,21.64,1.71,21.38,9.76,.71);
      const count=[];
      for(let m=0;m<3;m++)count.push(box(leaf,'#803428',6.65+4.61*m,21.67,2.36,1.69,5.34,.49));
      for(let j=-1;j<=1;j++)box(fixed,'#1c2d2f',0,-24+j*2.18,.19,19,.88,.41);
      for(let s of [-1,1]){
        box(fixed,'#6e8382',-27.4,s*18,.3,4.12,10.21,1.8);
        rod(fixed,'#273739',-29.2,s*18,1.51,1.27,11.16);
        for(let u of [-1,1])rod(fixed,'#7b8b80',-29.23,s*18+u*3.91,1.53,1.31,1.43);
      }
      // Brass slide and moving pawl. A fixed shoe catches the far end.
      box(fixed,rubber,-3,-3,.47,37.16,14,1.13);
      for(let u of [-1,1])box(fixed,nickel,-3,-3+u*6.13,1.36,35,2.13,1.79);
      const bolt=group(leaf,-4,-3,2);
      box(bolt,bronze,7,0,0,19.82,6.3,2.08);
      box(bolt,'#c5a475',7,2.78,.93,19.33,.71,.89);
      for(let j=0;j<5;j++)box(bolt,'#47341f',j*3.8-1,-1.25,1.11,1.08,2.85,.37);
      const pawl=group(leaf,-16,-3,4.38),signal=unlit('#bd664a');
      box(pawl,'#222922',0,-6.37,0,6.51,16.9,2.1);
      box(pawl,nickel,0,-5.92,1.45,5.71,15.9,1.4);
      box(pawl,signal,0,-11.04,2.13,3.72,3,.4);
      oval(pawl,'#907d5d',0,0,2.33,1.79,1.79,.67,true);
      const handle=group(leaf,22.46,-2.75,2.79);
      box(handle,iron,-3,0,0,11.48,12,3.24);
      box(handle,'#96aeac',-3.4,4.78,1.81,11,.89,.74);
      oval(handle,'#252327',-6,.31,2,1.79,1.97,.83,true);
      rod(handle,steel,0,0,4.72,1.84,20);
      for(let s of [-1,1])box(handle,bronze,0,s*8,2,4.62,4.63,5.84);
      const lamp=unlit('#25352f');
      box(fixed,'#152121',-22.41,-25.92,1,5.2,5.1,2.1);
      oval(fixed,lamp,-22.41,-25.92,2.17,1.62,1.62,.76,true);
      const tag=group(leaf,15,-9,7.3);
      rod(tag,'#8e815b',0,-4,0,.32,8);
      box(tag,'#dfcc99',0,-11,0,13.6,7.41,.41);
      for(let n=-1;n<=1;n++)box(tag,n===1?'#963f31':'#403e2e',-1,-11-n*1.5,.25,n===1?4:8,.61,.28);
      for(const p of [rim,fixed,pawl,handle,bolt,tag])pack(p);
      // Two patients swap at once. Keep both notes on the doors until checked.
      const chip=pane(leaf,transferCard,0,-16,9,29,12);
      return {q,bank,leaf,cavity,death,reach,skull,edge,indexCard,count,lamp,bolt,pawl,signal,handle,tag,chip};
    }
    function wall(d,frame){
      const s=d.state,t=s.time,still=frame.reducedMotion;
      const bang=s.bang;
      red.intensity=0;
      print.visible=greenLight.visible=fog.visible=knock.visible=scratching.visible=false;
      for(let i=0;i<6;i++){
        const lk=s.lockers[i],o=drawers[i],b=d.latchPose(i,t,Math.floor(t*6)/6);
        const {isBang,isSel,breach,brace,impact,pull,preLoad,ready}=b;
        const x=o.bank.position.x,y=o.bank.position.y;
        let rank=-1,open=0;
        const pr=s.procession;
        if(pr&&(pr.active||pr.closing>0)){
          rank=pr.order.indexOf(i);
          if(rank>=0&&rank<pr.opened)open=pr.active?clamp((pr.age-rank*(s.plus?.36:.51))/.38):clamp(pr.closing*2.7-rank*.28);
        }
        // Pull the door outward on the lower pivot. The last door stays shut.
        o.leaf.position.set(-b.ajar+(still?0:b.jx),-open*25+(still?0:b.jy),open*14+pull*6+impact*3);
        o.leaf.rotation.x=open*1.29;
        o.leaf.rotation.y=-(b.ajar/62)*.21;
        o.leaf.scale.y=1-.32*open;
        o.edge.color.set(isBang?'#e66653':isSel?'#89f4d4':'#3d5858');
        o.indexCard.color.set(lk?.checkedTag?'#d3c2a1':'#445454');
        o.count.forEach((bar,j)=>bar.visible=j<(lk?.anomaliesFound?.length||0));
        const count=lk?.anomaliesFound?.length||0;
        o.lamp.color.set(isBang?'#ff261b':count>1?'#e03440':count?'#ffbc54':lk?.checkedTag?'#4fa896':'#203b39');
        vials[i].color.copy(o.lamp.color);
        o.tag.visible=!!lk?.checkedTag&&!lk.isEmpty;
        o.tag.rotation.z=isBang&&!still?sin(t*17)*.24:-.104;
        o.bolt.position.x=-13.13+(isBang?brace*14-pull*2+preLoad:14);
        o.signal.color.set(ready?'#fff1ae':isBang&&bang.wedged?'#a3f8c2':'#aa5534');
        o.pawl.rotation.z=.31+(isBang?1-brace:0)*1.17-pull*.26;
        o.handle.position.y=-2.75-preLoad*2;
        o.handle.position.x=22.46+preLoad*(still?0:sin(t*32)*1.61);
        o.cavity.visible=!!(open&&!lk?.isEmpty||breach||isBang);
        if(o.cavity.visible){
          const zombie=lk?.archetype==='pocong'?2:0;
          o.death.map=spectres[zombie+(open>.9&&rank%2||breach||isBang?1:0)];
          o.skull.position.set(isBang?12:0,open*4+(still?0:1.7*sin(t*3+i)),-14.3);
          o.skull.rotation.z=rank%2?.23:-.15;
          o.reach.visible=open>.78;
          o.reach.position.set(rank*6-17,-18,24);
        }
        o.chip.visible=!!lk?.changed;
        if(o.chip.visible){
          o.chip.position.x=still?0:s.transfer.time*sin(t*26+i);
          o.chip.rotation.z=still ? .137 : sin(t*4+i)*.107;
          if(s.transfer.rang&&s.transfer.to===i){
            greenLight.visible=true;
            greenLight.position.set(x,y,11);
          }
        }
        if(s.frost?.idx===i){
          print.visible=true;print.position.set(x,y+2,11);
          print.rotation.z=-(s.frost.tilt-2)*.14;print.material.opacity=clamp(s.frost.time*.55,0,.64);
        }
        if(isBang){
          fog.visible=true;fog.position.set(x,y,2.41+impact*4+pull*6);
          fog.material.opacity=.27+(still?0:.094*cos(t*5));
          red.position.set(x+22,y,41);red.intensity=frame.lowFlash?678:993+impact*1475+preLoad*611;
          scratching.visible=bang.stage==='scrape';
          scratching.position.set(x+18-b.ajar,y,3);
          marks.forEach((mark,j)=>mark.scale.x=.133+.87*clamp((bang.age-.38*j)*.93));
          knock.visible=bang.stage==='bang'||bang.age>1.92;
          knock.position.set(x+29-b.ajar,y-5,9+impact*4+pull*7);
          talons.forEach((h,j)=>h.scale.x=.78+clamp(pull*1.42+impact)*.85+(still?0:.21*sin(t*7+j)));
        }
      }
      drip.visible=s.dripDropY>0;drip.position.y=19-clamp((s.dripDropY-258)/36)*18;
      vent.rotation.z=still||s.blackoutTimer>0?0:t*3.4;
      readout(s);
    }

    // Drawer inspection. A moving steel cradle, removable calico, contact
    // shadows and a jointed hand share the same rail travel and recoil.
    const tray=group(slab),sled=group(tray);
    box(station,tile,0,0,-68,1120,706,8);
    box(station,'#192c32',0,108,-21,230,105,28);
    box(station,rubber,0,108,-6,194,76,16);
    box(station,nickel,0,150,0,216,7,17);
    for(let i=-5;i<=5;i++)box(station,'#304746',i*14,114,-1,2,58,8);
    for(let s of [-1,1]){
      box(station,steel,s*101,0,-14,11,393,25);
      box(station,iron,s*117,0,-25,12,480,8);
      for(let j=-6;j<=6;j++)oval(station,'#abbbae',s*99,j*27,-.32,2.23,2.23,1.61,true);
      rod(station,tin,s*126,0,-12,4.9,489);
      rod(station,bronze,s*142,0,-14,2.31,480);
      for(let j=-3;j<=3;j++)rod(station,nickel,s*126,j*62,-12,6.4,6.69);
      box(station,stain,s*211,-38,-31,118,352,11);
      box(station,iron,s*211,-38,-24,100,310,6);
      box(station,'#20343a',s*211,-38,-19,94,304,6);
      for(let j=-2;j<=2;j++){
        box(station,tin,s*211,j*58-39,-13,84,54,4);
        box(station,'#223436',s*211,j*58-42,-8,72,41,2);
      }
    }
    // Wet trays and instruments. The room ledger on the left carries Ratih's name.
    for(let j=0;j<5;j++){
      const rail=group(station,-234+j*12,77,-4);rail.rotation.z=(j-2)*.096;
      rod(rail,steel,0,-4,0,1.14,25);
      rod(rail,brass,0,7,0,2.4,8);
      oval(rail,porcelain,0,-16,0,1.1,1.89,1.36,true);
      const s=group(station,181+j*13,79,-7);s.rotation.z=.19;
      rod(s,nickel,0,0,0,2.41,27);
      rod(s,'#6b2b25',0,-5,0,2.5,17);
      rod(s,'#d6d5ac',0,7,0,2.55,5);
      rod(s,'#973b2b',0,14,0,2.87,4);
    }
    const note=group(station,-199,0,5);note.rotation.z=.176;
    box(note,'#4b3c33',0,0,0,76,112,2);
    box(note,'#a59974',0,0,2,70,104,1);
    pane(note,sign('RATIH • 00.00','#362924','#b4ac91',376,69,36),0,38,3.64,61,12);
    box(note,iron,0,52,4,31,7,3);
    for(let n=0;n<9;n++){
      box(note,'#706652',0,22-7*n,3,56,.48,.44);
      box(note,n%3?'#4b534a':'#7c2828',-21,24-7*n,3,8,1.1,.37);
      box(note,'#414b43',-4,24-7*n,3,14+r()*11,.78,.37);
    }
    const gauze=group(station,201,-42,10);
    for(let j=-1;j<=1;j++){
      box(gauze,linen,0,j*14,6,59,25,6).rotation.z=j*.21;
      box(gauze,'#8c2926',2,j*14,8,34,6,4);
    }
    const cab=group(station,197,24,4);
    cab.rotation.z=-.21;
    box(cab,nickel,0,0,0,66,31,5);
    box(cab,'#202624',0,0,3,57,24,3);
    for(let j=0;j<8;j++)box(cab,j<5?'#9a7044':'#6f4a44',-24.5+j*7.07,0,5,4,10,2);
    pane(cab,sign('IRNA  •  02','#ccd1b7','#222e22',244,64,35),0,6,7,49,10);
    pack(station);
    box(sled,nickel,0,-34,-9,184,329,15);
    box(sled,steel,0,-31,-2,168,309,3);
    box(sled,tin,0,-32,.25,148,291,1);
    for(let side of [-1,1]){
      box(sled,iron,side*86,-36,2,12,321,11);
      box(sled,steel,side*86,-36,9,8.41,316,6);
      box(sled,'#273230',side*76,-32,1.57,2.56,301,2.1);
      for(let j=-6;j<=6;j++){
        const y=-36+23*j;
        box(sled,iron,side*86,y,12,5.82,10,1.74);
        box(sled,'#141e23',side*86,y,12.42,4.31,7.4,1.43);
        box(sled,'#c3c6ad',side*86,y-3.84,13.34,5,1,.78);
      }
      for(let j=0;j<20;j++){
        const x=side*(62+r()*14);
        oval(sled,'#648786',x,98-j*13,1.38,r()*1.4+.71,r()*3+.67,.66,true);
      }
      for(let j=-3;j<=3;j++)box(sled,'#819793',side*65,-34+j*32,1.32,1.49,26,.76);
    }
    box(sled,nickel,0,-137,3,162,19,9);
    rod(sled,steel,0,-137,13,3.41,117).rotation.z=PI/2;
    for(let s of [-1,1])box(sled,nickel,s*56,-137,10,8,7,14);
    box(sled,gasket,0,121,1,180,8,5);
    for(let i=0;i<5;i++)link(sled,'#c8c6ab',[-47+5*i,61,1.46],[-53+7*i,18,1.49],.49,.18);
    pack(sled);
    const serial=surface(192,44),serialMap=texture(serial);
    pane(tray,unlit('#fff',{map:serialMap}),0,120,5,53,12);
    let lastSerial=-1;
    const badge=group(tray,31,55,8);
    badge.rotation.z=.17;
    box(badge,'#c0ad86',0,0,0,39,49,1.41);
    box(badge,'#163738',0,3,.87,33,32,1);
    box(badge,'#8f3333',0,-15,.84,36,3,1.01);
    pane(badge,sign('DANU','#272524','#dcd1ab',170,54,42),0,-20,1.23,27,7.11);
    oval(badge,'#10191b',-2,5,2.1,7.6,9.45,.83);
    oval(badge,'#141a1e',-2,-7,2.1,12,6,.76);
    wire(badge,'#3a4b46',[[0,22,0],[8,34,0],[27,39,-3],[42,71,-4]],.85);
    pack(badge);
    const ghostShadow=pool(tray,'#020a09',0,-12,2.2,171,298,.96);ghostShadow.rotation.x=0;

    // Orthogonal skin coordinates preserve all trace symbols, frost and
    // bracelet cues. Build skull, nose, eye sockets, shoulders and folds in
    // depth. The shroud is a moving surface rather than a flat portrait.
    const tissue=surface(480,720),ink=tissue.getContext('2d');
    ink.scale(2,2);
    const map=texture(tissue,1,1,true);
    const clothGeometry=new T.PlaneGeometry(240,360,92,130);
    const pos=clothGeometry.attributes.position;
    const base=new Float32Array(pos.count),nose=new Float32Array(pos.count);
    const chest=new Float32Array(pos.count),jaw=new Float32Array(pos.count);
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=180-pos.getY(j);
      const skull=sqrt(Math.max(0,1-(x/34)**2-((y-115)/46)**2));
      const shoulder=sqrt(Math.max(0,1-(x/60)**2-((y-210)/69)**2));
      const middle=sqrt(Math.max(0,1-(x/48)**2-((y-257)/58)**2));
      const collar=sqrt(Math.max(0,1-(x/24)**2-((y-148)/39)**2));
      const drape=Math.max(shoulder,middle);
      const crease=1.6*sin(x*.35+y*.11+sin(x*.19))+1.51*cos(y*.4+x*.157);
      base[j]=Math.max(skull*32,collar*17,shoulder*27,middle*21)+crease*drape*.76;
      nose[j]=9.25*exp(-.036*x*x-((y-122)/12)**2)
        -5.25*exp(-1*((abs(x)-12)/6)**2-((y-113)/4)**2)
        +2.81*exp(-1*((abs(x)-16)/6)**2-((y-127)/8)**2);
      chest[j]=shoulder*exp(-1*((y-188)/39)**2);
      jaw[j]=skull*exp(-1*((y-143)/9)**2);
    }
    const shellMaterial=new T.MeshPhongMaterial({map,color:'#efeee5',specular:0x121412,shininess:17,
      transparent:true,alphaTest:.03,side:T.DoubleSide});
    const body=mesh(tray,clothGeometry,shellMaterial,0,0,2.59);
    const wrist=group(tray),palm=group(wrist),digits=[];
    const wax=finish('#937d67','plaster',192);
    oval(palm,wax,0,2,0,10.31,12.63,4.39);
    rod(palm,wax,-2.1,13,0,8.65,16,6.86);
    rod(palm,'#9a956d',-2.1,11,0,8.94,6.25);
    for(let j=-3;j<=3;j++)box(palm,'#343d37',j*1.61-2,11,8.39-j*j*.092,.7+j%2*.36,4,.6);
    for(let j=-2;j<=2;j++){
      const x=j*3.88,L=[8,13,15,14,10][j+2];
      const bone=group(wrist,x,-3,0);
      const end=group(bone,0,-L*.56,0);
      link(bone,wax,[0,0,0],[0,-L*.56,0],2.11,1.78);
      link(end,wax,[0,0,0],[0,-L*.52,0],1.79,1.42);
      oval(end,'#594037',0,-L*.41,1.3,1.11,2.03,.61,true);
      link(palm,'#b7a78d',[x*.27,7,3.31],[x,-4,3.52],.55,.33);
      digits.push({bone,end});
    }
    pack(palm);
    const arm=rod(tray,wax,0,0,0,7.9,1,7.31);
    const armAxis=new T.Vector3(0,1,0),start=new T.Vector3(),target=new T.Vector3();
    const silhouette={};
    let lastCut=-1,lastTime=-1,wasOpen;
    function inspect(d,frame){
      const s=d.state,t=s.time,lk=s.lockers[s.activeLocker],still=frame.reducedMotion;
      const peel=s.shroudPeel>.35;
      const wake=lk.isPossessed&&s.corpseEyeOpen?clamp(s.corpseWakeTimer/(s.hardMode?4.4:5.8)):0;
      const shift=(1-s.drawerAnim);
      tray.position.set(0,-shift*44,-shift*37);
      const drift=still?0:sin(t*1.342);
      tray.rotation.y=(s.beamX-120)*.00061+drift*.004;
      tray.rotation.x=-.067+shift*.063;
      if(lastSerial!==s.activeLocker){
        const g=serial.getContext('2d');
        g.fillStyle='#182626';g.fillRect(0,0,192,44);
        g.fillStyle='#d7e7dc';g.textAlign='center';g.font='bold 29px monospace';
        g.fillText('LOKER 0'+(s.activeLocker+1),96,33);
        serialMap.needsUpdate=true;lastSerial=s.activeLocker;
      }
      badge.visible=lk.isEmpty;
      body.visible=ghostShadow.visible=!lk.isEmpty;
      wrist.visible=arm.visible=false;
      if(lk.isEmpty)return;
      silhouette.hand=null;
      ink.clearRect(0,0,240,360);
      d.drawInspect(ink,t,Math.floor(t*6)/6,[],silhouette);
      map.needsUpdate=true;
      if(lastCut!==s.activeLocker||wasOpen!==peel||t<lastTime||t-lastTime>.042){
        const breathe=silhouette.breath;
        const intake=wake?1.4+sin(PI*clamp(wake*3))*5.84:0;
        for(let j=0;j<pos.count;j++){
          let z=base[j]+nose[j]*(peel?1:.67)+chest[j]*(breathe*.71+intake)+jaw[j]*wake*7.33;
          pos.setZ(j,z);
        }
        clothGeometry.computeVertexNormals();pos.needsUpdate=true;
        lastCut=s.activeLocker;lastTime=t;wasOpen=peel;
      }
      if(silhouette.hand){
        const h=silhouette.hand;
        wrist.visible=arm.visible=true;
        wrist.position.set(h.wristX-120+silhouette.cx,180-h.wristY-silhouette.cy,19+h.grip*8+h.tension*2);
        wrist.rotation.set(-h.grip*.38,h.tension*.4,-h.roll);
        target.set(-2,19,0).applyQuaternion(wrist.quaternion).add(wrist.position);
        start.set(36,-10+silhouette.breath,12);
        arm.scale.y=target.distanceTo(start)+3;
        arm.position.copy(start).lerp(target,.5);
        arm.quaternion.setFromUnitVectors(armAxis,target.sub(start).normalize());
        digits.forEach(({bone,end},j)=>{
          const load=clamp((h.grip-(4-j)*.14)*4),curl=still?0:sin(t*4.6-j*.77)*.31;
          bone.rotation.z=(j-2)*.17-h.tension*(.16+curl*(1-load));
          bone.rotation.x=h.tension*(load*.886+curl*.517);
          end.rotation.x=h.tension*(load*1.35-.36+curl);
        });
      }
    }

    const dustGeometry=new T.BufferGeometry(),coords=[];
    for(let i=0;i<165;i++)coords.push(r()*602-301,r()*375-146,30+r()*298);
    dustGeometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const dust=new T.Points(dustGeometry,new T.PointsMaterial({size:.412,color:'#e3f3eb',transparent:true,opacity:.36,depthWrite:false}));
    scene.add(dust);
    let ready=false;
    return {scene,dispose(){spectres.forEach(tex=>tex.dispose())},render(d,frame){
      if(!ready){
        for(const plate of [...d.morgue,...d.shroud])spectres.push(texture(plate));
        d.rects.forEach((rect,i)=>{
          const finish=surface(248,272,(g,w,h,q)=>{
            k.patina(g,w,h,q,'#667e81','steel');
            g.drawImage(d.hatchWear[i],0,0,w,h);
          },92+i);
          drawers.push(drawer(rect,i,finish,spectres[0]));
        });
        // Shader compilation alone still defers binding the cloth vertices
        // and drawer textures until the first click. Prime one clipped pixel
        // before the first public frame, then clear it with the normal draw.
        camera.position.z=focus;
        room.visible=false;
        const crop=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
        try{
          renderer.setScissor(0,0,1,1);renderer.setScissorTest(true);
          renderer.render(scene,camera);
        }finally{
          renderer.setScissor(crop);renderer.setScissorTest(test);room.visible=true;
        }
        ready=true;
      }
      const s=d.state,t=s.time,still=frame.reducedMotion;
      const examine=s.phase!=='start'&&s.viewMode==='inspect';
      const dread=s.phase==='climax_dread',dawn=s.phase==='climax_win'?clamp(s.climaxTimer/s.climaxDuration):0;
      const sun=frame.lowFlash||still?s.blackoutTimer>0?.18:1:s.neonLevel;
      const panic=s.phase==='playing'?clamp((100-s.calm)/100+(s.bang?.34:0)+(s.corpseEyeOpen?.32:0)):.15;
      const span=Math.max(240,frame.aspect*360),tall=Math.max(360,240/frame.aspect);
      camera.position.set(0,0,focus);
      camera.fov=2*Math.atan(tall*.5/focus)*180/PI;
      camera.aspect=frame.aspect;
      camera.updateProjectionMatrix();
      room.visible=!examine;slab.visible=examine;
      red.intensity=0;
      if(examine)inspect(d,frame);
      else wall(d,frame);
      light.intensity=dread?.27:.39+.572*sun+dawn*1.74;
      spill.intensity=(dread?.08:.53*sun)+dawn*.43;
      lamp.intensity=(dread?5100:examine?15680:24600)*sun;
      lamp.position.set(-36,128,examine?104:73);
      search.position.set(s.beamX-120,180-s.beamY,examine?145:108);
      search.intensity=(dread?4300:s.blackoutTimer>0?15400:12300)*(examine?1.21:1);
      search.distance=examine?258:201;
      glass.color.set(dawn?'#fee7a3':'#98bfca').multiplyScalar(.51+dawn*.68);
      blueTube.color.set('#c6fffb').multiplyScalar(dread?.09:sun);
      amberGlow.material.opacity=.39+panic*.31;
      emergency.intensity=examine?3610:6304+panic*3370;
      dust.position.y=still?0:sin(t*.39)*18;
      dust.position.x=still?0:sin(t*.62)*13;
      dust.visible=!still;
      film.begin(frame,t);
      film.U.cold.value=clamp(-s.roomTemp/11);
      film.end(frame,{panic,flash:s.flashAmt,blind:s.darkBlind});
      renderer.render(scene,camera);
    }};
  }
})(window);
