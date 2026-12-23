'use strict';
const $ = s => document.querySelector(s), E = Engine, cam = E.cam, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), pick = a => a[Math.random() * a.length | 0];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pr_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pr_' + k, JSON.stringify(v)); } catch (e) { } } };
const opt = Object.assign({ vol: .8, sens: 1, bright: 1, q: 'auto', cap: true, soft: false, hrtf: true, dif: 1 }, store.get('opt', {}));
const EYE = 1.98, SHIFT = [3, 3, 3, 3, 2], NUM = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima'];
/* tanda peniru dan jam mulai munculnya */
const SIGNS = [['mati', 0], ['jawab', 0], ['layang', 0], ['bayang', 1], ['wajah', 2], ['mata', 2], ['ganda', 3], ['kaki', 4]];
const WHY = { mati: 'Namanya sudah dicoret di buku.', jawab: 'Jawabannya tidak cocok dengan buku.', layang: 'Kakinya tidak menyentuh tanah.', bayang: 'Ia tidak punya bayangan.', wajah: 'Wajahnya bukan wajah di foto.', mata: 'Ia tidak pernah berkedip.', ganda: 'Orang itu sudah lewat tadi.', kaki: 'Telapak kakinya terbalik.' };
const NOTES = [['Nama yang dicoret sudah dikubur. Jangan dibukakan, siapa pun wajahnya.', 'Cocokkan nomor rumah dan pekerjaannya.', 'Lihat kakinya menapak tanah atau tidak.', 'Anak kecil tidak dicatat. Cocokkan nomor rumah orang tuanya.'], ['Yang hidup punya bayangan di tanah.'], ['Cocokkan wajah dengan foto: kacamata, kumis, rambut, kerudung.', 'Suruh tatap senter. Yang hidup pasti berkedip.'], ['Tidak ada orang yang masuk dua kali.', 'Sekarang ia juga datang dari arah kuburan. Tengok belakang.'], ['Tumit di depan berarti bukan warga kita.']];
let G = { mode: 'menu', t: 0 }, W, V = null, M, L, keys = {}, look = { yaw: 0, pitch: -.05, mx: 0, my: 0 }, amb = {}, locked = false, drag = false, dt = 0, capT = 0, zoom = 0, zoomOn = false;

function say(t, s, d) { if (s && !opt.cap) return; const c = $('#cap'); c.textContent = s ? '[' + t + ']' : t; c.className = s ? 's' : ''; c.style.opacity = 1; capT = d || Math.max(2.6, t.length * .068); }
const show = (id, on) => $(id).classList.toggle('on', on);
function card(h, p, fn, ms = 3400) { G.mode = 'card'; $('#card h2').textContent = h; $('#card p').textContent = p; show('#card', true); show('#book', false); $('#dlg').classList.remove('v'); $('#pr').textContent = ''; $('#bar').style.display = 'none'; $('#cap').style.opacity = 0; G.next = { t: ms / 1000, fn }; for (const k in amb) amb[k].set(0, .3); }

/* ---------- alur jaga ---------- */
/* tingkat kesulitan: Santai, Biasa, Kelam
   diam: seberapa cepat ia kembali; laju: kecepatan mendekat; tahan: detik sorotan untuk mengusirnya; gantung: laju saat menggantung walau ditatap tanpa senter; padam: batas rumah padam; minyak: laju petromaks habis; senyap: peluang tahap jauh tanpa bunyi; balik: peluang langsung kembali dari arah lain */
