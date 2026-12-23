'use strict';
/* tombol layar sentuh untuk AIR HITAM; mesinnya di touch.js. Tidak berpengaruh di komputer tanpa layar sentuh. */
Touch.setup({
  warna: '#e0ab1b', play: ['play', 'top'], ketuk: ['paper', 'kill'], getar: ['kill'],
  tombol: [
    { t: 'Ambil', key: 'KeyE', aksi: 1, size: 'big', pos: 'right:112px;bottom:98px', nama: () => /[Tt]ahan|Teruskan/.test($('prompt').textContent) ? 'Tahan' : (/(Ambil|Baca|Buka)/.exec($('prompt').textContent) || ['Pakai'])[0] },
    { t: 'Selam', key: 'Space', size: 'big', pos: 'right:20px;bottom:20px', ada: () => G.st === 'play' && (P.mode !== 'walk' || P.dep > .5) },
    { t: 'Pelan', key: 'KeyC', pos: 'right:112px;bottom:24px', ada: () => G.st === 'play', nyala: () => P.crouch },
    { t: 'Senter', key: 'KeyF', pos: 'right:28px;bottom:112px', nyala: () => P.light },
    { t: 'Lempar kaleng', key: 'KeyG', pos: 'right:28px;bottom:184px', ada: () => G.st === 'play' && P.cans > 0 },
    { t: 'Denah', key: 'KeyM', size: 'sm', pos: 'top:12px;right:78px', ada: () => G.st === 'play' && !P.tower }
  ],
  teks: [[/F untuk senter\. C untuk bergerak pelan\./, 'Tombol Senter untuk cahaya. Tombol Pelan untuk bergerak tanpa suara.'], [/Tahan Spasi untuk menyelam/, 'Tahan Selam untuk menyelam'], [/\bSpasi\b/, 'Selam'], [/F untuk memadamkannya/, 'Ketuk Senter untuk memadamkannya'], [/Matikan dengan F/, 'Matikan lewat tombol Senter'], [/Klik kiri untuk melemparnya ke air/, 'Ketuk Lempar kaleng untuk melemparnya ke air'], [/E untuk menutup/, 'Ketuk untuk menutup'], [/Tab atau M membuka denah/, 'Tombol Denah membuka denah'], [/Kepekaan mouse/, 'Kecepatan menoleh']],
  panduan: ['#keys .keys', '<b>JEMPOL KIRI</b><span>bergerak; dorong jauh untuk cepat, tetapi mengguncang air</span><b>JEMPOL KANAN</b><span>geser untuk menoleh dan mengarahkan saat menyelam</span><b>SELAM</b><span>tahan untuk menyelam, lepas untuk naik</span><b>PELAN</b><span>jongkok, atau berenang tanpa riak</span><b>TAHAN</b><span>memutar katup dan palang</span>'],
  css: `
body.tk #prompt b{display:none}body.tk #obj{right:146px;top:12px;max-width:34vw;font-size:19px}body.tk #obj small{font-size:12px}body.tk #inv{right:auto;left:78px;top:14px;bottom:auto}body.tk #gauge{left:14px;transform-origin:0 50%}body.tk #sub{bottom:16%;max-width:42vw;font-size:15px}body.tk #room{bottom:10px;font-size:16px}body.tk #wave{bottom:6px}
body.tk .scr{overflow:auto}body.tk #tkh{left:calc(74px + env(safe-area-inset-left))}body.tk button{white-space:nowrap}
@media(max-height:520px){body.tk #gauge{transform:scale(.8)}body.tk #title{padding:10px 6vw 12px}body.tk h1{font-size:min(16vw,36vh)}body.tk #title p{font-size:14px;line-height:1.35}body.tk #title .warn{font-size:11.5px}body.tk #title nav{margin-top:8px}body.tk .card h2{font-size:32px;margin-bottom:4px}body.tk .card nav{margin-top:4px}body.tk .card .keys{gap:2px 18px;font-size:14px}body.tk label{padding:1px 0;font-size:14px}body.tk button{font-size:20px;padding:11px 16px 9px}body.tk #paper div{padding:8px 30px 8px 60px;overflow:auto;max-height:96vh;font-size:15px;line-height:22px;background-size:auto}body.tk #paper h3,body.tk #paper small{line-height:22px;margin-top:0}body.tk #dead,body.tk #win{gap:8px;padding:10px 9vw}body.tk #dead h2,body.tk #win h2{font-size:15vh}body.tk #dead p,body.tk #win p{font-size:15px;line-height:1.35}body.tk #dead nav,body.tk #win nav{margin-top:4px}body.tk #wS b{font-size:26px}}`
});
