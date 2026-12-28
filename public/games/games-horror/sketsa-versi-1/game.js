'use strict';
/* Sketsa: inti permainan. Siang (siang.js) dan malam (malam.js) memakai alat yang sama di sini:
   berjalan, pintu, ucapan, buku catatan, simpanan, dan layar akhir. */
/* laju: kecepatan sosok; indra: jangkauan indranya; gor: goresan per malam; napas: detik tahan napas; pulih: bagian wajah kembali tiap pagi */
const DIF = [{ laju: .84, indra: .78, gor: -1, hapus: 3.6, napas: 10, pulih: 1, sabar: 2, denah: true, bau: .94 }, { laju: 1, indra: 1, gor: 0, hapus: 4.8, napas: 8, pulih: 0, sabar: 0, denah: true, bau: .8 }, { laju: 1.09, indra: 1.2, gor: 1, hapus: 5.6, napas: 6.2, pulih: 0, sabar: -1, denah: false, bau: .58 }];
let G = null, W = null; const amb = {}, dif = () => DIF[opt.dif], did = k => !G.did[k] && (G.did[k] = 1, true), IND = Wajah.INDRA;
const B = k => `<b>${k}</b>`, HRF = { mata: 'mata', telinga: 'telinga', hidung: 'hidung', mulut: 'mulut' };

/* ---------- simpanan ---------- */
const baru = () => ({ hari: 1, fase: 'prolog', diri: null, kasus: [], berkas: [], hapus: null, nHapus: 0, hilang: {}, mati: 0, lama: 0, did: {}, salah: [], pilih: null, kebiasaan: { sembunyi: {}, lari: 0 }, mut: { satu: false, redup: false, panjang: false } });
function simpan() { const s = {}; for (const k in baru()) s[k] = G[k]; store.set('save', s); }
const rekor = () => store.get('tamat', []);
const mut = () => (G && G.mut) || { satu: false, redup: false, panjang: false };
const mutLabel = m => { const l = []; if (m && m.satu) l.push('Satu Nyawa'); if (m && m.redup) l.push('Senter Redup'); if (m && m.panjang) l.push('Malam Lebih Panjang'); return l; };
function lintasArsip() {
  const ada = k => {
    try { const v = localStorage.getItem(k); if (!v) return false; const p = JSON.parse(v); return Array.isArray(p) ? p.length > 0 : !!p; }
    catch (e) { return false; }
  };
  const l = [];
  if (ada('fa_ends')) l.push('Selipan arsip: Kertas film dari Studio Sinar Baka 1961 — tidak terbaca dengan mata telanjang.');
  if (ada('rp_ends')) l.push('Selipan arsip: Arsip rujukan Bangsal Tua — beberapa berkas pasien tercatat tanpa foto identitas.');
  return l;
}

