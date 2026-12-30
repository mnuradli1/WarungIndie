// A gate, pedicab and tow truck seen from the night shift.
// All street furniture is batched by hinge, with one atlas for the sachets.
(function(global){
  'use strict';
  const tau=Math.PI*2,sin=Math.sin,cos=Math.cos;
  function gen(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
  function label(T,parent,word,second,fg,bg,x,y,z,w,h,angle=0){
    const c=document.createElement('canvas');c.width=384;c.height=Math.round(c.width*h/w);
    const g=c.getContext('2d'),m=c.width/2,l=c.height;
    g.fillStyle=bg;g.fillRect(0,0,c.width,l);
    g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(4,4,c.width-8,l-8);
    g.lineWidth=1;g.strokeRect(9,9,c.width-18,l-18);
    g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';
    g.font='bold '+Math.floor(l*(second?.4:.69))+'px Georgia,serif';g.fillText(word,m,l*(second?.365:.56),343);
    if(second){
      g.font='bold '+Math.floor(l*.18)+'px monospace';g.fillText(second,m,l*.715,306);
    }
    const r=gen(4482);
    for(let i=0;i<410;i++){g.fillStyle=r()>.5?'#18130555':'#a4865433';g.fillRect(r()*384,r()*l,r()*6,.3+r()*2)}
    const map=new T.CanvasTexture(c);map.anisotropy=4;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);mesh.rotation.y=angle;parent.add(mesh);
    return mesh;
  }

  function build(T,scene,glow){
    const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x242733,shininess:17,side:T.DoubleSide});
    const {bone,tone,rod,loft,box,ball,seam,finish}=global.NightVisitors.geometry(T,mat);
    const yard=bone(scene),r=gen(44159);
    const iron=0x282f34,cream=0xc5a668,stone=0x545952,clay=0x664336,dark=0x15191b;
    function halo(parent,x,y,z,color,size){
      const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,depthWrite:false,blending:T.AdditiveBlending,transparent:true}));
      s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s;
    }
    // A pair of red brick pillars flanking the path to the graves.
    const portal=bone(yard,-1.78,0,-4.13);
    const gate=bone(portal,-.84,0,.261);
    for(let s of [-1,1]){
      box(portal,0x222425,s*1.089,1.245,0,.55,2.49,.52);
      for(let i=0;i<17;i++){
        const h=.22+i*.129;
        box(portal,tone(clay,.56+r()*.74),s*1.09,h,.012,.53,.121,.578,[0,.006*sin(i),0]);
        if(i%3!==0)box(portal,stone,s*1.09+(i%2?.1:-.082),h,.305,.012,.121,.01);
      }
      for(const [y,w,h,col] of [[.12,.8,.245,iron],[.296,.676,.128,stone],[.491,.617,.052,stone],[1.964,.626,.089,cream],[2.27,.744,.129,stone],[2.389,.681,.091,iron]]){
        box(portal,col,s*1.091,y,.014,w,h,w*.94);
      }
      box(portal,0x4f382d,s*.765,2.664,.047,1.778,.12,1.336,[0,0,-s*.365]);
      for(let i=0;i<12;i++)rod(portal,i%2?0x51362f:0x644b40,[s*i*.137,3.021-i*.052,-.577],[s*i*.137,3.021-i*.052,.746],.07,.073,6);
      for(let i=0;i<4;i++)box(portal,0x45342b,s*(1.52+.062*i),2.478+i*.063,.068,.244-i*.041,.071,1.32);
      rod(portal,iron,[s*1.068,1.86,.349],[s*1.068,1.86,.536],.019);
      box(portal,0xb88a4d,s*1.068,1.725,.514,.162,.229,.152);
      box(portal,iron,s*1.068,1.842,.514,.202,.061,.181);
      const sconce=halo(portal,s*1.068,1.716,.604,0xffc673,.68);
      sconce.material.opacity=.52;
    }
    box(portal,0x4b362c,0,2.362,.337,2.74,.322,.224);
    label(T,portal,'KAMBOJA','TAMAN MAKAM   •   1962','#c5af7d','#1a2e26',0,2.334,.49,1.904,.462);
    rod(portal,0x745044,[0,3.053,-.69],[0,3.053,.806],.087);
    box(portal,0x2c3330,0,.045,.16,2.04,.091,1.4);
    for(let i=0;i<5;i++)box(portal,i%2?0x373e38:0x4d5045,0,.024,-.92-i*.61,1.02,.05,.542);
    for(let i=0;i<=10;i++){
      const x=i*.164;
      const h=1.52+.188*sin(i*Math.PI*.1);
      rod(gate,iron,[x,.124,0],[x,h,0],.015,.015,5);
      rod(gate,cream,[x,h,0],[x,h+.088,0],.042,.001,4);
    }
    for(let y of [.17,.58,1.413])box(gate,iron,.82,y,0,1.68,.051,.045);
    box(gate,0x483525,1.416,.97,.044,.177,.18,.06);
    label(T,gate,'TUTUP','PUKUL   17.00','#a79c81','#47271b',.77,1.07,.061,.817,.348);
    for(let s of [-1,1]){
      for(let i=0;i<14;i++){
        const x=i*.996-6.34+s*.31,z=-4.874-(s+1)*.84-r()*1.242;
        if(x>-2.69&&x<-.85)continue;
        const grave=bone(yard,x,.003,z);
        grave.rotation.y=r()*.48-.29;grave.rotation.z=r()*.038-.019;
        box(grave,0x30372e,0,.07,-.333,.6,.14,1.186);
        box(grave,0x3b3e36,0,.151,-.35,.501,.051,1.087);
        const col=tone(stone,.64+.71*r());
        const marker=bone(grave,0,.131,.044);marker.rotation.z=(r()-.5)*.297;
        loft(marker,col,[[0,.169,.081],[.099,.178,.087],[.136,.143,.056],[.508,.143,.056],
          [.549,.164,.068],[.568,.13,.059],[.632,.078,.041],[.652,.029,.025],[.663,.001,.001]],8);
        box(marker,0x393b34,0,.353,.056,.201,.231,.012);
        for(let j=0;j<3;j++)box(marker,0x898778,0,.398-.05*j,.065,.152-r()*.06,.012,.003);
        for(let a=0;a<4;a++){
          const px=r()*.73-.41;rod(grave,0x445136,[px,.133,.249],[px-.051+r()*.11,.155+r()*.21,.186],.019,.001,3);
        }
      }
    }
    // Kamboja forks, aerial roots, ragged leaf clusters and a few blooms.
    for(const [x,z,h] of [[-3.57,-4.49,2.26],[1.537,-5.63,2.606],[4.716,-6.05,3.235],[-.235,-8.01,2.922],[-6.08,-5.61,3.535]]){
      const tree=bone(yard,x,0,z);
      const bark=0x43423b;
      loft(tree,bark,[[0,.47,.39],[.545,.253,.24,0,-.052],[1.16,.204,.237,-.075,.1],[h-.56,.185,.18,.021,.172],[h,.099,.121,0,.1]],9,(v,a)=>.71+.26*cos(3*a));
      for(let i=0;i<6;i++){
        const a=tau*i/6+.176;
        rod(tree,bark,[0,.353,0],[cos(a)*.716,.027,sin(a)*.665],.177,.026,5);
        const bx=.1+cos(a)*(.5+.195*r()),by=h-.226+.665*r(),bz=sin(a)*.716;
        rod(tree,bark,[.116,h-.729,.027],[bx,by,bz],.105,.066);
        for(let j=0;j<2;j++){
          const b=a+(.65*j-.325);
          const top=[bx+cos(b)*.84,by+.175+r()*.645,bz+sin(b)*.647];
          rod(tree,bark,[bx,by,bz],top,.071,.025,6);
          for(let k=0;k<3;k++){
            const t=b+k*1.95,dx=top[0]+cos(t)*.172,dy=top[1]+r()*.19,dz=top[2]+sin(t)*.2;
            ball(tree,k%2?0x2a3a27:0x38462b,dx,dy,dz,.298,.054,.113,[.192,-t,.32+r()*.319],6);
            if(r()<.219)ball(tree,0xc0b280,dx,dy-.067,dz+.153,.036,.029,.038,null,5);
          }
        }
      }
    }

    // Three spoked wheels. The passenger is a debt reminder, never an
    // alternate way of identifying the customer at the counter.
    const becak=bone(yard,1.89,.018,-2.876),paint=0x267269,rust=0x863723;
    becak.rotation.y=-.54;
    function wheel(x,y,z,radius){
      for(let i=0;i<22;i++){
        const a=tau*i/22,b=tau*(i+1)/22;
        const rim=(t,k)=>[x,y+sin(t)*radius*k,z+cos(t)*radius*k];
        rod(becak,dark,rim(a,1),rim(b,1),.033,.033,5);
        rod(becak,0xaca288,rim(a,.892),rim(b,.892),.013,.013,4);
        if(i%2===0)rod(becak,0x948574,[x,y,z],rim(a,.9),.005,.005,3);
      }
      rod(becak,iron,[x-.081,y,z],[x+.081,y,z],.061,.062,8);
    }
    wheel(0,.351,-.874,.335);
    for(let s of [-1,1]){
      wheel(s*.555,.324,.452,.306);
      seam(becak,paint,[[0,.342,-.872],[s*.132,.696,-.421],[s*.485,.386,.116],[s*.475,.221,.995]],.036);
      seam(becak,cream,[[s*.481,.281,.981],[s*.493,.86,.917],[s*.506,.926,.239],[s*.484,.59,.121]],.023);
      box(becak,paint,s*.46,.517,.594,.063,.53,.778,[.163,0,0]);
      rod(becak,iron,[s*.445,.58,.341],[s*.435,1.426,.794],.016);
      ball(becak,cream,s*.423,.654,.988,.053,.048,.03);
    }
    box(becak,paint,0,.305,.635,.946,.125,.864);
    box(becak,rust,0,.564,.39,.916,.135,.515);
    box(becak,rust,0,.846,.165,.91,.61,.134,[.222,0,0]);
    box(becak,0x896740,0,.369,.991,.921,.23,.067);
    label(T,becak,'SRI REJEKI','','#e7c889','#20544a',0,.37,1.034,.671,.148);
    box(becak,dark,0,.858,-.471,.223,.061,.203);
    rod(becak,iron,[0,.686,-.416],[0,.856,-.452],.026);
    rod(becak,iron,[0,.711,-.161],[0,1.064,-.206],.021);
    rod(becak,iron,[-.33,1.073,-.219],[.33,1.073,-.219],.016);
    const hood=bone(becak,0,1.047,.248);
    for(let i=0;i<9;i++){
      const a=.39+i*.228;
      const p=[0,sin(a)*.622,.267+cos(a)*.677];
      box(hood,i%3===2?0x392c2d:0x493332,...p,1.135,.043,.187,[Math.PI*.5-a,0,0]);
      for(let j of [-1,1])ball(hood,0xa98548,.567*j,p[1],p[2],.022,.034,.094,[Math.PI*.5-a,0,0],6);
    }
    for(const s of [-1,1]){
      rod(becak,iron,[s*.467,.623,.288],[s*.47,1.478,.831],.019);
      rod(becak,iron,[s*.461,.624,.291],[s*.465,1.536,-.145],.016);
    }
    const fare=bone(becak,0,.596,.391);
    let debtor,mechanic;
    // The bench hides the lower body. Use the articulated visitor rig for
    // the driver and the fare, and only build them on the relevant branch.
    function seated(parent,profile,scale,level){
      const who=global.NightVisitors.make(T,{...profile,distant:true,seated:true,feetType:'boots',isGhost:true});
      who.root.scale.setScalar(scale);who.root.position.y=level-1.584*who.height*scale;
      parent.add(who.root);return who;
    }
    const chime=bone(fare,.231,.287,.294);
    ball(chime,0x95793d,0,.017,.028,.061,.038,.061);
    box(chime,cream,-.057,.016,.018,.041,.02,.026);
    const ring=halo(chime,0,.052,.102,0xf7d98d,.34);
    ring.material.opacity=.01;
    for(let s of [-1,1]){
      rod(fare,0x202327,[s*.108,.096,.021],[s*.124,.099,.296],.091);
      rod(fare,0x202327,[s*.124,.1,.296],[s*.129,-.215,.293],.073);
      box(fare,dark,s*.129,-.232,.314,.097,.068,.19);
    }
    // A red tow truck returns on a broken promise. The cut wire and
    // brass whistle persist through the rest of this shift, even on reload.
    const van=bone(yard,-2.341,.012,-3.021);
    const cab=0x853922;
    box(van,dark,0,.342,-.362,1.814,.342,2.61);
    box(van,cab,0,.783,-.376,1.817,.694,2.51);
    box(van,0x233632,0,1.912,-.539,1.911,.117,1.481);
    box(van,0x201e1a,0,1.182,-.442,1.793,.11,1.439);
    box(van,0x141819,0,.81,.913,1.092,.466,.117);
    box(van,0x93897a,0,.423,.946,1.961,.154,.205,[.006,.015,-.019]);
    for(let i=0;i<4;i++)box(van,0x675f56,0,.694+i*.085,.982,1.081,.028,.041);
    for(const s of [-1,1]){
      rod(van,iron,[s*.812,1.13,.266],[s*.823,1.924,.013],.072);
      rod(van,iron,[s*.812,1.13,-1.164],[s*.811,1.924,-1.169],.063);
      rod(van,dark,[s*.71,.369,.308],[s*.942,.369,.308],.335,.343,16);
      ball(van,0x614d37,s*.729,.874,.913,.178,.163,.072);
      ball(van,cream,s*.729,.874,.966,.147,.132,.036);
      box(van,0x34241a,s*.416,1.383,-.799,.556,.56,.133);
      rod(van,iron,[s*.806,1.251,.122],[s*1.059,1.44,.144],.018);
      box(van,dark,s*1.059,1.457,.147,.193,.268,.104);
      const beam=halo(van,s*.729,.889,1.087,0xffca85,.971);
      beam.material.opacity=.75;
    }
    label(T,van,'H 0100 A','','#d1b176','#1a1b17',0,.547,1.063,.667,.187);
    box(van,iron,0,2.069,-.384,1.272,.217,.323);
    label(T,van,'DEREK 714','','#efcd84','#38221d',0,2.069,-.213,1.231,.213);
    const windshield=new T.Mesh(new T.PlaneGeometry(1.545,.636),
      new T.MeshBasicMaterial({color:0x648e9e,transparent:true,opacity:.115,depthWrite:false}));
    windshield.rotation.x=-.286;windshield.position.set(0,1.585,.142);van.add(windshield);
    const driver=bone(van,-.419,1.226,-.315);
    const cabinLamp=halo(van,-.278,1.732,.086,0xf9c18a,.78);
    cabinLamp.material.opacity=.154;
    const cabinRay=new T.Mesh(new T.PlaneGeometry(.69,.34),new T.MeshBasicMaterial({
      map:glow,color:0xf7c27e,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.22
    }));
    cabinRay.position.set(-.398,1.876,-.497);van.add(cabinRay);
    // Rainwater and rails reflect the old sodium lamp. Fade highlights
    // before the first light of dawn.
    const puddle=new T.Mesh(new T.PlaneGeometry(.92,3.23),new T.MeshBasicMaterial({map:glow,color:0xcab278,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    puddle.position.set(1.224,.01,-2.024);puddle.rotation.x=-Math.PI/2;yard.add(puddle);
    const stamp=bone(scene,.538,.949,-.121);
    box(stamp,0x735f3c,0,0,0,.037,.036,.072);
    rod(stamp,0x90744e,[-.025,.007,.029],[.026,.007,.029],.029,.029,10);
    box(stamp,dark,0,.022,-.004,.023,.009,.014);
    seam(stamp,0x7b4126,[[.014,.006,.059],[.033,-.013,.113],[.115,-.016,.141],[.086,-.016,.193],[.012,-.016,.134],[0,.006,.064]],.004);
    finish([yard,gate,becak,hood,fare,chime,van,driver,stamp]);
    return function(st,t,frame,portrait,dawn){
      const still=frame.reducedMotion, safe=st.gate?.safe,missing=safe===false;
      stamp.visible=missing;
      const watched=!!st.debt && !st.rollCall;
      const haunted=!!(st.haunt||missing)&&!st.rollCall;
      const side=st.periphVis||0;
      gate.rotation.y=safe?.91:haunted?-.38:side*-.37;
      becak.visible=!st.rollCall;
      becak.position.x=portrait?1.268:1.98;
      becak.rotation.y=portrait?-.738:-.83;
      fare.visible=watched;
      if(watched){
        if(!debtor)debtor=seated(fare,{id:'bon',role:'g_gang',headgear:'long_hair',skin:0xb8ac99,coat:0x3d4743,accent:0x7d5140},.91,.653);
        const lean=Math.max(0,st.lookX||0),age=t-(st.signalTime??-5);
        const count=st.current?.bell||0;
        const heard=count&&age>=0&&age<.34*count;
        const pulse=heard?Math.pow(1-age%.34/.34,3):0;
        debtor.update(t,{still,look:-.66+lean*.52,nod:.55-lean*.63,offer:.61+pulse*.29,expose:lean*.53,talk:pulse*.8});
        fare.position.set(-.049-.103*lean,.596,.467+.074*lean);
        fare.rotation.y=.38+(still?0:.132*sin(t*1.33));
        fare.rotation.x=lean*.131;
        chime.rotation.z=still?0:pulse*.63;
        ring.material.opacity=.13+(frame.lowFlash?.14:.48)*pulse;
      }
      hood.rotation.x=-.12+(still?0:sin(t*.941)*.035);
      van.visible=haunted;
      if(haunted){
        if(!mechanic)mechanic=seated(driver,{id:'aji_714',role:'g_nisan',headgear:'towel',skin:0xc0ad94,coat:0x636b68,accent:0xb77531},.956,.372);
        const watch=Math.max(0,-st.lookX||0);
        mechanic.update(t,{still,look:watch*.64,nod:.77-watch,expose:watch*.82,offer:.85});
        van.position.x=(portrait?-1.25:-1.714)+(still?0:sin(t*.26)*.133);
        van.position.z=-2.597;
        van.rotation.y=.214;
        driver.visible=still||st.lookX<-.55||sin(t*1.8)>.14;
        driver.rotation.z=still?.02:cos(t*1.617)*.19;
      }
      puddle.material.opacity=(.213+(still?0:sin(t*5.16)*.02))*(1-dawn);
    };
  }

  function sachets(T,scene){
    const c=document.createElement('canvas');c.width=512;c.height=640;
    const g=c.getContext('2d');
    const rows=[['KOPI','Pahit','#862815','#2b1410'],['JAHE','Wangi','#b37317','#6b2417'],
      ['TEH','Melati','#426343','#182e26'],['SUSU','Kental','#3d5b67','#1d2d4b']];
    rows.forEach(([type,name,a,b],id)=>{
      g.save();g.translate(id%2*256,id>1?320:0);
      const ink=g.createLinearGradient(0,0,256,50);
      ink.addColorStop(0,b);ink.addColorStop(.26,a);ink.addColorStop(.91,a);ink.addColorStop(1,b);
      g.fillStyle=ink;g.fillRect(0,0,256,320);
      for(const y of [0,291]){
        for(let i=0;i<256;i+=6){
          g.fillStyle='#ffefa970';g.fillRect(i,y,2,29);
          g.fillStyle='#200d0c66';g.fillRect(i+2,y,2,29);
        }
      }
      g.strokeStyle='#edcf7b';g.lineWidth=3;g.strokeRect(11,35,234,248);
      g.translate(128,149);g.rotate(-.086);
      g.fillStyle='#e3b768';g.beginPath();g.ellipse(0,3,109,85,.06,0,tau);g.fill();
      g.fillStyle='#f5db9b';g.beginPath();g.ellipse(-3,-3,102,82,.07,0,tau);g.fill();
      g.fillStyle=b;g.textAlign='center';g.font='bold 62px Georgia,serif';g.fillText(type,0,5,184);
      g.font='italic 700 38px Georgia,serif';g.fillText(name,0,47);
      g.rotate(.086);g.fillStyle='#ffe98e';g.font='bold 19px monospace';
      g.fillText('BINTANG TIMUR',0,111);g.fillText('✦  ✦  ✦',0,-91);
      g.restore();
    });
    const atlas=new T.CanvasTexture(c);atlas.anisotropy=3;
    const wrapper=new T.MeshPhongMaterial({map:atlas,side:T.DoubleSide,specular:0x675948,shininess:17});
    const strips=[];
    for(let s of [-1,1]){
      const positions=[],uv=[],indexes=[],A=8,B=10;
      for(let i=0;i<4;i++){
        const start=positions.length/3,k=(i+(s>0?2:0))%4;
        for(let y=0;y<=B;y++)for(let x=0;x<=A;x++){
          const u=x/A,v=y/B,j=start+x+y*(A+1);
          const seal=y>0&&y<B;
          positions.push((u-.5)*.136+(seal?(u-.5)*.005:.003*cos(x*Math.PI)), -i*.156-v*.157,
            .019*sin(u*Math.PI)*sin(v*Math.PI)+.002*cos(x*3.12+i));
          uv.push((k%2+.01+.98*u)*.5,1-((k>>1)+.01+.98*v)*.5);
          if(x<A&&y<B)indexes.push(j,j+A+1,j+1,j+1,j+A+1,j+A+2);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(indexes);geo.computeVertexNormals();
      const strip=new T.Mesh(geo,wrapper);strip.position.set(s*1.098,2.167,-.249);
      strip.rotation.y=-s*.33;scene.add(strip);strips.push(strip);
    }
    return strips;
  }

  function insects(T,parent){
    const wing=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(7*6*3),3);
    p.setUsage(T.DynamicDrawUsage);
    wing.setAttribute('position',p);
    const m=new T.Mesh(wing,new T.MeshBasicMaterial({color:0xebd398,side:T.DoubleSide}));
    m.frustumCulled=false;m.userData.dynamic=true;
    parent.add(m);
    return function(t,still,missing){
      m.visible=!missing;
      if(missing)return;
      for(let i=0;i<7;i++){
        const p0=i*3.971,spin=still?p0:p0+t*(.99+.196*i);
        const r=.092+(i%4)*.032,x=r*cos(spin),z=r*sin(spin),y=-.492+.061*sin(1.415*spin+p0);
        const lift=still?.59:.49+.56*sin(t*(28+i)+p0);
        for(let s=0;s<=1;s++){
          const k=(i*2+s)*3,d=(2*s-1)*.014;
          p.setXYZ(k,x-.002,y,z-.005);
          p.setXYZ(k+1,x+d*(1-lift*.5),y+.012*lift,z-.008);
          p.setXYZ(k+2,x+.002,y-.004,z+.008);
        }
      }
      p.needsUpdate=true;
    };
  }
  global.MakamAngkringan={build,sachets,insects};
})(window);
