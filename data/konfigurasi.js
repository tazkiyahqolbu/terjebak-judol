// Pengaturan umum game. Ubah di sini, bukan di kode mesin.
window.TJ = window.TJ || {};

TJ.konfigurasi = {
  // Mode demo: diamond melimpah dan panel poin bisa dibuka untuk reviewer.
  modeDemo: true,
  diamondAwalDemo: 9999,
  diamondAwalNormal: 50,

  klaimHarian: 10,
  batasDiamondMiniGameHarian: 100,

  // Isi dengan tautan Saweria asli sebelum rilis. Kosong = tombol menampilkan "segera hadir".
  tautanSaweria: "https://saweria.co/kyea",

  // Jeda dukungan (pengganti iklan): muncul sekali per permainan setelah bab ini selesai.
  jedaDukungSetelah: ["bab2", "bab4"],
  // Tautan formulir penilaian (misalnya Google Form). Kosong = rating hanya disimpan di HP pemain.
  tautanRating: "",

  kunciSimpan: "terjebak_judol_simpanan_v1",

  // Kecepatan teks (milidetik per huruf) dan jeda mengetik di chat.
  kecepatanKetik: 30,
  jedaMengetikMin: 1100,
  jedaMengetikPerHuruf: 32,
};
