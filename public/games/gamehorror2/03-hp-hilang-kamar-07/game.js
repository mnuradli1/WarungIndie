/* HP HILANG: KAMAR NO. 7 - Found-Phone Game Engine */
/* ==========================================================================
HP HILANG: KAMAR NO. 7 — Complete Found-Phone Horror Engine (Pure Vanilla JS)
========================================================================== */
(function () {
'use strict';
const SAVE_KEY = 'hp_hilang_k07_v1';
const CORRECT_PIN = '0207';
const PADLOCK_CODE = '4107';
const AUDIO = window.HorrorAudio;
const FX = window.HorrorFX || null;
var proAudio = window.HorrorAudioPro ? window.HorrorAudioPro.create('kosan') : null;
if (AUDIO && typeof AUDIO.attachPro === 'function' && proAudio) {
AUDIO.attachPro(proAudio);
}
const darkAdapt = FX ? FX.createDarkAdaptation() : null;
const peripheral = FX ? FX.createPeripheralController() : null;
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DIR_LABELS = [
'KIRI • JENDELA BELAKANG',
'TENGAH • PINTU KAMAR',
'KANAN • CERMIN & LEMARI'
];
const DIR_PANS = [-0.85, 0, 0.85];
const DIR_HRTF_X = [-1.25, 0, 1.25];
let falseCueTimer = 15 + Math.random() * 10;
const state = {
started: false,
unlocked: false,
ended: false,
activeView: 'lock',
activeChatId: null,
activePhotoId: null,
battery: 68,
sanity: 100,
startTimeMs: 0,
elapsedSec: 0,
pinInput: '',
padlockInput: '',
padlockUnlocked: false,
clues: {
chat: false,
gallery: false,
voice: false
},
foundDigits: [null, null, null, null], // [4, 1, 0, 7]
repelled: 0,
callTriggered: false,
call2Triggered: false,
callType: 'raka',
callActive: false,
callConnected: false,
notesRead: false,
corruptNoteUnlocked: false,
camDir: 1, // 0 left, 1 center, 2 right
flashCooldown: 0,
flashRevealTimer: 0,
flashBurnTimer: 0,
flashBurnHit: false,
flashBurnGhostType: 'kuntilanak',
flashBurnApproach: 0.4,
flashBurnDir: 1,
photoAnimAcc: 0,
haunt: {
phase: 'idle', // idle | warning | active | recoil
timer: 24,
dir: 1,
approach: 0,
ghostType: 'kuntilanak',
cueTimer: 0
},
voice: {
playingId: null,
elapsed: 0,
cueIdx: 0,
heard: {}
},
photosBright: false,
photosWiped: [false, false, false, false],
photoProgress: [0, 0, 0, 0],
photoGrids: [],
photoFogData: [null, null, null, null]
};
function localHHMM() {
const d = new Date();
const h = String(d.getHours()).padStart(2, '0');
const m = String(d.getMinutes()).padStart(2, '0');
return `${h}:${m}`;
}
function localDateID() {
const d = new Date();
return `${DAYS_ID[d.getDay()]}, ${d.getDate()} ${MONTHS_ID[d.getMonth()]}`;
}
function createInitialChats() {
return {
grup: {
id: 'grup',
name: 'Grup Kosan Melati',
sub: 'Bu Ratna, Dimas K.03, Sari K.05, Kamu',
avatar: 'KM',
creepy: false,
unread: 2,
stage: 0,
done: false,
messages: [
{ from: 'in', sender: 'Dimas (K.03)', text: 'Guys, ada yang lihat Raka gak? Dari Selasa pintunya ketutup terus, tapi jam 2 pagi suka ada suara garukan dari Kamar 07.', time: '01:12' },
{ from: 'in', sender: 'Sari (K.05)', text: 'Ih merinding... semalam juga bau bunga melati kenceng banget depan kamar dia. Padahal gak ada yang nanem melati di sini.', time: '01:18' },
{ from: 'in', sender: 'Bu Ratna', text: 'Sudah, jangan pada ribut malam-malam. Kalau dengar ketukan 3 kali di pintu, JANGAN dibuka dan jangan dijawab.', time: '01:25' }
],
branches: [
{
options: [
'Aku sekarang di dalam Kamar 07. Pintunya digembok!',
'Kalian tahu siapa penghuni Kamar 07 sebelum Raka?'
],
replies: [
{ delay: 900, sender: 'Dimas (K.03)', text: 'Hah?! Kamu pakai HP-nya Raka?! Jangan bercanda woy, Raka udah 3 hari hilang!' },
{ delay: 2000, sender: 'Sari (K.05)', text: 'Sebelum Raka, Kamar 07 ditempati Mbak Laras… dia meninggal sendirian di kamar mandi kamar itu. Sejak itu tiap jam 02:07 selalu ada gangguan.' },
{ delay: 3200, sender: 'Dimas (K.03)', text: 'Raka sempat bilang ke aku, kode gembok cadangan pintu dia sembunyikan di 4 FOTO GALERI HP-nya. Katanya harus diusap embunnya biar kelihatan!' }
]
},
{
options: [
'Tunggu, aku barusan dengar suara langkah di luar pintu…',
'Cara keluar dari kamar ini selain buka gembok gimana?'
],
replies: [
{ delay: 1000, sender: 'Sari (K.05)', text: 'Dengerin REKAMAN suara Raka dulu! Sebelum hilang dia sempat rekam pesan darurat.' },
{ delay: 2200, sender: 'Dimas (K.03)', text: 'Dan siap-siap buka KAMERA HP itu. Kalau suara jangkrik di luar mendadak mati, arahin kamera ke sudut kamar terus jepret pakai FLASH!' }
]
},
{
options: [
'Barusan Bu Ratna balas chat-ku soal Kamar 07…',
'Aku baca Catatan Raka, katanya jangan percaya suara di luar.'
],
replies: [
{ delay: 1000, sender: 'Dimas (K.03)', text: 'Hah?! Bu Ratna lagi pulang kampung ke Solo sejak minggu lalu! Sinyal di sana mati total!' },
{ delay: 2300, sender: 'Sari (K.05)', text: 'Ya ampun… terus SIAPA yang barusan chat dan nelepon kamu pakai nama Bu Ratna?!', creepy: true, sfx: 'musicBox' }
]
}
]
},
ratna: {
id: 'ratna',
name: 'Bu Ratna (Ibu Kos)',
sub: 'online terakhir 02:07',
avatar: 'BR',
creepy: false,
unread: 1,
stage: 0,
done: false,
messages: [
{ from: 'in', sender: 'Bu Ratna', text: 'Raka, PIN HP kamu masih gabungan jam 02 dan nomor kamar (0207) kan? Jangan lupa matikan lampu lorong kalau mau tidur.', time: '00:40' },
{ from: 'in', sender: 'Bu Ratna', text: 'Oh iya, gembok rantai di balik pintu jangan dibuka sembarangan sebelum Subuh ya.', time: '01:55' }
],
branches: [
{
options: [
'Bu Ratna, ini bukan Raka. Saya terkunci di Kamar 07!',
'Bu, ada sosok perempuan di kamar ini. Tolong bukakan!'
],
replies: [
{ delay: 950, sender: 'Bu Ratna', text: 'Astaghfirullah… kamu masuk ke Kamar 07?! Dengar baik-baik, jangan panik!' },
{ delay: 2100, sender: 'Bu Ratna', text: 'Kalau layar HP bergetar dan jangkrik berhenti berbunyi, CEPAT BUKA KAMERA dan tembak pakai FLASH. Dia sangat takut kilatan cahaya.' }
]
},
{
options: [
'Ibu bisa ke depan Kamar 07 sekarang bawa kunci?',
'Kenapa foto-foto di HP Raka semuanya berembun aneh?'
],
replies: [
{ delay: 1100, sender: 'Bu Ratna', text: 'Tunggu sebentar… kamu yakin kamu sedang di Kamar 07 Kosan Melati?' },
{ delay: 2500, sender: 'Bu Ratna', text: 'Kamar 07 sudah dikosongkan dan digembok sejak 3 tahun lalu setelah kejadian Mbak Laras. Di kos ini… tidak pernah ada penyewa bernama Raka.', creepy: true, sfx: 'pelog' }
]
},
{
options: [
'Anak kos bilang Ibu lagi di Solo! Siapa kamu sebenarnya?!',
'Kalau Raka tidak ada, kenapa HP ini penuh fotonya?!'
],
replies: [
{ delay: 1050, sender: 'Bu Ratna', text: 'K4mu t1dak p3rlu k3luar… d1 d4lam s1ni l3bih h4ngat…', creepy: true, sfx: 'bedCreak' },
{ delay: 2300, sender: 'Bu Ratna', text: 'Sebentar lagi ibu telepon ya… angkat ya nak… hehehe…', creepy: true, sfx: 'whisper' }
]
}
]
},
unknown: {
id: 'unknown',
name: 'Tidak Dikenal',
sub: '+62 813-0207-XXXX',
avatar: '?',
creepy: true,
unread: 1,
stage: 0,
done: false,
messages: [
{ from: 'in', sender: 'Tidak Dikenal', text: `Sudah jam ${localHHMM()}. Kenapa kamu masih memegang HP-ku di kamar ini?`, time: '02:07', creepy: true }
],
branches: [
{
options: [
'Siapa kamu?! Ini Raka?',
'Jangan mendekat!'
],
replies: [
{ delay: 1000, sender: 'Tidak Dikenal', text: 'Aku ada di balik pintu… dingin sekali di sini. Buka saja gemboknya, langsung lari keluar. Jangan pakai flash ya, mataku perih.', creepy: true, sfx: 'whisper' }
]
},
{
options: [
'Kamu bukan Raka. Aku dengar rekaman aslinya.',
'Aku tidak akan mematikan flash.'
],
replies: [
{ delay: 1100, sender: 'Tidak Dikenal', text: 'Hehehe… lihat cermin di sebelah kananmu.', creepy: true, sfx: 'knockRight' }
]
},
{
options: [
'Aku sudah tahu soal Mbak Laras dan 4 foto di Galeri.',
'Tunggu saja, sebentar lagi aku keluar dari kamar ini.'
],
replies: [
{ delay: 1000, sender: 'Tidak Dikenal', text: 'JANGAN USAP CERMINNYA!! KUBILANG MATIKAN FLASH-NYA!!', creepy: true, sfx: 'doorScratch' }
]
}
]
}
};
}
let chats = createInitialChats();
const PHOTOS = [
{
id: 0,
file: 'IMG_0207_LORONG.jpg',
title: 'Lorong Kos 02:00',
digit: '4',
caption: 'Lampu neon lorong berkedip. Seperti ada sosok putih berdiri di ujung koridor… dan goresan angka di dinding.',
revealNote: 'Angka pertama ditemukan di dinding lorong: 4'
},
{
id: 1,
file: 'IMG_0211_CERMIN.jpg',
title: 'Cermin Kamar Mandi',
digit: '1',
caption: 'Uap air menutupi kaca cermin kamar mandi Kamar 07. Jangan usap kalau kamu tidak siap melihat siapa di belakangmu.',
revealNote: 'Angka kedua terukir di uap cermin: 1'
},
{
id: 2,
file: 'IMG_0214_JENDELA.jpg',
title: 'Jendela Belakang',
digit: '0',
caption: 'Hujan gerimis mengenai kaca jendela berteralis kayu. Pohon pisang di luar bergoyang meski tidak ada angin.',
revealNote: 'Angka ketiga terlihat di kusen jendela: 0'
},
{
id: 3,
file: 'IMG_0219_RANJANG.jpg',
title: 'Ranjang Kamar 07',
digit: '7',
caption: 'Ranjang besi berkarat dengan kelambu lusuh. Coba usap gelapnya dan naikkan cahaya layar…',
revealNote: 'Angka keempat tergores di bawah dipan: 7'
}
];
const DIARY_NOTES = [
{
id: 'n1',
date: '19 DES • 23:14 WIB',
title: 'Hari Pertama di Kamar 07',
body: 'Akhirnya dapat kos murah dekat kampus. Kamar No. 7 agak pengap dan ada bau bunga melati samar, padahal jendela belakang tertutup rapat. Tadi waktu merapikan sprei, aku melihat goresan kuku panjang di besi kolong ranjang… mungkin penyewa lama?'
},
{
id: 'n2',
date: '21 DES • 01:52 WIB',
title: 'Anjing Melolong & Cermin',
body: 'Tiap hampir jam dua pagi, anjing kampung di gang belakang selalu melolong panjang. Tadi aku ke kamar mandi, embun cermin membentuk angka aneh. Saat kuarahkan kamera HP ke kaca, ada bayangan perempuan berdiri tepat di belakang bahuku—tapi pas menoleh, kosong.'
},
{
id: 'n3',
date: '22 DES • 02:07 WIB',
title: 'Gembok Rantai & 4 Foto',
body: 'Pintuku digaruk dari luar dan ranjang besi berderit seperti ada yang naik. Aku pasang gembok rantai di pintu dan kusembunyikan 4 digit kodenya di foto Galeri (Lorong → Cermin → Jendela → Ranjang) supaya kalau ingatanku hilang, aku masih bisa membukanya.'
},
{
id: 'n4',
date: '23 DES • 02:07 WIB',
title: '[FILE RUSAK] JANGAN PERCAYA BU RATNA',
lockedTitle: '[FILE RUSAK — TERKUNCI]',
lockedBody: 'File catatan terakhir Raka terenkripsi embun. Usap minimal 2 foto di Galeri untuk memulihkan catatan ini.',
corrupted: true,
body: 'BU RATNA SUDAH DI KAMPUNG SEJAK MINGGU LALU. Tadi dia meneleponku menyuruh buka pintu tanpa flash, lalu suaranya berubah jadi desis radio & garukan kuku! Dia meniru suara siapa saja yang kita kenal. SATU-SATUNYA CARA KELUAR: buka gembok 4107, lalu TEMBAK FLASH KAMERA KE BALIK PINTU DULU sebelum lari. Kalau kau membaca ini… HP-ku sudah pindah ke tanganmu.'
}
];
const VOICE_NOTES = [
{
id: 'rec1',
title: 'REC_01 — Suara di Lorong',
meta: '01:45 WIB • 00:12',
duration: 12,
cues: [
{ t: 0.2, text: '[Anjing melolong di kejauhan…] "Ini Raka, Kamar 07. Tiap jam segini anjing gang mulai melolong, lalu langkah kaki mondar-mandir depan pintu…"', sfx: 'dogFootsteps' },
{ t: 4.1, text: '[GRRRK… TOK! TOK! TOK! — garukan kayu & 3 ketukan] "Tuh kan! Digaruk lalu diketuk tiga kali lagi. Tapi celah bawah lorongnya kosong!"', sfx: 'scratchKnock' },
{ t: 8.2, text: '"Jangan pernah dijawab. Kalau kita nyaut, berarti kita ngizinin dia masuk…"', sfx: 'whisperLeft' }
]
},
{
id: 'rec2',
title: 'REC_02 — Gamelan & Melati',
meta: '02:07 WIB • 00:12',
duration: 12,
cues: [
{ t: 0.2, text: '[Ranjang besi berderit pelan…] "Tunggu… bau melati menyengat banget, dan dipan kasurku barusan bunyi kayak ada yang duduk!"', sfx: 'bedPelog' },
{ t: 4.0, text: '[Kotak musik & gamelan sumbang bergema] "Ada alunan aneh dari dalam lemari kanan… pintunya mulai terbuka sendiri!"', sfx: 'musicBoxPelog' },
{ t: 8.0, text: '"Aku simpan 4 angka gembok di Galeri. Usap embunnya urut: Lorong, Cermin, Jendela, Ranjang!"', sfx: 'static' }
]
},
{
id: 'rec3',
title: 'REC_03 — JANGAN BUKA PINTU',
meta: '02:13 WIB • 00:12',
duration: 12,
cues: [
{ t: 0.2, text: '[Detak jantung cepat + ranjang berderit] "Kalau kamu nemu HP ini, dengerin! Dia bisa meniru suara Raka maupun Bu Ratna dari balik pintu!"', sfx: 'heartCreak' },
{ t: 4.2, text: '[Garukan kuku di kayu pintu] "Pas gembok terbuka, JANGAN langsung lari keluar walau suaranya memohon!"', sfx: 'scratchWhisper' },
{ t: 8.2, text: '"TEMBAK FLASH KAMERA KE BALIK PINTU DULU sebelum melangkah! Kalau gak, lorongnya muter balik ke— [KRRZZZT!!]"', sfx: 'cut' }
]
}
];
const $ = (id) => document.getElementById(id);
const dom = {
phoneFrame: $('phone-frame'),
vignette: $('vignette-overlay'),
glitch: $('glitch-overlay'),
flash: $('flash-overlay'),
pushBanner: $('push-banner'),
pushIcon: $('push-icon'),
pushApp: $('push-app'),
pushTime: $('push-time'),
pushTitle: $('push-title'),
pushText: $('push-text'),
screenSplash: $('screen-splash'),
returningNote: $('returning-note'),
splashEndCount: $('splash-end-count'),
splashEndPills: $('splash-end-pills'),
btnPowerOn: $('btn-power-on'),
splashClock: $('splash-clock'),
osShell: $('os-shell'),
statusClock: $('status-clock'),
statusCarrier: $('status-carrier'),
btnMute: $('btn-mute'),
signalBars: $('signal-bars'),
batteryWrap: $('battery-wrap'),
batteryPct: $('battery-pct'),
batteryFill: $('battery-fill'),
hauntStrip: $('haunt-strip'),
hauntStripText: $('haunt-strip-text'),
lockTime: $('lock-time'),
lockDate: $('lock-date'),
pinPrompt: $('pin-prompt'),
pinDots: $('pin-dots'),
pinPad: $('pin-pad'),
homeTime: $('home-time'),
sanityFill: $('sanity-fill'),
clueCount: $('clue-count'),
pillChat: $('pill-chat'),
pillGallery: $('pill-gallery'),
pillVoice: $('pill-voice'),
codePreview: $('code-preview'),
badgeChat: $('badge-chat'),
badgeGallery: $('badge-gallery'),
badgeVoice: $('badge-voice'),
badgeCamera: $('badge-camera'),
badgeNotes: $('badge-notes'),
notesTileSub: $('notes-tile-sub'),
tileCamIcon: $('tile-camera-icon'),
btnOpenDoor: $('btn-open-door'),
doorCardSub: $('door-card-sub'),
navBack: $('nav-back'),
navHome: $('nav-home'),
navCam: $('nav-cam'),
chatBack: $('chat-back'),
chatHdrTitle: $('chat-hdr-title'),
chatHdrSub: $('chat-hdr-sub'),
chatList: $('chat-list'),
chatThread: $('chat-thread'),
chatMessages: $('chat-messages'),
chatTyping: $('chat-typing'),
chatReplies: $('chat-replies'),
galBack: $('gal-back'),
galHdrTitle: $('gal-hdr-title'),
galHdrSub: $('gal-hdr-sub'),
galGrid: $('gal-grid'),
galViewer: $('gal-viewer'),
photoStage: $('photo-stage'),
photoBaseCanvas: $('photo-base-canvas'),
photoFogCanvas: $('photo-fog-canvas'),
photoSwipeGuide: $('photo-swipe-guide'),
photoWipeHint: $('photo-wipe-hint'),
photoFoundBadge: $('photo-found-badge'),
photoTitle: $('photo-title'),
photoProgress: $('photo-progress'),
photoCaption: $('photo-caption'),
btnPhotoBright: $('btn-photo-bright'),
btnPhotoReset: $('btn-photo-reset'),
voiceBack: $('voice-back'),
vvStatus: $('vv-status'),
vvTimer: $('vv-timer'),
voiceCanvas: $('voice-canvas'),
voiceTranscript: $('voice-transcript'),
voiceList: $('voice-list'),
camDirLabel: $('cam-dir-label'),
camFlashState: $('cam-flash-state'),
camStage: $('cam-stage'),
camCanvas: $('cam-canvas'),
camRadarLeft: $('cam-radar-left'),
camRadarTop: $('cam-radar-top'),
camRadarRight: $('cam-radar-right'),
camPanLeft: $('cam-pan-left'),
camPanRight: $('cam-pan-right'),
camThreatHint: $('cam-threat-hint'),
camStatusMsg: $('cam-status-msg'),
btnCamFlash: $('btn-cam-flash'),
notesBack: $('notes-back'),
notesHdrSub: $('notes-hdr-sub'),
notesList: $('notes-list'),
doorBack: $('door-back'),
doorPadlockStage: $('door-padlock-stage'),
doorChecklist: $('door-checklist'),
padlockDisplay: $('padlock-display'),
padlockGrid: $('padlock-grid'),
padlockFeedback: $('padlock-feedback'),
doorClimaxStage: $('door-climax-stage'),
btnChoiceFlash: $('btn-choice-flash'),
btnChoiceRun: $('btn-choice-run'),
callOverlay: $('call-overlay'),
callStatus: $('call-status'),
callAvatar: $('call-avatar'),
callName: $('call-name'),
callNumber: $('call-number'),
callCaption: $('call-caption'),
callActions: $('call-actions'),
btnCallAccept: $('btn-call-accept'),
btnCallDecline: $('btn-call-decline'),
btnCallHangup: $('btn-call-hangup'),
screenEnding: $('screen-ending'),
endingBadge: $('ending-badge'),
endingTitle: $('ending-title'),
endingDesc: $('ending-desc'),
endingStats: $('ending-stats'),
endingEndCount: $('ending-end-count'),
endingEndPills: $('ending-end-pills'),
btnReplay: $('btn-replay')
};
function loadSave() {
try {
const raw = localStorage.getItem(SAVE_KEY);
if (raw) return JSON.parse(raw);
} catch (_) {}
return { plays: 0, deaths: 0, endings: { escape: false, trap: false, gameover: false } };
}
function writeSave(mutator) {
const data = loadSave();
mutator(data);
try {
localStorage.setItem(SAVE_KEY, JSON.stringify(data));
} catch (_) {}
return data;
}
function renderEndingCollection() {
const save = loadSave();
const e = save.endings || {};
const count = (e.escape ? 1 : 0) + (e.trap ? 1 : 0) + (e.gameover ? 1 : 0);
const html = `
<span class="es-pill ${e.escape ? 'unlocked' : ''}">${e.escape ? '✓' : '○'} Selamat</span>
<span class="es-pill ${e.trap ? 'unlocked trap' : ''}">${e.trap ? '✓' : '○'} Terjebak</span>
<span class="es-pill ${e.gameover ? 'unlocked bad' : ''}">${e.gameover ? '✓' : '○'} Terkunci</span>
`;
if (dom.splashEndCount) dom.splashEndCount.textContent = `${count} / 3`;
if (dom.splashEndPills) dom.splashEndPills.innerHTML = html;
if (dom.endingEndCount) dom.endingEndCount.textContent = `${count} / 3`;
if (dom.endingEndPills) dom.endingEndPills.innerHTML = html;
}
function renderReturningNote() {
renderEndingCollection();
const save = loadSave();
if (save.plays <= 0) return;
let msg = '';
if (save.endings.escape) {
msg = `MEMORI HP: Kamu pernah berhasil lolos dari Kamar 07… tapi kenapa HP Raka kembali berada di tanganmu pada jam ${localHHMM()}?`;
} else if (save.endings.trap) {
msg = `MEMORI HP: Kamu pernah tertipu suara di balik pintu. Jangan lupa dengarkan REC_03 sebelum membuka gembok.`;
} else if (save.deaths > 0) {
msg = `MEMORI HP: Sudah ${save.deaths}x kegelapan menelan pemilik HP ini. Saat jangkrik berhenti, segera buka Kamera!`;
} else {
msg = `MEMORI HP: Terakhir dibuka jam ${save.lastSeen || localHHMM()}. Kamar 07 masih menunggumu.`;
}
dom.returningNote.textContent = msg;
dom.returningNote.classList.remove('hidden');
}
function updateClocks() {
const hhmm = localHHMM();
const dateStr = localDateID();
dom.splashClock.textContent = `${hhmm} WIB`;
dom.statusClock.textContent = hhmm;
dom.lockTime.textContent = hhmm;
dom.lockDate.textContent = `${dateStr} • Kamar 07`;
dom.homeTime.textContent = hhmm;
}
document.addEventListener('visibilitychange', () => {
if (!state.unlocked || state.ended) return;
if (document.hidden) {
document.title = 'Jangan tinggalkan Kamar 07...';
} else {
document.title = 'HP HILANG: KAMAR NO. 7';
AUDIO.playNotif(true);
AUDIO.vibrate([80, 60, 120], 'light');
showPush({
app: 'TIDAK DIKENAL',
title: 'Baru saja keluar dari layar?',
text: `Aku sempat melihatmu pergi pada jam ${localHHMM()}. Aku masih di belakangmu.`,
urgent: true,
target: 'chat:unknown'
});
const unk = chats.unknown;
if (unk && unk.messages.length < 10) {
unk.messages.push({
from: 'in',
sender: 'Tidak Dikenal',
text: `Kenapa barusan layar HP ini kamu tinggal? Jam ${localHHMM()} jangan coba-coba kabur.`,
time: localHHMM(),
creepy: true
});
unk.unread++;
updateHomeHUD();
if (state.activeView === 'chat' && state.activeChatId === 'unknown') {
renderChatThread('unknown');
}
}
}
});
let pushTimer = null;
let pushTarget = null;
function showPush({ app, title, text, urgent = false, icon = '💬', target = null }) {
pushTarget = target;
dom.pushIcon.textContent = urgent ? '⚠️' : icon;
dom.pushApp.textContent = app || 'SISTEM';
dom.pushTime.textContent = localHHMM();
dom.pushTitle.textContent = title || '';
dom.pushText.textContent = text || '';
dom.pushBanner.classList.toggle('urgent', urgent);
dom.pushBanner.classList.add('show');
clearTimeout(pushTimer);
pushTimer = setTimeout(() => {
dom.pushBanner.classList.remove('show');
}, urgent ? 5500 : 4000);
}
dom.pushBanner.addEventListener('click', () => {
dom.pushBanner.classList.remove('show');
if (!state.unlocked || state.ended || !pushTarget) return;
AUDIO.playClick();
if (pushTarget === 'camera') {
openView('camera');
} else if (pushTarget.startsWith('chat:')) {
const id = pushTarget.split(':')[1];
openView('chat');
openChatThread(id);
} else if (pushTarget === 'door') {
openView('door');
} else if (pushTarget === 'notes') {
openView('notes');
}
});
function triggerGlitch(ms = 320) {
dom.glitch.classList.add('active');
setTimeout(() => dom.glitch.classList.remove('active'), ms);
}
function triggerFlashPop() {
dom.flash.classList.add('pop');
setTimeout(() => dom.flash.classList.remove('pop'), 65);
}
function openView(viewName) {
if (state.ended) return;
if (viewName !== 'lock' && !state.unlocked) return;
state.activeView = viewName;
document.querySelectorAll('.os-view').forEach((el) => el.classList.remove('active'));
const target = $('view-' + viewName);
if (target) target.classList.add('active');
if (viewName === 'home') {
updateHomeHUD();
} else if (viewName === 'chat') {
if (state.activeChatId) {
renderChatThread(state.activeChatId);
} else {
renderChatList();
}
} else if (viewName === 'gallery') {
if (state.activePhotoId !== null) {
openPhotoViewer(state.activePhotoId);
} else {
renderGalleryGrid();
}
} else if (viewName === 'voice') {
renderVoiceList();
} else if (viewName === 'camera') {
updateCameraUI();
} else if (viewName === 'notes') {
renderNotesScreen();
} else if (viewName === 'door') {
renderDoorScreen();
}
updateHauntUI();
}
function updateHomeHUD() {
const count = (state.clues.chat ? 1 : 0) + (state.clues.gallery ? 1 : 0) + (state.clues.voice ? 1 : 0);
dom.clueCount.textContent = `${count} / 3`;
dom.pillChat.classList.toggle('done', state.clues.chat);
dom.pillChat.innerHTML = `${state.clues.chat ? '✓' : '○'} Pesan`;
dom.pillGallery.classList.toggle('done', state.clues.gallery);
dom.pillGallery.innerHTML = `${state.clues.gallery ? '✓' : '○'} Galeri`;
dom.pillVoice.classList.toggle('done', state.clues.voice);
dom.pillVoice.innerHTML = `${state.clues.voice ? '✓' : '○'} Rekaman`;
dom.codePreview.textContent = state.foundDigits.map((d) => (d === null ? '_' : d)).join(' ');
const unreadChat = Object.values(chats).reduce((s, c) => s + (c.unread || 0), 0);
dom.badgeChat.textContent = unreadChat;
dom.badgeChat.classList.toggle('hidden', unreadChat <= 0);
const unwipedPhotos = state.photosWiped.filter((v) => !v).length;
dom.badgeGallery.textContent = unwipedPhotos;
dom.badgeGallery.classList.toggle('hidden', unwipedPhotos <= 0);
const unheardVoice = VOICE_NOTES.filter((v) => !state.voice.heard[v.id]).length;
dom.badgeVoice.textContent = unheardVoice;
dom.badgeVoice.classList.toggle('hidden', unheardVoice <= 0);
const wipedCount = state.photosWiped.filter(Boolean).length;
const notesBadge = state.corruptNoteUnlocked ? (state.notesRead ? 0 : 1) : (state.notesRead ? 0 : 3);
dom.badgeNotes.textContent = state.corruptNoteUnlocked && !state.notesRead ? '!' : notesBadge;
dom.badgeNotes.classList.toggle('hidden', notesBadge <= 0);
dom.notesTileSub.textContent = state.corruptNoteUnlocked
? '⚠️ FILE RUSAK TERBUKA! Baca catatan 23 Des!'
: `4 catatan harian (usap ${Math.max(0, 2 - wipedCount)} foto lagi untuk buka file rusak)`;
const hasCode = state.foundDigits.every((d) => d !== null);
dom.btnOpenDoor.classList.toggle('ready', hasCode);
dom.doorCardSub.textContent = hasCode
? 'Kode 4107 lengkap! Tap untuk membuka gembok pintu.'
: `Temukan 4 angka di Galeri (${4 - unwipedPhotos}/4) & cek Rekaman Raka`;
dom.sanityFill.style.width = `${state.sanity}%`;
dom.sanityFill.classList.toggle('low', state.sanity <= 50);
dom.phoneFrame.classList.toggle('damaged', state.sanity <= 50);
if (proAudio) proAudio.setInfrasound(1 - state.sanity / 100);
dom.batteryPct.textContent = `${Math.max(0, Math.round(state.battery))}%`;
dom.batteryFill.style.width = `${Math.max(0, Math.min(100, state.battery))}%`;
dom.batteryWrap.classList.toggle('low', state.battery <= 20);
}
function updateHauntUI() {
const danger = state.haunt.phase === 'warning' || state.haunt.phase === 'active';
dom.vignette.classList.toggle('danger', danger);
dom.tileCamIcon.classList.toggle('danger', danger);
dom.badgeCamera.classList.toggle('hidden', !danger);
dom.navCam.classList.toggle('alert', danger && state.activeView !== 'camera');
dom.phoneFrame.classList.toggle('critical', danger && state.sanity <= 50);
dom.statusCarrier.textContent = danger ? 'DARURAT • 02:07' : 'M3LATI 2G';
dom.statusCarrier.classList.toggle('alert', danger);
const showStrip = danger && state.unlocked && state.activeView !== 'camera' && !state.callActive;
dom.hauntStrip.classList.toggle('hidden', !showStrip);
if (showStrip) {
dom.hauntStripText.textContent = state.haunt.phase === 'active'
? 'IA SEMAKIN DEKAT! BUKA KAMERA & FLASH!'
: 'JANGKRIK HENING! ADA SESUATU DI KAMAR!';
}
}
function updatePinDots() {
const dots = dom.pinDots.querySelectorAll('.pin-dot');
dots.forEach((d, i) => d.classList.toggle('filled', i < state.pinInput.length));
}
dom.pinPad.addEventListener('click', (e) => {
const btn = e.target.closest('button');
if (!btn) return;
const digit = btn.dataset.digit;
const action = btn.dataset.action;
if (action === 'clear') {
AUDIO.playClick(340);
state.pinInput = '';
updatePinDots();
return;
}
if (action === 'del') {
AUDIO.playClick(380);
state.pinInput = state.pinInput.slice(0, -1);
updatePinDots();
return;
}
if (digit !== undefined && state.pinInput.length < 4) {
AUDIO.playPinKey(digit);
AUDIO.vibrate(14);
state.pinInput += digit;
updatePinDots();
if (state.pinInput.length === 4) {
if (state.pinInput === CORRECT_PIN) {
AUDIO.playUnlock();
AUDIO.vibrate(40);
state.unlocked = true;
state.startTimeMs = Date.now();
state.haunt.timer = 26; // Give fair exploration grace period first
dom.pinPrompt.textContent = 'Membuka HP Raka...';
dom.pinPrompt.classList.remove('err');
setTimeout(() => {
openView('home');
setTimeout(() => {
if (!state.ended) {
AUDIO.playNotif(false);
showPush({
app: 'PESAN',
title: 'Grup Kosan Melati',
text: 'Dimas: Guys, ada suara garukan dari Kamar 07...',
icon: '💬',
target: 'chat:grup'
});
}
}, 2200);
}, 260);
} else {
AUDIO.playError();
AUDIO.vibrate([70, 50, 70], 'light');
dom.pinPrompt.textContent = 'PIN salah — lihat pesan Bu Ratna (0207)';
dom.pinPrompt.classList.add('err');
setTimeout(() => {
state.pinInput = '';
updatePinDots();
}, 320);
}
}
}
});
function renderChatList() {
state.activeChatId = null;
dom.chatList.classList.remove('hidden');
dom.chatThread.classList.add('hidden');
dom.chatHdrTitle.textContent = 'Pesan';
dom.chatHdrSub.textContent = '3 obrolan aktif';
dom.chatList.innerHTML = '';
Object.values(chats).forEach((c) => {
const lastMsg = c.messages[c.messages.length - 1];
const row = document.createElement('button');
row.type = 'button';
row.className = 'chat-row';
row.innerHTML = `
<div class="chat-avatar ${c.creepy ? 'creepy' : ''}">${c.avatar}</div>
<div class="chat-row-mid">
<div class="chat-row-top">
<span class="chat-row-name">${c.name}</span>
<span class="chat-row-time">${lastMsg ? lastMsg.time : ''}</span>
</div>
<div class="chat-row-preview">${lastMsg ? lastMsg.text : ''}</div>
</div>
${c.unread > 0 ? `<span class="chat-unread-dot ${c.creepy ? 'creepy' : ''}">${c.unread}</span>` : ''}
`;
row.addEventListener('click', () => {
AUDIO.playClick();
openChatThread(c.id);
});
dom.chatList.appendChild(row);
});
}
function openChatThread(chatId) {
const c = chats[chatId];
if (!c) return;
state.activeChatId = chatId;
c.unread = 0;
updateHomeHUD();
dom.chatList.classList.add('hidden');
dom.chatThread.classList.remove('hidden');
dom.chatHdrTitle.textContent = c.name;
dom.chatHdrSub.textContent = c.sub;
renderChatThread(chatId);
}
function renderChatThread(chatId) {
const c = chats[chatId];
if (!c) return;
dom.chatMessages.innerHTML = '';
c.messages.forEach((m) => {
const div = document.createElement('div');
div.className = `msg ${m.from}${m.creepy ? ' creepy' : ''}`;
if (m.from === 'sys') {
div.textContent = m.text;
} else {
const senderHtml = m.from === 'in' && m.sender ? `<div class="msg-sender">${m.sender}</div>` : '';
div.innerHTML = `${senderHtml}<div>${m.text}</div><div class="msg-time">${m.time}</div>`;
}
dom.chatMessages.appendChild(div);
});
dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;
dom.chatReplies.innerHTML = '';
const branch = c.branches[c.stage];
if (c.typing) {
dom.chatReplies.innerHTML = `<div class="reply-done">Menunggu balasan…</div>`;
} else if (branch) {
branch.options.forEach((opt) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'reply-btn';
b.textContent = opt;
b.addEventListener('click', () => handleChatReply(chatId, opt));
dom.chatReplies.appendChild(b);
});
} else {
dom.chatReplies.innerHTML = `<div class="reply-done">Tidak ada balasan lanjutan di obrolan ini.</div>`;
}
}
function handleChatReply(chatId, text) {
const c = chats[chatId];
const branch = c.branches[c.stage];
if (!branch || c.typing) return;
AUDIO.playClick(760);
c.messages.push({ from: 'out', text, time: localHHMM() });
c.typing = true;
c.stage++;
renderChatThread(chatId);
dom.chatTyping.classList.remove('hidden');
dom.chatTyping.textContent = `${c.name} sedang mengetik...`;
branch.replies.forEach((rep, idx) => {
setTimeout(() => {
if (state.ended) return;
c.messages.push({
from: 'in',
sender: rep.sender,
text: rep.text,
time: localHHMM(),
creepy: !!rep.creepy
});
if (rep.sfx === 'pelog') AUDIO.playPelog(2, 0.3, 0.16);
else if (rep.sfx === 'whisper') {
AUDIO.playWhisper(-0.6, 1.3);
if (proAudio) proAudio.playVocalHorror('whisper_close', -0.95, 0, 0.55, 0.72);
} else if (rep.sfx === 'knockRight') {
AUDIO.playKnock(0.85, 3, 0.25);
if (proAudio) proAudio.playSpatialKnock(1.15, 0, -0.35, 3, 0.78);
} else if (rep.sfx === 'musicBox') {
AUDIO.playMusicBox(0.3);
if (proAudio) proAudio.playVocalHorror('distant_sob', 0.65, 0, -0.5, 0.6);
} else if (rep.sfx === 'bedCreak') AUDIO.playBedCreak(-0.4);
else if (rep.sfx === 'doorScratch') {
AUDIO.playDoorScratch(0);
if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0, 0, 0.3, 0.75);
} else AUDIO.playNotif(!!rep.creepy);
if (rep.creepy) {
triggerGlitch(220);
AUDIO.playPhoneBuzz('double');
}
const isLast = idx === branch.replies.length - 1;
if (isLast) {
c.typing = false;
dom.chatTyping.classList.add('hidden');
if (c.stage >= c.branches.length) {
c.done = true;
checkChatClueProgress();
}
}
if (state.activeView === 'chat' && state.activeChatId === chatId) {
renderChatThread(chatId);
} else {
c.unread++;
updateHomeHUD();
}
}, rep.delay);
});
}
function checkChatClueProgress() {
if (!state.clues.chat && (chats.grup.done || chats.ratna.done)) {
state.clues.chat = true;
updateHomeHUD();
showPush({
app: 'PETUNJUK BARU',
title: 'Petunjuk Pesan Terkumpul (1/3)',
text: 'Periksa Galeri & usap embun foto untuk menemukan 4 digit kode gembok!',
icon: '🔎'
});
scheduleIncomingCallSoon(9000);
}
}
dom.chatBack.addEventListener('click', () => {
AUDIO.playClick(500);
if (state.activeChatId) {
renderChatList();
} else {
openView('home');
}
});
function initPhotoGrids() {
state.photoGrids = PHOTOS.map(() => new Uint8Array(12 * 14)); // 168 tracking cells
state.photoFogData = [null, null, null, null];
}
function drawHauntedPhoto(ctx, id, bright, animPhase = 0) {
const w = 300;
const h = 340;
ctx.save();
ctx.clearRect(0, 0, w, h);
const lum = bright ? 1.55 : 1.0;
const alive = animPhase > 0;
const pulse = alive ? Math.sin(animPhase * 2.4) : 0;
const flicker = alive && (Math.sin(animPhase * 17.3) > 0.88) ? 0.55 : 1.0;
const ghostT = alive ? animPhase : (id * 1.37 + 0.42);
if (id === 0) {
const bg = ctx.createLinearGradient(0, 0, 0, h);
bg.addColorStop(0, bright ? '#252d3a' : '#0b0e14');
bg.addColorStop(0.55, bright ? '#161b24' : '#080a0f');
bg.addColorStop(1, '#040507');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, w, h);
if (FX) FX.applyGrunge(ctx, 0, 0, w, 232, 'plaster', bright ? 0.42 : 0.56, 107);
// Damp ceiling & wall stains
ctx.fillStyle = bright ? 'rgba(20, 28, 22, 0.45)' : 'rgba(8, 12, 10, 0.65)';
ctx.beginPath(); ctx.ellipse(72, 42, 42, 18, 0.2, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.ellipse(246, 118, 28, 52, -0.15, 0, Math.PI * 2); ctx.fill();
// Architectural corridor perspective walls & floor
ctx.fillStyle = bright ? '#1c222d' : '#0c1017';
ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(98, 232); ctx.lineTo(202, 232); ctx.lineTo(w, h); ctx.fill();
if (FX) FX.applyGrunge(ctx, 0, 232, w, h - 232, 'tile', bright ? 0.44 : 0.52, 207);
// Perspective ceramic tile grout lines
ctx.strokeStyle = bright ? 'rgba(175,195,215,0.28)' : 'rgba(105,120,140,0.18)';
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.moveTo(0, 0); ctx.lineTo(98, 94); ctx.lineTo(202, 94); ctx.lineTo(w, 0);
ctx.moveTo(0, h); ctx.lineTo(98, 232); ctx.lineTo(202, 232); ctx.lineTo(w, h);
ctx.moveTo(98, 94); ctx.lineTo(98, 232);
ctx.moveTo(202, 94); ctx.lineTo(202, 232);
ctx.stroke();
for (let i = 1; i <= 5; i++) {
const fy = 232 + i * i * 4.3;
if (fy < h) {
const lx = 98 - (fy - 232) * 0.9;
const rx = 202 + (fy - 232) * 0.9;
ctx.beginPath(); ctx.moveTo(lx, fy); ctx.lineTo(rx, fy); ctx.stroke();
}
}
ctx.beginPath();
ctx.moveTo(150, 232); ctx.lineTo(150, h);
ctx.moveTo(124, 232); ctx.lineTo(68, h);
ctx.moveTo(176, 232); ctx.lineTo(232, h);
ctx.stroke();
// Exposed electrical wire on upper wall
ctx.strokeStyle = '#07080a';
ctx.lineWidth = 1.6;
ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(56, 70, 98, 102); ctx.stroke();
// Flickering ceiling neon tube + cold cone glow
const neonAlpha = (bright ? 0.95 : 0.72) * flicker;
const cone = ctx.createRadialGradient(150, 56, 6, 150, 150, 145);
cone.addColorStop(0, `rgba(147, 197, 253, ${0.26 * neonAlpha})`);
cone.addColorStop(1, 'rgba(15, 23, 42, 0)');
ctx.fillStyle = cone;
ctx.fillRect(0, 0, w, h);
ctx.fillStyle = `rgba(219, 234, 254, ${neonAlpha})`;
ctx.shadowColor = '#60a5fa';
ctx.shadowBlur = 16 * flicker;
ctx.fillRect(114, 48, 72, 5);
ctx.shadowBlur = 0;
// Left & right kosan doors with frames & faint bottom hallway bleed
ctx.fillStyle = bright ? '#4c1e24' : '#240c10';
ctx.beginPath(); ctx.moveTo(18, 56); ctx.lineTo(74, 100); ctx.lineTo(74, 256); ctx.lineTo(18, 316); ctx.fill();
ctx.beginPath(); ctx.moveTo(282, 56); ctx.lineTo(226, 100); ctx.lineTo(226, 256); ctx.lineTo(282, 316); ctx.fill();
ctx.strokeStyle = bright ? 'rgba(20,10,12,0.85)' : '#090506';
ctx.lineWidth = 2.5;
ctx.strokeRect(100, 96, 100, 136);
// Floor shadow cast forward by Pocong
const sway = alive ? pulse * 2.2 : 0;
ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
ctx.beginPath();
ctx.moveTo(136 + sway, 232); ctx.lineTo(164 + sway, 232);
ctx.lineTo(188 + sway * 1.6, 296); ctx.lineTo(116 + sway * 1.6, 296);
ctx.closePath(); ctx.fill();
// Chiaroscuro Indonesian Pocong shrouded figure at far corridor end
if (FX) {
FX.drawChiaroscuroGhost(ctx, 150 + sway * 0.5, 178, 0.94, 'pocong', ghostT, bright ? 0.95 : 0.76, {
fps: 6,
jitter: alive ? 1.1 : 0.18,
scream: alive && pulse > 0.6,
eyeColor: alive && pulse > 0.35 ? 'rgba(248, 113, 113, 0.92)' : 'rgba(220, 236, 232, 0.8)'
});
}
// Blood-scratched digit '4' with thin drip lines
ctx.fillStyle = bright ? 'rgba(248, 72, 72, 0.96)' : 'rgba(195, 38, 48, 0.84)';
ctx.font = 'bold 58px monospace';
ctx.fillText('4', 228, 212);
ctx.fillRect(247, 212, 2, 24);
ctx.fillRect(256, 200, 1.5, 19);
} else if (id === 1) {
// CERMIN KAMAR MANDI
ctx.fillStyle = bright ? '#1b242c' : '#090e13';
ctx.fillRect(0, 0, w, h);
if (FX) FX.applyGrunge(ctx, 0, 0, w, h, 'tile', bright ? 0.42 : 0.54, 311);
// Ceramic wall tiles + damp dark corner mold
ctx.strokeStyle = bright ? 'rgba(165,195,215,0.18)' : 'rgba(100,130,150,0.11)';
ctx.lineWidth = 1;
for (let x = 0; x < w; x += 28) {
ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
}
for (let y = 0; y < h; y += 28) {
ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
}
ctx.fillStyle = 'rgba(12, 22, 18, 0.58)';
ctx.beginPath(); ctx.ellipse(24, 24, 48, 44, 0, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.ellipse(278, 305, 58, 52, 0, 0, Math.PI * 2); ctx.fill();
// Rustic bak mandi & plastic gayung edge at bottom-left
ctx.fillStyle = bright ? '#23313b' : '#10181f';
ctx.fillRect(0, 294, w, 46);
ctx.fillStyle = bright ? '#166534' : '#0c351c';
ctx.fillRect(18, 282, 46, 24);
ctx.fillRect(62, 288, 22, 6);
// Mirror glass with dark corroded edge & diagonal sheen
const mGrad = ctx.createLinearGradient(34, 28, 266, 278);
mGrad.addColorStop(0, bright ? '#283540' : '#121b22');
mGrad.addColorStop(0.5, bright ? '#1d2730' : '#0d1319');
mGrad.addColorStop(1, '#080c10');
ctx.fillStyle = mGrad;
ctx.fillRect(34, 26, 232, 250);
ctx.strokeStyle = '#475569';
ctx.lineWidth = 5;
ctx.strokeRect(34, 26, 232, 250);
// Clip mirror interior
ctx.save();
ctx.beginPath(); ctx.rect(37, 29, 226, 244); ctx.clip();
if (FX) FX.applyGrunge(ctx, 37, 29, 226, 244, 'plaster', bright ? 0.3 : 0.42, 319);
// Chiaroscuro Kuntilanak standing BEHIND the foreground photographer silhouette!
const shiftX = alive ? pulse * 2.6 : 0;
if (FX) {
FX.drawChiaroscuroGhost(ctx, 168 + shiftX, 156, 1.38, 'kuntilanak', ghostT, bright ? 0.96 : 0.78, {
fps: 6,
jitter: alive ? 1.15 : 0.16,
tilt: 0.08,
scream: alive && pulse > 0.42,
eyeColor: 'rgba(232, 246, 242, 0.9)'
});
}
// Foreground dark silhouette of Raka (photographer holding phone)
ctx.fillStyle = 'rgba(6, 9, 13, 0.94)';
ctx.beginPath(); ctx.ellipse(104, 178, 28, 34, 0, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.ellipse(102, 268, 66, 62, 0, Math.PI, Math.PI * 2); ctx.fill();
// Glowing phone rectangle held by silhouette
ctx.fillStyle = bright ? 'rgba(186, 230, 253, 0.55)' : 'rgba(148, 163, 184, 0.35)';
ctx.fillRect(124, 198, 20, 34);
// Ghost pale fingers resting on foreground shoulder!
ctx.fillStyle = bright ? 'rgba(220, 228, 234, 0.86)' : 'rgba(165, 178, 188, 0.58)';
for (let f = 0; f < 4; f++) {
ctx.fillRect(136 + f * 6, 210 + f * 2, 4, 18);
}
// Condensation water streaks down glass
ctx.strokeStyle = 'rgba(200, 225, 240, 0.18)';
ctx.lineWidth = 1.5;
for (let sx of [64, 112, 196, 238]) {
ctx.beginPath(); ctx.moveTo(sx, 36); ctx.lineTo(sx - 2, 130 + (sx % 60)); ctx.stroke();
}
// Steam-traced digit '1' with drip
ctx.strokeStyle = bright ? 'rgba(254, 190, 190, 0.96)' : 'rgba(225, 86, 86, 0.88)';
ctx.lineWidth = 5;
ctx.beginPath();
ctx.moveTo(212, 205); ctx.lineTo(226, 190); ctx.lineTo(226, 252);
ctx.moveTo(212, 252); ctx.lineTo(240, 252);
ctx.stroke();
ctx.lineWidth = 1.5;
ctx.beginPath(); ctx.moveTo(226, 252); ctx.lineTo(226, 269); ctx.stroke();
ctx.restore();
} else if (id === 2) {
// JENDELA BELAKANG
const sky = ctx.createLinearGradient(0, 0, 0, h);
sky.addColorStop(0, bright ? '#1c2d40' : '#060c14');
sky.addColorStop(0.7, bright ? '#101c28' : '#04080e');
sky.addColorStop(1, '#030508');
ctx.fillStyle = sky;
ctx.fillRect(0, 0, w, h);
if (FX) FX.applyGrunge(ctx, 0, 0, w, h, 'plaster', bright ? 0.34 : 0.46, 414);
// Misty moon halo
const moon = ctx.createRadialGradient(218, 72, 6, 218, 72, 68);
moon.addColorStop(0, bright ? 'rgba(224, 242, 254, 0.42)' : 'rgba(186, 230, 253, 0.2)');
moon.addColorStop(1, 'rgba(15, 23, 42, 0)');
ctx.fillStyle = moon;
ctx.fillRect(130, 0, 170, 150);
// Swaying tropical banana tree leaves (pohon pisang) with natural notches
const leafSway = alive ? pulse * 6 : 0;
ctx.fillStyle = '#060a0c';
ctx.beginPath();
ctx.moveTo(0, 155);
ctx.quadraticCurveTo(85, 92 + leafSway, 178, 138 + leafSway * 1.2);
ctx.lineTo(135, 148 + leafSway);
ctx.lineTo(155, 158 + leafSway);
ctx.quadraticCurveTo(85, 164 + leafSway * 0.5, 0, 224);
ctx.fill();
ctx.beginPath();
ctx.moveTo(w, 108);
ctx.quadraticCurveTo(212, 132 - leafSway, 154, 198 - leafSway);
ctx.quadraticCurveTo(228, 192 - leafSway * 0.5, w, 176);
ctx.fill();
// Chiaroscuro pale ghostly face peering between the wooden window bars!
const peerY = alive ? pulse * 2.5 : 0;
if (FX) {
FX.drawChiaroscuroGhost(ctx, 110, 118 + peerY, 1.12, 'peeker_face', ghostT, bright ? 0.94 : 0.74, {
fps: 6,
hands: true,
tilt: -0.08,
jitter: alive ? 1.05 : 0.14,
scream: alive && pulse > 0.55
});
}
// Pale wet hands pressed flat against the glass with condensation rings
ctx.fillStyle = bright ? 'rgba(210, 220, 228, 0.74)' : 'rgba(152, 168, 180, 0.46)';
ctx.beginPath(); ctx.ellipse(94, 222, 19, 23, -0.1, 0, Math.PI * 2); ctx.fill();
for (let f = 0; f < 4; f++) {
ctx.fillRect(74 + f * 12, 176 + (f === 0 ? 10 : 0), 6.5, 34);
}
ctx.beginPath(); ctx.ellipse(208, 194, 19, 22, 0.14, 0, Math.PI * 2); ctx.fill();
for (let f = 0; f < 4; f++) {
ctx.fillRect(189 + f * 11, 150 + (f === 3 ? 10 : 0), 6.5, 32);
}
// Diagonal rain streaks on windowpane
ctx.strokeStyle = bright ? 'rgba(186, 230, 253, 0.24)' : 'rgba(148, 163, 184, 0.14)';
ctx.lineWidth = 1;
for (let r = 0; r < 22; r++) {
const rx = (r * 37 + (alive ? animPhase * 28 : 0)) % w;
const ry = (r * 53 + (alive ? animPhase * 60 : 0)) % h;
ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
}
// Wooden window frame, iron vertical security bars & damp sill
ctx.strokeStyle = '#1e1612';
ctx.lineWidth = 16;
ctx.strokeRect(10, 10, w - 20, h - 20);
ctx.fillStyle = '#140f0c';
for (let bx of [76, 146, 216]) {
ctx.fillRect(bx, 12, 7, h - 24);
}
ctx.fillRect(12, 160, w - 24, 11);
if (FX) FX.applyGrunge(ctx, 0, 0, w, h, 'wood', 0.22, 419);
// Scratched digit '0' on lower sill
ctx.fillStyle = bright ? '#fca5a5' : '#dc2626';
ctx.font = 'bold 56px monospace';
ctx.fillText('0', 132, 294);
} else {
// RANJANG KAMAR 07
ctx.fillStyle = bright ? '#1d1a20' : '#09080b';
ctx.fillRect(0, 0, w, h);
// Damp peeling plaster wall
ctx.fillStyle = bright ? '#2a242b' : '#120f14';
ctx.fillRect(0, 0, w, 196);
if (FX) FX.applyGrunge(ctx, 0, 0, w, 196, 'plaster', bright ? 0.45 : 0.58, 519);
ctx.fillStyle = bright ? 'rgba(18, 22, 18, 0.42)' : 'rgba(6, 8, 6, 0.6)';
ctx.beginPath(); ctx.ellipse(96, 62, 54, 34, -0.2, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.ellipse(244, 120, 38, 46, 0.25, 0, Math.PI * 2); ctx.fill();
// Faint looming shadow apparition behind torn kelambu
if (FX) {
FX.drawChiaroscuroGhost(ctx, 56, 134, 0.72, 'shadow_tall', ghostT, bright ? 0.42 : 0.28, {
fps: 5,
jitter: alive ? 0.7 : 0.1
});
}
// Torn sheer kelambu (mosquito net) hanging on left
ctx.fillStyle = bright ? 'rgba(210, 220, 230, 0.16)' : 'rgba(148, 163, 184, 0.08)';
ctx.beginPath();
ctx.moveTo(0, 0); ctx.lineTo(108, 0);
ctx.quadraticCurveTo(66, 95, 42, 196); ctx.lineTo(0, 196);
ctx.closePath(); ctx.fill();
if (FX) FX.applyGrunge(ctx, 0, 0, 108, 196, 'fabric', 0.34, 527);
// Rusty iron bedframe headboard
ctx.strokeStyle = bright ? '#475569' : '#2b3444';
ctx.lineWidth = 4;
ctx.strokeRect(34, 92, 232, 98);
for (let x = 66; x < 260; x += 32) {
ctx.beginPath(); ctx.moveTo(x, 92); ctx.lineTo(x, 190); ctx.stroke();
}
// Wrinkled mattress & sunken pillow
ctx.fillStyle = bright ? '#4b5563' : '#242c38';
ctx.fillRect(24, 178, 252, 56);
if (FX) FX.applyGrunge(ctx, 24, 178, 252, 56, 'fabric', 0.52, 523);
ctx.strokeStyle = 'rgba(0,0,0,0.35)';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(24, 200); ctx.quadraticCurveTo(150, 210, 276, 198);
ctx.moveTo(24, 218); ctx.quadraticCurveTo(160, 212, 276, 224);
ctx.stroke();
ctx.fillStyle = bright ? '#64748b' : '#334155';
ctx.fillRect(46, 152, 86, 28);
// Pitch-black void underneath bed
ctx.fillStyle = '#020204';
ctx.fillRect(24, 234, 252, 96);
// TWO pale gnarled hands gripping the iron bedframe & mattress edge!
const gripShift = alive ? pulse * 1.5 : 0;
ctx.fillStyle = bright ? 'rgba(220, 226, 230, 0.88)' : 'rgba(164, 176, 186, 0.56)';
for (let i = 0; i < 4; i++) {
ctx.fillRect(62 + i * 10, 222 + gripShift, 6, 24);
ctx.fillRect(204 + i * 9, 224 - gripShift, 5.5, 22);
}
// Chiaroscuro peeker_face staring out from under the bed
if (FX) {
FX.drawChiaroscuroGhost(ctx, 152, 282, 0.94, 'peeker_face', ghostT, bright ? 0.92 : 0.72, {
fps: 6,
hands: true,
scream: alive && pulse > 0.35,
jitter: alive ? 1.0 : 0.15,
eyeColor: bright ? 'rgba(254, 240, 138, 0.92)' : 'rgba(248, 250, 252, 0.86)'
});
}
// Scratched digit '7' on damp wall above bed
ctx.fillStyle = bright ? '#f87171' : '#b91c1c';
ctx.font = 'bold 58px monospace';
ctx.fillText('7', 194, 154);
}
// Cursed recovered VHS photograph post-pass
if (FX) {
FX.drawPostFX(ctx, w, h, ghostT, bright ? 0.36 : 0.54, 'vhs');
} else {
ctx.fillStyle = `rgba(255,255,255,${0.028 * lum})`;
for (let y = 0; y < h; y += 4) {
ctx.fillRect(0, y, w, 1);
}
const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.78);
vig.addColorStop(0, 'rgba(0,0,0,0)');
vig.addColorStop(1, 'rgba(0,0,0,0.48)');
ctx.fillStyle = vig;
ctx.fillRect(0, 0, w, h);
}
ctx.restore();
}
function fillFogLayer(ctx) {
const w = ctx.canvas.width;
const h = ctx.canvas.height;
ctx.save();
ctx.globalCompositeOperation = 'source-over';
ctx.clearRect(0, 0, w, h);
const grad = ctx.createRadialGradient(w / 2, h / 2, 18, w / 2, h / 2, w * 0.85);
grad.addColorStop(0, 'rgba(182, 198, 212, 0.94)');
grad.addColorStop(0.65, 'rgba(136, 152, 168, 0.95)');
grad.addColorStop(1, 'rgba(88, 102, 118, 0.97)');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, w, h);
// Vertical condensation runnels
ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
ctx.lineWidth = 2;
for (let i = 0; i < 14; i++) {
const dx = 18 + Math.random() * (w - 36);
const dy = Math.random() * (h * 0.55);
ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + (Math.random() - 0.5) * 4, dy + 40 + Math.random() * 70); ctx.stroke();
}
// Water droplets with glossy specular highlights
for (let i = 0; i < 130; i++) {
const rx = Math.random() * w;
const ry = Math.random() * h;
const r = 1.2 + Math.random() * 3.1;
ctx.fillStyle = 'rgba(28, 38, 52, 0.24)';
ctx.beginPath(); ctx.arc(rx, ry + 0.8, r, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
ctx.beginPath(); ctx.arc(rx - r * 0.25, ry - r * 0.25, r * 0.45, 0, Math.PI * 2); ctx.fill();
}
ctx.restore();
}
function renderGalleryGrid() {
state.activePhotoId = null;
dom.galGrid.classList.remove('hidden');
dom.galViewer.classList.add('hidden');
dom.galHdrTitle.textContent = 'Galeri Foto';
dom.galHdrSub.textContent = 'Usap embun pada setiap foto untuk mencari kode';
dom.galGrid.innerHTML = '';
PHOTOS.forEach((p) => {
const card = document.createElement('button');
card.type = 'button';
card.className = 'gal-card';
const thumb = document.createElement('canvas');
thumb.width = 150;
thumb.height = 170;
thumb.className = 'gal-thumb';
const tctx = thumb.getContext('2d');
tctx.save();
tctx.scale(0.5, 0.5);
drawHauntedPhoto(tctx, p.id, state.photosWiped[p.id]);
tctx.restore();
if (!state.photosWiped[p.id]) {
tctx.fillStyle = 'rgba(155, 170, 188, 0.72)';
tctx.fillRect(0, 0, 150, 170);
}
const info = document.createElement('div');
info.className = 'gal-card-info';
const done = state.photosWiped[p.id];
info.innerHTML = `
<div class="gal-card-title">${p.title}</div>
<div class="gal-card-state ${done ? 'done' : ''}">
${done ? `✓ TERUNGKAP • ANGKA ${p.digit}` : '● BEREMBUN (USAP)'}
</div>
`;
card.appendChild(thumb);
card.appendChild(info);
card.addEventListener('click', () => {
AUDIO.playClick();
openPhotoViewer(p.id);
});
dom.galGrid.appendChild(card);
});
}
function openPhotoViewer(id) {
const p = PHOTOS[id];
if (!p) return;
state.activePhotoId = id;
dom.galGrid.classList.add('hidden');
dom.galViewer.classList.remove('hidden');
dom.galHdrTitle.textContent = p.title;
dom.galHdrSub.textContent = p.file;
const bctx = dom.photoBaseCanvas.getContext('2d');
drawHauntedPhoto(bctx, id, state.photosBright);
const fctx = dom.photoFogCanvas.getContext('2d');
if (state.photoFogData[id]) {
fctx.clearRect(0, 0, 300, 340);
fctx.drawImage(state.photoFogData[id], 0, 0);
} else {
fillFogLayer(fctx);
saveFogSnapshot(id);
}
updatePhotoMetaUI(id);
}
function saveFogSnapshot(id) {
let off = state.photoFogData[id];
if (!off) {
off = document.createElement('canvas');
off.width = 300;
off.height = 340;
state.photoFogData[id] = off;
}
const octx = off.getContext('2d');
octx.clearRect(0, 0, 300, 340);
octx.drawImage(dom.photoFogCanvas, 0, 0);
}
function updatePhotoMetaUI(id) {
const p = PHOTOS[id];
const pct = Math.min(100, Math.round(state.photoProgress[id] * 100));
const done = state.photosWiped[id];
dom.photoTitle.textContent = p.file;
dom.photoProgress.textContent = `Diusap: ${pct}%`;
dom.photoCaption.textContent = done ? p.revealNote : p.caption;
dom.photoWipeHint.classList.toggle('hidden', pct > 22 || done);
dom.photoSwipeGuide.classList.toggle('hidden', pct > 15 || done);
dom.photoFoundBadge.classList.toggle('hidden', !done);
dom.photoFoundBadge.textContent = `ANGKA: ${p.digit}`;
dom.photoStage.classList.toggle('alive', done);
dom.btnPhotoBright.classList.toggle('active', state.photosBright);
dom.btnPhotoBright.textContent = state.photosBright ? '☀ Cahaya: TERANG' : '☀ Terangkan Cahaya';
}
let wiping = false;
function handleWipeAt(clientX, clientY) {
if (state.activePhotoId === null) return;
const rect = dom.photoFogCanvas.getBoundingClientRect();
const x = ((clientX - rect.left) / rect.width) * 300;
const y = ((clientY - rect.top) / rect.height) * 340;
const fctx = dom.photoFogCanvas.getContext('2d');
fctx.save();
fctx.globalCompositeOperation = 'destination-out';
const grad = fctx.createRadialGradient(x, y, 8, x, y, 32);
grad.addColorStop(0, 'rgba(0,0,0,0.95)');
grad.addColorStop(1, 'rgba(0,0,0,0)');
fctx.fillStyle = grad;
fctx.beginPath();
fctx.arc(x, y, 32, 0, Math.PI * 2);
fctx.fill();
fctx.restore();
const id = state.activePhotoId;
const grid = state.photoGrids[id];
const gx = Math.floor((x / 300) * 12);
const gy = Math.floor((y / 340) * 14);
for (let dx = -1; dx <= 1; dx++) {
for (let dy = -1; dy <= 1; dy++) {
const nx = gx + dx;
const ny = gy + dy;
if (nx >= 0 && nx < 12 && ny >= 0 && ny < 14) {
grid[ny * 12 + nx] = 1;
}
}
}
let cleared = 0;
for (let i = 0; i < grid.length; i++) cleared += grid[i];
const ratio = cleared / grid.length;
state.photoProgress[id] = ratio;
if (!state.photosWiped[id] && ratio >= 0.35) {
state.photosWiped[id] = true;
state.foundDigits[id] = PHOTOS[id].digit;
AUDIO.playPelog(id + 1, id % 2 === 0 ? -0.4 : 0.4, 0.16);
AUDIO.playPhoneBuzz('double');
triggerGlitch(180);
dom.photoStage.classList.remove('just-found');
dom.photoFoundBadge.classList.remove('pop');
void dom.photoStage.offsetWidth;
dom.photoStage.classList.add('just-found');
dom.photoFoundBadge.classList.add('pop');
dom.codePreview.classList.add('glow');
setTimeout(() => dom.codePreview.classList.remove('glow'), 2200);
const wipedNow = state.photosWiped.filter(Boolean).length;
if (wipedNow >= 2 && !state.corruptNoteUnlocked) {
state.corruptNoteUnlocked = true;
state.notesRead = false;
showPush({
app: 'CATATAN RAKA',
title: 'File Rusak 23 Des Terpulihkan!',
text: 'Catatan terakhir Raka terbuka — ada peringatan tentang Bu Ratna!',
urgent: true,
icon: '📓',
target: 'notes'
});
}
if (wipedNow >= 3 && state.callTriggered && !state.call2Triggered) {
scheduleSecondCallSoon(7500);
}
if (state.foundDigits.every((d) => d !== null) && !state.clues.gallery) {
state.clues.gallery = true;
showPush({
app: 'GALERI',
title: 'Kode Gembok Lengkap: 4107',
text: 'Semua 4 foto terungkap! Dengarkan Rekaman Raka sebelum membuka pintu.',
icon: '🔑',
target: 'door'
});
}
updateHomeHUD();
}
updatePhotoMetaUI(id);
}
dom.photoFogCanvas.addEventListener('pointerdown', (e) => {
e.preventDefault();
wiping = true;
try { dom.photoFogCanvas.setPointerCapture(e.pointerId); } catch (_) {}
handleWipeAt(e.clientX, e.clientY);
});
dom.photoFogCanvas.addEventListener('pointermove', (e) => {
if (!wiping) return;
e.preventDefault();
handleWipeAt(e.clientX, e.clientY);
});
const endWipe = () => {
if (wiping && state.activePhotoId !== null) {
saveFogSnapshot(state.activePhotoId);
}
wiping = false;
};
dom.photoFogCanvas.addEventListener('pointerup', endWipe);
dom.photoFogCanvas.addEventListener('pointercancel', endWipe);
dom.btnPhotoBright.addEventListener('click', () => {
AUDIO.playClick(700);
state.photosBright = !state.photosBright;
if (state.activePhotoId !== null) {
drawHauntedPhoto(dom.photoBaseCanvas.getContext('2d'), state.activePhotoId, state.photosBright);
updatePhotoMetaUI(state.activePhotoId);
}
});
dom.btnPhotoReset.addEventListener('click', () => {
if (state.activePhotoId === null) return;
AUDIO.playClick(420);
const id = state.activePhotoId;
fillFogLayer(dom.photoFogCanvas.getContext('2d'));
state.photoGrids[id].fill(0);
state.photoProgress[id] = 0;
saveFogSnapshot(id);
updatePhotoMetaUI(id);
});
dom.galBack.addEventListener('click', () => {
AUDIO.playClick(500);
if (state.activePhotoId !== null) {
renderGalleryGrid();
} else {
openView('home');
}
});
function renderVoiceList() {
dom.voiceList.innerHTML = '';
VOICE_NOTES.forEach((v) => {
const playing = state.voice.playingId === v.id;
const heard = !!state.voice.heard[v.id];
const item = document.createElement('button');
item.type = 'button';
item.className = `voice-item${playing ? ' playing' : ''}`;
item.innerHTML = `
<div class="voice-play-icon">${playing ? '⏹' : '▶'}</div>
<div class="voice-info">
<div class="voice-title">${v.title}</div>
<div class="voice-meta">${v.meta}</div>
</div>
${heard ? '<span class="voice-done">✓ DIPUTAR</span>' : ''}
`;
item.addEventListener('click', () => {
AUDIO.playClick();
if (playing) {
stopVoiceNote();
} else {
playVoiceNote(v.id);
}
});
dom.voiceList.appendChild(item);
});
}
function playVoiceNote(id) {
const rec = VOICE_NOTES.find((v) => v.id === id);
if (!rec) return;
state.voice.playingId = id;
state.voice.elapsed = 0;
state.voice.cueIdx = 0;
dom.vvStatus.textContent = `MEMUTAR • ${rec.id.toUpperCase()}`;
dom.voiceTranscript.textContent = 'Memutar pita suara...';
AUDIO.playStatic(0.25, 0.12);
renderVoiceList();
}
function stopVoiceNote(completed = false) {
const id = state.voice.playingId;
if (completed && id) {
state.voice.heard[id] = true;
const allHeard = VOICE_NOTES.every((v) => state.voice.heard[v.id]);
if ((allHeard || id === 'rec3') && !state.clues.voice) {
state.clues.voice = true;
showPush({
app: 'REKAMAN',
title: 'Peringatan Terakhir Raka Terbuka',
text: 'Ingat pesan REC_03: Tembak FLASH ke balik pintu dulu sebelum melangkah keluar!',
icon: '🎙️'
});
scheduleIncomingCallSoon(7000);
}
updateHomeHUD();
}
state.voice.playingId = null;
dom.vvStatus.textContent = completed ? 'REKAMAN SELESAI' : 'SIAP DIPUTAR';
renderVoiceList();
}
function triggerVoiceCueSfx(sfx) {
if (sfx === 'dogFootsteps') {
AUDIO.playDogHowl(-0.75);
if (proAudio) proAudio.playVocalHorror('distant_sob', -1.0, 0, -0.8, 0.62);
setTimeout(() => AUDIO.playFootstep(-0.5, 0.22), 1400);
setTimeout(() => AUDIO.playFootstep(0.15, 0.26), 2100);
} else if (sfx === 'scratchKnock') {
AUDIO.playDoorScratch(0);
setTimeout(() => {
AUDIO.playKnock(0, 3, 0.28);
if (proAudio) proAudio.playSpatialKnock(0, 0, -0.45, 3, 0.85);
AUDIO.playPhoneBuzz('triple');
}, 850);
} else if (sfx === 'whisperLeft') {
AUDIO.playWhisper(-0.75, 1.4);
if (proAudio) proAudio.playVocalHorror('whisper_close', -1.1, 0, 0.6, 0.88);
} else if (sfx === 'bedPelog') {
AUDIO.playBedCreak(0.45);
if (proAudio) proAudio.playVocalHorror('distant_sob', 0.75, 0, 0.35, 0.68);
setTimeout(() => AUDIO.playPelog(0, -0.4, 0.15), 900);
} else if (sfx === 'musicBoxPelog') {
AUDIO.playMusicBox(0.55);
if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0.95, 0.1, -0.4, 0.76);
setTimeout(() => AUDIO.playPelog(4, 0.7, 0.16), 1300);
} else if (sfx === 'static') {
AUDIO.playStatic(0.45, 0.16);
} else if (sfx === 'heartCreak') {
AUDIO.playHeartbeat(0.32);
setTimeout(() => AUDIO.playBedCreak(-0.4), 520);
setTimeout(() => AUDIO.playHeartbeat(0.34), 1050);
} else if (sfx === 'scratchWhisper') {
AUDIO.playDoorScratch(0.3);
setTimeout(() => {
AUDIO.playWhisper(0.8, 1.4);
if (proAudio) proAudio.playVocalHorror('whisper_close', 1.1, 0, 0.55, 0.92);
}, 750);
} else if (sfx === 'cut') {
AUDIO.playFlash();
if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0, 0, 0.2, 0.82);
setTimeout(() => {
AUDIO.playStatic(0.6, 0.28);
triggerGlitch(320);
}, 950);
}
}
function updateVoicePlayback(dt) {
const canvas = dom.voiceCanvas;
const ctx = canvas.getContext('2d');
const w = canvas.width;
const h = canvas.height;
ctx.clearRect(0, 0, w, h);
ctx.strokeStyle = 'rgba(255,255,255,0.08)';
ctx.beginPath();
ctx.moveTo(0, h / 2);
ctx.lineTo(w, h / 2);
ctx.stroke();
if (!state.voice.playingId) {
dom.vvTimer.textContent = '00:00 / 00:00';
return;
}
const rec = VOICE_NOTES.find((v) => v.id === state.voice.playingId);
if (!rec) return;
state.voice.elapsed += dt;
AUDIO.voiceLevel = Math.max(0.18, AUDIO.voiceLevel * 0.92);
while (state.voice.cueIdx < rec.cues.length && state.voice.elapsed >= rec.cues[state.voice.cueIdx].t) {
const cue = rec.cues[state.voice.cueIdx];
dom.voiceTranscript.textContent = cue.text;
triggerVoiceCueSfx(cue.sfx);
state.voice.cueIdx++;
}
const cur = Math.min(rec.duration, Math.floor(state.voice.elapsed));
dom.vvTimer.textContent = `00:${String(cur).padStart(2, '0')} / 00:${String(rec.duration).padStart(2, '0')}`;
const bars = 36;
const step = w / bars;
const t = performance.now() * 0.009;
for (let i = 0; i < bars; i++) {
const wave = Math.abs(Math.sin(t + i * 0.42) * Math.cos(t * 0.6 - i * 0.18));
const amp = (0.14 + wave * (0.45 + AUDIO.voiceLevel * 0.5)) * (h * 0.85);
ctx.fillStyle = AUDIO.voiceLevel > 0.65 ? '#f87171' : '#e0353f';
ctx.fillRect(i * step + 2, (h - amp) / 2, step - 4, amp);
}
if (state.voice.elapsed >= rec.duration) {
stopVoiceNote(true);
}
}
dom.voiceBack.addEventListener('click', () => {
AUDIO.playClick(500);
openView('home');
});
function setCameraDir(dir) {
const clamped = Math.max(0, Math.min(2, dir));
if (clamped !== state.camDir) {
state.camDir = clamped;
AUDIO.playClick(520 + clamped * 60);
}
updateCameraUI();
}
function updateCameraUI() {
dom.camDirLabel.textContent = DIR_LABELS[state.camDir];
const active = state.haunt.phase === 'active' || state.haunt.phase === 'warning';
const isThreatActive = state.haunt.phase === 'active';
document.querySelectorAll('.dir-tab').forEach((btn) => {
const d = Number(btn.dataset.dir);
btn.classList.toggle('active', d === state.camDir);
btn.classList.toggle('threat', isThreatActive && d === state.haunt.dir);
});
const ready = state.flashCooldown <= 0;
dom.camFlashState.textContent = ready ? '⚡ SIAP' : `⏳ ${state.flashCooldown.toFixed(1)}s`;
dom.camFlashState.classList.toggle('cooling', !ready);
dom.btnCamFlash.classList.toggle('disabled', !ready);
const leftHint = active && state.haunt.dir < state.camDir;
const rightHint = active && state.haunt.dir > state.camDir;
const frontHint = active && state.haunt.dir === state.camDir;
dom.camPanLeft.classList.toggle('hint', leftHint);
dom.camPanRight.classList.toggle('hint', rightHint);
dom.camRadarLeft.classList.toggle('on', leftHint);
dom.camRadarRight.classList.toggle('on', rightHint);
dom.camRadarTop.classList.toggle('on', frontHint);
if (active && state.haunt.dir !== state.camDir) {
dom.camThreatHint.classList.remove('hidden');
dom.camThreatHint.textContent = leftHint ? '← SUARA DARI ARAH KIRI!' : 'SUARA DARI ARAH KANAN! →';
} else if (frontHint) {
dom.camThreatHint.classList.remove('hidden');
dom.camThreatHint.textContent = '⚠️ DI DEPANMU! TEKAN FLASH SEKARANG!';
} else {
dom.camThreatHint.classList.add('hidden');
}
}
function fireCameraFlash() {
if (state.flashCooldown > 0 || state.ended) return;
state.flashCooldown = 1.6;
state.flashRevealTimer = 0.26;
const h = state.haunt;
const hit = (h.phase === 'active' || h.phase === 'warning') && state.camDir === h.dir;
state.flashBurnTimer = hit ? 0.68 : 0.36;
state.flashBurnHit = hit;
state.flashBurnGhostType = h.ghostType;
state.flashBurnApproach = h.phase === 'warning' ? 0.22 : h.approach;
state.flashBurnDir = state.camDir;
state.battery = Math.max(0, state.battery - 2);
AUDIO.playFlash();
triggerFlashPop();
if (darkAdapt) darkAdapt.triggerFlash(1.0);
AUDIO.vibrate(45);
updateHomeHUD();
if (hit) {
h.phase = 'recoil';
state.repelled++;
AUDIO.playRecoil();
AUDIO.setTension(0.2);
dom.camStatusMsg.textContent = '⚡ KENA! Sosok itu mundur terkena kilatan flash!';
setTimeout(() => {
if (state.ended) return;
h.phase = 'idle';
h.approach = 0;
h.timer = Math.max(15, 25 - state.repelled * 2);
AUDIO.setCrickets(true);
AUDIO.setTension(0.12);
updateHauntUI();
updateCameraUI();
dom.camStatusMsg.textContent = 'Sudut kamar kembali sepi. Jangkrik mulai terdengar lagi.';
}, 1100);
} else if (h.phase === 'active' || h.phase === 'warning') {
dom.camStatusMsg.textContent = 'Bukan di arah ini! Geser Kiri / Kanan sesuai arah suara!';
} else {
dom.camStatusMsg.textContent = 'Tidak ada sosok di sudut ini. Hemat baterai flash.';
}
updateCameraUI();
}
dom.camPanLeft.addEventListener('click', () => setCameraDir(state.camDir - 1));
dom.camPanRight.addEventListener('click', () => setCameraDir(state.camDir + 1));
document.querySelectorAll('.dir-tab').forEach((btn) => {
btn.addEventListener('click', () => setCameraDir(Number(btn.dataset.dir)));
});
dom.btnCamFlash.addEventListener('click', fireCameraFlash);
let camSwipeX = null;
dom.camStage.addEventListener('pointerdown', (e) => {
if (e.target.closest('button')) return;
camSwipeX = e.clientX;
});
dom.camStage.addEventListener('pointerup', (e) => {
if (camSwipeX === null) return;
const dx = e.clientX - camSwipeX;
camSwipeX = null;
if (Math.abs(dx) > 36) {
setCameraDir(dx > 0 ? state.camDir - 1 : state.camDir + 1);
}
});
function drawCamGhost(ctx, w, h, ghostType, prog, flashLit, recoil, t) {
const stage = prog < 0.35 ? 1 : (prog < 0.72 ? 2 : 3);
const kind = ghostType === 'pocong' ? 'pocong' : 'kuntilanak';
if (FX) {
const jitterX = Math.sin(t * (recoil ? 24 : 9)) * (recoil ? 14 : (stage === 3 ? 6 : 2));
const jitterY = stage === 3 ? Math.cos(t * 14) * 3 : 0;
if (stage === 1) {
// STAGE 1: Far looming chiaroscuro apparition with 6 FPS uncanny stutter
const vis = flashLit ? 0.88 : Math.min(0.68, 0.28 + prog * 1.15);
FX.drawChiaroscuroGhost(ctx, w / 2 + jitterX, 206, 0.78 + prog * 0.52, kind, t, vis, {
fps: 6,
jitter: recoil ? 3.5 : 0.85,
eyeColor: flashLit ? '#ef4444' : 'rgba(210, 255, 232, 0.88)'
});
} else if (stage === 2) {
// STAGE 2: Mid-range approaching Indonesian Pocong / Kuntilanak (6 FPS stutter)
const sc = 1.2 + (prog - 0.35) * 1.5;
const vis = recoil ? 0.95 : (flashLit ? 0.98 : Math.min(0.94, 0.56 + prog * 0.42));
FX.drawChiaroscuroGhost(ctx, w / 2 + jitterX, 214 + (prog - 0.35) * 34, sc, kind, t, vis, {
fps: 6,
jitter: recoil ? 4.4 : 1.5,
scream: recoil || flashLit,
hands: true,
eyeColor: flashLit || recoil ? '#ef4444' : 'rgba(232, 244, 242, 0.88)'
});
} else {
// STAGE 3: Terrifying close-up right at the camera lens!
const zoom = 2.3 + (prog - 0.72) * 2.4;
FX.drawChiaroscuroGhost(ctx, w / 2 + jitterX, h * 0.55 + jitterY, zoom, kind, t, 0.98, {
fps: 6,
jitter: recoil ? 5.2 : 2.8,
scream: true,
hands: true,
eyeColor: '#ff2b3a'
});
}
return;
}
const jitterX = Math.sin(t * (recoil ? 22 : 9)) * (recoil ? 14 : (stage === 3 ? 5 : 2));
const jitterY = stage === 3 ? Math.cos(t * 14) * 3 : 0;
const alpha = recoil ? 0.94 : (flashLit ? 0.98 : Math.min(0.92, 0.25 + prog * 0.68));
ctx.save();
ctx.translate(w / 2 + jitterX, h * 0.54 + jitterY);
ctx.fillStyle = `rgba(210, 224, 222, ${alpha})`;
ctx.beginPath(); ctx.ellipse(0, 0, 24 * stage, 34 * stage, 0, 0, Math.PI * 2); ctx.fill();
ctx.restore();
}
function renderCameraCanvas(dt) {
if (state.activeView !== 'camera') return;
const ctx = dom.camCanvas.getContext('2d');
const w = dom.camCanvas.width;
const h = dom.camCanvas.height;
const flashLit = state.flashRevealTimer > 0;
const burnActive = !flashLit && state.flashBurnTimer > 0;
const t = performance.now() * 0.001;
const haunt = state.haunt;
const camTension = haunt.phase === 'active'
? Math.min(1, 0.48 + haunt.approach * 0.52)
: (haunt.phase === 'warning' ? 0.44 : Math.max(0.16, ((100 - state.sanity) / 100) * 0.6));
// Night-vision tinted room base
const bg = ctx.createRadialGradient(w / 2, h * 0.45, 24, w / 2, h * 0.5, w * 0.85);
if (flashLit) {
bg.addColorStop(0, '#303b46');
bg.addColorStop(1, '#121820');
} else {
bg.addColorStop(0, '#0a1312');
bg.addColorStop(1, '#020405');
}
ctx.fillStyle = bg;
ctx.fillRect(0, 0, w, h);
if (FX) {
FX.applyGrunge(ctx, 0, 0, w, 342, 'plaster', flashLit ? 0.34 : 0.48, 701 + state.camDir * 17);
FX.applyGrunge(ctx, 0, 342, w, h - 342, 'tile', flashLit ? 0.32 : 0.44, 731 + state.camDir * 13);
}
// Floor baseboard perspective line
ctx.strokeStyle = flashLit ? 'rgba(220,235,245,0.42)' : 'rgba(110,160,145,0.18)';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(0, 342); ctx.lineTo(w, 342); ctx.stroke();
if (state.camDir === 0) {
// KIRI: Detailed Jendela Belakang + Moonlit Haze + Animated Rain + Swaying Banana Leaves
ctx.fillStyle = flashLit ? '#1a2938' : '#050c12';
ctx.fillRect(42, 48, 236, 224);
// Moon haze outside window
const mh = ctx.createRadialGradient(212, 92, 6, 212, 92, 66);
mh.addColorStop(0, flashLit ? 'rgba(200,230,255,0.32)' : 'rgba(120,165,180,0.16)');
mh.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = mh;
ctx.fillRect(42, 48, 236, 224);
// Swaying banana leaves outside
const sw = Math.sin(t * 2.8) * 5;
ctx.fillStyle = '#030709';
ctx.beginPath(); ctx.moveTo(42, 170); ctx.quadraticCurveTo(118, 128 + sw, 174, 166 + sw); ctx.lineTo(42, 212); ctx.fill();
ctx.beginPath(); ctx.moveTo(278, 122); ctx.quadraticCurveTo(212, 144 - sw, 184, 194 - sw); ctx.lineTo(278, 172); ctx.fill();
// Rain streaks
ctx.strokeStyle = 'rgba(160, 215, 220, 0.16)';
ctx.lineWidth = 1;
for (let r = 0; r < 14; r++) {
const rx = 48 + ((r * 31 + t * 48) % 220);
const ry = 54 + ((r * 47 + t * 140) % 208);
ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
}
// Timber frame & iron bars
ctx.strokeStyle = flashLit ? 'rgba(180,150,125,0.65)' : 'rgba(90,120,115,0.28)';
ctx.lineWidth = 5;
ctx.strokeRect(42, 48, 236, 224);
ctx.lineWidth = 2;
ctx.beginPath();
for (let x = 86; x < 268; x += 44) {
ctx.moveTo(x, 48); ctx.lineTo(x, 272);
}
ctx.moveTo(42, 160); ctx.lineTo(278, 160);
ctx.stroke();
if (FX) FX.applyGrunge(ctx, 42, 48, 236, 224, 'wood', 0.22, 743);
// Wall damp stain under sill
ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
ctx.fillRect(62, 275, 92, 28);
} else if (state.camDir === 1) {
// TENGAH: Detailed Pintu Kamar 07 + Chain Padlock + Flickering Hallway Gap Light + Wall Switch
ctx.fillStyle = flashLit ? '#291f1c' : '#0b0c0e';
ctx.fillRect(72, 34, 176, 308);
if (FX) FX.applyGrunge(ctx, 72, 34, 176, 308, 'wood', flashLit ? 0.44 : 0.56, 751);
ctx.strokeRect(72, 34, 176, 308);
// Bevelled door panels
ctx.strokeRect(92, 58, 136, 108);
ctx.strokeRect(92, 186, 136, 136);
// Rusted chain & brass padlock
ctx.strokeStyle = flashLit ? '#cbd5e1' : 'rgba(148,163,184,0.38)';
ctx.lineWidth = 2.5;
ctx.beginPath(); ctx.moveTo(202, 198); ctx.quadraticCurveTo(222, 214, 246, 196); ctx.stroke();
ctx.fillStyle = flashLit ? '#fde047' : '#64748b';
ctx.fillRect(216, 194, 14, 22);
if (FX) FX.applyGrunge(ctx, 198, 186, 52, 38, 'rust', 0.48, 757);
// Wall light switch beside door
ctx.strokeStyle = flashLit ? 'rgba(220,235,245,0.4)' : 'rgba(120,150,145,0.22)';
ctx.strokeRect(32, 164, 18, 26);
// Faint cold hallway light seeping from under the door (flickers if haunt active!)
const gapFlicker = (haunt.phase === 'active' && haunt.dir === 1 && Math.sin(t * 32) > 0.4) ? 0.15 : 1;
const gapGlow = ctx.createLinearGradient(72, 342, 72, 368);
gapGlow.addColorStop(0, `rgba(148, 197, 255, ${(flashLit ? 0.25 : 0.22) * gapFlicker})`);
gapGlow.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = gapGlow;
ctx.fillRect(72, 342, 176, 26);
} else {
// KANAN: Wooden Wardrobe (ajar dark gap) + Cracked Mirror with Cold Reflection
ctx.fillStyle = flashLit ? '#241e1a' : '#090a0b';
ctx.fillRect(24, 40, 138, 302);
if (FX) FX.applyGrunge(ctx, 24, 40, 138, 302, 'wood', flashLit ? 0.42 : 0.54, 771);
ctx.strokeRect(24, 40, 138, 302);
// Slightly ajar dark crack in wardrobe door
ctx.fillStyle = '#010203';
ctx.fillRect(108, 42, 10, 298);
ctx.fillStyle = flashLit ? '#94a3b8' : '#475569';
ctx.fillRect(98, 182, 4, 18);
// Wall mirror with cold specular sheen & spiderweb cracks
const mr = ctx.createLinearGradient(182, 66, 292, 264);
mr.addColorStop(0, flashLit ? '#314456' : '#0f1b22');
mr.addColorStop(0.5, flashLit ? '#202d3a' : '#091116');
mr.addColorStop(1, '#05080b');
ctx.fillStyle = mr;
ctx.fillRect(182, 66, 110, 198);
if (FX) FX.applyGrunge(ctx, 182, 66, 110, 198, 'plaster', 0.28, 779);
ctx.strokeRect(182, 66, 110, 198);
// Specular diagonal reflection
ctx.fillStyle = 'rgba(200, 235, 255, 0.06)';
ctx.beginPath(); ctx.moveTo(192, 66); ctx.lineTo(228, 66); ctx.lineTo(182, 148); ctx.lineTo(182, 108); ctx.fill();
// Spiderweb mirror cracks
ctx.strokeStyle = flashLit ? 'rgba(240,248,255,0.6)' : 'rgba(160,195,205,0.32)';
ctx.lineWidth = 1.4;
ctx.beginPath();
ctx.moveTo(244, 152); ctx.lineTo(190, 90);
ctx.moveTo(244, 152); ctx.lineTo(286, 112);
ctx.moveTo(244, 152); ctx.lineTo(214, 246);
ctx.moveTo(244, 152); ctx.lineTo(288, 224);
ctx.stroke();
}
const visibleHere = (haunt.phase === 'active' || haunt.phase === 'warning' || haunt.phase === 'recoil') && haunt.dir === state.camDir;
if (visibleHere) {
const prog = haunt.phase === 'warning' ? 0.16 : haunt.approach;
drawCamGhost(ctx, w, h, haunt.ghostType, prog, flashLit, haunt.phase === 'recoil', t);
}
// Brief inverted-color retinal flash afterimage burn-in!
if (burnActive && state.flashBurnHit && state.flashBurnDir === state.camDir) {
const burnAlpha = Math.min(0.65, state.flashBurnTimer * 1.1);
ctx.save();
ctx.globalCompositeOperation = 'difference';
ctx.globalAlpha = burnAlpha;
drawCamGhost(ctx, w, h, state.flashBurnGhostType, state.flashBurnApproach, true, false, t);
ctx.fillStyle = 'rgba(210, 245, 255, 0.16)';
ctx.fillRect(0, 0, w, h);
ctx.restore();
}
// Peripheral "did I just see that?!" edge apparition
if (peripheral) {
const lookingSide = state.camDir === 0 ? -1 : (state.camDir === 2 ? 1 : 0);
peripheral.update(dt, camTension, lookingSide);
peripheral.draw(ctx, w, h, t);
}
// Post-flash real eye dark-adaptation glare & brief pitch-black blindness
if (darkAdapt) {
darkAdapt.draw(ctx, w, h);
}
// Analog VHS post-pass (film grain, Bayer dither, tracking tear, chiaroscuro vignette)
if (FX) {
FX.drawPostFX(ctx, w, h, t, camTension, 'vhs');
}
// Drifting NVG horizontal scan bar
const scanY = (t * 170) % h;
const scanGrad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 14);
scanGrad.addColorStop(0, 'rgba(134, 239, 172, 0)');
scanGrad.addColorStop(0.5, 'rgba(134, 239, 172, 0.08)');
scanGrad.addColorStop(1, 'rgba(134, 239, 172, 0)');
ctx.fillStyle = scanGrad;
ctx.fillRect(0, scanY - 14, w, 28);
// Viewfinder corner brackets
ctx.strokeStyle = 'rgba(134, 239, 172, 0.38)';
ctx.lineWidth = 1.5;
const b = 18;
ctx.beginPath();
ctx.moveTo(16, 16 + b); ctx.lineTo(16, 16); ctx.lineTo(16 + b, 16);
ctx.moveTo(w - 16 - b, 16); ctx.lineTo(w - 16, 16); ctx.lineTo(w - 16, 16 + b);
ctx.moveTo(16, h - 16 - b); ctx.lineTo(16, h - 16); ctx.lineTo(16 + b, h - 16);
ctx.moveTo(w - 16 - b, h - 16); ctx.lineTo(w - 16, h - 16); ctx.lineTo(w - 16, h - 16 - b);
ctx.stroke();
ctx.fillStyle = 'rgba(200, 230, 210, 0.72)';
ctx.font = '10px monospace';
ctx.fillText(`ISO 3200  F/1.8  ${localHHMM()}`, 18, h - 46);
}
function updateHaunting(dt) {
if (!state.unlocked || state.ended || state.callActive || state.padlockUnlocked) return;
const h = state.haunt;
if (state.flashCooldown > 0) {
state.flashCooldown = Math.max(0, state.flashCooldown - dt);
if (state.activeView === 'camera') updateCameraUI();
}
if (state.flashRevealTimer > 0) {
state.flashRevealTimer = Math.max(0, state.flashRevealTimer - dt);
}
if (state.flashBurnTimer > 0) {
state.flashBurnTimer = Math.max(0, state.flashBurnTimer - dt);
}
if (h.phase === 'idle') {
// Fairness pause: gently hold idle haunt countdown during Voice Notes & Door Padlock/Climax moments
const storyBusy = !!state.voice.playingId || state.activeView === 'door';
if (!storyBusy) {
h.timer -= dt;
if (h.timer <= 0) {
startHauntWarning();
}
}
} else if (h.phase === 'warning') {
h.timer -= dt;
if (h.timer <= 0) {
h.phase = 'active';
h.approach = 0.08;
h.cueTimer = 2.6;
if (proAudio) proAudio.triggerVacuumSilence(1.3, AUDIO.master);
updateHauntUI();
if (state.activeView === 'camera') updateCameraUI();
}
} else if (h.phase === 'active') {
h.approach += dt / 15.5;
AUDIO.setTension(0.4 + Math.min(0.6, h.approach * 0.6));
h.cueTimer -= dt;
if (h.cueTimer <= 0) {
h.cueTimer = 2.9 - h.approach * 1.1;
const pan = DIR_PANS[h.dir];
const x3d = DIR_HRTF_X[h.dir];
if (Math.random() < 0.5) {
AUDIO.playWhisper(pan, 1.0);
if (proAudio) {
const vKind = h.ghostType === 'kuntilanak' && Math.random() < 0.5 ? 'kuntilanak_laugh' : 'whisper_close';
proAudio.playVocalHorror(vKind, x3d, 0, 0.35 - h.approach * 0.55, 0.68 + h.approach * 0.35);
}
} else {
AUDIO.playFootstep(pan, 0.28);
if (proAudio && Math.random() < 0.65) {
proAudio.playVocalHorror('distant_sob', x3d, 0, -0.3, 0.55 + h.approach * 0.3);
}
}
if (Math.random() < 0.45) triggerGlitch(140);
}
if (h.approach >= 1.0) {
handleEntityStrike();
}
}
}
function startHauntWarning() {
const h = state.haunt;
h.phase = 'warning';
h.timer = 4.2;
h.dir = Math.floor(Math.random() * 3);
h.ghostType = Math.random() < 0.6 ? 'kuntilanak' : 'pocong';
h.approach = 0;
AUDIO.setCrickets(false);
AUDIO.setTension(0.45);
const pan = DIR_PANS[h.dir];
const x3d = DIR_HRTF_X[h.dir];
if (Math.random() < 0.55) {
AUDIO.playKnock(pan, 3, 0.25);
if (proAudio) {
proAudio.playSpatialKnock(x3d, 0, -0.45, 3, 0.85);
proAudio.playVocalHorror(h.ghostType === 'kuntilanak' ? 'kuntilanak_laugh' : 'distant_sob', x3d, 0.05, -0.5, 0.78);
}
} else {
AUDIO.playWhisper(pan, 1.3);
if (proAudio) {
proAudio.playVocalHorror(h.ghostType === 'kuntilanak' ? 'kuntilanak_laugh' : 'whisper_close', x3d, 0, 0.4, 0.82);
}
}
triggerGlitch(280);
AUDIO.vibrate([120, 80, 120], 'light');
updateHauntUI();
if (state.activeView === 'camera') {
updateCameraUI();
dom.camStatusMsg.textContent = 'Jangkrik mendadak hening! Cari sosoknya dan tekan FLASH!';
} else {
showPush({
app: 'PERINGATAN',
title: 'ADA SESUATU DI KAMAR!',
text: 'Jangkrik berhenti! Segera buka KAMERA dan usir pakai FLASH!',
urgent: true,
target: 'camera'
});
}
}
function handleEntityStrike() {
const h = state.haunt;
AUDIO.playStinger();
triggerGlitch(520);
state.sanity = Math.max(0, state.sanity - 50);
updateHomeHUD();
if (state.sanity <= 0) {
if (FX) FX.triggerCinematicScare({ kind: 'kuntilanak' });
if (proAudio) proAudio.playVocalHorror('shriek_scare', 0, 0, -0.15, 1.0);
triggerEnding('gameover', 'Sosok Kamar 07 berhasil mencapai dirimu sebelum cahaya flash sempat mengusirnya. Layar HP Raka meredup… kini ada satu lagi penghuni di Kamar 07.');
return;
}
h.phase = 'idle';
h.approach = 0;
h.timer = 19;
AUDIO.setCrickets(true);
AUDIO.setTension(0.28);
updateHauntUI();
if (state.activeView === 'camera') updateCameraUI();
showPush({
app: 'KEWARASAN MENIPIS',
title: 'Ia baru saja menyentuhmu!',
text: 'Kewarasan tersisa 50%! Jangan terlambat membuka Kamera lagi!',
urgent: true,
target: 'camera'
});
}
let callScheduleTimer = null;
let callScriptTimers = [];
function scheduleIncomingCallSoon(delayMs) {
if (state.callTriggered || state.ended) return;
clearTimeout(callScheduleTimer);
callScheduleTimer = setTimeout(() => {
if (state.callTriggered || state.ended || state.padlockUnlocked) return;
if (state.haunt.phase !== 'idle') {
scheduleIncomingCallSoon(5000);
return;
}
triggerIncomingCall('raka');
}, delayMs);
}
let call2ScheduleTimer = null;
function scheduleSecondCallSoon(delayMs) {
if (state.call2Triggered || state.ended) return;
clearTimeout(call2ScheduleTimer);
call2ScheduleTimer = setTimeout(() => {
if (state.call2Triggered || state.ended || state.padlockUnlocked || state.callActive) return;
if (state.haunt.phase !== 'idle') {
scheduleSecondCallSoon(5500);
return;
}
triggerIncomingCall('ratna');
}, delayMs);
}
function triggerIncomingCall(type = 'raka') {
if (type === 'ratna') state.call2Triggered = true;
else state.callTriggered = true;
state.callType = type;
state.callActive = true;
state.callConnected = false;
dom.callStatus.textContent = 'PANGGILAN MASUK...';
dom.callAvatar.textContent = type === 'ratna' ? 'BR' : 'R';
dom.callName.textContent = type === 'ratna' ? 'BU RATNA (IBU KOS)' : 'RAKA (KAMAR 07)';
dom.callNumber.textContent = type === 'ratna' ? '+62 812-0007-XXXX' : '+62 813-0207-XXXX';
dom.callCaption.classList.add('hidden');
dom.callActions.classList.remove('hidden');
dom.btnCallHangup.classList.add('hidden');
dom.callOverlay.classList.remove('hidden');
AUDIO.setCrickets(false);
AUDIO.playPhoneBuzz('call');
AUDIO.startRingtone();
}
function closeCallOverlay() {
AUDIO.stopRingtone();
callScriptTimers.forEach((t) => clearTimeout(t));
callScriptTimers = [];
state.callActive = false;
state.callConnected = false;
dom.callOverlay.classList.add('hidden');
AUDIO.setCrickets(true);
}
dom.btnCallAccept.addEventListener('click', () => {
if (!state.callActive || state.callConnected) return;
state.callConnected = true;
AUDIO.stopRingtone();
AUDIO.playClick(600);
dom.callActions.classList.add('hidden');
dom.btnCallHangup.classList.remove('hidden');
dom.callCaption.classList.remove('hidden');
dom.callStatus.textContent = 'TERHUBUNG • 00:01';
const lines = state.callType === 'ratna'
? [
{ ms: 200, sec: '00:01', txt: '"Halo nak? Ini Bu Ratna… Ibu sudah berdiri di depan pintu Kamar 07."', sfx: 'static' },
{ ms: 2800, sec: '00:04', txt: '"Cepat buka gemboknya ya… matikan flash kamera, lampu kilatnya bikin mata ibu perih…"', sfx: 'bedCreak' },
{ ms: 5600, sec: '00:07', txt: '[Suara mendadak melambat & pecah jadi desis statis + garukan kayu] "B-buu… kaaa… p-pinnntu… krrzzzt—"', sfx: 'scratchStatic' },
{ ms: 8600, sec: '00:10', txt: '[Gamelan sumbang + bisikan dingin] "…aku bukan Bu Ratna." [TUT—]', sfx: 'cutPelog' }
]
: [
{ ms: 200, sec: '00:01', txt: '[Statis berat…] "Ha… lo…? Kamu… pegang HP-ku…?"', sfx: 'static' },
{ ms: 2600, sec: '00:04', txt: '"Jangan percaya kalau ada yang manggil dari balik pintu…"', sfx: 'whisper' },
{ ms: 5400, sec: '00:07', txt: '"Usap semua embun di foto Galeri… terus flash pintunya sebelum lari…"', sfx: 'pelog' },
{ ms: 8400, sec: '00:09', txt: '[Suara napas sangat dekat di telinga] "…dia sudah di sebelahmu." [TUT—]', sfx: 'cut' }
];
lines.forEach((l) => {
const id = setTimeout(() => {
if (!state.callActive) return;
dom.callStatus.textContent = `TERHUBUNG • ${l.sec}`;
dom.callCaption.textContent = l.txt;
if (l.sfx === 'static') AUDIO.playStatic(0.4, 0.16);
if (l.sfx === 'whisper') {
AUDIO.playWhisper(-0.5, 1.3);
if (proAudio) proAudio.playVocalHorror('whisper_close', -0.95, 0, 0.55, 0.85);
}
if (l.sfx === 'pelog') {
AUDIO.playPelog(4, 0.4, 0.14);
if (proAudio) proAudio.playVocalHorror('distant_sob', 0.6, 0, -0.5, 0.65);
}
if (l.sfx === 'bedCreak') {
AUDIO.playBedCreak(0.3);
if (proAudio) proAudio.playVocalHorror('distant_sob', 0.45, 0, -0.55, 0.58);
}
if (l.sfx === 'scratchStatic') {
AUDIO.playDoorScratch(0);
AUDIO.playStatic(0.7, 0.24);
if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 0, 0.25, 0.78);
triggerGlitch(320);
}
if (l.sfx === 'cut' || l.sfx === 'cutPelog') {
if (l.sfx === 'cutPelog') {
AUDIO.playMusicBox(-0.3);
if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', -0.55, 0.1, 0.45, 0.9);
} else if (proAudio) {
proAudio.playVocalHorror('whisper_close', 1.0, 0, 0.72, 0.95);
}
AUDIO.playStatic(0.45, 0.25);
triggerGlitch(320);
setTimeout(closeCallOverlay, 1200);
}
}, l.ms);
callScriptTimers.push(id);
});
});
dom.btnCallDecline.addEventListener('click', () => {
AUDIO.playClick(360);
const declinedType = state.callType;
closeCallOverlay();
setTimeout(() => {
if (state.ended) return;
AUDIO.playNotif(true);
AUDIO.playPhoneBuzz('triple');
const isRatna = declinedType === 'ratna';
const msg = isRatna
? 'Kok dimatikan nak? Ibu sudah berdiri tepat di depan pintu Kamar 07 nih…'
: 'Kenapa panggilanku ditolak? Padahal aku cuma berdiri di balik pintu kamarmu.';
const thread = isRatna ? chats.ratna : chats.unknown;
thread.messages.push({
from: 'in',
sender: isRatna ? 'Bu Ratna' : 'Tidak Dikenal',
text: msg,
time: localHHMM(),
creepy: true
});
thread.unread++;
updateHomeHUD();
showPush({
app: isRatna ? 'BU RATNA' : 'TIDAK DIKENAL',
title: isRatna ? 'Bu Ratna (Ibu Kos)' : 'Tidak Dikenal',
text: msg,
urgent: true,
target: isRatna ? 'chat:ratna' : 'chat:unknown'
});
}, 900);
});
dom.btnCallHangup.addEventListener('click', () => {
AUDIO.playClick(360);
closeCallOverlay();
});
function renderNotesScreen() {
state.notesRead = true;
updateHomeHUD();
dom.notesHdrSub.textContent = state.corruptNoteUnlocked
? '4 / 4 catatan terbaca • File rusak terpulihkan'
: '3 / 4 catatan • Usap 2 foto Galeri untuk membuka file rusak';
dom.notesList.innerHTML = '';
DIARY_NOTES.forEach((n) => {
const locked = n.corrupted && !state.corruptNoteUnlocked;
const card = document.createElement('article');
card.className = `note-card${locked ? ' locked' : (n.corrupted ? ' corrupted' : '')}`;
card.innerHTML = `
<div class="note-date">${n.date}</div>
<div class="note-title">${locked ? n.lockedTitle : n.title}</div>
<p class="note-body">${locked ? n.lockedBody : n.body}</p>
`;
dom.notesList.appendChild(card);
});
if (state.corruptNoteUnlocked) {
AUDIO.playStatic(0.22, 0.1);
}
}
dom.notesBack.addEventListener('click', () => {
AUDIO.playClick(500);
openView('home');
});
function renderDoorScreen() {
dom.doorPadlockStage.classList.toggle('hidden', state.padlockUnlocked);
dom.doorClimaxStage.classList.toggle('hidden', !state.padlockUnlocked);
const items = [
{ label: 'Pesan Kosan Melati (asal-usul Kamar 07)', ok: state.clues.chat },
{ label: `Galeri Foto (Kode: ${state.foundDigits.map((d) => d ?? '_').join('')})`, ok: state.clues.gallery },
{ label: 'Rekaman Raka (Aturan Keluar Pintu)', ok: state.clues.voice }
];
dom.doorChecklist.innerHTML = items.map((it) => `
<div class="dc-item ${it.ok ? 'ok' : ''}">
<span>${it.label}</span>
<strong>${it.ok ? '✓' : '…'}</strong>
</div>
`).join('');
updatePadlockDisplay();
}
function updatePadlockDisplay() {
const chars = [];
for (let i = 0; i < 4; i++) {
chars.push(state.padlockInput[i] || '_');
}
dom.padlockDisplay.textContent = chars.join(' ');
}
dom.padlockGrid.addEventListener('click', (e) => {
const btn = e.target.closest('button');
if (!btn || state.padlockUnlocked) return;
const p = btn.dataset.p;
const pa = btn.dataset.pa;
if (pa === 'clear') {
AUDIO.playClick(340);
state.padlockInput = '';
dom.padlockFeedback.textContent = '';
updatePadlockDisplay();
return;
}
if (pa === 'del') {
AUDIO.playClick(380);
state.padlockInput = state.padlockInput.slice(0, -1);
dom.padlockFeedback.textContent = '';
updatePadlockDisplay();
return;
}
if (p !== undefined && state.padlockInput.length < 4) {
AUDIO.playPinKey(p);
AUDIO.vibrate(14);
state.padlockInput += p;
updatePadlockDisplay();
if (state.padlockInput.length === 4) {
if (state.padlockInput === PADLOCK_CODE) {
state.padlockUnlocked = true;
state.haunt.phase = 'idle';
AUDIO.playUnlock();
AUDIO.setCrickets(false);
AUDIO.setTension(0.7);
AUDIO.playWhisper(0, 1.4);
updateHauntUI();
renderDoorScreen();
} else {
AUDIO.playError();
AUDIO.vibrate([60, 40, 60], 'light');
dom.padlockFeedback.textContent = 'Gembok macet! Cek 4 angka di Galeri (Lorong→Cermin→Jendela→Ranjang).';
setTimeout(() => {
state.padlockInput = '';
updatePadlockDisplay();
}, 360);
}
}
}
});
dom.btnChoiceFlash.addEventListener('click', () => {
AUDIO.playFlash();
triggerFlashPop();
AUDIO.playRecoil();
AUDIO.vibrate([70, 50, 140], 'hard');
setTimeout(() => {
AUDIO.playDawnChord();
triggerEnding(
'escape',
'Kilatan flash kamera menembus celah pintu—menampakkan sosok pucat berambut panjang yang ternyata berdiri tepat di hadapanmu! Ia menjerit mundur ke sudut tangga gelap. Kamu menerobos keluar lorong Kosan Melati tepat saat cahaya biru Subuh 04:30 mulai pecah di ujung jalan. Kamu selamat… namun saat menoleh ke layar HP Raka, hanya ada satu foto baru: Kamar 07 yang kini kosong.'
);
}, 620);
});
dom.btnChoiceRun.addEventListener('click', () => {
AUDIO.playStinger();
if (FX) FX.triggerCinematicScare({ kind: 'kuntilanak' });
if (proAudio) proAudio.playVocalHorror('shriek_scare', 0, 0, -0.15, 1.0);
triggerGlitch(650);
setTimeout(() => {
triggerEnding(
'trap',
'Kamu membuka pintu lebar-lebar dan berlari ke lorong gelap tanpa memeriksa dengan flash. Langkahmu bergema… namun bukannya keluar ke jalan, ujung lorong justru bermuara kembali ke pintu kayu bernomor 07. Pintu membanting terkunci di belakangmu. Di layar HP, muncul pesan baru dari dirimu sendiri: "Sekarang giliranmu menunggu pemilik HP berikutnya."'
);
}, 550);
});
dom.doorBack.addEventListener('click', () => {
AUDIO.playClick(500);
openView('home');
});
function triggerEnding(type, description) {
if (state.ended) return;
state.ended = true;
closeCallOverlay();
stopVoiceNote(false);
AUDIO.setTension(type === 'escape' ? 0 : 0.4);
AUDIO.setCrickets(false);
dom.hauntStrip.classList.add('hidden');
dom.vignette.classList.remove('danger');
const save = writeSave((d) => {
d.lastSeen = localHHMM();
if (type === 'escape') d.endings.escape = true;
else if (type === 'trap') d.endings.trap = true;
else {
d.endings.gameover = true;
d.deaths = (d.deaths || 0) + 1;
}
});
const unlockedCount = Object.values(save.endings).filter(Boolean).length;
const isGood = type === 'escape';
dom.screenEnding.classList.remove('hidden', 'good');
dom.screenEnding.classList.add('active');
if (isGood) dom.screenEnding.classList.add('good');
if (type === 'escape') {
dom.endingBadge.textContent = 'ENDING 1/3 • SELAMAT (TRUE ENDING)';
dom.endingTitle.textContent = 'SELAMAT DARI KAMAR 07';
} else if (type === 'trap') {
dom.endingBadge.textContent = 'ENDING 2/3 • TERJEBAK (TRAP ENDING)';
dom.endingTitle.textContent = 'TERJEBAK DI KAMAR 07';
} else {
dom.endingBadge.textContent = 'ENDING 3/3 • GAME OVER';
dom.endingTitle.textContent = 'TERTELAN KEGELAPAN';
}
dom.endingDesc.textContent = description;
const mins = Math.floor(state.elapsedSec / 60);
const secs = Math.floor(state.elapsedSec % 60);
const photosFound = state.photosWiped.filter(Boolean).length;
const voicesHeard = Object.keys(state.voice.heard).length;
dom.endingStats.innerHTML = `
<div class="stat-cell"><span>WAKTU BERTAHAN</span><strong>${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}</strong></div>
<div class="stat-cell"><span>SOSOK DIUSIR</span><strong>${state.repelled}x</strong></div>
<div class="stat-cell"><span>FOTO TERUNGKAP</span><strong>${photosFound} / 4</strong></div>
<div class="stat-cell"><span>ENDING TERBUKA</span><strong>${unlockedCount} / 3</strong></div>
<div class="stat-cell"><span>REKAMAN DIPUTAR</span><strong>${voicesHeard} / 3</strong></div>
<div class="stat-cell"><span>SISA BATERAI</span><strong>${Math.round(state.battery)}%</strong></div>
`;
renderEndingCollection();
}
function resetGame() {
AUDIO.playClick(600);
state.unlocked = false;
state.ended = false;
state.activeView = 'lock';
state.activeChatId = null;
state.activePhotoId = null;
state.battery = 68;
state.sanity = 100;
state.elapsedSec = 0;
state.pinInput = '';
state.padlockInput = '';
state.padlockUnlocked = false;
state.clues = { chat: false, gallery: false, voice: false };
state.foundDigits = [null, null, null, null];
state.repelled = 0;
state.callTriggered = false;
state.call2Triggered = false;
state.callType = 'raka';
state.callActive = false;
state.notesRead = false;
state.corruptNoteUnlocked = false;
batteryLowWarned = false;
batteryCritWarned = false;
state.camDir = 1;
state.flashCooldown = 0;
state.flashRevealTimer = 0;
state.flashBurnTimer = 0;
state.flashBurnHit = false;
state.photoAnimAcc = 0;
falseCueTimer = 15 + Math.random() * 10;
if (peripheral) peripheral.reset();
if (proAudio) proAudio.setInfrasound(0);
dom.phoneFrame.classList.remove('critical');
state.haunt = { phase: 'idle', timer: 24, dir: 1, approach: 0, ghostType: 'kuntilanak', cueTimer: 0 };
state.voice = { playingId: null, elapsed: 0, cueIdx: 0, heard: {} };
state.photosBright = false;
state.photosWiped = [false, false, false, false];
state.photoProgress = [0, 0, 0, 0];
chats = createInitialChats();
initPhotoGrids();
updatePinDots();
dom.pinPrompt.textContent = 'Masukkan PIN 4 Digit';
dom.pinPrompt.classList.remove('err');
dom.padlockFeedback.textContent = '';
dom.screenEnding.classList.add('hidden');
dom.screenEnding.classList.remove('active', 'good');
AUDIO.setCrickets(true);
AUDIO.setTension(0.1);
updateHomeHUD();
updateHauntUI();
openView('lock');
}
let lastFrame = performance.now();
let batteryAcc = 0;
let batteryLowWarned = false;
let batteryCritWarned = false;
function tick(now) {
const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
lastFrame = now;
if (state.started && !state.ended) {
if (state.unlocked) {
state.elapsedSec += dt;
if (!state.padlockUnlocked && !state.callActive) {
batteryAcc += dt;
if (batteryAcc >= 15) {
batteryAcc = 0;
state.battery = Math.max(0, state.battery - 1);
updateHomeHUD();
if (state.battery <= 20 && !batteryLowWarned) {
batteryLowWarned = true;
AUDIO.playLowBattery();
showPush({
app: 'BATERAI LEMAH',
title: 'Baterai tinggal 20%!',
text: 'Segera pecahkan kode gembok sebelum HP ini mati total!',
urgent: true
});
} else if (state.battery <= 10 && !batteryCritWarned) {
batteryCritWarned = true;
AUDIO.playLowBattery();
showPush({
app: 'BATERAI KRITIS',
title: 'Baterai tinggal 10%!',
text: 'Layar akan segera padam! Cepat buka Pintu Kamar 07!',
urgent: true,
target: 'door'
});
}
if (state.battery <= 0) {
if (FX) FX.triggerCinematicScare({ kind: 'kuntilanak' });
if (proAudio) proAudio.playVocalHorror('shriek_scare', 0, 0, -0.15, 1.0);
triggerEnding('gameover', 'Baterai HP Raka habis total (0%). Layar padam seketika, menyisakan kegelapan pekat di Kamar 07—dan suara napas tepat di sebelah telingamu.');
}
}
}
if (!state.callActive && state.haunt.phase === 'idle' && !state.padlockUnlocked && !state.voice.playingId && state.activeView !== 'camera' && state.activeView !== 'lock') {
falseCueTimer -= dt;
if (falseCueTimer <= 0) {
falseCueTimer = 17 + Math.random() * 14;
if (proAudio) {
const cues = ['handle', 'step_behind', 'creak'];
proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
}
}
}
if (!state.callTriggered && state.elapsedSec > 46 && state.haunt.phase === 'idle') {
triggerIncomingCall('raka');
}
if (state.callTriggered && !state.call2Triggered && state.elapsedSec > 95 && state.haunt.phase === 'idle' && !state.callActive && !state.padlockUnlocked) {
triggerIncomingCall('ratna');
}
}
if (darkAdapt) darkAdapt.update(dt);
updateHaunting(dt);
updateVoicePlayback(dt);
renderCameraCanvas(dt);
if (state.activeView === 'gallery' && state.activePhotoId !== null && state.photosWiped[state.activePhotoId]) {
state.photoAnimAcc += dt;
if (state.photoAnimAcc >= 0.085) {
state.photoAnimAcc = 0;
drawHauntedPhoto(dom.photoBaseCanvas.getContext('2d'), state.activePhotoId, state.photosBright, now * 0.001);
}
}
}
requestAnimationFrame(tick);
}
dom.btnPowerOn.addEventListener('click', () => {
AUDIO.init();
if (proAudio) {
proAudio.ensure(AUDIO.ctx);
proAudio.setMuted(AUDIO.muted);
proAudio.setInfrasound(1 - state.sanity / 100);
}
AUDIO.playUnlock();
AUDIO.vibrate(50);
writeSave((d) => {
d.plays = (d.plays || 0) + 1;
d.lastSeen = localHHMM();
});
state.started = true;
dom.screenSplash.classList.remove('active');
dom.screenSplash.classList.add('hidden');
dom.osShell.classList.remove('hidden');
openView('lock');
});
dom.btnMute.addEventListener('click', () => {
const muted = AUDIO.toggleMute();
if (proAudio) proAudio.setMuted(muted);
dom.btnMute.textContent = muted ? '🔇' : '🔊';
});
dom.hauntStrip.addEventListener('click', () => {
AUDIO.playClick(740);
openView('camera');
});
document.querySelectorAll('.app-tile').forEach((tile) => {
tile.addEventListener('click', () => {
AUDIO.playClick(640);
AUDIO.vibrate(14);
openView(tile.dataset.open);
});
});
dom.btnOpenDoor.addEventListener('click', () => {
AUDIO.playClick(620);
openView('door');
});
dom.navHome.addEventListener('click', () => {
if (!state.unlocked || state.ended) return;
AUDIO.playClick(520);
openView('home');
});
dom.navCam.addEventListener('click', () => {
if (!state.unlocked || state.ended) return;
AUDIO.playClick(700);
openView('camera');
});
dom.navBack.addEventListener('click', () => {
if (!state.unlocked || state.ended) return;
AUDIO.playClick(460);
if (state.activeView === 'chat' && state.activeChatId) {
renderChatList();
} else if (state.activeView === 'gallery' && state.activePhotoId !== null) {
renderGalleryGrid();
} else if (state.activeView !== 'home') {
openView('home');
}
});
dom.btnReplay.addEventListener('click', resetGame);
setInterval(() => {
if (!state.unlocked || state.ended) return;
const bars = dom.signalBars.querySelectorAll('.bar');
const level = state.haunt.phase !== 'idle' ? 0 : (1 + Math.floor(Math.random() * 2));
bars.forEach((b, i) => b.classList.toggle('on', i < level));
}, 3500);
initPhotoGrids();
updateClocks();
dom.btnMute.textContent = AUDIO.muted ? '🔇' : '🔊';
setInterval(updateClocks, 5000);
renderReturningNote();
updateHomeHUD();
requestAnimationFrame(tick);
})();
