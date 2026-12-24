"use strict";

// The briefing and the map share the campaign's zero-based stage index.
// Only reveal branch-specific information after the choice at Radio 93 FM.
const storyStages = [
  {
    act: 1,
    chapter: "Suara Sari",
    title: "Panggilan putus",
    destination: "Bundaran HI",
    why: "Adikmu Sari terjebak di ambulans bersama enam pasien dan sambungan radio kalian hampir putus.",
    action:
      "Ikuti panah kuning menuju pemancar dan bertahan di dalam lingkaran selama 12 detik. Saat listrik putus, dekati panel dua garis dan pilih Sambung.",
  },
  {
    act: 1,
    chapter: "Suara Sari",
    title: "Dosis untuk Dimas",
    destination: "IGD Cikini",
    why: "Begitu sinyal pulih, Sari memintamu mencari serum karena bekas gigitan di tangan Dimas mulai menghitam.",
    action:
      "Masuk ke IGD Cikini. Dekati meja berisi ampul bertutup merah di tengah gedung untuk mengambil serum secara otomatis.",
  },
  {
    act: 1,
    chapter: "Suara Sari",
    title: "Peron dua",
    destination: "Stasiun Gambir",
    why: "Pemancar kedua bisa melacak suara Sari yang memintamu datang ke peron dua sendirian.",
    action:
      "Cari pemancar di depan Stasiun Gambir. Bertahan di lingkaran kuning selama 16 detik agar sinyal terkunci.",
  },
  {
    act: 2,
    chapter: "Yang meniru kita",
    title: "Tarikan napas",
    destination: "Pasar Baru",
    why: "Suara yang mengulang napas Sari di Gambir kini memancing kawanan ke arah ambulans.",
    action:
      "Dekati penanda di Pasar Baru dan habisi Si Penjerit. Tembak beruntun saat ia menarik napas untuk menggagalkan jeritannya.",
  },
  {
    act: 2,
    chapter: "Yang meniru kita",
    title: "Suara pinjaman",
    destination: "Depot 17, Kemayoran",
    why: "Sekring di Depot 17 bisa menghidupkan server yang menyimpan rekaman pertama kasus peniruan suara.",
    action:
      "Masuk ke Depot 17 di Kemayoran. Dekati kotak bertuliskan SEKRING di tengah gudang untuk mengambilnya.",
  },
  {
    act: 2,
    chapter: "Yang meniru kita",
    title: "Rekaman pertama",
    destination: "Arsip Kota, Kota Tua",
    why: "Rekaman pasien pertama bisa membantumu melacak sumber suara yang memburu Sari.",
    action:
      "Masuk ke Arsip Kota dan dekati layar hijau di tengah gedung. Tetap dalam jarak 5 meter dari server selama 10 detik untuk menyalin rekaman.",
  },
  {
    act: 2,
    chapter: "Yang meniru kita",
    title: "Di balik bus",
    destination: "Glodok",
    why: "Rekaman mengarah ke Monas, tapi Si Jagal mengadang ambulans Sari di Glodok.",
    action:
      "Dekati penanda di Glodok dan kalahkan Si Jagal. Keluar dari lingkaran merah sebelum tinjunya menghantam aspal.",
  },
  {
    act: 3,
    chapter: "Dua ketuk",
    title: "Sambungan asing",
    destination: "Harmoni",
    why: "Kau perlu satu pemancar lagi untuk memandu Sari tanpa menyebut lokasinya di radio.",
    action:
      "Bertahan 20 detik di lingkaran pemancar Harmoni. Saat siaran terbelah, cabut panel tiga garis agar sambungan dua ketuk milik Sari tetap hidup.",
  },
  {
    act: 3,
    chapter: "Dua ketuk",
    title: "Jawaban Raka",
    destination: "Radio 93 FM, Tanah Abang",
    why: "Pilot tinggal punya satu penerbangan lagi saat kau mendengar dua ketuk, kode kalian sewaktu banjir.",
    get action() {
      const dual = (state === "menu" ? checkpoint : g)?.field?.quests?.every((q) => q === 2);
      return dual
        ? "Dekati konsol di tengah studio dan pilih siaran. Bayu, Mira, dan Ratih sudah siap membantu jika kau memilih Siaran ganda."
        : "Dekati konsol di tengah studio dan pilih siaran. Untuk membuka Siaran ganda, selesaikan dulu misi Bayu, Mira, dan Ratih lewat Jejak.";
    },
  },
  {
    act: 3,
    chapter: "Dua ketuk",
    title: "Sarang di Monas",
    destination: "Monas",
    get why() {
      const run = state === "menu" ? checkpoint : g;
      if (run?.field?.dual)
        return "Sari membawa pasien dan Bayu membawa sampel ke Monas, tapi Induk Wabah menutup jalur terbang.";
      return run?.convoy
        ? "Ambulans mengikuti tiga ketukanmu ke Monas, tapi pilot tak berani turun selama Induk Wabah masih hidup."
        : "Induk Wabah menghalangi helikopter yang akan membawa serum ke lab.";
    },
    action:
      "Dekati penanda di Monas dan habisi Induk Wabah. Saat jalur merah muncul, hindari terjangannya ke samping lalu tembak kepalanya.",
  },
  {
    act: 3,
    chapter: "Dua ketuk",
    title: "Penerbangan terakhir",
    destination: "Utara Monas",
    get why() {
      const run = state === "menu" ? checkpoint : g;
      if (run?.field?.dual)
        return "Ratih akan mengalihkan kawanan supaya para pasien dan sampel Mira bisa mencapai heli.";
      return run?.convoy
        ? "Sari butuh waktu untuk membawa keenam pasien ke helikopter."
        : "Pilot menunggumu di atas titik jemput untuk membawa serum ke lab.";
    },
    get action() {
      return (state === "menu" ? checkpoint : g)?.convoy
        ? "Masuk ke lingkaran kuning di bawah heli, di utara tugu. Bertahan selama 15 detik sampai ambulans merapat."
        : "Pergi ke sisi utara tugu. Berjalan ke bawah helikopter untuk langsung berangkat.";
    },
  },
];

