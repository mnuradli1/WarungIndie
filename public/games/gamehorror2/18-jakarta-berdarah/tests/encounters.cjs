// Controlled encounters. Only the player position and the starting cast are staged.
// Leave perception, attack timing, damage and poses to the shipped simulation.
const { chromium } = require("playwright-core");
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const dir = process.argv[2], file = process.argv[3] || "index.html";
(async () => {
  if (dir) fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel:"chrome", args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"] });
  try {
    const mobile = !file.includes("Berdarah.html");
    const p = await browser.newPage({ viewport:{width:400,height:320}, hasTouch:mobile, isMobile:mobile });
    const errors=[];
    p.on("pageerror", e=>{ errors.push(e.message); console.log(e.message); });
    await p.context().setOffline(true);
    await p.goto(require("node:url").pathToFileURL(path.resolve(file)).href);
    await p.click("#start"); await p.click("#briefStart"); await p.click("#skip");
    const { metrics, sheet } = await p.evaluate(() => {
      const metrics = {};
      const round = x => +x.toFixed(3);
      opt.calm=true; opt.sound=false; mix();stopDialogue();
      function reset() {
        for(const e of enemies.splice(0))retire(e);
        Object.assign(g,{x:0,z:133,y:0,yaw:0,pitch:0,zone:false,mode:1,coldOpen:false,
          safe:0,hp:100,spawn:500,shock:0,noise:0,quiet:0,radio:0,message:0,lamp:false,
          sneak:false,guard:0,blackout:0,decoy:0,stamina:100,sheltered:false});
        director.heard=0;
        state="play";
      }
      const cv=document.createElement("canvas");cv.width=1200;cv.height=640;
      const ctx=cv.getContext("2d");
      reset(); render();
      const frame=(e,col,row)=>{
        for(const a of enemies)pose(a,elapsed);
        camera.position.set(e.x+1.16,1.44,e.z+2.41);
        camera.fov=42; camera.lookAt(e.x,1.08,e.z); camera.updateProjectionMatrix();
        drawWorld();
        ctx.drawImage(renderer.domElement,400*col,320*row,400,320);
      };
      const steps=n=>{for(let i=0;i<n;i++){elapsed+=.025;ai(.025);}};
      const actor=(x,z,type=0)=>Object.assign(enemy(x,z,type),{phase:.47,speed:1.2,hand:1,atk:0});
      let e=actor(0,127); e.yaw=PI; steps(30);
      metrics.quietRearTravel=round(e.z-127);
      reset();e=terrorSpawn("buta",0,127);
      director.heard=.1;director.radius=14;director.soundX=g.x;director.soundZ=g.z;director.soundFloor=0;steps(1); director.heard=0;
      g.x=2.5; g.sneak=true;steps(60);
      metrics.blindFollowsSilentMove=round(Math.abs(e.x));
      metrics.blindInvestigates=round(e.z-127);
      reset();e=actor(0,131.8);steps(1);steps(11);frame(e,0,0);
      g.x=1.03;g.z=132.38;steps(14);frame(e,1,0);
      metrics.turnDuringSwipe=round(e.yaw*180/PI);
      metrics.sidestepDamage=100-g.hp;
      steps(7);frame(e,2,0);
      reset();e=actor(0,131.8);steps(26);metrics.directDamage=100-g.hp;
      reset();e=actor(0,131.8);e.yaw=PI;steps(1);metrics.backwardAttack=!!e.windup;
      reset();const pack=[actor(-.91,132.2),actor(0,131.8),actor(.91,132.2)];
      steps(5);metrics.simultaneousSwipes=pack.filter(a=>a.windup>0).length;
      reset();const a=actor(0,128), b=actor(0,128);steps(48);
      metrics.twinSpacing=round(delta(a.x,a.z,b));
      reset();e=actor(0,131.8);steps(1);steps(12);
      g.z=133.52;steps(13);metrics.retreatDamage=100-g.hp;
      reset();e=actor(0,131.8,2);steps(30);
      strike(e,50,false,false,0,1.27,0);steps(4);
      metrics.heavyFollowThrough=100-g.hp;
      reset();e=actor(0,131.78,2);steps(16);frame(e,0,1);
      strike(e,35,false,false,2,.57,.4);steps(5);frame(e,1,1);
      metrics.kneeInterrupted=!!(e.crippled&&!e.windup&&e.stagger);
      steps(12);frame(e,2,1);
      reset();e=actor(0,131.78);steps(24);g.guard=.42;steps(2);
      metrics.parry=!!(e.dead&&g.hp===100);
      reset();e=actor(0,127);g.decoy=4;recorder.position.set(2,.1,127);steps(18);
      metrics.lureTravel=round(e.x);
      reset(); e=actor(0,132);
      for(let j=0;j<12;j++)walkStep(0,-.1);
      metrics.bodyGap=round(g.z-e.z);
      walkStep(.12,0);metrics.slideAlong=round(g.x);
      g.dash=.22;for(let j=0;j<12;j++)walkStep(0,-.1);
      metrics.dodgeClear=g.z<e.z;
      g.dash=0;
      reset();e=enemy(0,127,0,6);e.special=0;steps(3);
      metrics.acidWarning=!!e.gather && patches.every(p=> !p.life);
      strike(e,12,false,false,2,1.29,0);steps(29);
      metrics.spitStopped=patches.every(p=> !p.life);
      e.special=0;g.x=0;steps(2);g.x=2.8;steps(27);
      const active = patches.find(p=>p.life);
      metrics.acidLocked=active?.x===0 && active.z===133;
      for(const patch of patches){patch.life=0;patch.model.visible=false}
      reset();e=terrorSpawn("pengintai",0,127);steps(8);metrics.watched=e.frozen&&e.z===127;
      g.yaw=PI;steps(10);metrics.unwatched=e.z>127.1;
      reset();e=actor(0,131.8);steps(1);steps(10);
      g.x=1.03;g.z=132.38;steps(100);
      metrics.reacquired=g.hp<100;
      reset();g.x=-10;g.z=140; e=actor(-6,140);
      steps(16);
      metrics.wallSight=round(Math.abs(e.x+6));
      const gate = gates.find(a=>a.x===-8&&a.z===140);
      Object.assign(director,{soundX:g.x,soundZ:g.z,soundFloor:0,heard:.5,radius:24});
      steps(20);director.heard=0;steps(152);
      metrics.breach=!!gate.open;
      metrics.wallDamage=100-g.hp;
      state="bench";
      return {metrics,sheet:cv.toDataURL("image/jpeg",.94).split(",")[1]};
    });
    console.log(file, JSON.stringify(metrics));
    if(dir){
      fs.writeFileSync(path.join(dir,"encounters.jpg"), Buffer.from(sheet,"base64"));
      fs.writeFileSync(path.join(dir,"encounters.json"), JSON.stringify(metrics,null,2));
    }
    assert.deepEqual(errors,[]);
    assert.equal(metrics.quietRearTravel,0);
    assert.equal(metrics.blindFollowsSilentMove,0);
    assert(metrics.blindInvestigates > 1.5);
    assert.equal(metrics.backwardAttack,false);
    assert.equal(metrics.simultaneousSwipes,1);
    assert(metrics.turnDuringSwipe < 5 && metrics.twinSpacing > .6);
    assert.equal(metrics.sidestepDamage+metrics.retreatDamage+metrics.heavyFollowThrough,0);
    assert(metrics.reacquired);
    assert(metrics.bodyGap>.66 && metrics.slideAlong>.1 && metrics.dodgeClear);
    assert(metrics.acidWarning && metrics.spitStopped && metrics.acidLocked);
    assert(metrics.watched && metrics.unwatched);
    assert(metrics.breach && !metrics.wallSight && !metrics.wallDamage);
    assert.equal(metrics.directDamage,13);
    assert(metrics.kneeInterrupted && metrics.parry && metrics.lureTravel>.15);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

