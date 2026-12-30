/* Pos 04. Six different, fixed, elevated cameras. The only first-person
   viewpoint is inside the guardhouse, behind the two batik curtains. */
(function(win){
  'use strict';
  if(!win.NightStage||!win.Interior3D)return;
  const {sin,cos,min,max,abs,PI}=Math;
  win.PosRonda=NightStage.create({build(host){
    const k=Interior3D.create(host,4);
    const {T,scene,group,mat,timber,twill,tin,lime,lit,block,plank,drum,oval,bar,cord,grid,panel,seal,
      sign,halo,shade,key,cone,aim,random:r,clamp,mix,smooth}=k;
    const iron=tin(0x373d39),copper=tin(0x966344),zinc=tin(0x7b817b),rope=twill(0x998653);
    const teak=timber(0x815639),timberDark=timber(0x412f22),palm=timber(0xb49453),bark=timber(0x594936);
    const moss=lime(0x5d6244),rock=lime(0x807b66),plaster=lime(0xb0a586),white=lime(0xd0c9a9);
    const jet=mat(0x171d21),cable=mat(0x212822),tile=mat(0x525857,'wet');
    const street=group(),yards=Array.from({length:8},()=>group());
    const darkLeaf=mat(0x21402c,'wet'),frond=mat(0x46613c,'wet');
    scene.fog=new T.FogExp2(0x29372f,.082);
    const ring=(g,m,x,y,z,r,h,segments=26)=>{
      const a=k.body(g,new T.TorusGeometry(r,h,6,segments),m,x,y,z);
      return a;
    };
    // Broken skins of water lie flush with the road. Keep the irregular
    // perimeter and lit normals without submitting a whole buried sphere.
    const patches=Array.from({length:7},(_,i)=>{
      const surface=new T.CircleGeometry(1,11),p=surface.attributes.position;
      for(let j=1;j<p.count;j++){
        const a=(j-1)*2*PI/11;
        const rad=.83+.124*sin(a*4+i)+.059*cos(a*3-2*i);
        p.setXYZ(j,p.getX(j)*rad,p.getY(j)*rad,0);
      }
      return surface.rotateX(-PI/2);
    });
    function tarmac(g,w=12,d=15,z=-1){
      block(g,tile,0,-.067,z,w,.131,d);
      for(let i=0;i<137;i++){
        const x=(r()-.5)*w,p=z+(r()-.5)*d;
        const pool=k.body(g,patches[i%7],mat(i%2?0x3e433e:0x626356,'wet'),x,.0003*(i%4),p);
        pool.scale.set(.046+r()*.281,1,.024+r()*.055);
        pool.rotation.y=.384*sin(i*91.3);
      }
    }
    function masonry(g,x,z,w,h,material=rock){
      block(g,material,x,h/2,z,w,h,.311);
      plank(g,moss,x,h+.074,z,w+.035,.171,.401);
      for(let j=0;j<w*4;j++){
        const xx=x+(r()-.5)*w;
        bar(g,moss,[xx,h,z+.16],[xx+.013,h*(.39+r()*.56),z+.161],.006+r()*.028,.003,3);
      }
    }
    function lamp(g,x,z,h){
      drum(g,iron,x,h/2,z,.063,h,.087);
      bar(g,iron,[x,h-.232,z],[x-.789,h+.171,z],.056);
      cord(g,cable,[[x,h-.217,z],[x-.213,h-.319,z+.04],[x-.487,h+.012,z]],.012);
      drum(g,zinc,x-.746,h+.139,z,.093,.129,.249);
      oval(g,lit(0xe5f4b5),x-.744,h+.053,z,.163,.086,.136);
      halo(g,0xd9ffd3,x-.744,h+.014,z+.078,1.97,.926);
      block(g,rock,x,.311,z,.241,.638,.238);
      for(let j=0;j<4;j++)drum(g,j%2?jet:white,x,.718+j*.14,z,.094,.139);
    }
    function roof(g,x,y,z,w,d){
      for(const side of [-1,1]){
        const q=group(g,x,y+.067,z+side*d*.249);
        q.rotation.x=side*.46;
        block(q,timber(0x68392f),0,0,0,w,.108,d*.555);
        for(let i=0;i<w*4;i++)bar(q,timber(0x885345),[-w/2+i*.25,.062,-d*.263],[-w/2+i*.25,.062,d*.263],.057);
        plank(q,timberDark,0,-.064,d*.267*side,w,.164,.107);
      }
      bar(g,timber(0x926752),[x-w*.5,y+d*.135,z],[x+w*.5,y+d*.135,z],.088);
    }
    function tree(g,x,y,z,size) {
      const q=group(g,x,y,z);q.scale.setScalar(size);
      bar(q,bark,[0,0,0],[.16,3.784,0],.173,.059);
      for(let j=0;j<14;j++){
        const p=sin(j*17)*(.531+r()*.651),a=cos(j*17)*.912,h=2.714+r()*2.667;
        bar(q,bark,[.1,2.235+r()*.981,0],[p,h,a],.045,.014,5);
        oval(q,j%2?darkLeaf:frond,p,h,a,.418+r()*.712,.551+r()*.281,.64,6);
      }
    }
    function banana(g,x,z,height){
      const trunk=group(g,x,0,z);
      bar(trunk,frond,[0,.016,0],[.038,height,0],.071,.048);
      for(let j=0;j<9;j++){
        const leaf=group(trunk,0,height,.012),L=.798+r()*.683;
        leaf.rotation.set((j%3)*.21,j*1.417,(r()-.5)*.329);
        const m=j%3?frond:darkLeaf;
        m.side=T.DoubleSide;
        grid(leaf,m,8,13,(u,v)=>[
          (u-.5)*.531*sin(v*2.906)*(u===0&&r()<.32?.573:1),
          L*(.358*sin(v*2.949)-.165*v)-.139*abs(u-.5),L*v]);
        cord(leaf,m,[[0,0,0],[0,L*.269,L*.409],[0,L*.155,L*.735],[0,-L*.124,L]],.014,12);
      }
      return trunk;
    }
    // A common roof line ties the IR feeds to the same settlement.
    for(let j=-4;j<=4;j++) {
      const x=2.68*j,z=-7.18-r()*1.16;
      if(j%2){
        block(street,lime(j<0?0x837866:0x877566),x,1.446,z,3.097,2.888,3.196);
        for(let a of [-1,1]){
          block(street,jet,x+a*.696,1.496,z+1.622,.866,1.124,.054);
          for(let i of [-1,1])block(street,j===-1?lit(0x74503a):0x303936,x+a*.696+.195*i,1.498,z+1.651,.336,.937,.022);
        }
        roof(street,x,3.164,z,3.771,3.721);
      }else tree(street,x,.01,z+.891,1.1+r()*.35);
    }
    for(let j of [-1,1]){
      const wire=group(street,j*4.847,0,-2.733);
      drum(wire,iron,0,2.597,0,.106,5.158,.124);
      for(let i=0;i<3;i++)block(wire,timberDark,0,4.062+i*.384,0,1.089,.067,.081);
      tree(street,j*5.151,0,.455,1.23);
    }
    for(let j=0;j<8;j++) {
      const y=4.182+j*.107;
      cord(street,cable,[[-5.036,y,-2.815],[-2,y-.699-.062*j,-2.938],[1.664,y-.815,-2.858],[5.112,y,-2.826]],.01,14);
    }
    const wet=group();
    const shower=k.rain(wet,277,5.93,4.151,.319,0,i=>{
      const x=r()*8.9-4.45,z=r()*7.391-4.119;
      return [x,r(),z,.129+.017*sin(i*51),i%3?0x81998f:0x587568];
    });
    seal(street);
    const glow=key(scene,0xccebb2,1,2.448,-.3,4.68,6.416);
    const track=key(scene,0xb4cff9,0,1.569,.2,.091,1.474);
    const ambient=k.wash(0xacc7b8,0x746449,.476);
    const infrared=cone(0xc2ffc1,47,10.4,.721,.932);

    // Chained entrance. The same gate angle drives the abandoned freewheel.
    const entrance=yards[0],woodwork=group(entrance),gate=[];
    tarmac(woodwork);
    for(let side of [-1,1]){
      const column=group(woodwork,side*1.373,0,-.711);
      block(column,plaster,0,1.185,0,.39,2.37,.522);
      for(let j=0;j<5;j++){
        const s=.409+j*.057;
        block(column,j%2?moss:rock,0,2.021+j*.086,0,s,.091,s+.129);
      }
      block(column,moss,0,.409,0,.492,.818,.563);
      oval(column,white,0,2.573,0,.151,.174,.151);
      block(column,timberDark,0,1.336,.278,.274,.796,.048);
      for(let n=0;n<5;n++)plank(column,zinc,0,1.011+n*.058,.312,.229,.031,.048);
      masonry(woodwork,side*3.992,-.729,4.777,.992);
      for(let j=0;j<20;j++)bar(woodwork,iron,[side*(1.711+j*.233),.931,-.744],[side*(1.711+j*.233),1.764,-.744],.026);
      plank(woodwork,iron,side*4.011,1.651,-.742,4.824,.063,.057);
      const fence=group(entrance,side*1.19,0,-.712);
      for(let j=0;j<9;j++){
        const x=-side*(.048+j*.139),h=1.774+j*.016;
        block(fence,iron,x,h*.5+.094,0,.042,h,.046);
        drum(fence,zinc,x, .155+h,0,.005,.109,.046,6);
      }
      for(let y of [.181,.454,1.663])plank(fence,iron,-side*.594,y,0,1.186,.066,.075);
      for(let j=0;j<4;j++)ring(fence,copper,-side*(.119+j*.278),1.513,.03,.122,.012,12);
      bar(fence,iron,[-side*.113,.466,.032],[-side*1.099,1.641,.031],.022);
      block(fence,copper,-side*1.135,1.043,.063,.104,.223,.051);
      gate.push({fence:seal(fence),side});
    }
    lamp(woodwork,1.844,-.064,2.987);
    plank(woodwork,timberDark,0,2.376,-.683,3.143,.336,.204,.008);
    sign(woodwork,0,2.382,-.573,2.48,.282,'KOMPLEK MELATI   •   RW 04','#f5de95','#384533',{edge:true});
    const bike=group(woodwork,-1.283,0,.697),wheels=group(entrance,-1.283,0,.697);
    bike.rotation.y=wheels.rotation.y=-.521;
    const gear=[];
    for(const j of [-1,1]){
      const wheel=group(wheels,.457*j,.283,0);
      ring(wheel,jet,0,0,0,.273,.028);
      ring(wheel,zinc,0,0,0,.25,.011);
      for(let n=0;n<12;n++)bar(wheel,zinc,[0,0,.013],[.26*cos(n*PI/6),.26*sin(n*PI/6),0],.004);
      block(wheel,0xcf9c42,.215,0,0,.056,.026,.016);
      gear.push(seal(wheel));
    }
    for(let [x1,y1,x2,y2] of [[-.457,.283,-.232,.719],[-.457,.283,-.028,.231],[-.028,.231,-.256,.782],[-.207,.653,.266,.713],
      [-.028,.231,.267,.723],[.457,.283,.246,.878],[.248,.873,.416,.898]])bar(bike,iron,[x1,y1,0],[x2,y2,0],.022);
    bar(bike,jet,[.393,.896,-.238],[.393,.896,.21],.018);
    oval(bike,jet,-.243,.776,0,.137,.043,.083);
    shade(bike,0,.007,0,2.174,.584);
    const puddle=group(entrance,1.083,.005,.417);
    const gateShade=shade(entrance,0,.006,-1.351,.859,.637,.931);
    const prints=group(entrance),stain=mat(0x20282c,'wet');
    for(let j=0;j<7;j++){
      const side=j%2?-1:1,a=.038*j+.087*side;
      const mark=(x,z,w,h,n)=>{
        const spot=k.body(prints,patches[n],stain,side*.087-.023*j+x*cos(a)+z*sin(a),
          .004+n*.0001,-1.251+j*.341-x*sin(a)+z*cos(a));
        spot.rotation.y=a;spot.scale.set(w,1,h);
      };
      mark(0,-.053,.042,.071,0);mark(0,.039,.061,.099,1);
      for(let toe=0;toe<5;toe++)mark((.036-toe*.019)*side,.148-.008*toe,.014-.001*toe,.019-.002*toe,toe+2);
    }
    // Vertices stay in walking order. Reveal each footfall within one draw.
    const footprint=seal(prints).children[0].geometry;
    const perStep=footprint.index.count/7;
    for(let j=0;j<18;j++)plank(puddle,lit(0x819476),(r()-.5)*.546,.006,j*.046,.074+r()*.298,.003,.014);
    seal(puddle);seal(woodwork);

    // Beringin. Fluted aerial roots branch all the way down into the
    // offering plate. Only the outer creepers and the banana leaves sway.
    const grove=yards[1],jungle=group(grove),roots=[];
    tarmac(jungle);
    masonry(jungle,0,-2.317,11,1.122,moss);
    const fig=group(jungle,-.642,0,-.722);
    k.drape(fig,bark,[[4.102,.668,.702,.611],[3.11,.697,.552,.463],[1.864,.52,.454,.113],
      [1.029,.422,.494],[.342,.602,.594],[0,1.093,.977]],37,.173);
    for(let i=0;i<29;i++){
      const a=i*2.31,dx=sin(a),dz=cos(a);
      const mat=i%3?bark:timber(0x746142);
      cord(fig,mat,[[dx*.521+.243,3.57,dz*.506],[dx*.447+.163,2.154,dz*.467],[dx*.411,.869,dz*.465],
        [dx*.797,.186,dz*.745],[dx*(1.263+r()*.562),.018,dz*1.206]],.037+r()*.065,13,6);
      if(i%2===0){
        bar(fig,bark,[.132,2.327,0],[dx*2.277,3.24+r()*.692,dz*1.801],.273,.065,6);
        oval(fig,darkLeaf,dx*2.244,3.92+r()*.315,dz*1.882,1.297,.783,1.418,7);
      }
    }
    for(let i=0;i<17;i++){
      const strand=group(grove,-2.09+i*.251,3.498,-.736+.414*sin(i*8));
      const length=.433+r()*1.934;
      for(let j=0;j<3;j++)cord(strand,j?bark:moss,[[.018*j,0,0],[.042*j,-.517,.056],[j*.081,-length,.009]],.006+j*.003,7);
      roots.push(seal(strand));
    }
    const bananaTree=banana(grove,1.33,-1.318,2.371);
    for(let j of [-1,1])banana(jungle,j*2.622,-1.941,1.267);
    const offering=group(jungle,-.544,.072,.547);
    drum(offering,timber(0xa46237),0,.049,0,.212,.091,.119,20);
    for(let i=0;i<41;i++)oval(offering,i%2?0xcb9a97:white,(r()-.5)*.262,.116+r()*.032,(r()-.5)*.28,.024,.011,.021,7);
    for(let i of [-1,0,1]) {
      bar(offering,teak,[0,.082,0],[.1*i,.384,.02],.005);
      oval(offering,lit(0xff4424),.1*i,.388,.02,.008,.016,.008);
    }
    const incense=group(grove,-.55,.494,.53);
    for(let i=0;i<3;i++)cord(incense,lit(0x7c8474),[[0,0,.025*i],[.086,.221,.031*i],[-.031,.381,.076*i],[.11,.568,.126*i]],.003,13);
    seal(incense);seal(jungle);

    // The shaft has a black water surface below a broken brick parapet.
    // The rope and its pulley are coupled to the same suspended bucket.
    const tombs=yards[2],grave=group(tombs),shaft=group(grave,0,0,-.557);
    k.floor(grave,11,8,-.499,.584,0x716b56);
    masonry(grave,0,-2.085,11,.538);
    for(let j=0;j<14;j++){
      const stone=group(grave,-3.295+j*.507,.012,-3.214+r()*.781);
      stone.rotation.y=(r()-.5)*.384;stone.rotation.z=(r()-.5)*.321;
      block(stone,moss,0,.136,0,.393,.271,1.106,.021);
      block(stone,rock,0,.372,.326,.264,.121,.194);
      block(stone,plaster,0,.614,.327,.202,.388,.112,.017);
      oval(stone,white,0,.796,.327,.106,.116,.062,8);
      for(let i=0;i<5;i++)block(stone,rock,0,.559+i*.04,.388,.133-i*.011,.015,.008);
    }
    for(let j=0;j<7;j++)for(let i=0;i<21;i++) {
      const a=(2*i+j%2)*PI/21;
      const q=group(shaft,cos(a)*.658,.061+j*.122,sin(a)*.658);
      q.rotation.y=PI/2-a;
      const b=block(q,j===6?moss:j%3===i%3?lime(0x774532):lime(0xa6694c),0,0,0,j===6?.216:.197,.118,j===6?.281:.209);
      if(j===6)b.rotation.x=.109*r();
    }
    drum(shaft,jet,0,.474,0,.593,.023,.593,24);
    drum(shaft,mat(0x21292d,'wet'),0,.49,0,.524,.022,.524,24);
    shade(shaft,0,.004,0,3.126,2.79,.874);
    for(const j of [-1,1]) {
      block(shaft,timberDark,.891*j,1.333,0,.141,2.673,.159);
      bar(shaft,teak,[.89*j,1.994,.018],[.446*j,2.518,.016],.051);
      block(shaft,moss,.889*j,.188,0,.302,.384,.291);
      for(let n=0;n<4;n++)drum(shaft,rope,.889*j,2.254+n*.024,0,.119,.024);
    }
    plank(shaft,bark,0,2.537,0,2.387,.174,.195);
    block(shaft,copper,0,2.392,.128,.112,.258,.077);
    const hoist=group(tombs,0,2.275,-.333);
    ring(hoist,zinc,0,0,0,.174,.034);
    for(let i=0;i<6;i++)bar(hoist,iron,[0,0,0],[.176*cos(i*PI/3),.176*sin(i*PI/3),0],.014);
    drum(hoist,copper,0,0,.021,.042,.149).rotation.x=PI/2;
    const bucket=group(tombs,.191,1.073,-.326);
    drum(bucket,teak,0,-.137,0,.179,.281,.124,16);
    drum(bucket,jet,0,.002,0,.158,.011,.161,16);
    ring(bucket,iron,0,-.249,0,.136,.016).rotation.x=PI/2;
    ring(bucket,iron,0,-.063,0,.174,.013).rotation.x=PI/2;
    cord(bucket,zinc,[[-.163,-.029,0],[-.133,.104,0],[0,.196,0],[.133,.104,0],[.161,-.029,0]],.012);
    const line=drum(tombs,rope,.191,1.712,-.337,.013,1);
    bar(shaft,rope,[-.176,.845,.23],[-.176,2.286,.23],.012);
    seal(bucket);seal(hoist);seal(grave);

    // The interior camera looks below a corrugated zinc roof. Power
    // conduits, clothespins and a loose shirt follow the failing tube.
    const alley=yards[3],hall=group(alley),washing=[];
    k.floor(hall,3.1,10.22,-.611,.524,0x667568);
    block(hall,wallTone(),0,1.579,-5.121,3.72,3.23,.134);
    k.arch(hall,0,0,-5.018,1.024,2.237,timberDark);
    block(hall,jet,0,1.107,-5.007,.98,2.188,.039);
    function wallTone(){return lime(0x798673);}
    for(const j of [-1,1]){
      const outside=group(hall,1.38*j,0,-.689);
      outside.rotation.y=-j*PI/2;
      block(outside,wallTone(),0,1.58,-.105,10.96,3.278,.214);
      block(outside,moss,0,.623,.012,10.928,1.246,.046);
      plank(outside,timberDark,0,1.258,.052,10.62,.063,.047);
      for(let i=0;i<3;i++){
        const x=j*(1.636-i*2.528);
        k.arch(outside,x,0,.059,.937,2.214,timberDark);
        k.door(outside,x,.027,.062,.872,2.154,j===1?0x604334:0x5f533c);
        sign(outside,x,1.698,.18,.223,.169,'C'+(j<0?i+1:6-i),'#f7e7be','#3a3328',{edge:true});
        bar(outside,iron,[-5,2.533+i*.058,.08],[5,2.533+i*.058,.08],.023);
        cord(outside,cable,[[x,2.503,.106],[x+.566,2.218,.163],[x+1.641,2.463,.099]],.012);
      }
    }
    for(let i=-14;i<=14;i++) {
      const q=block(hall,zinc,.103*i,3.092,-.504,.133,.03,10.391);
      q.rotation.z=i%2?.41:-.41;
    }
    for(let i=0;i<5;i++)plank(hall,timberDark,0,2.983,-4.736+2*i,3.064,.119,.126);
    const electric=group(hall,-1.278,1.792,.437);
    electric.rotation.y=PI/2;
    block(electric,rock,0,0,0,.431,.589,.141,.018);
    block(electric,jet,0,.114,.083,.285,.145,.041);
    block(electric,lit(0xa3d3ac),-.019,.114,.108,.169,.061,.013);
    for(let j of [-1,1]){
      block(electric,iron,.065*j,-.136,.094,.091,.173,.071);
      bar(electric,zinc,[.144*j,.255,-.042],[.144*j,.854,-.031],.031);
    }
    const bulb=new T.MeshBasicMaterial({color:0xedf3d0});
    const strip=halo(alley,0xa6f6db,0,2.779,-.993,1.993,.731);strip.scale.y=.714;
    bar(hall,bulb,[-.581,2.841,-1.042],[.581,2.841,-1.042],.036);
    plank(hall,iron,0,2.911,-1.042,1.412,.079,.213);
    cord(hall,cable,[[-1.364,2.663,-1.982],[-.24,2.443,-1.601],[1.332,2.554,-1.214]],.011);
    for(let i=0;i<4;i++){
      const y=i===0||i===3?2.493:2.432;
      const g=group(alley,-.917+i*.592,y,-1.803+i*.159);
      const dye=twill([0xb99366,0x665535,0x544b4a,0x82544d][i]);
      dye.side=T.DoubleSide;
      grid(g,dye,22,11,(u,v)=>[(u-.5)*(v<.31?.482:.357),-v*(i<2?.834:.609),sin(u*22+v*7)*.024]);
      for(let side of [-1,1])block(g,palm,side*.159,-.011,.008,.022,.093,.026);
      washing.push(g);
    }
    seal(hall);

    // Rocking porch chair. Its seat and the woman have the same pivot
    // between the two curved runners, so the feet rise with the wood.
    const porch=yards[4],veranda=group(porch);
    k.floor(veranda,10.73,8,-.465,.711,0x94836d);
    block(veranda,plaster,0,1.828,-1.652,11.613,3.772,.163);
    block(veranda,moss,0,.437,-1.554,11.7,.878,.104);
    k.arch(veranda,-.641,0,-1.451,1.166,2.483,timberDark);
    k.door(veranda,-.641,.04,-1.408,1.104,2.405,0x5b3424);
    for(const side of [-1,1]){
      const x=side<0?-2.003:.917;
      block(veranda,jet,x,1.556,-1.453,1.362,1.402,.118);
      for(let i=-4;i<=4;i++)block(veranda,timberDark,x+.167*i,1.558,-1.363,.027,1.437,.072);
      for(let i=0;i<4;i++)plank(veranda,teak,x,.834+.463*i,-1.348,1.47,.066,.118);
      for(let a of [-1,1])block(veranda,timberDark,x+.729*a,1.533,-1.336,.104,1.516,.155);
      const post=group(veranda,side*1.827,0,.962);
      block(post,plaster,0,1.589,0,.309,3.201,.378);
      for(let i of [0,.139,2.832,2.97])block(post,rock,0,i,0,.469,.13,.475);
      bar(post,timberDark,[0,2.342,0],[-side*.766,3.172,0],.079);
      k.plant(veranda,side*1.246,.01,-.814,.898);
    }
    for(let i=-20;i<=20;i++){
      const grille=block(veranda,teak,i*.201,2.784,-1.392,.046,.428,.037);
      grille.rotation.z=i%2?.346:-.346;
    }
    roof(veranda,0,3.506,-.369,9.739,3.526);
    k.bulb(veranda,-.532,3.352,-.151,.638,0xf0daa9);
    const chair=group(porch,.284,0,-.113),frameWood=group(chair),visitor=group(chair);
    chair.rotation.y=-.498;
    for(let side of [-1,1]){
      const x=.307*side;
      cord(frameWood,teak,[[x,.142,-.492],[x,.039,-.181],[x,.026,.12],[x,.142,.586]],.036,12,6);
      bar(frameWood,timberDark,[x,.029,-.171],[x,1.426,-.49],.035);
      bar(frameWood,timberDark,[x,.053,.242],[x,.818,.224],.034);
      bar(frameWood,teak,[x,.794,-.341],[x,.794,.326],.041);
      oval(frameWood,copper,x,1.432,-.484,.058,.076,.057);
      bar(visitor,0x141317,[x*.54,.537,.141],[x*.57,.127,.217],.071,.044);
      oval(visitor,0x171517,x*.55,.119,.286,.068,.057,.138);
      bar(visitor,twill(0x31282a),[x*.632,1.041,-.148],[x*.834,.838,-.118],.054);
      bar(visitor,mat(0x907a6a,'skin'),[x*.834,.838,-.118],[x*.937,.855,.212],.043,.029);
      k.hand(visitor,mat(0x907a6a,'skin'),x*.937,.862,.211,-side,.47);
    }
    for(let i=-3;i<=3;i++){
      bar(frameWood,teak,[i*.08,.521,-.243],[i*.08,1.318,-.447],.029);
      block(frameWood,teak,i*.079,.468,0,.074,.056,.594);
    }
    plank(frameWood,timberDark,0,1.342,-.464,.658,.131,.094);
    k.drape(visitor,twill(0x35262c),[[1.152,.071,.08,0,-.181],[1.019,.232,.109,0,-.159],[.626,.187,.173],[.567,.227,.302,0,.127],[.292,.219,.094,0,.287]],27,.112);
    const elder=k.visage(visitor,'corpse');elder.g.position.set(0,1.219,-.177);
    oval(visitor,twill(0x423e3c),0,1.267,-.209,.111,.102,.124);
    shade(porch,.273,.011,-.052,1.684,2.192,.859);
    seal(frameWood);seal(veranda);

    // Back of the post. The slit under the door belongs to whoever just
    // signed in. The bamboo clapper swings when the player hits it.
    const station=yards[5],booth=group(station);
    tarmac(booth);
    const hut=group(booth,-1.579,0,-.542);
    hut.rotation.y=.336;
    block(hut,timberDark,0,1.323,-.12,2.739,2.668,.238);
    for(let i=-6;i<=6;i++)block(hut,i%2?teak:timberDark,.208*i,1.286,0,.203,2.573,.09);
    k.arch(hut,-.156,0,.112,1.009,2.197,timberDark);
    k.door(hut,-.156,.056,.125,.975,2.099,0x603b26);
    block(hut,lit(0xf9cc84),-.156,.038,.152,.995,.067,.044);
    const walker=group(station,-1.57,.018,-.302);
    for(const x of [-.127,.135])oval(walker,0x140f0c,x,.018,0,.057,.072,.148);
    for(let i=-10;i<=10;i++)block(hut,zinc,i*.166,2.601,0,.194,.045,1.729).rotation.set(.211,0,i%2?.359:-.359);
    plank(hut,teak,0,2.351,.704,3.391,.142,.164);
    block(hut,teak,1.096,1.174,.65,.211,2.399,.198);
    sign(hut,.31,2.316,.797,1.551,.232,'POS RONDA   /   04','#e5ca93','#392a20',{edge:true});
    sign(hut,.652,1.639,.064,.449,.602,['PIKET MALAM','SENIN   AGUS','SELASA  NANA','RABU   DEDI','KAMIS  RUDI','JUMAT  AGUS'],'#24191a','#d5c7a4',{font:'monospace'});
    const bell=group(station,-.398,2.251,-.073);
    cord(bell,rope,[[0,0,0],[.041,-.159,.009],[0,-.317,0]],.014);
    drum(bell,palm,0,-.653,0,.119,.819,.111,16);
    for(let j of [-1,1])drum(bell,timberDark,0,-.649+j*.332,0,.123,.03);
    block(bell,jet,0,-.655,.114,.047,.474,.008);
    bar(bell,teak,[.152,-.312,.053],[.211,-.978,.072],.029);
    for(let i=-1;i<=1;i++)banana(booth,1.473+i*.626,-2.165+r(),2.269+r());
    const motor=group(booth,1.33,0,.231);motor.rotation.y=-.963;
    for(let i of [-1,1]){
      ring(motor,jet,.569*i,.271,0,.217,.067);
      ring(motor,zinc,.569*i,.271,0,.16,.016);
    }
    block(motor,cable,0,.525,0,.984,.244,.36,.028);
    block(motor,timberDark,-.203,.733,0,.808,.207,.366,.029);
    block(motor,jet,.521,.782,0,.248,.518,.341,.043);
    oval(motor,mat(0xb7a879,'wet'),.642,.961,0,.077,.074,.153);
    bar(motor,iron,[.485,1.027,-.331],[.485,1.027,.331],.024);
    const oilcloth=mat(0x343f40,'wet');oilcloth.side=T.DoubleSide;
    grid(motor,oilcloth,23,19,(u,v)=>[
      (u-.5)*1.49+.033*sin(v*13),.785+.231*u-.717*abs(2*v-1)**1.89+.026*sin(u*43+v*2),
      .334*sin((v-.5)*PI)+.021*sin(u*23.2)]);
    shade(motor,0,.013,0,2.476,1.44,.837);
    seal(booth);seal(bell);

    // Looking through real glass from the other side. The same batik stamp
    // and hand silhouettes used by the flat renderer wrap around 3D folds.
    const windowSeat=yards[6],home=group(windowSeat),curtains=[];
    tarmac(home);
    for(let i=-14;i<14;i++) {
      const x=i*.173;
      for(const s of [-1,1]) {
        const y=s===1?2.813:.351;
        block(home,i%2?teak:timberDark,x,y,0,.171,s===1?1.3:.912,.104);
      }
      if(abs(x)>.81)block(home,i%2?teak:timberDark,x,1.467,0,.171,1.468,.106);
    }
    for(let i of [-1,1]){
      block(home,timberDark,.792*i,1.47,.064,.113,1.503,.143,.009);
      plank(home,teak,0,1.466+i*.687,.065,1.671,.105,.181,.007);
      const textile=k.painted(102,158,()=>{},{side:T.DoubleSide});
      const fold=group(windowSeat,.807*i,2.181,.244);
      grid(fold,textile,51,18,(u,v)=>[-i*(i<0?u:1-u),-1.443*v+.009*cos(39*u),.046*sin(u*38+v*.693)+.022*sin(v*4.31)]);
      curtains.push({i,fold,textile,printed:false});
      ring(home,copper,.843*i,2.239,.186,.065,.009,12).rotation.y=PI/2;
    }
    block(home,timberDark,0,1.468,.087,.064,1.291,.103,.008);
    bar(home,copper,[-.924,2.231,.236],[.924,2.231,.236],.023);
    plank(home,timberDark,0,.738,.151,1.935,.093,.346,.009);
    block(home,iron,0,.774,.311,.396,.096,.05);
    const bolt=group(windowSeat,0,.773,.369);
    bar(bolt,copper,[-.123,0,0],[.123,0,0],.025);
    bar(bolt,zinc,[.069,0,0],[.069,.077,.043],.016);
    oval(bolt,copper,.069,.081,.047,.028,.021,.023);
    const glass=k.painted(336,288,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,'#8daeb177');grad.addColorStop(.43,'#5c6b7723');grad.addColorStop(1,'#4d554fab');
      c.fillStyle=grad;c.fillRect(0,0,w,h);
      for(let j=0;j<1045;j++){
        const x=r()*w,y=r()*h;
        c.fillStyle='#98bbc887';c.fillRect(x,y,r()*1.42+.46,r()*2.75);
        if(j%9===0){c.fillStyle='#9cacca23';c.fillRect(x,y,1+r(),r()*38);}
      }
    },{lit:false,opacity:.598});
    panel(home,glass,0,1.457,-.011,1.508,1.338);
    const palmprint=k.painted(104,172,c=>{
      c.fillStyle='#b0d2d9';c.beginPath();c.ellipse(52,97,32,36,0,0,PI*2);c.fill();
      for(let i=0;i<5;i++){
        c.save();c.translate(26+i*14,70);c.rotate((i-2)*.151);
        c.beginPath();c.ellipse(0,-16,5.5,43-i*3.6,0,0,PI*2);c.fill();c.restore();
      }
      c.fillStyle='#b0d2d96d';
      for(let j=0;j<25;j++)c.fillRect(25+r()*51,103,1.8,r()*66);
      c.globalCompositeOperation='destination-out';
      for(let i=0;i<190;i++)c.fillRect(r()*104,r()*126,r()*6,1+r());
    },{lit:false,opacity:.284});
    const mark=panel(windowSeat,palmprint,0,1.344,.019,.274,.418);
    const tracks=group(windowSeat,0,1.461,-.016);
    for(let i=0;i<45;i++){
      const x=(r()-.5)*1.442,y=(r()-.5)*1.571;
      bar(tracks,lit(0x748893),[x,y,0],[x-.008,y-.042-r()*.039,.008],.0016,.0007,3);
    }
    lamp(home,1.563,-4.15,2.779);
    masonry(home,0,-3.32,13,.663);
    tree(home,-1.79,0,-2.763,.931);
    banana(home,1.458,-2.014,1.38);
    seal(tracks);seal(bolt);seal(home);
    const cast={
      kuntilanak:k.person(scene,'kuntilanak',{suit:0xaaa89a}),
      pocong:k.person(scene,'pocong'),genderuwo:k.person(scene,'genderuwo'),shadow:k.person(scene,'shade',{suit:0x181923})
    };
    const other=k.person(scene,'corpse',{suit:0x393635});
    const stalkShadow=shade(scene,0,.012,0,1.071,1.36,.811);
    const prowlShadow=shade(scene,0,.012,0,1.171,1.46,.878);
    const spectre=k.visage(scene,'corpse');
    const cowl=group(spectre.g);
    k.drape(cowl,twill(0x383533),[[-.072,.066,.076],[-.126,.089,.108],[-.181,.198,.109],[-.36,.238,.117]],24,.094);
    for(const side of [-1,1])for(let n=0;n<16;n++){
      const a=n/16;
      cord(cowl,0x161314,[[.008*side,.123,-.034],[.092*side,.084,.07-.124*a],
        [.099*side,-.011,.057-.112*a],[.133*side,-.172-r()*.089,.067-.112*a]],.005+r()*.006,9,4);
    }
    seal(cowl);
    const ice=k.hand(scene,mat(0x8f856d,'skin'),0,0,0,1,.027);ice.rotation.z=PI;
    const visitorRight=k.hand(scene,mat(0x857759,'skin'),0,0,0,-1,.013);visitorRight.rotation.z=PI;
    for(const palm of [ice,visitorRight]){
      bar(palm,mat(0x817b64,'skin'),[0,0,0],[.017,.22,-.052],.028,.04);
      bar(palm,twill(0x655d4b),[.017,.16,-.032],[.071,.422,-.213],.061,.036);
    }
    const motes=k.ash(scene,118,6.395,3.907,4.513,0xd3ddbf,.016,.233);

    // CAM 07 points back into the post. The guard never looks around.
    // All six miniature CRTs show the same camera plates as the archive.
    const watchRoom=yards[7],desk=group(watchRoom),swivel=group(watchRoom,0,0,.226);
    const green=twill(0x48574f),hat=group(swivel,0,1.309,-.033);
    const vinyl=mat(0x1b2225,'wet'),canvasCloth=twill(0x333936);
    const tubes=[],keys=[],pulseLamp=new T.MeshBasicMaterial({color:0x9bef9c});
    const badge=k.painted(256,128,()=>{},{lit:false});
    const crown=group(other.head),knit=twill(0x50453d);
    oval(crown,knit,0,.052,-.026,.107,.098,.124);
    for(let j=0;j<31;j++){
      const q=j/31,a=q<.5?-1:1,u=abs(2*q-1);
      cord(crown,j%4?0x211d1c:0x584944,[[a*.024,.122,.024],[a*(.018+.042*u),.094,.086],
        [a*(.041+.042*u),.049,.094-.031*u],[a*(.078+.029*u),-.046-.076*u,.075-.031*u]],
        .002+.003*u,8,4);
    }
    for(let i=0;i<34;i++){
      const side=i%2?1:-1,x=side*(.072+r()*.042),h=.122+r()*.206;
      cord(crown,i%3?0x181518:0x4e433a,[[x*.44,.116,.004],[x,.079,.072-r()*.054],
        [x-.014*side,.015,.061-r()*.032],[x,-h*.63,.072],[x*1.146,-h,.083]],.003+r()*.006,8,4);
    }
    seal(crown);
    block(desk,lime(0x595550),0,1.321,-1.211,4.119,2.773,.078);
    plank(desk,teak,0,.795,-.677,3.311,.074,.881);
    for(let side of [-1,1]){
      block(desk,timberDark,side*1.423,.391,-.489,.151,.797,.384);
      block(desk,timberDark,side*.785,1.481,-1.131,.069,1.363,.091);
      if(side===1)for(let j=0;j<3;j++)plank(desk,timberDark,0,1.014+j*.361,-.891,1.633,.047,.497);
      const h=group(desk,side*.882,.844,-.649);h.rotation.y=-.651*side;
      if(side<0){
        // Duty radio, push-to-talk handset, coiled lead.
        block(h,jet,0,.133,0,.279,.265,.232,.018);
        for(let i=0;i<8;i++)plank(h,iron,-.034,.069+i*.018,.118,.156,.009,.018);
        drum(h,zinc,.09,.101,.132,.029,.033).rotation.x=PI/2;
        bar(h,iron,[-.084,.244,0],[-.146,.634,.003],.012,.004);
        for(let i=0;i<28;i++)ring(h,cable,-.102+i*.009,.019,.231,.017,.004,8).rotation.y=PI/2;
        cord(h,jet,[[.129,.011,.246],[.25,-.112,.306],[.373,-.236,.159],[.324,-.041,.141],[.161,.207,.027]],.012);
        sign(h,.064,.211,.122,.106,.048,'HT-04','#dddeaf','#37433b',{font:'monospace'});
      }else{
        k.calendar(h,.067,.619,-.318,7,7);
        for(let j=0;j<5;j++)plank(h,j%2?teak:plaster,0,.017+j*.032,.061,.316,.028,.213,.004).rotation.y=.376*j;
        drum(h,white,.135,.256,-.082,.073,.173,.064);
        drum(h,jet,.135,.344,-.082,.059,.002);
        ring(h,white,.198,.261,-.082,.056,.008);
      }
    }
    for(let i=0;i<6;i++){
      const col=i%3,x=(col-1)*.491,y=i<3?1.548:1.193;
      const device=group(desk,x,y,-.814);
      block(device,jet,0,0,0,.474,.337,.311,.018);
      block(device,iron,0,.022,.141,.421,.272,.071,.026);
      block(device,vinyl,0,.017,.176,.408,.248,.039,.018);
      for(let j=0;j<4;j++)block(device,zinc,.108+j*.027,-.131,.165,.017,.011,.012,.003);
      cord(device,cable,[[.169,-.126,.157],[.193,-.291,.238],[.137,-.35,.277],[.264,-.638,.396]],.007);
      const tube=k.painted(184,113,()=>{},{lit:false});
      panel(device,tube,0,.018,.197,.383,.23);
      const diode=oval(device,pulseLamp,-.176,-.13,.166,.013,.009,.006,8);
      tubes.push({tube,diode});
    }
    // Visible from behind. His cap, collar, microphone and chair each
    // follow the shoulder sway by a slightly different amount.
    const uniformBack=group(swivel);
    k.drape(uniformBack,green,[[1.154,.075,.071],[1.117,.163,.096],[1.083,.224,.124],
      [.953,.197,.125],[.776,.167,.115],[.613,.193,.148]],24,.053);
    drum(uniformBack,mat(0x886e58,'skin'),0,1.173,-.014,.057,.143,.078);
    k.drape(uniformBack,canvasCloth,[[1.184,.103,.088],[1.132,.112,.102],[1.111,.083,.091]]);
    for(const side of [-1,1]){
      const x=.203*side;
      bar(uniformBack,green,[x,1.053,0],[x*1.13,.86,-.113],.068,.053);
      oval(uniformBack,green,x,1.047,0,.073,.059,.068);
      bar(uniformBack,twill(0x747f66),[.083*side,1.144,.02],[.208*side,1.099,.036],.021);
      oval(uniformBack,copper,.119*side,1.139,.035,.008,.012,.011);
      oval(hat,mat(0x896754,'skin'),.093*side,-.012,-.036,.018,.031,.016);
    }
    oval(hat,0x171617,0,-.007,0,.098,.117,.128);
    for(let i=0;i<26;i++){
      const x=(i-12)*.006;
      bar(hat,i%4?0x131418:0x2a2728,[x,.006,.112-x*x*5],[x-.006,-.072-r()*.021,.095-x*x*4],.006,.0025,4);
    }
    k.drape(hat,green,[[.141,.009,.017],[.129,.061,.074],[.102,.095,.122],
      [.058,.114,.141],[.013,.115,.143]],32,.026,8);
    drum(hat,jet,0,.014,0,.119,.024,.122,22).scale.z*=1.227;
    oval(hat,canvasCloth,0,.02,-.137,.106,.016,.109);
    oval(hat,jet,0,.034,.139,.048,.023,.007);
    block(hat,green,.002,.022,.153,.081,.021,.014,.004);
    block(hat,copper,.024,.023,.163,.012,.022,.012,.002);
    oval(hat,iron,0,.142,0,.009,.008,.014);
    const rest=group(desk,0,.819,.359);
    block(rest,vinyl,0,0,0,.478,.437,.049,.023);
    for(let j of [-1,1])bar(rest,zinc,[j*.204,-.437,-.017],[j*.214,.209,.026],.019,.015);
    for(let i=0;i<10;i++)plank(rest,canvasCloth,0,i*.019-.188,.036,.401,.012,.018);
    block(rest,timberDark,0,.094,.048,.297,.157,.028,.005);
    panel(rest,badge,0,.094,.065,.256,.122);
    for(const j of [-1,1])oval(rest,copper,j*.108,.096,.067,.006,.006,.003);
    const bank=group(watchRoom);
    plank(bank,iron,0,0,0,1.023,.126,.083,.011);
    const relayGlass=new T.MeshBasicMaterial({color:0xffffff});
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.161;
      const off=sign(bank,x,0,.045,.145,.093,'0'+(i+1),'#c2dfb8','#101c17',{font:'monospace',edge:true,age:false,lit:false});
      const on=sign(bank,x,0,.046,.145,.093,'0'+(i+1),'#131915','#edffd8',{font:'monospace',edge:true,age:false,lit:false});
      const glint=block(bank,relayGlass,x,-.045,.048,.121,.009,.005);
      keys.push({off,on,glint});
    }
    const tetherLamp=block(bank,pulseLamp,0,.083,.034,1,.008,.023);
    seal(desk);seal(uniformBack);seal(hat);
    let loadedTubes=false,dialNumber='',blinkNo=-1;
    const handhold=k.vec();
    function seventh(s,backdrops,f,t){
      const c=s.chair,p=clamp(c.time/(s.plus?9:13)),stable=f.reducedMotion;
      const flutter=stable||f.lowFlash?1:sin(t*9)>-.25?1:0;
      const shown=s.plus?'07':'0'+(c.cam+1);
      const sway=stable?0:sin(t*2.871),reach=smooth(.06,.96,p);
      const fov=clamp(Math.atan(.441/f.aspect)*360/PI,49,78);
      const field=Math.tan(fov*PI/360);
      k.cameraView(f,0,1.194,1.583,0,1.194,-.41,fov,.0061*sway);
      if(!loadedTubes){
        tubes.forEach(({tube},n)=>{
          const g=tube.map.image.getContext('2d');
          g.drawImage(backdrops[n],0,0,184,113);
          g.fillStyle='#89ae932b';g.fillRect(0,0,184,113);
          g.fillStyle='#0b150f87';for(let j=0;j<112;j+=3)g.fillRect(0,j,184,1);
          g.fillStyle='#ceebcd';g.font='bold 24px monospace';g.fillText('0'+(n+1),9,27);
          tube.map.needsUpdate=true;
        });
        loadedTubes=true;
      }
      const active=s.plus&&flutter?c.cam:-1;
      if(blinkNo!==active||dialNumber!==shown){
        tubes.forEach(({tube,diode},i)=>{
          const on=i===active;
          tube.color.set(on?0xf6fddb:0x93b7a3);diode.visible=!s.plus||on;
          keys[i].on.visible=keys[i].glint.visible=on;
          keys[i].off.visible=!on;
        });
        blinkNo=active;
      }
      if(dialNumber!==shown){
        const g=badge.map.image.getContext('2d');
        g.fillStyle='#e3dbb8';g.fillRect(0,0,256,128);
        g.lineWidth=6;g.strokeStyle='#342925';g.strokeRect(7,7,242,114);
        g.textBaseline='middle';g.textAlign='center';
        g.fillStyle='#0c1211';g.font='bold 107px monospace';g.fillText(shown,128,71);
        badge.map.needsUpdate=true;dialNumber=shown;
      }
      // Number lights are above the operator, in front of anyone leaning
      // across him. Leave headroom for radio notes on the narrower feeds.
      const rail=.935,offset=f.cssWidth<752?.798:.537;
      bank.position.set(0,1.194+offset*field*rail,1.583-rail);
      bank.scale.setScalar(rail/1.762);
      bank.visible=true;
      const length=max(.001,1-p);
      tetherLamp.scale.x=length;tetherLamp.position.x=-.5*(1-length);
      swivel.rotation.y=.056*sway-.026;
      hat.rotation.y=-.231*reach+.019*sway;
      hat.rotation.z=.014*sway;
      street.visible=board.visible=wet.visible=false;
      other.g.visible=crown.visible=true;
      other.g.position.set(.321-.071*reach,-.335+.182*reach,-.183+.301*reach);
      other.g.rotation.y=-.331;
      other.head.scale.setScalar(1.181+.288*reach);
      other.pose(t,{still:stable,turn:.113,pitch:.091,tilt:-.161-.432*reach,alarm:.317+.67*reach,lean:.051});
      for(const rig of other.arms){
        const side=rig.side;
        handhold.set(side*(.221-.052*reach),1.16-.083*reach+.009*sway,.419+.054*reach);
        other.chest.worldToLocal(handhold);
        k.reachPoint(rig,handhold,.13+.19*reach,.061,-side*.23,1.578);
      }
      aim(infrared,-.31,1.57,1.462,.131,1.221,.164);
      infrared.intensity=3.713;
      ambient.intensity=.512;
      glow.position.set(0,1.404,-.341);glow.intensity=.539;
      track.position.set(.41,1.262,.521);track.intensity=.216;
      return k.draw(f,{strength:1.631,tint:[.77,1.11,.912],mono:.582,grain:.034,tape:.472,panic:.165+.52*reach});
    }

    // A lead drapes into shot. The clasp slides down when the entity hooks
    // it. Reuse the same cylinders rather than generating per-frame tubes.
    const lead=group(),clips=[k.links(lead,iron,.013,12,6),k.links(lead,jet,.013,12,6)];
    const connector=group(lead);
    block(connector,zinc,0,0,0,.137,.117,.055,.008);
    block(connector,iron,0,-.066,0,.101,.028,.043);
    for(let j of [-1,1])oval(connector,copper,.041*j,0,.032,.012,.015,.004,6);
    const u=k.vec(),p=k.vec();
    function wirePose(x,z,fixed,still,t){
      const tension=still?Number(fixed>3.5):smooth(2.65,3.5,fixed);
      const w=x-.539+.317*tension+(fixed>=3.5&&!still?.032*sin(7*t):0);
      const h=2.021-.917*tension;
      connector.position.set(w,h,z);
      connector.rotation.z=tension*.19;
      for(let i=0;i<24;i++){
        const a=(i%12)/12,b=(1-2*Number(i<12));
        const curve=(v,f)=>v.set(w+b*(.483*f+.124*sin(f*PI)),h+f*f*2.762,z-.392*f);
        curve(u,a);curve(p,a+1/12);clips[i%2](i>>1,u,p);
      }
    }

    // The patrol event paints the real placard. The lettering may reverse,
    // leave hand prints, or acquire a third visitor, just as in the report.
    const notice=k.painted(240,464,()=>{},{lit:false,cut:.07});
    const board=panel(scene,notice,0,0,0,1,1);
    const noticeCtx=notice.map.image.getContext('2d');
    let noticeState='';
    function placeNotice(s,f,index,t,plate) {
      const e=s.watch.event;
      if(e||noticeState!==String(index)){
        noticeState=e?'':String(index);
        noticeCtx.save();noticeCtx.clearRect(0,0,240,464);
        noticeCtx.scale(4,4);noticeCtx.translate(30,57);
        plate(noticeCtx,index,t,0,0);noticeCtx.restore();
        notice.map.needsUpdate=true;
      }
      const h=5.42*Math.tan(k.camera.fov*PI/360);
      const w=h*min(.269,.314*f.aspect);
      board.position.set((index%2?1:-1)*h*f.aspect*.291,.014*h,-2.71);
      board.position.applyQuaternion(k.camera.quaternion).add(k.camera.position);
      board.scale.set(w,w*464/240,1);
      board.quaternion.copy(k.camera.quaternion);
    }
    // lens XYZ, target XYZ, point light XYZ, nearest clear path to the post
    const lenses=[
      [-.16,2.664,4.06,0,1.201,-.338,1.041,2.927,-.039,.088,.531],
      [1.35,2.438,3.97,-.079,1.166,-.587,-.653,1.112,.729,.436,.458],
      [-1.104,2.711,3.657,.11,1.203,-.568,-.301,2.296,.572,.374,.671],
      [-.194,2.238,3.197,.015,1.379,-1.066,0,2.543,-.994,.074,.472],
      [-.87,1.847,3.579,.033,1.159,-.39,-.491,2.532,-.153,-.407,.599],
      [1.328,2.023,3.987,-.106,1.078,-.241,-.612,2.234,.417,.226,.67]
    ];
    function outside(s,f,i,t,an,dawn,lightning,plate) {
      const A=lenses[i],still=f.reducedMotion;
      const dim=f.lowFlash;
      const flicker=!dim&&sin(t*22)+sin(t*7.1)<-1.45?.46:1;
      const open=an?.kind==='gate_open'?clamp(.45+sin(t*1.4)*.101+an.age*.06):0;
      const rattle=s.kentonganFlashTimer;
      const tension=s.pursuit.fixed;
      const shade=s.prowler,white=s.stalker;
      const dark=s.running&&shade.active&&shade.cam===i;
      const bright=s.running&&white.active&&white.cam===i;
      const listen=still?Number(s.gamelan.phase!=='idle'):shade.listenPose||0;
      const roleHandles=dark&&bright;
      const flash=dim?0:clamp(s.floodFlashTimer/.42);
      const view=mix(63,48,smooth(.56,1.317,f.aspect));
      const roll=still?0:.003*sin(t*.46)+(s.knockShakeTimer>0?.016*sin(t*29):0);
      k.cameraView(f,A[0],A[1],A[2],A[3],A[4],A[5],view,roll);
      placeNotice(s,f,i,t,plate);
      aim(infrared,A[0]-.31,A[1]+.031,A[2]-.034,A[3]+.27*sin(t*.45),A[4],A[5]);
      infrared.intensity=(i===3?19:41)+54*flash;
      glow.position.set(A[6],A[7],A[8]);
      glow.intensity=[6*flicker,1.58,3.61,3.57*flicker,4.414,2.277][i];
      ambient.intensity=.423+.522*dawn+.832*lightning;
      wet.position.set(.024*sin(t*.38),2.916,0);
      wet.visible=i!==3;
      if(wet.visible)shower(t);
      motes.position.set(.314*cos(t*.742),1.422+.312*sin(t*.617),.743);
      if(i===0){
        for(const part of gate)part.fence.rotation.y=part.side*open*1.433;
        gateShade.visible=prints.visible=open>.01;
        if(prints.visible){
          gateShade.position.x=.13*sin(t*2);
          // The figure stalls at the entrance. Its prints keep approaching.
          footprint.setDrawRange(0,perStep*(still?7:clamp(Math.ceil(an.age/.577),1,7)));
        }
        gear[1].rotation.z=an&&!still?an.age*3:.5;
        puddle.position.x=1.126+.026*sin(t*3.17);
        puddle.visible=flicker>.49;
      }else if(i===1){
        for(let j=0;j<roots.length;j++)roots[j].rotation.z=.042*sin(t*1.749+j*.922);
        bananaTree.rotation.z=.027*sin(t*1.244);
        incense.rotation.z=.129*sin(t*.987)+.151;
      }else if(i===2){
        const raised=an?.kind==='well_bucket'?.54+.389*sin(t*1.629):0;
        bucket.position.y=.813+raised;
        bucket.rotation.z=.148*sin(t*2.118)*raised;
        line.scale.y=max(.039,2.11-bucket.position.y);
        line.position.y=2.288-line.scale.y/2;
        hoist.rotation.z=raised*5.45;
      }else if(i===3) {
        bulb.color.set(flicker===1?0xefffdf:0x759782);
        strip.material.opacity=.673*flicker;
        for(let j=0;j<washing.length;j++)washing[j].rotation.x=.136*sin(t*2.149+j*.681);
      }else if(i===4) {
        visitor.visible=an?.kind==='chair';
        chair.rotation.x=visitor.visible?-.091+.231*sin(t*3.1):-.045;
        chair.position.z=-.113+.082*chair.rotation.x;
        if(visitor.visible){elder.g.rotation.set(.187+.091*sin(t*3.1),.625,.41);elder.breath(t,.364);}
      }else {
        bell.rotation.z=.026*sin(t*.81)+(rattle>0?.107*sin(t*48):0);
        walker.visible=s.patrol.seen===63;walker.position.x=-2.06+t*.461%1;
      }
      if(open>0||an?.kind==='well'){
        const well=!open;
        const visitor=well?(bright&&white.kind==='kuntilanak'?other:cast.kuntilanak):
          dark&&shade.kind==='shadow'?other:cast.shadow;
        visitor.g.visible=true;
        visitor.g.position.set(well?-.274:.13*sin(t*2),well?-.878+.91*clamp(an.age*.35):.013,well?-.603:-1.378);
        visitor.g.rotation.y=well?-.211:.074;
        visitor.pose(t,{still,tilt:.283,reach:well?.572:.216,alarm:well?.319:.091});
      }
      if(an?.kind==='face'){
        spectre.g.visible=true;
        spectre.g.position.set(.035,-.015,-.421).applyQuaternion(k.camera.quaternion).add(k.camera.position);
        spectre.g.quaternion.copy(k.camera.quaternion);spectre.g.rotateZ(.214);
        spectre.breath(t,.778);
      }
      if(bright||dark){
        const place=(actor,back)=>{
          const who=cast[actor.kind]||cast.shadow;
          const n=actor.stage===3?clamp(1-actor.stepTimer/8):0;
          const attention=back?listen:clamp(tension*.45);
          const step=still?0:t*(back?4.621:3.539)+i;
          const gait=still?0:(1-attention)*(back?1:.741);
          const sway=.189*gait*sin(step*.356);
          const x=A[9]+sway+(roleHandles?(back?.329:-.337):0);
          const z=A[10]+(actor.stage===3?.336:.044)+n*.251;
          const scale=back?1.129+.183*clamp(1-shade.patience/12):1;
          const snag=back?0:smooth(.8,2.65,tension);
          const contact=back?prowlShadow:stalkShadow;
          contact.visible=true;contact.position.set(x,.011,z);
          who.g.visible=true;who.g.position.set(x,.018,z);
          who.g.rotation.y=Math.atan2(A[0]-x,A[2]-z)+.524*(1-attention)*sin(step*.356+.641);
          who.g.scale.setScalar(scale);
          who.pose(t,{still,step,stride:gait,turn:(1-attention)*.417*sin(step*.411),
            pitch:-.244+.076*sin(step*.311),tilt:-.051-.153*attention+.216*n,
            reachL:snag*.783,reachR:back?listen*.33:.334*n,alarm:.116+n*.552+attention*.243,
            lean:.046+.042*n});
          if(back&&who.arms.length){
            const {shoulder,arm,palm}=who.arms[1];
            shoulder.rotation.z+=listen*.623;shoulder.rotation.x-=listen*.472;
            arm.rotation.x-=listen*1.907;arm.rotation.z-=listen*.871;
            palm.rotation.x+=listen*.441;
          }
          if(!back){
            lead.visible=true;wirePose(x,z+.232,tension,still,t);
            if(who.arms.length&&tension>1.89){
              const pull=smooth(1.89,2.71,tension);
              handhold.copy(connector.position);
              handhold.y-=.321*(1-pull)-.076;
              handhold.z+=.041;
              who.chest.worldToLocal(handhold);
              k.reachPoint(who.arms[0],handhold,-.181,.212,.058,1.353);
            }
          }
          track.position.set(x+.323,1.689,z+(back?-.37:.434));
          track.intensity=back?.686:.124;
        };
        if(dark)place(shade,true);
        if(bright)place(white,false);
      }
      const staticAmt=s.resettingTimer>0?.32:.24*clamp(s.switchStaticTimer/.18);
      const gamelan=s.gamelan.phase==='active';
      const interference=an?clamp(an.stareTimer/3.5):0;
      return k.draw(f,{strength:1.79,tint:[.788,1.028,.839],mono:.574,grain:.038,tape:.653,
        flash:flash*.429+lightning*.286,static:staticAmt,blind:s.darkBlind||0,mist:.059+.179*dawn,
        panic:max(s.tension||0,gamelan?.936:interference),fringe:interference*.68+(gamelan?.494:0)});
    }
    function glassFeed(s,f,t,stamp,lightning) {
      const wt=s.windowThreat,still=f.reducedMotion,progress=s.curtainProgress;
      const tremor=still?0:clamp(s.knockShakeTimer*4);
      const z=mix(1.594,1.49,smooth(.639,1.041,f.aspect));
      const fov=mix(71,55,smooth(.664,1.529,f.aspect));
      k.cameraView(f,.005*sin(t*.871),1.483,z,.007*sin(t*1.387),1.458,.073,fov,tremor*.011*sin(t*41));
      aim(infrared,.369,2.018,z,0,1.352,0);
      infrared.intensity=.886;
      ambient.intensity=.566+lightning;
      glow.position.set(-.749,1.91,.633);glow.intensity=.736;
      for(const c of curtains){
        const strain=wt.draftSide===c.i?(.092+.042*sin(t*6.56))*(1-progress):0;
        c.fold.scale.x=.109+.746*progress+strain;
        c.fold.rotation.z=c.i*(.009*sin(t*2.451)+strain*.624);
        if(!c.printed||progress>.01){
          const canvas=c.textile.map.image,g=canvas.getContext('2d');
          g.save();g.translate(c.i<0?-18:-120,-40);stamp(g,c.i,102);g.restore();
          c.textile.map.needsUpdate=true;c.printed=true;
        }
      }
      bolt.position.x=progress>.65?.052:-.093;
      palmprint.opacity=(s.windowHandprintAlpha||0)*.359;
      mark.position.x=s.windowHandprintSide<0?-.164:.164;
      tracks.position.y=1.574-(t*.641%1)*.288;
      wet.position.set(0,2.916,-4.495);wet.visible=true;shower(t);
      if(wt.active||s.peripheralFakeTimer>0){
        const first=wt.active?(wt.archetype||'pocong'):'shadow';
        const lean=wt.active?clamp(wt.unprotectedTime/8):0;
        const place=(side,kind,guest)=>{
          let who=cast[kind]||cast.shadow;
          if(who.g.visible)who=other;
          const x=side*(wt.active?.328:.621)+.01*tremor*sin(t*44);
          who.g.visible=true;
          who.g.position.set(x,guest?-.144:-.064,guest?-.362:-.248+.067*lean);
          who.head.scale.multiplyScalar(guest?1.07:1.161+lean*.117);
          who.g.rotation.y=-side*.276;
          who.pose(t,{still,tilt:-side*(.101+.23*lean),pitch:.121,reachL:.232,reachR:.109,alarm:.083+.512*lean});
          if(!wt.active)return;
          const pressure=guest?.013:.017*tremor;
          handhold.set(side*.163,guest?1.146:1.237+.032*tremor,-.081+pressure);
          if(who.arms.length){
            who.chest.worldToLocal(handhold);
            k.reachPoint(who.arms[side<0?1:0],handhold,-.081,.163*side,PI+.079*side);
          }else{
            // The wrapped visitor has no free arms. A separate palm presses
            // the same stain against the glass from inside her shroud.
            const palm=guest?visitorRight:ice;palm.visible=true;
            palm.position.copy(handhold);palm.rotation.z=PI+.172*side;
          }
        };
        place(wt.active?wt.side:s.peripheralFakeSide,first,false);
        if(wt.active&&wt.second)place(-wt.side,wt.second,true);
        track.position.set(.013,1.411,-.073);track.intensity=wt.active?.239:.008;
      }
      return k.draw(f,{strength:1.353,tint:[1,.93,.867],panic:s.tension,flash:lightning*.278,
        grain:.037,fringe:tremor*.281,mono:.094});
    }
    k.shadows(infrared);
    const heads=new Map(Object.values(cast).concat(other).map(face=>[face,face.head.scale.clone()]));
    function render({s,dawn,plate,overlay,stamp,standby,special,seat},f){
      if(special)return k.overlay(special,.72);
      for(const [who,scale] of heads)who.head.scale.copy(scale);
      const windowMode=s.running&&s.viewMode==='window',index=seat?7:windowMode?6:s.currentCam;
      const t=f.reducedMotion?0:s.animTime;
      const lightning=f.lowFlash?0:(s.lightningAlpha||0)*(index===3?.24:1);
      scene.background.setRGB(.026+lightning*.618+dawn*.197,.039+lightning*.71+dawn*.21,.067+lightning*.846+dawn*.228);
      for(let n=0;n<yards.length;n++)yards[n].visible=n===index;
      board.visible=!windowMode;lead.visible=stalkShadow.visible=prowlShadow.visible=spectre.g.visible=false;
      ice.visible=visitorRight.visible=false;
      for(const who of Object.values(cast)){who.g.visible=false;who.g.scale.setScalar(1);}
      other.g.visible=crown.visible=false;
      other.g.scale.setScalar(1);
      track.intensity=0;
      if(seat)return seventh(s,seat,f,t);
      if(standby){
        // The tube retains a trace of the last frame after the feed cuts.
        // No camera information can be obtained while charging.
        yards[index].visible=street.visible=wet.visible=board.visible=motes.visible=false;
        scene.background.setRGB(.002,.006,.003);
        return k.draw(f,{strength:.82,grain:.012,blind:.47,tape:.216});
      }
      street.visible=motes.visible=true;
      const anomaly=s.running&&s.anomaly.active&&s.anomaly.cam===index?s.anomaly:null;
      if(windowMode)return glassFeed(s,f,t,stamp,lightning);
      outside(s,f,index,t,anomaly,dawn,lightning,plate);
      if(overlay)k.overlay(overlay);
      return true;
    }
    k.prepare(scene);
    return {scene,render,dispose:k.dispose};
  }});
})(window);
