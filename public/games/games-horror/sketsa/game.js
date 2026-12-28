'use strict';
/* Sketsa: inti permainan. Siang (siang.js) dan malam (malam.js) memakai alat yang sama di sini:
   berjalan, pintu, ucapan, buku catatan, simpanan, dan layar akhir. */
/* laju: kecepatan sosok; indra: jangkauan indranya; gor: goresan per malam; napas: detik tahan napas; pulih: bagian wajah kembali tiap pagi */
const DIF = [{ laju: .84, indra: .78, gor: -1, hapus: 3.6, napas: 10, pulih: 1, sabar: 2, denah: true, bau: .94 }, { laju: 1, indra: 1, gor: 0, hapus: 4.8, napas: 8, pulih: 0, sabar: 0, denah: true, bau: .8 }, { laju: 1.09, indra: 1.2, gor: 1, hapus: 5.6, napas: 6.2, pulih: 0, sabar: -1, denah: false, bau: .58 }];
let G = null, W = null; const amb = {}, dif = () => DIF[opt.dif], did = k => !G.did[k] && (G.did[k] = 1, true), IND = Wajah.INDRA;
const B = k => `<b>${k}</b>`, HRF = { mata: 'mata', telinga: 'telinga', hidung: 'hidung', mulut: 'mulut' };

/* ---------- simpanan, tantangan, galeri & arsip lintas gim ---------- */
const MUT_N = { mutSatu: 'Satu Nyawa', mutRedup: 'Senter Redup', mutTanpaHapus: 'Tanpa Penghapus' };
const mutAktif = k => G && G.mut ? !!G.mut[k] : !!opt[k];
const mutLabel = () => Object.keys(MUT_N).filter(k => mutAktif(k)).map(k => MUT_N[k]).join(', ');
const baru = () => ({ hari: 1, fase: 'prolog', diri: null, kasus: [], berkas: [], hapus: null, nHapus: 0, hilang: {}, mati: 0, lama: 0, did: {}, salah: [], pilih: null, sembunyi: {}, kebiasaan: { senter: 0, meja: 0 }, mut: null, dengar: [], asli: null, bohong: 0, satu: null });
function simpan() { if (G.satu) return; const s = {}; for (const k in baru()) s[k] = G[k]; store.set('save', s); }
const rekor = () => store.get('tamat', []);
const wajahLengkap = w => !!w && Wajah.BAGIAN.every(b => w[b] !== undefined && w[b] !== null);
function simpanGaleri(item) {
  const L = store.get('galeri', []);
  const w = wajahLengkap(item.w) ? { ...item.w } : null;
  const kode = item.kode || (w && typeof Satu !== 'undefined' && Satu.keKode ? Satu.keKode(w, Satu.jenisDari(w)) : '');
  const ent = { kasus: item.kasus || 'Sketsa', w, hapus: item.hapus ? { ...item.hapus } : null, akhir: item.akhir || '', judul: item.judul || 'DICARI', b1: item.b1 || 'Pos Penyidik Wanakerta, November 1994', b2: item.b2 || item.akhir || '', kode, tgl: item.tgl || new Date().toISOString().slice(0, 10) };
  const f = L.filter(e => !(e.kasus === ent.kasus && e.kode === ent.kode && e.akhir === ent.akhir));
  f.unshift(ent); if (f.length > 24) f.length = 24;
  store.set('galeri', f);
}
function arsipLintas() {
  const out = [];
  try {
    const cek = k => {
      const raw = localStorage.getItem(k); if (!raw) return false;
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.length > 0 : !!(v && typeof v === 'object' && Object.keys(v).length > 0);
    };
    if (cek('fa_ends')) out.push('Kertas film dari Studio Sinar Baka 1961 — terselip di map lama, tepinya menguning tapi bayangannya masih menempel.');
    if (cek('rp_ends')) out.push('Arsip rujukan Bangsal Kamera 9 — catatan jaga malam tentang sesuatu yang hanya bergerak ketika lensa berpaling.');
  } catch (e) { }
  return out;
}

/* ---------- ucapan dan urutan adegan ---------- */
let suara = null, seq = null;
/* mengucapkan satu kalimat; s: orang atau titik asal suara; mengembalikan lamanya */
function ucap(id, s, o = {}) {
  const t = Cerita.UCAP[id] || id; let to; if (s) to = Snd.once(s.x, s.y || 1.45, s.z, { ref: o.ref || 2.6, send: o.send ?? .22 }, 16); if (suara && !o.lapis) suara.stop(.04); let d = Math.max(1.7, t.length * .066); const r = o.diam ? null : Snd.main(id, to || undefined, { g: o.g ?? .92, rate: o.rate });
  if (o.diam) { const q = Snd.main('x_gores', to || undefined, { g: .35, dari: R(0, 4), d: Math.min(2.4, d) }); if (q) suara = q; } else if (r) { d = r.d; if (!o.lapis) suara = r; } else if (!o.bisu) Snd.voice(t, o.nada || (s && s.nada) || 135, to || undefined, { g: .3, whisper: o.bisik, breath: .2 }); if (s && s.k) s.bicara = now + d - .1; if (o.teks !== false) { say(o.teks || t, d + .7); if (o.tulis) $('#cap').classList.add('tulis'); } return d + .4;
}
/* daftar langkah: [id, sumber, opsi] | detik | fungsi (boleh mengembalikan detik) */
function urut(l, done) { seq = { l, i: -1, t: 0, a: 0, done }; maju(); }
function maju() { for (; ;) { const s = seq; if (!s) return; if (++s.i >= s.l.length) { seq = null; if (s.done) s.done(); return; } const q = s.l[s.i]; s.a = now; s.t = typeof q === 'number' ? now + q : typeof q === 'function' ? now + (q() || 0) : now + ucap(...q); if (seq !== s) return; if (s.t > now) return; } }
function lewati() { if (!seq || now - seq.a < .3) return false; if (suara) { suara.stop(.05); suara = null; } maju(); return true; }

