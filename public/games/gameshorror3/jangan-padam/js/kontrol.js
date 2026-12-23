'use strict';
/* tombol layar sentuh untuk JANGAN PADAM; mesinnya di touch.js. Tidak berpengaruh di komputer tanpa layar sentuh. */
Touch.setup({
  warna: '#f2b83c', play: ['play', 'ride', 'surface'], ketuk: ['paper', 'kill'], getar: ['kill'],
  tombol: [
    { t: 'Ambil', key: 'KeyE', aksi: 1, bila: () => { const b = $('prompt').querySelector('b'); return !b || b.textContent === 'E'; }, size: 'big', pos: 'right:94px;bottom:94px', nama: () => /[Tt]ahan|Teruskan/.test($('prompt').textContent) ? 'Tahan' : (/(Ambil|Baca|Naik)/.exec($('prompt').textContent) || ['Pakai'])[0] },
    { t: 'Goyang lampu', key: 'KeyR', pos: 'right:20px;bottom:20px', ada: () => G.st !== 'surface', nyala: () => !P.on_ },
    { t: 'Redup', key: 'KeyF', pos: 'right:94px;bottom:20px', ada: () => G.st !== 'surface', nama: () => P.dim ? 'Terang' : 'Redup', nyala: () => P.on_ && !P.dim },
    { t: 'Jongkok', key: 'KeyC', pos: 'right:168px;bottom:20px', ada: () => G.st === 'play', nyala: () => P.crouch },
    { t: 'Lempar suar', key: 'KeyG', pos: 'right:20px;bottom:94px', ada: () => G.st !== 'surface' && P.flares > 0 },
    { t: 'Bakar suar', key: 'KeyQ', pos: 'right:20px;bottom:168px', ada: () => G.st !== 'surface' && P.flares > 0 },
    { t: 'Peta', key: 'KeyM', size: 'sm', pos: 'top:12px;right:78px', ada: () => G.st === 'play' }
  ],
  teks: [[/M membuka peta\. F meredupkan lampu supaya/, 'Tombol Peta membuka peta. Tombol Redup meredupkan lampu supaya'], [/G melempar, Q membakar di tangan\./, 'Bisa dilempar, bisa dibakar di tangan.'], [/Tahan R\b/, 'Tahan Goyang lampu'], [/Goyangkan dengan R/, 'Tahan Goyang lampu'], [/Redupkan dengan F/, 'Ketuk Redup'], [/Tekan E untuk menyimpan/, 'Ketuk untuk menyimpan'], [/Sensitivitas mouse/, 'Kecepatan menoleh']],
  panduan: ['#how table', '<tr><td>Jempol kiri</td><td>Berjalan. Dorong jauh untuk lari, tetapi api lampu goyah.</td></tr><tr><td>Jempol kanan</td><td>Geser untuk menoleh. Sering-seringlah menoleh.</td></tr><tr><td>Redup / Terang</td><td>Redup jauh lebih hemat.</td></tr><tr><td>Goyang lampu</td><td>Tahan: menyalakan lagi, mengisi karbit</td></tr><tr><td>Suar</td><td>Lempar untuk menerangi jauh, bakar untuk mengusir yang dekat</td></tr>'],
  css: `
body.tk #prompt b{display:none}body.tk #gauge{left:50%;bottom:4px;margin-left:-118px;transform:scale(.72);transform-origin:50% 100%}body.tk #sub{bottom:50px;width:38vw;font-size:14px;line-height:1.35}body.tk #prompt{top:55%}body.tk #obj{left:20px;top:12px;max-width:32vw;font-size:14px}body.tk #room{right:146px;top:18px}
body.tk .scr{overflow:auto}
@media(max-height:520px){body.tk .papan{padding:10px 20px;max-height:98vh;overflow:auto}body.tk .papan canvas.kapur{height:34px}body.tk td,body.tk label{padding:2px 0;font-size:14px}body.tk #title{padding-top:8px;padding-bottom:8px}body.tk #title canvas.kapur{height:auto;width:min(46vw,380px)}body.tk #title .tag,body.tk #title .kecil{margin:5px 0;font-size:13px;line-height:1.35;max-width:62ch}body.tk #dead canvas,body.tk #win canvas{height:26vh;width:auto}body.tk #dead,body.tk #win{gap:4px}body.tk #dead button,body.tk #win button{padding-top:5px;padding-bottom:5px}body.tk #paper div{padding:16px 26px;font-size:15px;line-height:1.38}}`
});
