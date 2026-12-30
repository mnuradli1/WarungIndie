// The passenger in the mirror, the driver at the window and the figures
// on the road share physical dimensions, but have independent behaviours.
(function(global){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,x)=>a+(b-a)*x;
  const profiles={
    aji:{headgear:'towel',coat:0x626a66,accent:0xbf762b,feetType:'boots',skin:0xb8825e},
    kuntilanak:{headgear:'long_hair',coat:0x958f80,accent:0x47483f,feetType:'floating',skin:0x999c90},
    pocong:{headgear:'shroud_hood',coat:0xada78f,accent:0x635d51,feetType:'shroud',skin:0x605348},
    corpse:{headgear:'cap',coat:0x4a382e,accent:0x584935,feetType:'boots',role:'g_gang',skin:0x7f715b},
    shadow:{headgear:'hoodie',coat:0x151819,accent:0x1d1c1c,feetType:'shroud',role:'g_nisan',skin:0x4c4643},
    genderuwo:{headgear:'towel',coat:0x34231a,accent:0x29211d,feetType:'reversed',skin:0x593125,role:'g_ojol_palsu'},
    montir:{headgear:'towel',coat:0x554435,accent:0x693c34,feetType:'boots',skin:0x805a45,role:'g_gang'},
    penumpang:{headgear:'kerudung',coat:0x3d3931,accent:0x44362e,feetType:'floating',skin:0x827565,role:'g_nenek'}
  };
  function resident(T,owner,distant=false){
    let current,actor;
    const anchor=new T.Group();owner.add(anchor);anchor.visible=false;
    return {
      anchor,
      pose(kind,t,o){
        kind=profiles[kind]?kind:'kuntilanak';
        if(current!==kind){
          actor?.dispose();current=kind;
          actor=global.NightVisitors.make(T,{...profiles[kind],id:'alas_'+kind,isGhost:kind!=='aji',distant});
          anchor.add(actor.root);
          if(kind==='genderuwo')actor.root.scale.set(1.48,1.32,1.44);
          if(kind==='pocong')actor.root.scale.set(1.09,1.075,1);
        }
        anchor.visible=true;
        actor.update(t,o);
        return actor;
      },
      hide(){anchor.visible=false},
      get actor(){return actor}
    };
  }

  // Separate wrists follow two points on the rim. The forearms point back
  // to fixed elbows so the sleeves cannot rotate through the instrument pod.
  function controls(T,deck,rim) {
    const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x342c29,shininess:26,side:T.DoubleSide});
    const {loft,ball,rod,seam,box,bone,tone,finish}=global.NightVisitors.geometry(T,material);
    const palms=[];
    const hide=0x27231e, flesh=0xa2775a, sleeve=0x38404a, warm=0x8c4d36,grey=0x807264;
    for(let s of [-1,1]){
      const grip=bone(deck),wrist=bone(grip),elbow=bone(deck),finger=bone(wrist);
      const right=s===1;
      palms.push({s,grip,wrist,elbow,right,finger,point:new T.Vector3(),elbowPos:new T.Vector3(.294*s,-.682,-.337)});
      wrist.scale.setScalar(.01);
      loft(wrist,flesh,[[-8,2.4,2.73,4.74,1.96*s],[-6,3,3.24,4.44,1.45*s],
        [-5,3.34,3.15,4.21,.81*s],[-2,3.41,2.45,3.88,.64*s],[1,3.45,2.61,3.56,.76*s],
        [3,3.02,2.41,3.8,.56*s],[4,1.61,1.83,3.1],[4.6,.16,.5,3.41]],14);
      ball(wrist,tone(flesh,.86),s*1.46,-1.68,4.62,2.42,2.56,1.73,[.128,s*.28,.07]);
      for(let i=0;i<4;i++){
        const y=2.94-i*1.96,d=(i>2?.89:1.05);
        // Each knuckle wraps the far side of the leather. Nail plates
        // sit just inside the finger arc, separated from the rim.
        const a=[2.8*s,y,3.88],b=[3.87*s,y+.16,1.21],c=[2.22*s,y+.12,-1.86],e=[-.25*s,y-.28,-2.76];
        ball(finger,tone(flesh,.91),...a,1.21*d,1.19*d,1.36*d);
        rod(finger,flesh,a,b,1.16*d,1.04*d);
        ball(finger,tone(flesh,.79),...b,1.05*d,1.14*d,1.11*d);
        rod(finger,flesh,b,c,1.07*d,.92*d);rod(finger,flesh,c,e,.94*d,.78*d);
        ball(finger,tone(flesh,.86),...e,.83*d,.82*d,.86*d);
        seam(finger,tone(warm,.64),[[s*3.41,y+.91,4.11],[s*2.46,y+1.01,4.91],[s*1.31,y+.78,5.32]],.097,.019);
        seam(wrist,tone(flesh,1.18),[[s*(i-1.6)*.84,-4.2,6.13],[s*(i-1.5),-2.46,6.14],[s*(i-1),-.51,5.94]],.096,.039);
      }
      rod(wrist,flesh,[-1.48*s,.14,4.2],[-3.49*s,2.43,2.8],1.77,1.37);
      ball(wrist,tone(flesh,.92),-3.35*s,2.29,2.81,1.51,1.58,1.48);
      rod(wrist,flesh,[-3.36*s,2.19,2.79],[-3.51*s,4.84,.89],1.43,1.06);
      ball(wrist,flesh,-3.44*s,4.86,.96,1.13,1.22,1.08);
      ball(wrist,0xc18b74,-3.61*s,4.58,1.86,.86,1.1,.34,[-.36,0,s*.1]);
      if(right){
        for(let i=0;i<3;i++)seam(wrist,0x774636,[[-2.1,-1.8+i*.25,5.07],[-.58,-.42+i*.23,6.14],
          [.76,-.67+i*.25,6.12]],.031,.09);
      }
      loft(elbow,sleeve,[[0,.051,.049],[.24,.054,.056],[.36,.052,.055],[.48,.048,.052],
        [.6,.06,.056],[.73,.051,.049],[.81,.049,.048],[.88,.045,.042],[.9,.037,.038],[.91,.01,.01]],
        16,(v,a,k)=>{const q=Math.sin(8*a+k*.86);v.x*=1+.054*q;return .76+.19*q});
      loft(elbow,hide,[[.77,.054,.051],[.78,.057,.052],[.855,.052,.048],[.86,.046,.046]],14);
      loft(elbow,flesh,[[.827,.036,.033],[.91,.033,.033],[1,.032,.031]],12);
      if(!right) {
        box(elbow,grey,.013,.835,.049,.039,.081,.008);
        box(elbow,0x131810,.013,.837,.054,.032,.062,.004);
        for(let j=0;j<4;j++)box(elbow,0x9b974e,.001+j*.0066,.835,.057,.003,.031,.002);
      }
      // Defroster vents and the worn left/right stalks.
      box(deck,0x121618,s*.491,-.318,-.86,.183,.127,.049);
      for(let l=0;l<6;l++)box(deck,0x37352e,s*.492,-.357+l*.017,-.827,.153,.006,.021);
      rod(deck,hide,[0,-.376,-.807],[s*.296,-.254,-.777],.012,.015);
      rod(deck,0x272621,[s*.212,-.284,-.769],[s*.307,-.249,-.774],.021,.025);
      for(let i=0;i<3;i++)rod(deck,0x5a5448,[s*(.243+i*.008),-.272+i*.003,-.768],[s*(.247+i*.008),-.271+i*.003,-.77],.023);
      for(let i=0;i<24;i++){
        const a=s*(.12+i*.119);
        rod(rim,0x8d603f,[Math.sin(a)*.207,Math.cos(a)*.207,.0194],
          [Math.sin(a+.025)*.208,Math.cos(a+.025)*.208,.0195],.00134,.0012,4);
      }
    }
    const bronze=bone(rim,0,0,.032);
    for(let i=0;i<3;i++)box(bronze,i%2?0x595344:0x96876c,(i-1)*.009,0,0,.005,.022,.003,[0,0,-.32]);
    finish();
    const axle=new T.Vector3(1,0,0),forward=new T.Vector3(0,1,0),v=new T.Vector3(),q=new T.Quaternion();
    let low=false,shift=0,initial=true;
    return function(state,frame){
      if(!initial && low!==!!state.engine?.low)shift=1;
      low=!!state.engine?.low;initial=false;
      shift=Math.max(0,shift-frame.dt*2.8);
      const horn=clamp((state.hornCooldown||0)*1.52);
      const still=frame.reducedMotion,shaking=clamp(state.hitFlash||0);
      for(const {s,grip,wrist,elbow,right,finger,point,elbowPos} of palms){
        const lift=still?0:!right?Math.sin(Math.PI*shift):0;
        const press=right&&!still?Math.sin(horn*Math.PI):0;
        const slide=clamp(rim.rotation.z,-1,1)*.79;
        const angle=s*1.088-slide;
        point.set(.215*Math.sin(angle),.215*Math.cos(angle),0);
        q.setFromAxisAngle(axle,rim.rotation.x);
        point.applyQuaternion(q).add(rim.position);
        point.x-=press*.105+s*lift*.02;
        point.y-=.21*lift+.056*press;
        point.z+=.066*lift+.016*press;
        grip.position.copy(point);
        grip.rotation.set(rim.rotation.x,0,s*(.31+press*.12)+slide*.33);
        finger.rotation.z=s*.117+slide*.49;
        finger.rotation.y=-s*(.04+press*.41+lift*.32);
        wrist.rotation.x=still?0:Math.sin((state.t||0)*14)*shaking*.063;
        elbow.position.copy(elbowPos);
        // Carry the wrist joint through the same rotation as the palm.
        // Its overlap with the forearm is maintained even at full lock.
        v.set(s*.014,-.057,.043).applyQuaternion(grip.quaternion).add(point).sub(elbowPos);
        elbow.scale.y=v.length();
        elbow.quaternion.setFromUnitVectors(forward,v.normalize());
      }
    };
  }

  function rear(T,renderer,group,glass,film,ink) {
    const room=new T.Scene(),rearCam=new T.PerspectiveCamera(22.2,3.853,.09,9);
    rearCam.position.set(0,1.26,.012);rearCam.lookAt(0,1.23,-1.6);
    room.background=new T.Color(0x05090d);
    const rt=new T.WebGLRenderTarget(576,150,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    const amber=new T.PointLight(0xfcd194,.93,3.2,1.35);
    amber.position.set(.26,1.6,-.68);
    const tail=new T.PointLight(0xdb4a2c,.45,3.5,1.32);tail.position.set(-.28,1.56,-2.31);
    const fill=new T.HemisphereLight(0x91a9ba,0x5a453d,.81);
    room.add(amber,tail,fill);
    const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x1b2022,shininess:14,side:T.DoubleSide});
    const {box,ball,rod,seam,finish}=global.NightVisitors.geometry(T,material);
    const grey=0x343538,trim=0x574c41;
    box(room,0x1e2327,0,.64,-2.12,2.36,.63,.67);
    box(room,0x1e1c1b,0,1.69,-2.02,2.4,.12,1);
    for(let i=-1;i<=1;i++){
      const x=i*.59;
      box(room,grey,x,.943,-1.99,.58,.41,.21,[-.11,0,0]);
      for(let s of [-1,1]){
        rod(room,0x6d6054,[x+s*.108,1.08,-1.917],[x+s*.108,1.28,-1.916],.009);
        seam(room,0x5d5851,[[x+s*.221,.79,-1.875],[x+s*.221,1.086,-1.897],[x+s*.196,1.12,-1.9]],.006);
      }
      box(room,0x292d2e,x,1.231,-1.928,.362,.227,.158,[-.08,0,0]);
      seam(room,0x665947,[[x-.145,1.326,-1.849],[x,1.345,-1.85],[x+.145,1.326,-1.849]],.006);
      for(let r=0;r<4;r++)rod(room,0x1f2120,[x-.136,1.184+r*.033,-1.844],[x+.136,1.184+r*.033,-1.844],.0037);
    }
    for(const s of [-1,1]){
      box(room,trim,s*.935,1.39,-1.92,.204,.69,.32,[.16,-s*.38,s*.29]);
      box(room,0x111413,s*.924,1.31,-1.731,.068,.76,.073,[0,0,-s*.36]);
      box(room,0x181e1d,s*.976,1.28,-1.6,.18,.62,.28);
      for(let r=0;r<6;r++)rod(room,0x393337,[0,1.23+.048*r,-2.37],[s*1.27,1.23+.048*r,-2.37],.002);
      ball(room,0x501c12,s*.376,1.2,-2.38,.37,.053,.052);
    }
    finish();
    const shade=new T.Mesh(new T.PlaneGeometry(.366,.095),
      new T.MeshBasicMaterial({map:film,transparent:true,depthWrite:false}));
    shade.position.z=.016;shade.renderOrder=3;group.add(shade);
    glass.material.map=rt.texture;
    glass.material.color.setScalar(2.31);
    const person=resident(T,room);
    let last=-10,active=false,seat=-1,previousFlash=0,prevLook=-1;
    function paint(s,frame){
      const t=s.t||0, b=s.backseat||{}, z=clamp(s.mirrorZoom||0);
      const flash=clamp(s.cabinFlash||0),stealth=s.mode==='start'&&Math.sin(t*.46)>.91;
      const on=!!(b.active||stealth||s.mode==='dread'&&s.pendingOver?.causeKey==='backseat');
      const refresh=on||flash>.02||z>.03;
      if(on===active&&b.seat===seat&&Math.abs(flash-previousFlash)<.075&&Math.abs(prevLook-z)<.04&&
         Math.abs(last-t)<(refresh?.035:.192))return;
      active=on;previousFlash=flash;prevLook=z;seat=b.seat;last=t;
      const focus=clamp((b.stareTime||0)/2.5);
      const slide=clamp((b.slide||0)/.48);
      const move=frame.reducedMotion?0:Math.sin(slide*Math.PI);
      const slip=frame.reducedMotion?0:s.mirrorSlip||0;
      const direction=Math.sign((seat??1)-(b.from??1));
      const index=on&&!stealth?mix(seat??1,b.from??seat??1,slide*slide*(3-2*slide)):1;
      const dx=(index-1)*.562;
      const reach=clamp(1-(b.patience??5)/3);
      amber.intensity=.44+z*1.06+flash*(frame.lowFlash?.64:1.15);
      amber.position.x=dx*.86-.21;amber.color.setHex(b.receipt?0xffc882:z>.1?0xd4dcce:0x98aac2);
      tail.intensity=s.pads?.down?1.13:.79;
      if(on) {
        const actor=person.pose(stealth?'kuntilanak':b.kind,t,{
          still:frame.reducedMotion,stalk:focus*.65,scare:reach*.32,expose:b.seenInMirror?.79+focus*.21:.36,
          look:-dx*.83+direction*move*.95,nod:.18-z*.19+move*.34,offer:reach*.89
        });
        const bring=focus*.18+reach*.08;
        person.anchor.position.set(dx*(1-bring*.52),1.291-actor.height*1.58-
          ((b.kind==='kuntilanak'||stealth)?.15:0)-move*.104+(stealth?-.045:0),-1.501+bring);
        person.anchor.rotation.z=(seat===2?-1:1)*slip*.094+move*direction*.078;
        person.anchor.rotation.y=-dx*.29;
        actor.head.rotation.z+=move*direction*.24+(seat===2?-1:1)*slip*.32;
      }else person.hide();
      const previous=renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      try{renderer.render(room,rearCam)}finally{renderer.setRenderTarget(previous)}
      const w=ink.canvas.width,h=ink.canvas.height;
      ink.clearRect(0,0,w,h);
      // Condensation, passing lights of the vehicle behind, dry rub marks.
      const coat=ink.createRadialGradient(.5*w,.48*h,25,.5*w,.48*h,w*.52);
      coat.addColorStop(0,'rgba(62,84,96,.09)');coat.addColorStop(1,'rgba(3,8,9,.4)');
      ink.fillStyle=coat;ink.fillRect(0,0,w,h);
      for(let i=1;i<46;i++){
        const px=i*59%w,py=3+(i*27)%h;
        if(px>54&&px<w-54&&py>16&&py<h-14)continue;
        ink.strokeStyle='rgba(185,203,200,.26)';ink.lineWidth=1;
        ink.beginPath();ink.arc(px,py,.6+i%3,0,2.24);ink.stroke();
      }
      if(s.mode==='playing'&&s.speedKmh>1&&!frame.reducedMotion){
        for(let i=0;i<3;i++)for(const k of [-1,1]){
          const p=((s.roadScroll||0)*.276+i/3)%1;
          ink.fillStyle='rgba(242,118,45,'+((1-p)*.78)+')';
          ink.fillRect(w/2+k*(.4-.245*p)*w,14+p*33,3-p*1.7,2);
        }
      }
      if(on&&!stealth){
        if(z>.23)for(let j=0;j<3;j++){
          const x=(.5+(j-1)*.264)*w;
          const aimed=s.glassSeat===j&&b.seenInMirror&&!slide&&s.mirrorHeld;
          if(aimed){
            ink.strokeStyle='#f5ce83';ink.lineWidth=2;
            ink.strokeRect(x-w*.123,5,w*.246,h-15);
            ink.fillStyle='#ffd698';ink.fillRect(x-11,3,22,5);
          }
          ink.fillStyle=aimed?'#fff6db':b.seenInMirror&&!slide&&seat===j?'#f5d289':'#a9adac';
          ink.font='bold 15px monospace';ink.textAlign='center';ink.fillText('0'+(j+1),x,h-13);
        }
        if(b.receipt){
          const x=(.5+(index-1)*.264)*w-23;
          ink.fillStyle='#d7c28f';ink.fillRect(x,h-38,46,24);
          ink.fillStyle='#2c211a';ink.textAlign='center';ink.font='bold 14px monospace';ink.fillText('BON',x+23,h-22);
        }
        if(slide>.02){
          ink.strokeStyle='#c4ccbb63';ink.lineWidth=1.45;
          for(let j=0;j<4;j++){
            const y=h*(.48+j*.057);
            ink.beginPath();ink.moveTo((.5+((b.from??1)-1)*.26)*w,y);
            ink.quadraticCurveTo(.5*w,y+12,(.5+(index-1)*.25)*w,y+5);
            ink.stroke();
          }
        }
        ink.fillStyle=focus>.54?'#dc473a':'#e7b56c';ink.fillRect(0,h-5,w*focus,5);
      }
      film.needsUpdate=true;
    }
    return {paint,dispose(){rt.dispose();global.NightStage.disposeScene(room)}};
  }

  function exterior(T,scene,camera){
    const passer=resident(T,scene,true),attack=resident(T,camera),driver=resident(T,camera);
    const verge=[resident(T,scene,true),resident(T,scene,true),resident(T,scene,true)];
    const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=96;
    const c=shadowMap.getContext('2d'), fade=c.createRadialGradient(48,48,1,48,48,48);
    fade.addColorStop(0,'#000000df');fade.addColorStop(1,'#00000000');c.fillStyle=fade;c.fillRect(0,0,96,96);
    const shadow=new T.Mesh(new T.PlaneGeometry(1.62,2.5),new T.MeshBasicMaterial({
      map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false
    }));
    shadow.rotation.x=-Math.PI/2;scene.add(shadow);
    let passerMaterial;
    const front=new T.PointLight(0xb1ced4,0,1.4,1.15);
    camera.add(front);
    const here=new T.Vector3();
    function frameHead(p,actor,x,y,z){
      p.anchor.position.set(0,0,0);
      actor.head.getWorldPosition(here);camera.worldToLocal(here);
      p.anchor.position.set(x-here.x,y-here.y,z-here.z);
    }
    function update(s,frame,bend){
      const t=s.t||0,still=frame.reducedMotion;
      const cr=s.crosser;
      shadow.visible=!!(cr?.active&&!s.service);
      if(shadow.visible){
        const locked=!!s.stalled, side=cr.dir||1;
        const near=locked?clamp(1-(s.stallTimer||0)/Math.max(.2,s.stallMaxTime||6)):0;
        const z=locked?.73+clamp(cr.z,.04,1)*12.6:1.4+clamp(cr.z??.3,.04,1)*30.3;
        const dx=(cr.x||0)*4.19+global.JalanRoban.offset(z,bend);
        const distance=locked?10-z:4.2*(1.15+side*(cr.x||0));
        const actor=passer.pose(cr.kind,t,{still,walk:1,distance,expose:locked?1:.23,
          look:-side*(locked?.14:.92),nod:locked?-.12:.27,stalk:near,wait:near,scare:near*.87,
          flinch:clamp((s.crankRespite||0)/.34)});
        if(passerMaterial?.owner!==actor){
          let skin;
          actor.root.traverse(o=>{if(o.isMesh)skin=o.material});
          if(skin)passerMaterial={owner:actor,skin};
        }
        if(passerMaterial){
          const dim=locked?.74:s.highBeam?.068:.128;
          passerMaterial.skin.color.setScalar(dim);
          passerMaterial.skin.specular.setScalar(locked?.021:.002);
        }
        passer.anchor.position.set(dx,0,-z);
        passer.anchor.rotation.y=locked?(camera.position.x-dx)*.26:side*(s.highBeam?1.08:1.37);
        if(!locked&&cr.kind!=='pocong')actor.head.rotation.y-=side*.38;
        if(locked){
          front.position.set(-.31,.13,-.71);front.color.setHex(0xe1b589);
          front.intensity=frame.lowFlash?1.04:.91+.25*Math.sin(t*5);
          front.distance=4.1;
        }
        shadow.position.set(dx,.062,-z);
      }else passer.hide();
      for(let i=0;i<verge.length;i++){
        const slot=verge[i],visitor=s.roadsideGhosts?.[i];
        if(!visitor||visitor.z<=.025||s.service){slot.hide();continue}
        const d=2.3+visitor.z*68,side=visitor.side||1;
        const x=side*4.93+global.JalanRoban.offset(d,bend);
        const turn=clamp((31-d)*.045);
        const actor=slot.pose(visitor.kind,t,{
          still,expose:turn,look:-side*turn,nod:.36-turn*.53,stalk:turn*.36,offer:turn*.21});
        if(!actor.darkened){
          actor.root.traverse(o=>{if(o.isMesh)o.material.color.setScalar(.31)});
          actor.darkened=true;
        }
        slot.anchor.position.set(x,0,-d);
        slot.anchor.rotation.y=side*(1.77-turn*2.07);
        actor.head.rotation.y-=side*turn*.34;
      }
      const ghost=s.sidePeek,pressure=clamp(s.pads?.ghost||0);
      const windowAppearance=(ghost?.active||pressure>0)&&(s.mirrorZoom||0)<.24&&s.mode==='playing'&&!s.service;
      const aspect=frame.aspect,half=Math.tan(camera.fov*Math.PI/360);
      if(!s.stalled||!shadow.visible){front.intensity=0;front.distance=1.4}
      if(windowAppearance){
        const p=ghost.active?clamp(ghost.timer/ghost.dur):pressure;
        const side=ghost.active?ghost.side:-1;
        const amount=still?.66:Math.sin(Math.PI*p);
        const actor=driver.pose(pressure?'corpse':'penumpang',t,{still,look:-side*.9,nod:-.22,expose:amount,scare:.4});
        driver.anchor.rotation.y=-side*.53;
        actor.head.rotation.z+=side*.26;
        const depth=.52;
        const x=side*(depth*aspect*half+.16-amount*.257);
        frameHead(driver,actor,x,-.07,-depth);
        front.position.set(x-side*.17,.19,-.16);
        front.color.setHex(0x99b7ae);front.intensity=.91+.19*amount;
      }else driver.hide();
      if(s.mode==='scare'){
        const event=s.pendingOver||{};
        const p=clamp((s.scareTimer||0)/Math.max(.1,s.scareDuration||.78));
        const rush=still?.62:1-(1-clamp((p-.08)*2.56))**3;
        const stalker=attack.pose(event.ghostKind,t,{still,expose:1,scare:rush,stalk:rush});
        const fromMirror=event.causeKey==='backseat';
        const side=fromMirror?0:event.causeKey==='crash'?1:-1;
        attack.anchor.rotation.y=-side*.33*(1-rush);
        const depth=mix(.79,aspect<.85?.297:.336,rush)+.027*Math.sin(7*p);
        const arc=still?0:Math.sin(Math.PI*clamp(p*2));
        frameHead(attack,stalker,side*arc*.109,fromMirror?.16*(1-rush):-.028, -depth);
        front.position.set(-.156,-.134,.06);
        front.color.setHex(fromMirror?0xbe6445:0xd9c096);
        front.intensity=(frame.lowFlash?.32:.66)*(.71+.29*rush);
      }else attack.hide();
    }
    return {update};
  }
  global.PenumpangRoban=Object.freeze({exterior,rear,resident,controls});
})(window);