/* ---------- ucapan dan urutan adegan ---------- */
let suara = null, seq = null;
/* mengucapkan satu kalimat; s: orang atau titik asal suara; mengembalikan lamanya */
function ucap(id, s, o = {}) {
  const t = Cerita.UCAP[id] || id; let to; if (s) to = Snd.once(s.x, s.y || 1.45, s.z, { ref: o.ref || 2.6, send: o.send ?? .22 }, 16); if (suara && !o.lapis) suara.stop(.04); let d = Math.max(1.7, t.length * .066); const r = o.diam ? null : Snd.main(id, to || undefined, { g: o.g ?? .92, rate: o.rate });
  if (o.diam) { const q = Snd.main('x_gores', to || undefined, { g: .35, dari: R(0, 4), d: Math.min(2.4, d) }); if (q) suara = q; else Snd.noise({ f: R(2400, 3800), q: 1.4, d: .24, g: .26, to: to || undefined }); } else if (r) { d = r.d; if (!o.lapis) suara = r; } else if (!o.bisu) Snd.voice(t, o.nada || (s && s.nada) || 135, to || undefined, { g: .3, whisper: o.bisik, breath: .2 }); if (s && s.k) s.bicara = now + d - .1; if (o.teks !== false) { say(o.teks || t, d + .7); if (o.tulis) $('#cap').classList.add('tulis'); } return d + .4;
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
  P.cr += ((G.jongkok ? 1 : 0) - P.cr) * Math.min(1, dt * 9); const lari = !G.jongkok && (keys.ShiftLeft || keys.ShiftRight) && o.lari !== false, x = P.x, z = P.z, l = walkInput(laju(), lari ? 3.62 : 0); Geo.collide(P, .27);
  const d = dist(x, z, P.x, P.z); P.gerak = d / dt; P.jejak = (P.jejak || 0) + d; P.kaki = (P.kaki || 0) + d; const langkah = lari ? 1.18 : G.jongkok ? .82 : .8;
  if (P.kaki > langkah) { P.kaki = 0; P.sisi = -(P.sisi || 1); const r = lari ? 11 : G.jongkok ? 1.6 : 5.4; const s = Snd.once(P.x + Math.cos(P.yaw) * .15 * P.sisi, .1, P.z, { ref: 1, send: .3, hrtf: false }, 1); if (!G.jongkok) { Snd.noise({ f: 300, q: .9, d: .1, g: lari ? .75 : .34, to: s }); Snd.noise({ f: 1700, d: .04, g: lari ? .2 : .08, to: s }); Snd.tone({ f: 92, f2: 50, d: .1, g: lari ? .5 : .2, to: s }); } else Snd.noise({ f: 420, d: .08, g: .08, to: s }); if (o.bising) o.bising(P.x, P.z, r, 'langkah'); }
  goy += d * 5.2; P.y += ((1.6 - .62 * P.cr) - P.y) * Math.min(1, dt * 10); return l;
}
const goyang = () => opt.shake ? Math.sin(goy * .76) * .022 * Math.min(1, (P.gerak || 0) / 2) : 0;
function pakai(l, minC) { sas = l.length ? aim(l, minC) : null; if (!sas) { prompt(''); return; } prompt(sas.t, sas.bar ? sas.bar() : 0); if (sas.tahan) { if (keys.KeyE) sas.tahan(dt); else if (sas.lepas) sas.lepas(dt); } }
/* pintu */
function pintuList(L, malam) { for (const d of W.doors) if (d.leaf && !d.gerbang) L.push({ x: d.x, y: P.cr > .5 ? .95 : 1.2, z: d.z, r: 1.65, c: d.open ? .9 : .78, t: d.open ? 'Tutup pintu' : 'Buka pintu', f: () => buka(d, !d.open, malam) }); }
function buka(d, on, malam) { if (!on && dist(d.x, d.z, P.x, P.z) < .5) { say('Aku berdiri di jalurnya.', 1.6); return; } d.open = on; const s = Snd.once(d.x, 1.1, d.z, { ref: 1.6 }, 3); if (P.cr > .5) { Snd.noise({ f: 260, d: .12, g: .3, to: s }); Snd.fx.click(); if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(14, { dur: 28, w: .18, s: .06 }); } else { Snd.fx.creak(s); Snd.noise({ f: 200, d: .2, g: .8, t: on ? .1 : .32, to: s }); if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(24, { dur: 52, w: .26, s: .22 }); } if (malam) malam(d.x, d.z, P.cr > .5 ? 2.4 : 9, 'pintu'); }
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
function tombolLayar() {
  const m = G.fase === 'malam', h = m && N.hid, a = sas && sas.t.replace(/^Tahan: /, '').split(' ')[0];
  Kendali.tampil(
    { KeyE: h ? 'Keluar' : a ? a[0].toUpperCase() + a.slice(1) : seq ? 'Lanjut' : '', Space: !!h, KeyC: !h, KeyF: m && !h, KeyJ: !seq, KeyP: true },
    { KeyC: !!G.jongkok, KeyF: m && !h && !!N.senter }
  );
}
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
  const w = { ...G.diri }, ada = G.diri, selip = lintasArsip().map(t => `<p class="slip">${aman(t)}</p>`).join('');
  read(`<canvas id="bkD" width="600" height="420" style="float:none;width:100%;margin:0 0 12px"></canvas>${ada ? '<canvas id="bkM" width="400" height="500"></canvas>' : ''}${isi}${G.berkas.length ? `<p class="tg">Berkas pegawai lama: ${G.berkas.map(i => Cerita.BERKAS[i - 1].n + ' (' + Cerita.BERKAS[i - 1].th + ')').join(', ')}</p>` : ''}${selip}<small>Tekan E atau J untuk menutup</small>`);
  denah($('#bkD'), tanda); if (ada) { const g = $('#bkM').getContext('2d'); g.fillStyle = '#efe8d2'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, w, { hapus: G.hilang }); }
}
function bacaBerkas(i) { const b = Cerita.BERKAS[i - 1]; read(`<canvas id="bkF" width="400" height="500"></canvas><h3>${b.n}</h3><p class="tg">Juru gambar, masuk ${b.th}. Keterangan: tidak kembali.</p><p class="tl">${b.t}</p><small>Berkas pegawai ${G.berkas.length} dari 4. Tekan E untuk menutup</small>`); const g = $('#bkF').getContext('2d'); g.fillStyle = '#b59d72'; g.fillRect(0, 0, 400, 500); Wajah.gambar(g, Cerita.KASUS[b.w].w); Wajah.gambar(g, Cerita.KASUS[b.w].w); }