// One actionable instruction at a time. The HUD supplies the destination and distance.
function storyOrder() {
  const i = g.stage;
  const dest = points[i];
  const d = delta(dest.x, dest.z);
  if (g.climbing) return "Naiki tangga";
  if (g.hiding) return "Keluar dari lemari";
  if (g.y >= 1.5 && d < 16) return "Turun ke jalan";
  if (g.relay) {
    const panel = relayClose();
    if (g.relay.split) {
      if (g.relay.lock > 0 || panel === 0) return "Cari panel 3 garis";
      if (panel !== 1) return "Dekati panel 3 garis";
      return mobile ? "Ketuk Cabut · 3 garis" : "G · Cabut panel 3 garis";
    }
    if (panel !== 0) return "Dekati panel 2 garis";
    return mobile ? "Ketuk Sambung · 2 garis" : "G · Sambung panel 2 garis";
  }
  if (dest.boss) {
    if (!g.boss) return ["", "", "", "Cari Induk Wabah", "Cari Si Penjerit", "Cari Si Jagal"][dest.boss];
    if (g.boss.warning > 0) {
      if (dest.boss === 4) return "Tembak Si Penjerit sekarang";
      if (dest.boss === 5) return "Keluar dari lingkaran merah";
      return "Hindari jalur merah";
    }
    if (g.boss.charge > 0) return "Menghindar ke samping";
    return dest.task;
  }
  if (dest.exit && !g.convoy) return "Dekati helikopter";
  if (dest.room) {
    if (i === 8 && g.leaveStudio && d <= 3.15) return "Mundur 4 m dari konsol";
    if (Math.abs(g.x - dest.x) >= 12 || Math.abs(g.z - dest.z) >= 12)
      return i === 8 ? "Masuk ke studio 93 FM" : "Masuk ke " + dest.room;
    if (i === 1) return "Dekati ampul merah";
    if (i === 4) return "Dekati kotak sekring";
    if (i === 8) return "Dekati konsol di tengah";
  }
  const inside = d < (dest.room ? 5 : 8);
  if (!inside) {
    if (dest.room) return g.zone ? "Kembali ke server" : "Dekati server di tengah";
    if (g.zone) return "Kembali ke lingkaran";
    return dest.exit ? "Masuk lingkaran di bawah heli" : "Masuk lingkaran pemancar";
  }
  const seconds = Math.max(0, Math.ceil((dest.exit ? 15 : dest.hold) - g.progress));
  const action = dest.exit ? "Jaga titik jemput" : dest.room ? "Jaga server" : "Bertahan";
  return action + " · " + seconds + " dtk";
}
