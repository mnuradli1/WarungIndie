// Hand-built articulated figures for the Pantura road and the angkringan.
// Measurements inside a figure are centimetres. Each independently moving
// part shares one indexed, vertex-coloured mesh, including its small details.
(function(global){
  'use strict';
  const tau = Math.PI * 2, clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
  const sin=Math.sin, cos=Math.cos;
  function geometry(T,material){
    const buckets=new Map(), palette=new Map();
    const pos = new T.Vector3(), v = new T.Vector3(), q = new T.Quaternion();
    const up = new T.Vector3(0,1,0), euler=new T.Euler();
    function rgb(c){
      if(c?.isColor)return c;
      if(!palette.has(c))palette.set(c,new T.Color(c));
      return palette.get(c);
    }
    function tone(c,k) {return rgb(c).clone().multiplyScalar(k);}
    function bone(parent,x=0,y=0,z=0) {
      const g = new T.Group(); g.position.set(x,y,z);parent.add(g);return g;
    }
    // Horizontal loops [height, half-width, half-depth, forward bias,
    // lateral bias, tint]. A deformation callback can sculpt each vertex.
    function loft(parent,c,rows,sides=12,sculpt,center,orient) {
      let buf=buckets.get(parent);
      if(!buf)buckets.set(parent,buf={p:[],i:[],c:[]});
      const {p,i}=buf,ink=rgb(c),base=p.length/3;
      for(let r=0;r<rows.length;r++){
        const [y,w,d,z=0,x=0,tint=1]=rows[r],row=base+r*sides;
        for(let s=0;s<sides;s++){
          const angle=tau*s/sides;
          pos.set(x+w*sin(angle),y,z+d*cos(angle));
          const light = (sculpt?.(pos,angle,r) ?? 1)*tint;
          if(orient)pos.applyQuaternion(orient);
          if(center)pos.add(center);
          p.push(pos.x,pos.y,pos.z);
          buf.c.push(ink.r*light,ink.g*light,ink.b*light);
          if(r>0){
            const l=row+s,n=row+(s+1)%sides;
            i.push(l-sides,n-sides,l, l,n-sides,n);
          }
        }
      }
    }
    function ball(parent,c,x,y,z,rx,ry,rz,rotation,n=10){
      const rows=[],loops=n>12?8:5;
      for(let i=0;i<=loops;i++){
        const a=Math.PI*(i/loops-.5),rad=Math.max(.001,cos(a));
        rows.push([sin(a)*ry,rx*rad,rz*rad]);
      }
      const orientation=rotation?q.setFromEuler(euler.set(...rotation)):null;
      loft(parent,c,rows,n,null,v.set(x,y,z),orientation);
    }
    function rod(parent,c,a,b,ra,rb=ra,n=7) {
      v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const len=v.length();
      if(len<.0001)return;
      q.setFromUnitVectors(up,v.normalize());
      loft(parent,c,[[0,.001,.001],[0,ra,ra],[len,rb,rb],[len,.001,.001]],n,null,v.set(...a),q);
    }
    function seam(parent,c,points,width,tip=width) {
      for(let i=1;i<points.length;i++)rod(parent,c,points[i-1],points[i],width,i===points.length-1?tip:width,5);
    }
    function box(parent,c,x,y,z,w,h,d,rotation) {
      // A short bevel catches a rim without drawing a second box.
      const rows=[[-.5,.001],[-.5,.465],[-.46,.5],[.46,.5],[.5,.465],[.5,.001]]
        .map(([yy,k])=>[yy*h,w*k*1.4142,d*k*1.4142]);
      loft(parent,c,rows,4,(p,a,r)=>{p.x=sin(a+Math.PI*.25)*rows[r][1];p.z=cos(a+Math.PI*.25)*rows[r][2];},
          v.set(x,y,z),rotation?q.setFromEuler(euler.set(...rotation)):null);
    }
    // Optional roots keep separate motion while combining their rigid
    // children. Resolve each vertex in the nearest requested local frame.
    function finish(rigidRoots){
      if(Array.isArray(rigidRoots)&&rigidRoots.length){
        const roots=new Set(rigidRoots),combined=new Map(),matrix=new T.Matrix4();
        for(const [node,buf] of buckets){
          let parent=node;
          while(parent.parent&&!roots.has(parent))parent=parent.parent;
          if(!roots.has(parent))parent=node;
          let out=combined.get(parent);
          if(!out)combined.set(parent,out={p:[],i:[],c:[]});
          const off=out.p.length/3;
          if(node!==parent){
            node.updateWorldMatrix(true,false);
            matrix.copy(parent.matrixWorld).invert().multiply(node.matrixWorld);
          }
          for(let j=0;j<buf.p.length;j+=3){
            v.fromArray(buf.p,j);
            if(node!==parent)v.applyMatrix4(matrix);
            out.p.push(v.x,v.y,v.z);
            out.c.push(buf.c[j],buf.c[j+1],buf.c[j+2]);
          }
          for(const k of buf.i)out.i.push(k+off);
        }
        buckets.clear();
        for(const [root,data] of combined)buckets.set(root,data);
      }
      let count=0;
      for(const [parent,buf] of buckets) {
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(buf.p,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(buf.c,3));
        geo.setIndex(buf.i);
        geo.computeVertexNormals();
        const m=new T.Mesh(geo,material);
        parent.add(m);
        count+=buf.i.length/3;
      }
      buckets.clear();palette.clear();return count;
    }
    return {bone,tone,loft,ball,box,rod,seam,finish};
  }

  function visitor(T,c){
    const id=c.id || c.headgear || 'visitor',gear=c.headgear||'long_hair';
    let seed=1789;
    for(const ch of id)seed=(Math.imul(31,seed)+ch.charCodeAt(0))>>>0;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const light=0xf4d49c, black=0x120f12, cloth=c.coat||0x666266, trim=c.accent||0x887963;
    const skin=new T.Color(c.skin||'#9f785d').multiplyScalar(c.isGhost?.87:.64);
    const mat = new T.MeshPhongMaterial({vertexColors:true,specular:0x16130f,shininess:21,side:T.DoubleSide});
    const {bone,tone,loft,ball,rod,box,seam,finish}=geometry(T,mat);
    const root=new T.Group();root.name='Pengunjung';
    const figure=bone(root);figure.scale.setScalar(.01);
    const height = .97+random()*.055, width = .93+random()*.125;
    const frail=id==='g_nenek'||id==='h_ronda'||id==='h_pasar';
    const stocky=gear==='cap'||gear==='towel';
    const draped=gear==='long_hair'||gear==='tilted_bun'||gear==='kerudung'||gear==='hijab_neat'||gear==='shroud_hood';
    const age = ['g_nenek','h_ronda','h_truk','h_pasar','g_sinden'].includes(id);
    const hood=gear==='hoodie'||gear==='kerudung'||gear==='hijab_neat'||gear==='shroud_hood';
    const veil=gear==='kerudung'||gear==='hijab_neat';
    const hair = age?0x352d2a:0x151215;
    const pants=tone(cloth,.46);
    const shape=bone(figure);shape.scale.set(width*(frail?.93:stocky?1.09:draped?.935:1),height*(frail?.95:1),1);
    const pelvis=bone(shape,0,89,0), chest=bone(pelvis,0,4,0);
    const neck=bone(chest,0,54,-.2),head=bone(neck,0,11,1.35);
    const ribs=bone(chest), eyes=bone(head,0,1,0), jaw=bone(head,0,-6,9.35);
    const arms=[],legs=[],bangs=[];
    head.scale.set(frail?.92:stocky?1.075:1,gear==='cap'?.952:gear==='long_hair'?1.06:1,1);
    chest.scale.set(draped?.9:stocky?1.05:1,1,stocky?1.09:1);
    const cheek=.97+(random()-.5)*.148;
    const scar=0x4e2024, lip=tone(skin,.67);
    const binder=gear==='shroud_hood';
    const compact = !!c.distant;
    const faceTone=tone(skin,age?.91:1);
    const fold=(p,a,n)=>{
      const f=sin(7*a+n*.57)*.039+cos(5*a-n*.58)*.025;
      p.x*=1+f;p.z*=1+f;
      return .93+3.5*f;
    };
    // The collar, yoke and cuffs have to follow the same bones as the
    // underlying garment. All stitches are baked into those buffers.
    const lace=gear==='long_hair'||gear==='tilted_bun';
    const shoulders=gear==='helmet'||gear==='broken_helmet';
    const tailored=shoulders||gear==='cap',hoodie=gear==='hoodie';
    const metal=0xbc9e64, cord=tone(trim,.66);
    const lapel=tone(trim,lace?1.6:1.18);
    const pleat=(p,a,n)=>{
      const u=Math.max(0,cos(a)),flank=Math.abs(sin(a));
      const ridge=sin(10*a+.22*n)*.54+cos(17*a-.37*n)*.26+
        (.8-.31*flank)*sin(p.y*.81+p.x*.28)*clamp(1-Math.abs(p.y-15)*.06);
      const waist=clamp((p.y-3)/50);
      p.x+=sin(a)*ridge*.47;
      p.z+=cos(a)*ridge*(lace?.93:.56)+u*waist*.29;
      const shadow=clamp(1-(p.y-45)/9,.27,1);
      return (.98+.184*ridge-.09*flank+.07*u)*shadow;
    };
    loft(ribs,cloth,[[-14,.1,.1],[-13,18,12,0,0,.52],[-11,18.7,12.26],[-4,17,12],[3,16.6,11.5],
      [6,16,11.2],[8,17.8,11,0,0,.78],[12,17.5,11.28],[14,17,11],[17,17.1,11.5],
      [22,17.7,11.68],[25,18,11.8],[30,19.3,12.6],[35,20.4,12.3],[40,21.2,11.64],
      [43,21,10.4],[47,17.9,8.8],[49,12.6,7.8],[51,8,6.2],[52,4.6,4]],compact?20:40,pleat);
    loft(chest,skin,[[43,6,6],[51,5.1,5,0,0,.42],[57,5.37,5.57,0,0,.59],[61,5.4,5.8]],12);
    // Ribbed neckband. The overlap hides the throat when the actor looks
    // down at a coin or throws their head back, even in the rear-view mirror.
    if(!veil&&!binder){
      const tall=tailored||hoodie;
      loft(ribs,lapel,[[47,9.8,8.8],[50,9.1,8.2],[tall?54:52,7.6,7.26],[tall?54.2:52.2,5.25,5]],
        24,(p,a,r)=>{p.y-=(lace?4.8:2.27)*Math.max(0,cos(a))**2;return .61+.13*r+.082*sin(a*11)});
    }
    for(const side of [-1,1]){
      const s=side;
      if(!veil&&!binder){
        const v=[[s*7.2,50.6,5.4],[s*6.1,47.2,8.81],[s*5.1,44,10.7],[s*3.4,40,12.19],[s*.88,36,13.25]];
        seam(ribs,cord,v,1.12,.65);
        seam(ribs,lapel,v.map(([x,y,z])=>[x+.53*s,y,z+.84]),.45,.23);
        if(!compact)for(let i=1;i<4;i++){
          const [x,y,z]=v[i];
          rod(ribs,lace?metal:trim,[x-.24*s,y+.23,z+1.21],[x+.94*s,y-.27,z+1.2],.17);
        }
      }
      if(tailored){
        // Rain jacket. The L-shaped reflective tape crosses a zipped pocket.
        seam(ribs,cord,[[s*18.9,41,5.1],[s*15,45,7.4],[s*8,49,7.2]],.72);
        seam(ribs,tone(cloth,.51),[[s*2,31.7,12.94],[s*10,33.7,11.89],[s*18.5,36,6]],1.68);
        seam(ribs,shoulders?0xa9b58b:0x65758c,[[s*2,32,13.48],[s*10,34,12.22],[s*18.5,36,6.2]],1.01);
        box(ribs,trim,s*10,26.3,10.7,9.22,6.2,1.17,[.1,s*.34,0]);
        box(ribs,tone(cloth,.76),s*10,28.41,11.55,9.46,2.77,.86,[.1,s*.35,0]);
        ball(ribs,metal,s*10,28.11,12.12,.46,.43,.31,null,6);
        if(!compact){
          seam(ribs,cord,[[s*8,9,10.6],[s*11,12,9.35],[s*15.52,18,6.12]],.51);
          box(ribs,tone(trim,1.6),s*14.1,15.8,7.87,.56,1.73,.47,[0,s*.46,s*-.44]);
        }
      }
      if(hoodie){
        seam(ribs,tone(cloth,1.4),[[s*14,5,6.85],[s*13.77,11,7.78],[s*8.31,17,10.79],[0,17,11.88]],.44);
        rod(ribs,0xbeb8a6,[s*5,46,10.7],[s*4.2,27+s*1.7,13.61],.33,.24);
        ball(ribs,0x776757,s*4.2,27+s*1.7,13.61,.5,.9,.5);
      }
    }
    const zip=[[0,-8,12.88],[-.31,5,12.2],[.31,13,11.96],[-.22,24,12.49],[0,36,13.21]];
    if(!hoodie&&!binder){
      seam(ribs,cord,zip,.63);
      seam(ribs,lapel,zip.map(([x,y,z])=>[x+.32,y,z+.36]),.29);
      if(shoulders){
        box(ribs,0xa49476,0,35.46,14.05,1.37,1.47,.7);
        box(ribs,0x877b6b,0,33.68,14.21,.83,2.16,.44,[0,0,-.1]);
      }else for(let i=0;i<5;i++)ball(ribs,metal,.09,8+i*5.61,12.96+i*.18,.53,.58,.36,null,7);
    }
    // Rain-heavy wrap skirt and its hem. Leave a gap above the ankle so
    // the exact shoe, floating foot or heel used by the clue stays readable.
    if(lace&&!c.seated&&c.feetType!=='shroud'){
      const florist=gear==='long_hair',dyed=florist?tone(cloth,.88):0x4a322a;
      loft(pelvis,dyed,[[-63,25.36,20.2,2,0,.49],[-59,25.14,19.4,2,0,.59],
        [-43,23,17.7,1,0,.72],[-21,20.87,14.77,0,0,.8],[-8,21.06,13.21],[5,18.87,12.4]],
        compact?24:48,(p,a,n)=>{
          const pleats=cos(a*12+n*.16)+.61*sin(a*21-n*.44),drop=1-n/5;
          p.y+=(1.46*pleats+1.36*sin(a*4))*drop;
          p.x+=sin(a)*pleats*(.74+.57*drop);p.z+=cos(a)*pleats*(.62+drop);
          return .85+.17*pleats;
        });
      if(!florist)for(let j=0;j<3;j++){
        const y=-49+j*3.66;
        loft(pelvis,j===1?0x392529:0x967650,[[y,24.94,19.97,1],[y+1.51,24.71,19.96,1]],32,fold);
      }
    }
    if(gear==='towel'){
      for(const s of [-1,1]){
        loft(ribs,0xb6aa96,[[14+s*6,4,1,14,s*8],[17+s*6,4,1.4,14,s*8],[35,4.4,2,12,s*9],
          [47,5,3,7,s*10],[51,5,4,0,s*9],[49,5,3,-8,s*9]],14,fold);
        box(ribs,0x69453d,s*8,17+s*6,15.4,7,.7,.4);
      }
    }
    if(gear==='hijab_neat'||gear==='cap'){
      box(ribs,0xd7ccb1,-9,37.5,11.4,7,3,.55,[0,-.34,0]);
      box(ribs,0x34251d,-9,37.5,11.8,5,.48,.26,[0,-.34,0]);
    }
    // Only the visible identity determines these small personal effects.
    // A mimic consequently borrows the regular's lanyard and mended jacket.
    let token;
    if(!compact){
      if(gear==='hijab_neat'||gear==='cap'){
        const card=gear==='hijab_neat',y=card?25:23;
        for(const s of [-1,1]){
          seam(ribs,card?0x91a2a4:0x756144,[[s*9,51,9],[s*12,43,13.8],[s*10,37,15.8],
            [s*6,32,16.72],[s*1.31,y,16.84]],.44);
        }
        token=bone(ribs,0,y,16.84);
        rod(token,metal,[-1.5,.36,0],[1.5,.36,0],.43);
        if(card){
          box(token,0x747b75,0,-3.88,0,7.61,6.25,.58);
          box(token,0xeadbc1,0,-3.88,.39,7.03,5.72,.32);
          box(token,trim,0,-1.8,.63,6.92,1.31,.24);
          box(token,cloth,-1.82,-4.4,.67,2.4,3.22,.37);
          ball(token,skin,-1.82,-4.19,1.04,.68,.88,.25,null,6);
          for(let j=0;j<3;j++)box(token,0x433739,1.28,-3.33-j*.85,.63,2.68-j*.34,.3,.31);
        }else{
          rod(token,metal,[0,.1,0],[0,-3.24,0],.57,.91);
          ball(token,metal,0,-3.89,0,1.18,1.33,1.01);
          box(token,0x302a24,0,-1.67,.74,.96,.64,.24);
        }
      }else if(lace){
        const pale=gear==='long_hair';
        for(const s of [-1,1]){
          for(let j=0;j<7;j++){
            const x=s*(.92+j*1.69),y=(pale?34:36)+j*1.22,z=13.64-.114*j*j;
            ball(ribs,pale?0xcabfac:metal,x,y,z,1.05,.65,.66,[0,0,-s*.45],6);
            if(j%2)ball(ribs,pale?0xb79b68:0xc29156,x-.11*s,y-.83,z+.29,.74,.44,.54,null,6);
          }
        }
        token=bone(ribs,0,33.8,14.21);
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          ball(token,pale?0xe9e0c9:0xcfa152,1.44*sin(a),-1.7+1.44*cos(a),.38,.67,1.29,.48,[0,0,-a],7);
        }
        ball(token,pale?0xa4824d:0x76282c,0,-1.7,1.08,.84,.84,.62,null,8);
        for(let j=0;j<4;j++)rod(token,metal,[0,-3.7-j,0],[0,-4.65-j,0],j===3?.56:.18);
      }else if(gear==='peci'||gear==='towel'){
        const worker=gear==='towel';
        for(let j=0;j<3;j++){
          if(worker)rod(ribs,tone(cloth,1.21),[-2,17.8+j*1.8,12.34],[2,17.8+j*1.8,12.34],.25);
          else box(ribs,0xb68449,7.68,30+j*1.13,12.34,5.27,.32,.42,[0,.34,0]);
        }
        if(!worker){
          box(ribs,tone(cloth,1.4),8,24,11.61,7.54,7.72,.93,[0,.34,0]);
          box(ribs,metal,9.72,28.56,11.8,.52,4.17,.81,[0,.34,0]);
        }
      }else if(shoulders){
        // Helmet vents, visor rivets, scuffed seam and a spare chin buckle.
        for(const s of [-1,1]){
          for(let j=0;j<3;j++)box(head,0x17201d,s*(3.54+.11*j),12.4+j*.85,10.53-j*.68,3.39,.42,.46,[-.31,s*.32,0]);
          rod(head,metal,[s*10.56,6.68,8.64],[s*10.78,6.66,9.28],.57);
          rod(ribs,tone(trim,1.7),[s*10,47,7],[s*17.64,42,7.24],.41);
        }
        box(head,0x8f8368,2.46,-10.73,6.29,2.38,1.5,.76,[0,.2,.01]);
        if(gear==='broken_helmet'){
          for(let i=0;i<4;i++){
            const x=-12+i;
            rod(ribs,0x171315,[x,29+i,11.4],[-4+i,26+i,13.32],.19,.32);
          }
        }
      }
    }
    // The eye sockets, ridge of the nose and two planes of the cheeks
    // deform the face surface rather than floating on a card.
    const rows=[
      [-11.1,.75,1.05,6,0,.55],[-10.4,3.6,4.25,4.45,0,.69],[-9.1,5.5,6.25,2.8,0,.85],
      [-7.4,6.9,7.5,1.65],[-5.9,7.4,8.35,1.04],[-4.1,7.9,8.6,.67],[-2.6,8.6*cheek,8.6,.58],
      [-.8,8.85*cheek,8.7,.36],[1,8.65*cheek,8.6,.16],[2.4,8.73,9,0],[3.6,8.95,9.4,0],
      [5.8,9.04,9.72,-.2],[8.5,8.54,9.65,-.48],[11.1,7.3,8.75,-1],[13.5,4.6,6.8,-1],
      [14.7,1.8,3.4,-1.4],[14.85,.12,.12,-1.4]
    ];
    // Interpolate only the close face. A ridge below the lower lid, a
    // crease to the corner of the mouth and beard shadow read at arm's length.
    const skinRows=compact?rows:rows.flatMap((row,i)=>{
      const next=rows[i+1];
      if(!next||i<1||i>12)return [row];
      return [row,row.map((v,j)=>(v+(next[j]??(j===5?1:0)))/2)];
    });
    const beard=['cap','peci','towel'].includes(gear);
    loft(head,faceTone,skinRows,compact?16:52,(p,a)=>{
      const x=Math.abs(p.x),y=p.y;
      if(cos(a)<.15)return .82;
      const shade=(cx,cy,dx,dy)=>Math.exp(-(((x-cx)/dx)**2+((y-cy)/dy)**2));
      const socket=shade(3.4,1.25,2.15,1.8),cheekbone=shade(4.8,-2,2.55,2.33);
      const nose=shade(.1,-.75,1.52,3.55);
      p.x*=1+(stocky?.105:frail?-.12:draped?-.068:0)*shade(4,-6,6.42,4.85);
      p.z+=cheekbone*.57+nose*1.87+shade(2,3.25,2.6,1.1)*.48-socket*.52;
      const valley=shade(2.44-.48*(y+4),-5.3,.58,2.78),line=shade(3.72,-.78,2.12,.58);
      const chin=shade(.7,-8.9,3.92,1.28);
      p.z+=.42*chin-(age?.29:.16)*valley+.12*line;
      const grain=.056*sin(21.93*p.x+6.97*y)*sin(.73*p.z+4.15*y);
      let value=1-.57*socket-.27*shade(5,-5.7,2.1,3.7)+.16*cheekbone-.22*shade(1,-5.3,2,1.1);
      value+=grain-.21*valley-.18*line-.28*shade(.15,-3.97,2,.61)-.29*shade(1,-7.14,1.81,.69);
      if(beard)value*=1-clamp((-y-5.07+x*.44)*.074,0,.34);
      return Math.max(.22,value);
    });
    // Rounded tip, long bridge and the shadow below the septum.
    loft(head,skin,[[-3.88,.43,.45,9.96,0,.49],[-3.5,.96,.96,10.09,0,.67],
      [-3.04,1.28,1.5,10.21],[-2.36,1.14,1.43,10.16],[-1.84,.88,1.31,10.06],
      [-.42,.74,.85,9.9],[1.31,.71,.61,9.52],[2.54,.59,.75,9.08]],compact?8:14);
    const browHeight=(stocky?2.95:frail?3.16:3.36)+random()*.62;
    const eyeColor=c.isGhost?0xaea490:0x9d8873;
    for(const s of [-1,1]){
      ball(head,tone(skin,.86),s*1.18,-3.08,9.52,.81,.59,.91);
      ball(head,0x291514,s*.96,-3.49,10.25,.54,.24,.35);
      ball(head,tone(skin,.91),s*8.64,-.72,0,1.67,2.97,1.57);
      ball(head,tone(skin,.51),s*9.44,-.7,1.03,.59,1.86,.55);
      const x=s*3.58,z=7.88;
      ball(head,tone(skin,.32),x,.83,z-.34,2.35,1.28,.77,[0,s*.34,s*.06]);
      ball(eyes,eyeColor,x,0,z-.14,1.81,.674,.85,[0,s*.36,s*.05],12);
      ball(eyes,0x301d1a,x-s*.15,.09,z+.62,.81,.74,.31,[0,s*.32,0],12);
      ball(eyes,0x07060a,x-s*.1,.05,z+.85,.5,.55,.21);
      ball(eyes,light,x-.24,.35,z+1.02,.124,.11,.1);
      seam(head,hair,[[s*1.75,1.09,8.98],[s*3.32,1.88,8.59],[s*4.48,1.8,7.96],[s*5.73,1.42,6.66]],.19,.08);
      seam(head,tone(skin,.61),[[s*1.93,.06,8.94],[s*3.78,-.4,8.11],[s*5.7,.08,6.94]],.14,.08);
      seam(head,hair,[[s*1.27,browHeight-.64,9.74],[s*3.6,browHeight,8.96],[s*5.16,browHeight+.12,7.91],[s*6.74,browHeight-.59,6.07]],.32,.07);
      if(frail){
        for(let j=0;j<4;j++){
          const y=1.31-.67*j;
          seam(head,tone(skin,.43),[[s*5.43,y,7.54],[s*6.4,y-.49,6.72],[s*7.32,y-.7,5.47]],.13,.04);
          seam(head,tone(skin,.6),[[s*2.87,y-2,8.97],[s*4.2,y-2.31,8.58],[s*5.21,y-2.07,7.88]],.12,.06);
        }
        for(let j=0;j<6;j++)ball(head,tone(skin,.38),s*(3.5+random()*1.8),-.8-random()*3.6,8.58,.155,.15,.15);
      }
      if(age){
        seam(head,tone(skin,.58),[[s*1.9,-3.44,9.1],[s*3.45,-4.68,8.6],[s*4.1,-7.4,7.56]],.13,.07);
        for(let i=0;i<2;i++)seam(head,tone(skin,.68),[[s*1,5.4+i*1.16,9.49],[s*3,5.7+i*1.16,9.05],[s*5.3,5.1+i*1.16,7.7]],.09,.04);
      }
    }
    ball(head,lip,0,-5.91,9.22,2.88,.48,.53);
    for(const s of [-1,1]){
      seam(head,lip,[[0,-5.78,9.69],[s*.68,-5.54,9.73],[s*1.66,-5.8,9.46],[s*2.91,-6.03,8.97]],.17,.072);
      if(gear==='tilted_bun')ball(head,0x362117,s*6.43,-6,6.85,.18,.18,.15,null,6);
    }
    ball(jaw,0x200e11,0,-.02,.21,2.47,.43,.4);
    ball(jaw,tone(skin,.8),0,-.63,.07,2.37,.32,.53);
    if(gear==='peci'||gear==='towel'||gear==='cap'){
      for(const s of [-1,1])ball(head,0x281b19,1.64*s,-5.0,9.39,1.98,.61,.56,[0,s*.17,-s*.22]);
      if(gear==='peci')ball(head,0x453b34,0,-9,8.47,2.34,1.7,.75);
    }
    // Hair and cloth form an open, curved rim around the face. The lowest
    // rings sweep behind the ears so the model also works in profile.
    const headdress=veil?tone(cloth,1.24):binder?0xbbb7a3:hood?cloth:hair;
    const sweep = (p,a,n)=>{
      const rim=Math.max(0,cos(a)),k=Math.pow(rim,1.23);
      if(n<4){
        p.y+=k*([20,17,12,6][n]+(hood?.3:0));
        p.z+=rim*(hood?1.5:0);
      }
      p.y+=(hood?.46:.29)*sin(a*5);
      return .89+.08*sin(a*21+n*.26);
    };
    if(hood){
      loft(head,headdress,[[-13,11.8,10.3,-1],[-10.5,12,11.4,-.15],[-5,12,11.6,.2],
        [2,11.8,11.7,.1],[10,10.7,11.3,-.1],[14.3,6.83,8.94,-1.36],[16.8,1.45,3.4,-1.3],[16.9,.1,.1,-1.34]],32,sweep);
      for(const s of [-1,1]){
        seam(head,tone(headdress,.68),[[s*.1,7.7,12.4],[s*5.6,6.8,10.6],[s*8.6,3.8,7.3],
          [s*9.5,-3.9,6],[s*8.1,-10.3,6.4],[s*3.6,-15,8]],1.36);
        seam(head,headdress,[[s*8.1,5.8,8.5],[s*8.8,-2,7],[s*7.8,-9.5,8],[s*3.8,-14.1,9.8]],1.43);
      }
      if(veil||binder){
        loft(ribs,headdress,[[26,17,10,1],[34,21,13.8],[42,24,11.7],[48,18,11.3],
          [52,11,10.4],[54,9,9]],24,(p,a,n)=>{
          p.z+=cos(a)*2.15;p.y+=2.4*sin(a*2.4)-7*Math.max(0,cos(a-.4))*(1-n/5);return fold(p,a,n);
        });
        seam(ribs,tone(headdress,.65),[[-9,52,6],[-4,46,13],[6,40,13.7],[14.7,37,10]],.54,.12);
        if(veil)ball(ribs,0xc8904e,-8,44,13,1.5,1.5,.7);
      }
      if(binder){
        ball(head,headdress,0,16,0,4.3,3,3.6);
        for(const s of [-1,1])ball(head,headdress,s*3,19,0,2.8,5.8,2.8,[0,.2,-s*.53]);
        seam(head,0x635947,[[-4,16,1],[-2,15,3.4],[1,15,4],[4,16,2]],.6);
      }
    }else{
      loft(head,hair,[[-12,8.5,8,-2],[-10,9.9,10,-1],[-5,10,10,-.9],
        [2.2,10.4,10,-.2],[8,9.7,10.85,-.67],[11.5,8.1,9.67,-1.2],[14.8,5.6,7.82,-1.24],[15.94,1.1,2.87,-1.31],[16.04,.01,.01,-1.34]],32,sweep);
      if(gear==='long_hair'||gear==='tilted_bun'){
        if(gear==='tilted_bun'){
          ball(head,hair,5,10,-6,10.5,9,9,[.1,.32,-.43],16);
          rod(head,0xd6a95e,[1,5,2],[18,16,0],.4);
          for(let i=0;i<6;i++)ball(head,0xd0bf91,10+i*1.2,12+i*.83,3-i*.14,1.3,1.35,1.2);
        }
        const long=gear==='long_hair';
        for(const s of [-1,1]){
          const lock=bone(head,s*8,6,0);bangs.push({s,lock});
          for(let k=0;k<(compact?5:13);k++){
            const z=9-random()*18,x=s*(random()*3-1.3),end=long?28+random()*38:14+random()*16;
            const hue=tone(hair,.75+random()*.98);
            seam(lock,hue,[[0,2,z*.66],[x+s*1.35,-6,z],[x+s*.61,-16,z+.8],
              [x+s*3,-end*.72,z+5],[x+s*5,-end,z+10+random()*5]],.76+random()*.87,.06);
          }
        }
        for(let i=0;i<8;i++){
          const x=random()*12-6;
          seam(head,tone(hair,1.1+random()),[[x,10,7],[x+.63,6,10],[x+1.3,3,10.2],[x+1.6,-1-random()*7,11.6]],.17,.04);
        }
      }else if(!shoulders){
        for(let i=0;i<10;i++)ball(head,tone(hair,.65+random()),i*1.3-6,8+sin(i)*.6,6.55,2,2.7,2.5,[.1,.1,-.35]);
      }
    }
    if(shoulders){
      const shell=gear==='helmet'?0x295b3a:0x383c3b;
      loft(head,shell,[[-5,11.4,10.2,-1.6],[-4,12.5,12,-1.5],[4.4,12,12.7,-1],
        [9.2,11.7,12.6,-1],[13.7,9.2,10.5,-1],[17.2,5,6.7,-.8],[18,.1,.1]],32,(p,a,n)=>{
          if(n<3)p.y+=Math.max(0,cos(a))**.67*[12,12,5][n];
        });
      for(const s of [-1,1]){
        ball(head,black,s*10.6,-1,.2,2.88,6.84,6.53);
        ball(head,shell,s*11.2,2.1,1.7,2.94,6.46,6.88);
        ball(head,0x908776,s*13.7,3.5,3.32,.77,1.66,1.62);
        seam(head,black,[[s*11,-3,2],[s*7,-10,6],[0,-11,5.8]],.74);
        seam(head,0xabaea0,[[s*2,10,11.7],[s*5,10.7,11.14],[s*10,9.4,7.2],[s*11.8,9,.3]],.76);
      }
      ball(head,black,0,7.55,11,11,.73,4.6,[-.08,0,0],16);
      if(gear==='broken_helmet')seam(head,black,[[3,16,7],[6,12,9],[5,11,10.5],[7,8,10],[4,6,14]],.46,.17);
    }else if(gear==='cap'||gear==='peci'){
      const cap=gear==='cap';
      loft(head,cap?trim:0x1e191b,[[5,10.6,10.6],[6,10.8,11],[14,cap?8:10.85,cap?9:11],
        [15,cap?5:10.42,cap?6:10.64],[15.4,.05,.05]],24);
      loft(head,cap?0x6b706c:0x554532,[[6,10.9,11.1],[6.53,10.9,11.1]],24);
      if(cap)ball(head,trim,0,5.8,10,10,.61,6.7,[.12,0,0],16);
    }
    // Second expressions belong to the dead they were. The details only
    // appear once a clue or an attack has actually exposed the visitor.
    const apparition=bone(head),gullet=bone(apparition,0,-5.6,9.86);
    const part=c.role||id, muted=part==='g_nisan', granny=part==='g_nenek';
    const eyesClosed=binder||part==='g_kafan', petal=part==='g_melati';
    const cracked=part==='g_ojol_palsu', singer=part==='g_sinden', student=part==='g_gang';
    const throat=0x160d0e;
    // Keep the catchlights and their stare on a separate pivot so the
    // eyes stay on the player as the head snaps sideways.
    const stare=bone(apparition,0,.83,0);
    if(muted){
      // The mute one has the eroded blank face of a gravestone.
      loft(apparition,0x333437,[[-10,2.64,1.8,9],[-8,6.8,3,7.8],[-3,8.76,5.11,7.9],
        [1,8.91,4.96,7.8],[5,8.88,3.86,7.5],[8,7.12,3.34,7.7],[9,2.13,1.1,7.9]],30,
        (p,a,n)=>.64+.25*sin(13*a+n)*cos(n*2));
      for(let i=-3;i<=3;i++)seam(apparition,i%2?0x908d78:0x121212,[[i*1.93,4,11.86],[i*1.51,-1,12.88],[i*1.56,-7,11.22]],.18,.03);
      seam(apparition,black,[[2,6,11.87],[.75,2.5,12.96],[1.53,.83,13.34],[-1,-2.6,13.18],[-1.6,-5,12.46]],.4,.1);
    }else{
      for(const s of [-1,1]){
        ball(apparition,black,s*3.56,.76,8.04,granny?2.94:2.62,singer?1.49:1.96,1.52,[.1,s*.34,.1]);
        if(!eyesClosed && (!cracked||s>0)){
          const white=student||granny||singer;
          ball(stare,white?0xcdc4ad:0xffdb9a,s*3.34,-.14,9.54,white?1.55:.36,white?.87:.39,white?.64:.3,[.13,s*.35,singer?s*.33:0],14);
          if(student)ball(stare,black,s*3.28,-.85,10.23,.46,.42,.15);
          if(!compact){
            if(!white)ball(stare,black,s*3.38,-.21,9.82,.117,.23,.08,null,7);
            ball(stare,0xffefd2,s*3.34-.11,.006,white?10.15:9.85,.079,.089,.06,null,6);
            // Damp eyelid and fine veins leading down into the trough.
            const rim=tone(skin,.43);
            seam(apparition,rim,[[s*1.29,-.33,9.68],[s*2.57,-1.1,9.46],[s*4.2,-1.26,8.88],
              [s*5.5,-.89,7.9],[s*6.23,-.27,6.97]],.22,.08);
            for(let k=0;k<4;k++){
              const y=1.16-k*.79,tip=y+.88*cos(k*2.7+s);
              seam(apparition,k%2?scar:rim,[[s*5.05,y,8.09],[s*5.73,y+.29,7.65],
                [s*6.24,tip-.15,6.97],[s*7.1,tip+s*.27,5.63]],.095,.028);
            }
          }
        }
        const streaks=granny?7:singer?2:4;
        for(let i=0;i<streaks;i++){
          const x=2.15+i*2.91/streaks;
          const tail=-3-random()*(singer?1:5),drip=.42*sin(1.6*i+5*s);
          seam(apparition,i%2?scar:black,[[s*x,.54,9.29-i*.16],[s*(x+.15),-1.3,9.53-i*.18],
            [s*(x+drip),-2.65,9.62-i*.22],[s*(x+(granny?2.18:.05)+drip),tail,9.22-i*.33]],granny?.13:.19,.028);
        }
        if(singer||petal){
          for(let i=0;i<6;i++){
            const x=s*(3.8+i*.74), y=-5.12+i*.68,z=8.8-i*.63;
            seam(apparition,0x560d13,[[x-s*.79,y-.61,z+.65],[x,y,z]],.42,.21);
            if(singer)rod(apparition,0xdf9b60,[x,y-.84,z+.18],[x,y+.53,z+.32],.13);
          }
        }
        if(petal||singer){
          const count=petal?6:3;
          for(let k=0;k<count;k++){
            const x=s*(6+random()*2.45),y=1-k*2.74,z=6.67+random()*1.3;
            for(let j=0;j<5;j++){
              const a=j*tau/5;
              ball(apparition,petal?0xcfc0a2:0xaa6d33,x+sin(a)*.8,y+cos(a)*.8,z,.51,.93,.43,[0,0,-a],6);
            }
            ball(apparition,0x7d4925,x,y,z+.35,.5,.53,.26);
          }
        }
      }
      if(eyesClosed) {
        loft(apparition,0xaca084,[[-1.78,10,11.1],[.3,10.1,11.62],[.9,10.27,11.4],[3.22,10.31,11.82]],24,(p,a,n)=>{
          p.y+=.97*sin(a)+.3*sin(6*a);return .67+.19*sin(9*a+n);
        });
        for(let i=0;i<3;i++)seam(apparition,0x695e48,[[-9,i*.86,5.61],[-5,i*.68-1,10],[.6,i*.8-.42,11.64],[6,i*.73+.33,9.96],[9,i*.76+.7,5]],.19);
      }
      if(cracked){
        for(let i=0;i<9;i++){
          const x=-3.55+random()*2,z=9.58+random()*.96,y=.5+random()*1.6;
          seam(apparition,i%2?black:0x936550,[[x,y,z],[x+random()*3-1.4,3.5+i*.25,10.26],
            [x+random()*3-1.5,6+random()*4,11.55]],.33,.11);
        }
      }
      if(student){
        for(let i=-4;i<=4;i++)seam(apparition,i%2?0x866d4c:0x2e1817,[[i*.78,-4.8,9.58],[i*.9,-6,10.19],[i*.83+.28,-7.35,9.5]],.24);
        for(let i=0;i<3;i++)seam(apparition,0x361f17,[[1.9+i*.93,5.38,9.74],[2.12+i*.9,4.42,9.94],[2.31+i*.86,3.67,9.57]],.15);
      }else{
        const jawWidth=singer?4.2:granny?3.28:3.19;
        const cw=jawWidth;
        const depths=[[-7.09,.31,.43,.12],[-6.6,.71,.74,.39],[-5.79,.83,.91,.42],
          [-4.05,.96,.99,.53],[-2.2,1.02,1,.49],[-.43,.98,.87,.44],[.86,.77,.83,.26],[1.32,.14,.28,.16]];
        loft(gullet,0x411b19,depths.map(([y,w,d,z])=>[y,(cw+.43)*w,d,z]),20);
        loft(gullet,throat,depths.map(([y,w,d,z])=>[y,cw*w,d,z+.28]),20);
        for(const s of [-1,1]){
          const arch=[[s*.18,.86,1.19],[s*1.54,.8,1.12],[s*cw*.87,-.28,1.34],[s*(cw+.24),-2.13,1.06],
            [s*cw*.97,-4.39,1.26],[s*cw*.67,-6.28,1.14],[s*.05,-6.96,1.02]];
          seam(gullet,tone(skin,.35),arch,.25,.13);
          if(!compact)seam(gullet,0x8a6651,[[s*.49,-6.82,1.23],[s*cw*.66,-6.05,1.39],[s*cw*.88,-4.94,1.49]],.067,.024);
        }
        // Tapered and chipped incisors sit on two curved arcs. The older
        // woman keeps the gap in the upper jaw even when it opens fully.
        for(let i=-3;i<4;i++) {
          const bend=Math.abs(i),x=i*(cw-.43)/3,z=1.87-bend*bend*.048;
          if(!granny||i===-3||i===1||i===3){
            const end=-.47-random()*.6-(bend===2?.43:0),lean=.08*sin(i*4.2);
            loft(gullet,i%2?0xb29b7a:0xd1bd96,[[end,.12,.11,z+.05,x+lean,.69],
              [end+.21,.29,.19,z+.05,x+lean],[.11-bend*.18,.39,.27,z,x],
              [.75-bend*.21,.32,.24,z-.1,x,.48]],compact?5:8);
          }
          if(!granny||i===-2||i===3){
            const end=-5.04+random()*.69;
            loft(gullet,0x938062,[[-6.03+bend*.18,.22,.27,z-.2,x*.85,.46],[-5.55+bend*.15,.36,.22,z-.05,x*.85],
              [end-.17,.25,.21,z,x*.88],[end,.12,.14,z+.06,x*.88,.8]],compact?5:8);
          }
        }
      }
    }
    apparition.visible=false;
    // Shoulder, elbow and wrist are distinct pivots. Knuckles form a
    // separate fan so the hand can curl while the forearm stays still.
    const feet=c.feetType||'sneakers',wrap=feet==='shroud',float=feet==='floating';
    const reversed=feet==='reversed',bare=float||reversed&&id!=='g_gang',slip=feet.startsWith('sandals');
    const soles={sneakers:0x645949,boots:0x282123,flats:0xb4ad9f,reversed:0x3e2920,
      sandals_brown:0x874b2d,sandals_red:0xa7322a,sandals_blue:0x354c89};
    for(const s of [-1,1]){
      const upper=bone(chest,20.6*s,41,.24),lower=bone(upper,0,-28,0);
      const hand=bone(lower,0,-25,0),fingers=bone(hand,0,-7,0);
      arms.push({s,upper,lower,hand,fingers});
      loft(upper,cloth,[[-32,4.31,4.46],[-29,5.27,5.8,0,0,.65],[-25,5.93,6.28],[-23,5.02,5.66,0,0,.78],
        [-21,5.88,6.46],[-19,5.51,6.34],[-10,6.41,7.3],[-3,7.31,7.74],[2,6.83,7.16],[5,4.65,5.8,-.41,-s*1.54],
        [6.35,1.1,1.4,-.42,-s*3.58],[6.4,0,0,-.36,-s*4]],compact?12:18,fold);
      if(shoulders||gear==='cap')loft(upper,trim,[[-14,6.44,7.33],[-10,6.59,7.58]],14,fold);
      const rolled=gear==='towel'||gear==='cap'||gear==='peci', hem=rolled?-9:-22;
      loft(lower,skin,[[-27,2.5,2.7],[-21,2.9,2.97],[-13,4.24,4.14],[-8,4.4,4.7],[0,4.17,4.37]],10);
      loft(lower,cloth,[[hem,3.81,4.52],[hem+1,4,4.59],[hem+2,4.3,5.2],[hem+4,5,5.4],
        [hem*.47,4.96,5.62],[-2,5.36,6.01],[.5,5.18,5.71],[3,4.27,4.8]],compact?12:18,fold);
      loft(lower,trim,[[hem-.42,3.82,4.5],[hem+1.51,4.58,5.03]],14);
      if(!compact){
        loft(lower,cord,[[hem+1.44,4.68,5.28],[hem+2.27,4.86,5.5]],14);
        if(rolled||tailored)ball(lower,metal,1.46*s,hem+.53,4.73,.52,.47,.36,null,6);
        if(lace){
          loft(lower,lapel,[[hem+2.9,5.22,5.68],[hem+3.77,5.49,5.82]],16,fold);
          for(let j=0;j<7;j++){
            const a=(j-3)*.43;
            ball(lower,j%2?metal:lapel,4.68*sin(a),hem+.6,5.25*cos(a),.41,.77,.45,null,6);
          }
        }
      }
      if(s<0 && rolled) {
        loft(lower,black,[[-23,3.37,3.33],[-20,3.46,3.56]],12);
        box(lower,0x736659,-1.2,-21.5,3.35,3.6,3.7,.96,[0,-.32,0]);
        box(lower,black,-1.2,-21.5,3.7,2.95,2.9,.64,[0,-.32,0]);
      }
      loft(hand,skin,[[-9,.4,1],[-8,2.1,3.52],[-5,2.4,4.12],[-1,2.33,3.36],[2,2.21,2.64]],10);
      rod(hand,skin,[-s,-2,2.87],[-s*2,-6.8,5.56],1.55,1.1);
      rod(hand,skin,[-s*2,-6.8,5.56],[-s*2.7,-9,5.4],1.2,.69);
      for(let i=0;i<4;i++){
        const dz=i*1.78-2.73,len=[5.1,6.4,7.16,6.45][i]*(c.isGhost?1.12:1);
        const tip=c.isGhost?0x32201a:tone(skin,.8);
        rod(fingers,skin,[0,0,dz],[-s*.55,-len*.58,dz*1.15],1.04,.83);
        rod(fingers,skin,[-s*.55,-len*.58,dz*1.15],[-s*1.52,-len,dz*1.19],.83,.67);
        ball(fingers,tip,-s*1.09,-len+.73,dz*1.19,.52,1,.58);
      }
      if(wrap||c.seated)continue;
      const thigh=bone(pelvis,9.43*s,0,0), shin=bone(thigh,0,-40,0), foot=bone(shin,0,-42,0);
      legs.push({s,thigh,shin,foot});
      loft(thigh,pants,[[-44,5.77,6.64],[-41,7.2,7.07,.6],[-32,7.6,8],[-19,8.5,9.52],[-3,9.45,10.61],[4,8.24,8.85]],14,fold);
      loft(shin,pants,[[-36,6.1,6.87],[-35,7,7.25],[-33,6.43,7],[-29,5.64,6.46],[-27,6.33,6.74],[-16,6.85,7.03,-1.6],
        [-8,6.85,7.64,-1],[-5,6.36,7.51],[0,7.2,7.53],[4,6.28,6.9]],14,fold);
      loft(shin,tone(pants,1.4),[[-36.1,6.54,7.16],[-35.55,6.76,7.38]],14);
      const flesh=bare?0xa99a85:skin,shoe=id==='h_ronda'?0x241f1a:soles[feet]||0x59443b;
      loft(shin,flesh,[[-43,3.85,4.35],[-36,3.43,3.69],[-33,3.85,4.12]],14);
      if(reversed)foot.rotation.y=Math.PI;
      if(!bare){
        loft(foot,0x1a1615,[[-7,.1,.1,5],[-6.91,5.3,13.46,5],[-5.32,5.59,13.9,5],[-4.27,5.32,13.9,5],[-4.26,1,1,5]],16);
        loft(foot,feet==='sneakers'?0xaea795:shoe,[[-5.62,5.68,14,5],[-4.19,5.69,14.2,5],[-4.13,.05,1,5]],16);
      }
      if(bare||slip){
        const lift=bare?0:2.56;
        ball(foot,flesh,0,-3.49+lift,3.42,4.51,3.58,10.5,[.12,0,0],16);
        for(let k=0;k<5;k++) {
          const x=s*(-3.24+k*1.69),z=14.4-k*.49;
          ball(foot,flesh,x,lift-5.36,z,1.27-.095*k,1.58-k*.12,2.87-k*.15);
          ball(foot,tone(flesh,.62),x,lift-4.28,z+1.61,.77-.06*k,.36,.85);
        }
        if(slip&&(gear==='towel'||gear==='kerudung')){
          for(let i=0;i<7;i++)seam(foot,tone(shoe,.88+i*.03),[[-5.19,-4,7+i],
            [-4,1.73,7+i],[0,2.7,7+i],[4,1.73,7+i],[5.19,-4,7+i]],.84);
        }else if(slip){
          for(const j of [-1,1])seam(foot,shoe,[[5.42*j,-4.3,4.8],[4.58*j,1.5,7],
            [-s*.94,1.7,10.9],[-s*.94,-1.72,13.3]],.9);
        }
        if(reversed)for(let k=0;k<4;k++)seam(foot,0x4b2117,[[-2+k,-2,-5.8],[-2.7+k,1,-4],[-1.6+k,5,-3.59]],.26,.09);
      }else{
        const boots=feet==='boots';
        if(reversed) {
          for(let i=0;i<4;i++)rod(foot,0x120e0c,[-4.52+i*2,-3.8,-6.87],[i*2-2,.42,-5.13],.7,.21);
        }
        loft(foot,shoe,[[-5,5.38,13.8,5],[-3,5.58,13.71,5],[.6,5.47,11.8,3.9],[3,4.67,6.4],
          [boots?13:5,boots?5.7:4.46,boots?6.34:5.1],[boots?13.12:5.16,2,2]],16);
        if(feet!=='flats'){
          for(let i=0;i<4;i++) {
            const y=.98+i*.69,z=13.3-i*1.83;
            seam(foot,boots?0x896646:0xd5c5ae,[[-3.22,y-.16,z-.54],[.35,y+.68,z],[3.16,y-.32,z-1.2]],.34);
          }
          if(boots)loft(foot,black,[[11,6.75,7.4],[13.85,6.66,7.27]],16);
        }else ball(foot,trim,0,.93,12.2,2.47,1.1,1.21);
      }
    }
    if(gear==='peci'&&!wrap&&!c.seated) {
      loft(pelvis,0x463a2c,[[-70,20,13],[-66,22,13.3],[-47,22,14],[-21,22.54,14],[1,19,12]],30,fold);
      for(let i=0;i<6;i++){
        const y=-69+i*3.4;
        loft(pelvis,i%2?0x807456:0x28221b,[[y,22.4,14.7],[y+1.6,22.44,14.7]],30,fold);
      }
    }
    if(wrap&&!c.seated) {
      const linen=0xa69b87;
      loft(pelvis,linen,[[-88,.1,.1],[-87,6,11,4,0,.27],[-81,10.5,12,5,0,.54],[-77,9,8,0,0,.6],[-72,8,7],
        [-68,10.67,9],[-53,12.2,10],[-43,13,11],[-40,11,8],[-36,13.41,11],[-13,17,12],[3,16,11]],24,fold);
      for(let i=0;i<3;i++){
        const y=[-73,-41,-18][i],w=[9.5,13.56,17.5][i],d=[8.3,10.6,12.58][i];
        loft(pelvis,tone(linen,.54),[[y-1.5,w,d],[y,w+.29,d+.68],[y+2,w,d]],24,fold);
        for(let k=-1;k<2;k+=2)ball(pelvis,linen,k*3,y,d,4,1.94,2.5,[0,0,k*.39]);
        seam(pelvis,linen,[[1,y,d+1],[4,y-5,d+3],[4,y-11,d+4]],1.23,.23);
      }
    }
    const triangles=finish(), phase=random()*tau, cant=(random()-.5)*.12;
    const frown=.035+random()*.1, manner=.85+random()*.3;
    // Stride phase comes from distance travelled. A reverse, a dropped frame
    // and a pause cannot cause further steps while the sole is on the ground.
    function update(time,o={}){
      const t=o.still?0:time, idle=o.still?0:1, cycle=phase+t*manner;
      const walk=clamp(o.walk||0)*idle, step=(o.distance||0)*tau/1.34;
      const scare=clamp(o.scare||0), reveal=clamp(o.expose||0), manifest=Math.max(reveal,scare);
      const breath=sin(cycle*2.14)*idle, drift=sin(cycle*.93)*idle;
      const look=clamp(o.look||0,-1,1), nod=clamp(o.nod||0,-1,1);
      const startle=clamp(o.flinch||0), wait=clamp(o.wait||0), offer=clamp(o.offer||0);
      const talk=clamp(o.talk||0), stalk=clamp(o.stalk||0);
      const floating=float||wrap, stride=floating?0:walk;
      const bob=walk*(floating?(wrap?Math.abs(sin(step*.5))*14:1.6*sin(step*.5)):2.63*(1-cos(2*step)));
      pelvis.position.y=89+(float?15+idle*sin(cycle*2.07)*2.45:0)+bob+breath*.31-3.2*startle;
      pelvis.position.x=stride*sin(step)*1.85+drift*.73;
      pelvis.rotation.y=-stride*sin(step)*.14;
      const crook=granny?.29:muted?-.06:eyesClosed?.08:student?.18:0;
      chest.rotation.set(.035+(frail?.165:0)+manifest*crook+.064*walk+.11*wait+.044*breath-.25*startle+.21*scare+.1*stalk,
        stride*sin(step)*.24+drift*.046,-.022*drift-.044*stride*sin(step)-cant*.51);
      ribs.scale.set(1+breath*.008,1+breath*.005,1+breath*.025);
      if(token){
        token.rotation.z=idle*(.024*drift+stride*.18*sin(step+.69)-.22*startle+.075*manifest*sin(5*cycle));
        token.rotation.x=idle*(-.056+.032*breath-.16*walk-.19*startle);
      }
      neck.rotation.x=-chest.rotation.x*.55+manifest*.12;
      neck.position.z=-.2+stalk*8+manifest*4;
      const answer=talk*sin(cycle*8)*.048;
      const twist=muted?0:granny?-.44:eyesClosed?.065:singer?-.68:student?.74:cracked?-.27:.33;
      const snap=idle*(muted?0:student?.23:.13)*manifest*Math.max(0,sin(cycle*3.2))**14*sin(t*53);
      head.rotation.set(frown+answer+nod*.44+breath*.03-.12*stalk-.19*scare+snap,
        look*.56+drift*.092*(1-manifest)+snap*.61+manifest*(student?.31:cracked?-.32:singer?.19:0),
        cant+drift*.038+manifest*twist+startle*.16+snap);
      const blink=1-Math.pow(Math.max(0,cos(cycle*1.72)),245)*.96*idle;
      eyes.scale.y=manifest?.98:blink;
      eyes.position.x=look*.25;
      jaw.scale.y=1+talk*(.21+Math.abs(sin(cycle*13))*.76);
      jaw.position.y=-6-talk*(.18+Math.abs(sin(cycle*13))*.44);
      apparition.visible=manifest>.03;
      stare.position.x=clamp(-head.rotation.y*1.06,-.52,.52);
      stare.position.y=.87+clamp(.82*head.rotation.x,-.22,.23);
      stare.rotation.z=-head.rotation.z*.04;
      gullet.rotation.y=idle*manifest*.049*sin(cycle*6.27);
      gullet.position.x=manifest*(singer?.44:petal?-.21:0)+idle*snap*.45;
      gullet.scale.y=.16+manifest*((singer?.18:eyesClosed?1.29:petal?.86:.74)+sin(cycle*7.5)*.093);
      for(const {lock,s} of bangs){
        lock.rotation.x=-.06+walk*sin(step)*.08-drift*.073-.31*manifest-.31*startle;
        lock.rotation.z=-head.rotation.z*.49+s*(manifest*.14+.045*breath);
      }
      for(const {s,upper,lower,hand,fingers} of arms){
        const swing=s*sin(step)*stride,reach=eyesClosed?0:s===1?offer:.1*offer;
        const elbow=eyesClosed?0:manifest*(s>0?1:.62)+scare*.45;
        upper.rotation.set(.054+.39*swing+.02*s*drift-.64*reach-1.03*elbow-.61*startle,0,
          s*(.124+.03*breath+.24*startle+.16*manifest));
        lower.rotation.set(-.23-Math.max(0,-swing*.38)-.82*reach-.54*elbow-.87*startle-.09*wait,
          s*reach*.8,-s*(.11+reach*.58+manifest*.21));
        hand.rotation.set(-.08+startle*.33+reach*.59+elbow*.26,s*elbow*.88,-s*(.055+reach*.43));
        fingers.rotation.z=-s*(.22+.06*breath+reach*.17+elbow*.31+.43*startle);
      }
      for(const {s,thigh,shin,foot} of legs){
        const swing=s*sin(step),knee=stride*.66*Math.max(0,s*cos(step));
        thigh.rotation.set(-stride*.45*swing-knee*.56-(float?.17:0),0,s*(.032+startle*.11));
        shin.rotation.x=knee+(float?.28:0);
        foot.rotation.set(-thigh.rotation.x-shin.rotation.x+(float?.37:0)+(reversed?.13:0),
          (reversed?Math.PI:0)+s*.093,0);
      }
    }
    update(0,{still:true});
    return {root,head,arms,legs,height,triangles,update,dispose(){global.NightStage.disposeScene(root);root.removeFromParent()}};
  }
  global.NightVisitors=Object.freeze({make:visitor,geometry});
})(window);
