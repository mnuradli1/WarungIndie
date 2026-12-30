/* A cutaway of the 1942 fortifications. World X/Z always matches the game's
   collision and acoustic ray coordinates, even during a gyro pan. */
(function (W) {
  'use strict';
  if (!W.NightStage || !W.NightTunnels) return;
  W.GemaStage=W.NightStage.create({build});

  function build(api) {
    const k=W.NightTunnels.forge(api);
    const {T,scene,renderer,box,pane,mesh,group,rod,link,wire,oval,finish,unlit,
      texture,pack,pool,glow,random,clamp}=k;
    const {sin,cos,PI}=Math;
    const project=k.chart(),r=random(1942);
    const fort=group(scene),claws=[],ripples=[],phones=[],vents=[];
    const concrete=finish('#76858a','plaster',1942,2,1);
    const plinth=finish('#4f6165','plaster',71,2,1);
    const enamel=finish('#6e7a69','steel',248);
    const rusty=finish('#97543a','steel',178);
    const aqua=finish('#5a8a88','steel',16);
    const steel=finish('#9b866d','steel',45);
    const amber='#fab56c',beige='#a49779',dark='#2e383a',iron='#404744';
    scene.background=new T.Color('#030608');
    k.air('#bfdef1','#ba8d71',1.06);
    k.key('#d4f9f8',1.7,-130,300,-34);
    k.key('#ffb175',.54,220,72,58);
    const point=k.lamp('#9af5ff',17500,0,108,0,375,2);
    const contact=k.lamp('#ef4138',2300,0,68,0,160,2);
    const film=k.glass(220,440,[
      'uniform vec2 aim;uniform vec2 extent;uniform float ghost;',
      'void coat(inout vec4 ink,vec2 uv,vec2 film){',
      'vec2 d=vec2(uv.x,1.-uv.y)*extent-aim;',
      'float radius=length(d);',
      'float rad=abs(mod(radius+37.3333,74.66667)-37.3333);',
      'float line=(1.-smoothstep(.21,.81,rad))*.16;',
      'float angle=atan(d.y,d.x);',
      'float wave=cos(angle-tick*.76);',
      'float compass=(1.-smoothstep(.1,.93,abs(radius-102.)))*.19;',
      'float tickMark=step(.94,cos(angle*72.))*step(abs(radius-102.),2.5+2.5*step(.93,cos(angle*12.)));',
      'float stroke=(line+compass+tickMark*.13+pow(max(0.,wave),90.)*.081)*(1.-smoothstep(104.,426.,radius));',
      'float glow=.054*(1.-smoothstep(16.,271.,radius));',
      'vec3 hue=mix(vec3(.26,.62,.63),vec3(.65,.16,.09),ghost*.59);',
      'float scan=step(1.,mod(gl_FragCoord.y,3.))*.016;',
      'ink.rgb+=hue*(stroke+glow+scan*.41)*(1.-ink.a)/max(.36,ink.a);',
      'ink.a+=min(.13,stroke+glow)*(1.-ink.a);',
      '}'
    ].join('\n'),{aim:{value:new T.Vector2()},extent:{value:new T.Vector2()},ghost:{value:0}});
    let echo;
    const uniforms={mask:{value:null},outline:{value:null},time:{value:0}};
    // Distance to the four faces of each collider, in world units. Raising
    // a hit into relief never paints the walkable floor behind that wall.
    function wallOutline(walls){
      const bands=new Uint8Array(480*480*4);
      for(const q of walls){
        const x0=Math.ceil((q.x-1)/2),z0=Math.ceil((q.y-1)/2);
        for(let z=z0;z<480&&2*z+1<q.y+q.h;z++)for(let x=x0;x<480&&2*x+1<q.x+q.w;x++){
          const i=(z*480+x)*4,dx=x*2+1-q.x,dz=z*2+1-q.y;
          bands[i]=Math.min(255,dx+2);
          bands[i+1]=Math.min(255,q.w-dx+2);
          bands[i+2]=Math.min(255,dz+2);
          bands[i+3]=Math.min(255,q.h-dz+2);
        }
      }
      const plan=new T.DataTexture(bands,480,480);
      plan.needsUpdate=true;
      return plan;
    }
    // Only a ray that hits the game mask may reveal a physical surface.
    // Sample the wall at its foot, not where its raised crown projects on
    // screen. No blur or neighbourhood lookup through concrete.
    function hear(material) {
      const shader=(program)=>{
        program.uniforms.sweepMask=uniforms.mask;
        program.uniforms.edges=uniforms.outline;
        program.uniforms.pingTime=uniforms.time;
        program.vertexShader='varying vec3 anchor;\n'+program.vertexShader.replace('#include <project_vertex>',[
          '#include <project_vertex>',
          'vec4 physical=vec4(transformed,1.);',
          '#ifdef USE_INSTANCING','physical=instanceMatrix*physical;','#endif',
          'anchor=(modelMatrix*physical).xyz;'
        ].join('\n'));
        program.fragmentShader='uniform sampler2D sweepMask,edges;uniform float pingTime;varying vec3 anchor;\n'+program.fragmentShader.replace('#include <colorspace_fragment>',[
          '#include <colorspace_fragment>',
          'vec2 pos=anchor.xz/960.;',
          'float ping=texture2D(sweepMask,vec2(pos.x,1.-pos.y)).a;',
          'if(anchor.y>.25){',
          '  vec4 edge=texture2D(edges,pos)*255.;',
          '  vec2 xy=vec2(pos.x,1.-pos.y);',
          '  float h=0.;',
          '  if(edge.r>0. && edge.r<44.)h=max(h,texture2D(sweepMask,xy-vec2(edge.r/960.,0.)).a);',
          '  if(edge.g>0. && edge.g<44.)h=max(h,texture2D(sweepMask,xy+vec2(edge.g/960.,0.)).a);',
          '  if(edge.b>0. && edge.b<44.)h=max(h,texture2D(sweepMask,xy+vec2(0.,edge.b/960.)).a);',
          '  if(edge.a>0. && edge.a<44.)h=max(h,texture2D(sweepMask,xy-vec2(0.,edge.a/960.)).a);',
          '  ping=max(ping,h*.89);',
          '}',
          'if(ping<.006)discard;',
          'float exposure=min(1.,pow(ping,.77)*1.18);',
          'float band=1.-smoothstep(0.,17.,abs(mod(anchor.z-pingTime*63.+164.,328.)-164.));',
          'vec3 lit=gl_FragColor.rgb*vec3(.84,1.04,1.02)+vec3(.122,.212,.218)*(band*.42+ping*.52);',
          'gl_FragColor.rgb=mix(vec3(.012,.024,.031),lit,exposure);'
        ].join('\n'));
      };
      material.onBeforeCompile=shader;
      material.customProgramCacheKey=()=> 'fort-mask-v1';
    }
    function wall(q,id) {
      const {x,y,w,h}=q;
      const obj=group(fort,x+w*.5,0,y+h*.5);
      if(w<h)obj.rotation.y=PI/2;
      const span=Math.max(w,h),depth=Math.min(w,h);
      // Generator No. 2, the cell bars, field crates, a rusted camp bed.
      if(q.kind==='iron'){
        box(obj,dark,0,1.2,0,span,2.4,depth);
        if(x===745){
          box(obj,enamel,0,8,0,span-4,14,depth-5);
          for(const s of [-1,1]){
            rod(obj,iron,s*26,17,0,12,27,12,16);
            rod(obj,steel,s*26,30,0,10,2,10,16);
            for(let i=-1;i<=1;i++)box(obj,dark,s*26+i*4,31.12,0,2,.6,14);
          }
          box(obj,rusty,0,23,0,27,20,38);
          for(let i=-4;i<=4;i++)box(obj,iron,i*2.8,34,0,1.5,3,29);
          box(obj,dark,0,16,23,36,12,8);
          for(let i=-1;i<=1;i++)oval(obj,i?'#a23423':amber,i*7,22,23,2,1,2,true);
        }else if(x===158){
          for(let i=-5;i<=5;i++)rod(obj,iron,i*9,20,0,1.64,41);
          for(let i=0;i<3;i++)box(obj,steel,0,4+i*17,0,span,4,4);
          box(obj,rusty,-25,16,0,16,12,7);
          oval(obj,dark,-25,18,4,1.6,3,1.5,true);
        }else if(x===695){
          box(obj,iron,0,11,0,span,3,depth);
          box(obj,'#868375',0,14,0,span-6,4,depth-4);
          box(obj,'#b5b09b',-43,18,0,17,6,18).rotation.y=-.1;
          for(let s of [-1,1])for(let d of [-1,1])rod(obj,rusty,s*(span*.5-2),10,d*(depth*.5-2),1.6,20);
          for(let i=-1;i<=2;i++)box(obj,'#424d49',i*13,17,0,12.75,3.7,depth-1).rotation.z=i*.019;
        }else {
          box(obj,rusty,0,9,0,span-2,17,depth-2);
          for(let n=-1;n<=1;n++)box(obj,iron,n*(span*.38),11,0,4,21,depth);
          for(let i=-2;i<=2;i++)box(obj,'#6a503c',0,18,i*6,span-2,2,5.8);
          box(obj,'#b9af8d',0,19.5,0,13,1,8);
        }
        return;
      }
      const height=id<4?45:span<54?25:32;
      box(obj,plinth,0,2.9,0,span,5.8,depth);
      box(obj,concrete,0,height/2,0,span,height,depth-.45);
      box(obj,plinth,0,height-1.4,0,span-1,1.9,depth+1);
      for(const side of [-1,1]){
        box(obj,'#a2b8b9',0,height,side*(depth*.5-.27),span,1.4,.8);
        const z=side*(depth*.5+.25);
        if(span>76){
          for(let x=-span*.5+18;x<span*.5;x+=36){
            box(obj,'#4c5655',x,height*.5,z,1.48,height,.91);
            box(obj,'#87867e',x-1.5,height*.5,z,1,height,.8);
            for(const t of [7,height-7])oval(obj,iron,x,t,z+side*.4,1.25,1.25,.91,true);
          }
          // Damp pipe runs and clamp brackets follow each uninterrupted span.
          for(let i=0;i<2;i++){
            const d=side*(depth*.5+1.86);
            rod(obj,i?iron:rusty,0,height*.57+i*4.2,d,i?1.12:1.76,span-3).rotation.z=PI/2;
            for(let x=-span*.5+9;x<span*.5;x+=50)box(obj,steel,x,height*.57+i*4.2,d,2.3,4.2,3.9);
          }
        }else if(span<54){
          for(let i=-1;i<=1;i++)box(obj,'#2a3232',i*7,13,z,3,12,1);
        }
      }
      if(span<54){
        box(obj,'#556064',0,height,0,span-4,1,depth-4);
        for(let i=-2;i<=2;i++)box(obj,iron,i*5,height+2,0,2.45,3,depth-8);
      }
    }
    function drain(x,z){
      const p=group(fort,x,0,z);
      box(p,'#071010',0,.22,0,38,.44,34);
      for(let i=-3;i<=3;i++)box(p,iron,i*5,1.3,0,2.7,2.2,32);
      for(let s of [-1,1]){
        box(p,rusty,0,1.8,s*15,38,2.8,4);
        for(let u of [-1,1])rod(p,steel,u*16,3.5,s*15,1.26,1);
      }
      for(let i=-2;i<=1;i++){
        const digit=group(fort,i*5+x+2.5,2,z+6);
        link(digit,'#9a9583',[0,0,0],[0,4,-8],1.18,.98);
        link(digit,'#b7a488',[0,4,-8],[-1,3,-13],1.04,.75);
        oval(digit,'#dbd8ae',-.9,3.8,-12,.62,.49,1.26,true);
        claws.push(digit);
      }
      // A basket strainer keeps turning while the pump is running.
      const fan=group(fort,x+33,1.3,z-9);
      rod(fan,iron,0,.5,0,10,1);
      rod(fan,rusty,0,2,0,3,3);
      for(let j=0;j<5;j++){
        const v=group(fan);v.rotation.y=j*PI*.4;
        box(v,aqua,5,2,0,8,1.55,3.3).rotation.x=.28;
      }
      pack(fan);vents.push(fan);
    }
    function phone(x,z){
      const p=group(fort,x,.57,z);
      box(p,dark,0,2.2,0,26,5.2,21);
      box(p,enamel,0,4.44,0,24.5,3.21,19.25);
      rod(p,beige,0,6.72,1,5.8,1.33);
      for(let i=0;i<9;i++)rod(p,dark,sin(i*.698)*4,7.5,cos(i*.698)*4+1,1.05,1.1);
      for(const side of [-1,1])rod(p,iron,side*8,8,-6,3.61,5.7);
      box(p,'#101617',0,9.45,-6,16,3.3,4.8);
      wire(p,'#463931',[[-9,6,-6],[-15,2,5],[-22,1,12],[-9,1,14],[-8,2,9]],1.05);
      const light=unlit(amber);
      rod(p,light,9,7,6,1.61,1.94);
      phones.push(light);
    }
    function terrain(d){
      const ground=texture(d.floor);
      pane(fort,unlit('#efffff',{map:ground}),480,0,480,960,960).rotation.x=-PI/2;
      echo=texture(d.mask,1,1,true);echo.colorSpace=T.NoColorSpace;
      uniforms.mask.value=echo;
      uniforms.outline.value=wallOutline(d.walls);
      d.walls.forEach(wall);
      // The old boot trail passes through all three of these drains.
      for(const [x,z] of [[140,810],[492,465],[780,540]])drain(x,z);
      for(let line=0;line<3;line++) {
        const x=44+line*7;
        wire(fort,line===2?rusty:iron,[[x,3,33],[x,3,681],[x,3,741],[115,3,802+line*4],[77,3,852],[77+line,3,919]],line?1.58:2.86,45);
      }
      for(const [x,z] of [[81,739],[175,472],[430,798],[495,235],[805,552]])phone(x,z);
      for(const site of d.drips){
        const ripple=mesh(fort,new T.RingGeometry(.94,1,30),unlit('#7cc6da'),site.x,.29,site.y);
        ripple.rotation.x=-PI/2;ripples.push([ripple,site]);
      }
      // Rubble follows only the perimeter. Never obstruct a doorway with
      // extra scenery whose shape is absent from the collision geometry.
      for(let i=0;i<210;i++){
        let x=31+r()*890,z=29+r()**3*20;
        if(i%2===0)z=960-z;
        if(i%3===1)[x,z]=[z,x];
        const chip=box(fort,i%3===0?'#7a6955':'#718080',x,r(),z,r()*6+1,r()*4+1,r()*4+1);
        chip.rotation.set(r()*.6,r()*PI,r()*.8);
      }
      // Animate only local transforms. No live child is baked into the batch.
      fort.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.parent!==fort)o.userData.dynamic=claws.includes(o.parent)||vents.includes(o.parent)});
      ripples.forEach(([o])=>o.userData.dynamic=true);
      pack(fort);
      const originals=new Map();
      fort.traverse(o=>{
        if(!o.isMesh)return;
        if(!originals.has(o.material)){
          let m=o.material.clone();hear(m);originals.set(o.material,m);
        }
        o.material=originals.get(o.material);
      });
      for(let i=0;i<phones.length;i++)phones[i]=originals.get(phones[i]);
    }

    // A surveyor crouches under the receiver. The aiming pip always remains
    // on the actual floor coordinate even when the helmet is elevated.
    const scout=group(scene),body=group(scout),boots=[],arms=[];
    const suit='#698580',khaki='#baa470',leather='#654d38';
    const light=unlit('#ddfbff'),cap=new T.MeshLambertMaterial({color:'#9dc8cb'});
    oval(body,suit,0,12,0,6.45,5.42,9.12);
    box(body,leather,-5.6,12,0,6.5,7.55,15);
    box(body,'#a07f50',-6,14.1,0,6.5,5,14.95);
    for(const side of [-1,1]){
      box(body,khaki,-3.9,17,side*5.8,10.55,1.2,1.53);
      box(body,iron,-4.4,17.68,side*5.8,2.73,1,1.34);
      const foot=group(scout,-4,1.8,side*4.4);
      oval(foot,leather,0,0,0,4.9,1.86,2.46,true);
      rod(foot,suit,-1,3.7,0,2.45,6.96,2.75);
      box(foot,khaki,2.81,1.35,0,1.2,1,4.16);
      pack(foot);boots.push(foot);
      const arm=group(scout,0,12.75,side*7.89);
      link(arm,suit,[0,0,0],[.05,-5,side*2],2.45,2.3);
      link(arm,'#8d9d88',[0,-5,side*2],[6,-6,.75*side],2.21,1.86);
      oval(arm,'#d7aa77',7.56,-5.5,.51*side,2.43,2.21,1.89,true);
      pack(arm);arms.push(arm);
    }
    oval(body,cap,1.86,19.71,0,5.46,4.31,5.71);
    rod(body,'#544a34',1.83,19.63,0,5.86,1.15);
    rod(body,steel,7.46,21.35,0,1.96,2.25).rotation.z=PI/2;
    box(body,light,8.81,21.61,0,.82,2.73,3.28);
    box(body,dark,2,24.06,0,1.53,1.38,8.09);
    pack(body);
    const tracker=glow(scout,'#a7fbf8',9.26,23,0,28,28,.45);
    pool(scout,'#000103',0,1,0,33,31,.83);
    function survey(d,still){
      const p=d.player;
      scout.visible=d.mode==='playing'||d.mode==='paused';
      const step=still?0:(p.weight||0)*cos(p.walk||0);
      const crouch=p.sneaking?.72:1;
      scout.position.set(p.x+1.79,0,p.y+4.54);scout.rotation.y=-p.angle;
      body.rotation.y=step*.19;
      body.position.y=Math.abs(step)*1.31;
      body.scale.y=crouch;
      for(let i=0;i<2;i++){
        const side=i?1:-1;
        boots[i].position.x=-2.9+step*side*(p.sneaking?5:8.51);
        boots[i].rotation.z=side*step*.23;
        arms[i].position.y=12.75*crouch;
        arms[i].rotation.z=-side*step*.45+(p.clapCd>.27?.41:0);
        arms[i].rotation.y=side*(p.clapCd>.27?.59:0);
      }
      cap.color.set(p.sneaking?'#72b990':'#9dc8cb');
      light.color.set(p.sneaking?'#9cf1bc':'#ddfbff');
      tracker.material.opacity=p.sneaking?.13:.37;
    }

    // Every clone is the last impression left in a sound wave. A new sound
    // can show a different location before the previous one has faded out.
    const memories=[];
    function mould(){
      const shape=group(scene),ribs=group(shape),limbs=[];
      oval(ribs,'#3f201e',-15,9.3,0,22,8.8,11.58,true);
      oval(ribs,'#b39572',-1,9.1,0,9.3,7.31,9,true);
      for(let i=0;i<7;i++){
        const x=-31+i*4.15;
        oval(ribs,i%2?'#b55846':'#9d453a',x,12,0,2.26,6,12.43,true).rotation.z=.32;
        oval(ribs,'#ce9373',x+1.2,18.18,0,2.08,1.98,2.05,true);
      }
      pack(ribs);
      for(const s of [-1,1]){
        const fore=group(shape,-5,11,s*8);
        const hand=group(shape,31,3,s*19);
        link(fore,'#8e3e35',[0,0,0],[11,1,s*17],4.61,3.95);
        link(fore,'#b35947',[10,1,s*17],[44,-7,s*11],3.74,2.58);
        link(fore,'#dfb594',[11,4,s*17],[44,-5,s*11],1.38,.74);
        oval(fore,'#b86d54',11,1,s*17,4,3.87,4.21,true);
        oval(hand,'#b6755a',0,0,0,6,2.5,5,true);
        for(let i=-2;i<=1;i++){
          const tip=i*3.79*s;
          link(hand,'#b97d6a',[1,1,tip*.4],[8,1.55,tip],1.4,1.03);
          link(hand,'#e1c896',[8,1.55,tip],[12+i%2*3,0,tip*1.43],1.04,.31);
        }
        const leg=group(shape,-17,8,s*8);
        oval(leg,'#692c29',-4,0,s*7,12,4.8,5.84,true).rotation.y=s*.88;
        oval(leg,'#984c38',11,-3,s*9,10,4.82,4.91,true).rotation.y=-s*.83;
        pack(hand);pack(fore);pack(leg);limbs.push({s,hand,fore,leg});
      }
      const palette=new Map();
      shape.traverse(o=>{
        if(!o.isMesh)return;
        if(!palette.has(o.material)) {
          const m=o.material.clone();m.transparent=true;
          palette.set(o.material,m);
        }
        o.material=palette.get(o.material);
      });
      return {shape,ribs,limbs,palette};
    }
    let active=0,still=false;
    function imprint(ap,dir,brace,rake,age,alpha){
      if(active>=3)return false;
      if(!memories[active])memories.push(mould());
      const {shape,ribs,limbs,palette}=memories[active++];
      shape.visible=true;
      shape.position.set(ap.x,1,ap.y);
      shape.rotation.y=-dir;
      const sniff=ap.sniff&&!still?sin(PI*clamp(age/ap.sniff)):0;
      const step=ap.sniff||ap.exhale||ap.pounce||still?0:sin(age*(ap.stride||0)+ap.x*.03+ap.y*.04)*(1-Math.abs(brace));
      ribs.scale.z=1+sniff*.36-(ap.exhale?.21:0);
      ribs.position.y=sniff*3;
      for(const m of palette.values())m.opacity=clamp(alpha*1.52);
      for(const {s,hand,fore,leg} of limbs){
        const ext=39+step*s*8-sniff*8-s*brace*11+rake*13-(ap.exhale?9:0);
        fore.scale.x=(ext+5)/44;fore.scale.z=1+s*brace*.22;
        hand.position.x=ext;hand.position.z=s*(8+11*fore.scale.z);
        leg.position.x=-17+s*step*9;
      }
      if(active===1)contact.position.set(ap.x,68,ap.y);
      return true;
    }
    const board={imprint};
    // Equipment carried by the survey crew. The drum remembers the last
    // six seconds of self-made noise. No enemy position enters this feed.
    let dialBack,drumBack,prevTime=-1,lastSample=-1,cursor=0;
    const samples=new Float32Array(144);
    const needle=side=>Math.PI*(1.18+side*.64);
    function panel(dial){
      const canvas=document.createElement('canvas');
      canvas.width=320;canvas.height=428;
      const g=canvas.getContext('2d'), rand=random(dial?708:709);
      g.scale(4,4);
      function disk(x,y,r,fill){
        g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();
      }
      function bevel(x,y,w,h,col,rad=1.5){
        g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,rad);g.fill();
      }
      const metal=g.createLinearGradient(0,0,48,108);
      metal.addColorStop(0,'#544d37');metal.addColorStop(.29,'#262f2e');metal.addColorStop(1,'#13191c');
      bevel(0,0,80,107,'#080d0d',5);
      bevel(.8,.62,78.4,105.3,'#625740',4);
      bevel(1,1.49,78,104.4,metal,4);
      for(let i=0;i<720;i++){
        g.fillStyle=i%2?'#fddd9824':'#130b0756';
        g.fillRect(3+rand()*73,3+rand()*100,.15+rand()**4*2.9,.09+rand()*.26);
      }
      for(const x of [5.6,74.4])for(const y of [5.74,101.1]){
        disk(x,y+.63,2.21,'#12100f');disk(x,y,1.95,'#877353');
        g.save();g.translate(x,y);g.rotate(rand()*2.78);g.fillStyle='#38311f';g.fillRect(-1.5,-.37,3,.58);g.restore();
      }
      function word(text,x,y,color,size=5) {
        g.font='bold '+size+'px monospace';g.textAlign='center';g.fillStyle=color;g.fillText(text,x,y);
      }
      word(dial?'TEKANAN':'REGU UKUR',40,11,'#e7c58f',5.86);
      if(!dial){
        bevel(6,15,68,55,'#0c1417',2.1);
        bevel(8.8,18.3,62.4,48.4,'#112c2d',1);
        g.fillStyle='#8cc7ab3b';
        for(let i=0;i<=10;i++)g.fillRect(10+i*6,20,.28,45);
        for(let i=0;i<=8;i++)g.fillRect(10,20+i*5.5,60,i===4?.61:.21);
        for(let i=0;i<11;i++)g.fillRect(10+i*6,62,.55,i%5?2:4);
        word('6 dtk',17,75,'#e4d8b8',4.35);word('kini',63,75,'#e4d8b8',4.35);
        bevel(9,80,62,15,'#101817',1.3);
        word('BUNYI SENDIRI',40,101,'#b8b3a0',4.43);
      }else{
        // Ivory mechanical lung-pressure gauge, with a low-air sector.
        bevel(5.8,15,68.4,48,'#0b1011',2.1);
        bevel(8,17,64,43,'#ae9b72',1.4);
        const stock=g.createLinearGradient(8,17,8,60);
        stock.addColorStop(0,'#7c6c4c');stock.addColorStop(.4,'#e6dab1');stock.addColorStop(1,'#ae9d76');
        bevel(9,18,62,40.6,stock);
        for(let i=0;i<=20;i++){
          g.save();g.translate(40,55);g.rotate(needle(i/20));
          g.fillStyle=i<6?'#8d2012':'#282720';g.fillRect(26,-.32,i%5?2.2:5,.65);g.restore();
        }
        for(const i of [0,.5,1])word(String(i*100),40+cos(needle(i))*23,56+sin(needle(i))*23,'#251f18',4.5);
        disk(40,55,4.1,'#453320');disk(40,55,2.8,'#0a171b');
        word('NAPAS',40,69,'#dac699',5.27);
        bevel(5.8,75,68.4,23,'#111819',1.8);
        for(let i=0;i<5;i++){
          const x=14+i*13;
          disk(x,83.1,4.61,'#6d6046');disk(x,83.1,3.88,'#092323');
          word(String.fromCharCode(65+i),x,94,'#b5c4b1',5);
        }
        word('SAMBUNGAN',40,103,'#c9b48a',4.4);
      }
      return canvas;
    }
    function equipment(g,d,span,tall){
      if(prevTime>d.t||prevTime<0||d.t-prevTime>7){samples.fill(0);cursor=0;lastSample=-1}
      prevTime=d.t;
      const pad=(span-d.width)*.5;
      if(pad<114||tall<300)return;
      dialBack??=panel(true);drumBack??=panel(false);
      const zoom=Math.max(.83,Math.min(1.13,(pad-54)/92));
      const left=Math.min(86,pad*.33),top=tall*.513-53.5*zoom;
      const p=d.player;
      let strength=0;
      for(const w of d.waves){
        if(w.colorType!=='clap'&&w.colorType!=='sonar'&&w.colorType!=='pebble'&&w.colorType!=='step')continue;
        if(w.colorType==='step'&&Math.hypot(p.x-w.x,p.y-w.y)>31)continue;
        const loud=w.colorType==='sonar'?1:w.colorType==='clap'?.57:w.colorType==='pebble'?.36:.17;
        strength=Math.max(strength,loud*clamp(1-w.radius/w.maxRadius,0,1));
      }
      const now=Math.floor(d.t*24);
      if(lastSample<0)lastSample=now-1;
      for(let j=lastSample+1;j<=now;j++){
        samples[cursor]=strength*(.74+.24*cos(j*2.1))*(j%2?-1:1);cursor=(cursor+1)%samples.length;
      }
      lastSample=now;
      g.save();g.translate(left-40*zoom,top);g.scale(zoom,zoom);
      g.drawImage(drumBack,0,0,80,107);
      g.lineWidth=.73;g.strokeStyle=strength>.76?'#f5bc78':'#9be0ba';g.beginPath();
      for(let j=0;j<samples.length;j++){
        const value=samples[(j+cursor)%samples.length],xx=10+j*60/143;
        g.lineTo(xx,42-value*21.4);
      }
      g.stroke();
      const label=strength>.76?'KERAS':strength>.27?'TERDENGAR':strength>.04?'PELAN':'SUNYI';
      g.font='bold 6.47px monospace';g.textAlign='center';
      g.fillStyle=strength>.76?'#ffd899':'#a2dbbb';g.fillText(label,40,90);
      g.translate((span-2*left)/zoom,0);g.drawImage(dialBack,0,0,80,107);
      const lung=clamp(p.breath,0,1),angle=needle(lung);
      g.strokeStyle='#4d130b';g.lineWidth=1.39;g.beginPath();g.moveTo(40,55);
      g.lineTo(40+cos(angle)*30.1,55+sin(angle)*30.1);g.stroke();
      g.fillStyle='#b27c40';g.beginPath();g.arc(40,55,1,0,PI*2);g.fill();
      for(let j=0;j<5;j++)if(d.relays[j]?.live){
        g.fillStyle='#8be5ba';g.beginPath();g.arc(14+j*13,83.1,3.17,0,PI*2);g.fill();
      }
      g.restore();
    }

    // Calibrated to the same 14 units/metre used by the telephone and pump.
    // Dials show the player's own pulses only. Unknown sources stay unknown.
    function scale(g,d,x,y,span,tall){
      const unit=14*d.scale,wide=span>405&&(span-d.width)<228;
      g.save();g.translate(x,y);
      g.lineWidth=.46;g.font='bold 5.2px monospace';g.textAlign='center';
      for(let i=1;i<=3;i++){
        const radius=i*8*unit;
        if(radius>Math.hypot(span,tall)*.46)break;
        g.fillStyle='rgba(169,215,206,.48)';
        g.strokeStyle='rgba(135,199,187,.31)';
        for(const s of [-1,1]){
          g.beginPath();
          for(let j=-6;j<=6;j++){
            const a=j*.014;
            const ac=s*cos(a),as=sin(a),inner=radius-(j%3?1.83:3.37);
            g.moveTo(ac*inner,as*inner);g.lineTo(ac*radius,as*radius);
          }
          g.stroke();
          g.fillText(i*8+'m',s*(radius+8.25),1.77);
        }
      }
      if(wide){
        g.translate(-x+11,-y+tall*.5);
        let power=0;
        for(const w of d.waves)if(w.colorType==='clap'||w.colorType==='sonar'){
          power=Math.max(power,(1-w.radius/w.maxRadius)*(w.colorType==='clap'?.48:1));
        }
        for(let i=-25;i<=25;i++){
          const strength=clamp(power*1.06-Math.abs(i)*.04,0,1);
          g.fillStyle=strength>.1?i%5?'#b1eee3aa':'#d9f2dfce':'#91b6b348';
          g.fillRect(0,i*2.3,1.25+strength*12+(i%5?0:3.24),.66);
        }
        g.fillStyle='#a7d1c49e';g.textAlign='left';g.fillText('GEMA',0,-63.4);
      }
      g.restore();
    }
    return {scene,dispose(){echo?.dispose();uniforms.outline.value?.dispose()},render(d,frame){
      if(!echo)terrain(d);
      echo.needsUpdate=true;
      still=frame.reducedMotion;
      const p=d.player,t=d.t;
      const {span,tall,xPad,yPad,cx,cz,camera}=project(d.x,d.y,d.width,d.height,d.scale,frame.aspect,-.106,-.29);
      uniforms.time.value=still?0:t;
      point.position.set(d.mode==='start'?cx:p.x,108,d.mode==='start'?cz:p.y);
      for(let i=0;i<phones.length;i++)phones[i].color.set(d.relays[i]?.live?'#71ffd9':amber);
      claws.forEach((digit,i)=>{
        digit.rotation.x=still?0:-.21+.36*sin(t*2+i*.7);
        digit.scale.z=still?.81:.61+.32*sin(t*2+i*.7);
      });
      for(const [ripple,site] of ripples){
        const size=still?site.r*.45:site.r*((t+site.x)%1.75)/1.75;
        ripple.scale.set(size,size,1);
      }
      for(const vent of vents)vent.rotation.y=still?0:t*1.25;
      survey(d,still);
      film.resize(span,tall,Math.min(2.7,frame.height/tall,1120/span));
      film.U.aim.value.set(d.mode==='start'?span*.5:xPad+(p.x-d.x)*d.scale,d.mode==='start'?tall*.5:yPad+(p.y-d.y)*d.scale);
      film.U.extent.value.set(span,tall);
      film.U.ghost.value=d.panic;
      const g=film.begin(frame,t,frame.aspect);
      if(d.mode==='playing'&&!d.player.muster?.active)scale(g,d,film.U.aim.value.x,film.U.aim.value.y,span,tall);
      active=0;
      g.save();g.translate(xPad,yPad);
      d.marks(g,board);d.stick(g);g.restore();
      if(d.mode==='playing')equipment(g,d,span,tall);
      for(let i=active;i<memories.length;i++)memories[i].shape.visible=false;
      contact.intensity=active?2300:0;
      film.end(frame,{panic:d.panic,lid:d.mode==='playing'&&p.sneaking&&p.breath<.42?(1-p.breath/.42)*.24:0,
        flash:d.darkAdapt?.getFlash()*.45,blind:d.darkAdapt?.getBlind()*.65});
      renderer.render(scene,camera);
    }};
  }
})(window);