/* ---------- wajah di layar penuh: hanya untuk saat tertangkap dan beberapa kejutan ---------- */
let lompat = null;
function kejut(w, o = {}) { $('#hud').classList.add('sepi'); const mk = m => { const c = Wajah.kanvas(560, 700), g = c.getContext('2d'); g.scale(1.4, 1.4); Wajah.gambar(g, m, { isi: '#dcd3bb', coret: o.coret, hapus: o.hapus, seed: 2 }); Wajah.gambar(g, m, { coret: o.coret, hapus: o.hapus, seed: 3 }); return c; }; const lb = { ...w, mulut: 5, mata: w.mata === 0 ? 3 : 1 }; lompat = { t: 0, d: o.d || (opt.soft ? 1.5 : .95), a: mk(w), b: mk(o.hapus ? w : lb), done: o.done, pelan: opt.soft || o.pelan }; if (opt.soft || o.pelan) { Snd.fx.drop(); Snd.main('x_selip', undefined, { g: .5 }); if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(28, { dur: 70, w: .22, s: .16 }); } else { Snd.main('x_jerit', undefined, { g: .85 }) || Snd.fx.scream(1); Snd.tone({ f: 70, f2: 26, d: 1, g: .9 }); if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar([70, 40, 120], { dur: 240, w: .78, s: .92 }); } }
function lukisKejut() {
  const l = lompat, g = Tinta.g, W2 = Tinta.W, H2 = Tinta.H; l.t += dt; const u = l.t / l.d; g.save(); g.fillStyle = `rgba(4,4,5,${Math.min(1, u * (l.pelan ? 1.6 : 9))})`; g.fillRect(0, 0, W2, H2); const s = l.pelan ? .95 + u * .25 : u < .16 ? .5 + u * 4.4 : 1.2 + (u - .16) * 1.1, h = H2 * 1.12 * s, w = h * .8, j = l.pelan || !opt.shake ? 0 : 14 * W2 / 1280, im = u < .2 || l.pelan ? l.a : l.b; g.globalAlpha = l.pelan ? Math.min(1, u * 2.4) * (u > .75 ? (1 - u) * 4 : 1) : 1; g.translate(W2 / 2 + R(-j, j), H2 * .53 + R(-j, j)); g.rotate(l.pelan || !opt.shake ? 0 : R(-.02, .02)); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); if (l.t >= l.d) { lompat = null; $('#hud').classList.remove('sepi'); if (l.done) l.done(); }
}