const TK = [{ diam: .9, laju: .9, tahan: .95, gantung: .35, padam: 6, minyak: .9, senyap: 0, balik: 0 }, { diam: 1.15, laju: 1.75, tahan: 1.15, gantung: .6, padam: 5, minyak: 1, senyap: .2, balik: .25 }, { diam: 1.5, laju: 2.8, tahan: 1.5, gantung: .9, padam: 4, minyak: 1.2, senyap: .5, balik: .4 }], tk = () => TK[G.dif ?? 1];
function newGame(sv, jenis = 'cerita') {
  Snd.init(); Snd.hrtf = opt.hrtf; Snd.setVol(opt.vol); if (!amb.drone) for (const k of ['drone', 'crickets', 'wind', 'fear', 'hiss', 'rain', 'static']) amb[k] = Snd.loop(k);
  G = { mode: 'card', t: 0, hour: 0, dark: 0, log: [], used: [], lost: [], name: $('#nm').value.trim() || 'Penjaga', right: 0, wrong: 0, died: 0, flash: false, fl: 0, jenis, susul: [], bohong: store.get('ends', []).length ? pick([1, 2, 4]) : 0 }; store.set('name', $('#nm').value.trim());
  G.dif = opt.dif; const cont = sv && sv.hour > 0; if (cont) Object.assign(G, sv); if (jenis !== 'cerita') Cerita.mulaiMode(); show('#menu', false); show('#pause', false); $('#hud').classList.add('show', 'on'); lock(); startHour(!cont);
}
function startHour(first) {
  G.snap = { dark: G.dark, log: [...G.log], used: [...G.used], lost: [...G.lost], right: G.right, wrong: G.wrong }; if (G.jenis === 'cerita') store.set('save', G.hour ? { ...G.snap, hour: G.hour, name: G.name, died: G.died, dif: G.dif, refused: G.refused, ran: G.ran, bookScare: G.bookScare, seenInter: G.seenInter, sdhJalan: G.sdhJalan, tahu: G.tahu, susul: G.susul, dicari: G.dicari, palsu: G.palsu, anak: G.anak, bohong: G.bohong } : null);
  if (G.jenis !== 'cerita') return card(G.jenis === 'harian' ? 'Tantangan harian' : 'Jaga ke-' + (G.putar + 1), G.jenis === 'harian' ? 'Sepuluh orang. Hari ini semua penjaga mendapat orang yang sama.' : G.putar ? 'Orang yang sudah masuk kemarin boleh datang lagi.' : 'Terus sampai kampung ini habis.', beginHour, 4200);
  card('Jam 0' + G.hour + '.00', first ? 'Tugasmu: cocokkan setiap orang dengan buku warga (B).\nPompa petromaks bila redup. Bila bambu berderak, sorot dengan senter (F).' : ['', 'Embun turun. Tanah mulai terlihat jelas.', 'Radio di pos mati sendiri. Hujan turun.', 'Dari arah kuburan, pagar terbuka.', 'Satu jam lagi langit putih.'][G.hour], beginHour, first ? 6500 : 3600);
}
function beginHour() {
  show('#card', false); W = World.build(G.dark); G.mode = 'play'; V = null; look.yaw = 0; look.pitch = -.06; keys = {}; G.count = 0; G.queue = Cerita.antre(); Cerita.jamBaru(); G.jalan = 0; G.kt5 = 0; G.gap = 4; G.min = 0; G.flash = false; G.tear = 0; G.lampK = 1; G.fuel = Math.max(.75, G.fuel ?? 1); G.pole = 0; G.poleT = 0; G.late = []; Hor.reset();
  M = { lane: G.hour ? Cerita.lajur(G.hour >= 3 ? [0, 1, 2] : [0, 0, 2]) : 0, st: 0, t: R(15, 22), look: 0, vis: 1, cd: 0 }; L = { hold: 0 }; G.kent = G.hour ? { need: G.hour, n: 0, t: 17, idle: 0 } : null;
  amb.drone.set(.26 + G.hour * .05, 2); amb.crickets.set(1, 2); amb.wind.set(.3, 2); amb.hiss.set(1, 1); hud(); if (G.kent) say('Pukul kentongan ' + NUM[G.hour] + ' kali.', false, 6); if (G.hour) setTimeout(() => G.mode === 'play' && !G.kent && say('Ada catatan baru di buku.'), 100);
}
function roster() {
  const h = G.hour, hs = h + (G.dif === 2 ? 1 : 0), n = SHIFT[h], live = People.list.filter(p => !p.dead && !G.used.includes(p.id)), dead = People.list.filter(p => p.dead && !G.used.includes(p.id)), av = SIGNS.filter(s => s[1] <= hs).map(s => s[0]), fresh = SIGNS.filter(s => s[1] === hs).map(s => s[0]);
  let kinds = Array.from({ length: n }, (_, i) => i === 0 && h === 0 ? 0 : Math.random() < .55 ? 1 : 0); if (!kinds.includes(1)) kinds[n - 1] = 1; if (!kinds.includes(0)) kinds[Math.random() * n | 0] = 0;
  let usedFresh = false, sus = (G.susul || []).filter(i => !G.log.includes(People.list[i].name))[0]; const out = [];
  for (const k of kinds) {
    let sign = null, p; if (!k && sus !== undefined) { G.susul = G.susul.filter(i => i !== sus); out.push({ p: People.list[sus], sign: null, sus: 1 }); sus = undefined; continue; } if (k) { let c = av.filter(s => (s !== 'mati' || dead.length) && (s !== 'ganda' || G.log.length)); const f = c.filter(s => fresh.includes(s)); sign = !usedFresh && f.length ? pick(f) : pick(c); const ing = c.filter(Cerita.tertipu); if (ing.length && Math.random() < (usedFresh ? .5 : .3)) sign = pick(ing); usedFresh = true; }
    if (sign === 'mati') p = dead.splice(Math.random() * dead.length | 0, 1)[0]; else if (sign === 'ganda') { const nm = pick(G.log); p = People.list.find(q => q.name === nm); } else { const pool = live.length ? live : People.list.filter(q => !q.dead && !G.log.includes(q.name)); p = pick(pool.length ? pool : People.list.filter(q => !q.dead)); const i = live.indexOf(p); if (i >= 0) live.splice(i, 1); }
    if (G.log.includes(p.name) && !sign) sign = 'ganda'; G.used.push(p.id); out.push({ p, sign });
  } return out;
}
function altered(f) { const o = { ...f }; if (f.hij) o.hij = [40, 38, 44].map((v, i) => f.hij[i] < 90 ? [150, 120, 40][i] : v); else if (f.gls) { o.gls = 0; if (f.sex) o.must = 0; } else if (f.must) o.must = 0; else o.gls = 1; if (!f.hij && f.hair && !f.gls) { o.hair = 0; o.bald = 1; } return o; }
function arrive() {
  let q = G.queue.shift(), self = false; if (!q) { if (G.jenis !== 'cerita') return Cerita.antreHabis(); if (G.hour < 4) { G.hour++; return startHour(); } self = true; q = { p: { id: -1, name: G.name, no: 0, sex: '', say: '', pitch: 128, f: { hij: [86, 44, 40], sk: 1, sh: [52, 56, 62] } }, sign: null }; }
  if (self && G.finalDone) return; const s = q.sign, f = s === 'wajah' ? altered(q.p.f) : q.p.f;
  V = { p: q.p, sign: s, self, sus: q.sus || G.dif === 2 && G.hour > 1 && s && Math.random() < .25, ingat: s && Cerita.tertipu(s) && Math.random() < .5, f, m: People.body(f, q.p.sex, s === 'kaki', !!s), x: 0, z: -19, ry: 0, st: 'datang', ph: 0, blink: R(1, 3), eyes: 'buka', lift: s === 'layang' ? .27 : 0, ask: 0, t: 0, stare: 0, snd: Snd.at(0, 1.5, -19, { ref: 2.6, roll: .9 }) }; Hor.cast(V);
  if (self) { G.finalDone = true; G.min = 50; hud(); say(G.tahu ? 'Satu orang lagi. Kali ini kamu tahu siapa dia, dan siapa kamu.' : 'Satu orang lagi.', false, G.tahu ? 6 : 3); amb.crickets.set(0, 2); } else say('langkah di jalan', true, 2.4);
}
function talk(t, d) { const o = { step: .135, g: .85, breath: .1 }; const id = V.p.pitch; V.bc = (t.match(/[aiueo]/gi) || []).length * .13 + .2 + (V.sign && G.hour ? 1.1 : 0); Snd.voice(t, id, V.snd.in, o); if (V.sign) Snd.voice(t, id * .515, V.snd.in, { ...o, g: .2, breath: .5, t: .035 }); say('“' + t + '”', false, d); }
function ask(n) {
  if (!V || V.st !== 'tunggu') return; const p = V.p; if (n < 3) V.asked = 1;
  if (n === 1) talk(V.self ? `Saya ${G.name}. Saya yang jaga malam ini.` : `Saya ${p.name}. Rumah nomor ${NO(V.sign === 'jawab' && V.lie !== 'kerja' ? (V.wrongNo ??= pick(People.list.filter(q => q.no !== p.no)).no) : p.no)}.`);
  if (n === 2) talk(V.self ? 'Giliran saya. Kamu siapa? Kenapa duduk di tempat saya?' : V.sign === 'jawab' ? (V.wj ??= pick(People.list.filter(q => q.id !== p.id)).say) : p.say);
  if (n === 3) { V.stare = 5; V.blink = V.sign === 'mata' ? 99 : R(.5, 1.1); if (!G.flash) say('Nyalakan senter dulu.'); else say(V.self ? 'Matanya menyipit. Bayangannya ada. Ia hidup.' : 'Ia mengangkat wajah.'); }
  if (n === 4) judge(true); if (n === 5) judge(false);
}
const NO = n => ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas'][n];
function judge(open) {
  if (V.anak) return Cerita.putusAnak(open);
  if (V.self) return ending(open ? 'pulang' : 'jaga'); const bad = !!V.sign, ok = open !== bad, p = V.p; V.st = open ? 'masuk' : 'pergi'; V.t = 0; V.smile = 0; if (open) V.act = null; V.ok = ok; if (open) { G.pole = 1; Snd.fx.creak(Snd.once(-1.75, 1, -2.9, { ref: 2 })); if (!G.log.includes(p.name)) G.log.push(p.name); }
  talk(open ? pick(['Terima kasih.', 'Permisi, ya.', M.st > 1 ? 'Yang di belakangmu itu siapa?' : 'Kok jaganya berdua?', 'Hati-hati jaganya.']) : bad ? pick(['Besok saya ke sini lagi.', 'Kamu sendirian, ya?', 'Baik. Lewat belakang saja.']) : pick(['Tega kamu. Di jalan itu ada yang ikut saya.', 'Tolong. Saya benar warga sini.', 'Kalau saya kenapa-kenapa, itu salahmu.']));
  ok ? G.right++ : G.wrong++; if (!ok) G.late.push({ t: open ? 13 : 22, open, p, sign: V.sign, v: V }); if (!open && bad) Hor.refuse(V); Cerita.catat(open, bad, V); G.count++; G.min = Math.min(48, G.count * (54 / SHIFT[G.hour]) | 0); hud(); $('#dlg').classList.remove('v');
}
function consequence(c) {
  G.dark++; G.lost.push(c.p.name); W = World.build(G.dark); hud(); G.lampK = .4; G.tear = .6; M.t *= .7;
  const s = c.open ? Snd.once(13, 1.5, 1, { ref: 5 }) : Snd.once(0, 1.5, -20, { ref: 5 }); Snd.voice('aaaaaaaa', c.p.sex === 'P' ? 430 : 300, s, { step: .22, g: 1, breath: .6, fall: .7 }); Snd.fx.sting(.4);
  say(c.open ? `Satu rumah di kampung padam. ${WHY[c.sign]}` : `Jeritan dari jalan. Tadi itu benar-benar ${c.p.name}.`, false, 6.5); if (G.dark >= tk().padam) G.endT = 5.2;
}
function hud() { const m = G.kent ? 0 : G.min || 0; $('#jam').textContent = `0${G.hour}.${String(m).padStart(2, '0')}`; $('#info').textContent = `Rumah menyala: ${8 - G.dark}`; }

