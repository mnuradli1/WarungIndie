/* RSUD, 1998. An orthographic chart and a low crawling camera share a
   single ward. All moving equipment follows the gameplay coordinates. */
(function(W){
  'use strict';
  if(!W.NightStage||!W.NightTunnels)return;
  W.BangsalStage=W.NightStage.create({build});
  function build(api){
    const k=W.NightTunnels.forge(api);
    const {T,scene,renderer,box,pane,mesh,group,rod,link,wire,oval,finish,unlit,sign,
      texture,surface,pack,pool,glow,random,clamp}=k;
    const {sin,cos,PI,abs,hypot}=Math,r=random(1398);
    const view=k.chart(),eyes=new T.PerspectiveCamera(70,1,.065,415);
    scene.add(eyes);
    const darkness='#070f0f',red='#1a0609';
    scene.background=new T.Color(darkness);
    const haze=new T.FogExp2(red,.0085);
    const roomLight=k.air('#c4ded2','#657566',1.03),clinical=new T.Color('#c0f3df');
    const sun=k.key('#c4d8cc',1.1,-85,125,42);
    const lamp=k.lamp('#fff5c3',960,0,20,0,162,1.7);
    const back=k.lamp('#8cd6ba',760,0,40,0,125,1.7);
    const rim=k.lamp('#dc9f75',650,0,31,0,120,1.65);
    const shell=group(scene),roof=group(scene),overhead=group(scene);
    const blinds=[],trolleys=[],fuses=[],rolling=[],fixtures=[];
    const mask=surface(240,360),occlusion=mask.getContext('2d');
    const film=k.glass(240,360,[
      'uniform float bond,stress;uniform vec2 actor;uniform vec2 dimen;',
      'void coat(inout vec4 ink,vec2 uv,vec2 film){',
      '  if(bond>.5){',
      '    vec2 d=uv-.5;',
      '    float edge=clamp(dot(d,d)*2.9,0.,1.);',
      '    float jitter=fract(uv.y+tick*.327);',
      '    float band=1.-step(.015,jitter);',
      '    float grain=step(.7,fract(gl_FragCoord.y*.33));',
      '    float amount=.083+grain*.054+edge*.28+stress*.145;',
      '    ink.rgb+=vec3(.41,.021,.027)*amount+vec3(.097,.058,.049)*band;',
      '    ink.a+=amount*(1.-ink.a);',
      '  }else{',
      '    vec2 p=vec2(uv.x,1.-uv.y)*dimen-actor;',
      '    float distanceToBeam=length(p);',
      '    float shade=smoothstep(123.,258.,distanceToBeam);',
      '    ink.rgb=mix(ink.rgb,vec3(.009,.023,.021),shade*.73);',
      '    ink.a=mix(ink.a,1.,shade*.82);',
      '  }',
      '}'
    ].join('\n'),{bond:{value:0},stress:{value:0},actor:{value:new T.Vector2()},dimen:{value:new T.Vector2()}});

    const ward=finish('#879c89','plaster',13,1,2);
    const half=finish('#3b756a','steel',32);
    const nickel=finish('#7b877d','steel',29);
    const cast=finish('#3f4f4c','steel',127);
    const foam=finish('#c5c5ae','linen',98,1,2);
    const shade=finish('#639e92','linen',713);
    const iron='#525f59',green='#285d54',brass='#c1946c',black='#172724';
    const tube=unlit('#d5fedc'),bulb=unlit('#ff916d');
    const warning=sign('ISOLASI','#eed3b4','#6e211c',220,48,33);
    const patients=sign('PASIEN','#ddd4b4','#214337',224,64,41);
    const noSmoking=sign('DILARANG MEROKOK','#832e2c','#c3ceba',384,64,32);
    const emergency=sign('DARURAT  →','#c1dfc2','#22614e',300,64,43);
    const roomNumbers=['BANGSAL  13','RSUD','RUANG JAGA','LIFT →'].map((s,i)=>
      sign(s,i===1?'#ad3536':'#e1e4d1',i===1?'#c8d8c8':'#1c5849',300,64,38,83+i));

    function corridor(x,z,angle,index){
      // One local coordinate system for each exposed side of a tiled wall.
      const p=group(roof,x,0,z);p.rotation.y=angle;
      box(p,half,0,9,.185,31.95,18,.41);
      box(p,iron,0,18.3,.46,32,.816,.8);
      box(p,'#796d53',0,19.31,.27,32,.41,.45);
      box(p,'#152826',0,1,.33,32,2,.63);
      box(p,green,0,52,.55,32,2,1.3);
      for(let j=0;j<3;j++)box(p,'#5a8174',0,4+j*4.5,.433,31.85,.23,.15);
      for(let i=-1;i<=1;i++)box(p,'#31584e',i*8,9,.44,.19,18,.14);
      if(index%7===0||index%13===1){
        // Clinic door. The transom remains opaque, matching the solid cell.
        box(p,'#223831',0,20,.69,24,40,1.43);
        box(p,index%2?'#397166':'#6b8970',0,19,1.44,21.72,38,1.54);
        box(p,'#101c20',0,28,2.33,13.41,10.94,.53);
        box(p,'#314846',0,28,2.64,11.81,9.5,.24);
        box(p,'#a6ad91',0,3,2.33,21,4,.44);
        box(p,'#b1b4a1',8,18,2.64,2.41,5,.67);
        box(p,brass,6.67,19,3.16,4.25,.72,.79);
        pane(p,index%2?patients:warning,0,35.34,2.34,12.26,3.02);
        if(index%3===1)box(p,bulb,0,40.7,1.2,3.82,1.4,1.35);
      }else if(index%6===1){
        // Glass observation hatch with a blind rolled halfway down.
        box(p,'#1c2b2b',0,27,.41,27,16,1.3);
        box(p,'#45615e',0,26,1,24,12,.34);
        for(let i=0;i<5;i++)box(p,'#98a899',0,32-i*1.82,1.35,24,1.21,.51).rotation.x=.39;
        for(let i=-1;i<=1;i++)box(p,iron,i*6,28,1.53,.48,14,.51);
        box(p,'#647872',0,19,1.65,28,1.67,3.31);
      }else if(index%11===3){
        box(p,'#898c7a',0,14,.85,25,12,1.37);
        for(let i=-4;i<=4;i++)box(p,'#354946',i*2.62,14,2,1.54,12.78,2.21);
        box(p,brass,0,8,1.12,30,.73,1.18);
      }else if(index%8===4){
        box(p,'#26322c',1,30,1.04,14,18,1.01);
        box(p,'#a6352b',1,30,1.58,12.6,16.31,.45);
        for(let j=-1;j<=1;j++)box(p,'#9c9c87',1,25+j,1.93,7,.28,.22);
        box(p,'#d2cbb4',1,31,1.99,1.7,6,.34);
        box(p,'#d2cbb4',1,31,1.99,6,1.7,.33);
      }else if(index%5===0){
        box(p,'#666e62',0,31,1,21.8,6.5,1.3);
        pane(p,index%2?noSmoking:emergency,0,31,1.76,21,5);
      }
      if(index%5===2){
        box(p,iron,-8,45,1.3,8,4.8,1.8);
        for(let i=-1;i<=1;i++)box(p,black,-8,45+i*1.24,2.27,6,.51,.52);
      }
      if(index%3===2){
        rod(p,'#465447',11.36,26,1.16,.43,50);
        for(let j=0;j<3;j++)box(p,'#616652',11.36,8+j*17,1.22,1.51,.75,1.07);
      }
    }
    function geometry(d){
      let index=0;
      const map=d.rows,S=d.tile;
      for(let z=0;z<map.length;z++)for(let x=0;x<map[z].length;x++){
        const X=S*(x+.5),Z=S*(z+.5);
        const token=map[z][x];
        if(token==='#'){
          box(shell,ward,X,26,Z,S-.05,52,S-.05);
          // Plan cap conveys wall thickness and the door stop on the plan.
          box(overhead,'#142725',X,52,Z,S-.3,.74,S-.3);
          for(const [i,j,a] of [[0,1,0],[0,-1,PI],[1,0,PI/2],[-1,0,-PI/2]]){
            if(!map[z+j]?.[x+i]||map[z+j][x+i]==='#')continue;
            corridor(X+i*S*.5,Z+j*S*.5,a,index++);
            const stop=group(overhead,X,0,Z);stop.rotation.y=a;
            box(stop,'#476457',0,52.54,14.7,32,1.6,2.2);
            box(stop,'#25433e',0,52.49,11.22,32,.88,.59);
            for(let bolt=-1;bolt<=1;bolt++)box(stop,'#7f8a78',bolt*11.71,53.4,14.7,.95,.3,.86);
            if(index%7===1)box(stop,'#95714c',0,53.7,14.7,19,.8,2.4);
          }
        }else if(token==='B'){
          const frame=group(shell,X,0,Z);
          stretcher(frame,false);
        }else if(token==='H'||x===2&&z===15||x===17&&z===5){
          const moving=token!=='H';
          shelter(X,Z,moving);
        }else if(token==='1'||token==='2'||token==='3'){
          const switchBox=group(roof,X,0,Z);
          box(switchBox,cast,0,9,0,10,18,5);
          box(switchBox,iron,0,17,0,11.7,10,6.41);
          for(let side of [-1,1]){
            box(switchBox,black,0,17,side*3.27,9.14,7.33,.27);
            for(let j=-1;j<=1;j++)box(switchBox,brass,j*2.36,17,side*3.47,1.35,4.3,.4);
          }
          const active=unlit('#ee732b');
          box(switchBox,active,0,23,0,6.1,2,5);
          fuses.push({x:X,z:Z,light:active});
        }
      }
      const tiles=surface(512,512,(g,w,h,q)=>{
        g.fillStyle='#222f2b';g.fillRect(0,0,w,h);
        for(let i=0;i<8;i++)for(let j=0;j<8;j++){
          const x=i*64,y=j*64,c=57+(q()*19|0);
          g.fillStyle='rgb('+c+','+(c+16)+','+(c+12)+')';g.fillRect(x,y,62,62);
          g.fillStyle='#bbc5ad5b';g.fillRect(x+2,y+1,57,2);g.fillRect(x+1,y+2,2,57);
          g.fillStyle='#101a1a74';g.fillRect(x+60,y+2,2,59);g.fillRect(x+3,y+60,59,2);
          if(q()<.13){
            g.strokeStyle='#312e26';g.lineWidth=1.25;g.beginPath();
            g.moveTo(x,y+12);g.lineTo(x+28,y+31);g.lineTo(x+23,y+38);g.lineTo(x+35,y+62);g.stroke();
          }
        }
        for(let i=0;i<42;i++) {
          g.fillStyle=i%4?'#57352d29':'#918e634a';
          g.beginPath();g.ellipse(q()*512,q()*512,q()*44+1,q()*13+1,q()*2,0,2*PI);g.fill();
        }
        k.weather(g,14,61);
      });
      const ceramics=new T.MeshPhongMaterial({map:texture(tiles,10,11),specular:0x68736f,shininess:34});
      pane(roof,ceramics,320,.055,352,640,704).rotation.x=-PI/2;
      box(roof,finish('#606455','plaster',7,9,9),320,53,352,640,1,704);
      for(let j=0;j<=22;j++){
        box(roof,'#394737',320,52.16,j*S,640,.93,.75);
        if(j<21)box(roof,'#394737',j*S,52.16,352,.75,.93,704);
      }
      for(let z of [176,496]){
        for(let s of [-1,1]) {
          rod(roof,iron,320,47,z+13*s,.84,566).rotation.z=PI/2;
          rod(roof,'#863c30',320,50,z+10*s,.49,566).rotation.z=PI/2;
        }
        for(let i=0;i<8;i++){
          let x=74+i*69;
          const site=group(roof,x,48,z);
          box(site,iron,0,1,0,28,2.9,6.25);
          for(const s of [-1,1])box(site,tube,0,-.66,s*1.71,25,.8,1.04);
          for(const s of [-1,1])box(site,'#667065',s*11,2.47,0,.53,3.79,.47);
          if(i%3===2){
            const placard=group(roof,x-11,40.23,z);
            placard.rotation.y=PI/2;
            box(placard,'#193328',0,0,0,20.5,6.2,1.63);
            for(const s of [-1,1]){
              const tag=pane(placard,roomNumbers[i%4],0,0,s*.9,19.31,4.8);
              tag.rotation.y=s<0?PI:0;
              box(placard,iron,s*7.13,7.8,0,.29,10,.32);
            }
          }
        }
      }
      d.signals.forEach(({x,y:z,phase})=>{
        box(roof,'#374b40',x,49.82,z,23.76,2.15,5.61);
        const bank=unlit('#caffdf');
        box(roof,bank,x,48.42,z,22.25,.84,3.98);
        const light=pool(roof,'#b2f0d3',x,.12,z,88,71,.29,true);
        const halo=glow(roof,'#b9ffe2',x,47,z,42,21,.29);
        fixtures.push({x,z,phase,bank,halo,light});
      });
      // Sanitised lift shaft and the paper inspection sticker between doors.
      const lift=group(roof,528,0,647);
      box(lift,cast,0,19,0,31,38,5);
      for(const s of [-1,1]){
        box(lift,nickel,s*6.18,17,-2.74,11.83,34,1.27);
        box(lift,'#394436',s*6.18,25,-3.41,5.91,4.98,.21);
      }
      pane(lift,roomNumbers[3],0,36,-2.67,17,3.01).rotation.y=PI;
      const ivStand=group(shell,181,0,573);
      rod(ivStand,nickel,0,16,0,.47,32);
      rod(ivStand,'#73766a',0,1,0,3.51,1.21);
      rod(ivStand,iron,0,32,0,.37,10).rotation.z=PI/2;
      oval(ivStand,foam,3,28,0,1.58,3.78,.94,true);
      wire(ivStand,'#a0a08e',[[3,25,0],[6,9,-2],[1.82,1.22,-3],[-3,.86,-3]],.15);
      // Warm reflectors trace the long corridors from the overhead plan.
      for(const z of [176,496])for(let x=50;x<=592;x+=31){
        box(overhead,'#9b8255',x,.34,z-13.83,21,.4,.51);
        box(overhead,'#9b8255',x,.34,z+13.83,21,.4,.51);
      }
      for(const x of [64,560]){
        for(const side of [-1,1]){
          const guide=group(roof,x,21,496+side*15.87);
          guide.rotation.y=side===1?PI:0;
          box(guide,black,0,0,.7,21,10,1.15);
          pane(guide,emergency,0,0,1.5,20,5.2);
        }
      }
      for(let i=0;i<2;i++)rolling.push(stretcher(group(scene),true));
      pack(overhead);pack(roof);pack(shell);
    }

    function stretcher(parent,mobile){
      const bed=group(parent),base=group(bed);
      const trim=mobile?unlit('#b79c67'):iron;
      const L=mobile?37:27,B=mobile?20:24;
      box(base,cast,0,7,0,L,2.9,B);
      box(base,foam,0,9.63,0,L-1.37,3.1,B-.49);
      oval(base,'#d5ceb4',-L*.29,11.34,0,L*.172,1.81,B*.39,true);
      rod(base,'#9a9990',4,11.06,0,3.7,.42,3.74,8);
      for(let i=-3;i<=3;i++)box(base,i%2?'#9d9c89':'#bdbda6',L*.14+i*L*.077,11.19,0,L*.083,.3,B-.71).rotation.z=sin(i)*.092;
      for(let s of [-1,1]){
        box(base,iron,s*L*.5,10,0,1.1,9.65,B+1);
        box(base,trim,0,12.11,s*B*.5,L,1.1,.63);
        for(let i=-1;i<=1;i++)box(base,iron,i*L*.284,9.33,s*B*.5,.73,5.9,.77);
        for(let u of [-1,1]){
          let x=s*(L/2-2.1),z=u*(B/2-1.6);
          rod(base,iron,x,5,z,.56,6);
          rod(base,'#1b2322',x,1.78,z,1.75,1.51).rotation.x=PI/2;
        }
      }
      if(!mobile)return;
      const tank=group(base,-1,12,-12);
      rod(tank,'#316854',0,0,0,2.56,16).rotation.z=PI/2;
      for(let i of [-1,1])rod(tank,'#b3a788',i*6.31,0,0,2.84,1.1).rotation.z=PI/2;
      box(tank,brass,9.31,0,0,3.91,1.89,2.04);
      rod(tank,trim,10.1,1.18,0,2.63,1.58);
      const dial=box(bed,black,8.9,14.1,-12,3.61,.64,.73);
      const loose=group(bed);
      wire(loose,'#827660',[[7,11,11],[2,7,14],[-26,1,16],[-32,.86,7],[-37,.51,9]],.54);
      for(let i=0;i<4;i++){
        const x=10-i*2.2;
        wire(loose,'#a99577',[[x,4,8],[x,7,11.5],[x,13,11.8],[x+.7,12.18,7]],.74,7);
      }
      pack(base);pack(loose);
      return {bed,dial,loose,trim};
    }
    function shelter(x,z,cart){
      const p=group(scene,x,0,z);
      if(cart){
        const frame=group(p);
        box(frame,iron,0,6,0,24,8,18);
        for(const s of [-1,1]){
          for(let a of [-1,1])rod(frame,black,s*9.54,2,a*7.17,1.76,1.72).rotation.x=PI/2;
          box(frame,nickel,0,10,s*9.14,25,1.32,1.01);
        }
        for(let i=-1;i<=1;i++)oval(frame,i===1?'#964b3a':'#c4b49c',0,12,i*5.5,11.4,2.9,3.14,true);
        pack(frame);
        trolleys.push({p,x,z});
      }else{
        const supports=group(p);
        for(const s of [-1,1]){
          rod(supports,nickel,s*13.57,16,0,.57,32);
          box(supports,nickel,s*13.57,1,0,2.5,1.24,19.14);
          for(const a of [-1,1])rod(supports,black,s*13.57,1.1,a*8.74,.92,1.13).rotation.x=PI/2;
          rod(supports,'#598675',s*13.53,32,0,.7,19.14).rotation.x=PI/2;
        }
        rod(supports,nickel,0,32,0,.54,28).rotation.z=PI/2;
        const drape=group(p);
        const folds=new T.PlaneGeometry(26,27,42,6);
        const a=folds.attributes.position;
        for(let i=0;i<a.count;i++){
          let x=a.getX(i),y=a.getY(i);
          a.setXYZ(i,x,y+.52*cos(x*1.54),1.8*sin(x*1.73)+.18*cos(.34*y+x*1.86));
        }
        folds.computeVertexNormals();
        shade.side=T.DoubleSide;
        mesh(drape,folds,shade,0,17.42,0);
        for(let j=-3;j<=3;j++)rod(supports,'#afb19d',j*4,31.61,0,.56,1.72);
        box(drape,'#73b5a3',0,28.16,0,26,2.9,3.62);
        // Top of the drawn curtain is recognizable even when viewed from above.
        for(const s of [-1,1]){
          box(drape,shade,s*11,17,0,2.16,26,17);
          for(let j=0;j<4;j++)box(drape,'#36675e',s*10.5,29.42,-6+4*j,4.11,2.54,1.44);
        }
        pack(supports);pack(drape);
        blinds.push({x,z,p,drape});
      }
    }
    // The same person is barely thumb-sized on the chart, then a face at
    // arm's length through the nurse's eyes. Build fabric and skin once.
    const medic=group(scene),torso=group(medic,0,12.44,0),limbs=[];
    const scrubs=finish('#508775','linen',13),skin='#ba8d72',hair='#221d19';
    const piping='#86ac9b',crease='#294d44',deep='#132a27';
    function seam(part,colour,points,radius){
      for(let i=1;i<points.length;i++)link(part,colour,points[i-1],points[i],radius,radius,6);
    }
    function sheet(part,material,across,down,point){
      const geo=new T.PlaneGeometry(1,1,across,down),{position,uv}=geo.attributes;
      for(let i=0;i<position.count;i++){
        const p=point(uv.getX(i)*2-1,uv.getY(i));
        position.setXYZ(i,...p);
      }
      geo.computeVertexNormals();
      return mesh(part,geo,material,0,0,0);
    }
    const ink=paper=>new T.MeshLambertMaterial({map:texture(paper),side:T.DoubleSide});
    const staffHead=new T.Group();
    staffHead.position.set(0,10.38,0);
    const expression=ink(surface(384,176,(g,w,h,noise)=>{
      const shade=g.createLinearGradient(0,0,w,0);
      for(const [x,c] of [[0,'#795344'],[.21,'#b98463'],[.5,'#deb599'],[.79,'#c28f71'],[1,'#78523e']])shade.addColorStop(x,c);
      g.fillStyle=shade;g.fillRect(0,0,w,h);
      function curve(col,width,a,b,c,d,e,f){
        g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f);
        g.strokeStyle=col;g.lineWidth=width;g.stroke();
      }
      g.save();g.translate(w*.5,0);
      for(let s of [-1,1]){
        g.save();g.scale(s,1);g.translate(0,s*1.7);
        const smudge=g.createRadialGradient(66,85,4,66,85,61);
        smudge.addColorStop(0,'#250e08');smudge.addColorStop(.55,'#5f2a20a1');smudge.addColorStop(1,'#43190c00');
        g.fillStyle=smudge;g.fillRect(1,22,132,130);
        curve('#67433291',4,16,82,19,109,8,140);
        curve('#542c22a6',2,30,95,71,120,95,98);
        curve('#f0c09c8a',2,39,102,72,119,97,99);
        curve('#371b14ba',2,28,81,56,53,102,84);
        g.beginPath();g.moveTo(29,89);
        g.quadraticCurveTo(63,61,101,85);g.quadraticCurveTo(63,103,29,89);
        g.fillStyle='#d6c6a8';g.fill();
        g.save();g.clip();
        for(const [radius,col] of [[16,'#23170f'],[12,'#61412b'],[9,'#100c09']]){
          g.fillStyle=col;g.beginPath();g.arc(61,85,radius,0,PI*2);g.fill();
        }
        g.fillStyle='#fff7db';g.fillRect(56,79,4,3);g.restore();
        curve('#29130ef5',4,28,88,65,60,105,86);
        curve('#4f281ba9',2,31,89,63,104,100,86);
        for(let j=0;j<29;j++){
          const x=25+noise()*85,y=51-.18*(x-25)+.005*(x-57)**2;
          curve('#291912af',1.3+noise()*2,x,y+noise()*11,x+3,y-5,x+17,y-3+noise()*7);
        }
        g.restore();
      }
      g.restore();
      for(let j=0;j<1800;j++){
        g.fillStyle=noise()<.5?'#3918101b':'#fff1cd1c';g.fillRect(noise()*w,noise()*h,noise()+.36,noise()+.28);
      }
      const shadow=g.createLinearGradient(0,0,0,h);
      shadow.addColorStop(0,'#160c06cc');shadow.addColorStop(.37,'#2a150700');shadow.addColorStop(1,'#6c291e66');
      g.fillStyle=shadow;g.fillRect(0,0,w,h);
    },1310));
    // A shaped brow, bridge and cheeks. UVs keep the eyes in the sockets
    // at oblique angles, without a billboard that turns with the camera.
    oval(staffHead,skin,.21,3.68,0,2.45,3.09,2.32);
    oval(staffHead,hair,-.71,4.27,0,2.52,2.85,2.57);
    sheet(staffHead,expression,28,10,(u,v)=>{
      const y=2.47+v*3.53,theta=u*1.51;
      const b=Math.sqrt(1-((y-3.68)/3.23)**2);
      const nose=.52*Math.exp(-u*u*79-(y-3.44)**2*.56);
      const brow=.14*Math.exp(-((y-4.79)**2)*9);
      return [.36+2.62*b*cos(theta)+nose+brow,y,-2.52*b*sin(theta)];
    });
    const gauze=ink(surface(284,142,(g,w,h,noise)=>{
      g.fillStyle='#b0c7b6';g.fillRect(0,0,w,h);
      for(let i=0;i<5;i++){
        const y=18+23*i;
        const fold=g.createLinearGradient(0,y-7,0,y+13);
        fold.addColorStop(0,'#c5d8c2');fold.addColorStop(.38,'#e4e8d0');
        fold.addColorStop(.46,'#567269');fold.addColorStop(1,'#b2c6ac');
        g.fillStyle=fold;g.fillRect(0,y-7,w,21);
      }
      for(let j=0;j<1600;j++){
        g.fillStyle=j%2?'#59776c2a':'#fffff032';
        g.fillRect(w*noise(),h*noise(),1+noise()*6,.6);
      }
      for(let s of [5,h-8]){
        g.fillStyle='#587066';
        for(let x=0;x<w;x+=8)g.fillRect(x,s,3.6,1.8);
      }
      g.fillStyle='#64332969';
      for(let i=0;i<32;i++)g.fillRect(89+noise()**2*25,86+noise()**3*29,noise()*4,noise()*3);
    },9813));
    sheet(staffHead,gauze,22,24,(u,v)=>{
      const edge=u*u;
      const y=1.04+.57*edge+v*(2.59-.38*edge+.38*Math.exp(-u*u*19));
      const b=.84+.16*sin(v*2.23);
      const fold=.069*sin(PI*10.7*v)*(1-edge);
      return [.51+(3.05-.64*edge+fold)*b*cos(u*.99),y,-2.52*b*sin(u*1.28)];
    });
    oval(staffHead,scrubs,-.23,6.15,0,3.05,1.39,2.84);
    oval(staffHead,crease,-.25,5.52,0,3.07,.31,2.84);
    oval(staffHead,piping,-.25,5.59,0,3.08,.13,2.85);
    for(const s of [-1,1]){
      oval(staffHead,skin,.31,3.76,s*2.41,.58,.89,.35,true);
      oval(staffHead,'#865342',.35,3.78,s*2.62,.32,.57,.2,true);
      seam(staffHead,'#e1e6d7',[[1.74,3.82,s*2.39],[.45,4.42,s*2.62],[-.26,4.25,s*2.51],
        [-.28,3.19,s*2.45],[1.89,2.38,s*2.25]],.083);
      oval(staffHead,hair,-.61,3.38,s*2.28,.27,1.11,.17,true);
      seam(staffHead,crease,[[-2.73,5.48,0],[-3.21,5.11,s*.49],[-3.28,3.23,s*.69],[-3.52,2.03,s*1.05]],.147);
    }
    pack(staffHead);
    function stitchPoint(z,v){
      const fold=sin(v*26+z*3)*.094+sin(v*43-z*5)*.065;
      const waist=sin(v*PI)*.48;
      return [4.11+.34*v-waist+fold,v*11.62-2.65+z*.15,5.18+1.05*v-waist+fold];
    }
    const blouse=new T.CylinderGeometry(1,1,1,20,14);
    const coords=blouse.attributes.position;
    for(let i=0;i<coords.count;i++){
      const x=coords.getX(i),z=coords.getZ(i),v=coords.getY(i)+.5;
      const [rx,y,rz]=stitchPoint(z,v);
      coords.setXYZ(i,x*rx,y,z*rz);
    }
    blouse.computeVertexNormals();
    mesh(torso,blouse,scrubs,0,0,0);
    oval(torso,scrubs,0,8,0,4.51,2.54,7.12);
    oval(torso,crease,.04,-2.51,0,4.29,.31,5.49);
    rod(torso,skin,0,10.42,0,1.93,4.4,1.61);
    oval(torso,crease,0,10.13,0,2.86,.67,3.52);
    oval(torso,piping,0,10.25,0,2.77,.59,3.36);
    // The V-neck, stained pocket, pen and stethoscope are separate from
    // the badge. The cord hangs over the cloth, not through the chest.
    for(const s of [-1,1]){
      seam(torso,crease,[[1.12,10.39,s*3.02],[3.17,9.62,s*2.08],[4.55,8.32,s*1.21],[4.39,6.79,0]],.33);
      seam(torso,piping,[[1.17,10.47,s*3.08],[3.34,9.63,s*2.07],[4.76,8.27,s*1.17],[4.48,6.84,0]],.11);
      seam(torso,deep,[[-2.29,10.4,s*.77],[-.91,10.61,s*3.34],[1.52,10.41,s*4.11],
        [3.65,9.33,s*3.49],[4.22,8.1,s*3.24],[4.11,5.32,s*2.47],[4.68,2.87,s*1.01],[4.72,2.71,0]],.16);
      for(let j=0;j<4;j++)link(torso,'#c1cec0',[4.38,7.81-j*.6,s*(3.14-j*.18)],[4.36,7.6-j*.6,s*(3.07-j*.18)],.081);
    }
    const pocket=group(torso,3.33,5.62,-3.22);
    pocket.rotation.y=.41;
    box(pocket,scrubs,.21,0,0,.28,2.59,2.28);
    box(pocket,crease,.36,1.27,0,.21,.22,2.26);
    rod(pocket,'#dcd9c1',.38,1.49,.52,.128,1.39);
    rod(pocket,'#752421',.38,2.19,.52,.15,.36);
    rod(pocket,'#1d3331',.37,1.96,-.07,.113,1.08);
    // A tarnished chest piece clipped to the other side of the collar.
    seam(torso,deep,[[.68,10.4,3.3],[3.18,9.4,3.97],[3.81,8.37,4.12],[3.68,6.04,4.09]],.21);
    for(const [x,r,c] of [[3.74,.96,deep],[3.94,.89,nickel],[4.02,.71,'#aab9ab'],[4.1,.51,crease]])
      rod(torso,c,x,5.68,4.06,r,.21,r,12).rotation.z=PI/2;
    const credential=patient=>surface(168,232,(g,w,h,noise)=>{
      g.fillStyle='#e4dfc1';g.fillRect(0,0,w,h);
      g.fillStyle='#245044';g.fillRect(0,0,w,55);
      g.fillStyle='#ebedcd';g.font='bold 29px monospace';g.fillText('R S U D',16,39);
      g.fillStyle='#6a8376';g.fillRect(10,68,65,86);
      g.fillStyle='#142821';g.beginPath();g.ellipse(42,101,19,27,0,0,PI*2);g.fill();
      g.beginPath();g.ellipse(42,149,31,21,0,PI,PI*2);g.fill();
      g.fillStyle='#dfdac1';g.fillRect(25,101,34,18);
      g.fillStyle='#283e31';g.font='bold 16px monospace';g.fillText('DINAS',88,86);g.fillText('MALAM',88,105);
      g.fillStyle='#82211a';g.font='bold 35px monospace';g.fillText('13',93,148);
      g.fillStyle='#182e26';g.font='bold 15px monospace';g.fillText('RAWAT INAP',17,179);
      for(let i=12;i<155;i+=4)g.fillRect(i,189,noise()*2.8+.6,22);
      for(let i=0;i<830;i++){
        g.fillStyle=i%2?'#683d1c2c':'#e2ebd732';g.fillRect(noise()*w,noise()*h,1+noise()**4*9,noise()+.35);
      }
      if(patient){
        g.fillStyle='#dbcfa9';g.fillRect(83,67,80,87);
        g.fillStyle='#791b14';g.fillRect(0,0,168,55);
        g.fillStyle='#fff0c9';g.font='bold 32px monospace';g.fillText('PASIEN',23,39);
        g.fillStyle='#842119';g.font='bold 49px monospace';g.fillText('13',89,128);
        g.fillStyle='#561d1a';g.fillRect(8,92,66,10);
      }
    },1331);
    const uniform=patient=>surface(256,84,(g,w,h,noise)=>{
      g.fillStyle=patient?'#69221d':'#244237';g.fillRect(0,0,w,h);
      g.strokeStyle='#d5d6ba9e';g.setLineDash([3,2]);g.lineWidth=1.8;g.strokeRect(4,4,w-8,h-8);
      g.fillStyle=patient?'#fee0b4':'#cde1cc';g.font='bold 53px monospace';
      g.textAlign='center';g.fillText(patient?'PASIEN':'R S U D',128,59,217);
      for(let n=0;n<1300;n++){
        g.fillStyle=n%2?'#042b1542':'#dbd6b32a';g.fillRect(w*noise(),h*noise(),noise()*.9+1,noise()+.54);
      }
    },106);
    const papers=[false,true].map(patient=>[texture(credential(patient)),texture(uniform(patient))]);
    const identity=new T.MeshLambertMaterial({map:papers[0][0]});
    const patch=new T.MeshLambertMaterial({map:papers[0][1]});
    box(torso,nickel,4.74,2.62,0,.36,.75,.77);
    oval(torso,deep,4.91,2.51,0,.12,.19,.19,true);
    box(torso,'#394b40',4.68,.75,0,.27,3.4,2.52);
    pane(torso,identity,4.834,.75,0,2.38,3.25).rotation.y=PI/2;
    sheet(torso,patch,12,4,(u,v)=>{
      const z=.51*u,row=.512+.171*v;
      const [rx,y,rz]=stitchPoint(z,row);
      return [-(rx+.113)*Math.sqrt(1-z*z),y,z*rz];
    });
    seam(torso,crease,[[-2.37,7.04,-6.14],[-3.96,7.04,-3.18],[-4.25,7.01,0],
      [-3.96,7.04,3.18],[-2.37,7.04,6.14]],.088);
    seam(torso,piping,[[-2.9,9.49,-2.63],[-3.67,9.48,0],[-2.9,9.49,2.63]],.085);
    pack(torso);
    torso.add(staffHead);
    let torch;
    for(const s of [-1,1]){
      const thigh=group(medic,-s*.71,12.15,s*2.48);
      thigh.rotation.order='YXZ';
      thigh.rotation.y=-s*.13;
      rod(thigh,scrubs,0,-2.47,0,1.69,6.15,2.38);
      oval(thigh,scrubs,.18,-5.44,0,1.92,1.76,1.88,true);
      oval(thigh,'#446e60',-.14,-4.38,0,1.89,.35,1.87).rotation.z=.23;
      pack(thigh);
      const shin=group(thigh,.14,-5.52,0);
      rod(shin,scrubs,-.11,-2.49,0,1.47,5.39,1.85);
      oval(shin,crease,.05,-4.43,0,1.75,.36,1.78);
      rod(shin,'#a8bcae',0,-4.96,0,1.48,.6);
      oval(shin,'#738476',.38,-5.45,0,2.03,1.05,1.61);
      oval(shin,'#94a598',1.63,-5.69,0,2.71,.74,1.56);
      rod(shin,'#192420',1.32,-6.23,0,1.69,.38,1.61,16).scale.x=3.27;
      rod(shin,'#94a398',1.34,-6.04,0,1.67,.18,1.62,16).scale.x=3.23;
      for(let i=0;i<3;i++)seam(shin,'#e1ddc8',[[1.1+i*.47,-4.64-i*.2,-.82],[1.18+i*.47,-4.49-i*.21,.16],[1.48+i*.47,-4.8-i*.19,.84]],.084);
      pack(shin);
      const arm=group(medic,.06,20.34,s*6.27);
      oval(arm,scrubs,0,.05,0,2.31,2.11,2.08);
      rod(arm,scrubs,0,-2.38,0,1.83,4.94,2.09);
      rod(arm,crease,0,-4.48,0,1.91,.68);
      rod(arm,piping,0,-4.26,0,1.95,.19);
      const wrist=s===1?7.43:2.17,y=s===1?-6.14:-10.23;
      link(arm,skin,[0,-4,0],[0,-6.54,0],1.58,1.31);
      oval(arm,skin,0,-6.56,0,1.37,1.38,1.41,true);
      link(arm,skin,[0,-6.54,0],[wrist,y,0],1.36,1.04);
      const grip=group(arm,wrist,y,0);
      grip.rotation.z=s===1?.064:-1.03;
      const latex='#aed0b9';
      for(const [x,r,h,c] of [[-.7,1.28,.49,'#5c7968'],[-.56,1.29,.21,latex],[-.21,1.18,.65,latex]])
        rod(grip,c,x,0,0,r,h).rotation.z=PI/2;
      oval(grip,latex,1.16,-.47,.13,1.89,.87,1.2);
      for(let j=0;j<4;j++){
        const x=.42+.58*j;
        if(s===1){
          const finger=oval(grip,latex,x,.14,.97,.38,1.11-j*.058,.53,true);
          finger.rotation.x=-.36;
          oval(grip,latex,x,1.05,.47,.365,.49,.63,true);
        }else{
          const z=(j-1.5)*.54;
          link(grip,latex,[2.1,-.51,z],[3.65-j*.19,-.01,z],.32,.26);
          oval(grip,latex,3.65-j*.19,.37,z,.29,.61,.27,true);
        }
      }
      oval(grip,latex,1.1,.41,-.86,1.19,.5,.62,true).rotation.z=.53;
      if(s===1){
        for(const [x,r,l,c] of [[1.81,1.15,7.42,'#222727'],[4.84,1.32,1.43,iron],
          [5.48,1.63,.87,iron],[5.89,1.68,.21,'#608075'],[5.98,1.43,.12,'#b9c8b9']])
          rod(grip,c,x,0,0,r,l,r,12).rotation.z=PI/2;
        for(let i=0;i<4;i++)rod(grip,'#111915',4.18+i*.25,0,0,1.37,.1).rotation.z=PI/2;
        oval(grip,unlit('#fff9cd'),6.12,0,0,.21,1.32,1.32);
        torch=glow(grip,'#faffe5',6.47,0,0,12,12,.52);
      }
      pack(arm);limbs.push({s,arm,thigh,shin});
    }
    pool(medic,'#010504',0,.51,0,27,23,.83);
    function move(d,quiet,chart){
      const p=d.player,phase=p.walkPhase||0;
      // Her viewpoint remembers a reversal. The new card survives changing
      // the camera but follows the run, so it resets at the morgue.
      const [card,stitch]=papers[+(p.reverseCount>0)];
      identity.map=card;patch.map=stitch;
      const weight=quiet?0:p.weight||0,walk=weight*cos(phase);
      medic.visible=chart?!p.hiding:d.visible;
      medic.position.set(p.x+(chart?1:0),0,p.y+(chart?3:0));
      medic.rotation.y=-p.angle;
      medic.scale.set(chart?1:.87,chart?1:1.045,chart?1:.87);
      torso.position.y=12.55+.56*abs(walk)+(quiet?0:sin(d.t*3.2)*.105);
      torso.rotation.y=walk*.13;
      torso.rotation.z=p.channelingFuse?-.24:quiet?0:sin(d.t*1.8)*.023;
      // The orderly looks down into the lens only when she's actually in
      // front. From behind, the player still sees their neck and staff patch.
      const dx=d.monster.x-p.x,dz=d.monster.y-p.y;
      const near=chart?0:clamp((40-hypot(dx,dz))/25);
      const side=Math.atan2(dz,dx)-p.angle;
      const gaze=quiet?0:near*clamp(cos(side)*1.7);
      staffHead.rotation.z=-.1-.41*gaze+(quiet?0:sin(d.t*2.8)*.016);
      staffHead.rotation.y=-.38*gaze*sin(side);
      for(let {arm,thigh,shin,s} of limbs){
        arm.position.x=-sin(torso.rotation.z)*7.74+sin(torso.rotation.y)*s*6.27;
        arm.position.y=torso.position.y+7.76*cos(torso.rotation.z);
        arm.rotation.z=s===1?-.13+walk*.12-.12*gaze+(quiet?0:.016*sin(d.t*4.82)):-s*walk*.59;
        const lift=Math.max(0,sin(phase)*s)*weight;
        thigh.rotation.z=walk*.42*s+lift*.36;
        thigh.position.y=12.24+.56*abs(walk);
        shin.rotation.z=-lift*.9-.066;
      }
      torch.material.opacity=chart?.43:1;
    }

    // Her body drags one tile behind the hands. The gait and head lag use
    // the same articulated phase as the patrol, feint and pounce logic.
    const nurse=group(scene),apron=group(nurse),hands=[],head=group(nurse);
    const cloth=finish('#c4b8a6','linen',813);
    const flesh='#ac806f',nail='#542c2a';
    oval(apron,cloth,-12,4.86,0,17,4.52,8.31);
    for(const s of [-1,1]){
      link(apron,cloth,[-4,6,s*4],[-22,3,s*5],4,5.1);
      link(apron,flesh,[-21,3,s*5],[-31,2,s*4.58],2.38,1.72);
      oval(apron,'#726452',-33,1.8,s*4.69,3.81,1.71,2.67,true);
      const arm=group(nurse,-3,8,s*7);
      link(arm,cloth,[0,0,0],[6,-3,s*9],3.14,2.75);
      link(arm,flesh,[5,-3,s*9],[21,-6,s*5],2.69,1.61);
      const hand=group(nurse,17,1.69,s*12);
      oval(hand,flesh,0,.47,0,3.36,1.46,2.91,true);
      rod(hand,brass,-2.18,.18,0,1.54,2.97).rotation.x=PI/2;
      for(let j=-2;j<=2;j++){
        const z=s*j*1.39,t=6.72-.49*j*j;
        link(hand,flesh,[0,0,z*.61],[t,0,z],.83,.64);
        link(hand,nail,[t,0,z],[t+1.18,-.61,z],.61,.11);
      }
      pack(arm);pack(hand);hands.push({s,arm,hand});
    }
    wire(apron,'#6d6456',[[14,2,12],[2,2,18],[-19,.75,11],[-23,.61,19]],.51);
    oval(apron,'#79312c',-13.61,9.21,-1.67,5.54,.67,3.33,true);
    pack(apron);pool(nurse,'#040000',-7,.62,0,52,42,.87);
    oval(head,'#241719',0,1,0,7.84,8.62,8.31);
    for(let j=0;j<9;j++){
      const z=(j-4)*1.79;
      link(head,'#191412',[-1,7,z*.77],[-12-r()*6,-5,z],.47+r(),.14);
    }
    box(head,cloth,-3.2,8,0,5.27,2.28,12.98).rotation.z=.19;
    box(head,'#73221c',-2.8,9.31,0,2.95,.49,.86);
    box(head,'#73221c',-2.8,9.31,0,.95,.52,3.18);
    pack(head);
    const skullGeo=new T.PlaneGeometry(22.06,26.73,15,21),faceVec=skullGeo.attributes.position;
    for(let i=0;i<faceVec.count;i++){
      const x=faceVec.getX(i),y=faceVec.getY(i);
      faceVec.setZ(i,5.8-6.1*((x/10.5)**2+(y/11.4)**2)+1.5*Math.exp(-x*x*.42-y*y*.052));
    }
    skullGeo.computeVertexNormals();
    const skinMask=unlit('#d4c7ae',{alphaTest:.19,transparent:true});
    const ghost=mesh(scene,skullGeo,skinMask,0,0,0);
    let faces=[];
    function apparition(d,hd,quiet,title){
      const m=d.monster,angle=title?PI:m.angle;
      if(!nurse.visible){ghost.visible=false;return}
      const {stride=0,lag=0,brace=0,tilt=0,frame=0}=hd?.pose||{};
      nurse.position.set(title?213+sin(d.t)*3:m.x,title?0:1,title?496:m.y);
      nurse.rotation.y=-angle;
      apron.rotation.y=-lag;
      head.position.set(4-brace*7,10.41+stride+brace*3,0);
      head.rotation.x=tilt+stride*.13;
      for(let {s,arm,hand} of hands){
        let reach=18+s*stride*7+s*lag*8-brace*10;
        if(m.rising>0)reach+=quiet?7:9*sin(PI*m.rising/.48);
        const snag=m.clutch?.side===s;
        if(snag)reach=18+(quiet?6:m.clutch.reach);
        if(m.sweep)reach+=s*m.sweep.sign*sin(m.sweep.t*2.45)*5;
        arm.scale.x=(reach+3)/21;
        arm.scale.z=1+brace*.24;
        hand.position.x=reach;
        hand.position.y=1.5+(snag&&!quiet?Math.max(0,-m.clutch.reach)*.28:Math.max(0,cos(m.walkPhase)*s)*Math.abs(stride)*3.59);
        hand.rotation.y=snag?s*.47:stride*.24;
        hand.rotation.z=snag&&!quiet?-.026*m.clutch.reach:0;
      }
      ghost.visible=faces.length>0;
      if(!ghost.visible)return;
      skinMask.map=faces[m.state==='CHASE'?frame?2:1:frame];
      ghost.position.copy(head.position).applyQuaternion(nurse.quaternion).add(nurse.position);
      ghost.rotation.set(-PI/2,0,stride*.11-lag*.3+brace*.49+tilt);
      ghost.position.y+=9;
      ghost.scale.set(1.19,1.18,1);
      if(title){
        ghost.rotation.set(0,-PI/2,quiet?.08:sin(d.t)*.18);
        ghost.position.y-=8;
        ghost.position.x-=8;
        ghost.scale.set(.96,.92,.82);
      }
    }

    // In first person the hands are in camera space, each joint reacts
    // independently to a reverse link and to the rustle diversion.
    function falseHand(side){
      const root=group(eyes),palm=group(root),fingers=[];
      const burn=finish('#844238','plaster',91+side);
      const ash='#a6634c',glove='#73312a';
      // Palmar surface faces the floor. The viewer sees tendons and patient ID.
      oval(palm,burn,0,.01,0,.398,.625,.163);
      link(palm,burn,[side*.32,-1.87,.13],[0,-.376,0],.378,.235,12);
      oval(palm,glove,side*.074,-.41,0,.246,.226,.151);
      rod(palm,'#bea27c',side*.034,-.575,.027,.271,.196,.263,16).rotation.z=.14*side;
      const strap=sign('13 / 0247','#301612','#e3cea6',200,54,38);
      pane(palm,strap,side*.041,-.56,.313,.429,.146).rotation.z=.097*side;
      for(let i=0;i<4;i++){
        const base=(i-1.5)*.177*side;
        const length=.536-.055*abs(i-1.24)+(i===1?.057:0);
        const first=group(root,base,.408-abs(i-1.38)*.071,0);
        const last=group(first,0,length*.62,0);
        rod(first,ash,0,length*.293,0,.085,length*.672,.073,8);
        oval(first,'#975145',0,length*.566,.009,.072,.087,.071,true);
        rod(last,'#ae7960',0,length*.23,0,.072,length*.507,.054,8);
        oval(last,nail,0,length*.419,.051,.048,.101,.023,true);
        link(last,'#cca67d',[0,length*.47,.027],[side*.024,length*.56,-.033],.047,.017);
        link(palm,'#a76754',[base*.31,-.391,.122],[base,.353-abs(i-1.32)*.046,.106],.018,.033);
        fingers.push({first,last});
      }
      link(palm,ash,[-.187*side,-.159,0],[-.461*side,.072,-.03],.157,.112);
      link(palm,ash,[-.461*side,.072,-.03],[-.511*side,.301,-.08],.102,.071);
      oval(palm,nail,-.514*side,.239,-.018,.063,.097,.026,true);
      for(let i=-2;i<2;i++)link(palm,glove,[i*.058,-.72,.301],[i*.036+side*.27,-1.64,.431],.018,.009);
      pack(palm);
      const heat=glow(root,'#ff7753',0,-.601,.2,1.92,.82,.29);
      return function claw(d,quiet,fov){
        const m=d.monster,p=d.player;
        const listen=side>0&&d.listening;
        const left=side<0&&p.reverseCharge&&!p.hiding&&!m.stunnedFor&&d.heat<.36&&hypot(m.x-p.x,m.y-p.y)<=210;
        const striking=m.clutch?.side===side&&!d.locked&&!d.divert;
        const flex=striking?(quiet?.54:.44+m.clutch.reach*.037):listen?(d.divert?1:quiet?.24:p.reverseHold):side<0&&d.locked?1:left?Math.min(.62,p.reverseHold*.83):0;
        const drag=quiet?0:Math.max(0,sin(m.walkPhase+(side<0?0:PI)));
        const halfY=Math.tan(fov/2)*1.84,halfX=halfY*eyes.aspect;
        const portrait=clamp((1.1-eyes.aspect)/.54);
      const grow=Math.min(halfY*.299,halfX*.514);
        root.position.set(side*halfX*(.636-.095*flex),halfY*(-.776+.247*portrait+.179*flex+.075*drag),-1.84);
        root.scale.setScalar(grow);
        root.rotation.set(-.82+flex*.74+drag*.13,-side*.19,side*(.142+.337*flex-.146*drag));
        for(let i=0;i<4;i++){
          const {first,last}=fingers[i],indicate=i===1&&listen;
          first.rotation.z=side*(1.5-i)*(.123+flex*.136);
          first.rotation.x=indicate?.39:-.069-drag*.32+(listen?-1.12:.21)*flex;
          last.rotation.x=indicate?0:-.83-drag*.28+(listen?-.36:.68)*flex;
        }
        heat.material.color.set(d.divert||d.locked?'#eaffde':'#ff715b');
        heat.material.opacity=.17+.38*flex;
      };
    }
    const grip=[falseHand(-1),falseHand(1)];
    
    // Three can cull large batched instances as one object. Toggle ceiling
    // geometry, floor materials and camera hands as complete layers.
    let ready=false,tiles=null;
    function updateEquipment(d,quiet){
      for(const {p,x,z,drape} of blinds){
        const state=d.curtains.find(h=>h.x===x&&h.y===z);
        const here=d.player.hiding&&state===d.player.hideSpot;
        const shake=state?.rattleUntil>d.t;
        const wobble=quiet?0:sin(d.t*(here?13:3.4)+z);
        drape.position.x=wobble*(here?.76:shake?1.36:.117);
        drape.rotation.z=wobble*(here?.069:shake?.143:.013);
        drape.scale.x=here?.89:1;
        if(d.view==='link')p.rotation.y=Math.atan2(d.monster.x-x,d.monster.y-z);
        else p.rotation.y=0;
      }
      for(const {p,x,z} of trolleys){
        const h=d.curtains.find(h=>h.x===x&&h.y===z);
        p.rotation.y=h?.rattleUntil>d.t&&!quiet?.063*sin(d.t*21):0;
      }
      for(const {x,z,light} of fuses)light.color.set(d.fuses.find(f=>f.x===x&&f.y===z)?.fixed?'#76f2a8':'#ee732b');
      rolling.forEach(({bed,dial,loose,trim},i)=>{
        const b=d.player.wardBeds?.[i];bed.visible=!!b;
        if(!b)return;
        bed.position.set(b.x,0,b.y);
        bed.rotation.y=-b.angle;
        dial.rotation.y=b.locked?-2.7:b.hit?-.8:1.2;
        trim.color.set(b.locked?'#79dbb8':b.hit?'#9d4234':'#d3c79e');
        loose.visible=!b.locked&&!b.hit;
        loose.rotation.y=quiet?0:.175*sin(b.turn*.16);
      });
    }
    function mapView(d,frame,quiet){
      if(!tiles){
        tiles=pane(overhead,unlit('#fcfffa',{map:texture(d.map)}),320,.026,352,640,704);
        tiles.rotation.x=-PI/2;
      }else if(tiles.material.map.image!==d.map){
        tiles.material.map.image=d.map;tiles.material.map.needsUpdate=true;
      }
      const {x,y}=d.focus,p=d.player,t=d.t;
      const {span,tall,xPad,yPad,camera}=view(Math.round(x),Math.round(y),d.frameWidth,d.frameHeight,1,frame.aspect,-.069,-.139);
      const ratio=Math.min(2.67,frame.height/tall,1120/span);
      film.resize(span,tall,ratio);
      const g=film.begin(frame,t,frame.aspect);
      const w=Math.round(span*ratio),h=Math.round(tall*ratio);
      if(mask.width!==w||mask.height!==h){
        mask.width=w;mask.height=h;
        occlusion.setTransform(w/span,0,0,h/tall,0,0);
      }
      const hd={g,still:quiet,mask:occlusion,span,tall,xPad,yPad};
      g.save();g.translate(xPad,yPad);
      d.marks(g,t,d.dt,hd);
      g.restore();
      film.U.actor.value.set(p.x-x+xPad,p.y-y+yPad);
      film.U.dimen.value.set(span,tall);
      film.end(frame,{flash:d.flash,blind:d.blind,panic:d.tension});
      scene.fog=null;scene.background.set(darkness);
      roomLight.color.set('#bbded1');roomLight.intensity=1.51;
      sun.color.set('#e0ecd8');sun.intensity=1.51;
      lamp.position.set(p.x+cos(p.angle)*25,25,p.y+sin(p.angle)*25);
      lamp.color.set('#ffeabe');lamp.intensity=p.hiding?0:590;
      back.position.set(p.x,46,p.y);back.color.set('#c7ffea');back.intensity=526;
      rim.intensity=0;
      nurse.visible=!!hd.monsterVisible;
      apparition(d,hd,quiet,false);move(d,quiet,true);
      renderer.render(scene,camera);
    }
    function corridorView(d,frame,quiet){
      const title=d.view==='title',t=d.t;
      const m=d.monster,p=d.player;
      const creep=title?0:quiet?0:sin(m.walkPhase);
      const yaw=title?(quiet?0:.036*sin(t*.32)):d.angle;
      const x=title?106+(quiet?0:9*sin(t*.22)):m.x;
      const z=title?496:m.y;
      const distance=hypot(p.x-x,p.y-z),direction=Math.atan2(p.y-z,p.x-x)-yaw;
      const inView=abs(Math.atan2(sin(direction),cos(direction)));
      const near=!title&&d.los&&!p.hiding?clamp((35-distance)/18)*clamp((.92-inView)*3):0;
      const lift=near*near*(3-2*near),wide=clamp((frame.aspect-.7)/.55);
      const pitch=title?-.037:.104+creep*.016+lift*(.22+wide*.104);
      scene.fog=haze;scene.background.set(title?darkness:red);
      haze.color.set(title?darkness:red);haze.density=title?.008:.0077;
      eyes.aspect=frame.aspect;
      const fov=Math.max(1.114,2*Math.atan(.592/eyes.aspect))+lift*(.115+wide*.204);
      eyes.fov=fov*180/PI;
      eyes.position.set(x,title?17.31:10.83+creep*.78+(quiet?0:sin(t*2.6)*.38),z);
      eyes.rotation.set(pitch,-PI/2-yaw,quiet?0:.021*creep,'YXZ');
      eyes.updateProjectionMatrix();
      roomLight.color.set(title?'#aaeacf':'#f29179');roomLight.intensity=title?.69:.73;
      sun.color.set(title?'#b2ccc0':'#ffbe9b');sun.intensity=.29;
      lamp.position.set(x,22,z);lamp.color.set(title?'#accbb9':'#f28570').lerp(clinical,lift*.46);
      lamp.intensity=title?270:363;
      back.position.set(x+cos(yaw)*45,41,z+sin(yaw)*45);
      back.color.set(title?'#a2ffdb':'#edc6b2');back.intensity=title?1037:988;
      rim.position.set(x+cos(yaw)*136,24,z+sin(yaw)*136);
      rim.color.set(title?'#ef9f70':'#ef5939');rim.intensity=title?758:675;
      for(const site of fixtures){
        const dim=!title&&hypot(site.x-x,site.z-z)<129;
        const glitch=quiet?1:.74+.25*sin(t*5.2+site.phase);
        site.bank.color.set(dim?'#ff8f72':'#cfefd4');
        site.halo.material.color.copy(site.bank.color);
        site.halo.material.opacity=.25*glitch;
        site.light.material.opacity=(dim?.16:.28)*glitch;
      }
      nurse.visible=title;
      apparition(d,null,quiet,title);
      medic.visible=false;
      const g=film.begin(frame,t);
      if(!title){
        const D=distance,delta=inView;
        const halfWidth=Math.atan(Math.tan(fov/2)*eyes.aspect);
        d.visible=!p.hiding&&d.los&&D>8&&D<310&&delta<halfWidth;
        d.centered=d.visible&&delta<halfWidth*.6;
        d.curtain=!!p.hiding&&d.los&&D<230&&delta<halfWidth*.68;
        move(d,quiet,false);
        for(const hand of grip)hand(d,quiet,fov);
        if(d.heat>.6&&d.portraits?.length){
          g.save();g.globalAlpha=clamp((d.heat-.6)*2.5)*.46*(quiet?1:.7+.3*sin(t*12));
          g.drawImage(d.portraits[quiet?0:Math.floor(t*6)%2],46,72,148,188);g.restore();
        }
      }
      film.end(frame,{panic:title?.27:Math.max(.51,d.tension,d.heat)});
      renderer.render(scene,eyes);
    }
    return {scene,dispose(){
      faces.forEach(m=>m!==skinMask.map&&m.dispose());
      for(const [card,stitch] of papers){
        if(card!==identity.map)card.dispose();
        if(stitch!==patch.map)stitch.dispose();
      }
    },render(d,frame){
      if(!ready){
        geometry(d);
        faces=d.portraits?.map(c=>texture(c))||[];
        if(faces.length>0)skinMask.map=faces[0];
        ready=true;
      }
      const plan=d.view==='map';
      const quiet=frame.reducedMotion||frame.lowFlash;
      film.U.bond.value=d.view==='link'?1:0;
      film.U.stress.value=d.view==='link'?d.heat||0:0;
      roof.visible=!plan;overhead.visible=plan;eyes.visible=d.view==='link';
      updateEquipment(d,quiet);
      if(plan)mapView(d,frame,quiet);
      else corridorView(d,frame,quiet);
    }};
  }
})(window);