/* ---------- akhir ---------- */
function poster(c, w, o = {}) {
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  const bg = g.createRadialGradient(300, 320, 40, 300, 375, 490);
  bg.addColorStop(0, '#e3dac0'); bg.addColorStop(.68, '#d8ceb0'); bg.addColorStop(1, '#c3b590');
  g.fillStyle = bg; g.fillRect(0, 0, 600, 750);
  /* serat kertas arsip, patina lipatan tipis, dan tepi map lama */
  for (let i = 0; i < 2800; i++) { g.fillStyle = `rgba(80,60,30,${R(.02, .085)})`; g.fillRect(R(0, 600), R(0, 750), R(1, 4), 1); }
  g.fillStyle = 'rgba(56,42,24,.06)'; g.fillRect(0, 374, 600, 2);
  g.fillStyle = 'rgba(255,250,235,.16)'; g.fillRect(0, 376, 600, 1.5);
  g.strokeStyle = 'rgba(35,31,26,.22)'; g.lineWidth = 2; g.strokeRect(20, 20, 560, 710);
  g.fillStyle = '#8c2318'; g.textAlign = 'center'; g.font = '700 82px Georgia'; g.fillText(o.judul || 'DICARI', 300, 96, 510);
  g.fillStyle = '#231f1a'; g.fillRect(42, 114, 516, 3); g.fillRect(42, 120, 516, 1);
  g.save(); g.translate(92, 122); g.scale(1.04, 1.04); if (w) { Wajah.gambar(g, w, { hapus: o.hapus }); Wajah.gambar(g, w, { hapus: o.hapus }); } g.restore();
  g.fillRect(42, 650, 516, 2); g.font = '20px "Courier New"'; g.fillText(o.b1 || 'Pos Penyidik Wanakerta, November 1994', 300, 684); g.font = '18px "Courier New"'; g.fillText(o.b2 || '', 300, 714);
}
function unduhKanvas(cv, nama, btn) {
  const asli = btn ? btn.textContent : '';
  const ok = () => { if (!btn) return; btn.textContent = 'Poster tersimpan'; setTimeout(() => { btn.textContent = asli; }, 1800); };
  const unduh = url => { const a = document.createElement('a'); a.download = nama; a.href = url; document.body.append(a); a.click(); a.remove(); ok(); };
  if (cv.toBlob) cv.toBlob(b => { if (b) { const u = URL.createObjectURL(b); unduh(u); setTimeout(() => URL.revokeObjectURL(u), 4000); } else unduh(cv.toDataURL('image/png')); }, 'image/png');
  else unduh(cv.toDataURL('image/png'));
}
function akhir(id, o = {}) {
  const a = Cerita.AKHIR[id], n = o.n || '', isi = t => t.replace(/\{n\}/g, n), ml = mutLabel(mut());
  mode = 'akhir'; Layar.gelap(); keys = {}; Kendali.lepas(); Kantor.vm(null); ob(''); E.setAtt(1, 0); Snd.setRoom('kantor'); if (document.pointerLockElement) document.exitPointerLock(); $('#hud').classList.remove('on'); show('#akhir', true); $('#akhir h2').textContent = a.j; $('#akT').innerHTML = a.t.map(t => `<p>${isi(t)}</p>`).join(''); const l = rekor(); if (id !== 'habis' && !l.includes(id)) { l.push(id); store.set('tamat', l); } if (id !== 'habis' && G.diri) store.set('diri', G.diri);
  const wP = o.w === undefined ? G.diri : o.w, b2 = o.b2 || a.j, b1 = o.b1 || 'Pos Penyidik Wanakerta, November 1994';
  const gal = store.get('galeri', []).filter(q => q && q.id !== id);
  gal.unshift({ id, judul: o.judul || 'DICARI', b1, b2, w: wP, hapus: o.hapus || null, akhir: a.j, mut: ml });
  store.set('galeri', gal.slice(0, 8));
  store.set('lastQuit', { akhir: id, judul: a.j, waktu: Date.now() });
  $('#akS').textContent = `${isi(a.k)} Tertangkap ${G.mati} kali, ${G.nHapus} bagian dihapus, ${G.berkas.length} dari 4 berkas ditemukan.${ml.length ? ' Tantangan: ' + ml.join(', ') + '.' : ''} ` + (id === 'habis' ? 'Belum berakhir: malam ini bisa diulang.' : `Kamu sudah melihat ${l.length} dari 5 akhir.` + (l.length < 5 ? ' Apa yang kamu gambar di kertas kelima menentukan akhirnya.' : '')); { const s = store.get('save', null); if (s) { if (id === 'habis') { for (const k of Object.keys(s.hilang).slice(0, 2)) delete s.hilang[k]; } else { s.hari = 5; s.fase = 'pagi'; s.kasus = s.kasus.slice(0, 4); s.pilih = null; const q = s.kasus[3] && s.kasus[3].hapus; s.hapus = q ? Object.keys(q)[0] : null; } store.set('save', s); } } $('#bUlang').hidden = false; $('#bUlang').textContent = id === 'habis' ? 'Ulangi malam ini' : 'Kembali ke hari Jumat'; poster($('#akhir canvas'), wP, { hapus: o.hapus, judul: o.judul, b1, b2: ml.length && b2 !== ml[0] ? `${b2} · ${ml[0]}` : b2 }); Suasana.diam(); Snd.gong(55, .2); H.akhirId = id;
}