/* ---------- tubuh pemain ---------- */
let sas = null, kabur = 1, kaburKe = 1, goy = 0, hidungT = 0;
const laju = () => P.cr > .5 ? 1.08 : 2.05;
function berjalan(o = {}) {
  if (G.jongkok && (keys.ShiftLeft || keys.ShiftRight) && (keys.KeyW || keys.KeyA || keys.KeyD)) G.jongkok = false;
  P.cr += ((G.jongkok ? 1 : 0) - P.cr) * Math.min(1, dt * 9); const tg = o.tenaga, lari = !G.jongkok && (keys.ShiftLeft || keys.ShiftRight) && o.lari !== false && !(tg && tg.lelah > 0), x = P.x, z = P.z, l = walkInput(laju(), lari ? 3.62 : 0); Geo.collide(P, .27);
  const d = dist(x, z, P.x, P.z); if (tg) { const kuat = [8, 5.4, 4.4][opt.dif]; tg.v = clamp(tg.v + (lari && l && d > .01 ? -dt / kuat : dt / (P.gerak > .5 ? 9 : 6)), 0, 1); if (tg.v <= 0 && !(tg.lelah > 0)) { tg.lelah = 1; Snd.voice('haa haa', 170, undefined, { whisper: true, breath: 1.3, step: .35, g: .45 }); if (o.bising) o.bising(P.x, P.z, 4.5, 'napas'); if (did('lelah')) say('Napasmu habis. Lari tidak bisa dipakai terus.', 3); } if (tg.v > .36) tg.lelah = 0; }
  P.gerak = d / dt; P.jejak = (P.jejak || 0) + d; P.kaki = (P.kaki || 0) + d; const langkah = lari ? 1.18 : G.jongkok ? .82 : .8;
  if (P.kaki > langkah) { P.kaki = 0; P.sisi = -(P.sisi || 1); const r = lari ? 11 : G.jongkok ? 1.6 : 5.4; const s = Snd.once(P.x + Math.cos(P.yaw) * .15 * P.sisi, .1, P.z, { ref: 1, send: .3, hrtf: false }, 1); if (!G.jongkok) { Snd.noise({ f: 300, q: .9, d: .1, g: lari ? .75 : .34, to: s }); Snd.noise({ f: 1700, d: .04, g: lari ? .2 : .08, to: s }); Snd.tone({ f: 92, f2: 50, d: .1, g: lari ? .5 : .2, to: s }); } else Snd.noise({ f: 420, d: .08, g: .08, to: s }); if (o.bising) o.bising(P.x, P.z, r, 'langkah'); }
  goy += d * 5.2; P.y += ((1.6 - .62 * P.cr) - P.y) * Math.min(1, dt * 10); return l;
}
const goyang = () => opt.shake ? Math.sin(goy * .76) * .022 * Math.min(1, (P.gerak || 0) / 2) : 0;
function pakai(l, minC) { sas = l.length ? aim(l, minC) : null; if (!sas) { prompt(''); return; } prompt(sas.t, sas.bar ? sas.bar() : 0); if (sas.tahan) { if (keys.KeyE) sas.tahan(dt); else if (sas.lepas) sas.lepas(dt); } }
/* pintu */
function pintuList(L, malam) { for (const d of W.doors) if (d.leaf && !d.gerbang) L.push({ x: d.x, y: P.cr > .5 ? .95 : 1.2, z: d.z, r: 1.65, c: d.open ? .9 : .78, t: d.open ? 'Tutup pintu' : 'Buka pintu', f: () => buka(d, !d.open, malam) }); }
function buka(d, on, malam) { if (!on && dist(d.x, d.z, P.x, P.z) < .5) { say('Aku berdiri di jalurnya.', 1.6); return; } d.open = on; Kendali.getar(P.cr > .5 ? 10 : 18, { dur: P.cr > .5 ? 30 : 52, weak: .22, strong: P.cr > .5 ? .1 : .28 }); const s = Snd.once(d.x, 1.1, d.z, { ref: 1.6 }, 3); if (P.cr > .5) { Snd.noise({ f: 260, d: .12, g: .3, to: s }); Snd.fx.click(); } else { Snd.fx.creak(s); Snd.noise({ f: 200, d: .2, g: .8, t: on ? .1 : .32, to: s }); } if (malam) malam(d.x, d.z, P.cr > .5 ? 2.4 : 9, 'pintu'); }
function ayunPintu() { for (const d of W.doors) { if (!d.leaf || d.gerbang) continue; const t = d.open ? 1 : 0; if (d.sw !== t) { d.sw += Math.sign(t - d.sw) * dt * 3.4; if (Math.abs(d.sw - t) < dt * 3.6) d.sw = t; } if (d.getar) d.getar = Math.max(0, d.getar - dt * 1.4); } }
const tutupSemua = (v = false) => { for (const d of W.doors) if (d.leaf && !d.gerbang) { d.open = v; d.sw = v ? 1 : 0; d.getar = 0; } };
const kosongRuang = () => { const r = Geo.inRoom(P.x, P.z); return r ? r.n : ''; };
/* gelap lalu terang: f dijalankan saat layar gelap */
function gelap(f, a = .5, b = .5) { kaburKe = 0; gelap.v = 1 / a; after(a + .06, () => { f(); kaburKe = 1; gelap.v = 1 / b; }); } gelap.v = 2;
const bunyi = (t, x, z, d) => G && G.hilang.telinga ? cue(t, null, null, d) : cue(t, x, z, d);

