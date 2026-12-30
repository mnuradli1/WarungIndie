// H 0100 A. The pickups, the wreck, the four stops and signs along the
// descent. All local props use metres and share vertex-coloured hardware.
(function(global){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), pi=Math.PI,sn=Math.sin,cs=Math.cos;
  const dark=0x151917,steel=0x65665f,rubber=0x151412,clay=0x8d4834,brass=0x97774e;
  function palette(T) {
    const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x201e1d,shininess:17,side:T.DoubleSide});
    return global.NightVisitors.geometry(T,mat);
  }
  function sign(T,node,width,height,x,y,z,fg,bg){
    const art=document.createElement('canvas'), ratio=width/height;
    art.width=512;art.height=Math.round(512/ratio);
    const map=new T.CanvasTexture(art);map.anisotropy=4;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),
      new T.MeshBasicMaterial({map,transparent:false,side:T.DoubleSide}));
    mesh.position.set(x,y,z);
    const h=art.height,g=art.getContext('2d');
    let old='';
    node.add(mesh);
    return {mesh,write(label,detail=''){
      if(old===label+detail)return;old=label+detail;
      g.fillStyle=bg;g.fillRect(0,0,512,h);
      g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(9,9,494,h-18);
      for(let i=0;i<4;i++){
        g.fillStyle='#00000080';g.beginPath();
        g.arc(i&1?494:18,i&2?h-18:18,4.8,0,2*pi);g.fill();
      }
      g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
      g.font='900 '+h*(detail?.41:.58)+'px Arial';
      g.fillText(label.toUpperCase(),256,h*(detail?.404:.535),453);
      if(detail){
        g.font='bold '+h*.163+'px monospace';
        g.fillText(detail,256,h*.756,443);
      }
      for(let i=0;i<1594;i++){
        g.fillStyle=i%4?'#27191746':'#fff1be3e';
        g.fillRect(i*73%509,h*((i*113)%3397)/3397,.8+i%4,i%3+.5);
      }
      map.needsUpdate=true;
    }};
  }

  function truck(T,glow,convoy) {
    const node=new T.Group(),k=palette(T),{box,rod,ball,seam,bone}=k;
    const scale=convoy?.916:1, enamel=convoy?0x493730:0x58412c;
    node.scale.setScalar(scale);
    // Front bumper is the reference point. Keep it out of the camera
    // near plane as the oncoming lorry passes the driver's shoulder.
    box(node,0x211c19,0,.52,-.48,2.21,.38,4.56);
    box(node,enamel,0,1.04,1,2.29,1.22,1.64);
    box(node,0x171915,0,1.88,.91,2.27,1.41,1.52);
    box(node,0x2b3534,0,2.07,1.74,2,.76,.048,[-.11,0,0]);
    box(node,0x0f1414,0,2.06,1.781,1.97,.682,.036,[-.11,0,0]);
    box(node,enamel,0,2.55,.98,2.41,.19,1.92);
    box(node,0x513624,0,2.49,1.89,2.44,.21,.38,[.26,0,0]);
    box(node,0x22211e,0,1.04,1.858,1.39,.74,.152);
    box(node,0x342e28,0,.498,1.933,2.38,.255,.24);
    box(node,steel,0,.55,2.091,2.24,.048,.041);
    for(let i=0;i<8;i++)box(node,i===6?0x664133:0x554f43,0,.78+i*.066,1.956,1.34,.023,.052);
    box(node,0x27231e,0,1.49,1.877,2.33,.11,.1);
    const plate=sign(T,node,.77,.201,0,.525,2.09,'#d7c99c','#111415');plate.write('H 0100 A');
    const pool=new T.Group();node.add(pool);
    const lamps=new T.MeshBasicMaterial({color:0xffe8ab});
    const hot=new T.MeshBasicMaterial({color:0xed4921});
    const glareMat=new T.SpriteMaterial({map:glow,color:0xffda8a,transparent:true,opacity:.57,blending:T.AdditiveBlending,depthWrite:false});
    const shineMat=new T.MeshBasicMaterial({map:glow,color:0xffbc6e,transparent:true,opacity:.53,blending:T.AdditiveBlending,depthWrite:false});
    const frame=new T.BoxGeometry(.37,.239,.075), marker=new T.BoxGeometry(.195,.068,.09);
    const streak=new T.PlaneGeometry(.94,5.58);
    for(let s of [-1,1]){
      const x=.91*s;
      box(node,0x211b16,x,1.08,1.86,.529,.449,.17);
      box(node,steel,x,1.1,1.969,.417,.282,.094);
      const light=new T.Mesh(frame,lamps);
      light.position.set(x,1.1,2.036);pool.add(light);
      const f=new T.Sprite(glareMat);f.position.set(x,1.1,2.08);f.scale.set(1.92,1.36,1);pool.add(f);
      const flash=new T.Mesh(streak,shineMat);flash.rotation.x=-pi*.5;flash.position.set(x,.071,4.21);pool.add(flash);
      const pilot=new T.Mesh(marker,hot);pilot.position.set(x,2.623,1.83);node.add(pilot);
      box(node,enamel,s*1.075,2.07,1.783,.16,1,.165,[-.136,0,0]);
      box(node,steel,s*.445,2.053,1.821,.023,.87,.025,[-.1,0,0]);
      seam(node,dark,[[s*.21,1.672,1.936],[s*.67,2.017,1.847],[s*.84,2.169,1.834]],.018);
      seam(node,steel,[[s*1.076,2.39,1.4],[s*1.34,2.36,1.83],[s*1.36,2.08,1.81]],.024);
      box(node,0x201f18,s*1.335,2,1.83,.166,.29,.111);
      for(const z of [1.02,-2.08]){
        rod(node,rubber,[s*.81,.448,z],[s*1.19,.448,z],.459,.459,18);
        rod(node,steel,[s*1.19,.448,z],[s*1.22,.448,z],.287,.261,12);
        rod(node,0x27231d,[s*1.22,.448,z],[s*1.235,.448,z],.13,.14,10);
      }
      for(let i=0;i<4;i++)box(node,0x594732,s*1.126,.871+i*.255,-1.46,.08,.211,3.15);
      for(let i=0;i<6;i++)box(node,0x2a2f23,s*1.173,1.235,-.18-i*.535,.076,1.25,.08);
    }
    box(node,0x3a3f37,0,1.56,-1.46,2.23,convoy?1.13:2.19,3.29);
    if(!convoy)box(node,0x2f332b,0,2.77,-1.46,2.31,.29,3.38);
    const head=bone(node,-.383,2.036,1.788);
    ball(head,0x27221e,0,0,.035,.18,.211,.054);
    for(let s of [-1,1])ball(head,0x9c8370,s*.061,.036,.084,.015,.008,.004);
    const hand=bone(node,.461,1.77,1.831);
    rod(hand,0x5d5544,[.03,0,0],[0,.153,0],.038,.031);
    ball(hand,0x82725a,0,.182,0,.056,.071,.023);
    for(let i=0;i<5;i++)rod(hand,0x978770,[(i-2)*.02,.226,0],[(i-2)*.039,.329-Math.abs(i-2)*.024,0],.009,.005);
    k.finish();
    node.visible=false;
    node.userData.respond=(t,still,near,answered,lowFlash)=>{
      const glow=answered?.3:lowFlash?.56:.52+.08*sn(t*8.1);
      glareMat.opacity=glow;
      pool.scale.y=answered?.967:1;
      lamps.color.setHex(answered?0xb89672:0xffe5bc);
      hand.rotation.z=still?-.11:sn(t*3.9)*.346;
      hand.visible=!!convoy&&near>.2;
      head.rotation.z=still?0:.26*sn(t*2.02);
    };
    return node;
  }
  function stop(T,scene,glow){
    const root=new T.Group();root.visible=false;scene.add(root);
    const work=palette(T),{box,ball,loft,rod,bone,seam,finish}=work;
    const stand=bone(root), flatbed=bone(root),van=bone(flatbed),shop=bone(stand),counter=bone(stand);
    const shelves=bone(stand);
    const tireShop=bone(stand),fuel=bone(stand),lookout=bone(stand);
    const terracotta=0x62372a,green=0x35453d,wood=0x48351f;
    // The common timber frame belongs to the same roadside rental strip.
    // Its tenants put up their own counters, partition walls and lights.
    box(shop,0x191c17,0,-.07,0,7.54,.13,4.68);
    box(shop,0x171510,0,1.48,-1.55,6.34,3,.14);
    for(let i=0;i<20;i++){
      const x=-3.08+i*.322;
      box(shop,i%5===0?wood:i%3?0x39291d:0x413223,x,1.52,-1.419,.301,3.1,.26);
      if(i<10||i>15)box(shop,0x2f352c,x,.374,1.086,.291,.82,.089);
    }
    for(let side of [-1,1]){
      for(let z of [1.34,-1.25]){
        box(shop,0x513624,side*3.04,1.56,z,.153,3.17,.145);
        rod(shop,0x513422,[side*2.46,3,z],[side*3,2.43,z],.086);
      }
      for(let j=0;j<8;j++)
        box(shop,j%3===0?0x52351e:0x34281c,side*3.12,.178+j*.253,0,.108,.229,2.74);
    }
    box(shop,0x292720,0,3.25,0,7.238,.141,4.18,[.119,0,0]);
    for(let i=0;i<41;i++)box(shop,i%6?0x51483b:0x644537,-3.48+.174*i,3.25,0,.067,.179,4.23,[.119,0,0]);
    box(shop,0x422b19,0,2.864,1.836,7.16,.282,.11);
    box(shop,0x413221,-1.36,1.021,1.192,3.41,.123,.542);
    box(shop,0x453426,-1.39,.571,1.217,3.29,.9,.186);
    for(let i=0;i<15;i++)
      box(shop,0x30241b,-2.92+i*.216,.591,1.312,.042,.953,.038);
    const plaque=sign(T,shop,3.41,.618,-.31,2.665,1.95,'#ceb786','#322921');
    const rates=sign(T,shop,1.24,.41,-1.41,.72,1.339,'#b9b29b','#222725');
    for(let i=0;i<3;i++) {
      box(shelves,0x292115,-1.158,1.23+i*.462,-.918,2.9,.082,.573);
      for(let j=0;j<10;j++){
        const c=[0x695234,0x2b4834,0x58412c,0x7b4e2f][(j*7+i)%4];
        const x=-2.38+j*.265,y=1.26+i*.462;
        rod(shelves,c,[x,y,-.796],[x,y+.241,-.796],.075,.081,8);
        rod(shelves,c,[x,y+.24,-.796],[x,y+.336,-.796],.063,.034,8);
        box(shelves,0x867054,x,y+.14,-.716,.102,.09,.008);
      }
    }
    // Petrol cans lean over as the second ration is emptied.
    const cans=[];
    for(let i=0;i<2;i++){
      const x=-2.06+i*.46,can=bone(stand,x,.01,2.12);
      box(can,i===0?0x875226:0x825f21,0,.24,0,.381,.48,.256);
      for(let s of [-1,1])seam(can,0x523016,[[s*-.142,.08,.135],[0,.25,.146],[s*.144,.404,.135]],.013);
      rod(can,0x2e291b,[.142,.421,0],[.154,.516,0],.057);
      seam(can,0x302b19,[[-.12,.421,0],[-.111,.538,0],[.044,.531,0],[.051,.442,0]],.022);
      cans.push(can);
    }
    const invoice=bone(stand,-1.25,1.16,1.31);
    box(invoice,0xc1a471,0,0,0,.29,.193,.017,[-.39,.08,.086]);
    for(let i=0;i<4;i++)box(invoice,0x4c3822,0,.051-.028*i,.004+i*.01,.194,.006,.012);
    // The roadside stall still has a wet pair of shoes under the bench.
    for(let i=0;i<5;i++){
      const x=-2.72+i*.39;
      rod(counter,i%2?0xa38f71:green,[x,1.088,1.21],[x,1.292,1.22],.083,.095,10);
      ball(counter,0x4d3924,x,1.299,1.21,.101,.025,.092);
      for(let j=0;j<4;j++)box(counter,i%2?0x835526:0x77271b,x,2.26-j*.197,1.441,.123,.187,.031,[.08,0,.11]);
    }
    box(counter,wood,1.56,.413,2.071,1.91,.093,.37);
    for(const x of [.77,2.34])box(counter,dark,x,.21,2.06,.14,.413,.32);
    for(const d of [-1,1]){
      ball(counter,0x34281e,1.6+.126*d,.096,2.28,.101,.103,.251,[.092,-d*.42,0]);
      rod(counter,0x999079,[1.59+.126*d,.144,2.31],[1.55+.126*d,.179,2.36],.014);
    }
    // Tambal ban. Compressor, belted hub and a slack hose.
    for(let j=0;j<4;j++){
      loft(tireShop,rubber,[[.249*j,.331,.349,2.33,2.13],[.249*j+.056,.421,.429,2.33,2.13],
        [.249*j+.19,.421,.429,2.33,2.13],[.249*j+.239,.357,.378,2.33,2.13],[.249*j+.193,.192,.193,2.33,2.13]],20);
    }
    rod(tireShop,terracotta,[-1.14,.31,2.06],[-.14,.31,2.06],.201,.21,12);
    box(tireShop,steel,-.64,.62,2.07,.52,.276,.23);
    rod(tireShop,dark,[-.825,.612,2.06],[-.825,.612,2.26],.226,.22,12);
    seam(tireShop,rubber,[[-.3,.49,2.25],[.033,.49,2.43],[.1,.043,2.74],[1,.048,2.84],[1.76,.071,2.41]],.031);
    for(const x of [-.939,-.342])ball(tireShop,rubber,x,.132,2.11,.14,.14,.14);
    // Kios solar. Manual gauge, nozzle, bottles stacked on the right.
    box(fuel,terracotta,1.88,.877,2.045,.712,1.76,.52);
    box(fuel,0x9d8f6c,1.88,1.574,2.045,.828,.761,.59);
    const meter=sign(T,fuel,.637,.351,1.88,1.621,2.351,'#e4d2aa','#152421');meter.write('SOLAR','LITER    04.9');
    seam(fuel,rubber,[[1.657,.832,2.26],[1.342,.527,2.25],[1.12,.363,2.21],[1.03,.615,2.24],[1.21,1.579,2.25],[1.45,1.56,2.26]],.022);
    for(let i=0;i<6;i++){
      const x=-2.7+i*.398;
      rod(fuel,i%2?0xa1853c:0x456442,[x,1.083,1.31],[x,1.516,1.31],.11,.114,8);
      rod(fuel,dark,[x,1.513,1.31],[x,1.62,1.31],.07,.06,8);
    }
    // The last guard post has a broken striped barrier and a radio mast.
    for(let i=0;i<13;i++)box(lookout,i%2?0x8c3924:0x908571,1.15+i*.25,1.31+i*.096,2.21,.278,.114,.123,[0,0,.37]);
    box(lookout,0x4b4b3a,1.15,.74,2.19,.232,1.51,.24);
    rod(lookout,steel,[2.69,1.2,-1.31],[2.69,6,-1.31],.044,.026);
    for(let i=0;i<8;i++)rod(lookout,steel,[2.19+i*.017,4.26+i*.177,-1.31],[3.22-i*.017,4.26+i*.177,-1.31],.013);
    const board=sign(T,lookout,1.93,.868,-1.18,1.814,-.94,'#c8d2bd','#1b342c');board.write('POS BATANG','LAPOR  •  1 × 24 JAM');
    box(lookout,0x342b21,-1.83,1.26,1.17,.558,.376,.252);
    for(let j=0;j<7;j++)box(lookout,0x100e0c,-2.01+j*.051,1.25,1.301,.019,.23,.012);
    rod(lookout,steel,[-1.85,1.39,1.21],[-1.94,2.12,1.14],.011);
    for(let i=0;i<7;i++){
      const x=-2.67+.356*i;
      rod(tireShop,steel,[x,1.75,-.815],[x+.024,2.11-i%2*.18,-.818],.021,.036);
      rod(tireShop,steel,[x-.091,2.109-i%2*.18,-.81],[x+.1,2.108-i%2*.18,-.81],.045);
      box(tireShop,0x34382e,x,1.563,-.817,.087,.449,.086);
    }
    const apron=bone(root);
    box(apron,0x2b2925,0,-.021,0,14,.177,11.19);
    for(let i=0;i<84;i++){
      const x=(i*71%89-42)*.139, z=(i*131%89)*.064;
      if(Math.abs(x)<2.5&&z<2.55)continue;
      ball(apron,i%2?0x504938:0x242828,x,.089,z,.045+(i%6)*.016,.034,.084,[.3,i,0],6);
    }
    const bulb=new T.Mesh(new T.SphereGeometry(.076,10,8),new T.MeshBasicMaterial({color:0xffc674}));
    bulb.position.set(.27,2.21,1.67);
    rod(shop,dark,[.27,2.83,1.67],[.27,2.21,1.67],.013);
    const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    halo.position.copy(bulb.position);halo.scale.setScalar(1.19);
    shop.add(bulb,halo);
    const light=new T.PointLight(0xffb962,2.47,6.17,1.27);
    // Park this light at zero intensity between stops. A new light
    // count would force all road materials to compile at the first stop.
    light.intensity=0;scene.add(light);
    const pursuer=global.PenumpangRoban.resident(T,stand);
    // Wreck. The pickup tilts against the barrier, the window breaks
    // when the key is found, then each winch stroke rights the chassis.
    const pane=bone(van),chips=bone(van),hook=bone(van);
    box(flatbed,0x42352b,2.65,.221,-.121,4.47,.474,2.58,[0,0,.167]);
    for(let i=0;i<16;i++){
      const x=.427+(i%7)*.451,z=-1+(i*13%17)*.171;
      ball(flatbed,0x46372b,x,.087+x*.126,z,.46,.294,.38,[0,i,.16],7);
    }
    for(let i=0;i<4;i++){
      box(flatbed,0x685a42,-4.37+i*.64,.63,1.42,.112,1.25,.128,[0,0,-.051*i]);
    }
    box(flatbed,0x635e52,-3.415,.89,1.4,2.17,.24,.076,[.12,0,-.08]);
    box(flatbed,0x635e52,3.19,1.071,1.38,2.15,.243,.072,[0,.168,.21]);
    for(let i=0;i<7;i++)box(flatbed,i%2?0x312e28:brass,2.43+i*.297,1.07+i*.057,1.501-i*.053,.31,.186,.073,[.08,.168,.21]);
    box(van,dark,0,.432,0,4.41,.23,1.71);
    box(van,clay,0,.897,0,4.48,.797,1.89);
    box(van,0x332d26,.911,1.29,0,2.39,.23,1.78);
    for(const s of [-1,1]){
      box(van,green,-1.78,1.67,s*.798,.134,.953,.134,[0,0,-.23]);
      box(van,green,-.26,1.633,s*.798,.13,.904,.139);
      box(van,0x593329,.957,1.54,s*.872,2.31,.392,.091);
      box(van,0x917665,.958,1.701,s*.872,2.32,.059,.112);
      box(van,rubber,-.905,.986,s*.947,1.329,.587,.022);
      box(van,0x526260,-.907,.981,s*.966,1.26,.557,.026);
      box(van,steel,-.548,1.163,s*.989,.211,.046,.057);
      for(const x of [-1.492,1.49]){
        rod(van,rubber,[x,.398,s*.65],[x,.398,s*1.044],.429,.423,20);
        rod(van,steel,[x,.398,s*1.034],[x,.398,s*1.059],.243,.23,18);
        rod(van,dark,[x,.398,s*1.057],[x,.398,s*1.069],.099,.112,12);
        for(let i=0;i<6;i++)ball(van,0x342e27,x+sn(i*pi/3)*.17,.396+cs(i*pi/3)*.17,s*1.068,.031,.032,.02);
      }
    }
    box(van,0x4c5f58,-1.073,2.081,0,1.85,.116,1.821);
    box(van,steel,-2.238,.639,0,.17,.206,1.988);
    const label=sign(T,van,.82,.243,1.13,.93,.968,'#e7ddb8','#151311');label.write('H 0100 A');
    const glass=new T.Mesh(new T.PlaneGeometry(1.39,.68),
      new T.MeshBasicMaterial({color:0x5090ac,transparent:true,opacity:.28,depthWrite:false}));
    glass.position.set(-1.021,1.686,.867);pane.add(glass);
    seam(pane,0x9da1a0,[[-1.59,1.992,.873],[-1.419,1.811,.884],[-1.476,1.719,.891],[-1.222,1.524,.896]],.011);
    for(let i=0;i<12;i++)rod(chips,0xacaea8,[-1.613+i*.109,2,.867],[-1.59+i*.114,1.914-.093*sn(i),.867],.064,.007,3);
    box(hook,0x856336,1.053,1.824,.82,.373,.146,.22);
    seam(hook,steel,[[1.151,1.89,.924],[1.46,1.99,.913],[1.41,1.754,.933],[1.279,1.839,.966]],.041);
    // Anchoring at the tow eye avoids the line sliding through the door.
    rod(van,brass,[-2.08,.51,.91],[-2.26,.49,1.13],.046,.057);
    const eye=bone(van,-2.26,.49,1.13);
    const axis=new T.Vector3(1,0,0),line=new T.Vector3();
    box(flatbed,0x6d7068,-2.5,1.081,1.49,.191,2.24,.176);
    for(let k=0;k<6;k++)box(flatbed,k%2?0x935d22:dark,-2.503,1.061+k*.171,1.5,.193,.133,.18);
    const cable=bone(flatbed,-2.5,1.84,1.59);
    rod(cable,0xc6b694,[0,0,0],[1,0,0],.031,.033,8);
    // The locker is bolted above the rear wheel. Its yellow lid and
    // Aji's old call number are also visible through the windscreen.
    const bin=bone(van,1.482,1.7,.27),lid=bone(bin,0,.29,-.366),jug=bone(bin);
    box(bin,0x663b28,0,.124,0,1.289,.423,.78);
    box(bin,0x1e2322,0,.345,0,1.141,.029,.72);
    for(let i=0;i<3;i++)box(bin,0x946937,(i-1)*.518,.165,.398,.064,.367,.03);
    box(lid,0x9a6338,0,.11,.386,1.315,.133,.815);
    box(lid,steel,0,.029,.779,.194,.184,.083);
    for(let i=0;i<8;i++)box(lid,0x663724,(i-3.5)*.142,.183,.357,.035,.027,.69);
    box(jug,0x58734d,-.129,.45,0,.348,.432,.246);
    box(jug,0x2f3327,-.255,.71,0,.116,.089,.113);
    box(jug,0x576444,-.044,.719,0,.128,.029,.071);
    box(jug,0x576444,.011,.692,0,.024,.067,.071);
    sign(T,bin,.73,.21,0,.125,.432,'#f2ca84','#3a281c').write('DEREK 714');
    const trapped=global.PenumpangRoban.resident(T,van);
    const lantern=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffca86}));
    lantern.position.set(-.532,1.868,.966);lantern.scale.setScalar(.71);
    van.add(lantern);
    finish();
    let last,lift=0;
    function update(state,frame,camera){
      const s=state.service, t=state.t||0;
      root.visible=!!s;
      if(!s){last=null;lift=0;light.intensity=0;return}
      const type=s.station?.name||'Gardu';
      if(last!==type){
        counter.visible=type==='Warung Bu Tin';
        tireShop.visible=type==='Tambal ban';
        fuel.visible=type==='Kios solar';
        lookout.visible=!tireShop.visible&&!counter.visible&&!fuel.visible;
        plaque.write(type,'KM '+(s.station?.km||0).toFixed(2)+'    •    JALUR PANTURA');
        rates.write(counter.visible?'BUKA 24 JAM':tireShop.visible?'TAMBAL':fuel.visible?'ECERAN':'POS  04');
        shelves.visible=fuel.visible||counter.visible;
        last=type;
      }
      const aged=clamp(1-s.time/s.limit);
      const aspect=frame.aspect,dist=aspect<.85?9.87:7.42;
      // The controls move to the right on a short windscreen. Keep the
      // whole approach on the driver's half, including the last footstep.
      const sideBySide=frame.cssHeight<=535&&frame.cssWidth>=500&&aspect>1;
      const offset=sideBySide?.52*aspect*dist*Math.tan(camera.fov*Math.PI/360):0;
      root.position.set(camera.position.x-.16-offset,0,-dist);
      root.rotation.y=.041+Math.atan2(offset,dist);
      flatbed.visible=!!s.wreck;stand.visible=!s.wreck;
      if(s.wreck){
        const amount=clamp((s.level||0)/3);
        flatbed.position.y=.064;
        const moving=s.stage==='pull'&&!frame.reducedMotion;
        van.rotation.z=.186*(1-amount)+(moving?.016*sn(s.age*7):0);
        van.rotation.y=.19;
        van.position.y=.308+amount*.264;
        van.position.x=.13-amount*.24;
        pane.visible=!s.broken;chips.visible=!!s.broken;
        hook.visible=!s.found?.includes(0);
        cable.visible=!!s.found?.includes(2);
        if(cable.visible){
          eye.getWorldPosition(line);
          flatbed.worldToLocal(line);line.sub(cable.position);
          cable.scale.x=line.length();
          cable.quaternion.setFromUnitVectors(axis,line.normalize());
        }
        const unlocked=s.opened?1:s.stage==='lock'?.2:0;
        lift+=(unlocked-lift)*(frame.reducedMotion?1:1-Math.exp(-frame.dt*7.8));
        lid.rotation.x=-lift*1.36;
        jug.visible=lift>.23 && lift<.92;
        jug.position.y=Math.max(0,lift-.45)*.95;
        const rescue=s.broken?amount:0;
        const signal=frame.reducedMotion?0:Math.max(0,sn(t*4.7));
        const aji=trapped.pose('aji',t,{still:frame.reducedMotion,nod:.22-.64*rescue,look:.32,offer:s.broken?.76:.25,wait:1-rescue,talk:s.stage==='pull'?.26:.63});
        trapped.anchor.position.set(-1.074+rescue*.14,.047+.094*rescue,.492+.29*rescue);
        trapped.anchor.rotation.z=.22-.266*rescue;
        // Signal with the hand while pinned, then brace against the frame.
        const arm=aji.arms[1];
        if(arm){
          arm.upper.rotation.x=-1.21+.21*rescue;
          arm.lower.rotation.x=-1.488+1.36*rescue;
          arm.lower.rotation.z=-.22+.31*signal*(1-rescue);
          arm.hand.rotation.y=-.23-.43*signal;
        }
        lantern.material.opacity=frame.lowFlash?.51:.36+.32*signal;
        light.position.set(-.882,2.35,1.777);
        light.color.setHex(0xffdeb0);light.intensity=sideBySide?4.25:3.74;
      }else{
        const pulse=frame.lowFlash?.92:.91+.054*sn(t*11.1)-.21*Math.max(0,sn(t*2.52))**38;
        light.position.set(.27,2.19,1.93);
        light.color.setHex(lookout.visible?0x9dbdc1:0xffb962);
        light.intensity=pulse*3.11;
        halo.material.opacity=pulse*.93;
        invoice.visible=!s.read;
        cans.forEach((can,i)=>{can.rotation.z=(s.pumps||0)>i?1.525:0;can.position.y=(s.pumps||0)>i?.19:.01});
        const who=fuel.visible?'shadow':counter.visible?'penumpang':lookout.visible?'corpse':'montir';
        const walked=s.walked??aged*5.36;
        // Touchdowns alternate at .335 m and .67 m thereafter. Vary the
        // starting position, not the stride length, across aspect ratios.
        pursuer.pose(who,t,{still:frame.reducedMotion,walk:.76,distance:walked,
          nod:.36-aged*.62,look:-.57+aged*.49,expose:clamp((aged-.63)*4.72),scare:clamp((aged-.75)*3.88)});
        pursuer.anchor.position.set(.724-walked*.1194,.088,dist-7.36+walked);
      }
      root.localToWorld(light.position);
    }
    return {update};
  }

  function markers(T,scene){
    const base=new T.Group(),k=palette(T);
    scene.add(base);
    k.box(base,0x4e483c,0,.919,0,.095,1.92,.095);
    k.box(base,0x1d1e1c,0,1.853,0,2.36,.896,.085);
    for(let i=0;i<4;i++)k.box(base,i%2?0x4a4031:0xd1902b,0,.393+i*.212,.057,.114,.169,.01);
    k.finish();
    const card=sign(T,base,2.31,.86,0,1.846,.051,'#e1c895','#243435');
    base.visible=false;
    return function(state,bend) {
      const pads=state.pads,m=state.nextMarker;
      const braking=pads?.warning;
      const distance=braking?pads.distance:m?(m.km-state.km)*1000:999;
      base.visible=state.mode==='playing'&&!state.service&&!state.activeBend&&
        !state.stalled&&(braking || distance>=-38&&distance<164);
      if(!base.visible)return;
      const d=clamp(6.51+distance*.232,3.44,44);
      const side=braking?1:-1;
      base.position.set(side*4.889+global.JalanRoban.offset(d,bend),0,-d);
      base.rotation.y=side*-.27;
      const safe=braking&&state.speedKmh<=pads.limit&&!pads.burnt;
      card.write(braking?String(pads.limit)+' KM/J':m.name,braking?
        (pads.burnt?'REM PANAS':safe?'JAGA KECEPATAN':'TURUNAN LICIN'):'ISI BBM    ↙    KM '+m.km.toFixed(2));
      card.mesh.material.color.setHex(braking&&!safe?0xff9258:0xffffff);
    };
  }

  function shrine(T,scene,tree) {
    const base=new T.Group(),k=palette(T),{box,rod,seam,ball,finish}=k;
    base.add(tree);scene.add(base);base.visible=false;
    const signboard=sign(T,base,2.19,.748,0,1.872,1.03,'#28241b','#bd9a4e');
    const girder=boneBridge(),showMarker=markers(T,scene);
    function boneBridge(){
      const bridge=k.bone(base);
      for(let j=0;j<6;j++){
        box(bridge,j%2?0xb18e45:0x26201b,-.48,.6,-1.54*j,.32,1.16,1.42);
        box(bridge,0x602f1d,-.48,1.34,-1.54*j,.253,.228,1.64);
      }
      return bridge;
    }
    for(let s of [-1,1]){
      rod(base,0x433c2d,[s*.69,0,1],[s*.69,1.91,1],.072);
      seam(base,0x886021,[[s*.94,1.46,1.074],[s*.53,1.18,1.08],[s*.09,1.06,1.09]],.049);
      for(let i=0;i<4;i++)ball(base,0xc4b783,s*(.82-i*.212),1.32-i*.08,1.09,.052,.071,.048);
    }
    box(base,0x554d3b,0,.33,0,1.43,.63,.94);
    const lamp=new T.Mesh(new T.SphereGeometry(.116,9,6),new T.MeshBasicMaterial({color:0xffc165}));
    lamp.position.set(0,1.23,1.174);base.add(lamp);finish();
    let speaker;
    function update(state,frame,bend){
      showMarker(state,bend);
      const item=state.activeBend;
      base.visible=!!item&&item.z>.02&&!state.service;
      if(!base.visible)return;
      const d=2.34+item.z*52;
      const side=item.side||1;
      base.position.set(side*5.25+global.JalanRoban.offset(d,bend),0,-d);
      base.rotation.y=-side*.24;
      girder.visible=item.id==='jembatan';
      signboard.write(item.sign||item.name||'RAWAN',item.honored?'DIPERSILAKAN LEWAT':state.hardMode?'KLAKSON  2×':'KLAKSON  1×');
      lamp.material.color.setHex(item.honored?0x7ca28a:0xffb449);
      if(!speaker)speaker=global.PenumpangRoban.resident(T,base,true);
      if(item.honored)speaker.hide();
      else{
        speaker.pose(item.ghost,state.t||0,{expose:.44,still:frame.reducedMotion,look:-side*.83,nod:-.22});
        speaker.anchor.position.set(-side*1.231,0,.22);
        speaker.anchor.rotation.y=-side*.49;
      }
    }
    return {update};
  }
  global.PerjalananRoban={truck,stop,shrine};
})(window);