/* ---------- makhluk di gelap ---------- */
const lanePos = () => World.LANES[M.lane][Math.min(4, M.st)], hang = () => M.lane === 2 && M.st >= 3, laneY = () => M.lane === 2 ? (M.st < 3 ? 3 : 2.12) : 1.7;
function aim(x, y, z) { const dx = x, dy = y - EYE, dz = z, d = Math.hypot(dx, dy, dz) || 1, cp = Math.cos(look.pitch); return (dx * Math.sin(look.yaw) * cp + dy * Math.sin(look.pitch) - dz * Math.cos(look.yaw) * cp) / d; }
function updMonster() {
  const [x, z] = lanePos(), a = M.st ? aim(x, laneY(), z) : 0, seen = M.st > 0 && a > .8 && !(M.lane === 2 && M.st < 3 && a < .95), lit = seen && G.flash && a > .952 && G.mode === 'play';
  if (M.st >= 3) { M.br = (M.br || 0) - dt; if (M.br < 0) { M.br = 2.7; Snd.voice('aau', 60, Snd.once(x, 1.6, z, { ref: 1.6 }), { whisper: true, breath: 1.6, step: .45, g: .9 }); } }
  amb.fear.set(M.st >= 3 ? .35 + (M.st - 3) * .4 : seen ? .25 : 0, .5); G.near = M.st >= 3 ? .4 + (M.st - 3) * .35 : 0;
  if (M.st >= 3) { G.hb = (G.hb || 0) - dt; if (G.hb < 0) { G.hb = M.st > 3 ? .62 : .95; Snd.fx.heart(M.st > 3 ? .6 : .35); } }
  if (lit) { M.look += dt; G.tear = Math.max(G.tear, M.look / tk().tahan * .4); if (M.look > tk().tahan) { Snd.fx.drag(Snd.once(x, .5, z, { ref: 2.4 }), .9); Snd.voice('iii', 240, Snd.once(x, 1.6, z, { ref: 2.2 }), { breath: .9, g: .5, step: .3, fall: .6 }); say('sesuatu mundur', true, 2); M.st = 0; M.look = 0; M.t = R(17, 27) / (1 + G.hour * .13); const dari = M.lane; M.lane = Cerita.lajur(G.hour >= 3 ? [0, 1, 2] : G.hour >= 1 ? [0, 0, 2] : [0]); if (G.hour && !M.tipu && Math.random() < tk().balik) { M.tipu = 1; M.lane = pick((G.hour >= 3 ? [0, 1, 2] : [0, 2]).filter(l => l !== dari)); M.st = 2; M.t = R(4, 6) * tk().laju; } else M.tipu = 0; G.flick = .6; } return; }
  M.look = Math.max(0, M.look - dt * .5); const gt = hang(); if (seen && !gt) return; // hanya bergerak saat tidak dilihat, kecuali yang menggantung: itu harus disorot
  M.t -= dt * (!M.st ? tk().diam : M.st > 3 ? Math.min(1.9, tk().laju) : tk().laju) * (seen ? tk().gantung : 1) * (G.fuel < .02 ? 2.3 : G.fuel < .3 ? 1.35 : 1) * (G.mode === 'book' ? 1.15 : 1) * (1 + G.dark * .07);
  if (M.t < 0) {
    if (M.st >= 4) return die(); M.st++; M.t = (M.st === 4 ? R(7, 9) : R(9, 15)) / (1 + G.hour * .12); const [nx, nz] = lanePos(), s = Snd.once(nx, laneY() - .9, nz, { ref: 2.8, roll: .9 }); if (M.st < 3 && Math.random() < tk().senyap) { M.sunyi = 1; return; } M.sunyi = 0; if (M.lane === 2) { for (let i = 0; i < 3; i++) Snd.noise({ f: 230, d: .16, g: 1, t: i * .3, to: s }); Snd.fx.creak(s); } else if (M.lane) { Snd.fx.drag(s, .9); Snd.noise({ f: 200, d: .2, g: .8, to: s, t: .4 }); } else { Snd.fx.creak(s); Snd.noise({ f: 1500, q: 2, d: .07, g: 1, to: s, t: .1 }); Snd.noise({ type: 'highpass', f: 3000, a: .1, d: .5, g: .22, to: s }); }
    say(M.lane === 2 ? (M.st >= 3 ? 'sesuatu menggantung di tepi atap, di depanmu' : 'atap berderak di atasmu') : M.lane ? (M.st >= 3 ? 'langkah tepat di belakangmu' : 'tanah kuburan bergeser') : (M.st >= 3 ? 'bambu berderak, dekat sekali di kiri' : 'bambu berderak di kiri'), true, 2.6); if (M.st >= 3) amb.crickets.set(.1, .5);
  } else if (M.st < 3) amb.crickets.set(1, 3);
}
function die() { G.died++; Cerita.matiDi(M.lane); G.mode = 'dead'; G.dt = 0; G.dk = M.lane; G.y0 = look.yaw; Hor.clear(); if (G.dk === 1) G.y1 = wrap(Math.PI - look.yaw); show('#book', false); $('#dlg').classList.remove('v'); if (G.dk === 1) { G.hit = null; for (const k in amb) amb[k].set(0, .05); Snd.voice('haaa', 60, Snd.once(0, 1.8, .5, { ref: 1 }), { whisper: true, breath: 1.7, step: .6, g: 1 }); } else shriek(); }
function shriek() { G.hit = G.dt; Snd.fx.scream(opt.soft ? .35 : 1); G.tear = opt.soft ? .2 : 1; }

