"use strict";
// Bake solid coat colours into the same surface as the small bone pieces.
// Wet tissue, black glass, the patterned skin and live irises stay separate.
const enamel17={swatches:new Set([mane,horn,chalk,silk,ivory,hideMat,pale,pitchMat]),
  material:surface(0xffffff,0x282320,.003)};
enamel17.material.vertexColors=true;
// The same small greyscale iris sheet carries four different pupils. Keep the
// live light colour by reference so a knock, sleep or UV changes the whole eye
// on the same frame. Pupil, rim and fibres are baked into a single curved cap.
const eyeShell17=(()=>{
  let sheet;
  const bank=new WeakMap(),caps=[];
  function paint(){
    const N=128,pixels=new Uint8ClampedArray(4*N*N*4);
    for(let type=0;type<4;type++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const u=(x+.5)*2/N-1,v=(y+.5)*2/N-1,
        r=Math.hypot(u,v),a=Math.atan2(v,u),
        rays=Math.sin(41*a+7*r)+.61*Math.sin(79*a-2*r)+.45*Math.cos(23*a+11*r),
        cut=type===1?Math.hypot(u*5.1,v*1.39):
           type===2?Math.hypot(u*1.42,v*4.1):
           type===3?Math.hypot(u*1.62,(v+.13-.56*u*u)*3.2):
           Math.hypot(u*2.06,v*1.88);
      const rim=T.MathUtils.smoothstep(1-r,0,.14),edge=T.MathUtils.smoothstep(cut,.957,1.036),
        value=(.456+.166*rays+.178*Math.cos(r*7.8+1.6)+.428*Math.exp(-((cut-1.14)**2)*17))*(1-.78*v);
      const s=(x+(type%2)*N+(y+(type>>1)*N)*2*N)*4,
        hue=rim*edge*Math.min(1,Math.max(.026,value));
      pixels[s]=Math.round(250*hue);
      pixels[s+1]=Math.round(236*hue);
      pixels[s+2]=Math.round(221*hue);
      pixels[s+3]=255;
    }
    const tex=texture(N*2,N*2,c=>c.putImageData(new ImageData(pixels,N*2),0,0));
    tex.flipY=false;
    tex.colorSpace=T.NoColorSpace;
    return tex;
  }
  function shell(type){
    const geo=new T.SphereGeometry(1,compactGPU?12:20,3,0,2*pi,0,pi/2);
    geo.rotateX(pi/2);
    const {uv,position}=geo.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5*(type%2)+.25+.25*position.getX(i),
      .5*(type>>1)+.25+.25*position.getY(i));
    return geo;
  }
  return function(id,gaze,eyes,x,y,z,w,h,d,angle=0){
    const type=[3,7].includes(id)?1:[6,8,12].includes(id)?2:id===15?3:0;
    let layer=bank.get(eyes);
    if(!layer){
      layer=new T.MeshBasicMaterial({map:sheet||(sheet=paint())});
      layer.color=eyes.color;
      layer.name="Iris "+type;
      bank.set(eyes,layer);
    }
    const eye=piece(gaze,layer,caps[type]||(caps[type]=shell(type)));
    eye.position.set(x,y,z);eye.scale.set(w,h,d);eye.rotation.z=angle;
    const catchlight=piece(gaze,pin,clawOrb);
    catchlight.position.set(x-w*.37,y+h*.38,z+.862*d);
    catchlight.scale.set(w*.16,h*.125,d*.215);
  };
})();
function stockPart17(group){compact(group,enamel17)}
// Wings share one folded surface pattern. Paint the ocellus onto the membrane
// so it still lies flat when seen from behind. The live veins use the animal's
// existing light and follow the same curved coordinates as the wing.
let mothSilk17;
function mothWing17(wing,s,eyes,tube){
  if(!mothSilk17){
    const map=texture(384,256,c=>{
      let state=811;
      const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
      const g=c.createLinearGradient(55,260,357,0);
      for(const [u,tone] of [[0,"#372042"],[.23,"#975569"],[.38,"#462646"],[.6,"#794570"],[.91,"#262137"],[1,"#d6a988"]])g.addColorStop(u,tone);
      c.fillStyle=g;c.fillRect(0,0,384,256);
      const pen=(tone,w)=>{c.strokeStyle=tone;c.lineWidth=w;c.stroke()};
      const oval=(x,y,w,h,b,tone)=>{
        c.beginPath();c.ellipse(x,y,w,h,b,0,2*pi);c.fillStyle=tone;c.fill();
      };
      for(let i=0;i<14;i++){
        const x=i*30;
        c.beginPath();c.moveTo(0,206);
        c.bezierCurveTo(87,193,142,122,x,-16);
        pen("#31182ec5",4);pen("#ffe1b154",1.1);
      }
      for(let i=0;i<7;i++){
        c.beginPath();
        for(let x=0;x<=385;x+=2)c.lineTo(x,249-i*4-15*Math.sin(7*x/384)-6*Math.cos(x*.157)-random()*3);
        pen(i%2?"#080a19ad":"#b98360aa",i%3?2:5);
      }
      for(let i=0;i<8;i++){
        const x=104+i*35,y=33-6*Math.cos(i);
        oval(x,y,7,15,.42,"#1d1727");oval(x-1,y,4,10,.38,"#d8bb97");
        oval(x-1,y+4,3.9,8,.35,"#402035");
      }
      c.save();c.translate(226,128);c.rotate(-.19);
      for(const [r,color] of [[1.07,"#2e152b"],[1,"#d8a871"],[.92,"#08081b"],[.87,"#764053"],[.81,"#221422"],
        [.715,"#aa9058"],[.683,"#99cdbe"],[.64,"#407387"],[.47,"#233452"],[.42,"#0a0710"]]){
        c.beginPath();
        for(let i=0;i<132;i++){
          const a=pi*i/66,q=r*(1+.069*Math.sin(3*a)+.031*Math.cos(7*a)+.02*random());
          c.lineTo(90*q*Math.cos(a),66*q*Math.sin(a));
        }
        c.fillStyle=color;c.fill();
      }
      for(let j=0;j<404;j++){
        const a=random()*pi*2,x=Math.cos(a)*90,y=Math.sin(a)*66,v=random()*.67+.39;
        c.beginPath();c.moveTo(x*v,y*v);
        c.lineTo(x*(v-.127),y*(v-.127));pen(j%3?"#220c1d66":"#f9f7c344",random()*1.6);
      }
      oval(0,0,27,36,.448,"#110f1c");oval(-17,-17,10,7,-.52,"#dad1a3");oval(-26,-6,3,3,0,"#efeee1");
      c.restore();
      const pixels=c.getImageData(0,0,384,256);
      for(let i=0;i<pixels.data.length;i+=4){
        const v=.59+.7*random();
        for(let k=0;k<3;k++)pixels.data[i+k]*=v;
      }
      c.putImageData(pixels,0,0);
    });
    const mat=surface(0xffffff,0x493148,.0019,map);
    mat.bumpMap=map;
    mat.name="Wing scales";
    mothSilk17=mat;
  }
  const at=(u,v,z=0)=>{
    const tooth=.5+.5*Math.cos(18*pi*u);
    const lower=-.06-.312*Math.sin(u*3.18)-.131*tooth*u;
    const upper=.16+1.44*Math.sin(u*1.919)-.43*u**6-.088*u*tooth;
    return [s*(.084+u*(1.83+.622*v)+.127*Math.sin(v*pi)),lower+(upper-lower)*v,
      .031+.144*Math.sin(pi*u)*Math.sin(pi*v)+.021*u*tooth-.211*u**4+z];
  };
  const points=[],uv=[],index=[],rows=compactGPU?6:10,cols=compactGPU?18:36;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=i/cols,y=j/rows,n=points.length/3;
    points.push(...at(x,y));uv.push(x,y);
    if(i&&j){
      const a=n-cols-2,b=a+1;
      if(s>0)index.push(a,b,n,n,n-1,a);else index.push(n,b,a,a,n-1,n);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(points,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  piece(wing,mothSilk17,geo);
  const hind=wing.hind17=groupIn(wing,0,-.045,-.117);
  hind.side17=s;
  const lobe=piece(hind,mothSilk17,geo);
  lobe.scale.set(.711,-.666,.836);lobe.rotation.z=-s*.028;
  for(let j=0;j<5;j++){
    const x=.19+.174*j;
    tube(wing,eyes,[at(x-.027,.779,.012),at(x,.83,.013),at(x+.012,.887,.01)],[.002,.01,.003]);
  }
  // A broken crescent like the split left by the first fire.
  for(const start of [.4,2.98,4.69]){
    const points=[];
    for(let j=0;j<5;j++){
      const a=start+j*.228;
      points.push(at(.589+.158*Math.cos(a),.5+.177*Math.sin(a)+.022*Math.cos(a),.015));
    }
    tube(wing,eyes,points,[.002,.014,.02,.009,.001]);
  }
}

// A field guide in silhouette. Shape the mouth on its own hinge so that a
// counterflash or listening pose is still legible from the side. All parts
// are built with the park's existing coat, shell and eye materials.
function face17(id,head,jaw,gaze,torso,wings,skin,eyes,ell,tube){
  const motion=[];
  const mirror=fn=>{for(const s of [-1,1])fn(s)};
  const jawline=(parent,material,rows)=>{
    const piece=profile(parent,material,rows,null,compactGPU?10:16);
    piece.rotation.x=pi/2;
    return piece;
  };
  // Two interlocking arcs, their chipped lengths fixed by the collar number.
  function bite(span,z,bend,top,reach,number,length,fang=-1){
    mirror(s=>{
      for(let j=0;j<number;j++){
        const v=(j+.49)/number,
          x=s*span*v,zz=z-v*v*bend,
          long=j===fang,
          y=top+.021*v*v,
          h=length*(long?2.17:.86+.18*Math.sin(3.6*j+id+s));
        const w=span/number*(long?.668:.471);
        tube(head,ivory,[[x,y,zz],[x*1.04,y-h*.55,zz+.013],[x*.93,y-h,zz-.012]],[w,w*.66,.001]);
        if(j===fang&&s===1)continue;
        const a=x*.926,b=zz-.265;
        tube(jaw,ivory,[[a,reach,b],[a*.97,reach+.54*h,b+.016],[a*.9,reach+.94*h,b+.002]],[w*.94,w*.57,.002]);
      }
    });
  }
  function ruff(s,tone,n){
    for(let j=0;j<n;j++){
      const f=j/n;
      tube(head,j%4?tone:skin,[[s*.228,.235-.362*f,.227],[s*(.407+.051*Math.sin(j)),.178-.399*f,.176],
        [s*(.526+.074*Math.sin(j*4.2)),.116-.65*f,.041-.082*f]],[.067,.044,.001]);
    }
  }
  const sockets=(x,y,z,w,h)=>{
    gaze.position.set(0,y,z);
    mirror(s=>{
      ell(head,vitreous,x*s,y,z-.027,w*1.23,h*1.21,.067);
      eyeShell17(id,gaze,eyes,x*s,0,.044,w*.664,h*.66,.021,s*.152);
    });
  };
  if(id===0||id===14){
    // Both stalk on padded feet. Emberstripe bites down and Ash Wolf
    // has a tapering canine muzzle and ears that turn towards footfalls.
    const wolf=id===14;
    for(let s of [-1,1]){
      const ear=groupIn(head,s*.284,.259,-.076);
      const outer=profile(ear,wolf?skin:mane,[
        [-.069,.098,.077],[.022,.173,.091],[.133,.14,.063],
        [wolf?.362:.22,.061,.042],[wolf?.49:.245,0,0]
      ],null,12);
      outer.rotation.z=-s*(wolf?.35:.56);
      const inner=ell(ear,wolf?hideMat:silk,s*.062,wolf?.14:.1,.053,.085,wolf?.179:.1,.039,-s*.39);
      inner.rotation.x=-.132;
      for(let k=0;k<4;k++){
        const x=.165+k*.067;
        tube(head,wolf?mane:chalk,[[s*x,.293,.311-.035*k],[s*(x+.023),.258,.359-.053*k],[s*(x+.049),.241,.38-.065*k]],[.012,.017,.002]);
      }
      motion.push((t,listen,calm,alarm)=>{
        const flick=reduce?0:Math.max(0,Math.cos(t*2.92+s*2.4))**16;
        ear.rotation.z=s*(.302*flick+.31*listen-.488*alarm-.229*calm);
        ear.rotation.x=-.153-.39*alarm;
      });
    }
    if(wolf){
      jawline(head,skin,[[.21,.267,.194,0],[.4,.221,.164,-.007],[.629,.171,.137,.047],[.828,.159,.107,.099],[.881,.108,.094,.114],[.887,0,0,.12]]);
      ell(head,mane,0,-.081,.867,.159,.102,.119);
      jawline(jaw,skin,[[-.109,.165,.128,.033],[.19,.22,.11,.114],[.37,.167,.086,.138],[.55,.137,.07,.178],[.614,.103,.057,.18],[.645,0,0,.18]]);
      ell(jaw,gums,0,-.074,.436,.146,.059,.181);
      ell(head,pitchMat,0,-.156,.607,.16,.071,.21);
      mirror(s=>{
        ell(head,vitreous,s*.085,-.063,.957,.041,.024,.032,s*.54);
        tube(head,hideMat,[[s*.271,-.102,.266],[s*.211,-.136,.454],[s*.153,-.167,.684],[s*.12,-.18,.863]],[.061,.041,.029,.017]);
        tube(head,silk,[[s*.088,.301,.23],[s*.05,.154,.403],[s*.04,.112,.57],[s*.02,.012,.77]],[.042,.029,.024,.001]);
        ruff(s,silk,8);
      });
      tube(jaw,hideMat,[[0,-.114,.162],[0,-.103,.308],[0,-.128,.49]],[.131,.082,.062]);
      bite(.174,.812,.291,-.166,-.078,6,.086,2);
    }else{
      bite(.247,.57,.133,-.1,-.086,7,.109,4);
      ell(jaw,gums,0,-.032,.218,.154,.062,.175);
      mirror(s=>{
        tube(head,chalk,[[s*.144,.109,.452],[s*.201,.072,.442],[s*.299,.056,.345],[s*.382,.096,.24]],[.013,.026,.021,.003]);
        tube(head,mane,[[s*.109,.073,.456],[s*.19,.04,.492],[s*.243,-.066,.439]],[.01,.024,.002]);
        // Anchor each whisker in a separate follicle on the muzzle.
        for(let j=0;j<7;j++){
          const z=.584+j%3*.011,y=-.073+.018*(j%4);
          tube(head,silk,[[s*(.162+.023*(j%3)),y,z],[s*.38,y+.009*j,.675],[s*(.589+.041*Math.sin(j)),y+.085-.029*j,.636]],[.0026,.002,.0007]);
        }
      });
    }
  }else if(id===1){
    // Two upper plates close around one lower beak. Thin membranes
    // between the halves catch the light just before a dive.
    mirror(s=>{
      sinew(head,horn,[[s*.086,.008,.30],[s*.092,.026,.552],[s*.077,.023,.775],[s*.103,-.096,.931],[s*.147,-.34,.922]],
        [.146,.107,.09,.053,.003],12,8);
      tube(head,silk,[[s*.127,.128,.452],[s*.135,.095,.686],[s*.109,.025,.881],[s*.117,-.082,.954]],[.018,.025,.017,.003]);
      ell(head,pitchMat,s*.183,.047,.569,.021,.024,.071);
      tube(jaw,horn,[[s*.176,-.006,.042],[s*.142,-.061,.315],[s*.017,-.031,.684]],[.092,.069,.015]);
      for(let k=0;k<5;k++){
        const x=s*(.164-k*.017),z=.303+.059*k;
        tube(jaw,ivory,[[x,-.048,z],[x*.81,.028,z+.032]],[.017,.001]);
      }
      ruff(s,mane,8);
      for(let i=0;i<9;i++){
        const f=i/8;
        tube(wings[s===1?1:0],i%3?mane:skin,[[s*.391,.03,.158],[s*(.547+f*.953),.066,-.303],
          [s*(.652+f*1.123),.008,-1.04+f*.321]],[.075,.122,.009]);
      }
    });
    ell(jaw,gums,0,-.042,.26,.124,.041,.224);
  }else if(id===2 || id===18){
    const tapir=id===18;
    // Tapir has a single short, flexible nose, white-backed ears and
    // a pale saddle. Triple Tusk's centre tusk grows from the lower jaw.
    mirror(s=>{
      const ear=groupIn(head,s*(tapir?.323:.404),tapir?.294:.028,-.187);
      if(tapir){
        ell(ear,chalk,s*.089,.115,0,.119,.21,.077,-s*.44);
        ell(ear,skin,s*.079,.086,.022,.127,.188,.069,-s*.51);
        ell(ear,hideMat,s*.09,.108,.081,.067,.135,.026,-s*.5);
        if(s===1)ell(torso,silk,0,1.09,-.291,.605,.601,.446);
      }else{
        // Expanded fan with frayed tips and a dark folded rim.
        ell(ear,skin,s*.153,-.031,0,.501,.739,.117,s*.51);
        for(let k=0;k<7;k++){
          const v=k/6;
          tube(ear,hideMat,[[0,.237-.4*v,.041],[s*.207,.372-.731*v,.1],[s*(.601-.225*v),.284-.815*v,.038]],[.034,.013,.003]);
        }
        tube(ear,horn,[[s*.008,.527,.053],[s*.304,.59,.038],[s*.61,.276,.028],[s*.614,-.018,.025]],[.021,.057,.031,.002]);
        sinew(head,ivory,[[s*.245,-.114,.291],[s*.344,-.281,.612],[s*.447,-.322,.963],[s*.526,-.144,1.253],[s*.517,.136,1.403]],
          [.126,.111,.083,.036,.002],12,8);
      }
      stockPart17(ear);
      motion.push((t,listen,calm,alarm)=>{ear.rotation.y=s*(.081*Math.sin(2.23*t)+.419*alarm+.221*listen-.223*calm)});
    });
    const trunk=groupIn(head,0,.077,.331),w=tapir?.144:.207,L=tapir?.531:1.036;
    sinew(trunk,skin,[[0,0,0],[0,-.044,.23],[0,-L*.39,.413],[0,-L*.79,.453],[0,-L,.525]], [w,w*.97,w*.84,w*.656,w*.623],13,10);
    if(!tapir)sinew(jaw,ivory,[[0,-.033,.16],[0,-.332,.713],[0,-.249,1.177],[0,.104,1.412]],[.094,.091,.055,.001],14,9);
    for(let k=0;k<(tapir?4:9);k++){
      const v=k/(tapir?4:9),z=.304+.17*Math.sin(v*1.5),y=-.126-L*v*.76;
      tube(trunk,horn,[[w*-.66,y,z],[0,y-.031,z+w*(.926-.26*v)],[w*.66,y,z]],[.006,.014,.009]);
    }
    ell(trunk,skin,0,-L,.536,w*.661,w*.613,w*.39);
    mirror(s=>ell(trunk,vitreous,s*w*.279,-L-.014,.54+w*.343,w*.154,w*.217,.016,-s*.22));
    ell(jaw,hideMat,0,-.083,.14,.207,.113,.236);
    ell(jaw,gums,0,-.041,.196,.151,.072,.205);
    if(tapir)bite(.182,.563,.127,-.114,-.024,4,.093,2);
    stockPart17(trunk);
    motion.push((t,listen,calm,alarm)=>{
      trunk.rotation.x=.26*calm-.6*alarm+.122*Math.sin(1.91*t);
      trunk.rotation.z=(tapir?.141:.235)*Math.sin(t*1.94)+.313*listen;
    });
  }else if(id===5||id===10){
    const panda=id===10;
    const muzzle=panda?.591:.575;
    mirror(s=>{
      if(panda){
        ell(head,mane,s*.222,.155,.354,.193,.129,.136,s*.69);
        ell(head,skin,s*.174,-.019,.424,.182,.125,.126,s*.20);
        ell(head,mane,s*.329,.342,-.057,.16,.176,.094);
        ell(head,hideMat,s*.362,.351,.012,.118,.102,.054,s*.11);
        ell(head,mane,s*.34,.342,.062,.074,.064,.012,s*.11);
        ruff(s,skin,5);
      }else{
        ell(head,hideMat,s*.408,.064,-.046,.066,.147,.084,s*.18);
        ell(head,horn,s*.438,.087,.011,.033,.08,.036);
        ell(head,hideMat,s*.177,.111,.382,.179,.172,.135,s*.214);
        ell(head,hideMat,s*.181,-.055,.419,.192,.159,.116);
        tube(head,hideMat,[[s*.01,.199,.512],[s*.119,.207,.493],[s*.243,.215,.47],[s*.327,.116,.33]],[.071,.053,.071,.027]);
        tube(head,skin,[[s*.016,.223,.498],[s*.128,.253,.483],[s*.273,.231,.435],[s*.391,.151,.191]],[.03,.044,.057,.016]);
        for(let j=0;j<3;j++){
          let y=.262+.028*j;
          tube(head,horn,[[0,y,.391-j*.016],[s*.136,y+.021,.383-j*.017],[s*.256,y,.306-j*.014]],[.009,.013,.003]);
        }
        ruff(s,skin,7);
      }
      tube(head,hideMat,[[s*.19,-.069,.543],[s*.254,-.096,.481],[s*.276,-.137,.414],[s*.243,-.195,.298]],[.032,.049,.044,.011]);
    });
    ell(head,panda?mane:horn,0,.008,muzzle-.085,panda?.127:.155,.079,.099);
    mirror(s=>ell(head,vitreous,s*.057,.004,muzzle,.045,.024,.018,s*.204));
    ell(jaw,panda?skin:hideMat,0,-.129,.18,.287,.127,.189);
    ell(jaw,gums,0,-.057,.211,.213,.046,.158);
    sockets(panda?.191:.153,panda?.169:.129,panda?.45:.486,panda?.086:.071,.065);
    bite(.252,.556,.091,-.084,-.062,panda?4:6,panda?.092:.122,panda?-1:3);
    if(panda){
      // Bamboo fragments in the gums. Something else is looking out
      // through the empty sockets.
      mirror(s=>{
        for(let j=0;j<3;j++){
          tube(head,mane,[[s*(.09+.04*j),.116,.454],[s*(.102+.052*j),.026,.443],
            [s*(.151+.047*j),-.041-.029*j,.436]],[.013,.01,.002]);
        }
        tube(jaw,silk,[[s*.181,-.078,.287],[s*.28,.089,.27]],[.023,.006]);
      });
    }else{
      for(let j=-3;j<=3;j++){
        ell(jaw,hideMat,j*.049,-.221,.24,.044,.094,.047,.06*j);
      }
    }
  }else if(id===7){
    // The cracked hood pulls away before the forked tongue reaches out.
    jawline(head,skin,[[.184,.264,.178,-.04],[.473,.273,.133,.034],[.635,.192,.103,.052],[.693,.085,.071,.065],[.708,0,0,.052]]);
    jawline(jaw,skin,[[-.064,.189,.077,.04],[.236,.261,.092,.096],[.414,.197,.048,.117],[.492,0,0,.116]]);
    mirror(s=>{
      ell(head,pitchMat,s*.13,-.013,.656,.024,.016,.037);
      tube(head,hideMat,[[s*.246,-.136,.353],[s*.237,-.147,.53],[s*.117,-.164,.625],[0,-.153,.647]],[.041,.03,.021,.011]);
      tube(head,ivory,[[s*.203,-.122,.56],[s*.233,-.246,.587],[s*.159,-.414,.536]],[.041,.029,.002]);
      for(let j=0;j<6;j++){
        const x=s*(.041+j*.03),z=.667-j*j*.0038;
        tube(head,ivory,[[x,-.125,z],[x*.82,-.211,z-.012]],[.012,.001]);
      }
      // One ribbed fan on each side. Plates telescope behind the jaw
      // during a calm, then flare out before the head springs forward.
      const fan=groupIn(head,0,0,-.168);
      fan.name="Hood";
      const sections=[[-.774,.068,.069,.104],[-.659,.241,.101,.185],
        [-.446,.399,.122,.28],[-.092,.517,.146,.346],[.208,.436,.121,.379],
        [.367,.271,.074,.315],[.398,0,0,.262]];
      const membrane=profile(fan,skin,sections,null,compactGPU?12:20);
      const vertices=membrane.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        const f=Math.floor(i/(compactGPU?13:21));
        vertices.setX(i,vertices.getX(i)+s*sections[f][3]);
        vertices.setZ(i,vertices.getZ(i)-sections[f][3]);
      }
      membrane.geometry.computeVertexNormals();
      for(let j=0;j<7;j++){
        const f=j/6;
        const edge=.237+.558*Math.sin(.32+f*2.24);
        tube(fan,mane,[[s*.191,.031-.39*f,.104],[s*(edge*.72),.207-.54*f,.147],
          [s*edge,.29-.883*f,.022]],[.019,.026,.004]);
        if(j!==2&&j!==4)tube(fan,eyes,[[s*.403,.153-.563*f,.136],[s*(edge*.79),.238-.723*f,.125],
          [s*edge,.293-.882*f,.023]],[.004,.012,.001]);
      }
      stockPart17(fan);
      motion.push((t,listen,calm,alarm)=>{
        fan.rotation.y=s*(.268+.169*listen+.384*calm-.41*alarm+.061*Math.sin(t*2));
        fan.scale.x=1+.18*alarm-.34*calm;
      });
    });
    const fork=groupIn(head,0,-.182,.535);
    tube(fork,gums,[[0,0,0],[0,-.051,.244],[0,-.039,.569]],[.026,.022,.009]);
    mirror(s=>tube(fork,gums,[[0,-.04,.552],[s*.037,-.02,.696],[s*.102,.022,.846]],[.012,.009,.001]));
    stockPart17(fork);
    motion.push((t,listen,calm,alarm)=>{
      const flick=Math.max(0,Math.sin(t*5.71))**4;
      fork.scale.z=(.137+.64*flick+.38*alarm)*(1-.75*calm);
      fork.rotation.x=.054*Math.cos(t*23);
      fork.rotation.y=.096*Math.sin(t*6);
    });
  }else if(id===12||id===3){
    const frog=id===12;
    gaze.position.set(0,.32,.394);
    mirror(s=>{
      eyeShell17(id,gaze,eyes,s*.294,0,-.006,.085,.071,.027,s*.08);
    });
    if(frog){
      jawline(head,skin,[[.033,.335,.183,0],[.297,.453,.161,.024],[.458,.36,.128,.036],[.594,.114,.062,.049],[.607,0,0,.053]]);
      ell(head,pitchMat,0,-.155,.347,.374,.148,.254);
      ell(jaw,skin,0,-.11,.162,.386,.093,.273);
      ell(jaw,gums,0,-.069,.16,.367,.071,.256);
      const throat=groupIn(jaw,0,-.118,.061);
      ell(throat,silk,0,-.065,0,.363,.176,.27);
      mirror(s=>{
        tube(head,skin,[[s*.389,-.076,.183],[s*.364,-.136,.396],[s*.202,-.134,.527],[0,-.114,.567]],[.113,.063,.037,.036]);
        ell(head,horn,s*.095,.005,.559,.032,.019,.043);
        tube(head,hideMat,[[s*.407,-.095,.217],[s*.349,-.144,.377],
          [s*.204,-.141,.53],[0,-.141,.574]],[.027,.037,.033,.027]);
        tube(head,skin,[[s*.167,.174,.205],[s*.19,.199,.313],
          [s*.307,.201,.372],[s*.438,.282,.265]],[.041,.032,.053,.014]);
        for(let k=0;k<13;k++){
          const a=(k+.45)/13*pi*.49,x=s*Math.sin(a)*.352,z=.316+Math.cos(a)*.258;
          const torn=(k+2*s)%5===0?.021:.068+.048*Math.cos(3.82*k+s)**2;
          tube(head,ivory,[[x,-.121,z],[x*.989,-.144-.53*torn,z+.007],
            [x*.946,-.14-torn,z-.026]],[.023,.014,.001]);
        }
      });
      const sacs=head.children.filter(n=>n.name==="Air sac");
      const tongue=groupIn(jaw,0,.005,.161);
      sinew(tongue,gums,[[0,-.041,0],[.067,-.009,.167],[.169,-.049,.442],[.112,-.192,.654]],
        [.089,.076,.057,.043],11,7);
      ell(tongue,gums,.092,-.206,.702,.114,.066,.136);
      for(let j=-2;j<=2;j++){
        const x=.096+j*.024;
        tube(tongue,hideMat,[[x,-.173,.756],[x,-.192,.814],[x+.027,-.217,.862]],
          [.007,.01,.001]);
      }
      stockPart17(tongue);
      motion.push((t,listen,calm,alarm)=>{
        const swell=.89+.119*Math.sin(t*3.1)+.48*alarm-.113*calm+.135*listen;
        for(const sac of sacs)sac.scale.set(swell,.62+.38*swell,swell);
        throat.scale.y=.91+.141*Math.sin(4*t)+.58*alarm;
        tongue.scale.z=(.34+.07*Math.sin(t*2.4)+.81*alarm)*(1-calm*.59);
        tongue.rotation.x=-.14-.14*alarm;
      });
    }else{
      // Mudjaw has scutes down the bridge of the snout.
      mirror(s=>{
        for(let j=0;j<8;j++){
          const f=j/7,x=(.182-.107*f)*s;
          ell(head,skin,x,.119-.037*f,.437+.101*j,.058,.036,.073,s*.08);
          if(j<5)ell(head,horn,s*.225,.014,.549+j*.12,.021,.021,.019);
        }
        // Keep the tooth roots set into the outer lip during a lunge.
        const upper=[],lower=[],radii=[];
        for(let k=0;k<12;k++){
          const x=s*(.318-.18*(k/11)**4),z=.419+.089*k;
          upper.push([x,-.063,z]);
          lower.push([x*.917,-.128,z-.269]);
          radii.push(.026+.011*Math.cos(k*3.18+s));
        }
        sinew(head,hideMat,upper,radii,14,5);
        sinew(jaw,gums,lower,radii,14,5);
        tube(head,skin,[[s*.161,.241,.291],[s*.266,.215,.349],
          [s*.397,.246,.293],[s*.429,.288,.198]],[.026,.032,.045,.012]);
        tube(head,skin,[[s*.211,.321,.086],[s*.142,.17,.332],[s*.144,.081,.593]],[.038,.045,.009]);
      });
    }
  }else if(id===13||id===17){
    const moth=id===13;
    // A dark feeding aperture and mobile paired mouthparts replace the jaw
    // line. Their outer hooks close in the opposite direction to the palps.
    ell(head,vitreous,0,-.086,.42,moth?.141:.192,.156,.123);
    mirror(s=>{
      const palpus=groupIn(jaw,s*.161,.016,.201);
      // Set both hooks deep into the jaw socket before the bend.
      ell(palpus,mane,0,.007,.014,.082,.079,.077,s*.314);
      tube(palpus,mane,[[0,0,0],[s*.038,-.118,.136],[s*-.006,-.237,.138]],[.065,.082,.033]);
      tube(palpus,moth?horn:ivory,[[s*.018,-.169,.13],[s*.007,-.243,.186],[s*-.053,-.307,.177],[s*-.107,-.34,.131]],[.041,.056,.032,.001]);
      for(let k=0;k<8;k++){
        const a=k/7;
        tube(head,horn,[[s*.152,-.122+.202*a,.411],[s*(.21+a*.061),-.107+.235*a,.48],
          [s*(.077+.104*a),-.113+.215*a,.562]],[.021,.012,.001]);
      }
      for(let j=0;j<(compactGPU?6:13);j++){
        const a=j*.38;
        tube(head,moth?skin:mane,[[s*.291,.218-.023*j,.209],[s*.352,.301-.025*j,.263],
          [s*(.452+.041*Math.cos(a)),.377-.036*j,.344]],[.012,.007,.001]);
      }
      stockPart17(palpus);
      motion.push((t,listen,calm,alarm)=>{
        palpus.rotation.z=s*(.154*Math.sin(t*6.41)+.264*alarm-.199*listen);
      });
    });
    if(moth){
      const spiral=groupIn(head,0,-.096,.491),pts=[],radii=[];
      for(let j=0;j<21;j++){
        const t=j/20,a=t*2.96*pi,r=.289-.176*t;
        pts.push([Math.sin(t*2*pi)*.032,-.26+Math.cos(a)*r,.327+Math.sin(a)*r]);
        radii.push(.031-.021*t);
      }
      tube(spiral,mane,[[0,0,0],[.04,.039,.178],pts[0]],[.041,.037,.031]);
      sinew(spiral,mane,pts,radii,28,6);
      stockPart17(spiral);
      motion.push((t,listen,calm,alarm)=>{spiral.rotation.y=.38*Math.sin(t*2.7);spiral.rotation.x=.172*Math.cos(t*2.3)-.37*listen});
    }
  }else if(id===15){
    // Ray breathes through five lateral gill slits. All the slivers
    // share a material with the mouth.
    ell(jaw,skin,0,-.136,.169,.394,.069,.287);
    ell(jaw,silk,0,-.168,.117,.321,.079,.248);
    ell(head,pitchMat,0,-.106,.353,.319,.119,.208);
    mirror(s=>{
      tube(head,skin,[[s*.356,.099,.187],[s*.472,-.031,.464],[s*.539,-.187,.731],[s*.431,-.213,.897]],[.094,.108,.061,.007]);
      tube(head,skin,[[0,-.029,.523],[s*.202,-.024,.545],[s*.282,-.071,.472],[s*.386,-.033,.309]],[.053,.066,.054,.049]);
      for(let k=0;k<5;k++){
        const x=s*(.272+.048*k);
        tube(head,mane,[[x,-.141,.216],[s*(.342+.047*k),-.169,.14],[s*(.33+.048*k),-.117,.018]],[.01,.018,.003]);
      }
      for(let j=0;j<9;j++){
        const x=s*(.021+j*.028),z=.554-.005*j*j*.25;
        tube(head,silk,[[x,-.051,z],[x,-.095-.006*Math.sin(j),z-.005]],[.015,.012]);
      }
      const wing=wings[s===1?1:0];
      for(let j=0;j<12;j++){
        const v=j/12;
        ell(wing,j%5?mane:eyes,s*(.712+1.064*v),.078,.19*Math.sin(j*1.717),.037,.021,.052);
      }
    });
  }
  return motion.length?(t,listen,calm,alarm)=>{
    for(const move of motion)move(t,listen?1:0,calm,alarm?1:0);
  }:null;
}

// Long-faced herbivores have a separate skull, hocks and split hooves.
// Unit-length upper neck follows the jaw even when it ducks or lunges.
function hoofStock17(id,root,torso,skin,eyes,ell,tube){
  const tall=id===8,height=tall?1.94:1.31,H=tall?4.04:2.23,Z=tall?1.10:.98,
    width=tall?.56:.411,length=tall?1.24:.92,
    legs=[],ears=[],growth=groupIn(torso,0,height,0),
    skullRig=groupIn(root,0,H,Z),
    jaw=groupIn(skullRig,0,-.098,.139),
    gaze=groupIn(skullRig,0,.129,.244),
    detail=compactGPU?12:20;
  skullRig.name=tall?"Broken Neck / ossicones":"Mirror Deer / crown";
  jaw.name="mandible";
  const body=profile(torso,skin,[
    [-1,0,0,.02],[-.91,.63,.67,0],[-.71,.96,.99,-.018],
    [-.49,.94,1,-.074],[-.21,.81,.88,0],[.11,.86,1,.04],
    [.4,1,1.18,0],[.59,.99,1.26,-.12],[.75,.84,1.11,-.16],
    [.92,.49,.72,-.13],[1,0,0,-.12]
  ].map(([z,w,h,y])=>[z*length,w*width,h*width,y*width]),null,detail);
  body.rotation.x=pi/2;
  body.position.y=height;
  const hinge=tall?[-.29,height+1.19,.55]:[0,height+.14,.49];
  if(tall){
    tube(torso,skin,[[0,height,.24],[.041,height+.61,.44],hinge],[.465,.278,.246]);
    // The mane bends to the first fracture. A thread of amber runs
    // through the collar and the uneven bony plates above it.
    for(let k=0;k<=8;k++){
      const t=k/8;
      tube(torso,mane,[[-.29*t*t,height+.42+t*.765,.41+t*.15],
        [-.23*t*t,height+.49+t*.74,.085+t*.197],[-.29*t*t,height+.601+t*.72,.013+t*.13]],
        [.104,.072,.004]);
    }
    ell(torso,hideMat,...hinge,.26,.23,.261);
    ell(torso,eyes,...hinge,.266,.028,.266).rotation.z=.21;
  }
  const bridge=groupIn(root,...hinge),direction=new T.Vector3(),up=new T.Vector3(0,1,0);
  profile(bridge,skin,[[-.16,.235,.223],[0,.258,.27],[.25,.207,.202],
    [.67,.168,.161],[.86,.16,.151],[1,.175,.164],[1.15,.102,.106]],null,detail);
  // A pale bib starts under the jaw. On the giraffe it narrows into
  // a series of exposed vertebrae along the back of the neck.
  for(let s of [-1,1]){
    if(tall)for(let i=0;i<7;i++){
      const t=.075+i*.134;
      ell(bridge,horn,s*(.178-.049*t),t,-.134,.078,.073,.075,.22*s);
    }
    else tube(bridge,silk,[[s*.07,.07,.208],[s*.051,.47,.175],[s*.044,.85,.124]],[.064,.062,.038]);
  }
  stockPart17(bridge);
  profile(skullRig,skin,[
    [-.252,.025,.071,.22],[-.188,.153,.256,.14],[-.092,.222,.317,.083],
    [.022,.251,.342,.028],[.131,.286,.331,-.01],[.221,.269,.309,-.011],
    [.301,.25,.247,-.025],[.376,.174,.182,-.043],[.414,.054,.078,-.051],[.426,0,0,-.06]
  ],(v,a,i,f)=>{if(f>0)v[2]-=.064*f*Math.exp(-((Math.abs(v[0])-.18)**2/.0031+(v[1]-.13)**2/.0045))},detail);
  // Rotate the facial plane so the nose falls below the eyes.
  const L=tall?.82:.714;
  const snout=profile(skullRig,skin,[
    [.11,.203,.214,.018],[.215,.206,.204,.012],[.316,.184,.19,.033],
    [.466,.156,.147,.088],[L-.117,.149,.113,.152],[L-.034,.128,.091,.173],
    [L,.063,.056,.178],[L+.019,0,0,.179]
  ],null,detail);
  snout.rotation.x=pi/2;
  const lower=profile(jaw,tall?horn:silk,[
    [-.121,.093,.081,.027],[.045,.172,.137,.088],[.167,.176,.124,.133],
    [.366,.122,.081,.176],[L-.235,.128,.063,.209],[L-.167,.11,.075,.22],
    [L-.124,.051,.042,.223],[L-.12,0,0,.222]
  ],null,detail);
  lower.rotation.x=pi/2;
  ell(skullRig,vitreous,0,-.178,L-.018,.157,.084,.113);
  ell(skullRig,pitchMat,0,-.199,.379,.172,.091,.231);
  ell(jaw,pitchMat,0,-.074,.262,.15,.057,.239);
  ell(jaw,gums,0,-.117,.33,.104,.022,.175);
  // A split in the bone catches the light when the animal answers.
  tube(skullRig,tall?horn:silk,[[0,.351,.118],[0,.238,.283],[0,.067,.358],[0,-.074,.562]],[.016,.062,.041,.003]);
  if(!tall)tube(skullRig,eyes,[[0,.378,.134],[-.025,.245,.318],[.016,.162,.321],[0,.044,.395]],[.009,.014,.006,.001]);
  for(let s of [-1,1]){
    const X=x=>s*x;
    ell(skullRig,pitchMat,X(.097),-.15,L+.071,.043,.023,.013,s*.47);
    tube(skullRig,hideMat,[[X(.146),-.107,L-.042],[X(.105),-.127,L+.067],[X(.05),-.168,L+.086]],[.002,.013,.003]);
    tube(skullRig,hideMat,[[X(.191),-.126,.30],[X(.144),-.195,.468],[X(.136),-.26,L-.039],[X(.01),-.25,L+.011]],[.026,.021,.023,.009]);
    tube(jaw,gums,[[X(.139),-.051,.117],[X(.126),-.11,.29],[X(.113),-.155,L-.187]],[.043,.027,.024]);
    if(!tall){
      tube(skullRig,silk,[[X(.15),.129,.27],[X(.12),.029,.345],[X(.109),-.048,.476],[X(.099),-.093,.582]],[.009,.017,.018,.002]);
    }
    const lot=tall?4:5;
    for(let j=0;j<lot;j++){
      const a=j/(lot-1),z=.339+(L-.4)*a,x=X(.15-.035*a),y=-.151-.097*a;
      tube(skullRig,ivory,[[x,y,z],[x*1.04,y-.068,z+.009],[x*.84,y-(j===1?.172:.084+.033*Math.sin(j*3.3)),z+.031]],[.027,.013,.002]);
      tube(jaw,ivory,[[x*.96,y+.059,z-.164],[x*.9,y+.134+.026*Math.sin(j),z-.144]],[.022,.002]);
    }
    // The reflected horizontal pupil and tear ducts are set wide apart.
    const ex=X(.218);
    ell(skullRig,hideMat,ex,.128,.221,.124,.121,.088,-s*.3);
    ell(skullRig,vitreous,ex,.129,.259,.099,.097,.081);
    eyeShell17(id,gaze,eyes,X(.207),0,.089,.058,.049,.019,s*.166);
    // The inner ridge interrupts the glassy circle of the eye.
    tube(skullRig,skin,[[X(.112),.147,.305],[X(.177),.181,.334],[X(.268),.205,.309],[X(.321),.19,.228]],[.013,.027,.019,.004]);
    tube(skullRig,hideMat,[[X(.142),.123,.295],[X(.186),.065,.315],[X(.273),.064,.299],[X(.306),.116,.236]],[.009,.014,.013,.004]);
    tube(skullRig,silk,[[X(.121),.147,.282],[X(.21),.228,.283],[X(.306),.158,.213]],[.013,.043,.004]);
    tube(skullRig,skin,[[X(.069),.234,.308],[X(.197),.26,.257],[X(.3),.23,.143]],[.027,.052,.012]);
    tube(skullRig,mane,[[X(.156),.067,.274],[X(.197),.01,.286],[X(.188),-.12,.327]],[.019,.026,.002]);
    const ear=groupIn(skullRig,X(.217),.213,-.101);
    ears.push(ear);
    for(const inner of [0,1]){
      const f=inner?.71:1;
      const blade=profile(ear,inner?hideMat:skin,[
        [0,.047,.041],[.144,.103,.063],[.282,.117,.075],[.398,.091,.063],
        [.481,.061,.036],[.56,0,0]
      ].map(([y,w,d])=>[y*f+(inner?.094:0),w*f,d*f*.57,.051*y+(inner?.026:0)]),null,10);
      blade.rotation.z=-s*(tall?1.31:1.09);
      blade.rotation.y=s*-.15;
    }
    stockPart17(ear);
    if(tall){
      tube(skullRig,skin,[[X(.158),.271,.01],[X(.167),.512,-.042],[X(.189),.635,-.119]],[.092,.066,.048]);
      ell(skullRig,mane,X(.191),.651,-.121,.078,.089,.082);
      tube(skullRig,horn,[[X(.134),.376,-.081],[X(.354),.545,-.177],[X(.33),.735,-.249]],[.067,.051,.002]);
    }else{
      const crown=[[X(.159),.291,-.088],[X(.272),.54,-.211],[X(.511),.803,-.32],
        [X(.727),1.095,-.218],[X(.655),1.47,-.137],[X(.523),1.576,.011]];
      sinew(skullRig,horn,crown,[.091,.075,.071,.058,.036,.002],compactGPU?10:16,6);
      for(let j=1;j<5;j++){
        const [x,y,z]=crown[j],out=j%2?1:-1;
        tube(skullRig,j===4?ivory:horn,[[x,y,z],[x+X(.18*out),y+.103,z+.076],
          [x+X(.242*out),y+.288+j*.021,z+.176],[x+X(.225*out),y+.415,z+.29]],[.047,.039,.023,.001]);
      }
      tube(skullRig,eyes,[[X(.29),.498,-.152],[X(.417),.72,-.225],[X(.576),.844,-.227]],[.009,.018,.002]);
    }
    // Long metapodials and a visible cleft through each heel.
    for(let k=0;k<2;k++){
      const front=k===0,
        leg=groupIn(root,X(width*.54),height,(front?.55:-.58)*length),
        ky=-height*(front?.484:.48),kz=front?.061:-.158,
        lower=groupIn(leg,X(.054),ky,kz),dy=.09-height-ky,dz=.046-kz;
      legs.push(leg);leg.userData.lowerIndex=0;
      tube(leg,skin,[[0,.049,0],[X(.038),ky*.5,front?-.136:.113],[X(.054),ky,kz]],
        [width*(front?.39:.55),width*.338,.071]);
      ell(leg,skin,X(.054),ky,kz,.087,.106,.086);
      ell(torso,skin,X(width*.547),height-.092,(front?.51:-.54)*length,
        width*.525,width*.81,width*.85,s*.137);
      tube(lower,skin,[[0,.027,0],[X(.011),dy*.4,dz*.236-(front?.031:.056)],
        [X(.007),dy*.795,dz-.079],[0,dy,dz]],[.062,.051,.042,.064]);
      const sole=padJoint17(leg,lower,0,dy,dz,true);
      ell(sole,mane,0,.09,-.028,.069,.078,.065);
      for(let h of [-1,1]){
        const hoof=ell(sole,mane,h*.041,-.035,.055,.041,.073,.117);
        hoof.rotation.y=h*.103;hoof.rotation.x=-.11;
      }
      stockPart17(sole);stockPart17(lower);stockPart17(leg);
    }
    for(let j=0;j<4;j++){
      const z=(.37-j*.199)*length;
      tube(growth,j===1?eyes:horn,[[X(.17),width*.49,z],[X(width*.65),width*.79,z-.055],
        [X(width*.7),width*1.39,z-.173]],[.051,.039,.002]);
    }
    if(!tall)for(let j=0;j<9;j++){
      const z=.04-j*.074;
      ell(torso,silk,X(.308+.048*Math.cos(j)),height+.197+.054*Math.sin(j*3),z,.038,.032,.054);
    }
  }
  const tail=groupIn(root,0,height+.09,-length*.927);
  const th=tall?1.32:.287;
  tube(tail,skin,[[0,0,.03],[.04,-th*.51,-.186],[0,-th,-.145]],[tall?.06:.114,tall?.035:.12,.037]);
  ell(tail,tall?mane:silk,0,-th,-.163,.072,tall?.22:.102,.062);
  stockPart17(skullRig);stockPart17(torso);stockPart17(gaze);stockPart17(jaw);stockPart17(tail);stockPart17(growth);
  function connect(t,calm,signal){
    if(tall){
      const lean=reduce?0:Math.sin(t*1.07)*.055;
      skullRig.position.x+=lean+.15;
      skullRig.rotation.z+=.287+lean*.94;
      skullRig.rotation.x+=.189;
    }
    // Bridge length changes with the head's offset, not camera distance.
    const len=direction.subVectors(skullRig.position,bridge.position).length();
    bridge.scale.y=len;
    if(len>1e-6)bridge.quaternion.setFromUnitVectors(up,direction.multiplyScalar(1/len));
    for(let j=0;j<2;j++){
      const sign=j===0?-1:1;
      const flick=reduce?0:Math.pow(Math.max(0,Math.cos(t*3.6+j*1.43)),16);
      ears[j].rotation.z=sign*(.245*flick-.49*calm+(signal?.227:0));
      ears[j].rotation.y=sign*(.116+.14*flick+.198*calm);
    }
  }
  connect(0,0,false);
  return {root,torso,eyes,gaze,skullRig,legs,wings:[],growth,H,Z,jaw,tail,pose:0,
    contact:shadow(0,0,width*4.19,length*3.1,root),connect,bridge,ears};
}


// The pad is a rigid part. During stance move it back by the animal's
// travelled metres, then solve the two links from the shoulder to the pad.
// Rotation about X keeps the knee in its authored plane. The shoulder can
// glide over the rib cage without stretching either bone to reach the ground.
function padJoint17(leg,lower,dx,dy,dz,hoof=false){
  const h=leg.position,k=lower.position;
  const x=h.x+k.x+dx,y=h.y+k.y+dy,z=h.z+k.z+dz;
  const paw=groupIn(leg.parent,x,y,z);
  paw.name=hoof?"Cloven hoof":"Paw pad";
  leg.sole17={
    paw,lower,x,z,baseX:h.x,baseZ:h.z,height:h.y,front:h.z>0,sole:hoof?.223:.206,
    a:Math.hypot(k.y,k.z),b:Math.hypot(dy,dz),
    thigh:Math.atan2(-k.z,-k.y),shin:Math.atan2(-dz,-dy)
  };
  return paw;
}
function plantPad17(leg,r,id,phase,travel,cycle,roll,lean,brace,slump,jump){
  const s=leg.sole17;
  const contact=(phase/(2*pi)+.25)%1;
  const stance=id===2?.378:id===8?.362:id===6?.392:.36;
  const swing=Math.max(0,(contact-stance)/(1-stance));
  const sweep=(stance*.5-contact+swing*swing*(3-2*swing))*cycle*travel;
  const lifted=Math.sin(pi*swing);
  const arc=lifted*lifted*travel;
  const rise=arc*(.064+s.height*.092);
  const toe=s.front?1:-1;
  const crouch=slump*.09+brace*.045;
  const forward=sweep*(1-jump)+jump*toe*.16;
  const baseX=s.x+Math.sign(s.x)*crouch,baseZ=s.z+forward;
  const y=s.sole+rise-r.root.position.y+jump*1.06;
  const body=r.root.position;
  // Hold a real point through the curve. Carry the last correction into
  // the swing, then roll it out before the next touchdown. Hard reversals
  // are allowed to skid a little instead of pulling a shoulder out of place.
  const lap=Math.floor(phase/(2*pi)+.25);
  if(!r.padContinuous||s.lap!==lap||jump>.001||travel<.01){
    s.planted=false;
    s.lap=lap;
    s.dx=s.dz=s.turn=0;
  }
  let touch=false;
  if(!swing&&travel>.99&&jump<=.001){
    if(!s.planted){
      touch=true;
      s.atX=body.x+r.padCos*baseX+r.padSin*baseZ;
      s.atZ=body.z+r.padCos*baseZ-r.padSin*baseX;
      s.yaw=r.root.rotation.y;
      s.planted=true;
    }
    const dx=s.atX-body.x,dz=s.atZ-body.z;
    const ax=r.padCos*dx-r.padSin*dz-baseX,az=r.padCos*dz+r.padSin*dx-baseZ;
    const limit=.285*s.height+.072,d=ax*ax+az*az;
    const slip=d>limit*limit?limit/Math.sqrt(d):1;
    s.dx=ax*slip;s.dz=az*slip;
    const gap=s.yaw-r.root.rotation.y;
    s.turn=T.MathUtils.clamp(Math.atan2(Math.sin(gap),Math.cos(gap)),-.47,.47);
  }
  const weight=travel*(1-T.MathUtils.smoothstep(swing,0,.47));
  const x=baseX+s.dx*weight,pz=baseZ+s.dz*weight;
  // Undo the roll before solving the upper arm. It can lean to the
  // outside of a bend, while the knee remains in its natural plane.
  const px=x*roll+y*lean,py=y*roll-x*lean;
  s.paw.position.set(px,py,pz);
  s.paw.rotation.set((.57-.89*swing)*arc+jump*.41,s.turn*weight,-r.root.rotation.z,"ZYX");
  const z=s.baseZ+.349*(pz-s.z);
  const dist=pz-z,max=(s.a+s.b)*.998;
  const hipX=s.baseX+px-s.x-.77*s.dx*weight;
  const sideways=px-hipX,width=s.x-s.baseX;
  const oblique=sideways*sideways-width*width;
  const high=py+Math.sqrt(Math.max(.001,max*max-dist*dist-oblique));
  const low=py+Math.sqrt(Math.max(.001,(s.a-s.b)**2+.0001-dist*dist-oblique,-oblique+.01));
  const hip=T.MathUtils.clamp(s.height-crouch-.025*travel,low,high);
  leg.position.set(hipX,hip,z);
  const drop=Math.sqrt(Math.max(0,(hip-py)**2+oblique));
  const angleZ=Math.atan2(sideways,hip-py)-Math.atan2(width,drop);
  const len=Math.hypot(drop,dist),heading=Math.atan2(-dist,drop);
  const angle=Math.acos(T.MathUtils.clamp((s.a*s.a+len*len-s.b*s.b)/(2*s.a*len),-1,1));
  const bend=heading-toe*angle;
  const shin=Math.atan2(-dist-s.a*Math.sin(bend),drop-s.a*Math.cos(bend));
  leg.rotation.set(bend-s.thigh,0,angleZ,"ZXY");
  s.lower.rotation.x=shin-s.shin-leg.rotation.x;
  return touch;
}

// The footprint and the volume above it tell the same story. Shape the
// contact patch at y = -.088, on the pad target used by plantPad17.
function pawShape17(id,paw,s,front,ell,tube){
  if(id===2){
    // A broad heel and a row of worn nail plates under a pillar leg.
    profile(paw,horn,[[-.088,.213,.238,.018],[-.071,.25,.273,.02],
      [.015,.247,.265,0],[.152,.198,.178,0],[.264,.118,.117,0]],null,12);
    for(let i=-2;i<=2;i++){
      const a=i*.52;
      const nail=ell(paw,silk,.215*Math.sin(a),-.036,.028+.227*Math.cos(a),.053,.051,.04);
      nail.rotation.y=a;
    }
  }else if(id===5 && front){
    ell(paw,hideMat,0,.056,0,.196,.131,.184);
    for(let k=0;k<4;k++){
      const x=s*(k-1.5)*.085,z=.231-.041*Math.abs(k-1);
      tube(paw,mane,[[x,.046,.02],[x*1.13,.094,z*.693],[x*1.12,.016,z],[x,-.057,z-.018]],[.061,.06,.055,.036]);
      ell(paw,horn,x,-.059,z-.012,.037,.024,.049);
    }
    tube(paw,hideMat,[[-s*.126,.007,-.02],[-s*.223,-.024,.1],[-s*.161,-.058,.165]],[.071,.06,.029]);
  }else if(id===18){
    ell(paw,horn,0,.033,.007,.136,.133,.151);
    for(let i=-1;i<=1;i++){
      const toe=ell(paw,mane,.091*i,-.017,.136-Math.abs(i)*.036,.059,.074,.128,.08*i);
      toe.rotation.y=i*.23;
    }
  }else{
    const big=id===0||id===10;
    const fur=id===0?horn:id===14?hideMat:mane;
    const r=big?.178:.141;
    ell(paw,fur,0,.018,.037,r,.109,.179);
    for(let k=0;k<4;k++){
      const x=(k-1.5)*r*.52,z=.184-.034*Math.abs(k-1.5);
      const toe=ell(paw,fur,x,-.016,z,r*.341,.074,.105);
      toe.rotation.y=x*1.65;
      if(id!==0)tube(paw,silk,[[x,-.018,z+.067],[x*1.07,-.037,z+.106],[x*1.13,-.081,z+.131]],[.018,.019,.001]);
    }
  }
  stockPart17(paw);
}

// A collar changed the animal it was fitted to. Keep the luminous seam,
// but vary the profile above it. A keeper can read a species in silhouette.
function flank17(id,torso,height,width,length,skin,eyes,ell,tube){
  const growth=groupIn(torso,0,height,0);
  const wing=id===1||id===13||id===15;
  const mammal=[0,2,5,10,14,18].includes(id);
  if(id===17){
    ell(torso,skin,0,height+.27,-.56,.708,.729,.914);
    for(let j=0;j<5;j++){
      const u=j/4;
      ell(torso,j===1||j===4?eyes:mane,0,height+.972-.213*(u-.5)**2,-.173-j*.183,.072+.061*Math.cos(j*3),.03,.107,-.18);
    }
  }
  if(id===12)ell(torso,skin,0,height,-.18,width*1.237,.538,.865);
  if(id===10)ell(torso,skin,0,height+.082,-.994,.147,.131,.166);
  for(const side of [-1,1]){
    const x=n=>width*side*n;
    if(mammal){
      const arm=id===10?mane:skin,rear=id===18?pale:skin;
      const strong=id===5;
      ell(torso,arm,x(.51),height+(strong?.063:.025),length*.5,
        width*(strong?.76:.58),width*(strong?.986:.79),length*.42,side*.12);
      ell(torso,rear,x(.49),height-.039,-length*.59,width*.55,width*.68,length*.36,side*.21);
      // A scar left by the chain at the withers.
      for(let j=0;j<4;j++){
        const y=width*(.75-.228*j),z=length*(.338+.065*Math.sin(1.32*j));
        const a=x(Math.sqrt(1-(y/width)**2));
        tube(torso,j===1?eyes:hideMat,[[a*.81,height+y+.108,z+.063],[a*1.054,height+y,z],[a*.983,height+y-.071,z-.113]],[.024,.035,.002]);
      }
    }
    if(id===0||id===14||id===5){
      const wolf=id===14;
      // Split guard hairs lift at the front of the shoulder. The tiger
      // keeps a low profile and the primate grows a broken shoulder blade.
      const n=wolf?14:id===5?5:7;
      for(let j=0;j<n;j++){
        const u=j/(n-1),z=length*(.658-(wolf?.74:id===5?.49:1.033)*u);
        const y=height+width*(1.123-.327*u);
        const tuft=(wolf?.252:id===5?.383:.133)*(.46+.54*Math.sin(u*3+.114));
        const base=x((id===5?.694:.15)+.121*Math.sin(j*5.3));
        tube(torso,j%4===1?eyes:!wolf&&j%2?mane:skin,[
         [base,y-.315,z],[base*1.04,y-.077,z-.112],[base*1.13,y+tuft,z-.34-.144*Math.cos(j*2)]
        ],[wolf?.127:.114,.071,.001]);
      }
    }else if(id===2||id===18||id===10){
      // Shielded folds with an intermittent split down the collar.
      const near=id===2?.619:id===18?.29:.627;
      for(let j=0;j<5;j++){
        const f=near-(id===2?.183:.063)*j;
        const k=Math.sqrt(1-f*f*.73),z=f*length;
        const point=(a,d)=>[x(k*Math.cos(a)),height+width*k*Math.sin(a),z+d];
        tube(torso,j===0?horn:id===10?mane:skin,
          [point(1.462,0),point(.891,-.041),point(.122,-.068),point(-.476,.041)],
          [j===0?.065:.031,.054,.029,.014]);
      }
      if(id===2){
        for(let j=0;j<9;j++){
          const z=.54-j*.152;
          tube(torso,j%3===0?eyes:horn,[[x(.23),height+.71,z],[x(.246),height+.925,z-.052],[x(.24),height+1.012+.055*Math.sin(j*3),z-.096]],[.086,.039,.003]);
        }
      }
    }else if(id===3){
      // Low osteoderms follow the back down to the water, no floating fins.
      for(let strip=0;strip<2;strip++){
        for(let j=0;j<12;j++){
          const t=.734-j*.136,y=height+.29*Math.sqrt(1-t*t),v=x(strip?.427:.161);
          const z=t*length;
          tube(torso,j%5===2&&!strip?eyes:skin,[[v,y-.131,z+.06],[v,y+.028,z],[v,y+.11,z-.15]],[.078,.09,.006]);
        }
      }
    }else if(id===12){
      // Pairs of poison glands sit along the fold above the rear leg.
      for(let j=0;j<18;j++){
        const a=.127+j*.844,rad=.031+.048*(.5+.5*Math.cos(2.38*j));
        const q=.25+.566*(j%4)/4;
        ell(torso,j%6===2?eyes:skin,x(Math.sin(q)*1.13),height+.502*Math.cos(q)*Math.cos(a),-.178+.835*Math.cos(q)*Math.sin(a),rad,rad*.81,rad*1.14);
      }
    }else if(wing){
      for(let j=0;j<8;j++){
        const reach=id===15?.451:1.21;
        const start=id===15?.192:.27;
        tube(torso,j===3?eyes:j%3?skin:mane,[
          [x(.13),height+start*.43,-length*.28],[x(.146+j*.061),height+.067,-length*.72],
          [x(.055+j*.126),height-.071+.078*Math.sin(j),-length*.82-reach*(.98-.033*j)]
        ],[.048,.086,.001]);
      }
    }else if(id===17){
      for(let j=0;j<9;j++){
        const a=j*.32;
        tube(torso,j%3===1?eyes:mane,[[x(.453),height+.76,-.503],[x(.708),height+.814,-.527+.33*Math.cos(a)],
          [x(1.068),height+.552,-.619+.599*Math.cos(a)]],[.014,.028,.003]);
      }
    }
    // The progressive outgrowths are small when you arrive on Night One.
    // Their roots follow this animal's real girth rather than a fixed circle.
    const radius=id===15?.279:id===3?.265:id===7?.168:width*.82;
    const count=id===7?0:wing?2:3;
    for(let j=0;j<count;j++){
      const z=(.544-j*.391)*length;
      const v=x(.766-.072*Math.sin(j));
      tube(growth,id===3?horn:ivory,[[v*.734,radius*.39,z],[v*1.23,radius*.52,z-.093],
        [v*1.543,radius*(id===17?1.56:1.041),z-.329]],[.057,.048,.001]);
      tube(growth,eyes,[[v,radius*.29,z],[v*1.181,radius*.145,z+.043],[v*.984,-.143,z]],[.011,.022,.003]);
    }
  }
  return growth;
}

// Join the first ring of the moving coil to the skull. Transport a pair of
// perpendicular axes along the raised neck, even when it doubles back over
// itself. Reuse the position and normal arrays through the whole lunge.
function pythonNeck17(root,head,tail,skin){
  const sides=compactGPU?6:9,m=sides+1,n=compactGPU?15:23;
  const skinGeo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute((n+1)*m*3,3),
    normal=new T.Float32BufferAttribute((n+1)*m*3,3),uv=[],indices=[],ring=[];
  for(let j=0;j<=sides;j++)ring.push([Math.cos(j*2*pi/sides),Math.sin(j*2*pi/sides)]);
  for(let i=0;i<=n;i++)for(let j=0;j<=sides;j++){
    const k=i*m+j;
    uv.push(j/sides,1+1.625*i/n);
    if(i&&j)indices.push(k-m-1,k-m,k,k-m-1,k,k-1);
  }
  skinGeo.setIndex(indices);skinGeo.setAttribute("position",pos);skinGeo.setAttribute("normal",normal);
  skinGeo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  const neck=piece(root,skin,skinGeo);
  neck.name="Cracked Python / spine";
  const P=Array.from({length:6},()=>new T.Vector3());
  const bend=new T.CatmullRomCurve3(P),u=new T.Vector3(),v=new T.Vector3(),
    axis=new T.Vector3(),center=new T.Vector3(),past=new T.Vector3(),ahead=new T.Vector3();
  const source=tail.geometry.attributes;
  neck.flex17=(time,walk,ease,brace)=>{
    // The seam is shared down to the vertex. The first tangent leaves the
    // body in the same direction as the base of the tail.
    for(let j=0;j<=sides;j++){
      center.fromBufferAttribute(source.position,j).add(tail.position);
      u.fromBufferAttribute(source.normal,j);
      pos.setXYZ(j,center.x,center.y,center.z);
      normal.setXYZ(j,u.x,u.y,u.z);
    }
    P[0].copy(center).addScaledVector(u,-.245);
    v.fromBufferAttribute(source.normal,1);
    axis.crossVectors(u,v).normalize();
    P[1].copy(P[0]).addScaledVector(axis,.383);
    const phase=time*(reduce?1:2.31),wave=(.232+.134*walk)*(1-.5*ease);
    P[2].set(-wave*Math.sin(phase+1.1),.326,.155);
    P[3].set(-wave*Math.sin(phase+1.98),.54+brace*.102,.545-.147*brace);
    P[4].set(head.position.x*.38+.098*Math.sin(phase+3.4),head.position.y-.498,head.position.z-.469-.16*brace);
    P[5].copy(head.position);P[5].y-=.095;P[5].z-=.088;
    past.copy(P[0]);bend.getPoint(1/n,center);
    for(let i=1;i<=n;i++){
      const t=i/n;
      bend.getPoint(Math.min(1,(i+1)/n),ahead);
      axis.subVectors(ahead,past).normalize();
      v.crossVectors(axis,u).normalize();u.crossVectors(v,axis);
      const r=.245+.047*Math.sin(2*pi*t)+.048*t**4;
      for(let j=0;j<=sides;j++){
        const k=i*m+j,a=ring[j][0],b=ring[j][1],
          x=u.x*a+v.x*b,y=u.y*a+v.y*b,z=u.z*a+v.z*b;
        pos.setXYZ(k,center.x+r*x,center.y+r*y,center.z+r*z);
        normal.setXYZ(k,x,y,z);
      }
      past.copy(center);center.copy(ahead);
    }
    pos.needsUpdate=normal.needsUpdate=true;
  };
  neck.flex17(0,0,0,0);
  skinGeo.computeBoundingSphere();skinGeo.boundingSphere.radius=3.46;
  return neck;
}

// One contiguous strip per tail, including the python's grounded coils.
// Advancing by equal-length links prevents stretching at full amplitude.
// Its buffers, colour bands and cross-section are allocated only at creation.
function trailRig17(id,root,height,length,skin){
  const cat=id===0,elephant=id===2,croc=id===3,python=id===7,wolf=id===14,ray=id===15;
  if(!cat&&!elephant&&!croc&&!python&&!wolf&&!ray)return null;
  const n=python?(compactGPU?24:36):cat?24:compactGPU?12:18;
  const sides=compactGPU?6:9,m=sides+1;
  const len=cat?1.96:elephant?1.64:croc?2.52:python?4.521:wolf?1.613:2.74;
  const pos=new T.Float32BufferAttribute((n+1)*m*3,3);
  const normal=new T.Float32BufferAttribute((n+1)*m*3,3);
  if(T.DynamicDrawUsage){pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)}
  const uv=[],colors=[],indices=[],a=[],b=[],radius=[];
  const light=new T.Color(),geometry=new T.BufferGeometry();
  for(let j=0;j<=sides;j++){a.push(Math.cos(j*2*pi/sides));b.push(Math.sin(j*2*pi/sides))}
  for(let i=0;i<=n;i++){
    const u=i/n;
    const r=cat?.123-.067*u:elephant?(u>.81?.073:.062-.031*u):
      wolf?.113+.127*Math.sin(u*pi):python?.245*(1-u*u):croc?.305*(1-u):.148*(1-u)**2+.022;
    radius.push(r*Math.min(1,(1-u)*(wolf?4.6:11)));
    const stripe=cat&&(i%4===1||u>.87);
    if(cat)light.setHex(stripe?0x160f0c:0xa8592f);
    if(elephant)light.setHex(u>.799?0x181519:0x6c646d);
    if(wolf)light.setHex(u>.787?0x9f9889:0x403d41);
    for(let j=0;j<=sides;j++){
      const k=i*m+j;
      uv.push(j/sides,1-u*(python?3:1));
      if(cat||wolf||elephant){
        const shade=wolf&&b[j]<-.5?1.42:.91+.09*Math.cos(j+i*.51);
        colors.push(light.r*shade,light.g*shade,light.b*shade);
      }
      if(i&&j)indices.push(k-m-1,k,k-m,k-m-1,k-1,k);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position",pos);geometry.setAttribute("normal",normal);
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  if(colors.length)geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius=len+.32;
  const tail=new T.Mesh(geometry,colors.length?enamel17.material:skin);
  tail.name=python?"Cracked Python / coils":ray?"Sting":wolf?"Brush":"Tail";
  root.add(tail);
  tail.position.set(0,height+(elephant?.352:cat?.14:.012),-length*(python?.774:ray?.77:.822));
  tail.swing17=(t,travel,rest,bend)=>{
    const rate=reduce?.66:1;
    const time=t*rate;
    let x=0,y=0,z=0,previousX=0,previousY=0,previousZ=0;
    for(let i=0;i<=n;i++){
      const u=i/n;
      let wave=0,slope=0;
      if(python){
        wave=(.75+.36*travel-.241*rest)*Math.sin(time*2.31-10.81*u);
        slope=.053*Math.sin(time*2.44-12.34*u)+.033;
      }else if(elephant){
        wave=.163*Math.sin(time*1.88-3*u);
        slope=-1.061-.537*Math.sin(u*2.818);
      }else if(cat){
        wave=.541*Math.sin(time*1.927-u*4.71)+.242;
        slope=-.27-.41*Math.sin(u*4.111)+u*u*(.953+.35*Math.sin(time*2.87))+.18*travel;
      }else if(wolf){
        wave=.48*Math.sin(time*2.118-u*3.39);
        slope=-.296-.432*Math.sin(u*4.79)+.429*travel-.158*rest+.098*Math.cos(2*time-4*u);
      }else{
        wave=(ray?.496:.634)*Math.sin(time*2.841-u*5.621)*(.56+.572*travel);
        slope=ray?.093+.46*u**4*Math.cos(time*3):-.081+.071*Math.sin(time-u*4);
      }
      wave+=bend*u*.46;
      const sn=Math.sin(wave),cs=Math.cos(wave),st=Math.sin(slope),ct=Math.cos(slope);
      const vx=sn*ct,vy=st,vz=-cs*ct;
      if(i){
        x+=(vx+previousX)*.5*len/n;
        y+=(vy+previousY)*.5*len/n;
        z+=(vz+previousZ)*.5*len/n;
      }
      const r=radius[i];
      if(!croc)y=Math.max(.14-tail.position.y-root.position.y+r,y);
      for(let j=0;j<=sides;j++){
        const dx=cs*a[j]-sn*st*b[j],dy=ct*b[j],dz=sn*a[j]+cs*st*b[j],k=i*m+j;
        const w=wolf&&i%2===0?r*.89:r;
        const h=croc&&i%2===0?1.316:.969;
        pos.setXYZ(k,x+dx*w,y+dy*w*h,z+dz*w);
        normal.setXYZ(k,dx,dy,dz);
      }
      previousX=vx;previousY=vy;previousZ=vz;
    }
    pos.needsUpdate=true;normal.needsUpdate=true;
  };
  tail.swing17(0,0,0,0);
  return tail;
}

// Web Mother, Mudjaw and Swollen Frog hinge outwards. Rotate the two
// authored bones towards a knee above the contact point. Vectors are kept
// per leg so that a sprint across the pool creates no temporary objects.
function spreadJoint17(leg,lower,dx,dy,dz,spider){
  const knee=lower.position,end=new T.Vector3(dx,dy,dz),s=Math.sign(leg.position.x);
  const x=leg.position.x+knee.x+dx,y=leg.position.y+knee.y+dy,z=leg.position.z+knee.z+dz;
  const paw=spider?null:groupIn(leg.parent,x,y,z);
  const len=end.length(),arm=knee.length();
  leg.spread17={
    x,z,s,paw,lower,arm,len,rest:knee.clone().normalize(),end:end.normalize(),
    pole:new T.Vector3(spider?-.06*s:s,spider?1:.405,spider?0:leg.position.z>0?-.44:.526),
    hip:new T.Vector3(),axis:new T.Vector3(),goal:new T.Vector3(),q:new T.Quaternion()
  };
  return paw;
}
function extend17(leg,r,id,phase,cycle,roll,lean,brace,slump,jump){
  const l=leg.spread17,spider=id===17,frog=id===12;
  const contact=(phase/(2*pi)+.25)%1,stance=spider?.463:.32;
  const swing=Math.max(0,(contact-stance)/(1-stance));
  const motion=r.padTravel*(1-jump);
  const step=(stance*.5-contact+swing*swing*(3-2*swing))*cycle*motion;
  const lift=Math.sin(pi*swing)**2*motion;
  const x=l.x+l.s*((spider?.13:.022)*slump+.062*brace-.074*lift-.272*jump);
  const y=(spider?.121:.164)+lift*(spider?.274:.103)+1.72*jump-r.root.position.y;
  const z=l.z+step+(leg.position.z>0?.102:-.51)*jump;
  const {axis,goal,pole,hip,q}=l;
  goal.set(x*roll+y*lean,y*roll-x*lean,z).sub(leg.position);
  const d=goal.length();
  const span=T.MathUtils.clamp(d,Math.abs(l.arm-l.len)+.006,l.arm+l.len-.002);
  axis.copy(goal).multiplyScalar(1/Math.max(.001,d));
  goal.copy(axis).multiplyScalar(span);
  const advance=(span*span+l.arm*l.arm-l.len*l.len)/(2*span);
  const high=Math.sqrt(Math.max(0,l.arm*l.arm-advance*advance));
  hip.copy(pole).addScaledVector(axis,-axis.dot(pole)).normalize()
    .multiplyScalar(high).addScaledVector(axis,advance);
  leg.quaternion.setFromUnitVectors(l.rest,hip.multiplyScalar(1/l.arm));
  if(l.paw){
    l.paw.position.copy(goal).add(leg.position);
    l.paw.rotation.set(.26*lift+(leg.position.z>0?.19:-.51)*jump,.24*l.s,-r.root.rotation.z,"ZYX");
  }
  q.copy(leg.quaternion).invert();
  goal.addScaledVector(hip,-l.arm).normalize().applyQuaternion(q);
  l.lower.quaternion.setFromUnitVectors(l.end,goal);
}