/* ---------- lapisan bunyi ruangan ---------- */
const Suasana = (() => {
  let hujan = null, dengung = null, ada = false; const L = {};
  function siap() { if (!L.drone) for (const k of ['drone', 'fear', 'hum', 'wind', 'breath', 'rain']) L[k] = Snd.loop(k); if (!ada && Snd.ada('x_hujan')) { ada = true; hujan = Snd.main('x_hujan', Snd.amb, { loop: true, g: 0 }); dengung = Snd.main('x_dengung', Snd.amb, { loop: true, g: 0 }); } }
  const s = (k, v, t) => L[k] && L[k].set(v, t);
  const kering = () => G && G.hari === 5 ? 0 : 1; // hujan berhenti di hari Jumat
  return {
    siap, siang(gelap = 0) { siap(); s('hum', .34, 1); s('rain', (ada ? .05 : .4) * kering(), 1); s('drone', .05 + gelap * .05, 2); s('fear', 0, .5); s('breath', 0, .3); s('wind', .05, 1); if (hujan) hujan.gain(.34 * kering(), .6); if (dengung) dengung.gain(gelap * .16, 1.5); }, malam(k = 0) { siap(); s('hum', 0, .1); s('rain', (ada ? .04 : .3) * kering(), 1); s('wind', .14, 1); s('drone', .07 + k * .11, 1.5); if (hujan) hujan.gain((.2 - k * .12) * kering(), 1); if (dengung) dengung.gain(.07 + k * .26, 1.4); }, takut(v) { s('fear', v, .5); }, napas(v) { s('breath', v, .3); }, diam() { for (const k in L) s(k, 0, .8); if (hujan) hujan.gain(.12, 1); if (dengung) dengung.gain(0, 1); }
  };
})();

