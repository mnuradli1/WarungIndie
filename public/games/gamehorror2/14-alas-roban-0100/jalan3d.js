// The verge, lane markings, furniture and events are in one coordinate
// system. Depth is positive away from the windscreen. Units are metres.
(function(global){
  'use strict';
  const sin=Math.sin,cos=Math.cos,tau=Math.PI*2;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const offset=(z,bend)=>bend*z*z*.0022;
  function obstructions(T,scene) {
    const {sin,cos}=Math;
    let seed=211;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const group=new T.Group();
    const bark=new T.MeshPhongMaterial({vertexColors:true,specular:0x21180d,shininess:9,side:T.DoubleSide});
    const kit=global.NightVisitors.geometry(T,bark);
    const {ball,loft,rod,seam,tone,bone}=kit;
    const log=bone(group,0,.01,0),hole=bone(group,0,.028,0),wood=0x493323;
    const hubs=[[1.16,.285,.25],[.77,.26,.17],[.28,.249,.16],[-.24,.275,.05],[-.94,.295,-.13],[-1.36,.266,-.3]];
    for(let i=1;i<hubs.length;i++)rod(log,tone(wood,.61+rand()*.39),hubs[i-1],hubs[i],.294-i*.007,.287-i*.007,11);
    for(let i=0;i<17;i++){
      const a=i*6.283/17, r=.275;
      const track=hubs.map(([x,y,z])=>[x+.046*(rand()-.5),y+r*sin(a)+rand()*.031,z+r*cos(a)+rand()*.027]);
      seam(log,tone(wood,.34+rand()*.83),track,.044*rand()+.021,.013);
    }
    for(let i=0;i<4;i++){
      const d=.278-.064*i,x=1.16+i*.026;
      rod(log,i%2?0x8f5a2c:0xc0955c,[x,.285,.25],[x+.046,.289,.257],d,d*.99,14);
    }
    for(let i=0;i<13;i++){
      const y=rand()*.49+.08;
      rod(log,0x937146,[-1.31,y,-.24],[-1.55+rand()*.19,y+.045,-.32+rand()*.12],.043,.004,5);
    }
    seam(log,wood,[[-.65,.39,.08],[-.47,.66,.11],[-.2,.87,.24],[.24,1.06,.08]],.077,.026);
    rod(log,wood,[-.28,.82,.18],[-.47,1.03,.12],.049,.018);
    seam(log,wood,[[.55,.42,.22],[.72,.61,.45],[1.07,.7,.73]],.064,.028);
    for(let j=0;j<13;j++)ball(log,j%2?0x504d1b:0x48351e,rand()*2.64-1.28,.044,rand()*.7+.25,.126,.019,.052,[0,rand()*4,0],6);
    // A torn wet edge around a black pothole. The crescent is placed just
    // inside its lip, never over the tyre path in the adjacent lane.
    const rim=[[.01,1.22,1.15],[.026,1.16,1.09],[.091,1.04,.96],[.086,.93,.91],[.011,.86,.83]];
    loft(hole,0x393634,rim,30,(p,a,i)=>{
      const r=1+sin(7*a)*.045+cos(3*a)*.08;
      p.x*=r;p.z*=r;
      p.y+=rand()*.032;
      return i>2?.34:.61+rand()*.86;
    });
    for(let i=0;i<27;i++){
      const a=i*.23,w=.035+rand()*.071;
      ball(hole,i%4?0x433930:0x574b40,sin(a)*1.141,.063,cos(a)*1.08,w,.031+w*.58,.106,[0,a,0],6);
    }
    kit.finish();
    const pool=new T.Mesh(new T.CylinderGeometry(.953,.8,.032,25),
      new T.MeshStandardMaterial({color:0x091015,roughness:.21,metalness:.48}));
    pool.position.y=.034;hole.add(pool);
    const shine=new T.Mesh(new T.RingGeometry(.856,.896,19,1,.51,2.28),
      new T.MeshBasicMaterial({color:0x7d7765,side:T.DoubleSide}));
    shine.rotation.x=-Math.PI*.5;shine.position.y=.065;hole.add(shine);
    return Array.from({length:8},()=>{
      const fresh=group.clone();
      fresh.userData={log:fresh.children[0],hole:fresh.children[1]};fresh.visible=false;
      scene.add(fresh);
      return fresh;
    });
  }

  function build(T,scene,maps,crowns,mistTexture,glow){
    let seed=1413;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const base=new T.BufferGeometry(),xyz=[],uv=[],ink=[],idx=[];
    // A convex crown gives two narrow streams of specular light. The two
    // drainage channels flow into low dirt banks instead of vertical walls.
    const shape=[[-83,-.77,.03],[-12,.61,.2],[-7.7,.34,.5],[-6.3,.08,.69],[-5.72,-.12,.64],
      [-5.1,-.055,.72],[-4.94,-.016,.92],[-3.92,0,1],[-3.2,.011,1],
      [-2,.018,1],[-.85,.025,1],[0,.031,1]];
    shape.push(...shape.slice(0,-1).reverse().map(([x,y,l])=>[-x,y,l]));
    const m=shape.length;
    for(let i=0;i<=88;i++){
      const d=i*1.65-9;
      for(let j=0;j<m;j++){
        const [x,y,l]=shape[j],a=i*m+j,edge=Math.abs(x)>5.1;
        xyz.push(x,y+(edge?.063*sin(i*1.05+j*1.7):0),-d);
        uv.push(clamp(.5+x/10.52,.007,.993),d/32);
        ink.push(l,edge?l*1.2:l,edge?l*.7:l);
        if(i&&j)idx.push(a-m-1,a-m,a-1, a-m,a,a-1);
      }
    }
    const positions=new T.Float32BufferAttribute(xyz,3);
    positions.setUsage(T.DynamicDrawUsage);
    base.setAttribute('position',positions);
    base.setAttribute('color',new T.Float32BufferAttribute(ink,3));
    base.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    base.setIndex(idx);base.computeVertexNormals();
    maps.map.repeat.set(1,1);maps.roughnessMap.repeat.set(1,1);
    const road=new T.Mesh(base,new T.MeshStandardMaterial({
      ...maps,vertexColors:true,roughness:.89,metalness:.19,bumpMap:maps.roughnessMap,bumpScale:.007
    }));
    road.frustumCulled=false;scene.add(road);
    const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x14100a,side:T.DoubleSide});
    const dull=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const one=new T.Object3D(),proto=new T.Group();
    const kit=global.NightVisitors.geometry(T,mat);
    const {box,loft,ball,rod,seam,bone,tone}=kit;
    const trunk=bone(proto),fern=bone(proto),marker=bone(proto),pole=bone(proto),fogpost=bone(proto);
    // Jati bark has deep longitudinal furrows. Split limbs leave a dark
    // inner scar. Low aerial roots cut across the ditch, below lane height.
    loft(trunk,0x443429,[[-.5,.64,.74],[.52,.43,.44],[2,.32,.36,.08,.1],[4,.31,.3,.05,-.13],
      [5.65,.24,.27,.18,-.41],[7.7,.13,.17,.06,-.67],[10,.05,.08,-.21,-1]],14,
      (v,a,i)=>{const f=sin(7*a+i*.16)*.083;v.x*=1+f;v.z*=1+f;return .76+f*3.1+random()*.21});
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      rod(trunk,0x322519,[.1*sin(a),.59,.18*cos(a)],[sin(a)*1.26,-.21,cos(a)*1.2],.21,.045,5);
      const h=3.71+random()*3.5;
      const twig=[sin(a)*1.14,h+.88,cos(a)*1.04];
      rod(trunk,0x3c3127,[-.27,h,.14],twig,.132,.094,6);
      rod(trunk,0x322c21,twig,[sin(a)*3.86,h+1.46,cos(a)*3.05],.097,.027,5);
      rod(trunk,0x2c221c,twig,[sin(a+.4)*2.32,h+2.16,cos(a+.65)*1.61],.063,.014,4);
    }
    for(let i=0;i<11;i++){
      const a=i*2.4,r=.38+.81*random(),h=.44+random()*.49;
      const x=sin(a)*r,z=cos(a)*r;
      const stem=[x*.48,h,z*.48];
      const leaf=tone(i%2?0x3a4b29:0x4f5433,random()*.71+.53);
      rod(fern,leaf,[0,0,0],stem,.026,.047,3);
      rod(fern,leaf,stem,[x,h*.76,z],.092,.001,3);
    }
    box(marker,0x837760,0,.44,0,.19,.92,.18);
    box(marker,0x333127,0,.57,0,.195,.22,.195);
    box(marker,0x221d16,0,.94,0,.16,.072,.16);
    box(fogpost,0x493b30,0,.37,0,.14,.76,.14);
    rod(pole,0x393633,[0,0,0],[0,7,0],.121,.086,7);
    box(pole,0x25201b,0,6.39,0,2.62,.13,.13);
    for(let s of [-1,1]){
      for(let x of [.67,1.16])rod(pole,0x867768,[x*s,6.43,0],[x*s,6.71,0],.072,.058,6);
      seam(pole,0x131517,[[s*.96,6.67,0],[s*.92,6.26,-6],[s*.93,6.1,-13],[s*.96,6.42,-21],[s*.96,6.67,-25]],.022);
    }
    kit.finish();

    // Recycle each family in one GPU draw. Updating a few hundred small
    // matrices costs less than rebuilding the forest as it rounds a bend.
    const batches=[];
    function family(geometry,material,items) {
      const mesh=new T.InstancedMesh(geometry,material,items.length);
      mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(mesh);
      batches.push({mesh,items});
      return mesh;
    }
    function model(group,items,material=mat){return family(group.children[0].geometry,material,items)}
    const trees=[],leaves=[[],[],[]],bushes=[],posts=[],reflectors=[],studs=[],streaks=[],power=[],rails=[],masts=[];
    for(let i=0;i<84;i++){
      const side=i%2?1:-1,deep=i>=60;
      const row={x:side*((deep?13:6.52)+random()*(deep?5.34:4.32)),
        z:i*2.06+random()*2.2,sx:.77+random()*.95,sy:.72+random()*.43,rz:side*(random()-.67)*.18,
        ry:random()*tau,y:.12,type:'forest'};
      trees.push(row);
      for(let layer=0;layer<(deep?1:2);layer++){
        const radius=4.6+random()*4.3;
        leaves[(i+layer)%3].push({x:row.x-side*1.68,z:row.z+.35*layer,y:row.sy*7.25+layer*.5,
          sx:radius*1.19,sy:radius,rx:-.11,ry:(random()-.53)*.8+layer*1.23,type:'forest'});
      }
    }
    for(let i=0;i<17;i++){
      leaves[i%3].push({x:random()*3.2-1.6,z:i*7.65,y:8.03+random()*2.04,rx:1.22,
        ry:0,rz:random()-.5,sx:16.5,sy:10.23,type:'arch'});
    }
    for(let i=0;i<123;i++){
      const side=i%2?1:-1,scale=random()+.44;
      bushes.push({x:side*(5.75+random()*2.78),z:i*1.016+random()*.46,y:0,ry:i*5,
        sx:scale,sy:.51+random()*.91,sz:scale,type:'forest'});
    }
    for(let i=0;i<26;i++){
      const s=i%2?1:-1,z=Math.floor(i/2)*9.6,spot={x:s*5.36,y:.01,z,side:s};
      posts.push(spot);
      reflectors.push({...spot,y:.79,type:'flare'});
      streaks.push({...spot,x:s*4.74,y:.035,z:z-.93,type:'shine',rx:-Math.PI/2,sx:.48,sy:3.7});
    }
    for(let i=0;i<62;i++){
      const z=Math.floor(i/2)*4.02,s=i%2?1:-1;
      studs.push({x:1.403*s,z,y:.049,type:'stud'});
    }
    for(let i=0;i<5;i++)power.push({x:-6.29,y:.06,z:i*25+8});
    for(let i=0;i<68;i++){
      const z=Math.floor(i/2)*3.664,s=i%2?1:-1;
      masts.push({x:s*5.63,y:-.02,z,type:'rail'});
      rails.push({x:s*5.59,y:.55,z:z+1.84,type:'rail'});
    }
    model(trunk,trees,dull);model(fern,bushes,dull);model(marker,posts);model(pole,power);
    model(fogpost,masts);
    family(new T.BoxGeometry(.13,.30,3.75),new T.MeshStandardMaterial({color:0x5c6766,roughness:.54,metalness:.28}),rails);
    for(const [i,group] of leaves.entries()){
      crowns[i].transparent=false;
      crowns[i].alphaTest=.38;
      family(new T.PlaneGeometry(1,1),crowns[i],group);
    }
    const plate=new T.BoxGeometry(.195,.131,.185);
    const lightballs=family(plate,new T.MeshBasicMaterial({color:0xff6a37}),reflectors);
    const yellow=family(new T.BoxGeometry(.066,.019,.124),new T.MeshBasicMaterial({color:0xb6ad95}),studs);
    const plane=new T.PlaneGeometry(1,1);
    const star=family(plane,new T.MeshBasicMaterial({map:glow,color:0xff5929,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),
      reflectors.map(l=>({...l,z:l.z-.146,sx:1.25,sy:1.04})));
    const streak=family(plane,new T.MeshBasicMaterial({map:glow,color:0xf4681c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.4}),streaks);
    const haze=family(plane,new T.MeshBasicMaterial({map:mistTexture,color:0x91a6ae,transparent:true,opacity:.43,depthWrite:false,
      fog:true}),Array.from({length:16},(_,i)=>({x:(i%5-2)*3.46,y:.92+(i%3)*.55,z:i*7.64+4,sx:13.74,sy:4.51,type:'haze'})));
    let accumulated=0,previousCurve=NaN,km=-1;
    function update(state,frame,step,bend,beam){
      if(km>1&&state.km<.01)accumulated=0;
      km=state.km||0;
      accumulated+=step;
      const t=state.t||0;
      // UV increases away from the driver. A positive shift moves the
      // paint towards the dashboard at the same speed as the marker posts.
      maps.map.offset.y=maps.roughnessMap.offset.y=accumulated/32%1;
      if(Math.abs(previousCurve-bend)>.00025 || !Number.isFinite(previousCurve)){
        previousCurve=bend;
        for(let i=0;i<positions.count;i++){
          const x=xyz[i*3],d=-xyz[i*3+2];
          positions.setX(i,x+offset(d,bend));
          positions.setY(i,xyz[i*3+1]+bend*clamp(x,-6,6)*.012*clamp((d-2)/22));
        }
        positions.needsUpdate=true;
      }
      const bridge=km>=8.085&&km<8.44;
      const edge=bridge||km>4.61&&km<5.91||(km>.72&&km<1.19);
      const high=!!state.highBeam;
      const nearest=high?88:66;
      const mobile=frame.width<=820;
      const service=!!state.service;
      star.material.opacity=beam*(high?.92:.65);
      streak.material.opacity=beam*(high?.67:.45);
      yellow.material.color.setScalar(beam*(high?.51:.36));
      lightballs.material.color.setHex(0xff7033).multiplyScalar(beam*1.21);
      haze.material.opacity=service?.18:state.stalled?.34:.27;
      for(const {mesh,items} of batches){
        let draw=0;
        for(let i=0;i<items.length;i++){
          const b=items[i],loop=b.type==='rail'?124.576:b.type==='stud'?124.62:b.type==='haze'?122.24:125;
          let d=((b.z+5-accumulated*(b.type==='haze'?.78:1))%loop+loop)%loop-5;
          if(d>nearest+13||d<-3.5)continue;
          if(b.type==='rail'&&!edge)continue;
          if(b.type==='forest'&&(d>(mobile?39:54) && mesh.material===dull || bridge && d<19))continue;
          if(b.type==='arch'&&(bridge||d>55))continue;
          if(b.type==='shine'&&d>36)continue;
          if((b.type==='flare'||b.type==='stud')&&d>nearest)continue;
          if(service&&Math.abs(b.x)>4.81&&d<17)continue;
          const wind=b.type==='haze'&&!frame.reducedMotion?sin(t*.49+i)*1.22:0;
          one.position.set(b.x+offset(d,bend)+wind,b.y+(Math.abs(b.x)<5?bend*b.x*.012*clamp((d-2)/22):0),-d);
          one.rotation.set(b.rx||0,(b.ry||0)-(b.type==='rail'||b.type==='shine'?Math.atan(d*.0044*bend):0),b.rz||0);
          one.scale.set(b.sx||1,b.sy||1,b.sz||1);
          one.updateMatrix();mesh.setMatrixAt(draw++,one.matrix);
        }
        mesh.count=draw;mesh.visible=draw>0;
        if(draw)mesh.instanceMatrix.needsUpdate=true;
      }
    }
    return {update};
  }
  global.JalanRoban={build,offset,obstructions};
})(window);