/* ---------- petromaks, kentongan, tamu ---------- */
function target() {
  if (G.jalan) return Cerita.bidik();
  const L0 = World.LAMP, a = aim(L0.x, L0.y, L0.z), b = aim(-.95, 2.06, -.85); if (a > .955 && a >= b) return { k: 'pompa', t: 'Tahan untuk memompa petromaks' }; if (b > .95) return { k: 'kent', t: 'Pukul kentongan' }; return null;
}
function hitKent() {
  Snd.fx.kentongan(Snd.once(-.95, 2.06, -.85, { ref: 2.5 })); G.kSwing = 1; if (V && V.self && G.tahu) { G.kt5 = (G.kt5 || 0) + 1; if (G.kt5 >= 5) return ending('tahu'); return; } if (!G.kent) { M.t -= 4; G.kFree = (G.kFree || 0) + 1; if (G.kFree === 3) say('Bukan waktunya. Bunyi itu mengundang.'); return; } G.kent.n++; G.kent.idle = 0;
}
function updKent() {
  G.kSwing = (G.kSwing || 0) * (1 - Math.min(1, dt * 4)); const k = G.kent; if (!k) return; k.t -= dt; k.idle += dt; const done = k.n > 0 && k.idle > 1.7; if (!done && k.t > 0) return; const ok = k.n === k.need; G.kent = null; G.gap = 6; hud();
  if (ok) { const extra = G.hour >= 2; for (let i = 0; i < k.need; i++) setTimeout(() => G.mode !== 'menu' && Snd.fx.kentongan(Snd.once(14, 2, 3, { ref: 5 }), .7), 900 + i * 520); say('kampung membalas', true, 2.6); if (extra) setTimeout(() => { if (G.mode === 'menu') return; Snd.fx.kentongan(Snd.once(-7, 1, 1, { ref: 4 }), .8); say('satu pukulan lagi, dari kebun bambu', true, 3); }, 900 + k.need * 520 + 1500); }
  else { say(k.n ? 'Pukulannya salah. Tidak ada yang membalas.' : 'Kentongan tidak dipukul. Sesuatu tahu kamu lengah.', false, 5); M.st = Math.min(3, M.st + 2); M.t = 8; }
}
function updLamp() {
  G.fuel = Math.max(0, G.fuel - dt * tk().minyak / (88 - G.hour * 5)); const t = target(); G.tg = t; const h = t && t.k === 'pompa' && keys.KeyE; if (h) { G.fuel = Math.min(1, G.fuel + dt * .4); L.p = (L.p || 0) - dt; if (L.p < 0) { L.p = .34; Snd.noise({ f: 900, f2: 2400, a: .06, d: .2, g: .28 }); } }
  $('#bar').style.display = t && t.k === 'pompa' ? 'block' : 'none'; $('#bar i').style.width = G.fuel * 100 + '%'; amb.hiss.set(G.fuel > .02 ? .4 + G.fuel * .8 : 0, .3); if (G.fuel < .3 && !G.low) { G.low = 1; say('Petromaks meredup.'); } if (G.fuel > .5) G.low = 0;
}
function updVisitor() {
  const v = V; if (!v) { if (G.kent || G.endT > 0) return; G.gap -= dt; if (G.gap < 0 && !G.late.length) { if (G.antar) { G.gap = 1e9; return Cerita.anak(); } if (G.hour === 3 && G.jenis === 'cerita' && !G.sdhJalan && G.count >= 1 && M.st < 3) return Cerita.berangkat(); const w = Hor.interlude(); if (w) { G.gap = w; return; } G.gap = 1e9; arrive(); } return; }
  v.t += dt; v.snd.move(v.x, 1.5, v.z); const mv = (x, z, s) => { const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz), q = Math.min(d, s * dt); if (d > .02) { v.x += dx / d * q; v.z += dz / d * q; v.ry += wrap(Math.atan2(dx, dz) - v.ry) * Math.min(1, dt * 6); } v.walk = 1; v.ph += dt * s * 4.4; v.sp = (v.sp || 0) + q; if (v.sp > .62 && !v.lift) { v.sp = 0; Snd.noise({ f: 520, d: .1, g: .5, to: v.snd.in }); } return d < .1; };
  v.walk = 0; v.bc = Math.max(0, (v.bc || 0) - dt); v.blink -= dt; v.stare = Math.max(0, v.stare - dt); if (v.sign === 'mata') v.eyes = v.stare > 0 && G.flash ? 'kosong' : 'buka'; else { if (v.blink < 0) { v.eyes = 'tutup'; if (v.blink < -.17) { v.eyes = 'buka'; v.blink = v.stare > 0 ? R(.5, 1) : R(1.8, 4); } } }
  if (v.st === 'lapor') Cerita.lapor(v, mv);
  else if (v.st === 'datang') { if (mv(0, -3.75, 1.9)) { v.st = 'tunggu'; v.t = 0; $('#dlg').classList.add('v'); talk(v.self ? 'Permisi. Itu tempat duduk saya.' : Cerita.salam(v) || (v.sus ? 'Kata orang di jalan, tadi saya sudah lewat sini. Itu bukan saya.' : v.ingat ? 'Dulu kamu percaya waktu saya begini. Sekarang juga, kan?' : null) || pick(['Permisi. Mau lewat.', 'Malam. Tolong dibukakan.', 'Dingin sekali di luar. Bukakan, ya.', 'Cepat bukakan. Ada yang ikut di belakang saya.'])); } }
  else if (v.st === 'tunggu') { Hor.act(v); v.ry += wrap(0 - v.ry) * Math.min(1, dt * 5); if (v.t > 38 && !v.nag) { v.nag = 1; talk(v.sign ? 'Kamu lihat apa?' : 'Lama sekali.'); } }
  else if (v.st === 'masuk') { v.path ??= [[.3, -2.35], [2.8, -2.5], [9, -2.5]]; if (v.t > 1.1 && mv(...v.path[0], 1.7)) { v.path.shift(); if (v.path.length === 2) G.pole = 0; if (!v.path.length) gone(); } }
  else Hor.leave(v, mv);
}
function gone() { V.snd.kill(); V = null; G.gap = R(4, 7); }

