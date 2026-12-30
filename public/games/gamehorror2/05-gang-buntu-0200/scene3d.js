/* Gang Melati — the alley is continuous in both directions. One world metre
 * is one metre on the odometer, including the footprints and the rear chase.
 * Every anomaly reads the same event as the field recorder and journal. */
(function (window) {
  'use strict';
  if(!window.NightStage||!window.NightTunnels)return;
  window.GangMelatiStage=window.NightStage.create({build});
  function build(api) {
    const kit=window.NightTunnels.forge(api);
    const {T,scene,renderer,group,mesh,box,pane,rod,oval,link,wire,pack,pool,glow,sign,unlit,
      finish,texture,weather,random,surface,clamp}=kit;
    const {sin,cos,PI,abs,floor}=Math,rng=random(21345);
    const camera=new T.PerspectiveCamera(68,1,.045,45);
    scene.add(camera);
    const glass=kit.glass(240,380);
    const horizon=scene.background=new T.Color(0x4f5d68);
    scene.fog=new T.FogExp2(0x34414b,.096);

    // Warm pools of light spaced between the homes. The torch target moves
    // on a second axis so that glancing right can draw a visitor off the roof.
    const blue=kit.air(0x8cb9d7,0x63574d,.53);
    const glancing=kit.key(0xc4daf1,.53,-3,9,4);
    const bulbs=[-1,0,1].map(()=>kit.lamp(0xffae5b,7,0,3,0,7,1.62));
    const torch=new T.SpotLight(0xd1e9ff,18,13,.50,.84,1.55);
    const fill=kit.lamp(0xbfd6ef,.73,0,1.35,0,4,1.75);
    scene.add(torch,torch.target);
    const copper='#774434',wireDark='#141516',twine='#655546',rust='#513728',cream='#b69b74';
    function dampMaterial(colour,seed,kind='plaster') {
      const skin=surface(512,384,(g,w,h,r)=>{
        kit.patina(g,w,h,r,colour,kind);
        const wall=kind==='plaster';
        const band=g.createLinearGradient(0,0,0,h);
        band.addColorStop(0,'#050507b0');band.addColorStop(.14,'#17191716');
        band.addColorStop(.69,'#37381c17');band.addColorStop(1,'#10160bb5');
        g.fillStyle=band;g.fillRect(0,0,w,h);
        for(let j=0;j<9;j++){
          const x=r()*w;
          for(let v=0;v<85;v++){
            const y=r()**3*(wall?151:60);
            g.fillStyle=r()<.63?'#30241527':'#15221f2b';
            g.fillRect(x+(r()-.5)*39,y,r()**4*7+1,r()**3*90+9);
          }
        }
        for(let v=0;v<3200;v++){
          const x=r()*w,y=r()<.6?h-r()**3*h*.32:r()*h;
          g.fillStyle=r()<.32?'#eaddbd52':r()<.47?'#14201c59':'#3b221242';
          g.fillRect(x,y,r()**3*6+.5,r()**4*11+.5);
        }
        if(wall){
          for(let j=0;j<16;j++){
            let x=r()*w,y=r()*h;
            g.strokeStyle='#1d221e91';g.lineWidth=r()*2;g.beginPath();g.moveTo(x,y);
            for(let n=0;n<13;n++){
              x+=r()*16-8;y+=r()*12;g.lineTo(x,y);
            }
            g.stroke();
          }
          g.fillStyle='#0f11118c';g.fillRect(0,h-72,w,72);
          g.strokeStyle='#441b164e';g.lineWidth=1.2;
          for(let j=0;j<12;j++){
            const x=5+j*1.33;
            g.beginPath();g.moveTo(x,179+j);g.lineTo(x+21,197);g.stroke();
          }
        }
      },seed);
      const map=texture(skin);
      return new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.015,shininess:12,specular:0x1c1916});
    }
    const plaster=['#94897c','#797769','#64706d','#8a7761'].map((c,j)=>dampMaterial(c,55+j));
    const wood=dampMaterial('#704835',55,'wood');
    const steel=finish('#647476','steel',23);
    const asphalt=surface(512,512,(g,w,h,r)=>{
      g.fillStyle='#434345';g.fillRect(0,0,w,h);
      for(let i=0;i<195;i++){
        g.fillStyle=r()<.55?'#00000014':'#9eabb522';
        g.beginPath();g.ellipse(r()*w,r()*h,r()*42+2,r()*16+1,r()*.65,0,PI*2);g.fill();
      }
      for(let i=0;i<48;i++){
        let x=r()*w,y=r()*h;
        g.strokeStyle='#11100ed8';g.lineWidth=r()**2*1.5+.4;
        g.beginPath();g.moveTo(x,y);
        for(let k=0;k<14;k++){x+=r()*20-8;y+=r()*14-5;g.lineTo(x,y)}g.stroke();
      }
      for(let i=0;i<9600;i++){
        const x=r()*w,y=r()*h;
        g.fillStyle=r()<.55?'#c1d2e166':'#00000066';g.fillRect(x,y,r()*3+.4,r()**3*2+.5);
      }
      weather(g,38);
    },909);
    const paved=texture(asphalt,1,12);
    const road=new T.MeshPhongMaterial({color:0x657989,map:paved,specular:0x87949a,shininess:43,
      bumpMap:paved,bumpScale:.034});
    const paper=sign('Gg. MELATI   /   RT 04','#ddd8ac','#134136',512,98);
    const warung=sign('WARUNG  BU  SRI','#46200e','#e9b565',384,91);
    const kos=sign('TERIMA KOS','#461d16','#c8c3ac',224,94);
    const warning=sign('AWAS ANJING','#29201b','#d5ba85',240,84);
    const amber=unlit('#ffc88a'),teal=unlit('#7e9eab'),dark=unlit('#090a0b');
    const ember=unlit('#f2be79');
    const roadLength=24,bay=4;
    const pavement=pane(scene,road,0,0,0,3.65,48);pavement.rotation.x=-PI/2;
    // Long vertical reflections, projected onto the receding ground.
    // Faint light from behind the shutters gets caught on the wet concrete.
    const glare=surface(256,512,(g,w,h,r)=>{
      for(let i=0;i<980;i++){
        const x=Math.abs((r()+r())*.5-.5),y=r()*h;
        g.fillStyle=r()<.5?'#d3efe76b':'#989c923c';
        g.fillRect(w*.49+x*72+(r()-.5)*22,y,(.5+r()**4*104)*(r()<.5?1:-1),.76+r()*1.64);
      }
      g.globalCompositeOperation='destination-in';
      const fall=g.createLinearGradient(0,0,0,h);
      fall.addColorStop(0,'#ffffff00');fall.addColorStop(.45,'#ffffffff');fall.addColorStop(1,'#ffffff00');
      g.fillStyle=fall;g.fillRect(0,0,w,h);
    },893);
    const sheen=unlit('#edae66',{map:texture(glare),blending:T.AdditiveBlending,opacity:.74,depthWrite:false,transparent:true});
    const cool=unlit('#64a1da',{map:texture(glare),blending:T.AdditiveBlending,opacity:.66,depthWrite:false,transparent:true});
    const greenHaze=[];
    const puddleTexture=texture(surface(192,384,(g,w,h,r)=>{
      // Broken, stretched reflections between raised patches of asphalt.
      for(let i=0;i<435;i++){
        const y=r()*h,mid=Math.sin(y*.58)*4+w*.5+(r()-.5)*25;
        const width=8+r()**3*120;
        g.fillStyle='rgba(229,233,240,'+(sin(y/h*PI)**2*(.18+r()*.49))+')';
        g.fillRect(mid-width/2,y,width,.5+r()**2*2.6);
      }
    }));
    const shimmer=unlit('#ffc17a',{map:puddleTexture,transparent:true,opacity:.41,depthWrite:false,blending:T.AdditiveBlending});
    const puddles=[];
    const rainy=unlit('#abd0ea',{map:puddleTexture,transparent:true,opacity:.29,depthWrite:false,blending:T.AdditiveBlending});
    const lampGlints=[];
    const houses=[];
    const swatches=[plaster[2],plaster[0],plaster[1]];
    const curvedEdge=surface(256,256,(g,w,h)=>{
      for(const k of [0,1,2,3]){
        const shade=g.createLinearGradient(0,0,0,42);
        shade.addColorStop(0,'#0a0908c2');shade.addColorStop(.42,'#08070a59');shade.addColorStop(1,'#0f110e00');
        g.fillStyle=shade;g.fillRect(0,0,w,44);
        g.translate(w,0);g.rotate(PI*.5);
      }
    });
    const trim=new T.MeshBasicMaterial({map:texture(curvedEdge),transparent:true,depthWrite:false});
    const streetNumbers=Array.from({length:8},(_,i)=>sign(String(2+i*2).padStart(2,'0'),'#291d16','#d2bc87',64,44,28));
    const leaf=new T.SphereGeometry(1,7,5),silk=finish('#a5977a','linen',2);
    function pot(parent,x,y,z) {
      const g=group(parent,x,y,z);
      rod(g,'#6c392a',0,.125,0,.092,.25,.155);
      rod(g,'#a47451',0,.238,0,.162,.044,.165);
      rod(g,'#170f09',0,.264,0,.145,.012);
      for(let j=0;j<9;j++){
        const a=j*2.394, h=.37+rng()*.33,r=.05+rng()*.21;
        const dx=sin(a)*r,dz=cos(a)*r;
        link(g,'#61683f',[0,.22,0],[dx,h,dz],.009);
        const l=mesh(g,leaf,['#264324','#314e30','#667548'][j%3],dx,h,dz,.046,.143,.012);
        l.rotation.y=a;l.rotateX(1.1-rng()*.76);
      }
    }

    // Storefront fronts are authored in a local XY plane; positive Z faces
    // the lane. Alternate timber leaves, painted shutters and barred windows.
    function frontage(g,s,i) {
      const k=(i+(s>0?3:0))%6,upper=2.91+(i%3)*.18;
      const side=group(g,s*1.78,0,-(i%6+.5)*bay);side.rotation.y=-s*PI*.5;
      box(side,plaster[k%4],0,upper*.5,-.16,4.04,upper,.31);
      box(side,swatches[k%3],0,.36,.003,4,.69,.038);
      box(side,'#94876f',0,.71,.018,4,.036,.049);
      box(side,'#202629',0,.115,.10,4,.23,.24);
      box(side,'#676d67',0,.243,.115,4,.033,.25);
      box(side,plaster[(k+1)%4],0,upper+1.49,-.52,4.01,3.2,.74);
      box(side,'#112027',0,upper+1.37,-.134,1.48,1.32,.08);
      for(let j=0;j<3;j++){
        box(side,k%2?dark:teal,(j-1)*.46,upper+1.38,-.09,.39,1.18,.014);
        for(let sl=0;sl<5;sl++)box(side,'#2e2924',(j-1)*.46,upper+.93+sl*.24,-.06,.45,.038,.04);
      }
      const x=k%2?-.71:.56;
      box(side,'#271e17',x,1.24,.032,1.62,2.29,.12);
      if(k===0||k===3){
        box(side,steel,x,1.32,.099,1.44,2.1,.035);
        for(let j=0;j<26;j++){
          box(side,j%3?'#535c5c':'#3a4b48',x,.33+j*.079,.128,1.4,.048,.054).rotation.x=-.21;
        }
        for(const signX of [-.68,.68])box(side,rust,x+signX,1.3,.159,.042,2.17,.048);
        box(side,'#23282b',x,.36,.188,.27,.09,.067);
        link(side,cream,[x,.35,.21],[x,.27,.21],.028);
        pane(side,k===0?warung:warning,x,2.52,.171,1.53,.34).rotation.z=k?.013:-.032;
      }else{
        for(let j=-1;j<=1;j+=2){
          box(side,wood,x+j*.332,1.29,.107,.63,2.06,.08);
          for(let d=0;d<3;d++){
            box(side,'#3e2619',x+j*.332,.68+d*.597,.156,.474,.487,.033);
            box(side,wood,x+j*.332,.68+d*.597,.181,.436,.44,.029);
          }
          rod(side,'#947444',x+j*.083,1.18,.222,.022,.217);
          for(const y of [1.08,1.29])oval(side,'#ac956f',x+j*.083,y,.21,.03,.026,.061,true);
        }
        pane(side,streetNumbers[(i+(s===1?2:0))%8],x+.085,2.17,.183,.266,.153);
        for(let col=-3;col<=3;col++){
          box(side,'#1a1a18',x+col*.18,2.52,.008,.133,.21,.04);
          box(side,'#968b74',x+col*.18,2.52,.042,.037,.232,.041).rotation.z=.55;
        }
      }
      const nx=x<0?.954:-1.029;
      box(side,'#231f21',nx,1.57,.065,.963,1.19,.13);
      box(side,k===3||k===2?amber:'#334040',nx,1.57,.138,.87,1.031,.023);
      for(let j=0;j<7;j++){
        box(side,'#393a37',nx+(j-3)*.135,1.57,.186,.024,1.08,.04);
      }
      for(let j=0;j<3;j++)box(side,'#271d19',nx,1.13+j*.421,.193,.91,.036,.042);
      box(side,'#555449',nx,1.01,.148,1.064,.086,.26);
      if(k===2){
        pane(side,kos,nx,1.69,.233,.74,.29).rotation.z=.082;
        for(let j=-2;j<=2;j++)box(side,'#938b73',nx+j*.09,1.52,.238,.062,.116,.008);
      }
      // Small objects at the threshold are also a scale reference for the shadow.
      if(k===4||k===5){
        for(let n=0;n<2;n++){
          const shoe=group(side,x+.27+n*.11,.278,.227);
          shoe.rotation.y=.24*n-.51;oval(shoe,'#241e1a',0,.002,0,.049,.019,.128,true);
          link(shoe,'#77776b',[-.049,.01,.043],[0,.044,.021],.009);
          link(shoe,'#77776b',[.049,.01,.043],[0,.044,.021],.009);
        }
      }
      if(k===0||k===4)pane(side,trim,x,1.31,.199,1.44,2.1);
      // Drain, porcelain fuse box and the rust-speckled tin awning.
      rod(side,'#515552',1.788,1.6,.143,.057,3.1);
      for(let j=0;j<3;j++)rod(side,rust,1.788,.49+j*.96,.143,.068,.074);
      box(side,steel,1.56,1.812,.103,.265,.451,.167);
      box(side,'#1c2424',1.56,1.887,.196,.165,.156,.028);
      box(side,'#c6b8a3',1.56,1.889,.211,.11,.062,.011);
      box(side,'#bc462d',1.616,1.721,.206,.021,.029,.019);
      const roof=group(side,0,upper,.39);roof.rotation.x=.155;
      box(roof,'#383e3e',0,0,.04,4.01,.041,.95);
      for(let j=-18;j<=18;j++)box(roof,j%5?'#606161':'#6b4233',j*.106,.015,.04,.024,.051,.95);
      box(roof,'#5a4134',0,-.055,.483,4.04,.067,.061);
      for(let q=-1;q<=1;q+=2)link(roof,'#5b4439',[q*1.48,-.45,-.32],[q*1.48,-.043,.408],.024);
      if((i+(s===1?1:0))%3===0)pot(side,nx,.26,.282);
      if(k===1){
        box(side,'#684628',nx,.415,.293,.924,.062,.429);
        for(const q of [-1,1])box(side,'#473024',nx+q*.361,.214,.312,.076,.417,.084);
        rod(side,'#9f8c70',nx-.223,.522,.284,.045,.155,.061);
        rod(side,'#9f8c70',nx+.117,.501,.306,.064,.112,.071);
      }
    }
    function stretch(index) {
      const root=group(scene),g=group(root);
      for(let i=index*6;i<index*6+6;i++){
        const z=-(i%6+.5)*bay;
        frontage(g,-1,i);frontage(g,1,i);
        for(let side=-1;side<=1;side+=2) {
          box(g,'#1b2020',side*1.45,.015,z,.178,.034,4);
          for(let j=0;j<42;j++)box(g,'#3f4c50',side*1.46,.042,z-1.95+j*.095,.211,.021,.045);
        }
        if(i%2===0){
          const bracket=group(g,0,0,z);
          rod(bracket,'#303433',-1.417,2.05,0,.059,4.1);
          for(let j=0;j<4;j++)rod(bracket,j%2?'#99805b':'#191817',-1.417,.42+j*.221,0,.062,.218);
          link(bracket,'#565b55',[-1.41,3.48,0],[-.15,3.16,0],.025);
          link(bracket,wireDark,[-1.41,2.92,0],[-.498,3.21,0],.014);
          rod(bracket,'#413d31',-.15,3.091,0,.175,.12,.068);
          oval(bracket,amber,-.15,3.016,0,.072,.102,.072,true);
          const gl=glow(root,'#ffbc78',-.15,2.949,z,2.33,2.33,.77);greenHaze.push(gl);
          lampGlints.push(glow(root,'#ffcf91',-.15,2.994,z,1.23,.186,.55));
          const p=pane(root,shimmer,-.154,.016,z+.23,1.87,4.85);p.rotation.x=-PI/2;puddles.push(p);
        }
        if(i%3===0) {
          link(g,'#312d25',[-1.75,2.96,z+.883],[1.73,2.96,z+.883],.024);
          const plank=group(g,.403,2.619,z+.88);plank.rotation.z=.034;
          for(const x of [-.648,.648])rod(plank,twine,x,.211,0,.011,.307);
          box(plank,'#695f44',0,0,0,1.63,.351,.065);
          pane(plank,paper,0,0,.034,1.602,.32);
          pane(plank,paper,0,0,-.034,1.602,.32).rotation.y=PI;
        }
        if(i%2){
          const sh=pane(root,rainy,1.1,.016,z,.81,4.13);sh.rotation.x=-PI/2;
        }
      }
      for(let n=0;n<8;n++){
        const x=-1.39+n*.29,h=4.1+n*.188;
        const points=[[x,h,-2]];
        for(let i=0;i<3;i++){
          const z=-i*8-2;
          points.push([x+sin(n)*.28,h-.39-(i%2)*.48,z-4],[x,h,z-8]);
          if(n===1)link(g,'#1d1d19',[x,h,z],[x+2.63,h-.48,z+.45],.017);
        }
        wire(g,wireDark,points,n%3?.013:.027,32,4);
      }
      for(let i=0;i<3;i++){
        const z=-i*8-2;
        const warm=pane(root,sheen,-.114,.019,z+.86,1.75,7.65);
        warm.rotation.x=-PI/2;
        const cold=pane(root,cool,.9,.019,z-3.42,1.21,5.3);
        cold.rotation.x=-PI/2;
      }
      pack(g);houses.push(root);
    }
    stretch(0);stretch(1);

    // The delivery cart, the black cat and the plastic coats are not
    // enemies. The phone beam should nevertheless pick them up at a distance.
    const cart=group(scene,1.06,0,0);
    const enamel=finish('#759275','steel',59);
    for(const x of [-.287,.287]){
      const wheel=mesh(cart,new T.TorusGeometry(.293,.031,7,24),wireDark,x,.325,0);
      wheel.rotation.y=PI*.5;
      for(let i=0;i<8;i++)link(cart,steel,[x,.33,0],[x,.33+.287*cos(i*.785),.287*sin(i*.785)],.008);
    }
    box(cart,enamel,0,.678,0,.59,.61,1.12);
    box(cart,wood,0,1.51,0,.68,.071,1.21);
    for(const x of [-.254,.254])for(const z of [-.513,.513])box(cart,wood,x,1.23,z,.047,.57,.047);
    box(cart,steel,0,1.06,0,.55,.032,1);
    for(let j=0;j<4;j++)rod(cart,'#dfd4b8',-.045,1.098+j*.048,.22,.081,.061,.124);
    rod(cart,'#94a5ab',.068,1.159,-.211,.172,.284);
    pane(cart,sign('BAKSO','#8c1f16','#c6b191',229,69),0,.747,.566,.545,.197);
    pack(cart);
    const cat=group(scene);
    oval(cat,'#141518',0,.197,0,.206,.095,.084);
    oval(cat,'#15151a',.17,.246,0,.075,.075,.077,true);
    for(const s of [-1,1]){
      rod(cat,'#1a1917',.16,.31,.044*s,.042,.09,.002,4);
      oval(cat,unlit('#b9d997'),.212,.262,.048*s,.013,.011,.011,true);
    }
    wire(cat,wireDark,[[-.15,.22,0],[-.31,.29,.02],[-.33,.44,0],[-.42,.42,0]],.019);
    const paws=[];
    for(let j=0;j<4;j++)paws.push(rod(cat,wireDark,j%2?.104:-.102,.097,j>1?.043:-.04,.026,.181));
    const coat=group(scene,1.242,1.39,0);
    oval(coat,'#282822',0,.38,0,.136,.189,.12);
    rod(coat,'#3f4639',0,-.293,0,.293,1.18,.179,12);
    for(const s of [-1,1]){
      link(coat,'#444733',[s*.183,.232,0],[s*.251,-.441,.09],.094,.106);
      link(coat,'#9d9b80',[s*.116,.029,.194],[s*.116,-.003,.195],.015);
    }
    pack(coat);
    const cloth=group(scene,0,2.61,0);
    wire(cloth,twine,[[-1.74,.471,0],[0,.303,.017],[1.78,.48,0]],.009);
    const linen=surface(256,256,(g,w,h,r)=>{
      kit.patina(g,w,h,r,'#d1c8af','linen');
      g.strokeStyle='#6e2219';g.lineWidth=10;g.lineCap='round';g.save();g.translate(125,142);
      g.rotate(-.255);g.fillStyle='#531c16';g.beginPath();g.ellipse(0,0,26,31,0,0,PI*2);g.fill();
      for(let j=-2;j<=2;j++){
        g.beginPath();g.moveTo(8*j,-8);g.lineTo(18*j,-66+6*j*j);g.stroke();
      }
      for(let j=0;j<100;j++)g.fillRect((r()-.5)*69,r()**3*84,1+r()*2,3+r()*9);g.restore();
    });
    const rag=new T.MeshLambertMaterial({map:texture(linen),side:T.DoubleSide});
    const laundry=pane(cloth,silk,.563,-.089,0,.89,.921);
    for(let i=0;i<3;i++)box(cloth,'#9d7565',.228+i*.31,.382,0,.039,.112,.039);
    for(let j=0;j<11;j++)link(cloth,'#514e4a',[-.86+j*.011,.322,0],[-.891+j*.017,-.18,0],.036,.039);
    const flyer=group(scene,1.38,1.56,0);flyer.rotation.y=-1.18;
    const regular=sign('DIKONTRAKKAN','#232926','#cdbd91',256,148,24),bloody=sign('JANGAN TOLEH','#73190d','#c9b799',256,148,25);
    const notice=pane(flyer,regular,0,0,0,.729,.425);notice.rotation.z=-.12;
    const chalk=pane(scene,sign('PULANG','#e0daba','#323839'),-1.463,1.327,0,1.411,.443);chalk.rotation.y=1.31;
    const shutters=group(scene,-1.24,1.58,0);shutters.rotation.y=.983;
    for(const s of [-1,1]){
      box(shutters,'#412f24',s*.161,0,0,.294,1.34,.084);
      oval(shutters,unlit('#efebbe'),s*.021,.046,.019,.01,.007,.006,true);
    }
    // Stained chalk door against the sudden brick barrier. A slit opens
    // along its right edge as soon as the player lowers the torch.
    const dead=group(scene),gap=group(dead,0,0,.013);
    const brick=finish('#8f5037','plaster',42);
    const barrier=group(dead);
    box(barrier,'#736660',0,1.7,-.27,3.58,3.5,.18);
    for(let j=0;j<23;j++)for(let i=-6;i<=6;i++)
      box(barrier,j%4?brick:'#7b4937',i*.31+(j%2)*.14,.062+j*.151,-.084,.293,.14,.147+rng()*.012);
    for(const s of [-1,1])box(barrier,cream,s*.52,1.053,.014,.025,2.11,.019);
    box(barrier,cream,0,2.12,.011,1.07,.028,.024);
    pane(barrier,sign('07','#e8debc','#442920',120,72),0,1.842,.029,.338,.215);
    box(gap,dark,.414,1.052,.012,.182,2.1,.011);
    for(let j=0;j<4;j++)link(gap,'#e7d0a3',[.454,1.091+j*.039,.092],[.287+j*.01,1.087+j*.039,.114],.017);
    oval(gap,unlit('#fff4bc'),.428,1.603,.092,.021,.014,.01,true);
    pack(barrier);
    const gate=group(scene,0,0,-162);
    for(const x of [-1,1])box(gate,plaster[0],x*1.36,1.75,0,.33,3.5,.39);
    box(gate,plaster[0],0,3.25,0,3.2,.45,.49);
    pane(gate,sign('GANG MELATI   /   KELUAR','#ffebbe','#16493c',512,96),0,3.28,.25,2.51,.401);
    const day=glow(gate,'#fddda6',0,1.5,-.55,8.6,8.6);
    const porch=group(scene);
    const leafDoor=group(porch,.683,0,.022);
    box(porch,wood,0,1.43,-.143,1.56,2.78,.17);
    box(porch,dark,0,1.23,-.049,1.36,2.46,.017);
    for(let j=0;j<12;j++)box(leafDoor,wood,-.056-j*.091,1.21,0,.084,2.422,.153);
    rod(leafDoor,cream,-.969,1.176,.109,.023,.196);
    const plateCanvas=surface(138,82),plateMap=texture(plateCanvas,1,1,true);
    pane(porch,unlit('#f2dda8',{map:plateMap}),0,2.627,.014,.48,.248);
    const sorceress=window.NightTunnels.visitor(kit,scene,'old_woman','#7f7166');
    const revenant=window.NightTunnels.visitor(kit,scene,'pocong','#d4c7a7',true);
    const eaves=window.NightTunnels.visitor(kit,scene,'kuntilanak','#938176');
    const shade=pool(scene,'#010101',0,.026,0,1.4,1,.92);
    const lantern=kit.lamp(0xffc584,0,0,2,0,4,1.4);
    const glintOnFace=kit.lamp(0x9abfc9,0,0,1.7,0,3,1.63);
    // A 3D slice of the homeowner's face and a second face visible only
    // if she learned to use the number of a previous resident.
    const peeper=group(porch,-.431,1.596,.013);
    const plates=['old_woman','shadow'].map(kind=>new T.MeshLambertMaterial({map:texture(
      window.HorrorArtisanal.bakePortrait(kind,1,{w:96,h:124})),alphaTest:.25,emissive:0x130d09}));
    pane(peeper,plates[0],0,0,.005,.426,.542);
    const twin=pane(peeper,plates[1],.046,0,.012,.393,.511);
    for(let j=0;j<4;j++)link(leafDoor,'#938777',[-1.142,1.02+j*.043,.007],[-1.03,1.033+j*.044,.104],.013);
    pack(leafDoor);
    let doorNumber=-1;
    function resident(visit,n,t) {
      if(doorNumber!==n) {
        const c=plateCanvas.getContext('2d');
        c.fillStyle='#e4d5ad';c.fillRect(0,0,138,82);
        c.fillStyle='#221b15';c.font='bold 70px monospace';c.textAlign='center';c.fillText(String(n).padStart(2,'0'),69,66);
        plateMap.needsUpdate=true;doorNumber=n;
      }
      const changed=n%2===1;
      leafDoor.rotation.y=changed?.71+sin(t*2)*.094:.175;
      peeper.rotation.z=.28*sin(t*1.9);
      peeper.position.x=changed?-.336:-.53;
      twin.visible=changed&&!!visit.copy;
      twin.position.x=.11*sin(t*1.4)+.058;
    }
    // Phone corner and fingers are attached to the wrist, not screen pixels.
    const phone=group(camera),phoneBase=group(phone);
    const phoneFace=texture(surface(240,475,(g,w,h,r)=>{
      const b=g.createLinearGradient(0,0,w,h);
      b.addColorStop(0,'#394953');b.addColorStop(.24,'#10262a');b.addColorStop(.8,'#19282c');b.addColorStop(1,'#152126');
      g.fillStyle=b;g.fillRect(0,0,w,h);
      g.font='bold 15px monospace';g.fillStyle='#e0dcca';g.fillText('02:00',16,26);
      g.fillStyle='#939c9c';
      for(let j=0;j<4;j++)g.fillRect(157+j*6,23-3*j,4,4+j*3);
      g.strokeStyle='#cfdad6';g.lineWidth=2;g.strokeRect(191,14,26,11);g.fillRect(218,17,3,5);
      g.fillStyle='#c98d69';g.fillRect(194,17,5,5);
      g.fillStyle='#c5d6d7';g.font='bold 14px monospace';g.fillText('SENTER',92,202);
      g.beginPath();g.arc(118,126,41,0,2*PI);g.stroke();
      g.fillRect(112,117,12,29);g.fillRect(106,108,24,7);g.fillRect(114,99,8,2);
      for(let j=0;j<175;j++){
        const x=r()*w,y=r()*h;
        g.fillStyle='#ace8f447';g.fillRect(x,y,1.6,r()*4);
      }
      g.strokeStyle='#82939e8e';g.lineWidth=1.8;
      for(let i=0;i<6;i++) {
        g.beginPath();g.moveTo(60,82);
        for(let j=0;j<5;j++)g.lineTo(60+sin(i*1.1)*j*25+r()*9,82+cos(i*1.1)*j*28+r()*12);
        g.stroke();
      }
    }));
    const panel=unlit('#9faeb0',{map:phoneFace});
    box(phoneBase,'#181b1e',0,-.002,0,.078,.151,.008);
    box(phoneBase,'#101215',0,-.002,.004,.077,.15,.007);
    pane(phone,panel,0,-.002,.008,.071,.135);
    box(phoneBase,'#303336',0,.069,.008,.019,.0011,.001);
    for(let f=0;f<3;f++){
      oval(phoneBase,'#885341',-.04,.011-f*.016,.002,.012,.008,.013,true);
      oval(phoneBase,'#bf917c',-.035,.011-f*.016,.012,.005,.005,.003,true);
    }
    for(let i=0;i<16;i++)oval(phoneBase,'#4b5257',(rng()-.5)*.061,.063-rng()*.061,.008,.00048,.00089,.00052,true);
    pack(phoneBase);

    const tracks=Array.from({length:8},()=>{
      const g=group(scene),p=group(g);
      oval(p,'#0e1012',0,0,0,.057,.006,.121);
      for(let j=-2;j<=2;j++)oval(p,'#151214',j*.022,.011,.135-.003*j*j,.013,.005,.015,true);
      return {g,shine:pool(g,'#a8ebdd',0,0,0,.39,.51,.43,true),print:pack(p)};
    });
    const drops=api.quality==='detail'?420:260;
    const rainLines=new Float32Array(drops*6),fall=new T.BufferGeometry();
    const coords=new T.BufferAttribute(rainLines,3);coords.setUsage(T.DynamicDrawUsage);fall.setAttribute('position',coords);
    const rain=new T.LineSegments(fall,new T.LineBasicMaterial({color:0xa2bcc8,opacity:.35,transparent:true,depthWrite:false}));
    rain.frustumCulled=false;scene.add(rain);
    const sheet=Array.from({length:drops},()=>[(rng()-.5)*3.06,rng(),(rng()-.5)*17,.065+rng()*.135]);
    function drizzle(t,anom) {
      rain.material.color.set(anom==='blood'?0xba332a:0xb1cadb);
      for(let j=0;j<drops;j++){
        const index=j*2,[x,p,z,len]=sheet[j],y=(1-(p+t*(.83+len*2.8))%1)*4;
        coords.setXYZ(index,x+y*.037,y,z);coords.setXYZ(index+1,x+y*.037-.012,y-len,z);
      }
      coords.needsUpdate=true;
    }
    let hue=-1;

    const stormBlue=new T.Color(0x293442),dawnGold=new T.Color(0xc19b72),nightFog=new T.Color(0x17242b);
    const table={scene,render};
    function render(data,frame) {
      const s=data.state,t=s.elapsed,d=s.dist,z=-d,back=s.lookBackBlend>.5,anom=s.activeBlockAnom;
      const beam=s.mode==='start'||s.torchOn,still=frame.reducedMotion;
      const tm=still?0:t;
      const walk=still?0:s.paceWeight||0,step=s.walkPhase;
      const peek=s.neighbors?.visit,hunt=s.stalkerPhase==='hunt_warn'||s.stalkerPhase==='hunt_pass';
      const dawn=clamp((d-121)/39),sun=back?dawn*.24:dawn;
      const scare=s.mode==='dread'?1-clamp(s.dreadTimer/.35):0;

      // The turn is a physical rotation. Seated players opting out of camera
      // motion see the reverse view immediately on crossing the midpoint.
      const turn=still?Number(back):s.lookBackBlend;
      let yaw=-turn*PI-s.panX*.19;
      if(s.route?.turn&&!still) {
        const a=(t-s.route.turnedAt)/.85;
        if(a>=0&&a<1)yaw+=s.route.turn*.22*sin(a*PI);
      }
      camera.aspect=frame.aspect;
      camera.fov=(frame.aspect>.96?58:68)+(frame.aspect<.54?3:0)-scare*18;
      camera.updateProjectionMatrix();
      camera.position.set(sin(step)*.042*walk,1.467+.034*walk*cos(step*2)+sin(tm*1.67)*.009,z);
      camera.rotation.set(-.072+.008*cos(2*step)*walk,yaw,-.011*sin(step)*walk,'YXZ');
      camera.updateMatrixWorld();

      // Cross-fade to the gold haze of the arterial road after the last exit.
      scene.fog.color.copy(nightFog).lerp(dawnGold,sun*.8);
      horizon.copy(stormBlue).lerp(dawnGold,sun);
      if(anom==='redsky'){horizon.set(0x943428);scene.fog.color.set(0x60271f)}
      horizon.copy(scene.fog.color);
      scene.fog.density=.117+(anom==='longstrobe'?.017:0);
      const flash=Math.min(frame.lowFlash||still?.12:1,s.lightning||0);
      blue.intensity=.48+flash*2.3+sun*.94;
      glancing.intensity=.36+flash*.51+sun*.66;
      fill.position.copy(camera.position);fill.intensity=beam?1.05:.13;
      const strength=beam?s.torchFlicker:0;
      torch.intensity=(scare?4.2:13.6)*strength;
      torch.position.set(.119,-.147,.013).applyMatrix4(camera.matrixWorld);
      torch.target.position.set(s.panX*1.72+.064*sin(tm),-.317+.062*sin(tm*1.45),-4.86).applyMatrix4(camera.matrixWorld);
      const palm=Math.tan(camera.fov*PI/360)*.313;
      phone.position.set(Math.min(.214,frame.aspect*palm*.87),-palm*1.014+cos(step*2)*walk*.005,-.326);
      phone.rotation.set(-.24+.054*walk*sin(step*2),-.322,.292-.032*sin(tm*2));
      phone.visible=s.mode==='playing'&&!s.passage?.active&&!s.parade?.active&&!s.darkBlind&&!peek&&turn<.5;
      panel.color.set(beam?0xbccad0:0x213a40);

      for(let i=0;i<houses.length;i++) {
        const channel=Math.floor((d+12-i*roadLength)/48);
        houses[i].position.z=-48*channel-i*roadLength;
      }
      pavement.position.z=-Math.round(d/4)*4;
      gate.visible=d>124;day.material.opacity=sun*.61;
      const colour=anom==='greenlamp'?0x74fbab:0xffb060;
      if(colour!==hue) {
        hue=colour;amber.color.set(hue);
        for(const l of bulbs)l.color.set(hue);
        for(const l of greenHaze)l.material.color.set(hue);
        shimmer.color.set(hue);sheen.color.set(hue);
      }
      const nearLight=Math.round((d-2)/8)*8+2;
      const flicker=frame.lowFlash||still?1:1+.03*sin(t*23)-(hunt?.19*(1+cos(t*10)):0);
      for(let j=0;j<3;j++) {
        bulbs[j].position.set(-.15,2.89,-nearLight-(j-1)*8);
        bulbs[j].intensity=10.2*flicker;
      }
      for(let q=0;q<6;q++) {
        greenHaze[q].material.opacity=.69*flicker;
        lampGlints[q].material.opacity=.62*flicker;
        puddles[q].position.x=-.154+.046*sin(tm*1.4+q);
      }
      rain.position.z=z;drizzle(tm,anom);
      const placement=-s.gang*20;
      cart.visible=anom==='bakso';cart.position.z=placement-12;
      coat.visible=false;
      for(const a of s.coatSpots){
        if(a>d+.5&&a<d+19) {
          coat.visible=true;coat.position.z=-a;coat.rotation.z=.043*cos(tm*1.8);break;
        }
      }
      cloth.visible=!s.activeFront&&!peek&&d<137;
      cloth.position.z=-Math.floor((d+3)/20)*20-9;
      cloth.rotation.z=.035*sin(tm*(anom==='laundry'?6:1.2));
      laundry.material=anom==='laundry'?rag:silk;
      laundry.rotation.x=(anom==='laundry'?.341:.03)*sin(tm*4);
      flyer.position.z=-Math.floor((d+1.9)/6)*6-4.8;
      notice.material=anom==='poster'?bloody:regular;
      chalk.position.z=flyer.position.z-.65;chalk.visible=anom==='chalk';
      shutters.position.z=flyer.position.z-1.05;shutters.visible=anom==='eyes'||anom==='gamelan';
      cat.visible=!!s.fakeCat;
      if(s.fakeCat) {
        cat.position.set(s.fakeCat.x*1.39,.023+abs(sin(tm*7))*.037,z-s.fakeCat.zDist);
        paws.forEach((leg,j)=>leg.rotation.z=sin(tm*10+j*2)*.59);
      }
      porch.visible=!!peek;
      if(peek) {
        porch.position.set(.137,0,z-4.44);porch.rotation.y=-.18;
        resident(peek,beam?data.numbers[s.neighbors.index].no:peek.number,tm);
      }
      lantern.intensity=0;glintOnFace.intensity=0;
      sorceress.actor.visible=revenant.actor.visible=eaves.actor.visible=shade.visible=dead.visible=false;
      const f=s.activeFront,away=!!s.parade?.active||!!s.passage?.active;
      const g=glass.begin(frame,t);
      if(away) {
        if(s.passage?.active)data.folding(g,t,back);else data.parade(g,t,back);
      }else if(back||s.mode==='start') {
        const start=s.mode==='start',watch=sorceress;
        const stare=clamp((s.lookBackHoldTime-1.2)/.95)**2;
        let gap=hunt?2.4:Math.max(2.2,s.stalkerDist-(still?0:s.beamRecoil||0));
        if(d>=14&&d<148) gap+=(1.52-gap)*stare;
        const length=start?-8.43:gap;
        const reach=hunt||s.mode==='dread'?1:clamp((6.15-gap)/4.6);
        watch.actor.visible=true;
        const x=(s.beamPause>0?0:sin(tm*.96)*.13)+(beam&&s.tailMemory>1.5&&!s.beamPause?.34*clamp(s.lookBackHoldTime*2):0);
        watch.actor.position.set(x,-.004,z+length);
        watch.actor.rotation.y=start?0:PI+x/gap;
        watch.actor.scale.setScalar(start?1.32:1.1);
        watch.pose(tm,(d-gap)*PI/.74,reach,.095+reach*.29,still);
        watch.neck.rotation.z-=stare*.55;
        shade.visible=true;shade.position.set(x,.031,z+length);
        glintOnFace.position.set(x+.41,1.62,z+length+(start?.52:-.52));glintOnFace.intensity=start?.17:.12+reach*.26;
      }else if(f&&!f.resolved) {
        const h=Math.max(1.44,f.zDist),calm=clamp(f.calmTime/1.65);
        const target=z-h;
        if(f.kind==='pocong') {
          const a=revenant;
          a.actor.visible=shade.visible=true;
          const hop=still?0:Math.max(0,sin(tm*3.66))**4;
          a.actor.position.set(0,.019+hop*.091-calm*.44,target);
          a.actor.rotation.z=.028*cos(tm*1.37);
          a.actor.rotation.y=calm*2.13;
          a.actor.scale.setScalar(1.047);
          a.pose(tm,0,0,.117+calm*.29,still);
          a.neck.rotation.z+=.27*sin(tm*.89);
          lantern.intensity=3.61*(1-calm*.85);lantern.position.set(.27,2.35,target+.258);
          shade.position.z=target;
        }else if(f.kind==='wallhead') {
          const a=eaves,lure=clamp((f.divert||0)/1.1);
          const follow=beam?clamp((10-h)/6):0;
          a.actor.visible=true;
          a.actor.position.set(-2.265+.127*follow+.431*lure,2.003+calm*.42,target);
          a.actor.rotation.z=-1.18-.18*follow-.12*lure;
          a.actor.rotation.y=.131+.321*lure;
          a.pose(tm,0,.48+follow*.2+.32*lure,.59,still);
          a.neck.rotation.z+=.91+.271*lure;
          a.arms[1].shoulder.rotation.x=-1.74;
          a.arms[1].elbow.rotation.x=-.42+.34*lure;
          glintOnFace.position.set(-.315,2.21,target+.623);glintOnFace.intensity=1.37;
        }else{
          dead.visible=true;dead.position.z=target;gap.visible=!beam;
        }
      }
      const traces=s.wetTracks||[];
      for(let j=0;j<tracks.length;j++){
        const o=tracks[j],m=traces[traces.length-1-j],age=m?t-m.at:6;
        o.g.visible=!away&&age<5&&age>=0;
        if(o.g.visible) {
          o.g.position.set(.14+m.side*.152,.036,-m.z);o.g.rotation.y=m.side*.237;
          o.shine.material.opacity=clamp(1-age/4.8)*(beam?.34:.55);
          o.shine.scale.x=.147+.5*clamp(age/.87);
          o.shine.scale.y=.222+.5*clamp(age/.87);
        }
      }
      glass.end(frame,{lid:s.holdingBreath?.143:0,panic:data.tension,blind:s.darkBlind*.73,flash:flash*.41});
      renderer.render(scene,camera);
    }
    return table;
  }
})(window);
