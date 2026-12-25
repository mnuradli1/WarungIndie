// Offline UI, checkpoint and combat tuning checks. Run with a directory for JPEG captures.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const fs = require("node:fs");
(async () => {
  const b = await chromium.launch({channel:"chrome",args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    for (const [width,height,mode,file] of [
      [1366,768,1,"index.html"],[390,844,0,"portable/Jakarta-Berdarah-Ringan.html"],
      [844,390,2,"portable/Jakarta-Berdarah.html"]
    ]) {
      const mobile = width < 1000;
      const p = await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
      const errors=[];
      p.on("console",m=>{if(m.type()==="error") console.error(m.text().slice(0,900));});
      p.on("pageerror",e=>{ errors.push(e.message); console.error(e.message); });
      await p.context().setOffline(true);
      const shot = async key => {
        if (!process.argv[2]) return;
        fs.mkdirSync(process.argv[2],{recursive:true});
        await p.screenshot({path:path.join(process.argv[2],key+width+".jpg"),quality:93});
      };
      await p.goto(pathToFileURL(path.join(__dirname,"..",process.argv[3] || file)).href);
      await p.evaluate(()=>document.fonts.ready);
      await p.click("#start");
      assert.equal(await p.innerText("[data-risk][aria-pressed=true]"),"Normal");
      for (const x of [2,0,mode]) await p.click('[data-risk="'+x+'"]');
      assert.equal(await p.evaluate(()=>read("opt").mode),mode);
      await shot("dial");
      await p.click("#briefStart");
      await p.waitForFunction(()=>state==="film"||modal==="error");
      if(await p.isVisible("#panel[data-view=error]")) throw Error("World initialization failed");
      await p.click("#skip");
      await p.waitForFunction(()=>state==="play");
      const current=await p.evaluate(()=>{
        state="bench";
        Object.assign(g,{radio:0,shock:0,message:0,blackout:0,coldOpen:false,time:2,yaw:0,pitch:0});
        for (const e of enemies.splice(0)) retire(e);
        elapsed=2.7;
        render();
        return [g.mode,g.med,$("bearing").textContent];
      });
      assert.deepEqual(current,[mode,mode===0?3:2,"N  000°"]);
      await shot("hud");
      const stats=await p.evaluate(()=>{
        const out=[];
        for(let i=0;i<weapons.length;i++){
          g.slot=i; hud();
          if (!$("profile").querySelector("path") || $("rounds").firstChild.style.width !== "100%") throw Error("Empty readout "+i);
          out.push($("profile").innerHTML);
        }
        Object.assign(g,{slot:1,stamina:44,noise:68,hp:26});
        g.ammo[1]=2;
        hud();
        if (!$("status").classList.contains("critical")) throw Error("Injury state");
        return new Set(out).size;
      });
      assert.equal(stats,11);
      await shot("hurt");
      const result=await p.evaluate(()=>{
        state="play"; Object.assign(g,{safe:0,hp:100,slot:0});
        hurt(10);
        const hp=g.hp;
        const e=enemy(g.x,g.z-1.17,1); e.atk=0; ai(.025);
        const tell=e.windup;
        saveProgress();
        armory();
        return [hp,tell];
      });
      await shot("rack");
      console.log(width,"damage/tell",result);
      assert(Math.abs(result[0]-[93.2,90,86.9][mode])<.001);
      assert(Math.abs(result[1]-[.6468,.49,.4214][mode])<.001);
      await p.click('[data-slot="6"]');
      assert(await p.evaluate(()=>state==="play"&&g.slot===6));
      await p.evaluate(()=>{pauseGame();});
      await shot("pause");
      await p.evaluate(()=>{opt.mode=(g.mode+1)%3;home()});
      await p.click("#resume");
      assert.equal(await p.locator("[data-risk]").count(),0);
      assert((await p.textContent(".savedRisk")).includes(["Easy","Normal","Hard"][mode]));
      await p.click("#briefStart");
      await p.waitForFunction(()=>state==="play");
      assert.equal(await p.evaluate(()=>g.mode), mode);
      assert.deepEqual(errors,[]);
      console.log("OK",width);
      await p.close();
    }
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