/* ---------- buku ---------- */
let port = null, portE = null;
function book(on) {
  if (on) {
    port ??= People.list.map(p => People.portrait(p)); const evil = G.hour >= 2 && !G.bookScare && G.count >= 1 && Math.random() < .6; if (evil) { G.bookScare = 1; portE ??= People.list.map(p => People.portrait(p, 'senyum')); Snd.duck(3); setTimeout(() => { if (G.mode === 'book') { book(false); book(true); } }, opt.soft ? 600 : 1300); } G.mode = 'book'; Snd.fx.paper(); $('#dlg').classList.remove('v'); const self = V && V.self, esc = G.name.replace(/[<>&"]/g, '');
    $('#pg').innerHTML = `<h3>Buku warga <span class="tch">(ketuk untuk menutup)</span></h3><div id="ppl"></div><div id="nt"><div><b>Tanda-tanda, ditulis penjaga sebelum kamu</b><ul>${NOTES.map((n, h) => h <= G.hour + (G.dif === 2 ? 1 : 0) ? n.map(x => `<li class="${h === G.hour + (G.dif === 2 ? 1 : 0) ? 'new' : ''}">${x}</li>`).join('') + (h === G.bohong ? `<li>${Cerita.BOHONG[h]} <i>(tulisan ini mirip tulisanmu sendiri)</i></li>` : '') : '').join('')}</ul></div><div><b>Sudah masuk malam ini</b><br>${G.log.join(', ') || 'Belum ada.'}<br><br><small>B untuk menutup</small></div></div>`;
    const el = $('#ppl'); const add = (c, h, d) => { const q = document.createElement('div'); q.className = 'pp' + (d ? ' d' : ''); if (c) q.append(c); const t = document.createElement('div'); t.innerHTML = h; q.append(t); el.append(q); };
    if (self) add(null, `<b>${esc}</b>Penjaga pos<br><b>Ditemukan di pos ini, Jumat lalu.</b><br>Belum ada yang memberi tahu dia.`, 1);
    [...People.list].sort((a, b) => a.no - b.no).forEach(p => add(evil ? portE[p.id] : port[p.id], `<b>${p.name}</b>Rumah ${p.no}<br>${p.job}${p.dead ? '<br>Meninggal' : ''}`, p.dead)); show('#book', true);
  } else { show('#book', false); G.mode = 'play'; Snd.fx.paper(); if (V && V.st === 'tunggu') $('#dlg').classList.add('v'); }
}

/* ---------- akhir ---------- */
function ending(k) { store.set('save', null);
  const e = store.get('ends', []); if (!e.includes(k)) { e.push(k); store.set('ends', e); } for (const a in amb) amb[a].set(0, 1); const n = G.name; let q;
  if (k === 'pulang') q = [['', 'Kamu membukakan portal untuknya.\nIa duduk di kursimu, dan kursi itu tidak lagi dingin.'], ['', '“Terima kasih sudah jaga selama ini,” katanya pelan,\nkepada pos yang ia kira kosong.'], ['05.00', 'Langit memutih. Kamu boleh pulang, ' + n + '.\n\nAkhir 1 dari 4']];
  else if (k === 'jaga') q = [['', 'Kamu menyuruhnya pergi.\nIa berbalik, dan tidak pernah sampai di rumah.'], ['', 'Tidak ada yang menggantikanmu.\nTidak akan pernah ada.'], ['00.00', 'Malam ini giliranmu jaga lagi, ' + n + '.\n\nAkhir 2 dari 4']];
  else if (k === 'tahu') q = [['', 'Lima pukulan. Tanda kematian.\nSatu per satu pintu rumah terbuka.'], ['', 'Mereka datang membawa lampu dan berdiri di depan pos.\nSeseorang menyebut namamu, lalu yang lain ikut.'], ['Fajar', 'Jenazahmu dibawa turun sebelum subuh. Kursi itu akhirnya kosong.\n\nAkhir rahasia, 4 dari 4']];
  else q = [['', 'Lampu terakhir padam.\nTidak ada lagi yang membalas kentongan.'], ['', 'Orang-orang yang kamu bukakan berdiri berjajar di jalan.\nMereka semua menghadap ke pos.'], ['Kampung habis', 'Yang hilang: ' + (G.lost.join(', ') || 'penjaganya') + '.\n\nAkhir 3 dari 4']];
  let i = 0; const nx = () => { if (i < q.length) { const [h, p] = q[i++]; if (i === q.length) k === 'pulang' ? Snd.fx.kentongan(null, .4) : Snd.fx.drop(); card(h, p + (i === q.length ? `\nTepat: ${G.right}. Salah: ${G.wrong}. Diterkam: ${G.died}. Rumah menyala: ${8 - G.dark} dari 8.` + Cerita.penutup() : ''), nx, i === q.length ? 10000 : 6500); } else menu(); }; nx();
}
function record() { const sv = store.get('save', null); $('#bCont').hidden = !sv; if (sv) $('#bCont').textContent = `Lanjutkan jam 0${sv.hour}.00`; const e = store.get('ends', []).length; $('#rec').textContent = e ? `Akhir yang sudah ditemukan: ${e} dari 4.` : ''; }
function menu() { Cerita.bersih(); G.jenis = 'cerita'; show('#card', false); show('#pause', false); show('#menu', true); $('#hud').classList.remove('show', 'on'); $('#dlg').classList.remove('v'); for (const a in amb) amb[a].set(0, .3); if (amb.wind) { amb.wind.set(.3); amb.crickets.set(.6); } if (V) V.snd && V.snd.kill(); if (document.exitPointerLock) document.exitPointerLock(); record(); scene(); }
function scene() { G = { ...G, mode: 'menu', t: 0, hour: 0, dark: 0, fuel: 1, flash: true, fl: .75, lampK: 1, tear: 0, pole: 0, poleT: 0, near: 0, late: [] }; W = World.build(0); M = { lane: 0, st: 0 }; V = null; look.yaw = -.52; look.pitch = -.03; }

/* ---------- gambar ---------- */
function render() {
  const D = W.dyn, dead = G.mode === 'dead'; const JP = G.jalan && Cerita.P; cam.x = JP ? JP.x : 0; cam.z = JP ? JP.z : 0; cam.y = JP ? 1.6 + Math.sin(JP.bob * 8.4) * .02 : EYE + Math.sin(G.t * 1.2) * .006; cam.yaw = look.yaw; cam.pitch = look.pitch; cam.roll = 0; const f = 72 - zoom * 46; E.setFov(f);
  const h = dead ? G.hit === null ? -1 : G.dt - G.hit : 0; if (dead && h >= 0) { cam.pitch = .02; cam.roll = Math.sin(h * 31) * (opt.soft ? .01 : .05); cam.yaw += Math.sin(h * 43) * (opt.soft ? .004 : .02); }
  E.begin(); for (const m of W.meshes) E.draw(m); const la = (x, y, z) => E.lampAt(x, y, z, W.lamps, null), LP = World.LAMP;
  G.poleT = (G.poleT || 0) + (G.pole - (G.poleT || 0)) * Math.min(1, dt * 2.4); const c = Math.cos(G.poleT * 1.25), s = Math.sin(G.poleT * 1.25); E.draw(D.pole, { x: -1.75, y: .95, z: -2.9, lamp: la(0, 1, -2.9), warp: (x, y, z) => [x * c - y * s, x * s + y * c, z] });
  if (JP) Cerita.gambar(la); E.draw(G.fuel > .02 || G.jalan === 2 && G.lampK > .3 ? D.lampA : D.lampB, { x: LP.x, y: LP.y, z: LP.z, lamp: 40 }); const w = Math.sin(G.t * 22) * (G.kSwing || 0) * .16; E.draw(D.kent, { x: -.95, y: 2.06, z: -.85, ry: .5, lamp: 70, warp: (x, y, z) => [x + (.3 - y) * w, y, z] });
  if (V) {
    const v = V, sc = v.sc || 1, mulut = v.bc > 0 ? Math.abs(Math.sin(G.t * 12)) * .7 + Math.abs(Math.sin(G.t * 7.1)) * .3 : 0, lp = la(v.x, 1.1, v.z), I = { s: sc, x: v.x, y: v.lift + (v.walk ? Math.abs(Math.sin(v.ph)) * .025 : 0), z: v.z, ry: v.ry, lamp: lp }, sw = v.walk && !v.lift ? Math.sin(v.ph) * .42 : 0;
    if (v.sign !== 'bayang' && !v.lift) { const d = Math.atan2(v.x - LP.x, -(v.z - LP.z)); E.draw(D.shadow, { x: v.x, y: .02, z: v.z + .05, ry: -d, lamp: 0 }); } else if (v.lift) E.draw(D.shadow, { x: v.x, y: .02, z: v.z + .55, ry: 0, lamp: 0, s: .55 });
    E.draw(v.m.legs, { ...I, warp: (x, y, z) => { const k = Math.max(0, .92 - y) * (x > 0 ? 1 : -1) * sw; return [x, y, z + k]; } }); E.draw(v.m.top, { ...I, warp: (x, y, z) => [x, y + Math.sin(G.t * 1.7) * .004, z - (Math.abs(x) > .2 && y < 1.35 ? (1.4 - y) * (x > 0 ? 1 : -1) * sw * .7 : 0)] });
    const up = v.stare > 0 ? -.05 : .1, tl = v.tilt || 0, ct = Math.cos(tl), st = Math.sin(tl), owl = v.st === 'masuk' && v.sign; if (owl) v.hr = (v.hr ?? v.ry) + wrap(Math.atan2(-v.x, -v.z) - (v.hr ?? v.ry)) * Math.min(1, dt * 4);
    E.draw(v.m.heads[v.smile && v.m.heads.senyum ? 'senyum' : v.eyes], { ...I, ry: owl ? v.hr : v.ry, y: I.y + 1.64 * sc, warp: (x, y, z) => { if (mulut && z > .03 && y < -.03) y -= mulut * .022 * Math.min(1, (-.03 - y) * 25); const Y = y + .12, a = x * ct + Y * st, b = Y * ct - x * st - .12; return [a, b - z * up, z + b * up]; } });
  }
  for (const w of Hor.watch) { const I = { x: w.x, y: w.y || 0, z: w.z, s: w.sc || 1, ry: w.ry ?? Math.atan2(-w.x, -w.z), lamp: la(w.x, 1.1, w.z) }; E.draw(w.m.legs, I); E.draw(w.m.top, I); E.draw(w.m.heads[w.h] || w.m.heads.kosong, { ...I, y: I.y + 1.64 * I.s }); }
  if (M.st === 4 && M.lane === 0 && !JP && G.mode !== 'menu') { M.jr = Math.min(4, (M.jr || 0) + dt * .9); World.jariMesh().forEach((m, i) => { const k = clamp(M.jr - i, 0, 1); if (k > 0) E.draw(m, { x: -1.377, y: 1.8, z: -.997, ry: .94, s: .85, lamp: la(-1.3, 1.8, -.95) + 25, warp: (a, b, q) => [a * k - (1 - k) * .1, b, q] }); }); } else M.jr = 0;
  const bolt = Hor.bolt.k; if (bolt > .12 && G.mode !== 'menu') { const T = World.monster(); for (const [x, z] of Hor.bolt.s) { const I = { x, y: 0, z, ry: Math.atan2(-x, -z), lamp: 0 }; E.draw(T.body, I); E.draw(T.head, { ...I, y: 1.99, warp: (a, b, q) => [a + b * .3, b - a * .3, q] }); } }
  if ((M.st > 0 && !(M.lane === 2 && M.st < 3)) || (dead && h >= 0)) {
    const T = World.monster(); let [x, z] = lanePos(), ry = Math.atan2(-x, -z), y = 0, lp = la(x, 1, z) * .8, dn = M.st < 4 ? (M.st % 2 ? .38 : 0) : 0, up = dead ? G.dk === 2 : hang(), hy = M.st === 3 ? 2.36 : 2.1;
    if (dead) { const d = .86 - Math.min(.25, h * 1.1); x = cam.x + Math.sin(look.yaw) * d; z = cam.z - Math.cos(look.yaw) * d; ry = -look.yaw; y = JP ? -.36 : .02; lp = 9; dn = 0; hy = 1.95 + Math.max(0, .5 - h * 5); }
    const j = dead && !opt.soft ? .013 : 0, t = .22, jaw = dead ? Math.min(1, h * 5) : 0, sway = Math.sin(G.t * 1.1) * .03;
    if (up) { E.draw(T.body, { x, y: hy + 1.95, z, ry, lamp: lp, warp: (a, b, q) => [-a + sway * (2 - b), -b, q - .1] }); E.draw(dead ? T.headO : T.head, { x: x + R(-j, j) + sway, y: hy + R(-j, j), z, ry, lamp: lp + 8, warp: (a, b, q) => { const B = b < -.02 && q > 0 ? b - jaw * .1 : b; return [-a, -B, q]; } }); E.draw(T.hang, { x: x + sway, y: hy, z, ry, lamp: lp, warp: (a, b, q) => [a + sway * -b, b, q] }); }
    else { E.draw(T.body, { x, y: y - (dead ? 0 : dn * .55), z, ry, lamp: lp, warp: (a, b, q) => [a, b, q + Math.max(0, b - 1) * dn] }); E.draw(dead ? T.headO : T.head, { x: x + Math.sin(ry) * (.1 + dn * .8) + R(-j, j), y: y + 1.99 - dn * .62 + R(-j, j), z: z + Math.cos(ry) * (.1 + dn * .8), ry, lamp: lp, warp: (a, b, q) => { const B = b < -.02 && q > 0 ? b - jaw * .12 : b; return [a + B * t, B - a * t, q]; } }); }
  }
  const k = clamp(G.fuel * 2.6, 0, 1), near = G.near || 0;
  E.resolve({ flash: dead ? (h < 0 ? .3 : .72) : G.fl * (1 + zoom * .35), flashRGB: [.98, .97, .9], amb: [.075 + bolt * .5, .095 + bolt * .56, .125 + bolt * .68], skyK: 1 + bolt * 3.2, rain: G.mode === 'menu' ? 0 : G.rain ? .8 : 0, vig: .5 + near * .45, gray: dead ? 0 : clamp(near * .6 + (G.hour || 0) * .06, 0, .7), lampRGB: [1.18, .86, .5], lampK: JP ? G.lampK : k * G.lampK, fog: [7, 10, 14], sky: Art.T.sky, grain: 8 + near * 14, mx: look.mx, my: look.my + .02, tear: G.tear, tint: dead && h >= 0 ? [1.1, .82, .78] : null, fade: dead ? clamp(((G.dk === 1 ? 2.9 : 1.5) - .05 - G.dt) / .3, 0, 1) : 1 });
}
function frame(d) {
  dt = Math.min(.05, d); G.t += dt; if (capT > 0 && (capT -= dt) <= 0) $('#cap').style.opacity = 0;
  if (G.mode === 'card') { G.next.t -= Math.min(.25, d); if (G.next.t <= 0) G.next.fn(); return; } if (G.mode === 'pause') return;
  if (G.mode === 'menu') { look.yaw = -.52 + Math.sin(G.t * .19) * .1; if (!M.st && G.t > 9) { M.st = 1; } if (G.t > 14) { M.st = 0; G.t = 0; } render(); return; }
  G.tear = Math.max(0, G.tear - dt * 1.5);
  if (G.mode === 'dead') { G.dt += dt; const DE = G.dk === 1 ? 2.9 : 1.5; if (G.dk === 1) { const k = clamp((G.dt - .5) / .9, 0, 1); look.yaw = G.y0 + G.y1 * k * k * (3 - 2 * k); look.pitch *= .95; if (G.hit === null && G.dt > 1.4) shriek(); } if (G.hit !== null && G.dt - G.hit < .9) G.tear = Math.max(G.tear, opt.soft ? .1 : .5); render(); if (G.dt > DE) { if (G.jalan) return Cerita.ulang(); if (V) V.snd.kill(); V = null; if (G.jenis !== 'cerita') return Cerita.mati(); const mahal = G.dif === 2; if (mahal) G.snap.dark++; Object.assign(G, G.snap, { log: [...G.snap.log], used: [...G.snap.used], lost: [...G.snap.lost], finalDone: false, fuel: 1, endT: 0 }); if (mahal) { const s = store.get('save', null); if (s) { s.dark = G.dark; s.died = G.died; store.set('save', s); } if (G.dark >= tk().padam) return ending('habis'); } card('Pos kosong', `Kamu lengah. ${mahal ? 'Satu rumah padam selama pos tak dijaga. ' : ''}Jam 0${G.hour}.00 dimulai lagi, dengan orang yang berbeda.`, beginHour, 4200); } return; }
  const tn = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), tp = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (G.mode === 'play') { look.yaw += tn * dt * 2.3 * (1 - zoom * .6); look.pitch = clamp(look.pitch + tp * dt * 1.3 * (1 - zoom * .6), -1.1, .9); }
  zoom += (((zoomOn || keys.Space) && G.mode === 'play' ? 1 : 0) - zoom) * Math.min(1, dt * 9); if (zoom < .002) zoom = 0;
  if (G.jalan) { G.tg = Cerita.bidik(); Hor.tick(); if (G.jalan) Cerita.upd(dt); (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + .2, 0, 1)); if (G.mode !== 'play') return; } else {
  updLamp(); updKent(); Hor.tick(); (G.score = G.score || Snd.score()).tick(dt, clamp((G.near || 0) + (V && V.sign && V.st === 'tunggu' ? .25 : 0) + G.hour * .06, 0, 1)); updVisitor(); if (G.mode !== 'play' && G.mode !== 'book') return; updMonster(); if (G.mode !== 'play' && G.mode !== 'book') return;
  if (G.endT > 0 && (G.endT -= dt) <= 0) return G.jenis === 'cerita' ? ending('habis') : Cerita.tamat();
  }
  for (const c of G.late) c.t -= dt; const c = G.late.find(q => q.t < 0); if (c) { G.late.splice(G.late.indexOf(c), 1); consequence(c); }
  G.ft = (G.ft || 0) - dt; if (G.ft < 0) { G.ft = R(.38, 1.3); const s = G.near > .5 || G.flick > 0; G.ftar = s && Math.random() < .5 ? R(.35, .6) : 1; G.ltar = (s || G.fuel < .3 && !G.jalan) && Math.random() < .5 ? R(.5, .8) : 1; } if (G.flick > 0) G.flick -= dt;
  G.fl += ((G.flash ? G.ftar ?? 1 : 0) - G.fl) * Math.min(1, dt * 15); G.lampK += ((G.ltar ?? 1) - G.lampK) * Math.min(1, dt * 7); look.mx *= 1 - Math.min(1, dt * 9); look.my *= 1 - Math.min(1, dt * 9);
  Snd.listen({ x: cam.x, y: cam.y, z: cam.z, yaw: look.yaw }); const s = G.mode === 'play' && G.tg ? G.tg.t : ''; if (s !== G.ps) { G.ps = s; $('#pr').innerHTML = s ? '<b class="e">E</b>' + s : ''; } render();
}
let last = 0; function loop(t) { requestAnimationFrame(loop); const d = (t - last) / 1000; if (d < .0145) return; last = t; const a = performance.now(); try { Kendali.poll(Math.min(.05, d)); frame(Math.max(.001, d)); } catch (e) { console.error(e); } if (G.mode === 'play' || G.mode === 'menu') E.tune(d, performance.now() - a); }

