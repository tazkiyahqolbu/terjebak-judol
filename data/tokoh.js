// Data tokoh, latar, dan ending. Gambar dicari di aset/gambar/...; kalau belum ada,
// game memakai tampilan pengganti (warna + inisial + emoji ekspresi).
window.TJ = window.TJ || {};

TJ.tokoh = {
  RAKA: {
    nama: "Raka", warna: "#3f8f66", inisial: "R", profil: "profil_raka.jpg",
    sprite: "raka",
    ekspresi: { biasa: "🙂", ketawa: "😆", pamer: "😎", defensif: "😤", malu: "😅", capek: "😩", sedih: "🥺", nangis: "😭", kaget: "😳", lega: "😌" },
  },
  DINDA: {
    nama: "Kak Dinda", warna: "#c0563a", inisial: "D", profil: "profil_dinda.jpg",
    sprite: "dinda",
    ekspresi: { biasa: "🙂", marah: "😠", kecewa: "😞", nangis: "😢", lega: "🥲", kaget: "😳", sedih: "🥺" },
    alias: { kaget: "kecewa", sedih: "kecewa" },
  },
  OJAN: {
    nama: "Bang Ojan", warna: "#c8932e", inisial: "O", profil: "profil_ojan.jpg",
    sprite: "ojan",
    ekspresi: { nyengir: "😏", pamer: "🤑", gugup: "😬" },
  },
  IBU: { nama: "Ibu Raka", warna: "#8d6a50", inisial: "I", profil: "profil_ibu.jpg" },
  BU_TINI: { nama: "Bu Tini", warna: "#d1a21b", inisial: "T", profil: "profil_bu_tini.jpg" },
  PENGHUNI4: { nama: "Kamar 4", warna: "#6b7fa8", inisial: "4" },
  PENAGIH: { nama: "+62 821-xxxx-0917", warna: "#7b7b7b", inisial: "?" },
  ADMIN: { nama: "Admin Cuan Harian", warna: "#9b2fd0", inisial: "$" },
  KAMU: { nama: "Kamu", warna: "#3b6fd8", inisial: "K" },
};

// Kontak chat: siapa yang tampil di kepala ruang chat.
TJ.kontak = {
  raka: { nama: "Raka", tokoh: "RAKA", status: "online" },
  grup_anak_kos: { nama: "Penghuni Gang Kelinci", grup: true, warna: "#b0553a", inisial: "GK", status: "Bang Ojan, Raka, Kamar 4, Kamu" },
  grup_kos: { nama: "Kos Bu Tini Lt. 1", grup: true, warna: "#4a7a5c", inisial: "KB", profil: "profil_grup_kos.jpg", status: "Bu Tini, Bang Ojan, Raka, Kamar 4, Kamu" },
  ibu: { nama: "Ibu Raka", tokoh: "IBU", status: "terakhir dilihat baru saja" },
  dinda: { nama: "Kak Dinda", tokoh: "DINDA", status: "online" },
  penagih: { nama: "+62 821-xxxx-0917", tokoh: "PENAGIH", status: "" },
  ojan: { nama: "Bang Ojan", tokoh: "OJAN", status: "online" },
};

// Latar tempat untuk mode ketemu.
TJ.latar = {
  teras_kos_malam: { gambar: "teras_kos_malam.jpg", gradien: "linear-gradient(180deg,#1b2440 0%,#2d3358 45%,#6b5a4a 75%,#3a3029 100%)", ikon: "🏠", label: "Teras kos" },
  warung_padang_siang: { gambar: "warung_padang_siang.jpg", gradien: "linear-gradient(180deg,#f7d9a8 0%,#f2b872 50%,#b86b3a 100%)", ikon: "🍛", label: "Warung nasi padang" },
  kamar_raka_gelap: { gambar: "kamar_raka_gelap.jpg", gradien: "radial-gradient(circle at 70% 55%,#3e6dbb 0%,#1a2342 35%,#0b0f1d 80%)", ikon: "💻", label: "Kamar Raka" },
  kamar_raka_kosong: { gambar: "kamar_raka_kosong.jpg", gradien: "linear-gradient(160deg,#f0a35e 0%,#b5623a 45%,#4a2c25 100%)", ikon: "🪟", label: "Kamar Raka" },
  kafe_kantor: { gambar: "kafe_kantor.jpg", gradien: "linear-gradient(180deg,#f3e3c8 0%,#c99a6b 60%,#6e4c35 100%)", ikon: "☕", label: "Kafe dekat kantor" },
  warkop_malam: { gambar: "warkop_malam.jpg", gradien: "radial-gradient(circle at 50% 30%,#ffcf6e 0%,#8a5a2b 30%,#1e1a24 75%)", ikon: "🛵", label: "Warkop" },
  teras_minimarket: { gambar: "teras_minimarket.jpg", gradien: "linear-gradient(180deg,#0d1022 0%,#1b2140 40%,#e8f0ff 70%,#9aa7c2 100%)", ikon: "🏪", label: "Teras minimarket" },
  kamar_raka_hangat: { gambar: "kamar_raka_hangat.jpg", gradien: "radial-gradient(circle at 50% 20%,#ffd89a 0%,#d08a4a 40%,#5a3626 100%)", ikon: "🍕", label: "Kamar Raka" },
  terminal_bus: { gambar: "terminal_bus.jpg", gradien: "linear-gradient(180deg,#9fd3ff 0%,#e8f4ff 50%,#9a9a8a 100%)", ikon: "🚌", label: "Terminal bus" },
  ruang_kunjungan: { gambar: "ruang_kunjungan.jpg", gradien: "linear-gradient(180deg,#b9cbb8 0%,#8ea18c 60%,#56614f 100%)", ikon: "🔒", label: "Ruang kunjungan" },
};

