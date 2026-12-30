/* Materials, set dressing, articulated bodies and lenses used by the lodging,
   guard post and dollhouse. All dimensions are in metres. Positive Z faces
   the visitor. No network assets or frame loops of their own. */
(function (root) {
  'use strict';
  const { PI, sin, cos, pow, abs, max, min, sqrt } = Math;
  const TAU = PI * 2, clamp = (x, a=0, b=1) => min(b,max(a,x));
  const mix = (a,b,k) => a+(b-a)*k;
  function smooth(a,b,x) { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); }
  function seedFrom(s) { return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296); }
  function create({THREE:T,renderer,quality}, seed) {
    const random=seedFrom(16331+seed*229);
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(64,1,.018,56);
    scene.background=new T.Color(0x070b0e);
    scene.fog=new T.FogExp2(0x0b1015,.076);
    scene.add(camera);
    const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const geometry=new Map(), finishes=new Map(), films=new Map();
    const cached=(cache,id,build)=>{if(!cache.has(id))cache.set(id,build());return cache.get(id);};
    const geo=(id,build)=>cached(geometry,id,build);
    const sq=geo('plane',()=>new T.PlaneGeometry(1,1));
    const cube=geo('block',()=>new T.BoxGeometry(1,1,1));

    function place(parent,obj,x=0,y=0,z=0) {
      obj.position.set(x,y,z);
      parent.add(obj);
      return obj;
    }
    const group=(parent=scene,...xyz)=>place(parent,new T.Group(),...xyz);
    function film(w,h,paint,repeat=1) {
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      const g=c.getContext('2d');
      paint(g,w,h);
      const map=new T.CanvasTexture(c);
      map.colorSpace=T.SRGBColorSpace;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      map.repeat.set(repeat,repeat);
      map.anisotropy=2;
      return map;
    }
    // Periodic scratches, tannin pores, weather streaks, chipped lattice
    // and coarse warp/weft. Stay seamless along the long axis of every board.
    function grain(kind) {
      return cached(films,kind,()=>film(256,256,(g,w,h)=>{
        const rnd=seedFrom(seed*29+kind.length*117);
        const pixels=g.createImageData(w,h),d=pixels.data;
        const cells=Array.from({length:4096},rnd);
        const noise=(u,v,N)=>{
          const a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b;
          const read=(x,y)=>cells[(x&(N-1))+N*(y&(N-1))];
          return mix(mix(read(a,b),read(a+1,b),s),mix(read(a,b+1),read(a+1,b+1),s),t)-.5;
        };
        for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
          const u=x/w,v=y/h;
          const low=noise(u*8,v*8,8), mid=noise(u*32,v*32,32);
          const streak=noise(u*64,v*8,64);
          let value=231+low*19+mid*23+(rnd()-.5)*29, oxidation=0;
          if(kind==='timber'){
            const kink=noise(u*4,v*4,4);
            const wave=TAU*(29*u+kink*1.6+streak*.34+.65*sin(TAU*v));
            value+=24*streak+sin(wave)*14-34*pow(abs(cos(wave*.46)),10);
            if(rnd()<.03)value-=36;
          }else if(kind==='lime'){
            oxidation=max(0,.06-low-.36*mid);
            value+=streak*25-oxidation*109-(rnd()<.016?41:0);
          }else if(kind==='twill'){
            value+=((x>>1)+(y>>1))%2?9:-7;
            value+=(x%3&&y%4?0:-13)+(cos((u+v)*TAU*12)*11);
          }else if(kind==='tin'){
            oxidation=max(0,low+.25*streak+.44*mid-.19);
            value-=oxidation*167+(y%3===1?12:0)+23*streak;
          }else if(kind==='skin'){
            value=243+(rnd()-.5)*14+mix(low,mid,.48)*28;
          }
          d[i]=value+oxidation*37;d[i+1]=value;d[i+2]=value-oxidation*37;d[i+3]=255;
        }
        g.putImageData(pixels,0,0);
        if(kind==='lime'||kind==='tin'||kind==='timber'){
          for(let i=0;i<95;i++){
            const x=rnd()*w,y=rnd()*h;
            g.strokeStyle=rnd()<.54?'#1d121026':'#fff7d522';g.lineWidth=.25+rnd()*1.35;
            g.beginPath();g.moveTo(x,y);
            g.lineTo(x+(rnd()-.52)*(kind==='tin'?17:2),y+rnd()*25);g.stroke();
          }
        }
      }));
    }
    // A finish name is only a surface family. Tint, patina and exposure
    // remain bound to each object, even after the static mesh is packed.
    function mat(color,kind='flat') {
      if(color?.isMaterial)return color;
      return cached(finishes,kind+color,()=>{
        const opts={color};
        if(!['flat','glow'].includes(kind))opts.map=grain(kind);
        const m=kind==='glow'?new T.MeshBasicMaterial(opts):
          (kind==='tin'||kind==='skin'||kind==='wet')?
          new T.MeshPhongMaterial({...opts,shininess:kind==='tin'?26:18,specular:kind==='wet'?0x53585d:kind==='skin'?0x211e20:0x2b2925}):
          new T.MeshLambertMaterial(opts);
        m.userData.family=kind;
        return m;
      });
    }
    function painted(w,h,paint,opts={}) {
      const {lit=true,opacity=1,cut=0,side=T.FrontSide,color=0xffffff}=opts;
      const map=film(w,h,paint);
      const settings={map,color,side,transparent:opacity<1,opacity,alphaTest:cut};
      if(opacity<1)settings.depthWrite=false;
      return lit?new T.MeshLambertMaterial(settings):new T.MeshBasicMaterial(settings);
    }
    function body(parent,geometry,m,x,y,z) {
      return place(parent,new T.Mesh(geometry,mat(m)),x,y,z);
    }
    function block(parent,m,x,y,z,w,h,d,r=0) {
      if(r<=0) {
        const o=body(parent,cube,m,x,y,z);
        o.scale.set(w,h,d);return o;
      }
      r=min(r,w*.49,h*.49,d*.49);
      const shape=geo(['bevel',w,h,d,r].join(),()=>{
        const b=new T.BoxGeometry(1,1,1,3,3,3),p=b.attributes.position,n=b.attributes.normal;
        const R=vec(w/2-r,h/2-r,d/2-r),s=vec(),a=vec();
        for(let i=0;i<p.count;i++){
          s.fromBufferAttribute(p,i);
          const xSign=Math.sign(s.x),ySign=Math.sign(s.y),zSign=Math.sign(s.z);
          a.set(abs(s.x)>.3?xSign:0,abs(s.y)>.3?ySign:0,abs(s.z)>.3?zSign:0).normalize();
          p.setXYZ(i,R.x*xSign+a.x*r,R.y*ySign+a.y*r,R.z*zSign+a.z*r);
          n.setXYZ(i,a.x,a.y,a.z);
        }
        return b;
      });
      return body(parent,shape,m,x,y,z);
    }
    function oval(parent,m,x,y,z,rx,ry,rz,steps=12) {
      const shp=geo('egg'+steps,()=>new T.SphereGeometry(1,steps,max(6,steps*.65|0)));
      const o=body(parent,shp,m,x,y,z);
      o.scale.set(rx,ry,rz);return o;
    }
    function drum(parent,m,x,y,z,r,h,base=r,steps=12) {
      const ratio=r?base/r:1;
      const shape=geo('c'+steps+'/'+ratio,()=>new T.CylinderGeometry(1,ratio,1,steps));
      const o=body(parent,shape,m,x,y,z);o.scale.set(r,h,r);return o;
    }
    const up=vec(0,1,0);
    function bar(parent,m,a,b,r,rEnd=r,steps=7) {
      const v=vec(...b).sub(vec(...a));
      const o=drum(parent,m,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,rEnd,v.length(),r,steps);
      o.quaternion.setFromUnitVectors(up,v.normalize());return o;
    }
    function cord(parent,m,points,r,segments=12,sides=4) {
      const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
      return body(parent,new T.TubeGeometry(curve,segments,r,sides,false),m,0,0,0);
    }
    // Hanging threads and rigging move at every joint. One draw per strand,
    // with the same transforms on older GPUs without instanced arrays.
    function links(parent,m,r,count,steps=5) {
      const section=geo('c'+steps+'/1',()=>new T.CylinderGeometry(1,1,1,steps));
      const ready=renderer.capabilities.isWebGL2||renderer.extensions.has('ANGLE_instanced_arrays');
      const array=ready?place(parent,new T.InstancedMesh(section,mat(m),count)):null;
      const parts=array?null:Array.from({length:count},()=>body(parent,section,m,0,0,0));
      if(array){array.frustumCulled=false;array.instanceMatrix.setUsage(T.DynamicDrawUsage);}
      const scratch=new T.Object3D(),dir=vec();
      return (i,a,b)=>{
        const o=array?scratch:parts[i];
        dir.copy(b).sub(a);
        const len=dir.length();
        o.position.copy(a).lerp(b,.5);o.scale.set(r,len+.001,r);
        if(len>1e-6)o.quaternion.setFromUnitVectors(up,dir.divideScalar(len));
        if(array){
          o.updateMatrix();array.setMatrixAt(i,o.matrix);
          if(i===count-1)array.instanceMatrix.needsUpdate=true;
        }
      };
    }
    function panel(parent,m,x,y,z,w,h) {
      const o=body(parent,sq,m,x,y,z);o.scale.set(w,h,1);return o;
    }
    function grid(parent,m,w,h,bend) {
      const geo=new T.PlaneGeometry(1,1,w,h),p=geo.attributes.position;
      for(let i=0;i<p.count;i++)p.setXYZ(i,...bend(p.getX(i)+.5,.5-p.getY(i)));
      geo.computeVertexNormals();
      return body(parent,geo,m,0,0,0);
    }
    // Merge walls and set dressing by shader family, baking transforms and
    // local colours. Geometry counts stay stable while the camera is moving.
    function seal(g,flatten=false) {
      const byMat=new Map(), tmp=vec(), norm=vec(), c=new T.Color();
      const inv=new T.Matrix4();g.updateWorldMatrix(true,true);inv.copy(g.matrixWorld).invert();
      g.traverse(o=>{
        if(!o.isMesh||!o.visible||!o.material||o.material.transparent||o.isInstancedMesh)return;
        const kind=o.material.userData.family??(flatten?o.material.userData.packed:undefined);
        if(kind===undefined)return;
        const a=byMat.get(kind)||[];
        a.push(o);byMat.set(kind,a);
      });
      byMat.forEach((parts,kind)=>{
        if(parts.length<2)return;
        let count=0,total=0;
        for(const o of parts){
          count+=o.geometry.attributes.position.count;
          total+=o.geometry.index?.count||o.geometry.attributes.position.count;
        }
        // WebGL normalises these attributes in the vertex shader. Positions and texture
        // coordinates retain float precision. A merged vertex now uses 32
        // bytes instead of 44, even in low light with very dark linear RGB.
        const P=new Float32Array(count*3),N=new Int16Array(count*3),C=new Uint16Array(count*3),U=new Float32Array(count*2);
        const I=count>65535?new Uint32Array(total):new Uint16Array(total);
        let ptr=0,idx=0;
        const tr=new T.Matrix4(),nt=new T.Matrix3();
        for(const o of parts){
          const a=o.geometry.attributes,b=o.geometry.index;
          tr.multiplyMatrices(inv,o.matrixWorld);nt.getNormalMatrix(tr);
          c.copy(o.material.color);
          for(let i=0;i<a.position.count;i++){
            const q=ptr+i;
            tmp.fromBufferAttribute(a.position,i).applyMatrix4(tr).toArray(P,q*3);
            norm.fromBufferAttribute(a.normal,i).applyNormalMatrix(nt);
            N[q*3]=norm.x*32767;N[q*3+1]=norm.y*32767;N[q*3+2]=norm.z*32767;
            if(a.color)c.fromBufferAttribute(a.color,i);
            const shade=65535*(a.color?1:1-.14*max(0,-norm.y));
            C[q*3]=c.r*shade+.5;C[q*3+1]=c.g*shade+.5;C[q*3+2]=c.b*shade+.5;
            U[q*2]=a.uv.getX(i);U[q*2+1]=a.uv.getY(i);
          }
          if(b){for(let j=0;j<b.count;j++)I[idx++]=b.getX(j)+ptr;}
          else for(let j=0;j<a.position.count;j++)I[idx++]=ptr+j;
          ptr+=a.position.count;o.removeFromParent();
        }
        const pack=new T.BufferGeometry();
        for(const [k,v,d] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])
          pack.setAttribute(k,new T.BufferAttribute(v,d,v===N||v===C));
        pack.setIndex(new T.BufferAttribute(I,1));
        const material=cached(finishes,'sealed'+kind,()=>{
          const a=mat(0xffffff,kind).clone();a.vertexColors=true;
          a.userData={packed:kind};return a;
        });
        body(g,pack,material,0,0,0);
      });
      return g;
    }
    function fadeMap(hot) {
      return cached(films,hot?'halo':'fuzz',()=>film(128,128,g=>{
        const a=g.createRadialGradient(64,64,0,64,64,64);
        for(const [p,v] of hot?[[0,1],[.13,.62],[.31,.24],[.59,.075],[1,0]]:
          [[0,1],[.23,.87],[.6,.36],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+v+')');
        g.fillStyle=a;g.fillRect(0,0,128,128);
      }));
    }
    function shade(parent,x,y,z,w,h,opacity=.8,vertical=false) {
      const m=cached(finishes,'shadow'+opacity,()=>new T.MeshBasicMaterial({
        map:fadeMap(false),color:0x030205,transparent:true,depthWrite:false,opacity
      }));
      const o=panel(parent,m,x,y,z,w,h);if(!vertical)o.rotation.x=-PI/2;return o;
    }
    function halo(parent,color,x,y,z,r,opacity=.67) {
      const sprite=new T.Sprite(new T.SpriteMaterial({
        map:fadeMap(true),color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending
      }));
      sprite.scale.set(r,r,1);return place(parent,sprite,x,y,z);
    }
    const key=(parent,color,x,y,z,power,range)=>place(parent,new T.PointLight(color,power,range,2),x,y,z);
    function wash(color,sky,level=.6){
      const light=new T.HemisphereLight(color,sky,level);scene.add(light);return light;
    }
    function cone(color,power,range,angle=.65,softness=.82) {
      const l=new T.SpotLight(color,power,range,angle,softness,2);
      scene.add(l,l.target);return l;
    }
    function aim(l,x,y,z,a,b,c) {
      l.position.set(x,y,z);l.target.position.set(a,b,c);
    }
    // One cone casts. The other lights are unshadowed practicals. Limiting
    // the shadow fill to 512² on portable screens keeps it independent of DPR.
    function shadows(light) {
      // The final static geometry is held by its owner in the scene. Let
      // unused bevel templates and their CPU arrays go after baking.
      geometry.clear();hands.clear();
      if(!renderer.capabilities.isWebGL2)return;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFSoftShadowMap;
      const size=quality==='detail'||!matchMedia('(pointer:coarse)').matches?1024:512;
      light.castShadow=true;
      light.shadow.mapSize.set(size,size);
      light.shadow.camera.near=.2;
      light.shadow.bias=-.00021;
      light.shadow.normalBias=.009;
      scene.traverse(o=>{
        if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return;
        o.castShadow=true;o.receiveShadow=true;
      });
    }
    function cameraView(f,x,y,z,tx,ty,tz,fov,roll=0) {
      camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.rotateZ(roll);
      if(camera.aspect!==f.aspect||abs(camera.fov-fov)>.0001){
        camera.aspect=f.aspect;camera.fov=fov;camera.updateProjectionMatrix();
      }
    }
    function ash(parent,n,w,h,d,color=0xcec2b0,size=.014,opacity=.3) {
      const p=new Float32Array(n*3);
      for(let k=0;k<p.length;k+=3){
        p[k]=(random()-.5)*w;p[k+1]=(random()-.5)*h;p[k+2]=(random()-.5)*d;
      }
      const b=new T.BufferGeometry();
      b.setAttribute('position',new T.BufferAttribute(p,3));
      const m=new T.PointsMaterial({map:fadeMap(false),size,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
      return place(parent,new T.Points(b,m));
    }
    // Each streak wraps on a different beat, outside the sill. A single
    // dynamic buffer avoids hundreds of miniature cylinders and prevents
    // a visible upward jump when the entire shower resets at once.
    function rain(parent,n,height,speed,dx,dz,drop) {
      const b=new T.BufferGeometry(),points=new Float32Array(n*6),rgb=new Float32Array(n*6);
      const position=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
      const base=new Float32Array(n*5),dye=new T.Color();
      for(let i=0;i<n;i++){
        const [x,phase,z,trail,color]=drop(i),j=i*5;
        base[j]=x;base[j+1]=phase;base[j+2]=z;
        base[j+3]=trail;base[j+4]=speed*(.94+sin(i*57.13)*.166);
        dye.set(color).toArray(rgb,i*6);
        dye.multiplyScalar(.29).toArray(rgb,i*6+3);
      }
      b.setAttribute('position',position);b.setAttribute('color',new T.BufferAttribute(rgb,3));
      const m=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.79});
      const drops=place(parent,new T.LineSegments(b,m));drops.frustumCulled=false;
      let previous;
      return t=>{
        if(t===previous)return;
        previous=t;
        for(let i=0;i<n;i++){
          const j=i*5,phase=base[j+1]+base[j+4]*t/height;
          const y=height*(.5+Math.floor(phase)-phase);
          const x=base[j]+dx*y,z=base[j+2]+dz*y,h=base[j+3];
          position.setXYZ(i*2,x,y,z);
          position.setXYZ(i*2+1,x+dx*h,y+h,z+dz*h);
        }
        position.needsUpdate=true;
      };
    }
    function plank(parent,m,x,y,z,w,h,d,r=0) {
      return block(parent,m,x,y,z,h,w,d,r).rotateZ(PI/2);
    }
    const timber=c=>mat(c,'timber'),tin=c=>mat(c,'tin'),lime=c=>mat(c,'lime'),twill=c=>mat(c,'twill'),lit=c=>mat(c,'glow');

    // Sectional tailoring. Widths and depths are half-extents. Every ring
    // shares its normal with the next, so the drape receives a rolling light.
    function drape(parent,m,rings,n=32,fold=.026,pleats=11) {
      const rows=rings.length-1;
      return grid(parent,m,n,rows,(u,v)=>{
        const [y,rx,rz,x=0,z=0]=rings[Math.round(v*rows)];
        const a=(u-.5)*TAU, rib=1+fold*(sin(a*pleats-v*3.6)+.53*sin(a*(pleats+5)+v*1.5));
        return [x+sin(a)*rx*rib,y+fold*.18*sin(a*3+v*5),z+cos(a)*rz*rib];
      });
    }
    // Knuckles, thumb root and fingertip pads taper into the same surface.
    // Repeated hands (the waiting tenants) reuse the original buffers.
    const hands=new Map();
    function hand(parent,skin,x,y,z,side=1,curl=.27) {
      const id=[mat(skin).uuid,side,curl].join(':');
      const model=cached(hands,id,()=>{
        const g=new T.Group(),nail=mat(0x684c43,'skin');
        drape(g,skin,[
          [.023,.001,.001],[.017,.018,.018],[.001,.027,.026],[-.013,.031,.022,side*.002],
          [-.034,.041,.021,side*.003],[-.056,.044,.021,0,.002],
          [-.073,.038,.014,0,.002],[-.081,.032,.008,0,.002],[-.083,.001,.001]
        ],14,.007,5);
        oval(g,skin,side*.024,-.039,.011,.018,.028,.012,8).rotation.z=side*.43;
        for(let j=0;j<5;j++){
          const thumb=j===4,offset=thumb?.032:.019*(1.5-j);
          const length=[.082,.088,.083,.068,.063][j];
          const arch=curl*(1+(j-1.5)*.069),width=thumb?.0127:.0102-.0004*abs(j-1);
          const a=side*offset,base=thumb?-.026:-.068+.002*abs(j-1);
          const fan=side*(thumb?.029:offset*.41);
          const center=u=>[a+u*fan-(thumb?side*(.007+.009*arch)*u*u*u:0),
            base-length*u*(1-.109*u*u*arch),
            (thumb?.009:0)+.009*u+arch*u*u*(thumb?.043:.064)];
          const radii=[.91,1,.95,1.02,.87,.89,.807,.757,.618,.081];
          const lengths=[0,.12,.31,.42,.569,.726,.802,.898,.969,1];
          const rows=lengths.map(center);
          grid(g,skin,7,lengths.length-1,(u,v)=>{
            const n=Math.round(v*(lengths.length-1)),r=width*radii[n],p=rows[n];
            return [p[0]+sin(u*TAU)*r,p[1],p[2]+cos(u*TAU)*r];
          });
          const end=rows[7],previous=rows[5];
          const plate=oval(g,nail,end[0],end[1],end[2]-.746*width,width*.492,.0064,.00105,6);
          plate.rotation.set(-Math.atan2(end[2]-previous[2],previous[1]-end[1]),0,Math.atan2(end[0]-previous[0],previous[1]-end[1]));
        }
        return seal(g);
      });
      return place(parent,model.clone(),x,y,z);
    }
    function skinMap(type,civil,wrapped) {
      return cached(films,'face-'+type,()=>film(512,256,(a,w,h)=>{
        const rnd=seedFrom(783+type.length*1811);
        const d=a.createImageData(w,h),p=d.data;
        const gauss=(x,y)=>Math.exp(-(x*x+y*y));
        for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
          const u=(i-256)/81.49,y=(.5-j/256)*.26,x=abs(u);
          const s=gauss((x-.393)/.28,(y-.008)/.023);
          const pocket=gauss((x-.45)/.31,(y+.005)/.03);
          const cheek=gauss((x-.64)/.32,(y+.038)/.022);
          const nostril=gauss((x-.092)/.037,(y+.028)/.0035);
          const socket=gauss((x-.40)/.244,(y-.008)/.008);
          const lip=gauss(x/.56,(y+.059)/.019);
          const edge=gauss((x-.34)/.06,(y+.07)/.04);
          const brow=gauss((x-.37)/.34,(y-.027)/.008);
          const line=gauss((x-(.17+(-y-.03)*7.7))/.033,(y+.044)/.018);
          const root=gauss((y-.111+cos(u*3.6)*.017)/.04,0);
          const fine=(rnd()-.51)*24;
          const pigment=sin(x*114+sin(y*254))*sin(y*421)*7+sin(u*37+y*115)*7;
          let v=241+fine+pigment-s*127-pocket*66-nostril*131-socket*111-cheek*53-lip*82-brow*23-line*41-edge*22-root*83;
          if(civil)v=mix(239+fine,v,.50);
          if(wrapped)v-=22*gauss((x-1)/.41,0);
          p[k]=v+pocket*35+lip*33;p[k+1]=v-s*13-lip*22;p[k+2]=v+cheek*17+pocket*18; p[k+3]=255;
        }
        a.putImageData(d,0,0);
        a.translate(256,128);
        for(const side of [-1,1]){
          a.save();a.scale(side,1);
          for(let i=0;i<39;i++){
            const x=14+rnd()*39,y=-22-8*sin((x-13)*.075)+rnd()*4;
            a.strokeStyle=civil?'#251a14c2':'#37272375';a.lineWidth=.8+rnd();
            a.beginPath();a.moveTo(x,y);a.lineTo(x+3+rnd()*5,y-4+(x-14)*.17);a.stroke();
          }
          if(!civil){
            for(let j=0;j<17;j++){
              const x=17+rnd()*33;
              a.strokeStyle=j%3?'#32161d56':'#53172754';a.lineWidth=.2+rnd()*1.9;
              a.beginPath();a.moveTo(x,-6);
              a.bezierCurveTo(x+5,11,x-10,6+rnd()*13,x+(rnd()-.4)*12,10+rnd()*56);a.stroke();
            }
            for(let j=0;j<26;j++){
              const x=(rnd()<.5?0:40)+rnd()*26,y=-93+rnd()*148;
              a.strokeStyle=j%2?'#22373c39':'#632b2538';a.lineWidth=.25+rnd()*.71;
              a.beginPath();a.moveTo(x,y);a.lineTo(x+4,y+7);
              a.quadraticCurveTo(x+7,y+14,x+17,y+11);a.lineTo(x+19,y+17);a.stroke();
            }
          }
          for(let i=0;i<11;i++){
            const x=19+i*2.9;
            a.strokeStyle='#63372f4e';a.lineWidth=.56;
            a.beginPath();a.moveTo(x,2);a.lineTo(x+3,5+rnd()*4);a.stroke();
          }
          a.restore();
        }
      }));
    }
    function cranium(g,type,skin,civil,wrap,distant) {
      const surface=skin.clone();
      surface.userData={};
      surface.map=skinMap(type,civil,wrap);
      surface.specular.set(0x0a0808);surface.shininess=7;
      const gauss=(x,y)=>Math.exp(-x*x-y*y);
      const head=grid(g,surface,distant?32:82,distant?26:56,(u,v)=>{
        const a=(u-.5)*TAU,y=(.5-v)*.26;
        const crown=sqrt(max(0,1-(y/.13)**2));
        const taper=mix(.717,1,smooth(-.113,.012,y));
        const x=.097*sin(a)*pow(crown,.70)*taper;
        const front=cos(a),X=abs(x);
        const z=front<0?front*.121*crown:
          front*.098*pow(crown,.66)+.004*gauss((y+.047)/.041,0);
        let lift=.007*gauss((X-.037)/.021,(y-.026)/.009)
         -.013*gauss((X-.035)/.018,(y-.008)/.011)
         +.008*gauss((X-.048)/.025,(y+.013)/.012)
         +.011*gauss(X/.009,(y+.003)/.032)
         +.023*gauss(X/.010,(y+.022)/.009)
         +.011*gauss((X-.011)/.006,(y+.025)/.006)
         -.0035*gauss((X-.022)/.004,(y+.038)/.011)
         -.006*gauss((X-.05)/.022,(y+.05)/.028)
         -.019*gauss(X/.027,(y+.057)/.019)
         +.011*gauss(X/.028,(y+.093)/.014)
         -.008*gauss((X-.061)/.014,(y+.046)/.022);
        return [x,y,z+lift*max(0,front)];
      });
      return head;
    }
    function visage(parent,type,distant=false) {
      const g=group(parent),fixed=group(g);
      const doll=type==='doll',dead=type==='corpse',wrap=type==='pocong';
      const beast=type==='genderuwo',civil=type==='tenant'||type==='owner'||type==='guard';
      const dark=type==='shade';
      const skin=mat(doll?0xd2a887:dark?0x201d23:beast?0x644331:civil?0xc88f69:wrap?0x948576:dead?0x9c9281:0xc3b9a5,doll?'twill':'skin');
      const blood=mat(civil?0x884e3b:0x48252a,'skin'),seam=mat(0x110a0c);
      const hair=mat(civil?0x211917:doll?0x2c1913:0x100e12);
      const shroud=twill(0xb3b4a2);
      if(doll)oval(fixed,skin,0,0,0,.117,.124,.11,30);
      else cranium(fixed,type,skin,civil,wrap,distant);
      const left=group(g),right=group(g),eyes=[left,right];
      const jaw=group(g,0,-.048,.091),lips=group(g);
      const bone=mat(doll?0xd0a272:0xcab186,'tin');
      const cornea=mat(doll?0x151315:civil?0xb49e88:0x8f8075,'wet');
      const iris=mat(doll?0x0a0a0d:0x1a0e0c);
      const catchlight=lit(civil?0x8d9391:beast?0xff6634:doll?0xeda65c:0xc3cebc);
      if(beast){
        // Heavy supraorbital ridges, a split broad nose and dreadlocks.
        // The shape still reads on the monochrome feed at twelve pixels.
        oval(fixed,skin,0,-.026,.095,.029,.019,.022,16);
        oval(fixed,hair,0,.038,-.051,.118,.118,.128,18);
        for(const side of [-1,1]){
          oval(fixed,skin,side*.043,.031,.082,.049,.019,.023).rotation.z=side*.21;
          oval(fixed,seam,side*.014,-.029,.114,.009,.006,.004,9);
          oval(fixed,skin,side*.067,-.033,.062,.026,.043,.018);
          drum(fixed,bone,.024*side,-.057,.101,.005,.023,.0009,6);
          for(let n=0;n<17;n++){
            const x=side*(.068+random()*.051),z=.053-random()*.133;
            const h=.132+random()*.123;
            cord(fixed,n%3?hair:0x30241c,[[x*.74,.114,z],[x,.039,z-.006],
              [x+.021*side,-h*.47,z+.038],[x+.013*side,-h,z+.063]],.007,7,4);
          }
        }
      }
      for(const side of [-1,1]){
        const eye=eyes[side>0?1:0],ex=side*(doll?.046:.035),ey=doll?0:.0085;
        eye.position.set(ex,ey,doll?.103:.086);eye.rotation.y=side*.35;
        const er=doll?.022:.014;
        oval(fixed,skin,side*.091,-.014,-.006,.014,.027,.013);
        oval(fixed,blood,side*.102,-.015,.004,.008,.019,.009);
        if(doll) {
          oval(fixed,seam,ex,ey,.101,.028,.028,.008);
          for(let t=0;t<12;t++){
            const a=t*TAU/12;
            bar(fixed,seam,[ex+.024*cos(a),ey+.024*sin(a),.105],[ex+.032*cos(a+.10),ey+.031*sin(a+.1),.101],.0015);
          }
        }else{
          oval(fixed,seam,ex,.009,.084,.0204,.009,.009).rotation.y=side*.35;
          cord(fixed,blood,[[side*.02,.005,.094],[side*.035,.0005,.092],[side*.052,.006,.081]],.0013,7);
          const lid=civil?mat(0xae7759,'skin'):mat(0x836759,'skin');
          cord(fixed,lid,[[side*.018,.012,.094],[side*.026,.015,.094],[side*.039,.016,.091],[side*.055,.012,.082]],.0019,9);
          cord(fixed,blood,[[side*.02,.019,.094],[side*.041,.022,.091],[side*.056,.014,.081]],.00076,9);
          if(!civil&&type!=='shade'){
            const tear=mat(wrap?0x54423d:0x6d4744,'wet');
            cord(fixed,tear,[[side*.044,.001,.089],[side*.047,-.011,.094],
              [side*.052,-.019,.088],[side*.048,-.033,.081]],.0012,8);
            oval(fixed,tear,side*.048,-.032,.082,.0019,.0034,.0018,7);
          }
          oval(fixed,seam,side*.009,-.028,.111,.0033,.0017,.0024,9);
        }
        oval(eye,cornea,0,0,0,er*1.18,doll?er:er*.47,er*.65,18);
        oval(eye,iris,0,.0003,er*.57,er*.49,er*.5,er*.18);
        oval(eye,catchlight,-.0019,.0015,er*.76,doll?.0031:.0011,doll?.0031:.0011,.0007,8);
        if(doll)bar(eye,twill(0x634c43),[-.008,.007,.016],[.006,-.008,.016],.0018);
        else cord(eye,seam,[[-.016,.0002,.004],[-.005,.006,.008],[.007,.006,.008],[.017,.0006,.003]],.00145,8);
        seal(eye);
      }
      const w=doll?.049:civil?.021:beast?.035:.028;
      if(doll) {
        const stitch=(x,i)=>[x,-.047+.013*(x/w)**2+.002*sin(i),.105-.009*(x/w)**2];
        for(let i=-6;i<6;i++){
          const a=stitch(i*w/6,i),b=stitch((i+1)*w/6,i+1);
          bar(fixed,seam,a,b,.0025);
          bar(fixed,blood,[a[0]-.003,a[1]-.005,a[2]+.002],[a[0]+.002,a[1]+.006,a[2]+.003],.0011);
        }
        oval(fixed,skin,0,-.022,.111,.009,.006,.004,8);
      }else{
        oval(lips,seam,0,0,.093,w,.021,.006,24);
        if(!civil){
          for(const side of [-1,1])cord(lips,blood,[[w*side*.798,.013,.094],[w*side,.008,.091],
            [w*side*.952,-.009,.092],[w*side*.612,-.019,.094]],.0024,8,5);
          oval(lips,blood,0,-.014,.096,w*.578,.0041,.0038);
        }
        cord(fixed,blood,[[-w,-.049,.092],[-w*.46,-.045,.099],[0,-.047,.101],[w*.45,-.045,.098],[w,-.046,.09]],.0026,9);
        cord(jaw,blood,[[-w*.87,.003,.001],[-.012,-.006,.007],[w*.4,-.006,.006],[w*.88,.005,.001]],.0032,8);
        if(!civil)for(let j=-4;j<5;j++){
          const off=j*.0056,h=.0069-random()*.003;
          const tint=j%3?bone:mat(0x8b714d,'tin');
          if(j!==2)block(fixed,tint,off,-.048,.10-off*off*12,.005,h,.002).rotation.z=sin(j)*.14;
          if(j!==-1)block(jaw,tint,off,-.002,.011-off*off*17,.0047,h,.002).rotation.z=cos(j)*.19;
        }
      }
      const veil=group(g);
      if(wrap){
        const chalk=twill(0xd1c8b3),tie=timber(0x725238);
        oval(fixed,shroud,0,.018,-.032,.121,.155,.119,18);
        for(let j=0;j<5;j++) {
          const p=[],r=.104+j*.005;
          for(let a=0;a<=36;a++){
            const t=a*TAU/36;
            const yy=sin(t)*r*1.15+.004;
            p.push([r*cos(t)*(.84+yy),yy,.05+.02*sin(t*3+j*.3)+.022*cos(t)-j*.01]);
          }
          cord(fixed,j%2?chalk:shroud,p,.014,38,6);
        }
        drape(fixed,shroud,[[.276,.056,.065,-.03],[.212,.026,.03,-.022],[.176,.023,.025,-.008],[.14,.077,.071,0],[.124,.087,.08]],22,.17,8);
        drum(fixed,tie,-.012,.19,0,.038,.023,.031);
        cord(fixed,tie,[[0,.19,.03],[.031,.213,.046],[.053,.19,.034],[.021,.177,.025],[.071,.106,.008]],.0045);
      }else if(type!=='corpse'){
        if(doll||beast)oval(fixed,hair,0,.059,-.024,doll?.128:.108,.082,.12,21);
        else{
          // The part, temples and nape sit on the head instead of cutting a
          // perfectly straight line across the forehead in close-ups.
          grid(fixed,hair,46,12,(u,v)=>{
            const a=(u-.5)*TAU;
            const side=smooth(.44,1.38,abs(a)),back=smooth(1.18,2.61,abs(a));
          const edge=1.132+side*.501+back*.773+.027*sin(a*11)+.034*cos(a*7)+.02*sin(a*26);
            const angle=edge*v,s=pow(sin(angle),.71);
            return [.102*s*sin(a),.142*cos(angle)-.003,(cos(a)>0?.109:.132)*s*cos(a)-.004];
          });
          const locks=distant?6:civil?21:14;
          for(let i=0;i<locks;i++){
            const a=i/locks,q=a<.5?-1:1;
            const b=abs(2*a-1),tip=civil?.056:.026;
            cord(veil,i%3?hair:0x31231d,[[-.016,.131,.026],[q*.046,.106,.071],
              [q*(.017+b*.071),.061+.013*b,.104-b*.038],
              [q*(.028+b*.069),tip-.073*b,.101-b*.057]],.0012+.002*b,8,4);
          }
        }
        const long=!civil&&!beast&&!doll;
        const main=distant?31:long?82:doll?39:34;
        for(let j=0;j<main;j++){
          const side=j%2?1:-1,k=j/main,a=side*(.74+k*2.41);
          const length=long?.26+random()*.28:doll?.12+random()*.11:civil?.034+random()*.056:.14+random()*.094;
          const x=(doll?.127:.104)*sin(a),z=.119*cos(a),q=.008+random()*.016;
          const end=x+side*(random()-.3)*(long?.13:.05);
          const tint=j%9===1?mat(doll?0x55352a:0x211a19):hair;
          const phase=random()*6.28;
          grid(veil,tint,2,distant?7:13,(u,v)=>{
            const k=mix(.18,1,smooth(0,.31,v)),a=(u-.5)*q*(1-.88*pow(v,3));
            return [
              k*mix(x,end,v*v)+a+.005*sin(phase+v*13),
              .137-.067*v-.058*v*v-length*pow(v,1.53),
              k*z-.009+(.011+.014*v)*sin(phase+v*7.1)+abs(a)*.58
            ];
          });
        }
        if(long||doll){
          for(let i=0;i<(distant?11:doll?15:45);i++){
            const s=i%2?1:-1,r=random(),a=.033+.071*r;
            const bias=.014*sin(i);
            cord(veil,i%5?hair:mat(0x302824),[
              [.021*s,.126,.042],[(a+bias)*s,.069,.108-.011*r],
              [(a-bias*.4)*s,.006,.121-.025*r],[s*(a+.012),-.063,.129-a*.36],
              [s*(a+.028+bias),-.22+r*.12,.13-.04*r]
            ],i%5?.0006+random()*.00086:.0023,13);
          }
        }
      }
      seal(veil);seal(fixed);seal(jaw);seal(lips);
      const breath=(t,panic=0,gaze=0,blink=0)=>{
        const drop=(civil?.022:.22)+panic*.75+sin(t*3.5)*.028;
        lips.scale.y=.12+drop*.82;lips.position.y=-.049-.016*drop;
        jaw.rotation.x=-drop*.16;jaw.position.y=-.048-.031*drop;
        for(let k=0;k<2;k++){
          eyes[k].scale.y=1-blink*.97;
          eyes[k].rotation.y=(k?.33:-.33)+gaze*.32;
        }
        veil.rotation.z=.042*sin(t*1.77)+gaze*.03;
      };
      return {g,jaw,eyes,veil,skin,breath};
    }

    // Solve a two-bone arm in chest coordinates. The hand may stay fixed to
    // a moving door, the glass or the mouth as the torso leans independently.
    // Long-limbed characters can extend bones without inflating their hands.
    const down=vec(0,-1,0),reachAxis=vec(),foreAxis=vec(),elbow=vec(),bend=vec();
    const inverse=new T.Quaternion();
    function armLength(rig,scale) {
      rig.sleeve.scale.y=rig.fore.scale.y=scale;
      rig.arm.position.y=-.282*scale;rig.palm.position.y=-.233*scale;
    }
    function reachPoint(rig,point,pitch,yaw=0,roll=-.11,maxStretch=1) {
      reachAxis.copy(point).sub(rig.shoulder.position);
      const requested=reachAxis.length(),stretch=clamp(requested/.506,1,maxStretch);
      armLength(rig,stretch);
      const a=.282*stretch,b=.233*stretch,dist=clamp(requested,.06,a+b-.002);
      if(requested<1e-5)reachAxis.set(0,0,1);
      else reachAxis.divideScalar(requested);
      const along=(dist*dist+a*a-b*b)/(dist*2);
      const extra=sqrt(max(0,a*a-along*along));
      bend.set(.62*rig.side,-1,.042);
      bend.addScaledVector(reachAxis,-bend.dot(reachAxis)).normalize();
      elbow.copy(reachAxis).multiplyScalar(along).addScaledVector(bend,extra);
      foreAxis.copy(reachAxis).multiplyScalar(dist).sub(elbow);
      rig.shoulder.quaternion.setFromUnitVectors(down,elbow.normalize());
      inverse.copy(rig.shoulder.quaternion).invert();
      rig.arm.quaternion.setFromUnitVectors(down,foreAxis.normalize()).premultiply(inverse);
      inverse.copy(rig.shoulder.quaternion).multiply(rig.arm.quaternion).invert();
      rig.palm.rotation.set(pitch,yaw,roll);
      rig.palm.quaternion.premultiply(inverse);
    }
    // Pelvis, shoulders, wrists, neck and eyelids are animated independently.
    // Foot phase is supplied by the game, never by a second animation loop.
    function person(parent,type='kuntilanak',colors={}) {
      const doll=type==='doll',wrap=type==='pocong',beast=type==='genderuwo';
      const street=type==='tenant'||type==='owner'||type==='guard',dark=type==='shade';
      const g=group(parent),chest=group(g,0,.94,0),fixed=group(chest),skirt=group(g);
      const face=visage(chest,type),head=face.g;
      head.position.set(0,.6,.023);
      if(doll)head.scale.setScalar(1.53);
      if(beast)head.scale.set(1.31,1.18,1.27);
      const skin=face.skin;
      const cloth=twill(colors.suit??(doll?0x984137:wrap?0xbdb8a5:beast||dark?0x30282a:street?0x484b46:0xb7ab92));
      const seam=twill(colors.trim??(doll?0xd3b687:wrap?0x918371:street?0x292825:0x908074));
      const belly=twill(colors.apron??(doll?0xd5c197:wrap?0xccbfa9:0x63554a));
      const arms=[],legs=[];
      if(wrap){
        drape(fixed,cloth,[
          [.513,.091,.096],[.48,.109,.097],[.45,.102,.1],
          [.423,.137,.114],[.382,.195,.134],[.339,.222,.144],[.25,.233,.151],[.11,.22,.131],
          [.065,.196,.132],[.025,.17,.128],[-.04,.205,.145],[-.17,.198,.153],
          [-.34,.16,.133],[-.48,.147,.117],[-.61,.142,.109],[-.74,.103,.091],[-.88,.089,.087],[-.915,.052,.041]
        ],36,.074);
        for(const [y,r] of [[.462,.117],[.031,.204],[-.42,.169],[-.75,.117]]){
          for(let k=0;k<3;k++){
            const tie=drum(fixed,mat(k===0?0x3d312a:0x705b43),0,y+k*.009,0,r,.012,r,20);
            tie.scale.z*=.84;tie.rotation.z=.028*k;
          }
          cord(fixed,seam,[[0,y,r*.84],[r*.21,y+.025,r*.92],[r*.25,y-.017,r*.86],[r*.07,y-.023,r*.86],[r*.42,y-.124,r*.77]],.008,12);
        }
        for(let j=0;j<9;j++) {
          const a=(j-4)*.16,b=.014*sin(j*7);
          cord(fixed,seam,[[a*.104,.362,.121-.061*a*a],[a*.199+b,.259,.151-.09*a*a],
            [a*.223,.137,.146-.076*a*a],[a*.20-b,.047,.124-.071*a*a]],.0027,8);
        }
      }else {
        drum(fixed,skin,0,.47,0,.064,.187,.077);
        drape(fixed,cloth,[
          [.465,.063,.069],[.432,.136,.11],[.401,.21,.104],[.325,.194,.127],[.264,.187,.129],
          [.194,.169,.11],[.08,.138,.091],[-.026,.161,.109],[-.107,.172,.108]
        ],28,.048);
        for(const s of [-1,1]){
          if(!beast)cord(fixed,seam,[[0,.458,.073],[.063*s,.455,.061],[.083*s,.43,.095],[.05*s,.386,.121],[0,.366,.116]],.008,9);
          let shoulder=group(chest,s*.187,.375,0),sleeve=group(shoulder),arm=group(shoulder,0,-.282,0);
          if(beast){
            shoulder.position.x=s*.268;
            shoulder.scale.set(1.32,1.29,1.43);
            shoulder.position.y=.348;
            oval(sleeve,cloth,0,-.097,-.017,.087,.152,.081);
            oval(arm,skin,0,-.116,0,.055,.139,.048);
            oval(fixed,cloth,s*.114,.272,.007,.167,.227,.155);
            for(let j=0;j<38;j++){
              const x=.051+random()*.191,y=.344+random()*.074;
              const q=group(fixed,s*x,y,.069+random()*.059);
              bar(q,j%3?0x211c1c:0x49322a,[0,0,0],[s*(x-.057)*.391,-.09-random()*.131,.051],.025,.002,4);
            }
          }
          oval(sleeve,cloth,0,-.026,0,.074,.095,.072);
          drum(sleeve,cloth,0,-.153,0,.066,.27,.052,12);
          oval(sleeve,seam,0,-.266,0,.052,.044,.052);
          if(!beast)drum(sleeve,seam,0,-.11,0,.069,.014,.067);
          const fore=group(arm);
          drape(fore,skin,[[.005,.044,.044],[-.071,.042,.044],
            [-.181,.032,.032],[-.221,.026,.024],[-.232,.022,.019],[-.236,.001,.001]],11,.004);
          if(!beast){
            drum(fore,cloth,0,-.083,0,.059,.18,doll?.049:.077);
            drum(fore,seam,0,-.17,0,doll?.053:.079,.014);
          }
          const palm=hand(arm,skin,0,-.233,0,-s,beast?.75:.37);
          if(beast)palm.scale.setScalar(1.55);
          seal(sleeve);seal(fore);
          arms.push({shoulder,sleeve,arm,fore,palm,side:s});
          const upper=group(g,.094*s,.865,0),shin=group(upper,0,-.414,0);
          const lower=group(upper);
          drum(lower,street||beast?seam:skin,0,-.211,0,beast?.106:.085,.423,.063);
          seal(lower);
          oval(shin,street?seam:skin,0,0,.004,.058,.076,.065);
          drum(shin,street||beast?seam:skin,0,-.192,0,.064,.398,.037);
          oval(shin,street?mat(0x241e1d,'wet'):skin,0,-.404,.052,.057,.048,.115);
          seal(shin);
          legs.push({upper,shin,side:s});
        }
        if(beast){
          drape(skirt,cloth,[[1.15,.182,.114],[.976,.199,.146],[.86,.232,.153],[.679,.244,.162],
            [.526,.236,.148]],28,.16,13);
        }else if(!street){
          const h=doll?.42:.078;
          drape(skirt,cloth,[[1.01,.14,.097],[.92,.184,.116],[.8,.216,.14],[.69,.217,.163],
            [h+.13,.237,.182],[h+.04,.271,.204],[h,.276,.208]],34,.103,15);
          drape(skirt,seam,[[h+.055,.273,.206],[h+.032,.282,.213],[h+.01,.284,.214]],34,.097,15);
          if(doll){
            drape(fixed,belly,[[.063,.156,.106],[.016,.162,.112],[-.009,.169,.116]]);
            for(let j=0;j<4;j++)oval(fixed,0x40231d,0,.13+j*.048,.114,.014,.014,.008);
            for(const s of [-1,1]){
              oval(fixed,belly,.04*s,.389,.128,.042,.029,.008).rotation.z=s*.42;
              for(let j=0;j<8;j++)bar(skirt,0x321d20,[s*.07,.89-j*.05,.14+j*.011],[s*.055,.875-j*.05,.14+j*.011],.004);
            }
          }
        }
        if(street){
          plank(fixed,0x231e19,0,-.006,0,.342,.034,.216);
          block(fixed,tin(0xc1ae83),0,-.005,.112,.065,.032,.008);
          block(fixed,seam,-.098,.257,.115,.098,.089,.016);
          for(let j=0;j<5;j++)oval(fixed,0xb8a890,0,.29-.063*j,.124-.006*j,.009,.009,.003,6);
        }
      }
      seal(fixed);seal(skirt);
      const pose=(t,opts={})=>{
        const {
          alarm=0,lean=0,turn=0,pitch=0,tilt=0,sway=0,stride=0,step=t*5,reach=0,
          reachL=reach,reachR=reach,still=false,gaze=0,crouch=0,blink=0,open=alarm
        }=opts;
        const a=still?0:sin(t*2.17),b=still?0:sin(t*1.28+.82),l=still?0:stride;
        const hop=wrap&&!still?max(0,sin(step))**2*l:0;
        chest.position.set(sway+.007*b,.94+.004*a-crouch*.19+.021*l*abs(sin(step))+hop*.17,lean);
        chest.rotation.set(.047+lean*.95+crouch*.28+.012*a,turn*.49+cos(step)*l*.073,-sway*.66+.012*b);
        head.rotation.set(pitch-.012*a+.2*lean,turn*.58+gaze*.34,tilt+.021*b);
        face.breath(still?0:t,open,gaze,blink);
        for(const rig of arms){
          const {shoulder,arm,palm,side}=rig;
          if(rig.sleeve.scale.y!==1)armLength(rig,1);
          const k=side<0?reachL:reachR;
          shoulder.rotation.set(-.13+.36*l*side*sin(step)-k*1.35+.034*a,
            -.18*side*k,side*(.15+.025*b+.14*k));
          arm.rotation.set(-.12-.19*l-.27*k,.23*side+.13*b,.02*side);
          palm.rotation.set(.18+.84*k,-side*(.73-k*.37),-.13*b);
        }
        for(const {upper,shin,side} of legs){
          upper.rotation.x=.51*l*sin(step)*side-.53*crouch;
          shin.rotation.x=.65*l*max(0,-sin(step)*side)+1.25*crouch;
        }
        // The upper hem follows the hips even when peeking sideways or
        // lunging forwards. Keep the lower hem over the planted feet.
        const drop=clamp(crouch)*.19;
        skirt.scale.y=1-drop;
        skirt.rotation.set(lean,-.04*b,-sway+.038*l*sin(step)+.016*b);
        skirt.position.set(sway*.11,0,lean*.11);
        for(const {upper,side} of legs){
          upper.position.set(.094*side+sway*.57,.865-drop,lean*.53);
        }
      };
      pose(0);
      return {g,chest,head,face,arms,legs,skirt,pose,skin,cloth};
    }

    function sign(parent,x,y,z,w,h,lines,ink='#251b19',paper='#bbad8c',opts={}) {
      const words=[].concat(lines);
      const skin=painted(256,max(44,min(380,Math.round(256*h/w))),(a,X,Y)=>{
        if(paper){a.fillStyle=paper;a.fillRect(0,0,X,Y);}
        if(opts.edge){a.strokeStyle=ink;a.lineWidth=2;a.strokeRect(5,5,X-10,Y-10);}
        a.fillStyle=ink;a.textAlign='center';a.textBaseline='middle';
        const size=min((Y-8)/words.length*.84,217/(max(...words.map(s=>String(s).length))*.59));
        a.font='bold '+size+'px '+(opts.font||'sans-serif');
        words.forEach((s,k)=>a.fillText(s,X/2,(k+.5)*Y/words.length,X-16));
        if(opts.age!==false)for(let i=0;i<290;i++){
          a.fillStyle=i%3?'#7c53362a':'#38251439';
          a.fillRect(random()*X,random()*Y,1+random()*5,.3+random()*1.6);
        }
      },{lit:opts.lit!==false,cut:!paper?.1:0});
      return panel(parent,skin,x,y,z,w,h);
    }
    function calendar(parent,x,y,z,month=7,number=7) {
      const calendar=painted(240,336,(c,w,h)=>{
        c.fillStyle='#c6b798';c.fillRect(0,0,w,h);c.fillStyle='#822d20';c.fillRect(0,0,w,42);
        c.fillStyle='#e0caa4';c.font='bold 19px serif';c.fillText('UD. SUMBER REZEKI',10,27);
        c.fillStyle='#14151b';c.font='bold 23px monospace';
        c.fillText(['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'][month-1],11,75);
        c.font='bold 16px monospace';c.fillStyle='#4d3930';c.fillText('M  S  S  R  K  J  S',23,103);
        for(let j=0;j<35;j++){
          const x=23+(j%7)*31,y=136+34*(j/7|0);
          if(j<1||j>31)continue;
          c.fillStyle=j%7?'#302524':'#81251b';c.fillText(j,x-5,y);
          if(j===number){
            c.strokeStyle='#85150f';c.lineWidth=4;c.beginPath();c.ellipse(x+1,y-7,18,15,-.41,0,TAU);c.stroke();
            c.lineWidth=2;c.beginPath();c.ellipse(x-2,y-4,17,14,.1,0,TAU);c.stroke();
          }
        }
        c.fillStyle='#4f3f32';c.fillRect(12,294,216,1);c.fillText('PASAR TURI • 021',37,318);
        for(let j=0;j<220;j++){
          c.fillStyle='#41211617';c.fillRect(random()*w,random()*h,random()*2,random()*19);
        }
      });
      const g=group(parent,x,y,z);
      block(g,0x44352d,0,.243,0,.364,.014,.014);
      grid(g,calendar,6,16,(u,v)=>[(u-.5)*.344,(.5-v)*.482,.002+.003*sin(15*v)+.031*pow(v,9)*(.4+u)]);
      cord(g,0x423a34,[[-.091,.243,-.005],[0,.316,-.008],[.091,.243,-.005]],.0025,5);
      return g;
    }
    function arch(parent,x,y,z,w,h,m) {
      for(const i of [-1,1])block(parent,m,x+i*(w+.061)*.5,y+h*.5,z,.061,h,.106,.006);
      plank(parent,m,x,y+h+.03,z,w+.122,.063,.106,.006);
      plank(parent,m,x,y+.013,z,w+.095,.026,.095);
    }
    function door(parent,x,y,z,w,h,tone=0x624737,handle=true) {
      const g=group(parent,x,y,z);
      const m=timber(tone),trim=timber(0x4a352d),body=timber(tone+0x090707);
      block(g,m,0,h*.5,0,w,h,.054,.005);
      for(const side of [-1,1]){
        block(g,trim,(w*.5-.024)*side,h*.5,.03,.042,h-.008,.014,.004);
        for(const off of [.24,.712]){
          const py=off*h,a=w*.367,b=h*(off<.5?.374:.442);
          const px=side*w*.209;
          block(g,0x251e19,px,py,.029,a,b,.007);
          block(g,body,px,py,.035,a-.023,b-.029,.011,.005);
          for(const t of [-1,1]){
            block(g,trim,px+t*(a-.024)*.5,py,.037,.014,b-.023,.024,.004);
            plank(g,trim,px,py+t*(b-.019)*.5,.034,a-.031,.016,.023,.004);
          }
        }
      }
      if(handle){
        const brass=tin(0xbfa172),p=w*.412;
        block(g,0x372a21,p,.918,.049,.069,.194,.019,.006);
        block(g,brass,p,.918,.061,.056,.181,.011,.004);
        drum(g,brass,p,.95,.088,.023,.071).rotation.x=PI/2;
        bar(g,brass,[p,.95,.111],[p-.118,.944,.111],.017,.011,9);
        oval(g,0x211c19,p,.868,.072,.008,.014,.005);
      }
      return g;
    }
    function plant(parent,x,y,z,size=1,pot=0x794735) {
      const g=group(parent,x,y,z);g.scale.setScalar(size);
      drum(g,lime(pot),0,.131,0,.156,.259,.108,16);
      drum(g,lime(pot+0x10100a),0,.242,0,.17,.042,.166,16);
      drum(g,0x1c1713,0,.266,0,.145,.008);
      for(let j=0;j<15;j++){
        const a=j*2.3999,R=.125+.19*random(),h=.24+.51*random();
        const m=mat(j%3?0x465735:0x67784b,'wet');
        const leaf=grid(g,m,4,11,(u,v)=>{
          const r=v*v*R+.018;
          const t=(u-.5)*.135*pow(sin(v*PI),.44);
          return [cos(a)*r+sin(a)*t,.244+h*v-.23*pow(v,4)+abs(t)*.35,sin(a)*r-cos(a)*t];
        });
        leaf.material.side=T.DoubleSide;
        bar(g,0x465532,[.026*cos(a),.24,.026*sin(a)],[.1*cos(a),.24+h*.5,.1*sin(a)],.003);
      }
      return g;
    }
    function bulb(parent,x,y,z,len=.4,col=0xffce81) {
      const g=group(parent,x,y,z);
      const m=tin(0x463d31);
      drum(g,0x201a17,0,-len*.5,0,.005,len);
      drum(g,m,0,-len,0,.024,.072,.037);
      drum(g,m,0,-len-.048,0,.038,.062,.125,22);
      drum(g,tin(0x786649),0,-len-.08,0,.127,.008,.127,24);
      const globe=oval(g,lit(col),0,-len-.101,0,.037,.049,.037,18);
      const glow=halo(g,col,0,-len-.11,.048,.82);
      return {g,globe,glow};
    }
    function switchBox(parent,x,y,z,m=0xaba28d) {
      block(parent,tin(m),x,y,z,.115,.131,.039,.009);
      block(parent,0x403629,x,y,z+.019,.07,.077,.012,.004);
      block(parent,lime(m),x,y,z+.027,.061,.068,.017,.004).rotation.x=-.18;
      for(const j of [-1,1])oval(parent,0x392f25,x,y+j*.049,z+.021,.004,.004,.002,7);
    }
    function floor(parent,w,d,z,span=.45,color=0x877767) {
      const n=Math.ceil(w/span),m=Math.ceil(d/span);
      block(parent,0x211f1b,0,-.037,z,w,.051,d);
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const shade=abs((j*7+i*13)%5)*.045+.74;
        const tint=new T.Color(color).multiplyScalar(shade).getHex();
        const b=block(parent,mat(tint,'wet'),-w/2+(i+.5)*span,-.014,z-d/2+(j+.5)*span,span-.006,.028,span-.006);
        b.rotation.y=(i+2*j)%4*PI/2;
      }
    }

    // One full-frame pass. Read a linear, untonemapped buffer and do the
    // transfer once here. Grain never modulates a closed eye or a dead feed.
    const target=new T.WebGLRenderTarget(8,8,{depthBuffer:true,stencilBuffer:false});
    const screen=new T.Scene(),lensCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const u={
      image:{value:target.texture},size:{value:new T.Vector2()},clock:{value:0},strength:{value:1},iris:{value:0},
      blind:{value:0},spark:{value:0},noise:{value:.025},panic:{value:0},tint:{value:new T.Color()},
      tape:{value:0},mono:{value:0},violet:{value:0},blink:{value:0},focus:{value:.5},
      flip:{value:0},streak:{value:0},mist:{value:0}
    };
    const lens=new T.ShaderMaterial({
      uniforms:u,depthTest:false,depthWrite:false,
      vertexShader:[
        'varying vec2 v;',
        'void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
      ].join('\n'),
      fragmentShader:[
        'uniform sampler2D image;',
        'uniform vec2 size;',
        'uniform float clock,strength,iris,blind,spark,noise,panic,tape,mono,violet,blink,focus,flip,streak,mist;',
        'uniform vec3 tint;',
        'varying vec2 v;',
        'float grain(vec2 p){vec3 r=fract(vec3(p.xyx)*vec3(.137,.143,.087));r+=dot(r,r.yzx+17.27);return fract((r.x+r.y)*r.z);}',
        'void main(){',
        ' vec2 p=v;vec2 d=p-.5;float dd=dot(d,d);',
        ' float t=floor(clock*27.);',
        ' float g=grain(floor(p*size)+vec2(t,7.*t));',
        ' float gh=grain(vec2(floor(p.y*143.),t));',
        ' float w=fract(.118*clock-p.y);',
        ' p.x+=tape*(gh-.5)*.0017+streak*(gh-.5)*.044;',
        ' p=.5+(p-.5)*(1.+tape*(dd-.43)*.06);',
        ' if(flip>.5)p.x=1.-p.x;',
        ' vec2 edge=vec2(max(1./size.x,.00067),0.)*(.32+panic*1.5+violet*2.);',
        ' vec3 base=texture2D(image,p).rgb;',
        ' base.r=mix(base.r,texture2D(image,p+edge).r,.39);',
        ' base.b=mix(base.b,texture2D(image,p-edge).b,.47);',
        ' float lum=dot(base,vec3(.26,.62,.12));',
        ' vec3 x=mix(base,vec3(lum),mono)*strength;',
        ' vec3 s=sqrt(max(vec3(0.),x)/(1.+x*.82));',
        ' s=mix(s,vec3(.55,.64,.67),mist*.65);',
        ' s=s*tint+vec3(.006,.009,.012);',
        ' float grating=.56+.44*sin(p.y*size.y*2.4);',
        ' s*=1.-tape*(.14*grating+.22*smoothstep(.90,.95,w)*(1.-smoothstep(.95,1.,w)));',
        ' s+=spark*vec3(.83,.90,1.)*(.85-dd);',
        ' float cut=smoothstep(.041,.52,dd);s*=1.-cut*(.52+.22*panic);',
        ' s+=vec3(.18,.008,.014)*cut*panic;',
        ' s+=(g-.5)*noise+(gh-.5)*streak*.32;',
        ' s=mix(s,vec3(g*.51+.09*gh),streak);',
        ' float lid=abs(p.y-focus)+(.18*iris)*d.x*d.x;',
        ' float see=1.-smoothstep(.57-.60*iris,.63-.61*iris,lid);',
        ' s*=see*(1.-smoothstep(.95,1.,iris))*(1.-blind)*(1.-blink);',
        ' gl_FragColor=vec4(clamp(s,0.,1.),1.);',
        '}'
      ].join('\n')
    });
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),lens);quad.frustumCulled=false;screen.add(quad);
    // Film renders in linear space. Compile hidden feeds against that same
    // target once, or a cut can block input while a new shader links.
    let firstFeed=null;
    function prepare(models){firstFeed=models;}
    function draw(frame,e={}) {
      const w=frame.width,h=frame.height;
      if(target.width!==w||target.height!==h){target.setSize(w,h);u.size.value.set(w,h);}
      u.clock.value=frame.reducedMotion?0:frame.time;
      u.strength.value=e.strength??1.26;u.tint.value.setRGB(...(e.tint||[1,1,1]));
      u.iris.value=clamp(e.iris||0);u.blind.value=clamp(e.blind||0);u.noise.value=(e.grain??.027)*(frame.reducedMotion?.4:1);
      u.spark.value=clamp(e.flash||0)*(frame.lowFlash?.16:1);
      u.panic.value=clamp(e.panic||0);u.tape.value=e.tape||0;u.mono.value=e.mono||0;u.violet.value=e.fringe||0;
      u.blink.value=clamp(e.blink||0);u.focus.value=e.focus??.5;u.flip.value=e.flip?1:0;
      u.streak.value=clamp(e.static||0)*(frame.lowFlash?.35:1);u.mist.value=clamp(e.mist||0);
      const prior=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);
        if(firstFeed){renderer.compile(firstFeed,camera,scene);firstFeed=null;}
        renderer.render(scene,camera);
      }
      finally{renderer.setRenderTarget(prior);}
      renderer.render(screen,lensCam);
      return true;
    }
    // Keep the exact gameplay reticle, indicators and glyphs on top of the
    // lens pass. Upload one small alpha surface only on cameras that use it.
    let hud;
    function overlay(src,visibleFraction=1){
      if(!hud){
        hud=new T.Scene();
        const map=new T.CanvasTexture(src);
        map.generateMipmaps=false;map.minFilter=T.LinearFilter;
        map.colorSpace=T.SRGBColorSpace;
        const layer=new T.Mesh(quad.geometry,new T.MeshBasicMaterial({
          map,transparent:true,depthTest:false,depthWrite:false
        }));
        layer.frustumCulled=false;
        hud.add(layer);
      }
      const tex=hud.children[0].material.map;
      tex.image=src;tex.repeat.y=visibleFraction;tex.offset.y=1-visibleFraction;tex.needsUpdate=true;
      const clear=renderer.autoClear;
      try{renderer.autoClear=false;renderer.render(hud,lensCam);}
      finally{renderer.autoClear=clear;}
      return true;
    }
    function dispose() {
      if(hud){
        hud.children[0].material.map.dispose();hud.children[0].material.dispose();
      }
      target.dispose();quad.geometry.dispose();lens.dispose();
      // Never-attached reusable primitives are not necessarily part of scene.
      geometry.forEach(g=>g.dispose());finishes.forEach(m=>m.dispose());films.forEach(t=>t.dispose());
      geometry.clear();hands.clear();finishes.clear();films.clear();
    }
    return {T,scene,camera,random,vec,group,place,body,mat,film,painted,block,plank,oval,drum,bar,cord,links,panel,grid,
      seal,shade,halo,key,wash,cone,aim,shadows,cameraView,ash,rain,timber,tin,lime,twill,lit,drape,hand,visage,person,reachPoint,
      sign,calendar,arch,door,plant,bulb,switchBox,floor,draw,overlay,dispose,clamp,mix,smooth,prepare};
  }
  root.Interior3D={create};
})(window);
