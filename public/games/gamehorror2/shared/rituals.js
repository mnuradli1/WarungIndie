/* Bentuk panggung 10–13.
 * Units are the original artwork's pixels at the focus plane. A plank pitched
 * back from the lens can still carry an object precisely under a 2D cue.
 * No scene is allocated until NightStage asks for one.
 */
(function (global) {
'use strict';
const pi = Math.PI, tau = 2 * pi;
const clamp = (n,a=0,b=1) => Math.max(a,Math.min(b,n));
function random(seed) {
  let x = seed | 0;
  return () => ((x = Math.imul(x,1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}
function field(ratio,h) {
  // Show the authored width in portrait and the authored height in
  // landscape. Keep a circular dial circular on 19.5:9 phones.
  const width=Math.max(240,h*ratio);
  return {width,height:width/ratio};
}
function framePoint(rect,x,y,h) {
  const {width,height}=field(rect.width/rect.height,h);
  return {x:120+width*((x-rect.left)/rect.width-.5),y:h*.5+height*((y-rect.top)/rect.height-.5)};
}
function art(w,h,painter,scale=1) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w*scale); c.height = Math.ceil(h*scale);
  const g=c.getContext('2d');
  g.scale(scale,scale);
  if(painter) painter(g,w,h);
  return g;
}
function gradient(g,x,y,r,...stops) {
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color));
  return grad;
}
// Each material uses a repeatable cut of the same timber, fabric or metal.
// The source never consumes random numbers from a run (deals, events, etc.).
function swatch(kind) {
  const rand=random(kind.length*1183+kind.charCodeAt(1)*47);
  const wood=kind==='teak', cloth=kind==='cloth', plate=kind==='steel', woven=kind==='weave';
  return art(256,256,(g,w,h)=>{
    const image=g.createImageData(w,h), d=image.data;
    for(let j=0;j<h;j++){
      const row=(rand()-.5)*(plate?14:wood?19:3);
      for(let i=0;i<w;i++){
        const u=i/256*tau,v=j/256*tau;
        const grain=j+Math.sin(u)*Math.sin(v*6)*1.5+Math.sin(u*3+v*2)*.7;
        const long=wood?Math.sin(grain*1.7)*13+Math.sin(grain*.59)*9+Math.cos(grain*.21)*6:0;
        const wick=woven?((i%8<4)===(j%8<4)?1:-1)*18+((j%8===0||i%8===0)?-28:5):0;
        const clothThread=cloth?((i+j)%2?16:-19)+(j%4===0?-12:2):0;
        const pits=Math.cos(3*u+Math.sin(v*5))+Math.sin(v*6+Math.cos(u*3));
        const value=207+(rand()-.5)*(wood?26:plate?21:46)+row+long+wick+clothThread+pits*(plate?5:11);
        const o=(j*w+i)*4;
        d[o]=value;d[o+1]=value-(wood?5:1);d[o+2]=value-(wood?13:2);d[o+3]=255;
      }
    }
    g.putImageData(image,0,0);
    for(let i=0;i<(cloth||woven?47:276);i++){
      const x=rand()*w,y=rand()*h;
      g.fillStyle=i%3?'rgba(18,10,7,.14)':'rgba(255,246,213,.25)';
      g.fillRect(x,y,rand()*(wood?46:plate?23:3)+1,rand()*1.1+.2);
    }
    if(wood)for(let i=0;i<2;i++){
      g.save();g.translate(64+rand()*140,30+rand()*182);g.scale(4.3,1);
      g.fillStyle=gradient(g,0,0,8,'#20120a99','#26180d21','#110d0500');
      g.fillRect(-8,-8,16,16);
      g.strokeStyle='#311b0e38';g.lineWidth=.55;
      for(let ring=2;ring<8;ring+=1.6){g.beginPath();g.arc(0,0,ring,.3,6.6);g.stroke()}
      g.restore();
    }
  }).canvas;
}
function make({THREE:T,renderer},height=360,depth=490) {
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(40,240/height,2,depth*4);
  camera.position.z=depth;
  const vY=height/2;
  const geos=new Map(), shaders=new Map(), surfaces=new Map();
  const at=(o,parent,x=0,y=0,z=0)=>{o.position.set(x,y,z);(parent||scene).add(o);return o};
  const group=(parent,x,y,z)=>at(new T.Group(),parent,x,y,z);
  const unit=(id,fn)=>{if(!geos.has(id))geos.set(id,fn());return geos.get(id)};
  const convert=mat=>mat?.isMaterial?mat:coat(mat);
  function texture(canvas,live=false) {
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    if(live){tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;}
    return tex;
  }
  function surface(kind) {
    if(!surfaces.has(kind)) surfaces.set(kind,texture(swatch(kind)));
    return surfaces.get(kind);
  }
  function coat(color,kind='',shine) {
    const id=color+':'+kind+':'+shine;
    if(shaders.has(id))return shaders.get(id);
    const specular = kind==='steel'?0xbbbab6:kind==='cloth'||kind==='weave'?0x09090a:0x28221e;
    const m=new T.MeshPhongMaterial({color,specular,shininess:shine??(kind==='steel'?52:kind==='cloth'?6:22),map:kind?surface(kind):null});
    shaders.set(id,m);
    return m;
  }
  function lit(color,alpha=1) {
    const id='lit'+color+':'+alpha;
    if(!shaders.has(id))shaders.set(id,new T.MeshBasicMaterial({color,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1,toneMapped:false}));
    return shaders.get(id);
  }
  function print(w,h,draw,unlit=true,scale=2,clear=false) {
    const tex=texture(art(w,h,draw,scale).canvas);
    const props={map:tex,transparent:clear,depthWrite:!clear};
    return unlit?new T.MeshBasicMaterial({...props,toneMapped:false}):new T.MeshPhongMaterial({...props,shininess:9});
  }
  function mesh(parent,geometry,m,x=0,y=0,z=0) {
    return at(new T.Mesh(geometry,convert(m)),parent,x,y,z);
  }
  function box(parent,x,y,z,w,h,d,m) {
    const o=mesh(parent,unit('box',()=>new T.BoxGeometry()),m,x,y,z);o.scale.set(w,h,d);return o;
  }
  function plane(parent,x,y,z,w,h,m) {
    const o=mesh(parent,unit('plane',()=>new T.PlaneGeometry()),m,x,y,z);o.scale.set(w,h,1);return o;
  }
  function ball(parent,x,y,z,a,b,c,m,n=10) {
    const o=mesh(parent,unit('orb'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.68)))),m,x,y,z);
    o.scale.set(a,b,c);return o;
  }
  function drum(parent,x,y,z,r1,r2,h,m,n=14) {
    const r=Math.max(.001,r1,r2),a=r1/r,b=r2/r;
    const o=mesh(parent,unit('c'+[a,b,n],()=>new T.CylinderGeometry(a,b,1,n)),m,x,y,z);
    o.scale.set(r,h,r);return o;
  }
  function hoop(parent,x,y,z,r,thick,m,n=24) {
    const o=mesh(parent,unit('ring'+[thick/r,n],()=>new T.TorusGeometry(1,thick/r,5,n)),m,x,y,z);
    o.scale.setScalar(r);return o;
  }
  const up=new T.Vector3(0,1,0),a3=new T.Vector3(),b3=new T.Vector3();
  function link(o,x,y,z,u,v,w) {
    a3.set(x,y,z);b3.set(u,v,w);
    o.position.lerpVectors(a3,b3,.5);
    b3.sub(a3);o.scale.y=Math.max(.0001,b3.length());
    o.quaternion.setFromUnitVectors(up,b3.normalize());return o;
  }
  function rod(parent,a,b,r,m,rEnd=r,n=8) {
    return link(drum(parent,0,0,0,rEnd,r,1,m,n),...a,...b);
  }
  function cord(parent,pts,r,m,n=10) {
    const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    return mesh(parent,new T.TubeGeometry(curve,n,r,5),m);
  }
  function radial(kind) {
    if(surfaces.has(kind))return surfaces.get(kind);
    const grad=kind==='glow'?['#ffffffdf','#ffffff72','#ffffff2b','#ffffff0d','#ffffff00']:
      ['#000000df','#000000b0','#00000057','#00000010','#00000000'];
    const tex=texture(art(80,80,g=>{
      g.fillStyle=gradient(g,40,40,40,...grad);g.fillRect(0,0,80,80)
    }).canvas);
    surfaces.set(kind,tex);return tex;
  }
  function glow(parent,x,y,z,w,h,c,opacity) {
    const m=new T.SpriteMaterial({map:radial('glow'),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,toneMapped:false});
    const o=at(new T.Sprite(m),parent,x,y,z);o.scale.set(w,h,1);return o;
  }
  function shade(parent,x,y,z,w,h,alpha=.8) {
    if(!shaders.has('shade'+alpha))shaders.set('shade'+alpha,new T.MeshBasicMaterial({
      map:radial('shadow'),transparent:true,depthWrite:false,opacity:alpha
    }));
    return plane(parent,x,y,z,w,h,shaders.get('shade'+alpha));
  }
  function ambient(sky,ground,intensity) {return at(new T.HemisphereLight(sky,ground,intensity))}
  function sun(x,y,z,color,power){return at(new T.DirectionalLight(color,power),scene,x,y,z)}
  function bulb(parent,x,y,z,color,power,reach){
    return at(new T.PointLight(color,power,reach,2),parent,x,y,z);
  }
  function project(u,v,z=0) {
    const k=1-z/depth;
    return [(u-120)*k,(vY-v)*k,z];
  }
  function page(u,v,z=0,parent) {
    const g=group(parent,...project(u,v,z));g.scale.setScalar(1-z/depth);return g;
  }
  // Inverse lens mapping for the tables and the prayer mat.
  function tilt(v,z,angle) {
    const sy=(vY-v)*(1-z/depth),c=Math.cos(angle),s=Math.sin(angle);
    const root=group(scene,0,sy,z);root.rotation.x=-angle;
    function uv(u,v){
      const y=((vY-v)*(1-z/depth)-sy)/(c-(vY-v)*s/depth);
      const d=1-(z-y*s)/depth;
      return [(u-120)*d,y,d];
    }
    function place(u,v,rise=0){
      const [x,y,d]=uv(u,v);
      const g=group(root,x,y,rise);g.rotation.x=pi/2;g.scale.setScalar(d);
      return g;
    }
    return {root,uv,place};
  }
  function panel(root,x,y,z,w,h,scale=2,alpha=true) {
    const g=art(w,h,null,scale);
    const tex=texture(g.canvas,true);
    const m=new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha,toneMapped:false});
    const o=plane(root,x,y,z,w,h,m);
    return {g,o,tex,m,draw(fn){
      g.save();g.clearRect(0,0,w,h);fn(g);g.restore();tex.needsUpdate=true;
    }};
  }
  function glass(z,scale=2) {
    const sheet=panel(page(120,vY,z),0,0,0,240,height,scale);
    sheet.m.depthTest=false;sheet.o.renderOrder=25;
    return sheet;
  }
  function view(frame,x=0,y=0,zoom=1) {
    const {width:w,height:h}=field(frame.aspect,height);
    const aspect=w/h;
    const fov=360/pi*Math.atan(h/(2*depth*zoom));
    if(fov!==camera.fov||aspect!==camera.aspect){
      camera.fov=fov;camera.aspect=aspect;camera.updateProjectionMatrix();
    }
    camera.position.set(x,y,depth);camera.lookAt(0,0,0);
  }
  // One transparent pass for the falloff outside a light source. Closing
  // the eyes must also cover the extra field of view on a wide display.
  function veil(vignette=.48) {
    const uniforms={
      amount:{value:vignette},shut:{value:0},blind:{value:0},panic:{value:0}
    };
    const m=new T.ShaderMaterial({
      uniforms,depthWrite:false,depthTest:false,transparent:true,
      vertexShader:'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=vec4(q,0.,1.); }',
      fragmentShader:`
        varying vec2 q;
        uniform float amount, shut, blind, panic;
        void main(){
          float r=dot(q,q);
          float rim=smoothstep(.23,1.59,r)*amount;
          float eye=abs(q.y-.176*shut)+.18*q.x*q.x;
          float lid=smoothstep(.83,.99,eye+.65*shut)*shut;
          float tint=panic*max(0.,r-.5);
          float opacity=1.-(1.-rim)*(1.-blind)*(1.-lid);
          gl_FragColor=vec4(.011+.19*tint,.009,.018,clamp(opacity,0.,1.));
        }`
    });
    const o=plane(null,0,0,0,1,1,m);
    o.frustumCulled=false;o.renderOrder=40;
    return (blind=0,shut=0,panic=0)=>{
      uniforms.blind.value=blind;uniforms.shut.value=shut;uniforms.panic.value=panic;
    };
  }
  // Filigree such as hair, wiring and rattan loops uses distinct centre
  // lines, so these tubes cannot be instanced. Join the curves at bake time.
  function braid(parent,paths,m,steps=8) {
    const pos=[],norm=[],uv=[],idx=[];
    for(const [r,...pts] of paths){
      const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
      const t=new T.TubeGeometry(line,steps,r,4);
      const base=pos.length/3;
      for(const i of t.index.array)idx.push(i+base);
      pos.push(...t.attributes.position.array);norm.push(...t.attributes.normal.array);
      uv.push(...t.attributes.uv.array);t.dispose();
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    return mesh(parent,geo,m);
  }
  function turned(parent,profile,m,n=24) {
    const geo=unit('lathe'+[n,...profile],()=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n));
    return mesh(parent,geo,m);
  }
  // Chisel small rigid parts attached directly to one pivot into a single
  // buffer. Never traverse a joint, capture a moving child, or combine glass.
  // Keep linear colors at 16 bits to preserve the very dark wood grain.
  const tinted=new WeakMap();
  function weld(parent,...moving){
    const sets=new Map();
    for(const o of parent.children){
      const m=o.material,g=o.geometry;
      if(!o.isMesh||o.isInstancedMesh||o.children.length||o.userData.dynamic||
         moving.includes(o)||!m?.isMeshPhongMaterial||m.transparent||
         m.vertexColors||!g.index||!g.attributes.normal||!g.attributes.uv)continue;
      const key=[m.map?.id,m.shininess,m.specular.getHex(),m.emissive.getHex(),m.side,o.renderOrder].join('/');
      if(!sets.has(key))sets.set(key,[]);
      sets.get(key).push(o);
    }
    const p=new T.Vector3(),normal=new T.Matrix3();
    for(const parts of sets.values()){
      if(parts.length<2)continue;
      const m=parts[0].material;
      let count=0,indices=0;
      for(const o of parts){
        count+=o.geometry.attributes.position.count;
        indices+=o.geometry.index.count;
      }
      if(count>65535)continue;
      const positions=new Float32Array(3*count),normals=new Int16Array(3*count);
      const colors=new Uint16Array(3*count),uv=m.map?new Float32Array(2*count):null;
      const idx=new Uint16Array(indices);
      let base=0,offset=0;
      for(const o of parts){
        o.updateMatrix();normal.getNormalMatrix(o.matrix);
        const g=o.geometry,a=g.attributes,c=o.material.color;
        for(let j=0;j<a.position.count;j++){
          const i=3*(base+j);
          p.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix);
          positions[i]=p.x;positions[i+1]=p.y;positions[i+2]=p.z;
          p.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);
          normals[i]=Math.round(32767*p.x);normals[i+1]=Math.round(32767*p.y);normals[i+2]=Math.round(32767*p.z);
          colors[i]=Math.round(65535*c.r);colors[i+1]=Math.round(65535*c.g);colors[i+2]=Math.round(65535*c.b);
          if(uv){uv[(base+j)*2]=a.uv.getX(j);uv[(base+j)*2+1]=a.uv.getY(j)}
        }
        for(let j=0;j<g.index.count;j++)idx[offset++]=base+g.index.getX(j);
        base+=a.position.count;
        parent.remove(o);
      }
      const g=new T.BufferGeometry();
      g.setIndex(new T.BufferAttribute(idx,1));
      g.setAttribute('position',new T.BufferAttribute(positions,3));
      g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
      g.setAttribute('color',new T.BufferAttribute(colors,3,true));
      if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
      if(!tinted.has(m)){
        const tint=m.clone();tint.color.setHex(0xffffff);tint.vertexColors=true;tinted.set(m,tint);
      }
      const ready=new T.Mesh(g,tinted.get(m));ready.renderOrder=parts[0].renderOrder;
      parent.add(ready);
    }
  }
  const batch=o=>global.NightStage.batch(o);
  return {T,scene,camera,depth,height,group,at,mesh,box,ball,drum,hoop,rod,link,cord,plane,coil:hoop,
    ambient,sun,bulb,shade,glow,project,page,tilt,glass,panel,lit,coat,print,surface,texture,
    batch,weld,braid,turned,view,veil,show:()=>renderer.render(scene,camera)};
}