/* ---------- papan: lembar yang sudah selesai ---------- */
function isiPapan(kini) { Kantor.buangLembar(); G.kasus.forEach((k, i) => { if (i === kini) Kantor.setLembar(i, null); else Kantor.setLembar(i, k.w, { hapus: k.hapus }); }); }

/* ---------- petunjuk di layar: miliknya dan milikmu ---------- */
const ikon = {}; function gmbIkon(b, v) { const id = b + v; if (ikon[id]) return ikon[id]; const c = Wajah.kanvas(92, 60), g = c.getContext('2d'), T = { mata: [150, 212, 100, 65], telinga: [262, 200, 110, 72], hidung: [150, 246, 100, 65], mulut: [145, 322, 110, 71] }[b]; g.fillStyle = '#e2dabf'; g.fillRect(0, 0, 92, 60); g.translate(0, 0); g.scale(92 / T[2], 92 / T[2]); g.translate(-T[0], -T[1]); for (let i = 0; i < 3; i++) g.drawImage(Wajah.lapis(b, v, 0), 0, 0, 400, 500); return ikon[id] = c.toDataURL(); }
function milik(m) {
  const h = $('#milik'); if (!m) { h.innerHTML = ''; milik.s = ''; return; } const s = JSON.stringify([m.indra, G.hilang, m.w, G.diri]); if (s === milik.s) return; milik.s = s;
  const baris = (j, w, f) => `<div>${j}<span>${IND.map(b => `<i class="${f(b) ? '' : 'x'}" title="${HRF[b]}" style="background-image:url(${gmbIkon(b, (w && w[b]) ?? 0)})"></i>`).join('')}</span></div>`; h.innerHTML = (m.w ? baris('Indranya', m.w, b => m.indra[b]) : '') + baris('Milikmu', G.diri, b => !G.hilang[b]);
}
/* di layar sentuh, tombol pakai menyebut apa yang akan ia lakukan */
function tombolLayar() { if (Adegan.aktif) return Kendali.tampil(Adegan.tombol()); const m = G.fase === 'malam', h = m && N.hid, a = sas && sas.t.replace(/^Tahan: /, '').split(' ')[0]; Kendali.tampil({ KeyE: h ? 'Keluar' : a ? a[0].toUpperCase() + a.slice(1) : seq ? 'Lanjut' : '', Space: !!h, KeyC: !h, KeyF: h ? Malam.terpojok() && 'Sorot!' : m, KeyT: m && !h && N.pensil > 0, KeyJ: !seq, KeyP: true }); }
const info = t => { if (info.s !== t) { info.s = t; $('#info').textContent = t; } };

/* ---------- buku catatan ---------- */
function denah(c, tanda) {
  const g = c.getContext('2d'), k = c.width / 23, X = x => (x + 11.5) * k, Y = z => (z + 8.4) * k; g.fillStyle = '#efe8d2'; g.fillRect(0, 0, c.width, c.height); const p = new Wajah.Pensil(g, 5);
  for (const r of W.rooms) { p.garis([[X(r.x0), Y(r.z0)], [X(r.x1), Y(r.z0)], [X(r.x1), Y(r.z1)], [X(r.x0), Y(r.z1)], [X(r.x0), Y(r.z0)]], 1.7, .8, { lurus: 1 }); }
  g.fillStyle = '#efe8d2'; for (const d of W.doors) { const L = d.ax === 'x'; if (!d.rooms.length) continue; g.fillRect(X(d.x) - (L ? d.w / 2 * k : 4), Y(d.z) - (L ? 4 : d.w / 2 * k), L ? d.w * k : 8, L ? 8 : d.w * k); if (d.lock) { g.fillStyle = '#231f1a'; g.fillRect(X(d.x) - d.w / 2 * k, Y(d.z) - 2, d.w * k, 4); g.fillStyle = '#efe8d2'; } }
  g.fillStyle = '#231f1a'; g.font = '13px Georgia'; g.textAlign = 'center'; const N = { 'Lorong utara': '', 'Lorong barat': '', 'Lorong timur': '' }; for (const r of W.rooms) { const n = N[r.n] ?? r.n; const w = n.split(' '); w.forEach((q, i) => g.fillText(q, X((r.x0 + r.x1) / 2), Y((r.z0 + r.z1) / 2) + 5 + (i - (w.length - 1) / 2) * 14)); }
  if (tanda) for (const [x, z] of tanda) { const q = new Wajah.Pensil(g, 9 + x * 3 | 0), a = []; for (let i = 0; i < 16; i++) a.push([X(x) + (i % 2 ? 1 : -1) * 15, Y(z) - 13 + i * 1.7]); g.save(); q.garis(a, 2.2, .75, { lurus: 1 }); g.restore(); }
  g.save(); g.translate(X(P.x), Y(P.z)); g.rotate(P.yaw); g.fillStyle = '#8c2318'; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.fill(); g.restore();
}
function buku(isi, tanda) {
  const w = { ...G.diri }, ada = G.diri, lintas = arsipLintas();
  read(`<canvas id="bkD" width="600" height="420" style="float:none;width:100%;margin:0 0 12px"></canvas>${ada ? '<canvas id="bkM" width="400" height="500"></canvas>' : ''}${isi}${G.berkas.length && !G.satu ? `<p class="tg">Berkas pegawai lama: ${G.berkas.map(i => Cerita.BERKAS[i - 1].n + ' (' + Cerita.BERKAS[i - 1].th + ')').join(', ')}</p>` : ''}${lintas.length ? lintas.map(t => `<p class="tg">Sisipan arsip luar: ${t}</p>`).join('') : ''}<small>Tekan E atau J untuk menutup</small>`);
  denah($('#bkD'), tanda); if (ada) { const g = $('#bkM').getContext('2d'); g.fillStyle = '#efe8d2'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, w, { hapus: G.hilang }); }
}
function bacaBerkas(i) { const b = Cerita.BERKAS[i - 1]; read(`<canvas id="bkF" width="400" height="500"></canvas><h3>${b.n}</h3><p class="tg">Juru gambar, masuk ${b.th}. Keterangan: tidak kembali.</p><p class="tl">${b.t}</p><small>Berkas pegawai ${G.berkas.length} dari 4. Tekan E untuk menutup</small>`); const g = $('#bkF').getContext('2d'); g.fillStyle = '#b59d72'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, Cerita.KASUS[b.w].w); Wajah.gambar(g, Cerita.KASUS[b.w].w); }

