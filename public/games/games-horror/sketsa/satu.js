'use strict';
/* Satu Malam: satu wajah, satu malam, di luar cerita. Wajahnya ditentukan kode tujuh angka yang bisa dikirim ke teman.
   Kode hanya memuat pilihan tujuh bentuk dan jenis malamnya. Simpanan cerita tidak pernah disentuh. */
const Satu = (() => {
  const BG = Wajah.BAGIAN, JN = BG.map(b => Wajah.NAMA[b].length), M = JN.reduce((a, b) => a * b, 1) * 3, A = 617353, B0 = 271828;
  let mau = null, usai = null;
  const balik = (() => { let [a, m, x, y] = [A % M, M, 1, 0]; while (a > 1) { const q = Math.floor(a / m); [a, m] = [m, a % m];[x, y] = [y, x - q * y]; } return ((x % M) + M) % M; })();
  const cek = v => [...String(v)].reduce((s, c, i) => s + (i + 1) * +c, 0) % 8, rapi = n => { const s = String(n).padStart(7, '0'); return s.slice(0, 3) + '-' + s.slice(3); };

  /* wajah dan jenis malam (0..2) menjadi kode, dan sebaliknya; kode yang salah ketik menghasilkan null */
  function keKode(w, j) { let v = j; BG.forEach((b, i) => { v = v * JN[i] + w[b]; }); const a = (v * A + B0) % M; return rapi(a * 8 + cek(a)); }
  function dariKode(t) {
    const s = String(t).replace(/[\s-]/g, ''); if (!/^\d{7}$/.test(s)) return null; const n = +s, a = Math.floor(n / 8); if (a >= M || cek(a) !== n % 8) return null;
    let v = ((a - B0 % M + M) % M) * balik % M; const w = {}; for (let i = BG.length - 1; i >= 0; i--) { w[BG[i]] = v % JN[i]; v = Math.floor(v / JN[i]); } return { w, j: v, kode: rapi(n) };
  }
  const jenisDari = w => BG.reduce((s, b, i) => s + w[b] * (i + 2), 0) % 3;
  const acak = f => { const w = {}; BG.forEach((b, i) => { w[b] = Math.floor(f() * JN[i]); }); return dariKode(keKode(w, Math.floor(f() * 3))); };
  /* wajah hari ini sama untuk semua orang di tanggal yang sama, tanpa perlu server */
  function harian() { const d = new Date(), t = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); let s = t; return Object.assign(acak(() => { s = (s * 48271 + 12345) % 2147483647; return s / 2147483647; }), { hari: t }); }

  /* ---------- memulai ---------- */
  function mulai(q) { mau = q; usai = null; begin(false); }
  function ambil() { const q = mau; mau = null; return q; }
  function siapG(q) {
    const h = q.j + 2, K = Cerita.KASUS, dr = store.get('diri', null), w = dr || { kepala: 1, rambut: 1, mata: 2, hidung: 1, mulut: 1, telinga: 1, tanda: 0 };
    return { satu: { w: q.w, kode: q.kode, hari: q.hari || 0, kiriman: !!q.kiriman }, hari: h, fase: 'pagi', diri: w, berkas: [1, 2, 3, 4], kasus: Array.from({ length: h - 1 }, (_, i) => ({ w: { ...K[i].w }, indra: { mata: true, telinga: true, hidung: true, mulut: true }, ok: true, benar: 4, tepat: 7, sisa: 1 })) };
  }

  /* ---------- selesai ---------- */
  const sama = (a, b) => !!a && !!b && BG.every(k => a[k] === b[k]);
  function selesai(menang) {
    const s = G.satu, k = G.kasus[G.hari - 1], sah = menang && k.ok, L = store.get('satu', {}), lama = L[s.kode], mnt = Math.max(1, Math.round(G.lama / 60)), kenal = sama(s.w, store.get('diri', null));
    if (sah && (!lama || G.mati < lama.mati)) { L[s.kode] = { mati: G.mati, dif: opt.dif }; const ks = Object.keys(L); while (ks.length > 60) delete L[ks.shift()]; store.set('satu', L); } if (sah && s.hari) store.set('harian', s.hari);
    mode = 'akhir'; Kendali.lepas(); Kendali.gelap(); if (document.pointerLockElement) document.exitPointerLock(); $('#hud').classList.remove('on'); show('#akhir', true); $('#buta').style.opacity = 0; Snd.budek(0);
    $('#akhir h2').textContent = sah ? 'Fajar' : menang ? 'Fajar, Salah Orang' : 'Digambar Habis';
    const T = sah ? ['Kertasnya kembali ke papan, dan garisnya diam.', kenal ? 'Baru sekarang kamu melihatnya di cahaya pagi. Itu wajahmu.' : s.kiriman ? 'Siapa pun yang mengirim kode itu, ia pernah melihat wajah ini.' : 'Mbah Sumi meraba gambarmu sekali lagi. “Ya,” katanya. “Itu dia.”'] : menang ? ['Mbah Sumi meraba gambarmu, lalu menggeleng.', 'Yang tergantung di papan pagi ini bukan wajah itu. Jadi ia masih di luar.'] : ['Ia sudah punya semuanya: matamu, telingamu, hidungmu, mulutmu.', 'Pagi harinya, kertas di papan bergambar kamu.'];
    $('#akT').innerHTML = T.map(t => `<p>${t}</p>`).join(''); const D = ['Santai', 'Biasa', 'Kelam'][opt.dif];
    const mutTxt = typeof mutLabel === 'function' && mutLabel() ? ` [${mutLabel()}]` : '';
    $('#akS').textContent = `Kode wajah ${s.kode}.${mutTxt} ${D}, ${mnt} menit, tertangkap ${G.mati} kali, gambarmu cocok ${k.tepat} dari 7 bagian.` + (lama && sah ? ` Catatan terbaikmu: tertangkap ${Math.min(lama.mati, G.mati)} kali.` : sah ? '' : ' Malam ini baru sah kalau minimal 5 bagian cocok dan kamu bertahan sampai fajar.');
    usai = { q: { ...dariKode(s.kode), hari: s.hari, kiriman: s.kiriman }, teks: `Sketsa, wajah ${s.kode}. ` + (sah ? `Aku bertahan sampai fajar, tertangkap ${G.mati} kali (${D}). ` : 'Aku tidak sampai fajar. ') + 'Coba kamu yang menggambar.' + tautan(s.kode) };
    $('#bUlang').hidden = false; $('#bUlang').textContent = 'Ulangi wajah ini'; $('#bSalin').hidden = false; $('#bSalin').textContent = 'Salin kode untuk teman'; $('#bLain').hidden = false; H.akhirId = 'wajah-' + s.kode;
    const b2 = sah ? (G.mati ? `Sampai fajar, tertangkap ${G.mati} kali` : 'Sampai fajar, tidak pernah tertangkap') : menang ? 'Salah gambar' : 'Digambar habis';
    poster($('#akhir canvas'), s.w, { judul: 'SKETSA', b1: 'Kode wajah ' + s.kode, b2 });
    if (typeof simpanGaleri === 'function') simpanGaleri({ kasus: 'Satu Malam · ' + s.kode, w: s.w, hapus: null, akhir: sah ? 'Fajar' : menang ? 'Salah Orang' : 'Digambar Habis', judul: 'SKETSA', b1: 'Kode wajah ' + s.kode, b2, kode: s.kode });
    Suasana.diam(); Snd.gong(sah ? 82 : 55, .2);
  }
  const tautan = k => /^https?:$/.test(location.protocol) ? ` ${location.href.split('#')[0]}#wajah=${k.replace('-', '')}` : '';
  /* menyalin teks; di halaman yang dibuka langsung dari folder, cara lama masih dipakai */
  function salin(t, btn) {
    const ok = () => { const a = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = 'Tersalin'; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = a; }, 1600); }, lama = () => { const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; document.body.append(e); e.select(); let b = false; try { b = document.execCommand('copy'); } catch (_) { } e.remove(); if (b) ok(); else prompt2(btn, t); };
    if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(t).then(ok, lama); else lama();
  }
  const prompt2 = (btn, t) => { let i = btn.nextElementSibling; if (!i || !i.classList.contains('salinan')) { i = document.createElement('input'); i.className = 'salinan'; i.readOnly = true; i.setAttribute('aria-label', 'Teks untuk disalin'); btn.after(i); } i.value = t; i.focus(); i.select(); };

  /* ---------- panel di menu ---------- */
  function siap() {
    const inp = $('#kodeW'), ket = $('#kodeT'), baca = () => dariKode(inp.value);
    const tulis = () => { const q = baca(), n = inp.value.replace(/\D/g, '').length; $('#bKode').disabled = !q; const c = q && store.get('satu', {})[q.kode]; ket.textContent = q ? (c ? `Wajah ini pernah kamu selesaikan, tertangkap ${c.mati} kali.` : 'Kodenya sah.') : n >= 7 ? 'Kode itu tidak dikenal. Periksa lagi angkanya.' : ''; };
    inp.oninput = tulis; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && baca()) $('#bKode').click(); }; inp.onkeyup = e => e.stopPropagation();
    const buka = () => { const h = harian(); $('#bHari').textContent = 'Wajah hari ini' + (store.get('harian', 0) === h.hari ? ' (selesai)' : ''); $('#bWajahku').hidden = !store.get('diri', null); tulis(); tab('pSatu'); };
    $('#bSatu').onclick = buka; $('#bBalik').onclick = () => tab('pMain'); $('#bHari').onclick = () => mulai(harian()); $('#bAcak').onclick = () => mulai(acak(Math.random)); $('#bKode').onclick = () => { const q = baca(); if (q) mulai({ ...q, kiriman: true }); };
    $('#bWajahku').onclick = e => { const w = store.get('diri', null); if (!w) return; const k = keKode(w, jenisDari(w)); salin(`Sketsa, wajah ${k}. Gambar wajah ini kalau berani.` + tautan(k), e.target); ket.textContent = `Kode wajahmu ${k}. Temanmu akan dikejar olehnya. Kode ini cuma pilihan bentuk, bukan foto.`; };
    $('#bSalin').onclick = e => { if (usai) salin(usai.teks, e.target); }; $('#bLain').onclick = () => { show('#akhir', false); mulai(acak(Math.random)); };
    const cekHash = () => { const m = /^#wajah=(\d{3}-?\d{4})$/.exec(location.hash); if (m) { const q = dariKode(m[1]); if (q) { inp.value = q.kode; buka(); ket.textContent = 'Seseorang mengirim wajah ini kepadamu.'; } } };
    addEventListener('hashchange', () => { if (mode === 'menu') cekHash(); });
    return cekHash;
  }
  return { keKode, dariKode, jenisDari, salin, tautan, harian, acak, mulai, ambil, siapG, selesai, siap, tutup() { usai = null; document.querySelectorAll('.salinan').forEach(e => e.remove()); $('#bSalin').hidden = $('#bLain').hidden = true; }, lagi() { if (!usai) return false; const q = usai.q; mulai(q); return true; }, get usai() { return usai; } };
})();