// A carved face, with concave eye sockets and a continuous nose/lip/chin
// silhouette. Skin colour and eyelid animation are independent of the light.
function head(k,parent,style='old_woman',seed=3) {
  const {T,group,ball,box,mesh,coat,lit,texture,braid,batch}=k;
  const root=group(parent);
  const fixed=group(root),rand=random(seed);
  const human=style==='human',veil=style==='pocong',dark=style==='shadow';
  const old=style==='old_woman', mask=style==='mask';
  const skin=human?[181+seed%8*4,132+seed%6*4,101+seed%6*3]:
    dark?[81,75,69]:mask?[197,128,74]:old?[190,171,133]:[194,186,163];
  const gaussian=(x,y,a,b)=>Math.exp(-((x/a)**2+(y/b)**2));
  const rx=human?17.8:old?16.5:17,ry=24,rz=17.9;
  function relief(x,y) {
    const a=Math.abs(x);
    return -3.5*gaussian(a-.39,y-.037,.27,.168)+1.8*gaussian(a-.4,y-.215,.315,.105)
      +3.8*gaussian(x,y-.008,.15,.31)+4.5*gaussian(x,y+.225,.176,.105)
      +1.5*gaussian(a-.17,y+.26,.08,.05)+2*gaussian(a-.54,y+.174,.24,.174)
      +(old?-3.4:human?-1.1:-2.6)*gaussian(a-.65,y+.36,.2,.16)
      +2.5*gaussian(x,y+.424,.33,.17)-1.65*gaussian(x,y+.455,.34,.034)
      +2.8*gaussian(x,y+.7,.274,.185);
  }
  const geom=new T.SphereGeometry(1,48,40);
  const p=geom.attributes.position,uv=geom.attributes.uv;
  for(let i=0;i<p.count;i++) {
    const lon=(uv.getX(i)-.5)*tau,lat=(1-uv.getY(i))*pi;
    const y=Math.cos(lat),x=Math.sin(lat)*Math.sin(lon),z=Math.sin(lat)*Math.cos(lon);
    p.setXYZ(i,x*rx*(1+Math.min(y+.17,0)*(old?.39:.31)),y*ry,z*rz+clamp(z*3)*relief(x,y));
  }
  geom.computeVertexNormals();
  const canvas=art(320,224,(g,w,h)=>{
    const img=g.createImageData(w,h),d=img.data;
    for(let j=0;j<h;j++){
      const y=Math.cos(j/h*pi),r=Math.sin(j/h*pi);
      for(let i=0;i<w;i++){
        const a=(i/w-.5)*tau,x=Math.sin(a)*r,u=Math.abs(x);
        const front=clamp(Math.cos(a)*3);
        let shade=1,flush=0;
        if(front){
          const sockets=gaussian(u-.39,y-.03,.29,.16);
          const lips=gaussian(x,y+.45,.32,.065);
          const brows=gaussian(u-.42,y-.23+(.4-u)*.2,.32,.043);
          shade+=front*(-(human?.4:.79)*sockets-.61*brows-.26*lips
            -.47*gaussian(u-.13,y+.276,.075,.026)-.35*gaussian(u-.63,y+.38,.22,.16)
            +.19*gaussian(u-.54,y+.161,.2,.09)+.12*gaussian(x,y+.19,.08,.09)
            -.19*gaussian(u-.3+(.36+y)*.58,y+.39,.025,.16));
          if(old)shade+=front*(Math.cos(y*129+Math.cos(x*9))*.135*gaussian(x,y-.49,.64,.19)
            -.22*gaussian(u-.39,y+.165,.22,.018));
          flush=front*(lips*.39+sockets*.18+.14*gaussian(u-.61,y+.13,.23,.11));
          if(!human&&!mask){
            const trail=u-.378+Math.sin(y*8)*.05;
            shade-=front*.54*gaussian(trail,y+.196,.039,.32);
            flush+=front*.25*gaussian(trail,y+.24,.038,.17);
          }
        }
        const mottled=shade+(.5-rand())*(human?.086:.16)+Math.sin(i*.4+Math.cos(j*.31))*.025;
        const t=(j*w+i)*4;
        d[t]=skin[0]*mottled;d[t+1]=skin[1]*mottled*(1-flush);
        d[t+2]=skin[2]*mottled*(1-flush*.67);d[t+3]=255;
      }
    }
    g.putImageData(img,0,0);
    if(!human)for(let j=0;j<48;j++){
      const x=119+rand()*78,y=70+rand()*84;
      g.fillStyle=j%2?'#25110c39':'#2911082c';
      g.beginPath();g.ellipse(x,y,.25+rand()*.8,.45+rand()*1.4,rand()*2,0,tau);g.fill();
    }
  }).canvas;
  const face=new T.MeshPhongMaterial({map:texture(canvas),shininess:16,specular:0x191715});
  mesh(fixed,geom,face);
  const sockets=group(root),pupils=group(sockets);
  const eyeMat=lit(human?0x453e36:dark?0xc5b68d:0xb9a983).clone();
  const hair=coat(old?0x27201b:0x120f10,'cloth');
  for(const side of [-1,1]){
    ball(fixed,side*rx*.949,-1.5,-.5,2.8,4.85,3,coat(human?0xa46d49:0x8d684b));
    ball(fixed,side*rx,-1.3,1,1.6,3.4,1.9,coat(0x4b3027));
    if(old)ball(fixed,side*rx,-6.8,1,1.25,3.8,1.3,coat(0xc99335,'steel'));
    // A tiny moving catchlight is a more reliable gaze cue than a big white eye.
    const socket=ball(fixed,side*6.6,.95,13.92,4.95,human?1.46:3.4,1.35,0x110b09);
    socket.rotation.z=side*.115;socket.rotation.y=side*.38;
    const eyeball=ball(sockets,side*6.7,1.12,15,3.1,human?1.05:1.17,.89,eyeMat);
    eyeball.rotation.y=side*.38;
    ball(pupils,side*6.6,1,15.99,human?1.27:1.97,1.47,.47,lit(0x090709));
    ball(pupils,side*6.35,1.5,16.4,human?.34:.44,.45,.34,lit(0xfff0cd),7);
  }
  const jaw=group(root,0,-10.7,17.35);
  ball(jaw,0,.15,0,human?4.3:5.4,2.24,.93,0x31120e);
  ball(jaw,0,0,.6,human?3.8:4.97,1.84,.59,lit(0x0b0505));
  const bite=group(jaw);
  for(let i=-3;i<=3;i++)if((i!==1||!old)&&!human){
    box(bite,i*1.1,.84+i*i*.044,1.1,.91,.83+(i%2)*.23,.45,0xaa926a).rotation.z=i*.065;
  }
  batch(bite);
  if(!mask&&!human){
    const linen=coat(veil?0xbab49e:0x252023,'cloth');
    ball(fixed,0,2,-7,20,27,14,linen);
    if(veil){
      for(let i=0;i<5;i++){
        const flap=ball(fixed,Math.sin(i*17)*3,31+i,-2,5,8,5,linen);
        flap.rotation.z=Math.cos(i*9)*.73;
      }
      ball(fixed,0,26,-1,6.5,2.6,6,0x635b4a);
    }
  }
  if(!mask){
    ball(fixed,0,13,-3,rx+1.7,13,17,hair);
    const part=old?-5:human?8:3,paths=[],high=[];
    const strands=human?23:veil?20:51;
    for(let i=0;i<strands;i++){
      const side=i%2?1:-1;
      const line=rand(),x=side*(8+line*11), z=rand()*9+5;
      const run=human?5+4*rand():dark?4+rand()*11:old?20+rand()*24:28+rand()*25;
      paths.push([human?1.52:veil?2.1:.94+rand()*1.1,[part+rand()*6-3,23.6,-2],
        [x*.61,20+line*1.8,9],[side*(14+line*2.9),11,z-1],[side*(16.2+line*3),-4,z-4],
        [side*(17+line*6),-run,z-6+rand()*9]]);
      if(i%3===0)high.push([.32,[part,24.1,-.5],[x*.67,20,10.2],
        [side*(13.5+line*3),10,z+1],[side*(15.5+line*3),-7,z],[side*(17+rand()*8),-run*1.1,z+1]]);
    }
    braid(fixed,paths,veil?coat(0x978b75,'cloth'):hair,9);
    braid(fixed,high,veil?0xe5d3b4:old?0x766655:0x372b21,10);
  }
  batch(fixed);
  function animate(jawOpen,blink,look,anger=0) {
    sockets.scale.y=Math.max(.025,1-clamp(blink));
    sockets.position.y=blink;
    pupils.position.x=clamp(look,-1,1)*1.41;
    jaw.scale.y=clamp(.24+jawOpen*3.92,.23,4);
    jaw.position.y=-10.7-jawOpen*2.3;
    if(!human)eyeMat.color.setRGB(.115+anger*.75,.103-anger*.08,.096-anger*.086);
  }
  animate(0,0,0);
  return {root,animate};
}