/* ---------- masukan ---------- */
const cv = $('#cv');
function lock() { if (Kendali.hp()) return; try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
function pause() { if (G.mode === 'book') book(false); if (G.mode !== 'play') return; G.mode = 'pause'; keys = {}; zoomOn = false; show('#pause', true); $('#pPause').hidden = false; $('#pSet2').hidden = true; Snd.suspend(); if (document.pointerLockElement) document.exitPointerLock(); }
function resume() { show('#pause', false); G.mode = 'play'; Snd.resume(); lock(); }
document.addEventListener('pointerlockchange', () => { const l = !!document.pointerLockElement; if (locked && !l) pause(); locked = l; });
document.addEventListener('mousemove', e => { if (G.mode !== 'play' || !(locked || drag)) return; const k = .0021 * opt.sens * (1 - zoom * .6), x = clamp(e.movementX, -180, 180), y = clamp(e.movementY, -180, 180); look.yaw += x * k; look.pitch = clamp(look.pitch - y * k, -1.1, .9); look.mx = clamp(look.mx - x * .0008, -.16, .16); look.my = clamp(look.my - y * .0008, -.12, .12); });
cv.addEventListener('mousedown', e => { if (G.mode !== 'play') return; if (e.button === 2) zoomOn = true; else if (!locked) { drag = true; lock(); } }); addEventListener('mouseup', e => { if (e.button === 2) zoomOn = false; else drag = false; }); addEventListener('contextmenu', e => { if (G.mode !== 'menu') e.preventDefault(); });
addEventListener('wheel', e => { if (G.mode === 'book') $('#pg').scrollTop += e.deltaY; }, { passive: true });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.code === 'Enter' && G.mode === 'menu') newGame(); return; } if (/^(Arrow|Space|Tab)/.test(e.code) && G.mode !== 'menu' && G.mode !== 'pause') e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (G.mode === 'book') { if (e.code === 'KeyB' || e.code === 'Escape') book(false); return; } if (G.mode === 'pause' && e.code === 'Escape') return resume(); if (G.mode !== 'play') return;
  if (e.code === 'KeyF') { G.flash = !G.flash; Snd.fx.click(); } else if (e.code === 'KeyB') { if (!G.jalan) book(true); } else if (e.code === 'KeyE') { const t = target(); if (t && t.k === 'kent') hitKent(); else if (t && t.k === 'jalan') t.f(); } else if (/^(Digit|Numpad)[1-5]$/.test(e.code)) ask(+e.code.slice(-1)); else if (e.code === 'Escape' || e.code === 'KeyP') pause();
});
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { keys = {}; pause(); }); addEventListener('resize', () => E.fit()); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); document.title = document.hidden && G.mode === 'pause' ? 'Posnya kosong' : 'Pos Ronda'; });