/* ---------- sambungan ke kerangka ---------- */
let LAT = null, mulaiId = 0;
H.quit = () => {
  if (!G || mode === 'akhir' || mode === 'menu') return;
  store.set('lastQuit', { hari: G.hari, fase: G.fase, ruang: kosongRuang(), waktu: Date.now(), mati: G.mati });
};
H.galeri = () => {
  const gr = $('#galGrid'), infoEl = $('#galInfo'); if (!gr) return;
  gr.innerHTML = '';
  const items = [], dr = store.get('diri', null), gal = store.get('galeri', []), r = rekor();
  if (dr) items.push({ id: 'diri', judul: 'PEGAWAI', b1: 'Pos Penyidik Wanakerta, 1994', b2: 'Potret Diri', w: dr, hapus: null, akhir: 'Sketsa Pegawai (Kamu)', mut: [] });
  for (const g of gal) if (g) items.push(g);
  if (infoEl) infoEl.textContent = items.length ? `Sketsa tersimpan (${r.length} dari 5 akhir utama terbuka). Ketuk gambar untuk memperbesar.` : 'Belum ada sketsa tersimpan. Selesaikan satu malam akhir untuk mengisi galeri.';
  for (const it of items) {
    const card = document.createElement('div'); card.className = 'galCard';
    const cv = document.createElement('canvas'); cv.width = 600; cv.height = 750;
    poster(cv, it.w, { hapus: it.hapus, judul: it.judul, b1: it.b1, b2: it.b2 });
    cv.onclick = () => card.classList.toggle('besar');
    const b = document.createElement('b'); b.textContent = it.akhir || it.b2 || it.judul;
    const sm = document.createElement('small'); sm.textContent = it.mut && it.mut.length ? 'Tantangan: ' + it.mut.join(', ') : (it.b2 || '');
    const dl = document.createElement('button'); dl.className = 'dl'; dl.textContent = 'Simpan poster';
    dl.onclick = () => unduhKanvas(cv, 'sketsa-klasik-' + (it.id || 'sketsa') + '.png', dl);
    card.append(cv, b, sm, dl); gr.append(card);
  }
};
H.menu = () => {
  mulaiId++; seq = null; lompat = null; Malam.bersih(); Kantor.vm(null); E.setAtt(1, 0); Snd.setRoom('kantor');
  $('#hud').classList.remove('sepi'); document.body.classList.remove('cer'); kabur = kaburKe = 1; Suasana.diam(); info(''); milik(null); Kertas.tutup(); mode = 'menu'; $('#buta').style.opacity = 0; $('#celah').className = ''; $('#nap').style.opacity = 0; Snd.budek(0); Sosok.buang();
  const r = rekor(), lq = store.get('lastQuit', null), dr = store.get('diri', null), gal = store.get('galeri', []);
  if ($('#bGal')) $('#bGal').hidden = !(dr || gal.length > 0);
  let memTxt = '';
  if (lq && !lq.akhir && lq.hari) {
    memTxt = lq.fase === 'malam'
      ? `Terakhir kamu menutup berkas pada Malam ${Cerita.KE[(lq.hari || 1) - 1]}${lq.ruang ? ' di ' + lq.ruang.toLowerCase() : ''}. Goresannya masih menunggu.`
      : `Terakhir kamu meninggalkan pos pada hari ${Cerita.HARI[(lq.hari || 1) - 1]}. Kertasmu masih terbuka di meja.`;
  } else if (r.length >= 5) memTxt = 'Semua berkas utama sudah terbuka, namun kursi juru gambar selalu kembali kosong.';
  else if (r.length >= 3) memTxt = 'Wajah-wajah di papan terasa makin mirip setiap kali kamu kembali.';
  else if (r.length >= 1) memTxt = 'Papan ruang gambar masih menyimpan bekas paku dari kunjunganmu sebelumnya.';
  else if (lq && lq.akhir === 'habis') memTxt = 'Di meja ruang gambar masih ada remah penghapus dari malam kemarin.';
  if ($('#mem')) $('#mem').textContent = memTxt;
  $('#rec').textContent = r.length ? `Akhir yang sudah kamu lihat: ${r.map(k => Cerita.AKHIR[k].j).join(', ')}.` : ''; latarSiap();
};
function latarSiap() { G = null; Kantor.kosongkan(); Kantor.lepas(); World.setSiang(false); tutupSemua(); const dr = rekor().length && store.get('diri', null); LAT = { t: 0, w: dr || { kepala: 4, rambut: 2, mata: 3, hidung: 4, mulut: 3, telinga: 0, tanda: 0 }, a: 0 }; Rupa.atur(LAT.w, { jadi: .6 }); Kantor.buangLembar(); for (let i = 0; i < 4; i++) Kantor.setLembar(i, Cerita.KASUS[i].w); }
/* latar menu: ruang gambar di malam hari, dan sesuatu duduk di kursi saksi (halus < 0.5 Hz, 0 WebGL) */
function latar() {
  LAT.t += dt; const t = LAT.t, gK = opt.shake ? (opt.soft ? .45 : 1) : 0;
  Object.assign(P, { x: -6.15 + Math.sin(t * .11) * .24 * gK, y: 1.42, z: .1 + Math.sin(t * .07) * .18 * gK, yaw: -1.95 + Math.sin(t * .09) * .055 * gK, pitch: -.06 });
  const dip = Math.max(0, Math.sin(t * .42) - .84) / .16;
  const l = opt.soft ? (.96 - dip * .14) : (1 - dip * dip * .48);
  Kantor.gambar({ senter: 1.05 * l, hujan: true, fov: 62 }); const k = clamp((t - 3) / 9, 0, 1); Kantor.rusuk([{ x: -10, z: 1.6, r: 3 + k * 3, k: k * .8 }], 1); Rupa.tampil(-10.25, 1.95, 1.75, 'diam', t * 2.4 % 3, .3 * l * k, { al: k });
}
H.start = cont => {
  const sesi = ++mulaiId;
  const s = cont && store.get('save', null); G = Object.assign(baru(), s || {});
  if (!s) G.mut = { satu: !!opt.mutSatu, redup: !!opt.mutRedup, panjang: !!opt.mutPanjang };
  if (!G.kebiasaan) G.kebiasaan = { sembunyi: {}, lari: 0 };
  if (!G.mut) G.mut = { satu: false, redup: false, panjang: false };
  seq = null; lompat = null; sas = null; kabur = 0; kaburKe = 1; G.jongkok = false; P.cr = 0; Kertas.tutup(); Kantor.vm(null); ob(''); document.body.classList.remove('cer'); $('#celah').className = ''; Kantor.kosongkan(); Kantor.lepas(); $('#rec').textContent = ''; if ($('#mem')) $('#mem').textContent = '';
  const isi = () => { Suasana.siap(); if (!s) store.del('save'); if (G.fase === 'malam') Malam.mulai(true); else if (G.fase === 'prolog') Siang.prolog(); else Siang.pagi(true); };
  mode = 'card'; deck = { list: [['', 'Pos Penyidik Wanakerta', 9]], i: 0, t: 1e9, a: 0, kunci: true, done() { } }; $('#card h2').textContent = ''; $('#card p').textContent = 'Meruncingkan pensil...'; const sm = $('#card small'); if (sm) sm.textContent = ''; show('#card', true); $('#card').classList.remove('gbr');
  Promise.all([Snd.paket('efek'), Snd.paket('orang')].map(p => Promise.race([p, new Promise(r => setTimeout(r, 6000))]))).then(() => { if (sesi !== mulaiId || !G) return; if (mode === 'pause') was = 'play'; else mode = 'play'; deck = null; show('#card', false); isi(); });
};
H.blur = () => { Kertas.lepas(); Kantor.vm(null); };
H.redraw = () => {
  const d0 = dt; dt = 0;
  try {
    if (!G) { Kantor.redraw(); }
    else if (G.fase === 'malam') Malam.render();
    else Siang.render();
  } finally { dt = d0; }
};
H.arsipExtra = () => {
  if (!G) return '';
  const ml = mutLabel(mut()), selip = lintasArsip().map(t => `<p class="slip">${aman(t)}</p>`).join('');
  let out = `<h3>Kasus Berjalan</h3><p><b>${Cerita.HARI[G.hari - 1]}, ${Cerita.TGL[G.hari - 1]} November 1994</b> &mdash; ${G.fase === 'malam' ? 'Malam ' + Cerita.KE[G.hari - 1] : G.fase === 'prolog' ? 'Hari pertama di pos' : 'Siang hari'}${ml.length ? `<br>Mode Tantangan: <b>${aman(ml.join(', '))}</b>` : ''}</p>${selip}`;
  if (G.berkas.length) {
    out += '<h3>Berkas Pegawai Lama</h3>' + G.berkas.map(i => { const b = Cerita.BERKAS[i - 1]; return `<p><b>${aman(b.n)} (${aman(b.th)})</b><br>${aman(b.t)}</p>`; }).join('');
  }
  return out;
};
H.key = k => {
  if (!G) return; if (mode === 'gambar') { if (seq && (k === 'KeyE' || k === 'Space' || k === 'Enter')) { lewati(); return; } Kertas.key(k); return; }
  if (seq && seq.kunci !== false && (k === 'KeyE' || k === 'Space' || k === 'Mouse0' || k === 'Enter') && lewati()) return; const F = G.fase === 'malam' ? Malam : Siang; if (F.key && F.key(k)) return;
  if (k === 'KeyC') { G.jongkok = !G.jongkok; } else if (k === 'KeyJ' || k === 'Tab') F.buku(); else if (k === 'KeyE' || k === 'Mouse0') { if (sas && sas.f) sas.f(); }
};
H.up = k => { if (G && G.fase === 'malam' && Malam.up) Malam.up(k); };
H.readClose = () => { if (G && G.fase === 'malam') { if (Malam.tutupBaca) Malam.tutupBaca(); if (N.obOn) { N.obAksi = 1; if (!N.obSenter) ob('[F] Senter · dengarkan langkah & pintu'); } } lock(); };
H.frame = () => {
  if (mode === 'menu') return latar(); if (!G) return; G.lama += dt; $('#klik').style.display = mode === 'play' && !locked && !lompat && !Kendali.sentuh && !seq ? 'block' : 'none';
  if (Kendali.sentuh && mode === 'play') tombolLayar();
  kabur += clamp(kaburKe - kabur, -dt * gelap.v, dt * gelap.v); if (seq && now >= seq.t) maju(); if (!G || mode === 'akhir' || mode === 'card') return; ayunPintu(); (G.fase === 'malam' ? Malam : Siang).frame(); if (mode === 'akhir' || mode === 'card' || !G) return; if (lompat) lukisKejut(); Kertas.tick(); Snd.listen(cam);
};

