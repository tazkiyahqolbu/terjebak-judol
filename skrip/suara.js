// Pemutar efek suara sederhana. Semua file CC0 dari Kenney (aset/suara/lisensi_kenney.txt).
window.TJ = window.TJ || {};

(function () {
  const cache = {};
  const volume = { notif: 0.45, kirim: 0.35, lanjut: 0.25, ketik: 0.12, pilih: 0.4, transisi: 0.35, diamond: 0.5, salah: 0.35, iklan: 0.4, judul: 0.4 };

  TJ.suara = {
    putar(nama) {
      if (!TJ.keadaan.data.suara) return;
      try {
        let a = cache[nama];
        if (!a) { a = new Audio(`aset/suara/efek_${nama}.ogg`); cache[nama] = a; }
        const klon = a.cloneNode();
        klon.volume = volume[nama] ?? 0.4;
        klon.playbackRate = nama === "ketik" ? 0.95 + Math.random() * 0.15 : 1;
        klon.play().catch(() => {});
      } catch (e) { /* abaikan */ }
    },
  };
})();