/* ---------- pengaturan ---------- */
function settings(el, back) {
  el.innerHTML = ''; const row = (t, type, k, a = {}) => { const l = document.createElement('label'); l.append(t); let i; if (type === 'select') { i = document.createElement('select'); for (const [v, n] of a.o) i.add(new Option(n, v)); i.value = opt[k]; } else { i = document.createElement('input'); i.type = type; Object.assign(i, a); type === 'checkbox' ? i.checked = opt[k] : i.value = opt[k]; } i.oninput = () => { opt[k] = type === 'checkbox' ? i.checked : type === 'range' ? +i.value : i.value; store.set('opt', opt); apply(k); }; l.append(i); el.append(l); };
  row('Volume', 'range', 'vol', { min: 0, max: 1, step: .05 }); row('Kepekaan mouse', 'range', 'sens', { min: .2, max: 3, step: .1 }); row('Kecerahan', 'range', 'bright', { min: .5, max: 2.4, step: .1 }); row('Grafis', 'select', 'q', { o: [['auto', 'Otomatis'], ['darurat', 'Paling ringan (selang-seling)'], ['kentang', 'Kentang'], ['ringan', 'Ringan'], ['sedang', 'Sedang'], ['tinggi', 'Tinggi']] });
  row('Suara 3D (matikan jika tersendat)', 'checkbox', 'hrtf'); row('Teks bunyi penting', 'checkbox', 'cap'); row('Kejutan lebih lembut', 'checkbox', 'soft'); const b = document.createElement('button'); b.textContent = 'Kembali'; b.onclick = back; el.append(b);
}
function apply(k) { if (!k || k === 'vol') Snd.setVol(opt.vol); if (!k || k === 'bright') E.setTone(opt.bright); if (!k || k === 'q') E.setQuality(opt.q); if (k === 'hrtf') Snd.hrtf = opt.hrtf; }
$('#dif').value = opt.dif; $('#dif').oninput = () => { opt.dif = +$('#dif').value; store.set('opt', opt); }; $('#bFull').onclick = Kendali.full;
const tab = id => { for (const p of ['pMain', 'pHow', 'pSet', 'pMod']) $('#' + p).hidden = p !== id; };
$('#bMod').onclick = () => { $('#mrec').textContent = Cerita.catatan(); tab('pMod'); }; $('#bModB').onclick = () => tab('pMain'); $('#bTanpa').onclick = () => { tab('pMain'); newGame(null, 'tanpa'); }; $('#bHari').onclick = () => { tab('pMain'); newGame(null, 'harian'); };
$('#bPlay').onclick = () => newGame(); $('#bCont').onclick = () => newGame(store.get('save', null));
Kendali.init({ main: () => G.mode === 'play', get stick() { return !!G.jalan; }, look(x, y) { if (G.mode !== 'play') return; const k = .0021 * opt.sens * (1 - zoom * .6); look.yaw += x * k; look.pitch = clamp(look.pitch - y * k, -1.1, .9); }, buttons: [['Aksi', 'KeyE', 'right:20px;bottom:100px', 1], ['Senter', 'KeyF', 'right:20px;bottom:24px'], ['Dekat', 'Space', 'left:20px;bottom:100px', 1], ['Buku', 'KeyB', 'left:20px;bottom:24px'], ['Jeda', 'Escape', 'right:20px;top:16px']], pad: { 0: 'KeyE', 2: 'KeyF', 7: 'Space', 3: 'KeyB', 9: 'Escape', 12: 'Digit1', 15: 'Digit2', 13: 'Digit3', 4: 'Digit4', 5: 'Digit5' }, close: [['#book', 'KeyB']], mulai: ['#bPlay', '#bCont', '#bTanpa', '#bHari', '#bRes'] }); $('#bHow').onclick = () => tab('pHow'); $('#bSet').onclick = () => { settings($('#pSet'), () => tab('pMain')); tab('pSet'); }; $('[data-back]').onclick = () => tab('pMain'); $('#bRes').onclick = resume; $('#bQuit').onclick = () => { Snd.resume(); menu(); }; $('#bSet2').onclick = () => { $('#pPause').hidden = true; $('#pSet2').hidden = false; settings($('#pSet2'), () => { $('#pPause').hidden = false; $('#pSet2').hidden = true; }); };
