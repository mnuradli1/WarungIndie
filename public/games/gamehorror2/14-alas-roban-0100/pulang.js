// The outside wipers never reach this condensation. One small offscreen pane
// supplies the actual windscreen texture and the low-power canvas renderer.
(function (global) {
  'use strict';
  const clip = v => Math.max(0, Math.min(1, v));
  const ease = v => { const t = clip(v); return t*t*(3-2*t); };
  const pane = document.createElement('canvas');
  pane.width = 220; pane.height = 174;
  const g = pane.getContext('2d');
  const toes = [[-12,4,-32,-18,6],[-12,-12,-20,-48,4.5],
    [-4,-15,-6,-56,4.8],[5,-14,9,-51,4.5],[13,-10,21,-39,4]];
  let haze, impression;

  function prepare() {
    let seed = 714;
    const sample = () => ((seed = Math.imul(seed, 1664525)+1013904223 >>> 0) / 4294967296);
    haze = document.createElement('canvas');
    haze.width = pane.width; haze.height = pane.height;
    const h = haze.getContext('2d');
    const frost = h.createRadialGradient(106,85,13,110,87,112);
    frost.addColorStop(0,'rgba(191,213,209,.76)');
    frost.addColorStop(.6,'rgba(161,197,199,.62)');
    frost.addColorStop(1,'rgba(121,168,181,0)');
    h.scale(1,.79); h.fillStyle=frost; h.fillRect(0,0,220,220);
    h.globalCompositeOperation='source-atop';
    for(let j=0;j<920;j++){
      const x=sample()*220,y=sample()*220,s=sample()*1.65;
      h.fillStyle='rgba(27,44,51,.28)';h.fillRect(x,y,s,s*1.9);
      h.fillStyle='rgba(241,248,246,.6)';h.fillRect(x,y+s,s*.75,s*.74);
    }
    impression = document.createElement('canvas');
    impression.width=106;impression.height=135;
    const t=impression.getContext('2d');
    t.translate(53,73);
    function pad(x,y,w,h,angle,alpha){
      t.save();t.translate(x,y);t.rotate(angle);t.scale(w,h);
      const ridge=t.createRadialGradient(0,0,.17,0,0,1);
      ridge.addColorStop(0,'rgba(247,238,209,'+alpha+')');
      ridge.addColorStop(.79,'rgba(226,226,208,'+alpha*.92+')');
      ridge.addColorStop(1,'rgba(159,188,178,0)');
      t.fillStyle=ridge;t.fillRect(-1,-1,2,2);t.restore();
    }
    pad(-9,6,9,17,-.46,.94);pad(10,3,7,17,.33,.95);
    pad(1,-9,17,7,.03,.89);pad(-1,18,12,6,.04,.78);
    for (const [x,y,tx,ty,w] of toes) {
      const a=Math.atan2(tx-x,y-ty);
      for(let j=0;j<3;j++){
        const u=[.16,.48,.84][j];
        pad(x+(tx-x)*u,y+(ty-y)*u,w-j*.2,Math.hypot(tx-x,ty-y)*.18,a,.93);
      }
    }
    t.globalCompositeOperation='destination-out';
    t.strokeStyle='rgba(0,0,0,.51)';
    for(let i=0;i<35;i++){
      const x=sample()*26-17,y=sample()*32-17;
      t.lineWidth=.3+sample();t.beginPath();t.moveTo(x,y);
      t.quadraticCurveTo(x+6,y+3,x+12,y-3);t.stroke();
    }
    for(let j=0;j<1380;j++)t.clearRect(sample()*62-33,sample()*88-58,sample()*1.7,sample());
  }

  function paint(dest, signal, x, y, width, quiet) {
    if(!signal?.stage || signal.age<.04) return;
    if(!haze)prepare();
    const age=signal.age, decoy=signal.stage==='copy';
    const strength = ease(age/.28)*(1-ease((age-signal.length+.73)/.73));
    const pass=signal.secondAt;
    const first=quiet?1:ease((age-.18)/.94);
    const second=signal.knocks===2 ? (quiet?1:ease((age-pass)/1.08)) : 0;
    g.clearRect(0,0,pane.width,pane.height);
    g.drawImage(haze,0,0);
    // Five irregular transparent tracks with a ridge of wet glass below.
    for(let stroke=0;stroke<(signal.knocks===2?2:1);stroke++){
      const u=stroke?second:first;
      const pressure=decoy?1.23:.94;
      g.save();
      g.translate(stroke?131:89,stroke?100:84);
      g.rotate(stroke?.23:-.22);
      g.scale(pressure, pressure);
      g.lineCap='round';
      const endX=u*(stroke?-32:29),endY=u*(stroke?29:38);
      if (signal.knocks) {
        for(let j=0;j<5;j++){
          const [,,tx,ty,r]=toes[j];
          g.globalCompositeOperation='destination-out';
          g.beginPath();g.moveTo(tx,ty);
          g.quadraticCurveTo(tx+endX*.58-3*u,ty+endY*.3,tx+endX,ty+endY);
          g.lineWidth=r*1.55;g.strokeStyle='rgba(0,0,0,.82)';g.stroke();
          g.globalCompositeOperation='source-over';
          g.lineWidth=1.1;g.strokeStyle='rgba(215,243,229,.72)';
          g.save();g.translate(r,0);g.stroke();g.restore();
          const drip=quiet?4:Math.min(23,Math.max(0,(age-(stroke?pass:0)-1)*[7,2,6,3,4][j]));
          g.fillStyle='rgba(231,239,222,.9)';
          g.beginPath();g.ellipse(tx+endX,ty+endY+drip,1.3,2.3,0,0,Math.PI*2);g.fill();
        }
        g.translate(endX,endY);
        g.globalCompositeOperation='destination-out';
        g.drawImage(impression,-53,-73);
        g.globalCompositeOperation='source-over';
        g.globalAlpha=.43+Math.max(.04,.51-u*.53);
        g.drawImage(impression,-52,-72);
      }
      g.restore();
    }
    dest.save();
    dest.globalAlpha*=strength;
    dest.translate(x,y);dest.scale(-signal.side*width/220,width/220);
    dest.drawImage(pane,-110,-87);
    dest.restore();
  }
  global.RobanGlass = {paint};
})(window);