// Wax and flame share a single bottom pivot even when a candle shortens.
function votive(k,anchor,red,small=false) {
  const {group,ball,lit,coat,drum,turned,glow,box,batch}=k;
  const base=group(anchor),wax=group(anchor),light=group(anchor);
  const brass=coat(small?0x9b673b:0xbd883b,'steel',32);
  const r=small?7:12;
  turned(base,[[0,.05],[r*.68,.05],[r,.9],[r,1.8],[r*.9,2],[r*.8,1.5],[0,1.4]],brass);
  const waxMat=coat(red?0xa9281c:0xe8c494);
  const radius=small?3.15:4.68;
  for(let i=0;i<8;i++){
    const a=i*2.4;
    ball(base,Math.cos(a)*radius*.98,1.72,Math.sin(a)*radius*.94,1.88,.57,2,waxMat,6);
  }
  drum(wax,0,.5,0,radius*.93,radius,1,waxMat,18);
  for(let i=0;i<8;i++){
    const a=i*2.41;
    const y=.11+(Math.cos(a*4.66)+1)*.122;
    ball(wax,Math.cos(a)*radius*.94,1-y,Math.sin(a)*radius*.94,.61,y+.03,.64,waxMat,7);
  }
  const top=group(anchor);
  drum(top,0,.05,0,radius*.66,radius*.77,.55,0xb67d49);
  box(top,0,1.1,0,.64,3,.55,0x190b0a).rotation.z=-.2;
  const halo=glow(light,0,6,0,r*4.7,r*4.7,0xff8f26,.65);
  const wickMat=lit(0xff962b).clone();
  const flame=turned(light,[[0,0],[1.7,.7],[2.45,3],[2.15,5],[.7,10],[0,13]],wickMat,10);
  const core=ball(light,0,3,2,1.13,3.61,.88,lit(0xfff6ce),8);
  const ember=ball(top,.28,2.54,0,.58,.58,.58,lit(0xf2441a),7);
  batch(base);batch(wax);
  function burn(t,lit,height,wind,power=1,chilly=false) {
    const tick=.94+Math.sin(t*17.8)*.049+Math.cos(t*29.3)*.07;
    wax.scale.y=height;wax.position.y=1.65;
    top.position.y=height+1.69;light.position.y=height+3.8;
    light.visible=!!lit;ember.visible=!lit;
    if(lit){
      halo.material.color.setHex(chilly?0x93cfff:0xff912d);
      halo.material.opacity=tick*power*.61;
      wickMat.color.setHex(chilly?0x9ed8f7:0xf89532);
      light.rotation.z=-clamp(wind*.076+Math.sin(t*8)*.042,-.82,.82);
      light.scale.set(small?.8:1,tick*clamp(power,.44,1.2)*(small?.83:1),1);
      flame.rotation.z=Math.sin(t*13)*.052;
      core.position.x=Math.sin(t*13)*-.22;
    }
  }
  return {base,wax,top,light,burn};
}
global.RitualWorks={art,gradient,random,clamp,field,framePoint,make,head,votive};
})(window);
