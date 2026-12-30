/* Small scenery workshop for episodes 05–09. One instance per GPU context.
 * The games own time, input and state. Only the stage decides when to render.
 * Colours given as strings are matte; lights and polished surfaces opt in. */
(function (window) {
  'use strict';
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  function random(seed) {
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  function surface(w,h,paint,seed=41) {
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const g=c.getContext('2d');
    paint?.(g,w,h,random(seed));
    return c;
  }
  function weather(g,noise=10,seed=41) {
    const r=random(seed), img=g.getImageData(0,0,g.canvas.width,g.canvas.height), a=img.data;
    for(let i=0;i<a.length;i+=4){
      const delta=(r()+r()-1)*noise;
      a[i]+=delta;a[i+1]+=delta;a[i+2]+=delta;
    }
    g.putImageData(img,0,0);
  }
  function patina(g,w,h,r,colour,kind) {
    g.fillStyle=colour;g.fillRect(0,0,w,h);
    const metal=kind==='steel', cloth=kind==='linen', timber=kind==='wood';
    const lines=metal?h*4:cloth?w+h:timber?w:126;
    for(let j=0;j<lines;j++) {
      let x=r()*w,y=r()*h;
      const bright=r()<.47;
      g.fillStyle=bright?'#f8ecdc':'#150d08';
      if(metal) {
        g.globalAlpha=.02+r()*.115;
        g.fillRect(x-w*.32,y,r()*w,.45+r()*.7);
      } else if(cloth) {
        g.globalAlpha=.16;
        if(j<w)g.fillRect(j,0,.4+r()*.38,h);else g.fillRect(0,j-w,w,.45+r()*.3);
      } else if(timber) {
        g.beginPath();g.moveTo(x,-h*.08);
        g.bezierCurveTo(x+r()*11,h*.31,x-r()*16,h*.7,x+r()*9,1.14*h);
        g.strokeStyle=g.fillStyle;g.globalAlpha=.035+r()*.13;g.lineWidth=.5+r()**4*3;g.stroke();
      } else {
        g.globalAlpha=.03+r()*.052;
        g.fillRect(x,y,1+r()**4*17,6+r()**2*h*.48);
      }
    }
    if(metal){
      const l=g.createLinearGradient(0,0,w,0);
      l.addColorStop(0,'#142127');l.addColorStop(.28,'#d6e6de');l.addColorStop(.67,'#384d55');l.addColorStop(1,'#8eaaa8');
      g.globalAlpha=.21;g.fillStyle=l;g.fillRect(0,0,w,h);
    }
    g.globalAlpha=1;
    weather(g,metal?12:cloth?21:timber?15:26,Math.floor(r()*1e6));
  }

  function forge({THREE:T,renderer,quality}) {
    const scene=new T.Scene(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
    const ball=new T.SphereGeometry(1,14,10),bead=new T.SphereGeometry(1,8,6);
    const baseMaterials=new Map(), shafts=new Map(), glows=new Map();
    const yAxis=new T.Vector3(0,1,0),dir=new T.Vector3();
    function group(p,x=0,y=0,z=0) {
      const o=new T.Group();p.add(o);o.position.set(x,y,z);return o;
    }
    function mat(value) {
      if(value?.isMaterial)return value;
      if(!baseMaterials.has(value)){
        const matte=new T.MeshLambertMaterial({color:value});
        matte.userData.swatch=true;baseMaterials.set(value,matte);
      }
      return baseMaterials.get(value);
    }
    function mesh(p,geo,m,x,y,z,w=1,h=1,d=1) {
      const o=new T.Mesh(geo,mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;
    }
    const box=(p,m,x,y,z,w,h,d)=>mesh(p,cube,m,x,y,z,w,h,d);
    const oval=(p,m,x,y,z,w,h,d,simple=false)=>mesh(p,simple?bead:ball,m,x,y,z,w,h,d);
    const pane=(p,m,x,y,z,w,h)=>mesh(p,plane,m,x,y,z,w,h);
    function rod(p,m,x,y,z,r,h,top=r,sides=10) {
      const key=sides+':'+(top/r).toFixed(3);
      if(!shafts.has(key))shafts.set(key,new T.CylinderGeometry(top/r,1,1,sides));
      return mesh(p,shafts.get(key),m,x,y,z,r,h,r);
    }
    function link(p,m,start,end,r,top=r,sides=7) {
      const a=start,b=end;
      dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const o=rod(p,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,dir.length()||.0001,top,sides);
      o.quaternion.setFromUnitVectors(yAxis,dir.normalize());return o;
    }
    function wire(p,m,pts,r,n=14,sides=5) {
      const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
      return mesh(p,new T.TubeGeometry(path,n,r,sides,false),m,0,0,0);
    }
    function texture(c,rx=1,ry=1,dynamic=false) {
      const tex=new T.CanvasTexture(c);
      tex.colorSpace=T.SRGBColorSpace;
      if(rx!==1||ry!==1) {
        tex.wrapS=tex.wrapT=T.RepeatWrapping;
        tex.repeat.set(rx,ry);
      }
      if(dynamic) {
        tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
      }else tex.anisotropy=quality==='detail'?4:2;
      return tex;
    }
    function finish(colour,kind='plaster',seed=11,rx=1,ry=1,params={}) {
      const c=surface(256,256,(g,w,h,r)=>patina(g,w,h,r,colour,kind),seed);
      return new T.MeshPhongMaterial({
        map:texture(c,rx,ry),specular:kind==='steel'?0x889a9e:0x141313,
        shininess:kind==='steel'?34:16,...params
      });
    }
    function unlit(colour,params={}) {
      return new T.MeshBasicMaterial({color:colour,...params});
    }
    function sign(str,ink,paper,width=256,height=64,font=0,seed=133) {
      const c=surface(width,height,(g,w,h,r)=>{
        g.fillStyle=paper;g.fillRect(0,0,w,h);
        g.fillStyle=ink;g.font='bold '+(font||Math.floor(height*.55))+'px monospace';
        g.textAlign='center';g.textBaseline='middle';g.fillText(str,w*.5,h*.52,w*.91);
        for(let i=0;i<w/2;i++){g.fillStyle=r()<.5?'#41221031':'#efe8c937';g.fillRect(r()*w,r()*h,r()**5*18+1,r()*2+1)}
        weather(g,14,seed);
      },seed);
      return new T.MeshLambertMaterial({map:texture(c),side:T.DoubleSide});
    }
    function radial(sharp) {
      if(glows.has(sharp))return glows.get(sharp);
      const map=texture(surface(128,128,g=>{
        const grad=g.createRadialGradient(64,64,0,64,64,64);
        for(let i=0;i<=8;i++)grad.addColorStop(i/8,'rgba(255,255,255,'+Math.pow(1-i/8,sharp)+')');
        g.fillStyle=grad;g.fillRect(0,0,128,128);
      }));
      glows.set(sharp,map);return map;
    }
    function glow(p,c,x,y,z,w,h,opacity=.5) {
      const s=new T.Sprite(new T.SpriteMaterial({
        color:c,map:radial(2.3),transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false
      }));
      p.add(s);s.position.set(x,y,z);s.scale.set(w,h,1);return s;
    }
    function pool(p,c,x,y,z,w,h,opacity=.65,light=false) {
      const m=unlit(c,{map:radial(light?1.7:1.15),transparent:true,opacity,depthWrite:false,
        blending:light?T.AdditiveBlending:T.NormalBlending});
      const o=pane(p,m,x,y,z,w,h);o.rotation.x=-Math.PI/2;return o;
    }
    function key(c,strength,x,y,z) {
      const light=new T.DirectionalLight(c,strength);light.position.set(x,y,z);scene.add(light);return light;
    }
    function lamp(c,strength,x,y,z,d,decay=2) {
      const light=new T.PointLight(c,strength,d,decay);light.position.set(x,y,z);scene.add(light);return light;
    }
    function air(c,b,i) {
      const light=new T.HemisphereLight(c,b,i);scene.add(light);return light;
    }

    // Consolidate static coloured fittings, preserving world transforms and
    // normal matrices. The original nodes no longer participate in the walk.
    function pack(root) {
      const bins=new Map();
      root.updateWorldMatrix(true,true);
      const inv=new T.Matrix4().copy(root.matrixWorld).invert();
      root.traverse(o=>{
        if(!o.isMesh||o.isInstancedMesh||o.children.length||o.material.transparent||o.material.map||o.material.isShaderMaterial||o.userData.dynamic||o.matrixWorld.determinant()<=0)return;
        const plain=o.material.userData.swatch;
        const key=o.geometry.uuid+':'+(plain?'body':o.material.uuid);
        if(!bins.has(key))bins.set(key,{plain,nodes:[]});
        bins.get(key).nodes.push(o);
      });
      const matrix=new T.Matrix4();
      for(const {plain,nodes} of bins.values()){
        if(nodes.length<2)continue;
        const geometry=nodes[0].geometry,material=plain?mat(0xffffff):nodes[0].material;
        const inst=new T.InstancedMesh(geometry,material,nodes.length);
        nodes.forEach((o,i)=>{
          matrix.multiplyMatrices(inv,o.matrixWorld);inst.setMatrixAt(i,matrix);
          if(plain)inst.setColorAt(i,o.material.color);
          o.removeFromParent();
        });
        inst.computeBoundingSphere();root.add(inst);
      }
      window.NightStage.batch(root);
      return root;
    }

    // Draw player-bound information over the world in screen space. The
    // logical field stays centred on wide displays, without a stretched lens.
    // Dynamic clues are drawn in their authored coordinates, never read back.
    function glass(width,height,extra='',uniforms={},mult=1.5) {
      const c=surface(Math.round(width*mult),Math.round(height*mult));
      const g=c.getContext('2d');g.scale(c.width/width,c.height/height);
      const art=texture(c,1,1,true);art.colorSpace=T.NoColorSpace;
      const U={layer:{value:art},span:{value:1},tick:{value:0},lid:{value:0},dread:{value:0},dim:{value:0},glint:{value:0},...uniforms};
      const code=extra||'void coat(inout vec4 outInk,vec2 uv,vec2 film){}';
      const m=new T.ShaderMaterial({
        uniforms:U,depthTest:false,depthWrite:false,transparent:true,
        vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
        fragmentShader: [
          'varying vec2 v;uniform sampler2D layer;uniform float span,tick,lid,dread,dim,glint;',
          'float speck(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
          code,
          'void main(){',
          'vec2 uv=vec2((v.x-.5)*span+.5,v.y);vec4 image=texture2D(layer,uv);',
          'image.a*=step(abs(uv.x-.5),.5);vec2 p=v*2.-1.;',
          'float noise=speck(gl_FragCoord.xy+floor(tick*20.));',
          'float shade=clamp(.04+(.31+dread*.22)*smoothstep(.24,1.7,dot(p,p))+dim+.047*noise,0.,1.);',
          'float a=image.a+shade*(1.-image.a);vec4 col=vec4((image.rgb*image.a+vec3(.013,.017,.024)*shade*(1.-image.a))/max(.001,a),a);',
          'coat(col,v,uv);',
          'col.rgb=mix(col.rgb,vec3(.90,.94,.98),glint);col.a=mix(col.a,1.,glint);',
          'float closed=smoothstep(1.08-1.22*lid,1.11-1.22*lid,abs(p.y)+p.x*p.x*lid*.12);',
          'gl_FragColor=mix(col,vec4(.004,.005,.008,1.),closed);}'
        ].join('\n')
      });
      const o=pane(scene,m,0,0,0,1,1);o.renderOrder=999;o.frustumCulled=false;
      function begin(frame,time,ratio=width/height) {
        U.span.value=Math.max(1,frame.aspect/ratio);
        U.tick.value=frame.reducedMotion?0:time;
        g.clearRect(0,0,width,height);
        return g;
      }
      function end(frame,opts={}) {
        if(opts.incident!==false)window.Malam?.paint?.(g,width,height);
        U.lid.value=clamp(opts.lid||0);
        U.dread.value=clamp(opts.panic||0);
        U.dim.value=clamp(opts.blind||0);
        U.glint.value=clamp(opts.flash||0,0,frame.lowFlash||frame.reducedMotion ? .105 : .42);
        art.needsUpdate=true;
      }
      // Map views have variable logical bounds. Keep the original HUD coordinates
      // but reallocate the backing only when an actual resize has happened.
      function resize(w,h,ratio) {
        const x=Math.round(w*ratio),y=Math.round(h*ratio);
        if(c.width===x&&c.height===y&&width===w&&height===h)return;
        width=w;height=h;
        if(c.width!==x||c.height!==y){art.dispose();c.width=x;c.height=y;}
        g.setTransform(x/w,0,0,y/h,0,0);
      }
      return {begin,end,g,o,U,resize};
    }
    // Survey plans use x / z for map coordinates. Offset only points above
    // ground in projection space, leaving the collision plane pixel-perfect.
    function chart(far=2600) {
      const camera=new T.OrthographicCamera(-1,1,1,-1,1,far);
      camera.up.set(0,0,-1);
      camera.rotation.x=-Math.PI/2;
      function project(x,y,w,h,scale,aspect,horizontal=-.115,vertical=-.28){
        const span=Math.max(w,aspect*h),tall=Math.max(h,w/aspect);
        const cx=x+w/(2*scale),cz=y+h/(2*scale);
        camera.position.set(cx,far*.55,cz);
        camera.left=-span/(2*scale);camera.right=-camera.left;
        camera.top=tall/(2*scale);camera.bottom=-camera.top;
        camera.updateProjectionMatrix();
        const proj=camera.projectionMatrix.elements;
        proj[8]=horizontal*proj[0];proj[9]=-vertical*proj[5];
        proj[12]=proj[8]*camera.position.y;proj[13]=proj[9]*camera.position.y;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        return {span,tall,xPad:(span-w)/2,yPad:(tall-h)/2,cx,cz,camera};
      }
      return project;
    }
    return {T,renderer,scene,quality,group,mesh,box,oval,pane,rod,link,wire,mat,texture,finish,
      unlit,sign,glow,pool,key,lamp,air,pack,glass,chart,clamp,random,surface,weather,patina};
  }

  // A wet apparition. The portrait UVs use the same measurements as the
  // anthology's hand-painted procedural face. Curvature holds the profile
  // during a head turn. Character-specific movement lives in each episode.
  function visitor(k,parent,kind,robe,shroud=false) {
    const {T,group,mesh,texture,finish,oval,rod,link,pack,surface}=k;
    const actor=group(parent),chest=group(actor,0,1.31,0),neck=group(chest,0,.18,.02);
    const scalp=group(neck,0,.13,.03);
    const wax=shroud?'#564d46':'#ad9380',hair=shroud?'#9e937b':'#100e10';
    const skull=group(scalp);
    oval(skull,hair,0,.016,-.025,.146,.176,.138);
    if(!shroud)rod(chest,wax,0,.17,.018,.065,.23,.057);
    const mask=new T.PlaneGeometry(.405,.423,32,32);
    const position=mask.attributes.position;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),r=x/.145,s=y/.18;
      const bridge=.035*Math.exp(-r*r*38-(s+.07)**2*10);
      const cheek=.012*Math.exp(-32*(Math.abs(r)-.39)**2-23*(s+.1)**2);
      const z=.035+.10*Math.sqrt(Math.max(0,1-r*r-s*s))+bridge+cheek;
      // Turn the perimeter back under the jaw instead of leaving a flat
      // rectangular edge when the player sees the face in profile.
      const edge=Math.min(1,Math.max(0,(r*r+s*s-.58)*.92));
      position.setXYZ(i,x*(1-edge*.42),y*(1-edge*.22),z-edge*.066);
    }
    mask.computeVertexNormals();
    const portrait=[0,1].map(i=>texture(window.HorrorArtisanal.bakePortrait(kind,i,{w:160,h:200})));
    const face=new T.MeshLambertMaterial({map:portrait[0],alphaTest:.23,emissiveMap:portrait[0],emissive:0x49403a,side:T.DoubleSide});
    mesh(scalp,mask,face,0,0,0);
    if(!shroud){
      // Tangled ribbons rather than straight cylinders. UV portrait and hair
      // meet at the temples; the ends are thin, uneven and slightly matted.
      const locks=new T.BufferGeometry(),pos=[],col=[],idx=[],r=random(1103);
      for(let i=0;i<189;i++){
        const angle=(i%8?1.06:.71)+r()*(i%8?4.16:4.84);
        const x=Math.sin(angle),z=Math.cos(angle),root=pos.length/3;
        const len=.31+r()*.43+(kind==='kuntilanak'?.31:0);
        const shade=new T.Color(i%13?i%3?'#120f10':'#201a17':'#312824');
        const width=i%3?.001+r()*.008:.021;
        const wave=r()*7;
        for(let j=0;j<=9;j++){
          const t=j/9,wx=.025*Math.sin(t*7+wave)*t,wz=.011*Math.cos(t*8+wave);
          const radius=.139+.033*Math.sin(t*Math.PI)+t*t*wz;
          const px=x*radius+wx,py=.074-len*t,pz=z*radius+.036+wz+.055*t;
          const h=width*(1-t*t),q=root+j*2;
          pos.push(px-h,py,pz-h*.64,px+h,py,pz+h*.64);
          for(let a=0;a<2;a++)col.push(shade.r,shade.g,shade.b);
          if(j)idx.push(q-2,q-1,q,q,q-1,q+1);
        }
      }
      locks.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      locks.setAttribute('color',new T.Float32BufferAttribute(col,3));
      locks.setIndex(idx);locks.computeVertexNormals();
      mesh(scalp,locks,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0);
    }
    const weaving=surface(384,512,(g,w,h,r)=>{
      patina(g,w,h,r,robe,'linen');
      const damp=g.createLinearGradient(0,0,0,h);
      damp.addColorStop(0,'#201408af');damp.addColorStop(.15,'#45372b33');
      damp.addColorStop(.64,'#2e281e12');damp.addColorStop(.93,'#3e342971');damp.addColorStop(1,'#241712da');
      g.fillStyle=damp;g.fillRect(0,0,w,h);
      for(let k=0;k<395;k++){
        const x=r()*w,y=r()>.43?h-r()**4*165:r()*h;
        g.fillStyle=r()<.31?'#c79a6428':'#1c120a2c';
        g.beginPath();g.ellipse(x,y,.25+r()**4*11,1+r()**3*38,r()*.42-.21,0,Math.PI*2);g.fill();
      }
      for(let j=0;j<32;j++){
        const x=12*j+.4+r()*7;
        g.strokeStyle=r()<.5?'#c7baac41':'#1f130f5d';
        g.lineWidth=1.3+r()**4*4;g.beginPath();g.moveTo(x,0);
        g.bezierCurveTo(x+r()*20,53,x-r()*22,354,x,h);g.stroke();
      }
    },314);
    const cloak=new T.MeshLambertMaterial({map:texture(weaving),side:T.DoubleSide});
    function folds(p,rows,material,ridges=12){
      const g=new T.CylinderGeometry(1,1,1,40,rows.length-1,true),v=g.attributes.position;
      for(let i=0;i<v.count;i++){
        const [y,width,depth,dz]=rows[Math.floor(i/41)],a=Math.PI*2*(i%41)/40;
        const fold=.025*Math.sin(a*ridges+.9*y)+.009*Math.cos(a*17+3*y);
        v.setXYZ(i,(width+fold)*Math.sin(a),y+Math.cos(a*8+3*y)*.009,(depth+fold)*Math.cos(a)+(dz||0));
      }
      g.computeVertexNormals();return mesh(p,g,material,0,0,0);
    }
    const arms=[],legs=[];
    if(shroud){
      folds(chest,[[.18,.072,.07],[.09,.202,.161],[-.07,.224,.152],[-.36,.201,.132],
        [-.56,.165,.14],[-.66,.148,.134],[-1.12,.11,.095],[-1.25,.077,.108],[-1.28,.09,.122]],cloak);
      for(const [y,r] of [[.19,.084],[-.58,.172],[-1.116,.131]]) {
        rod(chest,'#807461',0,y,0,r,.04,r,16).rotation.z=Math.sin(y*5)*.067;
        link(chest,'#877964',[0,y,r],[.08,y-.14,r+.04],.022,.007);
      }
      for(let i=-1;i<=1;i++)link(skull,robe,[0,.18,0],[i*.065,.3+.03*i,.031],.02,.038);
      rod(skull,'#8b7457',0,.2,0,.06,.029,.06,14);
    }else{
      folds(chest,[[.116,.085,.062],[.054,.173,.099],[-.06,.164,.136],[-.255,.138,.108],[-.37,.181,.142],[-.48,.212,.153],[-.73,.242,.176],[-1.07,.26,.171,-.07]],cloak);
      for(const s of [-1,1]) {
        const shoulder=group(chest,s*.163,.025,0);
        const elbow=group(shoulder,0,-.308,0);
        const wrist=group(elbow,0,-.303,0);
        const palm=group(wrist);
        oval(shoulder,robe,0,-.028,0,.072,.095,.083,true);
        rod(shoulder,cloak,0,-.163,0,.065,.344,.075);
        rod(elbow,wax,0,-.15,0,.027,.321,.043);
        rod(elbow,cloak,0,-.087,0,.069,.241,.067);
        oval(elbow,'#524b42',0,-.203,0,.069,.016,.067,true);
        oval(palm,wax,0,-.054,0,.041,.069,.021,true);
        for(let i=-1;i<4;i++){
          let x=(i-1.5)*.019*s,L=i===-1?.078:.18-Math.abs(i-1.4)*.019;
          let base=[x,i===-1?-.035:-.083,.005],mid=[x*1.22,-L+.027,.011],tip=[x*1.2,-L,-.012];
          link(palm,wax,base,mid,.009,.007);
          link(palm,'#88725f',mid,tip,.008,.005);link(palm,'#4a3029',tip,[tip[0]-.004*s,-L-.011,-.017],.005,.002);
        }
        pack(palm);arms.push({shoulder,elbow,wrist,side:s});
        const knee=group(actor,s*.089,.39,0);
        rod(knee,'#716050',0,-.082,0,.033,.526,.064);
        oval(knee,'#58473a',0,-.336,.027,.045,.041,.072,true);
        oval(knee,'#806955',0,-.356,.097,.058,.022,.066,true);
        legs.push(knee);
      }
    }
    function pose(t,phase,reach=0,bend=0,still=false) {
      const a=still?0:Math.sin(phase),tuck=still?0:Math.sin(t*1.74);
      chest.rotation.x=bend+tuck*.023;
      chest.rotation.y=a*.095;
      chest.position.y=1.31+Math.abs(a)*.023-.048*bend;
      neck.rotation.x=-bend+.1+.07*tuck;
      neck.rotation.y=-.18*a;
      neck.rotation.z=(kind==='old_woman'?-.31:.13)+tuck*.073;
      face.map=face.emissiveMap=portrait[!still&&Math.cos(t*.96)>.86?1:0];
      for(let i=0;i<arms.length;i++){
        const {shoulder,elbow,wrist,side}=arms[i];
        const lift=reach*(side<0?1.12:.78);
        shoulder.rotation.x=-.05+side*a*.33-lift*.98;
        shoulder.rotation.z=side*(.112+.12*bend+.28*lift);
        elbow.rotation.x=-.17-lift*.73;
        elbow.rotation.z=-side*.15;
        wrist.rotation.x=lift*.54+tuck*.105;
        wrist.rotation.z=side*(.24+.19*tuck);
        legs[i].rotation.x=-a*side*.46;
        legs[i].position.z=-.044+a*side*.081;
      }
    }
    return {actor,chest,neck,scalp,face,arms,legs,pose};
  }
  window.NightTunnels={forge,visitor};
})(window);