/* ---------- wajah di layar penuh: hanya untuk saat tertangkap dan beberapa kejutan ---------- */
let lompat = null;
function kejut(w, o = {}) { $('#hud').classList.add('sepi'); if (!opt.soft && !o.pelan) Kendali.getar([65, 35, 190], { dur: 250, weak: .76, strong: .96 }); const mk = m => { const c = Wajah.kanvas(560, 700), g = c.getContext('2d'); g.scale(1.4, 1.4); Wajah.gambar(g, m, { isi: '#dcd3bb', coret: o.coret, hapus: o.hapus, seed: 2 }); Wajah.gambar(g, m, { coret: o.coret, hapus: o.hapus, seed: 3 }); return c; }; const lb = { ...w, mulut: 5, mata: w.mata === 0 ? 3 : 1 }; lompat = { t: 0, d: o.d || (opt.soft ? 1.5 : .95), a: mk(w), b: mk(o.hapus ? w : lb), done: o.done, pelan: opt.soft || o.pelan }; /* jeritan keras hanya di awal, lalu sesekali; yang tidak menjerit terasa lebih dekat */ const nj = G && G.did ? +G.did.jerit || 0 : 0, jerit = o.awal || nj === 0 || nj === 3; if (G && G.did && !o.pelan && !o.awal) G.did.jerit = nj + 1; if (opt.soft || o.pelan || !jerit) { if (!opt.soft && !o.pelan) { Snd.noise({ type: 'lowpass', f: 900, f2: 90, d: .5, g: 1 }); Snd.main('x_kalap', undefined, { g: .8, d: .9 }); } Snd.fx.drop(); Snd.main('x_selip', undefined, { g: .5 }); } else { Snd.main('x_jerit', undefined, { g: .85 }) || Snd.fx.scream(1); Snd.tone({ f: 70, f2: 26, d: 1, g: .9 }); } }
function lukisKejut() {
  const l = lompat, g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H; l.t += dt; const u = l.t / l.d; g.save(); g.fillStyle = `rgba(4,4,5,${Math.min(1, u * (l.pelan ? 1.6 : 9))})`; g.fillRect(0, 0, W2, H2); const s = l.pelan ? .95 + u * .25 : u < .16 ? .5 + u * 4.4 : 1.2 + (u - .16) * 1.1, h = H2 * 1.12 * s, w = h * .8, j = l.pelan || !opt.shake ? 0 : 14 * W2 / 1280, im = u < .2 || l.pelan ? l.a : l.b; g.globalAlpha = l.pelan ? Math.min(1, u * 2.4) * (u > .75 ? (1 - u) * 4 : 1) : 1; g.translate(W2 / 2 + (j ? R(-j, j) : 0), H2 * .53 + (j ? R(-j, j) : 0)); g.rotate(l.pelan || !opt.shake ? 0 : R(-.02, .02)); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); if (l.t >= l.d) { lompat = null; $('#hud').classList.remove('sepi'); if (l.done) l.done(); }
}

