"use strict";
// The school photograph is missing a partner. On the way out the boy
// follows the road east. Coming back, he retraces it without turning around.
// Only footfalls and the stamp live in the save. A checkpoint cannot put an
// actor on the wrong road or spend the gift again.
badges.pairs17=["Walk in Pairs","Keep the boy company for eight steps on Night 3"];
const classLine17=(()=>{
  const roads=[
    {x:44,z:-59.74,dir:1},
    {x:136,z:-117.37,dir:1},
    {x:201,z:-123.42,dir:-1}
  ];
  const ease=T.MathUtils.smoothstep;
  let walk, soles, pose, paint;
  const count=q=>Math.max(0,Math.min(8,q.pairSteps17|0));
  const free=q=>q?.mode==="campaign" && count(q)===8 && !q.pairUsed17;
  // Sixteen walked out. Seventeen is missing. Stop to listen between the
  // two satchels to see the second set of shoes catch up. Coming back, the
  // small toes still point east, like the boy who walks backwards.
  const register=(()=>{
    const marks=[{x:180,z:-121.5},{x:199,z:-120.9},{x:218,z:-120.4}];
    const rows=64;
    let root,feet,plates,matrix,ink,owner,chapter,here,heard=0,pair=0,beat=-1,age=0;
    let reversed,lastX=Infinity,lastPair,lastEdge,lastPulse;
    function numbers(c,back){
      c.clearRect(0,0,384,144);
      c.save();
      c.strokeStyle=c.fillStyle="#fff1c8";
      c.lineWidth=4;
      c.strokeRect(6,9,372,126);
      c.setLineDash([8,9]);c.strokeRect(14,17,356,109);
      c.textAlign="center";c.font="italic bold 87px Georgia,serif";
      // Seen from the opposite end the chalk is upright again. The
      // missing pupil's lane stays on the same side of the asphalt.
      c.fillText(back?"17":"16",91,101);c.fillText(back?"16":"17",290,101);
      c.fillRect(188,2,5,142);
      c.globalCompositeOperation="destination-out";c.globalAlpha=.34;
      c.fillStyle=c.createPattern(grain.image,"repeat");c.fillRect(0,0,384,144);
      for(let j=0;j<491;j++)c.fillRect((j*137)%384,(j*j*7+13*j)%143,3+j%7,2);
      c.restore();
    }
    function make(){
      root=groupIn(scene);
      root.name="Class A / roll call";
      matrix=new T.Object3D();
      matrix.rotation.order="YXZ";matrix.rotation.x=-pi/2;
      ink=new T.Color();
      const shoe=texture(96,160,c=>{
        c.drawImage(printInk.image,0,0);c.globalCompositeOperation="source-in";
        c.fillStyle="#fff2c6";c.fillRect(0,0,96,160);
      });
      const chalk=texture(384,144,()=>{});
      function batch(map,n){
        const o=new T.InstancedMesh(plane,new T.MeshBasicMaterial({
          map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
        }),n);
        o.frustumCulled=false;
        root.add(o);return o;
      }
      feet=batch(shoe,2*rows);plates=batch(chalk,marks.length);
    }
    function hide(){
      if(root)root.visible=false;
      here=null;beat=-1;pair=0;lastX=Infinity;
    }
    function update(q,enabled,dt){
      const back=q?.chapter===4;
      const betweenBands=back?!run.labOpen&&!run.labKey:q?.chapter===3&&q.step===1;
      if(!enabled||!betweenBands||
         p.x<165||p.x>235||Math.abs(p.z+121)>7||dogTimer>0||ambush>0||
         (active&&stun<=0&&distance(hunter,p)<26)){
        if(here)hide();
        return;
      }
      // Give the warning and the UV reticle priority. Crouching breaks
      // Mother's search, revealing a second route through the same mud.
      // The flat child reflected by the satchel is the start of this trail,
      // not a pursuer. A new haunting, however, takes precedence immediately.
      const near=roadPredators.nearby(),apparition=dreadTarget();
      if((apparition&&!apparition.puddle)||(near&&(near.alert>.07||near.warning>0))){
        if(here)hide();
        return;
      }
      if(q!==owner||chapter!==q.chapter){
        hide();owner=q;chapter=q.chapter;heard=0;
      }
      here=q;
      const together=back||field17.stance||senses17.held||fieldHands.reading||free(q);
      const target=together?1:0;
      pair=reduce?target:pair+(target-pair)*(1-Math.exp(-dt*6.8));
      age+=dt;
      // A single exchange per crossing, never a new input or target. Each
      // brass strike has a matching print, so the reply works with sound off.
      for(let i=0;i<marks.length;i++){
        if(heard&(1<<i))continue;
        const at=marks[i],d=distance(p,at);
        if(d>8||d<1.25||facing(at)<.61)continue;
        heard|=1<<i;
        // The walking boy already answers the middle arch on the way back.
        if(back&&i===1)continue;
        beat=i;age=0;
        ambience.strike("knock",.22,0,back?1.12:.84,at);
        ambience.strike("knock",.29,.39,back?.84:1.12,at);
      }
    }
    function frame(){
      if(!here)return;
      if(mode!=="play"||death||here!==run?.route||chapter!==here.chapter){
        if(root)root.visible=false;
        return;
      }
      if(!root)make();
      root.visible=true;
      const back=chapter===4,edge=ease(p.x,165,171)*(1-ease(p.x,228,235))*
        (1-ease(Math.abs(p.z+121),4,7));
      const pulse=beat<0||reduce?0:(1-ease(age,.08,.35))+
        ease(age,.35,.41)*(1-ease(age,.46,1.12));
      if(reversed!==back){
        reversed=back;
        const map=plates.material.map;
        numbers(map.image.getContext("2d"),back);
        map.needsUpdate=true;
      }else if(Math.abs(lastX-p.x)<.04&&Math.abs(lastPair-pair)<.004&&
        Math.abs(lastEdge-edge)<.004&&lastPulse===pulse)return;
      lastX=p.x;lastPair=pair;lastEdge=edge;lastPulse=pulse;
      let used=0;
      for(let i=0;i<marks.length;i++){
        const m=marks[i];
        matrix.position.set(m.x,.048,m.z);
        matrix.rotation.y=back?pi/2:-pi/2;
        matrix.scale.set(2.16,1.08,1);matrix.updateMatrix();
        plates.setMatrixAt(i,matrix.matrix);
        const brightness=edge*(.67+(beat===i ? .32*pulse : 0));
        plates.setColorAt(i,ink.setRGB(brightness,brightness*.82,brightness*.4));
      }
      for(let i=0;i<rows;i++){
        const x=172+i*.88;
        const dx=(x-p.x)*(back?-1:1);
        if(Math.abs(dx)>16||Math.abs(x-marks[0].x)<.58||
           Math.abs(x-marks[1].x)<.58||Math.abs(x-marks[2].x)<.58)continue;
        const side=i%2?1:-1;
        const near=1-ease(Math.abs(dx),6,16);
        const glint=beat>=0&&Math.abs(x-marks[beat].x)<2.5?pulse:0;
        const caughtUp=reduce?pair:ease(pair*21-Math.abs(dx),0,5);
        for(let j=0;j<2;j++){
          const strength=near*edge*(j ? .025+.78*caughtUp+.16*glint : .61+.35*glint);
          const size=j ? .84 : 1;
          matrix.position.set(x,.045,-121.8+(x-172)/33+side*.109+(j ? .51 : -.51));
          matrix.scale.set(.228*size,.374*size,1);
          matrix.rotation.y=(back&&!j?pi/2:-pi/2)+side*.087;
          matrix.updateMatrix();
          feet.setMatrixAt(used,matrix.matrix);
          feet.setColorAt(used++,ink.setRGB(strength,strength*(j ? .93 : .69),strength*(j ? .66 : .25)));
        }
      }
      feet.count=used;
      feet.instanceColor.needsUpdate=feet.instanceMatrix.needsUpdate=true;
      plates.instanceColor.needsUpdate=plates.instanceMatrix.needsUpdate=true;
      feet.material.opacity=.75*edge;plates.material.opacity=.81*edge;
    }
    return {update,frame,hide};
  })();
  function hideBoy(){
    walk=null;
    if(soles)soles.visible=false;
    negative17.road(null);
  }
  function reset(){hideBoy();register.hide()}
  function available(q) {
    if(!q||q.mode!=="campaign"||mode!=="play"||death||hidden||inRide()||
       enclosure||field17.cam>=0||frontierState.scope||frontierState.slide?.here||
       scare>0||bossActive()||!["main","route"].includes(run.pin))return;
    // Never ask the player to slow down during a hunt.
    if(active&&stun<=0&&grace<=0&&distance(hunter,p)<18)return;
    return true;
  }
  function approach(q) {
    if(q.chapter===3&&!q.step&&count(q)<8){
      if(Math.abs(p.z+60)<5.8&&p.x>=20&&p.x<72)return roads[0];
      if(Math.abs(p.z+117)<6.7&&p.x>111&&p.x<157)return roads[1];
    }
    if(q.chapter===4&&!run.labKey&&!run.labOpen&&(!q.pairSeen17||(walk?.q===q&&walk.signal))&&
       Math.abs(p.z+123)<7.6&&p.x>178&&p.x<224)return roads[2];
  }
  function foot(a){
    const n=Math.floor(a.travel/.603);
    if(n<=a.shoe)return;
    a.shoe=n;
    ambience.sound("sole"+(n*3%5),.35,a,1.14+(n%2)*.08,false,false,
      {offset:.047,duration:.26});
  }
  function tick(dt){
    const q=run?.route;
    if(!walk && !(q?.mode==="campaign" && (q.chapter===3||q.chapter===4))){
      register.hide();return;
    }
    const quiet=available(q);
    register.update(q,quiet,dt);
    const lane=quiet&&approach(q);
    if(walk && (walk.q!==q||walk.lane!==lane)){
      if(walk.stop!=null && walk.q===q && q.chapter===3 && time<walk.stop+2.35 &&
          !enclosure&&!inRide()&&!death&&mode==="play"&&distance(p,walk)<15){
        walk.speed=0;
        walk.power=1-ease(time-walk.stop,1.46,2.34);
        return;
      }
      hideBoy();
    }
    if(!lane)return;
    const back=lane.dir===-1;
    if(!walk){
      // Entering from an enclosure behind the apparition must not put a
      // figure inside the camera. Crossing the line at speed is optional.
      if((lane.x-p.x)*lane.dir<2.5)return;
      walk={q,lane,x:lane.x,z:lane.z,height:1,back,age:0,travel:0,shoe:0,speed:0,
        prevX:p.x,step:gait17.count,face:back?1:0,power:0,held:false};
    }
    const a=walk, gap=(a.x-p.x)*lane.dir;
    const range=distance(a,p),looking=facing(a)>.58 && Math.abs(pitch+.09)<.84;
    const dx=p.x-a.prevX,step=gait17.count!==a.step;
    a.prevX=p.x;a.step=gait17.count;a.age+=dt;
    if(gap<.5 || range>26){hideBoy();return}
    a.power=ease(a.age,0,.49)*ease(range,1.25,2.45)*(1-ease(range,15,23));
    if(!a.ping&&range<16&&looking){
      a.ping=true;
      ambience.strike("knock",.38,0,back?1.09:.78,a);
      ambience.strike("knock",.46,.39,back?.78:1.09,a);
    }
    const guided=range<=14&&looking&&gap>=1.2;
    a.cue=guided;
    a.held=!back&&guided&&senses17.held;
    // Only a planted foot moving towards him counts. Looking, holding
    // still or leaning into a wall will never fill the register.
    if(a.held&&step&&dx>dt*.16){
      const stamps=q.pairSteps17=count(q)+1;
      stamina=Math.min(100,stamina+5);
      rumble17(24,.045,.087);
      if(stamps===4)ambience.strike("knock",.47,0,.93,a);
      if(stamps===8){
        a.stop=time;a.speed=0;a.held=a.cue=false;
        earn("pairs17");
        ambience.strike("knock",.48,0,.92,a);
        ambience.strike("knock",.55,.46,1.2,a);
        notify("He saves you a place in line. Your first footstep replay is free.",4);
        saveShift(true);
        return;
      }
    }
    // Stay on the painted road. Let a runner pass. A stationary player
    // has time to catch their breath and resume without losing a step.
    if(gap<(back?14:8.2) || a.held)a.start=true;
    const pacing=a.held&&dx>dt*.16;
    const target=a.start?Math.min(2.12,Math.max(back?1.67:pacing?.84:0,(5.4-gap)*2+.89)):0;
    a.face+=((a.start||back?1:0)-a.face)*(1-Math.exp(-dt*5));
    a.speed+=(target-a.speed)*(1-Math.exp(-dt*8));
    a.travel+=a.speed*dt;
    a.x=lane.x+lane.dir*a.travel;
    foot(a);
    if(back&&guided&&range<=10.5&&!a.signal){
      a.signal=true;
      q.pairSeen17=true;
      if(!fieldHands.reading && !readout17.hint)
        notify((free(q)?"His eight steps are yours. ":"He walks in reverse. ")+
          "Press "+control17("KeyK")+", then "+control17("KeyE")+" to replay your trail.",4.2);
      saveShift(true);
    }
  }
  function hud(){
    if(!walk?.cue||walk.back||walk.held||walk.stop!=null||readout17.hint||fieldHands.reading)return;
    readout17.hint=stamina<5?"REST WITH HIM":
      "HOLD "+control17("KeyC")+" · WALK WITH HIM";
  }
  function caption(){
    return walk?.held&&!readout17.hint ? "IN STEP   "+count(walk.q)+" / 8" : "";
  }
  function prints(){
    // One draw for both feet. Each print has a fixed road position.
    const map=texture(96,160,c=>{
      c.drawImage(printInk.image,0,0);c.globalCompositeOperation="source-in";
      c.fillStyle="#fff1ad";c.fillRect(0,0,96,160);
    });
    soles=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),12);
    soles.name="School crossing";
    soles.frustumCulled=false;
    pose=new T.Object3D();paint=new T.Color();
    pose.rotation.order="YXZ";
    pose.rotation.x=-pi/2;
    pose.scale.set(.18,.299,1);
    scene.add(soles);
  }
  function frame(t){
    register.frame();
    const a=walk;
    if(!a)return;
    if(mode!=="play" || death || a.q!==run?.route || a.power<.01){
      if(soles)soles.visible=false;
      negative17.road(null);
      return;
    }
    negative17.road(a,t);
    if(!soles)prints();
    soles.visible=true;
    const first=Math.floor(a.travel/.603);
    for(let j=0;j<12;j++){
      const n=first-j,s=n%2?1:-1;
      pose.position.set(a.lane.x+n*.603*a.lane.dir,.043,a.z+s*.093);
      pose.rotation.y=-pi/2+s*.072;
      pose.updateMatrix();
      soles.setMatrixAt(j,pose.matrix);
      const light=.27+.73*(1-j/12);
      soles.setColorAt(j,paint.setRGB(light,light*.75,light*(a.back?.81:.15)));
    }
    soles.instanceMatrix.needsUpdate=soles.instanceColor.needsUpdate=true;
    soles.material.opacity=.81*a.power;
  }
  return {tick,frame,reset,hud,caption,free};
})();
