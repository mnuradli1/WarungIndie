/* ============================================================================
   15-angkringan-0200/scene3d.js — Real-Time 3D First-Person Angkringan (THREE r150)
   Full 3D wooden Javanese angkringan gerobak facing a rain-soaked misty cemetery
   with Post3D HDR bloom/grain/vignette, swinging 5W tungsten PointLight casting
   real specular light, 3D terracotta anglo embers + steaming aluminium cerek,
   3D bamboo tampah with nasi kucing/sate/enamel mug, glass kerupuk toples,
   clickable 3D salt saucer/payment/kolong via Raycaster, and smooth real-time
   3D camera ducking under the counter with a trembling flashlight (KOLONG)
   or zooming onto the counter (BAYAR).
   Mounted by the shared stage with a synchronous canvas fallback.
   ============================================================================ */
(function (global) {
  'use strict';

  var renderer = null, post = null, scene = null, camera = null, canvasEl = null;
  var raycaster = null, mouseNDC = null;
  var clickableMeshes = [];

  // Dynamic lights
  var bulbGroup = null, bulbLight = null, bulbHalo = null, bulbMesh = null;
  var props, streetLight = null, flashSpot = null, flashTarget = null, revealLight = null;
  var fog = null;

  // Dynamic animated 3D groups
  var sachetGroups = [];
  var rainMesh = null, rainPos = null;
  var mistSprites = [];
  var flock, yard, awning, wire, shower=seeded(151996);
  var tarpCurtain = null;

  var guestGroup, guest, shade, skull, nailMarks;
  var moneyMesh = null, moneyCanvas = null, moneyCtx = null, moneyTex = null;
  var watcher, mirror, chorus, rap, album;

  var openingGuest, offscreenProps;
  var lastGuestKey = '';
  var lastMoneyKey = '';
  var camPos = { x: 0, y: 1.54, z: 1.44 };
  var camLook = { x: 0, y: 1.24, z: -1.8 };
  var lastAspect = -1;
  var isPortrait = false;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seeded(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // --------------------------------------------------------------------------
  // PROCEDURAL PBR TEXTURES
  // --------------------------------------------------------------------------
  function createWoodTexture(T) {
    var rand = seeded(1511);
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#28160c'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 620; i++) {
      var y = rand() * 512;
      g.strokeStyle = i % 3 === 0 ? 'rgba(112, 68, 34, 0.24)' : 'rgba(6, 3, 1, 0.56)';
      g.lineWidth = 1 + rand() * 2.4;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (rand() - 0.5) * 10, 340, y + (rand() - 0.5) * 10, 512, y); g.stroke();
    }
    for (var s = 64; s < 512; s += 84) {
      g.fillStyle = 'rgba(4,2,1,0.8)'; g.fillRect(0, s, 512, 3);
      g.fillStyle = 'rgba(154,98,52,0.16)'; g.fillRect(0, s + 3, 512, 1.5);
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8;
    return tex;
  }

  function createTarpTexture(T) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#0c2338'); bg.addColorStop(0.5, '#16456c'); bg.addColorStop(1, '#081a2c');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(148, 206, 244, 0.14)'; g.lineWidth = 1;
    for (var i = 0; i < 256; i += 6) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 1);
    return tex;
  }

  function createWetGroundTexture(T) {
    var rand = seeded(1522);
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = '#0e1314'; g.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 4800; i++) {
      var v = 12 + Math.floor(rand() * 24);
      g.fillStyle = 'rgba(' + v + ',' + (v + 3) + ',' + (v + 4) + ',0.35)';
      g.fillRect(rand() * 512, rand() * 512, 2 + rand() * 3, 2 + rand() * 3);
    }
    for (var p = 0; p < 14; p++) {
      g.fillStyle = 'rgba(4, 8, 12, 0.52)';
      g.beginPath(); g.ellipse(rand() * 512, rand() * 512, 26 + rand() * 54, 18 + rand() * 36, rand(), 0, Math.PI * 2); g.fill();
    }
    var tex = new T.CanvasTexture(c);
    tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.repeat.set(6, 6);
    return tex;
  }

  function createSoftGlowTexture(T, inner, mid) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(128, 128, 2, 128, 128, 126);
    rg.addColorStop(0, inner); rg.addColorStop(0.34, mid); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }

  // --------------------------------------------------------------------------
  // Payment on the counter
  function paintMoneyTexture(cust) {
    var g=moneyCtx,w=moneyCanvas.width,h=moneyCanvas.height;
    var mt=cust.moneyType || 'rp10k',rand=seeded(127+(cust.id||'').length);
    var leaf=mt==='leaf',grave=mt==='grave_money',paper=mt==='newspaper';
    g.clearRect(0,0,w,h);
    g.save();g.translate(w*.5,h*.5);g.scale(w/341,h/171);
    function line(x,y,a,b,style,width) {
      g.strokeStyle=style;g.lineWidth=width||.7;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    }
    function oval(x,y,rx,ry,angle,col){
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
    }
    function label(x,y,msg,font,ink,align) {
      g.font=font;g.fillStyle=ink;g.textAlign=align||'left';g.fillText(msg,x,y);
    }
    g.shadowColor='rgba(18,7,4,.7)';g.shadowOffsetX=3;g.shadowOffsetY=6;g.shadowBlur=9;
    g.beginPath();
    if(leaf){
      g.moveTo(-138,-8);
      g.bezierCurveTo(-88,-99,11,-54,147,-13);
      g.bezierCurveTo(105,-3,44,59,-41,62);
      g.quadraticCurveTo(-115,58,-138,-8);
    }else{
      // Torn newsprint and the borrowed burial notes share a rough edge.
      var rip=paper||grave?4.65:.83;
      for(var i=0;i<60;i++)g.lineTo(-145+i*4.88,-66+rand()*rip);
      for(var i=0;i<18;i++)g.lineTo(146-rand()*rip,-66+i*7.18);
      if(grave){g.lineTo(83,22);g.lineTo(132,46)}
      for(var i=0;i<60;i++)g.lineTo(145-i*4.88,66-rand()*rip);
      for(var i=0;i<18;i++)g.lineTo(-145+rand()*rip,66-i*7.33);
    }
    g.closePath();
    var tint=leaf?['#392915','#966839','#493b17']:paper?['#9f8664','#e5d6b4','#a09375']:grave?
      ['#584f41','#a7ac97','#7c7159']:mt==='rp10k'?['#90658c','#dbbdd2','#775985']:
      mt==='rp20k'?['#477e78','#acd2b5','#558984']:['#896747','#d9c79d','#ad7449'];
    var bg=g.createLinearGradient(-130,61,130,-64);
    tint.forEach((c,i)=>bg.addColorStop(i*.5,c));
    g.fillStyle=bg;g.fill();g.shadowColor='transparent';
    g.save();g.clip();
    if(leaf){
      for(var n=0;n<18;n++){
        var x=-117+n*14.38,sy=8-13*(x/128)**2;
        for(var dir of [-1,1]){
          g.beginPath();g.moveTo(x,sy);g.quadraticCurveTo(x+14,sy+dir*22,x+10+rand()*37,sy+dir*66);
          g.strokeStyle=n%3?'#d0a75784':'#714923cb';g.lineWidth=rand()*.75+1;g.stroke();
        }
      }
      for(var i=0;i<37;i++)oval(-133+rand()*245,-38+rand()*86,rand()*11,rand()*6,rand()*6,'#22190f44');
      if(cust.id==='g_nenek')label(12,4,'0 2  :  0 0','italic bold 23px Georgia','#352213cc','center');
    }else if(paper){
      g.strokeStyle='#2a2822';g.lineWidth=2.6;g.strokeRect(-131,-55,262,110);g.lineWidth=.76;g.strokeRect(-127,-51,254,102);
      label(0,-38,'KABAR KOTAGEDE    /    JUMAT,  6 JULI 1984','8px Georgia','#353124','center');
      label(0,-12,'BERITA DUKA','bold 27px Georgia','#1e1d19','center');
      line(-105,-6,105,-6,'#24221f',1.05);
      label(0,10,'INNALILLAHI WA INNA ILAIHI RAJIUN','9px Georgia','#34312b','center');
      label(0,25,'Keluarga besar penjaga makam','italic 11px Georgia','#342f28','center');
      label(0,39,'mengabarkan berpulangnya ...','11px Georgia','#30291f','center');
      for(var i=0;i<2;i++)for(var r=0;r<23;r++)
        line(i?-143:134,-54+r*5,i?-134:143,-54+r*5,'#3b353178',1.6);
    }else{
      // Fictional night-market scrip. A cart, a milestone and the old
      // rain tree tie the print to this particular corner of Kotagede.
      var ink=mt==='rp20k'?'#213b34':mt==='rp5k'||grave?'#402f26':'#402539';
      for(var i=0;i<24;i++){
        g.beginPath();
        for(var j=-146;j<=146;j+=2)g.lineTo(j,-54+i*4.1+7*Math.sin((j+i*2)*.082)+2*Math.cos(j*.19-i*.34));
        g.strokeStyle=i%2?ink+'55':'#ffefd8a0';g.lineWidth=.46;g.stroke();
      }
      g.strokeStyle=ink+'95';g.lineWidth=1.2;g.strokeRect(-137,-57,274,114);
      g.strokeStyle='#f2e7d5bb';g.lineWidth=.63;g.strokeRect(-134,-54,268,108);
      for(var i=0;i<52;i++){
        g.beginPath();g.ellipse(79,-1,41,13,i*.061,0,Math.PI*2);
        g.strokeStyle=ink+'73';g.lineWidth=.44;g.stroke();
      }
      oval(79,-1,29,30,0,tint[1]);g.strokeStyle=ink;g.stroke();
      for(var u of [67,89]){
        g.beginPath();g.arc(u,12,6.7,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=1.43;g.stroke();
        line(u,-13,u,12,ink,1.43);
      }
      g.fillStyle=ink;g.fillRect(61,1,34,6);
      g.beginPath();g.moveTo(56,-10);g.lineTo(66,-17);g.lineTo(91,-17);g.lineTo(101,-10);g.closePath();g.fill();
      line(61,2,53,-1,ink,1.1);
      label(-121,-37,'KAS  ·  PASAR MALAM','bold 9px Georgia',ink);
      label(-122,-3,mt==='rp5k'?'Rp 5.000':mt==='rp20k'?'Rp 20.000':'Rp 10.000','bold 30px Georgia',ink);
      label(-120,15,'K O T A G E D E    •    0 2','bold 9px Georgia',ink);
      label(-122,42,'KM  0 2   0 0 1 5 8 4','10px monospace',ink);
      label(125,49,'UANG CERITA','7px Georgia',ink,'right');
      if(grave)for(var i=0;i<214;i++){
        var s=i%3?-1:1;oval(s*79+(rand()-.5)*101,31+(rand()-.5)*58,rand()*13+.1,rand()*9,-.52,i%4?'#382416b8':'#6a371ea7');
      }
    }
    for(var i=0;i<2600;i++) {
      g.fillStyle=i%3?'#22170f31':'#fff9d058';
      g.fillRect(-149+rand()*298,-69+rand()*138,.5+rand()*2,rand()*.91+.25);
    }
    if(!leaf)for(var k of [-73,0,73]){
      var shade=g.createLinearGradient(k-12,0,k+13,0);
      ['#3a2e2100','#32221347','#fffce294','#3a2e2100'].forEach((c,i)=>shade.addColorStop([0,.474,.51,1][i],c));
      g.fillStyle=shade;g.fillRect(k-12,-67,25,134);
    }
    g.restore();
    if(leaf){
      g.strokeStyle='#cd9f57';g.lineWidth=2.3;g.beginPath();g.moveTo(-155,-18);g.quadraticCurveTo(-65,29,142,-12);g.stroke();
      for(var i=0;i<4;i++) {
        var x=28+i*15,y=29+Math.sin(i*2.2)*14;
        for(var k=0;k<5;k++)oval(x+6*Math.sin(k*1.256),y+6*Math.cos(k*1.256),3.7,7.37,-k*1.256,'#ddd1af');
        oval(x,y,3.88,3.3,.33,'#a67f3f');
      }
    }
    g.restore();moneyTex.needsUpdate=true;
  }

  // --------------------------------------------------------------------------
  // INITIALIZE REAL-TIME 3D ANGKRINGAN SCENE
  // --------------------------------------------------------------------------
  function registerClickable(mesh, btnId) {
    mesh.userData.btnId = btnId;
    clickableMeshes.push(mesh);
  }

  // A patch of cold coffee in the enamel saucer catches the visitor's
  // reflection. It is the same head and the same gaze as in the main view.
  // The narrow second camera is active only while reading a payment.
  function paymentMirror(T) {
    var target = new T.WebGLRenderTarget(256,100,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    var lens = new T.PerspectiveCamera(12,2.56,.06,1.51);
    var focus = new T.Vector3(), last=-1, lastActor=null;
    lens.layers.set(2);
    scene.traverse(o=>{ if(o.isLight)o.layers.enable(2) });
    var surface = new T.PlaneGeometry(.185,.089,24,7);
    var pos=surface.attributes.position,uv=surface.attributes.uv;
    for(var i=0;i<pos.count;i++){
      var u=uv.getX(i),v=uv.getY(i);
      var ripple=.945+.055*Math.sin(u*46+v*5);
      pos.setY(i,pos.getY(i)*Math.sqrt(Math.max(0,1-(u*2-1)**2))*ripple);
      uv.setXY(i,1-u+.016*Math.sin(v*22+u*5),v+.015*Math.sin(27*u+v*5));
    }
    var pool = new T.Mesh(surface,new T.MeshBasicMaterial({
      map:target.texture,transparent:true,opacity:.72,depthWrite:false,color:0xece0c8
    }));
    pool.position.set(.379,.955,.003);pool.rotation.x=-Math.PI/2;
    pool.visible=false;scene.add(pool);
    var brass=new T.MeshPhongMaterial({vertexColors:true,specular:0x706e65,shininess:34,side:T.DoubleSide});
    var work=global.NightVisitors.geometry(T,brass), saucer=work.bone(scene,.38,.941,.093);
    saucer.scale.set(.01,.01,.01);
    work.loft(saucer,0x766755,[[.1,.1,.1],[.1,13.37,14.16],[.62,15.52,16.54],
      [1.28,16.21,16.94],[1.87,16.61,17.41],[1.94,16.54,17.32],[1.67,16,17],
      [.92,15.41,16.55],[.66,13.6,14.62],[.66,.01,.01]],48);
    work.loft(saucer,0x152427,[[1.53,16.51,17.32],[1.88,16.74,17.54],[2.02,16.63,17.45],[2.01,16.14,17.02],[1.71,16.02,16.9]],48);
    for(var j=0;j<2;j++)work.loft(saucer,j?0x3a271c:0x4d301f,[[.73,.1,.1,-8],[.74,10.96,5.45,-8],[.92,10.21,5.2,-8],[.93,.01,.01,-8]],48,
      (p,a)=>{p.x*=1+.051*Math.sin(a*11+j);p.z+=.37*Math.sin(5*a+j)});
    var rand=seeded(3519);
    for(var k=0;k<34;k++){
      var angle=rand()*Math.PI*2, scale=rand()*.39+.08;
      work.ball(saucer,0x392018,11.75*Math.sin(angle),.76,-7.21+4.41*Math.cos(angle),scale,.17,scale);
    }
    work.finish();
    moneyMesh.position.y=.965;
    return {
      render:function(state,actor,time,gaze){
        pool.visible=!!(actor && state.camMode==='money' && state.flow==='waiting');
        if(!pool.visible){last=-1;lastActor=null;return}
        pool.material.opacity=.41+.54*clamp(gaze*1.8,0,1);
        if(actor===lastActor && Math.abs(time-last)<.069) return;
        last=time;lastActor=actor;
        actor.head.localToWorld(focus.set(0,1.1,8.5));
        lens.position.set(.067,focus.y-.056,focus.z+.395);
        lens.lookAt(focus);lens.updateMatrixWorld();
        var previous=renderer.getRenderTarget();
        renderer.setRenderTarget(target);
        try{renderer.render(scene,lens)}finally{renderer.setRenderTarget(previous)}
      },
      dispose:function(){target.dispose()}
    };
  }

  // Position knuckles on the real counter. Solve in collar coordinates so
  // the same gesture works on a short, tired worker and their taller double.
  function handsOnWood(T){
    const down=new T.Vector3(0,-1,0),axis=new T.Vector3(),aim=new T.Vector3();
    const pole=new T.Vector3(),bend=new T.Vector3(),fore=new T.Vector3();
    const wrist=new T.Vector3(),origin=new T.Vector3(),target=new T.Vector3();
    const shoulderQ=new T.Quaternion(),foreQ=new T.Quaternion(),gripQ=new T.Quaternion();
    const inverse=new T.Quaternion(),palm=[-1,1].map(s=>new T.Quaternion()
      .setFromRotationMatrix(new T.Matrix4().set(0,0,-s,0, s,0,0,0, 0,-1,0,0, 0,0,0,1)));
    return (actor,s,amount,lift,quiet)=>{
      if(!actor||amount<=0)return;
      const index=s>0?1:0,arm=actor.arms[index];
      const {upper,lower,hand,fingers}=arm,collar=upper.parent;
      // The collar and pelvis are reset by the walk cycle each tick.
      collar.rotation.x+=.091*amount;
      collar.parent.position.y-=Math.max(0,collar.parent.position.y-89)*amount;
      actor.root.getWorldPosition(origin);
      upper.getWorldPosition(wrist);
      const lean=Math.max(0,wrist.y-1.351);
      collar.parent.position.y-=lean*100*amount;
      const high=quiet?.008:lift*.093;
      target.set(origin.x+s*.182,.973+high,-.315);
      collar.worldToLocal(target);
      aim.copy(target).sub(upper.position);
      const distance=clamp(aim.length(),3.02,52.94);
      axis.copy(aim).normalize();
      const a=(28*28-25*25+distance*distance)/(2*distance);
      pole.set(.834*s,-.556,-.96);
      pole.addScaledVector(axis,-pole.dot(axis)).normalize();
      bend.copy(axis).multiplyScalar(a).addScaledVector(pole,Math.sqrt(Math.max(0,28*28-a*a)));
      fore.copy(axis).multiplyScalar(distance).sub(bend).normalize();
      shoulderQ.setFromUnitVectors(down,bend.normalize());
      foreQ.setFromUnitVectors(down,fore);
      collar.getWorldQuaternion(inverse);
      gripQ.copy(foreQ).invert().multiply(inverse.invert()).multiply(palm[index]);
      upper.quaternion.slerp(shoulderQ,amount);
      lower.quaternion.slerp(inverse.copy(shoulderQ).invert().multiply(foreQ),amount);
      hand.quaternion.slerp(gripQ,amount);
      fingers.rotation.z=lerp(fingers.rotation.z,-s*(.14+high*1.7),amount);
    };
  }

  // Damp earth on the hand that just knocked. Four separate grooves start
  // at the table edge, with sharp flecks on the side facing the hanging lamp.
  function wetEarth(T){
    const pad=document.createElement('canvas');
    pad.width=160;pad.height=192;
    const g=pad.getContext('2d'),random=seeded(150714);
    for(let j=0;j<4;j++){
      const x=33+j*30,y=38+Math.abs(j-1.4)*8,len=[57,106,88,41][j];
      const moisture=g.createLinearGradient(x,y,x,y+len);
      moisture.addColorStop(0,'#090507');
      moisture.addColorStop(.32,'#1e130b');
      moisture.addColorStop(1,'#48230a08');
      g.fillStyle=moisture;
      g.beginPath();g.ellipse(x,y,12,15,.09,0,Math.PI*2);g.fill();
      g.beginPath();g.moveTo(x-11,y);
      g.quadraticCurveTo(x-10,y+len*.33,x+2,y+len);
      g.lineTo(x+6,y+len*.87);g.quadraticCurveTo(x+2,y+len*.48,x+10,y);g.fill();
      g.lineWidth=1.3;g.strokeStyle='#dda667a4';
      g.beginPath();g.ellipse(x,y,11,14,.24,.05,1.95);g.stroke();
      for(let i=0;i<64;i++){
        const r=random(),l=1+random()*2.6*(1-r);
        const a=x+(random()-.5)*(24+26*r),b=y+len*r-8;
        g.fillStyle='#140b07ca';g.fillRect(a,b,l,l*1.5);
        g.fillStyle=i%6?'#90592999':'#f3c685dc';g.fillRect(a,b+1,l*.79,l*.53);
      }
    }
    const map=new T.CanvasTexture(pad);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(.144,.195),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;
    mesh.visible=false;scene.add(mesh);
    return mesh;
  }

  // An instant print from the vendor's stool. Expose the actual stall once,
  // before sunrise, so the state of the bulb and the gate survive in the print.
  function familyPrint(T) {
    const group=new T.Group();
    camera.add(group);group.visible=false;
    let target,shot=false,print=null;
    function prepare(){
      target=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
      const base=document.createElement('canvas');base.width=320;base.height=384;
      const b=base.getContext('2d'),rand=seeded(714);
      b.fillStyle='#ccae7e';b.fillRect(0,0,320,384);
      b.fillStyle='#90784c';b.fillRect(13,13,294,294);
      b.fillStyle='#2b1d12';b.fillRect(15,15,290,290);
      for(let i=0;i<1100;i++){
        b.fillStyle=i%2?'#faf3d538':'#250d0726';
        b.fillRect(rand()*320,rand()*384,1+2*rand(),1+rand()*2);
      }
      b.save();b.rotate(-.038);b.font='italic bold 36px Georgia,serif';
      b.fillStyle='#2b2420';b.fillText('Ibu',24,357);b.restore();
      b.strokeStyle='#705135';b.lineWidth=2;
      b.beginPath();b.moveTo(29,365);b.quadraticCurveTo(74,345,113,358);b.stroke();
      b.font='bold 21px monospace';b.fillStyle='#622e1b';b.fillText('04.29',139,349);
      const label=new T.CanvasTexture(base);label.colorSpace=T.SRGBColorSpace;
      const paper=new T.PlaneGeometry(.096,.1152,12,4);
      const v=paper.attributes.position;
      for(let j=0;j<v.count;j++)v.setZ(j,1.4*v.getX(j)**2+.37*v.getY(j)**2);
      const body=new T.Mesh(paper,new T.MeshBasicMaterial({map:label,side:T.DoubleSide}));
      group.add(body);
      const ink=new T.ShaderMaterial({
        uniforms:{exposure:{value:target.texture}},
        vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:[
          'uniform sampler2D exposure; varying vec2 p;',
          'void main(){',
          ' vec3 rgb=texture2D(exposure,p).rgb;',
          ' float v=dot(rgb,vec3(.28,.63,.09));',
          ' float speck=fract(sin(dot(floor(p*205.),vec2(4.217,11.637)))*13353.324);',
          ' float grain=.063*(speck-.37);',
          ' float crease=1.-smoothstep(.0,.005,abs(p.x-.184+.19*p.y));',
          ' float light=pow(max(.0,v*2.9),.68)*(1.-.96*dot(p-.5,p-.5));',
          ' vec3 dry=vec3(.049,.032,.015)+vec3(1.,.83,.55)*(grain+min(.82,light)+crease*.11);',
          ' gl_FragColor=vec4(dry,1.);',
          '}'
        ].join('\n')
      });
      const face=new T.PlaneGeometry(.086,.086,12,4),f=face.attributes.position;
      for(let j=0;j<f.count;j++)f.setZ(j,.00037+1.4*f.getX(j)**2+.37*(f.getY(j)+.0096)**2);
      print=new T.Mesh(face,ink);print.position.y=.0096;group.add(print);
      const palm=new T.MeshPhongMaterial({vertexColors:true,shininess:8,side:T.DoubleSide,emissive:0x493020});
      const hand=global.NightVisitors.geometry(T,palm);
      const pinch=hand.bone(group,.06,-.053,-.008);pinch.scale.setScalar(.01);
      hand.ball(pinch,0x8f5b41,.66,-1.98,-1.07,2.74,4.8,1.97,[0,-.15,.63],15);
      hand.rod(pinch,0x75462f,[1.05,-2,-1.1],[-1.62,.71,-.38],1.7,1.05,11);
      hand.rod(pinch,0xb37551,[1,-2,.02],[-.72,-.28,1.42],1.51,1.19,12);
      hand.rod(pinch,0xbf805c,[-.72,-.28,1.42],[-2.6,1.36,1.73],1.21,.94,12);
      hand.ball(pinch,0xc89067,-2.57,1.31,1.73,1.05,1.18,.94,[0,0,.88],12);
      hand.ball(pinch,0xe9b78f,-2.49,1.25,2.485,.64,.84,.19,[.12,0,.87],11);
      hand.rod(pinch,0x593c2b,[1.8,-4,-.7],[9,-17,0],2.6,3.88,13);
      hand.finish();
    }
    function develop(){
      if(!target)prepare();
      const old=renderer.getRenderTarget();
      const sitter=global.NightVisitors.make(T,{id:'ibu',headgear:'kerudung',skin:'#ae805d',
        coat:0x825533,accent:0xe9b566,feetType:'sandals_brown',seated:true});
      const lens=new T.PerspectiveCamera(25,1,.08,20);
      lens.position.set(-.036,1.427,1.468);lens.lookAt(0,1.436,-.71);
      scene.add(sitter.root);sitter.root.position.set(0,-.023,-.71);
      sitter.update(.27,{still:true,look:-.23,nod:-.19,offer:.7});
      try {
        renderer.setRenderTarget(target);renderer.render(scene,lens);shot=true;
      } finally {
        renderer.setRenderTarget(old);sitter.dispose();
      }
    }
    return {
      show(roll,t,quiet){
        group.visible=false;
        if(!roll){shot=false;return}
        if(!roll.done)return;
        if(!shot)develop();
        const age=clamp(2.65+roll.time-roll.until,0,2.65);
        const f=quiet?1:clamp(Math.min(age/.49,(2.65-age)/.38),0,1);
        const ease=f*f*(3-2*f);
        group.visible=ease>0;
        const z=isPortrait?.248:.277;
        group.position.set((isPortrait?.011:.028)+.12*(1-ease),-.008-.32*(1-ease),-z);
        group.rotation.set(-.16-.65*(1-ease),-.097,.073+(quiet?0:Math.sin(t*2)*.013));
      },
      dispose(){target?.dispose()}
    };
  }

  // At 04.29 every visitor returns to the bench in the order in which
  // the player met them. Build at most one per frame on resumed shifts.
  function lastOrders(T){
    var cast=[], roll=null;
    var bench=new T.Group();bench.visible=false;scene.add(bench);
    var table=new T.Group();bench.add(table);
    var finish=new T.MeshPhongMaterial({vertexColors:true,shininess:12,specular:0x1e1611,side:T.DoubleSide});
    var bar=global.NightVisitors.geometry(T,finish);
    bar.box(table,0x33281e,0,-.21,0,1.20,.412,.45);
    bar.box(table,0x634e3b,0,.009,0,1.24,.047,.51);
    bar.box(table,0x302419,0,-.06,.223,1.22,.016,.026);
    bar.box(table,0x231813,0,-.32,.223,1.22,.032,.026);
    for(var slot=-5;slot<=5;slot++){
      bar.box(table,0x483221,slot*.109,-.181,.228,.105,.302,.007);
      bar.ball(table,0x9d7549,slot*.109,-.066,.238,.004,.006,.005,undefined,6);
    }
    bar.box(table,0x90673d,0,-.092,.235,1.218,.008,.011);
    bar.finish();
    var plank=new T.Mesh(new T.BoxGeometry(4.6,.075,.47),new T.MeshStandardMaterial({color:0x4b3224}));
    plank.position.set(0,.44,-1.85);bench.add(plank);
    var firstLight=new T.PointLight(0xffbd78,0,.99,1.46);
    scene.add(firstLight);
    function reset(){
      cast.forEach(v=>v.dispose());cast.length=0;
      firstLight.intensity=0;
    }
    return function(state,frame,t){
      if(roll!==state.rollCall){
        reset();roll=state.rollCall;
      }
      bench.visible=false;
      album.show(roll,t,frame.reducedMotion);
      if(!roll)return;
      bench.visible=true;
      var list=state.queue, n=list.length, elapsed=roll.time;
      var k=cast.length;
      if(k<n && elapsed>k*.15-.14){
        var who=list[k];
        var actor=global.NightVisitors.make(T,Object.assign({},who,{distant:k!==0,seated:true}));
        bench.add(actor.root);
        cast.push(actor);
      }
      var quiet=frame.reducedMotion;
      // The first diner slips out of the row towards the real counter,
      // leaving their own empty spot behind. Keep all other faces visible.
      var phase=clamp((elapsed-1.02)/.89,0,1);
      var step=quiet?(phase>.6?1:0):phase*phase*(3-2*phase);
      var distance=isPortrait?3.66:3.15;
      var width=clamp(distance*2*Math.tan(camera.fov*Math.PI/360)*frame.aspect*.916,.92,n*.51);
      var gap=width/n, scale=clamp(gap/.428,.42,1);
      table.position.set(0,1.482-scale*.518,camera.position.z-distance+.43);
      table.scale.set(width,1.72,.89);
      plank.position.set(0,table.position.y-.45,camera.position.z-distance);
      revealLight.position.set(0,2.1,camera.position.z-distance+1.05);
      revealLight.color.set(0xb8cdc9);revealLight.distance=5.9;revealLight.intensity=1.86;
      for(var i=0;i<cast.length;i++){
        var person=cast[i],rise=clamp((elapsed-i*.154)*2.14,0,1);
        var turn=clamp((elapsed-1.45-i*.08)*4,0,1);
        var retreat=roll.done?clamp((roll.until-elapsed)*1.22-i*.069,0,1):1;
        var x=(i-(n-1)*.5)*gap;
        if(quiet)rise=1;
        person.root.visible=rise>0&&retreat>0;
        if(!person.root.visible)continue;
        var forward=i===0?step:0;
        var size=lerp(scale*(i%2?.965:1),1,forward);
        // The two knocks at opening and the third knock after an error
        // follow the same timing as the signal coming from the left speaker.
        var when=elapsed-(roll.again??2);
        var tap=quiet||i||roll.done?0:Math.max(
          clamp(1-Math.abs(when+.073)/.082,0,1),
          clamp(1-Math.abs(when-.095)/.076,0,1),
          roll.again==null?0:clamp(1-Math.abs(when-.353)/.13,0,1));
        var side=(isPortrait?-.205:-.237);
        var across=lerp(x,side,forward);
        var depth=camera.position.z-distance-(i%2)*.175;
        var gy=1.49-size*(person.height*1.52+(list[i].feetType==='floating'?.12:0));
        person.root.scale.setScalar(size);
        person.root.position.set(across,lerp(gy,0,forward)-(1-rise*retreat)*.84+(i%2?.035:0),lerp(depth,-.638,forward));
        person.root.rotation.y=lerp(-x*.21+(quiet?0:(i%2?1:-1)*(1-turn)*.52),.143,forward);
        person.update(t+i*.38,{look:-across*.28,still:quiet,expose:roll.errors&&list[i].isGhost?1:0,
          walk:4*forward*(1-forward),distance:1.52*forward,
          nod:(1-turn)*.77+forward*(roll.done?.61:tap*.23),talk:i===0&&turn>.97&&!roll.done?1:0});
        if(i===0){
          rap(person,1,clamp((forward-.71)/.29,0,1)*retreat,tap,quiet);
          firstLight.position.copy(person.root.position);firstLight.position.y=1.49;
          firstLight.position.z+=.466;
          firstLight.intensity=(frame.lowFlash?.52:.51+.093*tap)*rise*retreat;
        }
      }
    };
  }

  function build(host) {
    var T = host.THREE;
    renderer = host.renderer;
    canvasEl = host.canvas;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    if (global.Post3D) {
      post = global.Post3D.create(renderer, { bloom: 0.78, vignette: 0.62, grain: 0.036, contrast: 0.30 });
    }

    sachetGroups.length=mistSprites.length=clickableMeshes.length=0;
    lastAspect=-1;
    scene = new T.Scene();
    scene.background = new T.Color(0x030608);
    fog = new T.FogExp2(0x04080b, 0.068);
    scene.fog = fog;

    camera = new T.PerspectiveCamera(52, 16 / 9, 0.06, 60);
    camera.position.set(camPos.x, camPos.y, camPos.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);
    scene.add(camera);

    raycaster = new T.Raycaster();
    mouseNDC = new T.Vector2(-9, -9);

    // Subtle cool moonlit cemetery fill + warm key lights
    scene.add(new T.HemisphereLight(0x8cabc5, 0x5a4639, .36));

    var woodTex = createWoodTexture(T);
    var tarpTex = createTarpTexture(T);
    var groundTex = createWetGroundTexture(T);

    var woodMat = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.48, metalness: 0.12 });
    var darkWoodMat = new T.MeshStandardMaterial({ map: woodTex, color: 0x6a4e38, roughness: 0.72 });
    var tarpMat = new T.MeshStandardMaterial({ map: tarpTex, roughness: 0.34, metalness: 0.16, side: T.DoubleSide });

    // 1. RAIN-SLICKED WET ALLEY & GRAVEYARD EARTH
    var ground = new T.Mesh(
      new T.PlaneGeometry(42, 42),
      new T.MeshStandardMaterial({ map: groundTex, roughness: 0.30, metalness: 0.45 })
    );
    ground.rotation.x = -Math.PI * 0.5;
    scene.add(ground);

    // 2. 3D JAVANESE WOODEN ANGKRINGAN GEROBAK (Counter, Legs, Side Posts, Roof & Swaying Terpal!)
    var counterTop = new T.Mesh(new T.BoxGeometry(2.65, 0.08, 0.88), woodMat);
    counterTop.position.set(0, 0.90, 0.08);
    scene.add(counterTop);

    // Underside clickable hit-plane for KOLONG inspection!
    var kolongHit = new T.Mesh(new T.BoxGeometry(2.2, 0.75, 0.12), new T.MeshBasicMaterial({ visible: false }));
    kolongHit.position.set(0, 0.42, -0.30);
    scene.add(kolongHit);
    registerClickable(kolongHit, 'btn-check-feet');

    // Front wooden skirt apron (leaves gap underneath so you can see customer feet in KOLONG!)
    var frontApron = new T.Mesh(new T.BoxGeometry(2.62, 0.22, 0.05), darkWoodMat);
    frontApron.position.set(0, 0.76, -0.34);
    scene.add(frontApron);

    // Four stout wooden gerobak legs & upper roof support posts
    var postGeo = new T.BoxGeometry(0.09, 2.55, 0.09);
    var pFL = new T.Mesh(postGeo, darkWoodMat); pFL.position.set(-1.28, 1.27, -0.30);
    var pFR = new T.Mesh(postGeo, darkWoodMat); pFR.position.set(1.28, 1.27, -0.30);
    var pBL = new T.Mesh(postGeo, darkWoodMat); pBL.position.set(-1.28, 1.27, 0.48);
    var pBR = new T.Mesh(postGeo, darkWoodMat); pBR.position.set(1.28, 1.27, 0.48);
    var topBeam = new T.Mesh(new T.BoxGeometry(2.74, 0.10, 0.10), darkWoodMat);
    topBeam.position.set(0, 2.48, -0.30);
    scene.add(pFL, pFR, pBL, pBR, topBeam);

    // Hanging overhead blue polyethylene terpal canopy flap
    var roofTarp = new T.Mesh(new T.PlaneGeometry(3.1, 1.45, 12, 4), tarpMat);
    roofTarp.position.set(0, 2.52, 0.18); roofTarp.rotation.x = Math.PI * 0.5 + 0.14;
    var frontFlap = new T.Mesh(new T.PlaneGeometry(2.85, 0.34, 16, 2), tarpMat);
    frontFlap.position.set(0, 2.30, -0.35);
    scene.add(roofTarp, frontFlap);
    awning=frontFlap;

    // 3D Pull-Down Blue Tarp Curtain (slides smoothly down over camera when holding TERPAL!)
    tarpCurtain = new T.Mesh(new T.PlaneGeometry(3.4, 2.2), tarpMat);
    tarpCurtain.position.set(0, 3.3, 0.55);
    scene.add(tarpCurtain);

    sachetGroups=global.MakamAngkringan.sachets(T,scene);

    // 3. SWINGING 5W TUNGSTEN BULB (Real dynamic PointLight + emissive bulb + laron moths!)
    bulbGroup = new T.Group();
    bulbGroup.position.set(0, 2.48, -0.06);
    var cord = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.42, 6), new T.MeshBasicMaterial({ color: 0x12100e }));
    cord.position.y = -0.21;
    var socket = new T.Mesh(new T.CylinderGeometry(0.026, 0.022, 0.05, 10), new T.MeshStandardMaterial({ color: 0x1a1714, roughness: 0.7 }));
    socket.position.y = -0.43;
    bulbMesh = new T.Mesh(new T.SphereGeometry(0.042, 12, 12), new T.MeshBasicMaterial({ color: 0xfff5d4 }));
    bulbMesh.position.y = -0.48;
    var haloTex = createSoftGlowTexture(T, 'rgba(255,232,168,0.88)', 'rgba(255,176,72,0.24)');
    bulbHalo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    bulbHalo.position.y = -0.48; bulbHalo.scale.set(0.95, 0.95, 1);

    bulbLight = new T.PointLight(0xffd296, 6.2, 8.5, 1.4);
    bulbLight.position.y = -0.52;
    bulbGroup.add(cord, socket, bulbMesh, bulbHalo, bulbLight);
    scene.add(bulbGroup);

    flock=global.MakamAngkringan.insects(T,bulbGroup);
    wire=new T.Group();
    const bare=new T.LineBasicMaterial({color:0xb5723c});
    for(let i=-1;i<=1;i++){
      const lead=new T.Line(new T.BufferGeometry().setFromPoints([
        new T.Vector3(0,-.442,0),new T.Vector3(.012*i,-.472,.006),new T.Vector3(.035*i,-.53+.018*i,.004)
      ]),bare);
      wire.add(lead);
    }
    bulbGroup.add(wire);

    props = global.AngkringanProps.build(T,scene,registerClickable,createSoftGlowTexture);

    // 4d. Clickable 3D Payment Note resting on counter (BAYAR inspection!)
    moneyCanvas = document.createElement('canvas'); moneyCanvas.width = 768; moneyCanvas.height = 384;
    // Thousands of clipped flecks are drawn only once per guest. Keep that
    // work off the GPU queue while it is animating their walk to the counter.
    moneyCtx = moneyCanvas.getContext('2d',{willReadFrequently:true});
    moneyTex = new T.CanvasTexture(moneyCanvas);
    moneyMesh = new T.Mesh(
      new T.PlaneGeometry(0.28, 0.14),
      new T.MeshStandardMaterial({ map: moneyTex, transparent: true, roughness: 0.72 })
    );
    moneyMesh.rotation.x = -Math.PI * 0.5;
    moneyMesh.rotation.z = 0.08;
    moneyMesh.position.set(0.38, 0.946, 0.14);
    moneyMesh.visible = false;
    scene.add(moneyMesh);
    registerClickable(moneyMesh, 'btn-check-money');

    // 5. 3D HAUNTED CEMETERY: WROUGHT-IRON FENCE, GAPURA, BATU NISAN, KAMBOJA & STREETLAMP
    var ironMat = new T.MeshStandardMaterial({ color: 0x101416, roughness: 0.6, metalness: 0.7 });
    var fenceZ = -3.8;
    var railTop = new T.Mesh(new T.BoxGeometry(16, 0.05, 0.05), ironMat); railTop.position.set(0, 1.55, fenceZ);
    var railBot = new T.Mesh(new T.BoxGeometry(16, 0.16, 0.18), new T.MeshStandardMaterial({ color: 0x181d1c, roughness: 0.95 })); railBot.position.set(0, 0.08, fenceZ);
    scene.add(railTop, railBot);
    var barGeo = new T.CylinderGeometry(0.016, 0.016, 1.75, 5);
    var spearGeo = new T.ConeGeometry(0.032, 0.12, 4);
    for (var fx = -7.2; fx <= 7.2; fx += 0.34) {
      if(fx> -2.65&&fx<-.93)continue;
      var bar = new T.Mesh(barGeo, ironMat); bar.position.set(fx, 0.88, fenceZ);
      var spk = new T.Mesh(spearGeo, ironMat); spk.position.set(fx, 1.80, fenceZ);
      scene.add(bar, spk);
    }

    yard=global.MakamAngkringan.build(T,scene,haloTex);

    // Distant Flickering 3D Sodium Streetlamp
    var lampPole = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, 4.2, 8), ironMat);
    lampPole.position.set(3.2, 2.1, -5.0);
    var lampArm = new T.Mesh(new T.BoxGeometry(0.65, 0.05, 0.05), ironMat); lampArm.position.set(2.9, 4.15, -5.0);
    var lampBulb = new T.Mesh(new T.SphereGeometry(0.08, 8, 8), new T.MeshBasicMaterial({ color: 0xffe4a0 })); lampBulb.position.set(2.6, 4.08, -5.0);
    var lHalo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false }));
    lHalo.position.set(2.6, 4.08, -5.0); lHalo.scale.set(2.2, 2.2, 1);
    streetLight = new T.PointLight(0xffb452, 5.5, 14); streetLight.position.set(2.6, 3.8, -4.6);
    scene.add(lampPole, lampArm, lampBulb, lHalo, streetLight);

    // Drifting 3D Low Ground Mist
    var mistTex = createSoftGlowTexture(T, 'rgba(136,168,166,0.16)', 'rgba(84,116,118,0.05)');
    var mistMat = new T.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, fog: true });
    for (var ms = 0; ms < 8; ms++) {
      var msp = new T.Sprite(mistMat);
      msp.position.set((ms - 3.5) * 1.9, 0.72 + (ms % 2) * 0.25, -4.2 - (ms % 3) * 1.4);
      msp.scale.set(4.6, 1.8, 1);
      msp.userData = { baseX: msp.position.x, spd: 0.14 + (ms % 3) * 0.06 };
      scene.add(msp); mistSprites.push(msp);
    }

    // 3D Falling Rain Streaks
    var rainCount = 260;
    rainPos = new Float32Array(rainCount * 6);
    for (var ri = 0; ri < rainCount; ri++) {
      var rx = (shower() - 0.5) * 10, ry = shower() * 4.5, rz = -0.6 - shower() * 9;
      rainPos[ri * 6] = rx; rainPos[ri * 6 + 1] = ry; rainPos[ri * 6 + 2] = rz;
      rainPos[ri * 6 + 3] = rx - 0.03; rainPos[ri * 6 + 4] = ry - 0.24; rainPos[ri * 6 + 5] = rz;
    }
    var rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
    rainMesh = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xc2dae6, transparent: true, opacity: 0.30 }));
    scene.add(rainMesh);

    // A continuous performer is visible both above and below the counter.
    guestGroup = new T.Group();
    scene.add(guestGroup);
    skull = new T.Vector3();
    guest = null;
    lastGuestKey = lastMoneyKey = '';
    shade = new T.Mesh(new T.PlaneGeometry(.94,.73), new T.MeshBasicMaterial({
      map:createSoftGlowTexture(T,'rgba(0,0,0,1)','rgba(0,0,0,.8)'),
      color:0x000000,transparent:true,depthWrite:false,opacity:.8
    }));
    shade.rotation.x=-Math.PI/2;
    shade.position.y=.008;
    guestGroup.add(shade);
    revealLight = new T.PointLight(0xf5d4b9, 0, 1.75, 1.24);
    revealLight.position.set(-.33, 1.50, 0);
    scene.add(revealLight);
    var moon = new T.DirectionalLight(0x899ec9, .63);
    moon.position.set(2,2.2,-3.6);
    scene.add(moon);

    // Real 3D Flashlight SpotLight for KOLONG under-counter inspection!
    flashSpot = new T.SpotLight(0xffeed0, 0, 6.5, Math.PI * 0.26, 0.65, 1.2);
    flashTarget = new T.Object3D(); flashTarget.position.set(0, 0.25, -0.9);
    scene.add(flashSpot, flashTarget);
    flashSpot.target = flashTarget;

    watcher = global.NightVisitors.make(T,{id:'g_nisan',headgear:'hoodie',coat:0x15181c,
      accent:0x121415,skin:0x29242a,feetType:'shroud',isGhost:true,distant:true});
    watcher.root.visible=false;
    scene.add(watcher.root);
    rap=handsOnWood(T);
    nailMarks=wetEarth(T);
    album=familyPrint(T);
    chorus=lastOrders(T);
    mirror=paymentMirror(T);
    // Instance the repeated fence bars without freezing the hinge or passengers.
    global.NightStage.batch(scene);
    // In portrait, the coals and coffee packets first enter the frustum on
    // the pan to the stove. Submit their draw once behind the opening view.
    // Clipping still applies and the camera never leaves the counter.
    offscreenProps=[props.embers,...sachetGroups];
    for (const obj of offscreenProps) obj.frustumCulled=false;
    openingGuest=null;
    post?.prepare(moneyMesh);
    return {scene:scene, render:render, dispose:function(){mirror?.dispose();album?.dispose();post?.dispose();}};
  }

  function setupVisitor(cust) {
    var gKey = [cust.id,cust.headgear,cust.feetType,cust.disguise?.id].join('|');
    if (gKey !== lastGuestKey) {
      guest?.dispose();
      // Only the forged clue is changed. Never substitute the regular's
      // footwear on a returning apparition with backwards feet.
      var body = cust.disguise ? Object.assign({},cust.disguise,{feetType:cust.feetType,role:cust.id}) : cust;
      guest = global.NightVisitors.make(global.THREE,body);
      guest.root.traverse(o=>{if(o.isMesh)o.layers.enable(2)});
      guestGroup.add(guest.root);
      lastGuestKey = gKey;
    }
    if (cust.moneyType+cust.id !== lastMoneyKey) { lastMoneyKey = cust.moneyType+cust.id; paintMoneyTexture(cust); }
  }

  function resize(aspect) {
    if (lastAspect === aspect) return;
    lastAspect = aspect;
    camera.aspect = aspect;
    isPortrait = aspect < .85;
    camera.fov = isPortrait ? 68 : 50;
    camera.updateProjectionMatrix();
  }

  // --------------------------------------------------------------------------
  // REAL-TIME 3D RENDER LOOP (Hooked directly by game.js!)
  // --------------------------------------------------------------------------
  function render(state, frame) {
    resize(frame.aspect);
    var t = state.time || 0;
    var lookX = clamp(state.lookX || 0, -1, 1);
    var dawn = clamp(state.dawnAmt || 0, 0, 1);
    var sanity01 = clamp((state.sanity != null ? state.sanity : 100) / 100, 0, 1);
    var dread = clamp(Math.max(state.tension || 0, (1 - sanity01) * 0.85), 0, 1);
    var bulbBase = state.bulbIntensity != null ? state.bulbIntensity : 1;
    var dim = frame.lowFlash;
    var still = frame.reducedMotion;
    var flicker = dim ? .94 : clamp(bulbBase * (0.96 + Math.sin(t * 7.5) * 0.04) * (1 - (state.darkBlind || 0) * 0.88), .085, 1.25);

    // 1. REAL-TIME 3D CAMERA TRANSITIONS (Normal / Ducking Under Counter KOLONG / Zooming BAYAR!)
    var tgtPos, tgtLook;
    if (state.pot && state.flow==='waiting'){
      tgtPos = {x:-.535+lookX*.09,y:1.544,z:isPortrait?1.105:.81};
      tgtLook = {x:isPortrait?-.529:-.45,y:isPortrait?.99:1.132,z:0};
    }else if (state.camMode === 'feet') {
      tgtPos = { x: lookX * 0.16, y: 0.26, z: 0.68 };
      tgtLook = { x: lookX * 0.22 + (still ? 0 : Math.sin(t * 2.4) * 0.024), y: 0.22, z: -0.95 };
    } else if (state.camMode === 'money') {
      tgtPos = { x: 0.38 + lookX * 0.026, y: isPortrait?1.33:1.235, z: isPortrait?.434:.341 };
      tgtLook = { x: 0.38, y: 0.965, z: .103 };
    } else if(!still && state.flow==='waiting' && state.current?.askAt!=null &&
        t>=state.current.askAt && t-state.current.askAt<(state.current.exposed?1.82:1.185) &&
        !state.bill && Math.abs(state.lookTargetX||0)<.54){
      // Tilt down to see which hand answers. The kettle and the parcels
      // otherwise obscure a left-handed guest in a tall phone viewport.
      var half=state.current.tapSide;
      tgtPos = { x:half*.112,y:1.698,z:isPortrait?1.045:.824 };
      tgtLook = { x:half*.118,y:1.146,z:-.355 };
    } else {
      tgtPos = { x: lookX * 0.22, y: (isPortrait ? 1.56 : 1.52) + (still ? 0 : Math.sin(t * 1.4) * .008), z: isPortrait ? 1.62 : 1.44 };
      const listening=state.flow==='waiting'||state.flow==='idle';
      const pan=listening&&(!still||Math.abs(state.lookTargetX||0)>.1);
      const side=pan?(isPortrait?.79:1.436):.38;
      tgtLook = { x: lookX * side, y: 1.26+(pan?.117:0)*Math.abs(lookX), z: -1.6 };
    }
    var k = still ? 1 : 1 - Math.exp(-12 * frame.dt);
    camPos.x = lerp(camPos.x, tgtPos.x, k); camPos.y = lerp(camPos.y, tgtPos.y, k); camPos.z = lerp(camPos.z, tgtPos.z, k);
    camLook.x = lerp(camLook.x, tgtLook.x, k); camLook.y = lerp(camLook.y, tgtLook.y, k); camLook.z = lerp(camLook.z, tgtLook.z, k);
    camera.position.set(camPos.x, camPos.y, camPos.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);

    // 2. SWINGING 5W BULB, EMBER FIRE, STREETLAMP & KOLONG FLASHLIGHT
    const broken=!!state.gate?.safe;
    yard(state,t,frame,isPortrait,dawn);
    var swing = still ? 0 : Math.sin(t * 1.35) * 0.085;
    bulbGroup.rotation.z = swing;
    bulbGroup.rotation.x = still ? 0 : Math.cos(t * 0.95) * 0.03;
    bulbMesh.visible=bulbHalo.visible=!broken;
    wire.visible=broken;
    awning.rotation.z=broken?.133:0;
    awning.position.y=broken?2.236:2.3;
    // Once the rescue has torn down the socket, the key is the low,
    // orange bounce from the charcoal. Keep clues readable in that light.
    bulbLight.position.set(broken?-.562:0,broken?-1.334:-.52,broken?.22:0);
    bulbLight.color.setHex(broken?0xff9c59:0xffd296);
    bulbLight.intensity=(broken?1.29:2.44)*flicker;
    bulbHalo.material.opacity=.72*flicker;
    props.update(state,t,frame);
    streetLight.intensity = (state.debt ? 6 : 5.2) + (dim ? 0 : Math.sin(t * 3) * .35);

    if (state.camMode === 'feet') {
      flashSpot.intensity = 4.6;
      flashSpot.position.set(camPos.x + 0.10, camPos.y - 0.02, camPos.z - 0.12);
      flashTarget.position.set(lookX*.28+(still?0:Math.sin(t*3.8)*.05), .22+(still?0:Math.cos(t*3.1)*.03),-.88);
    } else {
      flashSpot.intensity = 0;
    }

    // Dawn horizon lift
    fog.color.setRGB(0.015 + dawn * 0.14, 0.028 + dawn * 0.12, 0.042 + dawn * 0.14);
    scene.background.copy(fog.color);

    // Animate moths, swaying sachets, kettle steam, mist & rain
    flock(t,still,broken);
    for (var sg = 0; sg < sachetGroups.length; sg++) {
      sachetGroups[sg].rotation.z = still?0:Math.sin(t * 1.5 + sg * 1.8) * 0.05;
    }
    for (var ms = 0; ms < mistSprites.length; ms++) {
      var msp = mistSprites[ms];
      msp.position.x = msp.userData.baseX + (still?0:Math.sin(t * msp.userData.spd + ms) * 0.9);
    }
    var rAttr = rainMesh.geometry.attributes.position;
    for (var ri = 0; ri < rainPos.length; ri += 6) {
      rainPos[ri + 1] -= 9.6 * frame.dt;
      if (rainPos[ri + 1] < 0) { rainPos[ri + 1] = 4.5; rainPos[ri] = (shower() - 0.5) * 10; }
      rainPos[ri + 3] = rainPos[ri] - 0.03; rainPos[ri + 4] = rainPos[ri + 1] - 0.24;
    }
    rAttr.needsUpdate = true;


    // Feet, head and hands share the same skeleton in all three views.
    var cust = state.current;
    // The first guest is a regular. Prepare the single reusable slot when
    // the stall opens. Later disguises depend on the player's inspections.
    if (!cust && state.phase==='playing' && state.custIndex===0 &&
        state.queue?.[0] && openingGuest!==state.queue[0]) {
      openingGuest=state.queue[0];
      setupVisitor(openingGuest);
      renderer.initTexture(moneyTex);
    }
    var sp01 = state.flow==='scare'?clamp(state.scareProg || 0, 0, 1):0;
    var terror = state.flow==='scare';
    nailMarks.visible=!!(cust?.exposed && state.flow==='waiting');
    if(nailMarks.visible){
      const drag=still?1:clamp((t-cust.askAt-.54)*3.4,0,1);
      nailMarks.scale.set(cust.tapSide, .39+.61*drag,1);
      nailMarks.position.set(cust.tapSide*.182,.942,-.303+.0975*nailMarks.scale.y);
    }
    var revealed = !!(cust && cust.isGhost && (cust.exposed || state.saltRevealTimer>0 || state.tarpHoldProg>.25 ||
      state.flow==='banishing' || state.flow==='dread_beat' || terror));
    if (cust && state.flow !== 'idle' && !state.rollCall) {
      var eProg = clamp(state.enterProgress ?? 1, 0, 1);
      setupVisitor(cust);
      var walking = state.flow==='entering'||state.flow==='leaving';
      var depart = state.flow==='leaving';
      var gaze = clamp((cust.isGhost?state.moneyStareTime:state.politeLook)||0,0,3)/3;
      var expect = clamp(1-(state.patience??1),0,1);
      var flinch = state.saltRevealTimer>0 ? Math.sin(Math.PI*clamp((3.2-state.saltRevealTimer)/.48,0,1)) : 0;
      var advance=sp01*2.6;
      if(terror){
        if(cust.id==='g_ojol_palsu')advance=clamp((sp01-.14)*5.5,0,1);
        if(cust.id==='g_nenek')advance=clamp(sp01*1.65,0,1);
        if(cust.id==='g_kafan')advance=sp01<.32?sp01*1.1:.36+(sp01-.32)*4;
        if(cust.id==='g_gang')advance=sp01<.16?sp01*1.3:.21+(sp01-.16)*4.5;
      }
      var jump = terror ? (still?.61:1-Math.pow(1-clamp(advance,0,1),3)) : 0;
      var retreat = state.flow==='banishing'?clamp((state.tarpDrop||0),0,1):0;
      guestGroup.visible = eProg>.012 || terror;
      guestGroup.position.set((depart?1:-1)*.74*(1-eProg)*(1-eProg),0,lerp(-3.28,-.65,eProg)-.61*retreat);
      guest.root.rotation.y = depart ? -Math.PI*.9*clamp((1-eProg)*4,0,1) : .37*(1-eProg);
      var questionAt=cust.askAt!=null?t-cust.askAt:-1;
      var answering=state.flow==='waiting'&&questionAt>=0&&questionAt<1.63;
      var speaking=(cust.disguise||cust).id!=='g_nisan' &&
        (answering||state.flow==='waiting'&&state.patience>.87||state.flow==='serving');
      var glance=answering&&!still?Math.sin(Math.PI*Math.min(1,questionAt/.8)):0;
      guest.update(t,{
        walk:walking?Math.min(1,4*eProg,(1-eProg)*9):0, distance:depart?(1-eProg)*2.72:eProg*2.72,
        offer: !walking && state.flow==='waiting' && state.camMode!=='feet' ? .57+gaze*.36 : 0,
        talk:speaking?1:0,
        look: terror?0:lookX*.57+(state.camMode==='money'?.44:0)+glance*(cust.tapSide||0)*.46,
        nod: state.camMode==='feet'?.71:state.camMode==='money'?.33:.41*glance,
        expose: revealed?1:0, flinch:flinch, wait:expect, scare:jump,
        stalk: cust.isGhost?gaze:0, still:still
      });
      if(state.flow==='waiting' && cust.askAt!=null && !state.pot && !state.bill && state.camMode==='normal'){
        var askTime=t-cust.askAt;
        if(askTime>=0 && askTime<1.15){
          var beat=askTime<.54?Math.abs(Math.sin(askTime*Math.PI/.27)):0;
          var arrival=clamp(Math.min(askTime/.227,(1.15-askTime)/.31),0,1);
          rap(guest,cust.tapSide,arrival*arrival*(3-2*arrival),beat,still);
        }
      }
      // Stop in front of the lens, measured from the actual skull, so a
      // short visitor never flies above or below the player's eye line.
      if(terror){
        guest.head.getWorldPosition(skull);
        var depth = (isPortrait?.35:.397)+(still?.18:0);
        if(!still){
          if(cust.id==='g_kafan')guestGroup.position.y+=Math.sin(Math.PI*clamp(sp01/.44,0,1))*.22;
          if(cust.id==='g_gang'||cust.id==='g_ojol_palsu')guestGroup.position.x+=
            (cust.id==='g_gang'?1:-1)*Math.sin(Math.PI*clamp(sp01/.56,0,1))*.235;
          if(cust.id==='g_sinden')guestGroup.rotation.z=Math.sin(sp01*5)*.074;
        }
        var z = camera.position.z-depth;
        guestGroup.position.x += (camera.position.x-skull.x)*jump;
        guestGroup.position.y += (camera.position.y-skull.y-.037)*jump;
        guestGroup.position.z += (z-skull.z)*jump;
        dread = 1;
      }
      shade.visible=!terror && eProg>.15;
      shade.material.opacity=(cust.feetType==='floating'?.31:.86)*eProg;
      moneyMesh.visible = eProg > .85 && (state.flow === 'waiting' || state.camMode === 'money');
      moneyMesh.position.x=.38+(cust.isGhost && !cust.hideMoneyTell ? gaze*.028:0);
      moneyMesh.rotation.z=.08+(cust.isGhost && !cust.hideMoneyTell?gaze*gaze*.14:0);
      revealLight.distance=1.75;
      revealLight.position.set(guestGroup.position.x-.33,1.52,guestGroup.position.z+.69);
      var spectrum={g_melati:0xf4866b,g_kafan:0xb4c797,g_sinden:0xe35869,g_nisan:0x79a9ad,g_gang:0x9db3ca,g_nenek:0xe2b854,g_ojol_palsu:0xd4542e};
      revealLight.color.set(revealed?(spectrum[cust.id]||0xf46e51):0xf5d4b9);
      revealLight.intensity=terror?(dim?1.22:2.24):revealed?(dim?.91:1.6):.43*flicker;
    } else {
      guestGroup.visible = false; moneyMesh.visible = false; revealLight.intensity = 0;
    }

    mirror.render(state,guestGroup.visible?guest:null,t,gaze||0);

    chorus(state,frame,t);
    var peek=clamp(state.periphVis||0,0,1);
    watcher.root.visible=peek>.03&&!state.rollCall;
    if(watcher.root.visible){
      var side=state.periphSide<0?-1:1;
      watcher.root.position.set(side*(isPortrait?1.13:2.06)-side*.29*peek,-.41*(1-peek),-3.69);
      watcher.root.rotation.y=-side*.38;
      watcher.update(t,{look:-side*.52,stalk:peek,still,expose:peek>.83?1:0});
    }

    // 3D Blue Tarp Pull-Down Curtain
    var tarpAmt = Math.max(state.tarpDrop || 0, state.tarpHoldProg || 0);
    tarpCurtain.position.y = lerp(3.35, 1.42, clamp(tarpAmt, 0, 1));

    if (post) {
      post.render(scene, camera, {
        time: t,
        bloom: 0.78,
        vignette: 0.58 + dread * 0.24,
        grain: 0.036 + dread * 0.018,
        chroma: 0.0016 + dread * 0.007,
        dread: dread,
        flash: state.flashBoost || 0
      });
    } else {
      renderer.render(scene, camera);
    }
    if (offscreenProps) {
      for (const obj of offscreenProps) obj.frustumCulled=true;
      offscreenProps=null;
    }
    return true;
  }

  if (global.NightStage) {
    var stage = global.AngkringanHD = global.NightStage.create({build, antialias:false});
    // The target must come from the actual tap, including touch hardware with no hover.
    stage.targetAt = function (display, clientX, clientY) {
      if (!stage.live || !camera) return null;
      var r = display.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      mouseNDC.set((clientX-r.left)*2/r.width - 1, 1-(clientY-r.top)*2/r.height);
      if (Math.abs(mouseNDC.x)>1 || Math.abs(mouseNDC.y)>1) return null;
      raycaster.setFromCamera(mouseNDC,camera);
      for (const hit of raycaster.intersectObjects(clickableMeshes,false)) {
        var obj = hit.object;
        while(obj && obj.visible) obj = obj.parent;
        if(obj) continue;
        var id = hit.object.userData.btnId;
        var button = document.getElementById(id);
        if (button && !button.disabled && button.offsetWidth) return id;
      }
      return null;
    };
  }
})(window);
