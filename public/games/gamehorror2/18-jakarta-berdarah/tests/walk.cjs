const fs = require("node:fs"), path = require("node:path"), { chromium } = require("playwright-core");
(async () => {
  const out = path.resolve(process.argv[2] || "tests/frames"), file = process.argv[3] || "index.html";
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    const phone = file.includes("Ringan");
    const page = await browser.newPage({viewport:{width:320,height:400},isMobile:phone,hasTouch:phone});
    const errors=[];
    page.on("pageerror", e=>errors.push(e.message));
    await page.context().setOffline(true);
    await page.goto(require("node:url").pathToFileURL(path.resolve(file)).href);
    for (const id of ["start","briefStart","skip"]) await page.click("#"+id);
    const data=await page.evaluate(()=>{
      state="bench";
      opt.calm=true;
      for(const e of enemies.splice(0)) retire(e);
      Object.assign(g,{x:0,z:133,yaw:0,pitch:0,shock:0,lamp:true});
      elapsed=2.7;
      render();
      const sheet = document.createElement("canvas"), c=sheet.getContext("2d");
      sheet.width=1280; sheet.height=1200;
      const stats=[];
      for(const type of [0,1,3]){
        const npc=type===3, n=neighbors[0], e=npc?null:enemy(0,130,type);
        if(npc){
          escort=n;
          Object.assign(n,{x:0,z:130,walk:0.025,dir:0,phase:0,crouch:0,fear:false,motion:1});
          n.rig.root.rotation.y=0;
        } else Object.assign(e,{phase:0,walk:1,yaw:0,speed:type?2.15:1.15,stride:0});
        const root=npc?n.rig.root:e.model, scale=root.scale.x;
        const ankle=npc?n.rig.legs[0].end:root.children[0].skeleton.bones[zombies[type][0].legs[0][2]];
        const cycle=(npc?(typeof rescueCycle==="function"?rescueCycle(n,3.78):2*PI/3.94):gaitLength(e,!!type)*scale);
        let min=1e3,max=-1e3,lo=20,hi=-20,maxJump=0,last;
        for(let i=0;i<=120;i++){
          const phase=i/120,z=125+cycle*phase,t=2+phase*cycle/(npc?3.78:e.speed);
          if(npc){
            n.z=z;n.phase=2*PI*phase;n.pace=3.78;
            showNeighbors(t);
          }else{
            e.z=z;e.stride=2*PI*phase;
            pose(e,t);
          }
          root.updateMatrixWorld(true);
          const p=ankle.getWorldPosition(new V());
          if(last) maxJump=Math.max(maxJump,last.distanceTo(p));
          last=p;
          if(phase>=.055&&phase<=(type?.245:.41)){
            min=Math.min(min,p.z);max=Math.max(max,p.z);
            lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);
          }
          if([0,24,42,53].includes(i)){
            camera.position.set(-2.67*scale,1.22*scale,z+1.04*scale);
            camera.lookAt(0,.91*scale,z);
            camera.fov=43;camera.updateProjectionMatrix();
            drawWorld();
            c.drawImage(renderer.domElement,320*[0,24,42,53].indexOf(i),400*stats.length,320,400);
          }
        }
        stats.push({type,slideMM:Math.round(1000*(max-min)),heightMM:Math.round(1000*(hi-lo)),maxJumpMM:Math.round(1000*maxJump)});
        if(e){retire(e);enemies.pop();}
      }
      return {stats,jpg:sheet.toDataURL("image/jpeg",.93).split(",")[1]};
    });
    console.log(data.stats);
    if(!process.argv.includes("--baseline")) console.log(await page.evaluate(()=>{
      state="play";
      const n=neighbors[0];
      Object.assign(g,{x:0,z:133,y:0,yaw:0,pitch:0,coldOpen:false,air:false,cover:0,hiding:null,climbing:null,
        sneak:false,shock:0,hp:100,stamina:100,spawn:500,guard:0,lamp:false,dash:0,zone:false});
      Object.assign(n,{x:0,z:131,crouch:0,wait:false,fear:false,walk:0,peril:0,pace:0});
      const e=enemy(0,129);
      guideNeighbor(.1);
      if(!n.fear||!n.canGuide||!escortTask().includes("Sneak"))throw Error("no rescue warning");
      g.sneak=true;
      g.z=129.4;
      guideNeighbor(.1);
      if(!n.fear||n.guided)throw Error("guided towards threat");
      g.z=133;
      guideNeighbor(.1);
      if(n.fear||!n.guided||n.z<=131)throw Error("failed to guide away");
      e.z=n.z-1;
      guideNeighbor(.1);
      if(!n.fear||n.canGuide||!escortTask().includes("Protect"))throw Error("close danger ignored");
      e.z=126;
      for(let i=0;i<60;i++)guideNeighbor(1/60);
      if(n.fear||n.peril||n.guided||n.walk)throw Error("escort failed to settle");
      escort=null;
      retire(e); enemies.pop();
      g.sneak=false;
      g.bob=0;
      keys.add("KeyW");
      const start=g.z;
      for(let i=0;i<30;i++)player(1/60);
      // A full mobile stick auto-sprints. Desktop needs Shift.
      const length=mobile?1.88:1.58;
      if(!(g.stepping>.95&&Math.abs(g.bob-(start-g.z)*PI/length)<.001))
        throw Error("step phase "+JSON.stringify([mobile,g.stepping,g.bob,start-g.z]));
      const stopped=g.bob;
      keys.clear();
      for(let i=0;i<30;i++)player(1/60);
      if(g.stepping>.01||g.bob!==stopped) throw Error("no settling after release");
      state="bench";
      return "Escort warnings, safe side, contact, recovery, step phase and settling passed";
    }));
    fs.writeFileSync(path.join(out,"walk.jpg"),Buffer.from(data.jpg,"base64"));
    if(errors.length)throw Error(errors.join(" "));
    if(!process.argv.includes("--baseline"))
      for(const row of data.stats)if(!(row.slideMM<=18&&row.heightMM<=14&&row.maxJumpMM<=85))throw Error("foot contact "+JSON.stringify(row));
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
