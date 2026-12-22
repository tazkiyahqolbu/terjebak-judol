// Pemutar efek suara sederhana. Semua file CC0 dari Kenney (aset/suara/lisensi_kenney.txt).
window.TJ = window.TJ || {};

(function () {
  const cache = {};
  const volume = { masuk: 0.5, notif: 0.3, kirim: 0.25, lanjut: 0.18, ketik: 0.08, pilih: 0.28, transisi: 0.22, diamond: 0.35, salah: 0.25, iklan: 0.3, judul: 0.3 };
  // Jeda minimum (ms) sebelum suara yang sama boleh diputar lagi, supaya tidak terdengar berulang-ulang.
  const jedaMin = { masuk: 250, notif: 1500, kirim: 500, transisi: 1200, pilih: 300, diamond: 600, ketik: 120, iklan: 1500 };
  const terakhir = {};
  // Beberapa efek memakai file yang sama dengan nada berbeda (semua tetap file asli Kenney).
  const berkas = { masuk: "kirim" };
  const nada = { masuk: 0.78 };

  TJ.suara = {
    putar(nama) {
      if (!TJ.keadaan.data.suara) return;
      const kini = performance.now();
      if (kini - (terakhir[nama] || -1e9) < (jedaMin[nama] ?? 200)) return;
      terakhir[nama] = kini;
      try {
        let a = cache[nama];
        if (!a) { a = new Audio(`aset/suara/efek_${berkas[nama] || nama}.ogg`); cache[nama] = a; }
        const klon = a.cloneNode();
        klon.volume = volume[nama] ?? 0.4;
        klon.playbackRate = nama === "ketik" ? 0.95 + Math.random() * 0.15 : (nada[nama] || 1);
        klon.preservesPitch = false;
        klon.play().catch(() => {});
      } catch (e) { /* abaikan */ }
    },
  };
})();