// Ilustrasi khusus (layar penuh).
TJ.ilustrasi = {
  raka_lantai: { gambar: "ilustrasi_raka_lantai.jpg", gradien: "linear-gradient(160deg,#f0a35e,#4a2c25)", ikon: "🫂" },
  minimarket: { gambar: "ilustrasi_minimarket.jpg", gradien: "linear-gradient(180deg,#0d1022,#e8f0ff)", ikon: "🌃" },
  video_call: { gambar: "ilustrasi_video_call.jpg", gradien: "linear-gradient(180deg,#ffd89a,#5a3626)", ikon: "📱" },
  hari_pertama: { gambar: "ilustrasi_hari_pertama.jpg", gradien: "linear-gradient(180deg,#ffd89a,#3a2a20)", ikon: "📝" },
  ending_pulih: { gambar: "ending_pulih.jpg", gradien: "linear-gradient(180deg,#ffe9b8,#f2a65a)", ikon: "🌅" },
  ending_terminal: { gambar: "ending_terminal.jpg", gradien: "linear-gradient(180deg,#9fd3ff,#e8f4ff)", ikon: "🚌" },
  ending_kambuh: { gambar: "ending_kambuh.jpg", gradien: "radial-gradient(circle,#7a2cff 0%,#0a0614 70%)", ikon: "📱" },
  ending_kunjungan: { gambar: "ending_kunjungan.jpg", gradien: "linear-gradient(180deg,#b9cbb8,#56614f)", ikon: "🔒" },
};

// Foto yang bisa dikirim di chat atau story.
TJ.foto = {
  wd_ojan: { gambar: "story_wd_ojan.jpg", gradien: "linear-gradient(135deg,#1db954,#0b5d2a)", ikon: "💸", keterangan: "WD 1.200.000" },
  story_laptop: { gambar: "story_laptop.jpg", gradien: "radial-gradient(circle at 50% 60%,#3e6dbb,#0b0f1d)", ikon: "💻", keterangan: "dikit lagi" },
  foto_sma: { gambar: "foto_sma.jpg", gradien: "linear-gradient(135deg,#e9e2cf,#b8ad92)", ikon: "📸", keterangan: "" },
  kue_ibu: { gambar: "kue_ibu.jpg", gradien: "linear-gradient(135deg,#ffe9b8,#f2a65a)", ikon: "🍪", keterangan: "Kue Ibu, Pesan Online" },
};

TJ.ending = {
  pelaku: { judul: "Dari Korban Jadi Pelaku", nomor: 5, penutup: "Judol tidak cuma mengambil uang. Dia juga mengubah korban jadi perekrut berikutnya." },
  menjauh: { judul: "Menjauh", nomor: 4, penutup: "Kadang orang yang paling butuh ditolong adalah yang paling keras menolak." },
  pulih: { judul: "Pulih", nomor: 1, penutup: "Dia tidak sembuh dalam semalam. Tapi dia tidak sendirian." },
  pahit: { judul: "Pulih tapi Pahit", nomor: 2, penutup: "Tidak semua yang hilang bisa kembali. Tapi Raka masih ada." },
  kambuh: { judul: "Kambuh", nomor: 3, penutup: "Berhenti itu bukan sekali. Tapi setiap hari." },
  rahasia: { judul: "Dari Mata Raka", nomor: 6, penutup: "Kalau lu baca ini, makasih udah nggak pergi." },
};
