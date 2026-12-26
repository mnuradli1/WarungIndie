"use strict";
const pad17 = { x: 0, y: 0, run: false, old: [], connected: false };
window.addEventListener("gamepadconnected", () => (pad17.connected = true));
function rumble17(ms, heavy, light) {
  if (!pad17.connected || reduce || !config.rumble || mode !== "play") return;
  try {
    const motor=Array.from(navigator.getGamepads?.() || []).find(Boolean)?.vibrationActuator;
    motor?.playEffect?.("dual-rumble", {
      duration: ms, strongMagnitude: heavy, weakMagnitude: light
    })?.catch(()=>{});
  } catch { /* The controller may be disconnected between polls. */ }
}
function gamepad17(dt) {
  const k = pad17;
  if (!k.connected) return;
  const g = Array.from(navigator.getGamepads?.() || []).find(Boolean);
  k.x = k.y = 0;
  k.run = k.listen = false;
  if (!g) {
    k.connected = false;
    k.old = [];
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
  if (mode === "play" && !death) {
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
    }else if (pressed(0) || pressed(9)) skipFilm();
  } else {
    const buttons = [...document.querySelectorAll("button")].filter(
      (b) => b.offsetWidth && !b.disabled && b.id !== "sound",
    );
    const i = buttons.indexOf(document.activeElement);
    if (buttons.length) {
      let dir =
        pressed(12) || pressed(14) ? -1 : pressed(13) || pressed(15) ? 1 : 0;
      if (dir || pressed(0)) {
        const b =
          buttons[i < 0 ? 0 : (i + dir + buttons.length) % buttons.length];
        b.focus();
        b.scrollIntoView({ block: "nearest" });
        if (pressed(0)) b.click();
      }
      if (pressed(1) || pressed(9)) {
        if (mode === "book") bookBack();
        else if (["map", "pause", "panel"].includes(mode)) resume();
        else buttons.at(-1).click();
      }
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