/* ---------- akhir ---------- */
function poster(c, w, o = {}) {
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#d9cfb2'; g.fillRect(0, 0, 600, 750); for (let i = 0; i < 2800; i++) { g.fillStyle = `rgba(80,60,30,${R(.02, .09)})`; g.fillRect(R(0, 600), R(0, 750), R(1, 4), 1); }
  const gr = g.createRadialGradient(300, 375, 190, 300, 375, 470); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(42,28,12,.22)'); g.fillStyle = gr; g.fillRect(0, 0, 600, 750);
  g.strokeStyle = 'rgba(35,31,26,.55)'; g.lineWidth = 2; g.strokeRect(18, 18, 564, 714); g.strokeStyle = 'rgba(35,31,26,.25)'; g.lineWidth = 1; g.strokeRect(24, 24, 552, 702);
  g.fillStyle = 'rgba(35,31,26,.08)'; g.fillRect(18, 374, 564, 2);
  g.fillStyle = '#8c2318'; g.textAlign = 'center'; g.font = '700 84px Georgia'; g.fillText(o.judul || 'DICARI', 300, 96, 520); g.fillStyle = '#231f1a'; g.fillRect(40, 114, 520, 3); g.save(); g.translate(92, 118); g.scale(1.04, 1.04); if (w) { Wajah.gambar(g, w, { hapus: o.hapus }); Wajah.gambar(g, w, { hapus: o.hapus }); } g.restore(); g.fillRect(40, 650, 520, 2); g.font = '20px "Courier New"'; g.fillText(o.b1 || 'Pos Penyidik Wanakerta, November 1994', 300, 682); g.font = '18px "Courier New"'; g.fillText(o.b2 || '', 300, 712);
  g.save(); g.translate(486, 594); g.rotate(-.16); g.strokeStyle = 'rgba(140,35,24,.45)'; g.lineWidth = 3; g.strokeRect(-72, -24, 144, 48); g.fillStyle = 'rgba(140,35,24,.5)'; g.font = '700 13px "Courier New"'; g.fillText('ARSIP WANAKERTA', 0, -4); g.font = '11px "Courier New"'; g.fillText('NOV 1994', 0, 14); g.restore();
}
function bersihMalamHUD() { const v = $('#tegangV'), s = $('#statusMalam'), i = $('#info'); if (v) v.style.opacity = 0; if (s) { s._s = ''; s.textContent = ''; s.classList.remove('gawat'); } if (i) i.classList.remove('gawat'); }
function akhir(id, o = {}) {
  const a = Cerita.AKHIR[id], n = o.n || '', isi = t => t.replace(/\{n\}/g, n); mode = 'akhir'; ob(''); bersihMalamHUD(); Kantor.bersihVM(); E.setAtt(1, 0); Kendali.lepas(); Kendali.gelap(); if (document.pointerLockElement) document.exitPointerLock(); $('#hud').classList.remove('on'); show('#akhir', true); $('#akhir h2').textContent = a.j; $('#akT').innerHTML = a.t.concat(id === 'potret' && G.asli ? ['Wajah di kertas itu pun bukan lagi wajah yang kamu bawa di hari pertama.'] : []).map(t => `<p>${isi(t)}</p>`).join(''); const l = rekor(); if (id !== 'habis' && !l.includes(id)) { l.push(id); store.set('tamat', l); } if (id !== 'habis') store.set('diri', G.diri);
  const ml = mutLabel();
  $('#akS').textContent = `${isi(a.k)}${ml ? ' [' + ml + ']' : ''} Tertangkap ${G.mati} kali, ${G.nHapus} bagian dihapus, ${G.berkas.length} dari 4 berkas ditemukan. ` + (id === 'habis' ? 'Belum berakhir: malam ini bisa diulang.' : `Kamu sudah melihat ${l.length} dari 5 akhir.` + (l.length < 5 ? ' Apa yang kamu gambar di kertas kelima menentukan akhirnya.' : '')); { const s = store.get('save', null); if (s) { if (id === 'habis') { for (const k of Object.keys(s.hilang).slice(0, 2)) delete s.hilang[k]; } else { s.hari = 5; s.fase = 'pagi'; s.kasus = s.kasus.slice(0, 4); s.pilih = null; const q = s.kasus[3] && s.kasus[3].hapus; s.hapus = q ? Object.keys(q)[0] : null; } store.set('save', s); } } Satu.tutup(); $('#bUlang').hidden = false; $('#bUlang').textContent = id === 'habis' ? 'Ulangi malam ini' : 'Kembali ke hari Jumat';
  const pw = o.w === undefined ? G.diri : o.w;
  poster($('#akhir canvas'), pw, { hapus: o.hapus, judul: o.judul, b1: o.b1, b2: o.b2 });
  simpanGaleri({ kasus: 'Akhir · ' + a.j, w: pw, hapus: o.hapus || null, akhir: o.b2 || a.j, judul: o.judul || 'DICARI', b1: o.b1 || 'Pos Penyidik Wanakerta, November 1994', b2: o.b2 || a.j });
  Suasana.diam(); Snd.gong(55, .2); H.akhirId = id;
}

/* ---------- lapisan bunyi ruangan ---------- */
const Suasana = (() => {
  let hujan = null, dengung = null, neon = null, ada = false; const L = {};
  function siap() { if (!L.drone) for (const k of ['drone', 'fear', 'hum', 'wind', 'breath', 'rain']) L[k] = Snd.loop(k); if (!ada && Snd.ada('x_hujan')) { ada = true; hujan = Snd.main('x_hujan', Snd.amb, { loop: true, g: 0 }); dengung = Snd.main('x_dengung', Snd.amb, { loop: true, g: 0 }); } }
  const s = (k, v, t) => L[k] && L[k].set(v, t);
  const kering = () => G && G.hari === 5 && !G.satu ? 0 : 1; // hujan berhenti di hari Jumat, siang dan malam
  return {
    siap, siang(gelap = 0) { siap(); s('hum', .34, 1); s('rain', (ada ? .05 : .4) * kering(), 1); s('drone', .05 + gelap * .05, 2); s('fear', 0, .5); s('breath', 0, .3); s('wind', .05, 1); if (hujan) hujan.gain(.34 * kering(), .6); if (dengung) dengung.gain(gelap * .16, 1.5); }, malam(k = 0) { siap(); s('hum', 0, .1); s('rain', (ada ? .04 : .3) * kering(), 1); s('wind', .14, 1); s('drone', .07 + k * .11, 1.5); if (hujan) hujan.gain((.2 - k * .12) * kering(), 1); if (dengung) dengung.gain(.07 + k * .26, 1.4); }, takut(v) { s('fear', v, .5); }, napas(v) { s('breath', v, .3); }, diam() { for (const k in L) s(k, 0, .8); if (hujan) hujan.gain(.12, 1); if (dengung) dengung.gain(0, 1); }
  };
})();

