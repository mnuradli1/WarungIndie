"use strict";
const pad17 = { x: 0, y: 0, run: false, old: [], connected: false, using:false, slot:-1 };
function padPrompts17(value) {
  if(pad17.using===value)return;
  pad17.using=value;
  document.body.classList.toggle("padFocus17",value);
  refreshKeys17();
}
window.addEventListener("gamepadconnected", () => (pad17.connected = true));
window.addEventListener("pointerdown",()=>padPrompts17(false),true);
window.addEventListener("keydown",()=>padPrompts17(false),true);
function rumble17(ms, heavy, light) {
  if (!pad17.connected || reduce || !config.rumble || mode !== "play") return;
  try {
    const pads=navigator.getGamepads?.();
    let target=pads?.[pad17.slot];
    // A feedback event may land after connection but before the first
    // input poll. Route it only if there is one unambiguous recipient.
    if(pad17.slot<0&&!pad17.awaitNeutral&&pads){
      for(const g of pads)if(g&&g.connected!==false){
        if(target)return;
        target=g;
      }
    }
    const motor=target?.vibrationActuator;
    motor?.playEffect?.("dual-rumble", {
      duration: ms, strongMagnitude: heavy, weakMagnitude: light
    })?.catch(()=>{});
  } catch { /* The controller may be disconnected between polls. */ }
}
// Keyboard and D-pad share spatial focus. The switch grid and menus can
// wrap at different columns on a phone. Only do layout work on a press.
function menuMove17(key) {
  if (!["title","map","book","panel","pause","end"].includes(mode) ||
      !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"].includes(key)) return false;
  const items=[...$("card").querySelectorAll("button,input,select,[tabindex='0']")]
    .filter(el=>!el.disabled && el.offsetWidth);
  if(!items.length) return false;
  const current=document.activeElement, index=items.indexOf(current);
  if(current===$("sound") && key==="Enter") return false;
  const horizontal=key==="ArrowLeft"||key==="ArrowRight";
  const dir=key==="ArrowLeft"||key==="ArrowUp"?-1:1;
  let next=items[0];
  if(index>=0) {
    if(key==="Enter") next=current;
    else if(current.type==="range" && horizontal) {
      if(dir>0)current.stepUp();else current.stepDown();
      current.dispatchEvent(new Event("input",{bubbles:true}));
      return true;
    } else {
      const a=current.getBoundingClientRect();
      let best=Infinity;
      next=items[(index+dir+items.length)%items.length];
      for(const el of items){
        const b=el.getBoundingClientRect(), x=b.left-a.left+(b.width-a.width)/2,
          y=b.top-a.top+(b.height-a.height)/2;
        const forward=dir*(horizontal?x:y), across=Math.abs(horizontal?y:x);
        if(forward<3 || (horizontal && across>a.height*.75))continue;
        const score=forward+across*.48;
        if(score<best){best=score;next=el}
      }
    }
  }
  next.focus({preventScroll:true});
  next.scrollIntoView({block:"nearest",inline:"nearest"});
  if(key==="Enter") next.click();
  return true;
}
// Ignore an already tilted stick when a menu interrupts movement. One
// repeat delay for a deliberate hold, with a lower release threshold so a
// small hand tremor near centre cannot cycle through neighbouring items.
function menuAxis17(dt, x, y, button) {
  const k=pad17;
  const mag=Math.max(Math.abs(x),Math.abs(y));
  if(button||mode==="play"||mode==="film"){
    k.locked=mag>.32;
    k.arrow="";
    return "";
  }
  if(mag<.32){
    k.locked=false;
    k.arrow="";
    return "";
  }
  if(k.locked||mag<.56)return "";
  const horiz=Math.abs(x)-Math.abs(y)>(k.arrow?(k.arrow==="ArrowLeft"||k.arrow==="ArrowRight"?-.13:.13):0);
  const key=horiz?(x<0?"ArrowLeft":"ArrowRight"):(y<0?"ArrowUp":"ArrowDown");
  if(k.arrow!==key){
    k.arrow=key;k.wait=.42;
  }else{
    k.wait-=dt;
    if(k.wait>0)return "";
    k.wait=.14;
  }
  return key;
}
function gamepad17(dt) {
  const k = pad17;
  if (!k.connected) return;
  let pads;
  try{pads=navigator.getGamepads?.()}catch{/* A host frame can withdraw gamepad access. */}
  const live=g=>g&&g.connected!==false;
  const busy=g=>g.buttons.some(b=>b.pressed)||g.axes.some(a=>Math.abs(a)>.38);
  if(k.awaitNeutral){
    if(pads?.some(g=>live(g)&&busy(g)))return;
    k.awaitNeutral=false;
  }
  let selected=pads?.[k.slot];
  const dropped=k.using&&!live(selected);
  if(!dropped&&pads&&(!k.using||!selected)){
    // A plugged-in but idle pad must not own the first input or rumble.
    let choice=-1;
    for(let i=0;i<pads.length;i++){
      const g=pads[i];
      if(!live(g))continue;
      if(choice<0)choice=i;
      if(busy(g)){choice=i;break}
    }
    if(k.slot!==choice)k.old=[];
    k.slot=choice;
    selected=pads[choice];
  }
  const g=live(selected)?selected:null;
  k.x = k.y = 0;
  k.run = k.listen = false;
  if (!g) {
    const driving=k.using;
    k.connected = !!pads?.some(live);
    k.slot=-1;k.arrow="";k.locked=false;k.awaitNeutral=driving&&k.connected;
    k.old = [];
    padPrompts17(false);
    if(driving && mode==="play" && !death)pause();
    if(driving && mode==="book")handbook17.cancel();
    return;
  }
  const btn = g.buttons.map((b) => b.pressed),
    pressed = (n) => btn[n] && !k.old[n],
    axis = (n) => {
      let v = g.axes[n] || 0;
      return Math.abs(v) < 0.16
        ? 0
        : (Math.sign(v) * (Math.abs(v) - 0.16)) / 0.84;
    };
  if(!k.using && (btn.some((_,i)=>pressed(i)) || Math.abs(axis(0))>.16 || Math.abs(axis(1))>.16 ||
      Math.abs(axis(2))>.16 || Math.abs(axis(3))>.16))padPrompts17(true);
  const direction=menuAxis17(dt,g.axes[0]||0,g.axes[1]||0,btn.some(Boolean));
  if (mode === "play" && !death) {
    if(field17.cam>=0) {
      if(pressed(0)||pressed(1)||pressed(9))endMonitor();
      k.old=btn;return;
    }
    k.x = axis(0);
    k.y = -axis(1);
    k.listen = !!btn[6];
    k.run = btn[10] || btn[4];
    // Preserve the outer turn speed with more precision near center.
    const aim = (n) => {
      const v=axis(n);
      return v*(.47+.53*v*v);
    };
    yaw -= aim(2) * dt * 2.8 * config.sensitivity;
    pitch = Math.max(
      -1.49,
      Math.min(1.28, pitch - aim(3) * dt * 2.2 * config.sensitivity),
    );
    if (pressed(9)) pause();
    else if (pressed(11)) fieldHands.inspectDial();
    else if (pressed(0)) act();
    else if (pressed(7)) uv();
    else if (pressed(2)) photograph();
    else if (pressed(3)) pack();
    else if (pressed(8)) atlas();
    else if (pressed(1)) fieldUse("z");
    else if (pressed(5)) journal();
    else if (pressed(12)) useGear("torch");
    else if (pressed(14)) fieldUse("q");
    else if (pressed(15)) fieldUse("v");
    else if (pressed(13)) fieldPanel();
  } else if (mode === "film") {
    if(film.id==="depot"){
      if(pressed(0))platform17.key("Enter");
      else if(pressed(1)||pressed(9))platform17.key("Escape");
      else if(pressed(2)||pressed(11))platform17.key("KeyK");
      else if(pressed(14)||pressed(15))platform17.key(pressed(14)?"ArrowLeft":"ArrowRight");
    }else if(windowSeat17.active()){
      if(pressed(9)||pressed(1))skipFilm();
      else if(pressed(0))windowSeat17.knock();
    }else if (pressed(0) || pressed(9)) skipFilm();
  } else {
    if (mode==="gallery") {
      const index=pressed(14)||direction==="ArrowLeft"?0:pressed(15)||direction==="ArrowRight"?4:
        pressed(12)||direction==="ArrowUp"?2:pressed(13)||direction==="ArrowDown"?1:
        pressed(0)?3:pressed(1)||pressed(9)?5:-1;
      if (index>=0) $("previewButtons")?.children[index]?.click();
      k.old=btn;
      return;
    }
    if(mode==="panel"&&(pressed(2)||pressed(3))&&$("suggestKey17")){
      (pressed(2)?$("undo17"):$("suggestKey17")).click();
      k.old=btn;
      return;
    }
    if(handbook17.active()){
      if(pressed(6))handbook17.start("pad");
      if(!btn[6]&&k.old[6])handbook17.finish("pad");
      if(document.activeElement===$("drill17")){
        if(pressed(0))handbook17.start("action");
        if(!btn[0]&&k.old[0])handbook17.finish("action");
        if(btn[0]){k.old=btn;return}
      }
    }
    const key=pressed(12)?"ArrowUp":pressed(13)?"ArrowDown":pressed(14)?"ArrowLeft":
      pressed(15)?"ArrowRight":pressed(0)?"Enter":direction;
    if(key) {
      if(!line17.key(key))menuMove17(key);
    }
    else if(pressed(1)||pressed(9)){
      if(mode==="book")bookBack();
      else if(["map","pause","panel"].includes(mode))resume();

    }
  }
  k.old = btn;
}
if (
  typeof packedSound === "undefined" &&
  location.protocol.startsWith("http") &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("offline.js").catch(() => {});
