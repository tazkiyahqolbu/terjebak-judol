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

  // Suara suasana (loop) per tempat. Sumber & lisensi: aset/suara/suasana/sumber.txt
  const SUASANA = {
    jangkrik: "jangkrik_malam.mp3", jalan: "jalan_raya.ogg", warung: "warung_ramai.ogg", hujan: "hujan_teras.ogg",
  };
  let latarAktif = { nama: null, el: null };
  function pudar(el, ke, ms, selesai) {
    const dari = el.volume, mulai = performance.now();
    const langkah = (k) => {
      const r = Math.min(1, (k - mulai) / ms);
      el.volume = Math.max(0, Math.min(1, dari + (ke - dari) * r));
      if (r < 1) requestAnimationFrame(langkah); else if (selesai) selesai();
    };
    requestAnimationFrame(langkah);
  }

  TJ.suara = {
    // nama: kunci SUASANA atau null untuk diam. vol: 0..1
    suasana(nama, vol = 0.18) {
      if (!TJ.keadaan.data.suara) nama = null;
      if (latarAktif.nama === nama) { if (latarAktif.el) pudar(latarAktif.el, vol, 800); return; }
      const lama = latarAktif.el;
      if (lama) pudar(lama, 0, 1200, () => { lama.pause(); });
      latarAktif = { nama, el: null };
      if (!nama || !SUASANA[nama]) return;
      try {
        const el = new Audio(`aset/suara/suasana/${SUASANA[nama]}`);
        el.loop = true; el.volume = 0;
        const mulai = () => el.play().then(() => pudar(el, vol, 1500));
        // Browser menahan audio sampai pemain mengetuk; coba lagi di ketukan berikutnya.
        mulai().catch(() => document.addEventListener("pointerdown", () => { if (latarAktif.el === el) mulai().catch(() => {}); }, { once: true }));
        latarAktif.el = el;
      } catch (e) { /* abaikan */ }
    },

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