Art.make(); World.build(); W = World.S; Tinta.init($('#ov')); Kantor.siap(); Kertas.siap();
/* rasa goresan pensil arang siang hari di kanvas kertas (#kr) — pasif tanpa mengganggu kertas.js */
(() => {
  const kr = $('#kr'); if (!kr) return;
  let aktif = false, px = 0, py = 0, lastT = 0;
  kr.addEventListener('pointerdown', e => { if (mode !== 'gambar') return; aktif = true; px = e.clientX; py = e.clientY; }, { passive: true });
  kr.addEventListener('pointermove', e => {
    if (!aktif || mode !== 'gambar') return;
    const d = Math.hypot(e.clientX - px, e.clientY - py), t = performance.now();
    if (d < 22 || t - lastT < 115) return;
    px = e.clientX; py = e.clientY; lastT = t;
    const p = clamp((e.pressure && e.pressure > 0 ? e.pressure : .5) + clamp(d / 180, 0, .4), .2, 1);
    if (typeof Kendali !== 'undefined' && Kendali.getar) Kendali.getar(8, { dur: 18, w: .09 + p * .12, s: .02 });
  }, { passive: true });
  const stop = () => { aktif = false; };
  kr.addEventListener('pointerup', stop, { passive: true });
  kr.addEventListener('pointercancel', stop, { passive: true });
  addEventListener('blur', stop);
})();
$('#bPoster').onclick = () => unduhKanvas($('#akhir canvas'), 'sketsa-klasik-' + (H.akhirId || 'akhir') + '.png', $('#bPoster'));
$('#bMenu').onclick = () => { toMenu(); }; $('#bUlang').onclick = () => { show('#akhir', false); const s = store.get('save', null); if (!s) return toMenu(); begin(true); };
boot();