/* ---------- sambungan ke kerangka ---------- */
let LAT = null, mulaiId = 0, tundaIsi = null;
function unduhPoster(cv, nama, btn) {
  const ok = () => { if (!btn) return; const a = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = 'Tersimpan'; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = a; }, 1600); };
  const unduh = href => { const a = document.createElement('a'); a.download = nama; a.href = href; a.style.display = 'none'; document.body.append(a); a.click(); a.remove(); ok(); };
  if (cv.toBlob) cv.toBlob(b => { if (!b) return unduh(cv.toDataURL('image/png')); const u = URL.createObjectURL(b); unduh(u); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png');
  else unduh(cv.toDataURL('image/png'));
}
function segarTant() {
  const m = [['mSatu', 'mutSatu'], ['mRedup', 'mutRedup'], ['mTanpaHapus', 'mutTanpaHapus']];
  let n = 0;
  for (const [id, k] of m) { const e = $('#' + id); if (e) e.checked = !!opt[k]; if (opt[k]) n++; }
  const b = $('#bTant'); if (b) b.textContent = n ? `Mode tantangan (${n} aktif)` : 'Mode tantangan';
}
function bukaGaleri() {
  const el = $('#galIsi'), L = store.get('galeri', []); el.innerHTML = '';
  if (!L.length) { el.innerHTML = '<p class="warn">Belum ada sketsa tersimpan. Selesaikan satu malam cerita atau mode Satu Malam untuk mengisi arsip ini.</p>'; tab('pGal'); return; }
  const grid = document.createElement('div'); grid.className = 'gal-list';
  L.forEach((e, i) => {
    const card = document.createElement('div'); card.className = 'gal-card';
    const cv = document.createElement('canvas'); cv.width = 600; cv.height = 750;
    poster(cv, e.w, { judul: e.judul || 'DICARI', hapus: e.hapus || null, b1: e.b1, b2: e.b2 || e.akhir });
    const title = document.createElement('b'); title.textContent = e.kasus || 'Sketsa';
    const meta = document.createElement('small'); meta.textContent = [e.akhir, e.kode, e.tgl].filter(Boolean).join(' · ');
    const act = document.createElement('div'); act.className = 'gal-act';
    const bPng = document.createElement('button'); bPng.textContent = 'Unduh PNG'; bPng.onclick = () => unduhPoster(cv, `sketsa-${(e.kode || 'arsip-' + (i + 1)).replace(/[^a-z0-9-]/gi, '')}.png`, bPng);
    act.append(bPng);
    if (e.kode) {
      const bKd = document.createElement('button'); bKd.textContent = 'Salin kode';
      bKd.onclick = () => Satu.salin(`Sketsa, wajah ${e.kode}. Coba kamu yang menggambar.` + Satu.tautan(e.kode), bKd);
      act.append(bKd);
    }
    card.append(cv, title, meta, act); grid.append(card);
  });
  el.append(grid); tab('pGal');
}
H.onQuit = () => { if (!G) return; store.set('lastQuit', { t: Date.now(), fase: G.fase, hari: G.hari, satu: !!G.satu }); };
H.menu = () => {
  mulaiId++; tundaIsi = null; Adegan.batal(); Pensil.bersih(); Kantor.bersihVM(); bersihMalamHUD(); E.setAtt(1, 0); Snd.setRoom('kantor'); seq = null; lompat = null; $('#hud').classList.remove('sepi'); kabur = kaburKe = 1; Suasana.diam(); info(''); milik(null); Kertas.tutup(); mode = 'menu'; $('#buta').style.opacity = 0; $('#celah').className = ''; $('#nap').style.opacity = 0; Snd.budek(0); Sosok.buang();
  const r = rekor(), lq = store.get('lastQuit', null), gal = store.get('galeri', []);
  const bg = $('#bGal'); if (bg) bg.textContent = gal.length ? `Galeri sketsa (${gal.length})` : 'Galeri sketsa';
  segarTant();
  const baris = [];
  if (r.length) baris.push(`Akhir yang sudah kamu lihat: ${r.map(k => Cerita.AKHIR[k].j).join(', ')}.`);
  if (lq) baris.push(lq.fase === 'malam' ? `Terakhir kamu meninggalkan pos di ${lq.satu ? 'Satu Malam' : 'malam ' + (Cerita.KE[lq.hari - 1] || 'itu')}. Pensilnya masih di atas meja.` : `Terakhir kamu meninggalkan pos di hari ${Cerita.HARI[lq.hari - 1] || 'pertama'}. Kertasnya belum sempat dibereskan.`);
  $('#rec').textContent = baris.join(' ');
  latarSiap();
};
H.preview = () => Kantor.pratinjau();
H.onResume = () => { if (tundaIsi) { const f = tundaIsi; tundaIsi = null; f(); } };
H.arsip = () => {
  if (!G) return '<p>Belum ada kasus yang sedang berjalan.</p>';
  let h = '';
  const m = Sosok.m, ml = mutLabel();
  if (ml) h += `<h4>Mode tantangan aktif</h4><p>${ml}.</p>`;
  if (G.fase === 'malam' && m) {
    const ya = IND.filter(b => m.indra[b]), tdk = IND.filter(b => !m.indra[b]);
    h += `<h4>Malam ini (${G.satu ? 'Satu malam — ' + G.satu.kode : 'Malam ' + Cerita.KE[G.hari - 1]})</h4><ul>`;
    if (ya.length) for (const b of ya) h += `<li><b>${HRF[b][0].toUpperCase() + HRF[b].slice(1)}:</b> ${Sifat.teks(b, m.w) || Cerita.INDRA_T[b][1]}</li>`;
    else h += '<li>Ia tidak punya indra. Jangan sampai tersentuh.</li>';
    if (tdk.length) h += `<li><b>Meleset (aman):</b> ${tdk.join(', ')}.</li>`;
    h += '</ul>';
  }
  const log = G.kasus.map((k, i) => {
    if (!k) return '';
    const c = Cerita.KASUS[G.satu ? 4 : i];
    const hp = k.hapus ? Object.keys(k.hapus).join(', ') : '';
    const aktif = IND.filter(b => k.indra && k.indra[b] && !(k.hapus && k.hapus[b]));
    return `<li><b>${G.satu ? 'Satu malam' : Cerita.HARI[i]} — ${c ? c.n : 'Saksi'}:</b> ${k.tepat ?? 0}/7 cocok (${k.ok ? 'ditutup' : 'meleset'}). Indra aktif: ${aktif.length ? aktif.join(', ') : 'tidak ada'}.${hp ? ' Dihapus: ' + hp + '.' : ''}</li>`;
  }).filter(Boolean);
  h += '<h4>Catatan kasus</h4>' + (log.length ? `<ul>${log.join('')}</ul>` : `<p>Hari ${Cerita.HARI[G.hari - 1] || 'pertama'}. Belum ada sketsa yang ditandatangani.</p>`);
  if (!G.satu && G.berkas && G.berkas.length) {
    h += '<h4>Berkas pegawai ditemukan</h4><ul>' + G.berkas.map(i => { const b = Cerita.BERKAS[i - 1]; return `<li><b>${b.n} (${b.th}):</b> “${b.t}”</li>`; }).join('') + '</ul>';
  }
  const lintas = arsipLintas();
  if (lintas.length) h += '<h4>Sisipan arsip luar</h4><ul>' + lintas.map(t => `<li>${t}</li>`).join('') + '</ul>';
  const bny = arsipBunyi();
  h += '<h4>Bunyi penting terakhir</h4>' + (bny.length ? `<ul class="bny">${bny.map(q => `<li>${q.t}</li>`).join('')}</ul>` : '<p>Belum ada bunyi penting tercatat.</p>');
  return h;
};
function latarSiap() { G = null; Kantor.kosongkan(); Kantor.lepas(); World.setSiang(false); tutupSemua(); const dr = rekor().length && store.get('diri', null); LAT = { t: 0, w: dr || { kepala: 4, rambut: 2, mata: 3, hidung: 4, mulut: 3, telinga: 0, tanda: 0 }, a: 0 }; Rupa.atur(LAT.w, { jadi: .6 }); Kantor.buangLembar(); for (let i = 0; i < 4; i++) Kantor.setLembar(i, Cerita.KASUS[i].w); }
/* latar menu: ruang gambar di malam hari, dan sesuatu duduk di kursi saksi */
function latar() {
  LAT.t += dt; const t = LAT.t, dr = opt.shake ? (opt.soft ? .45 : 1) : 0;
  Object.assign(P, { x: -6.15 + Math.sin(t * .11) * .24 * dr, y: 1.42 + Math.sin(t * .16) * .018 * dr, z: .1 + Math.sin(t * .07) * .18 * dr, yaw: -1.95 + Math.sin(t * .09) * .055 * dr, pitch: -.06 + Math.sin(t * .08) * .016 * dr });
  /* redup lembut berirama lambat (<0.2 Hz), tanpa kedipan tajam */
  const sDip = Math.pow(Math.max(0, Math.sin(t * .37)), 6);
  const l = 1 - sDip * (opt.soft ? .14 : .36);
  Kantor.gambar({ senter: 1.05 * l, lampuMeja: .74, fov: 62 });
  const k = clamp((t - 3) / 9, 0, 1); Kantor.rusuk([{ x: -10, z: 1.6, r: 3 + k * 3, k: k * .8 }], 1); Rupa.tampil(-10.25, 1.95, 1.75, 'diam', t * 2.4 % 3, .3 * l * k, { al: k });
}
let skStS = '', skPrS = '', goresAktif = false;
const LAB_B = { kepala: 'Kepala', rambut: 'Rambut', mata: 'Mata', hidung: 'Hidung', mulut: 'Mulut', telinga: 'Telinga', tanda: 'Tanda' };
function segarMejaHUD() {
  const stEl = $('#skStatus'), prEl = $('#skProg'), lbr = $('#lbr');
  if (!stEl || !prEl) return;
  if (mode !== 'gambar' || !Kertas.aktif) {
    if (skStS) { skStS = ''; stEl.innerHTML = ''; }
    if (skPrS) { skPrS = ''; prEl.textContent = ''; }
    if (lbr) lbr.classList.remove('menggores');
    return;
  }
  const jd = Wajah.BAGIAN.filter(b => Kertas.jadi[b]).length;
  const indJd = IND.filter(b => Kertas.jadi[b]).length;
  const stH = G && G.fase === 'prolog' ? `<span>Potret Pegawai</span><b>${jd}/7</b>` : `<span>Berkas ${jd}/7</span><b>Indra ${indJd}/4</b>`;
  if (stH !== skStS) { skStS = stH; stEl.innerHTML = stH; }
  const b = Kertas.sel, nm = LAB_B[b] || '';
  const batas = Kendali.sentuh ? .62 : .7;
  const pct = Kertas.jadi[b] ? 100 : Kertas.w[b] != null ? Math.min(99, Math.round(clamp(Kertas.isi / batas, 0, 1) * 100)) : -1;
  const prT = !nm ? '' : Kertas.jadi[b] ? `${nm} · Selesai` : pct < 0 ? `${nm} · Pilih bentuk` : `${nm} · ${pct}%`;
  if (prT !== skPrS) { skPrS = prT; prEl.textContent = prT; }
  const sedangArsir = (goresAktif || !!keys.Space) && Kertas.w[b] != null && !Kertas.jadi[b] && !Kertas.beku;
  if (lbr) lbr.classList.toggle('menggores', sedangArsir);
}
H.start = cont => {
  const id = ++mulaiId; tundaIsi = null; Adegan.batal(); bersihMalamHUD();
  const s = cont && store.get('save', null), q = Satu.ambil(); Satu.tutup(); G = Object.assign(baru(), s || {}, q ? Satu.siapG(q) : {}); if (!cont || !G.mut || q) G.mut = { mutSatu: !!opt.mutSatu, mutRedup: !!opt.mutRedup, mutTanpaHapus: !!opt.mutTanpaHapus }; G.kebiasaan = G.kebiasaan || { senter: 0, meja: 0 }; seq = null; lompat = null; sas = null; kabur = 0; kaburKe = 1; G.jongkok = false; P.cr = 0; Kertas.tutup(); document.body.classList.remove('cer'); $('#celah').className = ''; Kantor.kosongkan(); Kantor.lepas(); $('#rec').textContent = '';
  const isi = () => { if (id !== mulaiId || mode === 'menu') return; Suasana.siap(); if (G.satu) return Siang.satu(); if (!s) store.del('save'); if (G.fase === 'malam') Malam.mulai(true); else if (G.fase === 'prolog') s ? Siang.prolog() : Adegan.pembuka(() => Siang.prolog()); else Siang.pagi(true); };
  mode = 'card'; deck = { list: [['', 'Pos Penyidik Wanakerta', 9]], i: 0, t: 1e9, a: 0, kunci: true, done() { } }; $('#card h2').textContent = ''; $('#card p').textContent = 'Meruncingkan pensil...'; show('#card', true); $('#card').classList.remove('gbr');
  Promise.all([Snd.paket('efek'), Snd.paket('orang'), ...(q ? [Snd.paket('saksi5')] : [])].map(p => Promise.race([p, new Promise(r => setTimeout(r, 6000))]))).then(() => {
    if (id !== mulaiId || mode === 'menu') return;
    deck = null; show('#card', false);
    if (mode === 'pause') { was = 'play'; tundaIsi = isi; } else { mode = 'play'; isi(); }
  });
};
H.key = k => {
  if (!G) return; if (mode === 'gambar') { if (seq && (k === 'KeyE' || k === 'Space' || k === 'Enter')) { lewati(); return; } Kertas.key(k); return; }
  if (seq && seq.kunci !== false && (k === 'KeyE' || k === 'Space' || k === 'Mouse0' || k === 'Enter') && (!Adegan.aktif || Adegan.A.id !== 'kursi') && lewati()) return; if (Adegan.aktif && Adegan.key(k)) return; const F = Adegan.aktif ? { buku() { } } : G.fase === 'malam' ? Malam : Siang; if (F.key && F.key(k)) return;
  if (k === 'KeyC') { G.jongkok = !G.jongkok; } else if (k === 'KeyJ' || k === 'Tab') F.buku(); else if (k === 'KeyE' || k === 'Mouse0') { if (sas && sas.f) sas.f(); }
};
H.up = k => { if (G && !Adegan.aktif && G.fase === 'malam' && Malam.up) Malam.up(k); };
H.readClose = () => { if (G && G.fase === 'malam' && Malam.tutupBaca) Malam.tutupBaca(); lock(); };
H.frame = () => {
  if (mode === 'menu') return latar(); if (!G) return; G.lama += dt; $('#klik').style.display = mode === 'play' && !locked && !lompat && !Kendali.sentuh && !seq ? 'block' : 'none';
  if (Kendali.sentuh && mode === 'play') tombolLayar();
  kabur += clamp(kaburKe - kabur, -dt * gelap.v, dt * gelap.v); if (seq && now >= seq.t) maju(); if (!G || mode === 'akhir' || mode === 'card') return; ayunPintu(); (Adegan.aktif ? Adegan : G.fase === 'malam' ? Malam : Siang).frame(); if (mode === 'akhir' || mode === 'card' || !G) return; if (lompat) lukisKejut(); Kertas.tick(); segarMejaHUD(); Snd.listen(cam);
};

Art.make(); World.build(); W = World.S; Tinta.init($('#ov')); Kantor.siap(); Kertas.siap();
/* umpan balik tekanan arang/pensil halus di atas kertas gambar siang hari */
{ const kr = $('#kr'), ba = $('#bArsir'); if (kr) { let pgT = 0, pgOn = false, pgX = 0, pgY = 0; kr.addEventListener('pointerdown', e => { pgOn = true; goresAktif = true; pgX = e.clientX; pgY = e.clientY; }, { passive: true }); kr.addEventListener('pointermove', e => { if (!pgOn || mode !== 'gambar') return; const sp = Math.hypot(e.clientX - pgX, e.clientY - pgY); pgX = e.clientX; pgY = e.clientY; const pr = e.pressure && e.pressure > 0 ? clamp(e.pressure, .2, 1) : .55; const tNow = performance.now(); if (sp > 2.5 && tNow - pgT > 135) { pgT = tNow; Kendali.getar(8, { dur: 24, weak: .08 + pr * .12, strong: .02 + pr * .04 }); } }, { passive: true }); const pgOff = () => { pgOn = false; goresAktif = false; }; addEventListener('pointerup', pgOff, { passive: true }); addEventListener('pointercancel', pgOff, { passive: true }); addEventListener('blur', pgOff); if (ba) { ba.addEventListener('pointerdown', () => { goresAktif = true; }, { passive: true }); ba.addEventListener('pointerleave', () => { if (!pgOn) goresAktif = false; }, { passive: true }); } } }
$('#bPoster').onclick = e => unduhPoster($('#akhir canvas'), 'sketsa-' + (H.akhirId || 'poster') + '.png', e.currentTarget);
$('#bGal').onclick = bukaGaleri; $('#bGalBalik').onclick = () => tab('pMain');
$('#bTant').onclick = () => { segarTant(); tab('pTant'); }; $('#bTantBalik').onclick = () => tab('pMain');
for (const [id, k] of [['mSatu', 'mutSatu'], ['mRedup', 'mutRedup'], ['mTanpaHapus', 'mutTanpaHapus']]) {
  const el = $('#' + id);
  if (el) el.oninput = () => { opt[k] = !!el.checked; store.set('opt', opt); segarTant(); };
}
$('#bMenu').onclick = () => { toMenu(); }; $('#bUlang').onclick = () => { show('#akhir', false); if (Satu.lagi()) return; const s = store.get('save', null); if (!s) return toMenu(); begin(true); };
const keKode = Satu.siap(); boot(); keKode();
