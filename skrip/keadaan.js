// Penyimpanan: progres cerita, diamond, misi, dan ending yang sudah didapat.
window.TJ = window.TJ || {};

(function () {
  const cfg = TJ.konfigurasi;

  function tanggalHariIni() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function poinAwal() {
    return { KP: 5, DM: 4, MR: 6, KL: 4, UT: 0, UANG: 900, klik_iklan: 0 };
  }

  function dataAwal() {
    return {
      diamond: cfg.modeDemo ? cfg.diamondAwalDemo : cfg.diamondAwalNormal,
      klaimTerakhir: "",
      miniGame: { tanggal: "", didapat: 0, skorTerbaik: {} },
      misiSelesai: {},
      misiDiklaim: {},
      endingDidapat: [],
      rahasiaTerbuka: {},
      babSelesai: {},
      suara: true,
      cerita: null, // {nama, poin, flag, adegan, poinAwalAdegan, flagAwalAdegan, log}
    };
  }

  let data = dataAwal();

  const K = {
    muat() {
      try {
        const mentah = localStorage.getItem(cfg.kunciSimpan);
        if (mentah) data = Object.assign(dataAwal(), JSON.parse(mentah));
      } catch (e) { data = dataAwal(); }
      // Mode demo: pastikan diamond tetap melimpah.
      if (cfg.modeDemo && data.diamond < 500) data.diamond = cfg.diamondAwalDemo;
      return data;
    },
    simpan() {
      try { localStorage.setItem(cfg.kunciSimpan, JSON.stringify(data)); } catch (e) { /* abaikan */ }
    },
    get data() { return data; },

    // ---------- cerita ----------
    ceritaBaru(nama) {
      data.cerita = { nama, poin: poinAwal(), flag: {}, adegan: TJ.cerita[0].id, poinAwalAdegan: poinAwal(), flagAwalAdegan: {}, log: {} };
      K.simpan();
    },
    get cerita() { return data.cerita; },
    tandaiAwalAdegan(id) {
      const c = data.cerita;
      c.adegan = id;
      c.poinAwalAdegan = JSON.parse(JSON.stringify(c.poin));
      c.flagAwalAdegan = JSON.parse(JSON.stringify(c.flag));
      K.simpan();
    },
    pulihkanAwalAdegan() {
      const c = data.cerita;
      c.poin = JSON.parse(JSON.stringify(c.poinAwalAdegan));
      c.flag = JSON.parse(JSON.stringify(c.flagAwalAdegan));
    },
    terapkanEfek(efek) {
      const p = data.cerita.poin;
      const hasil = {};
      for (const [k, v] of Object.entries(efek || {})) {
        if (k === "UT_set") { p.UT = v; continue; }
        const lama = p[k] ?? 0;
        let baru = Math.round((lama + v) * 10) / 10;
        if (["KP", "DM", "MR", "KL"].includes(k)) baru = Math.max(0, Math.min(10, baru));
        if (k === "UANG") baru = Math.max(0, baru);
        if (k === "UT") baru = Math.max(0, baru);
        p[k] = baru;
        hasil[k] = baru - lama;
      }
      return hasil;
    },
    setFlag(f) {
      for (const x of [].concat(f || [])) data.cerita.flag[x] = true;
    },
    syarat(ekspresi) {
      if (!ekspresi) return true;
      try {
        // eslint-disable-next-line no-new-func
        return !!new Function("p", "f", `return (${ekspresi});`)(data.cerita.poin, data.cerita.flag);
      } catch (e) { console.warn("Syarat salah:", ekspresi, e); return false; }
    },
    tambahLog(kontak, pesan) {
      const log = data.cerita.log;
      (log[kontak] = log[kontak] || []).push(pesan);
      if (log[kontak].length > 80) log[kontak].shift();
    },

    // ---------- diamond ----------
    tambahDiamond(n) { data.diamond += n; K.simpan(); TJ.ui && TJ.ui.perbaruiDiamond(n); },
    pakaiDiamond(n) {
      if (data.diamond < n) return false;
      data.diamond -= n; K.simpan(); TJ.ui && TJ.ui.perbaruiDiamond(-n);
      return true;
    },
    bisaKlaimHarian() { return data.klaimTerakhir !== tanggalHariIni(); },
    klaimHarian() {
      if (!K.bisaKlaimHarian()) return 0;
      data.klaimTerakhir = tanggalHariIni();
      K.tambahDiamond(cfg.klaimHarian);
      return cfg.klaimHarian;
    },
    sisaDiamondMiniGame() {
      if (data.miniGame.tanggal !== tanggalHariIni()) { data.miniGame.tanggal = tanggalHariIni(); data.miniGame.didapat = 0; }
      return Math.max(0, cfg.batasDiamondMiniGameHarian - data.miniGame.didapat);
    },
    hadiahMiniGame(n) {
      const beri = Math.min(n, K.sisaDiamondMiniGame());
      data.miniGame.didapat += beri;
      if (beri > 0) K.tambahDiamond(beri); else K.simpan();
      return beri;
    },

    // ---------- misi ----------
    selesaikanMisi(id) {
      if (data.misiSelesai[id]) return;
      data.misiSelesai[id] = true; K.simpan();
      TJ.ui && TJ.ui.toast(`Misi selesai: ${TJ.misi.find((m) => m.id === id)?.judul || id}`);
    },
    klaimMisi(id) {
      const m = TJ.misi.find((x) => x.id === id);
      if (!m || !data.misiSelesai[id] || data.misiDiklaim[id]) return 0;
      data.misiDiklaim[id] = true;
      K.tambahDiamond(m.hadiah);
      return m.hadiah;
    },

    reset() { data = dataAwal(); K.simpan(); },
  };

  TJ.misi = [
    { id: "prolog", judul: "Selesaikan Prolog", hadiah: 20 },
    { id: "bab1", judul: "Selesaikan Bab 1", hadiah: 30 },
    { id: "bab2", judul: "Selesaikan Bab 2", hadiah: 30 },
    { id: "bab3", judul: "Selesaikan Bab 3", hadiah: 30 },
    { id: "bab4", judul: "Selesaikan Bab 4", hadiah: 40 },
    { id: "bab5", judul: "Dapatkan satu ending", hadiah: 50 },
    { id: "spam_main", judul: "Main Saring Spam sekali", hadiah: 10 },
    { id: "spam_15", judul: "Saring Spam: benar 15 pesan dalam satu ronde", hadiah: 20 },
    { id: "warkop_main", judul: "Main Shift Warkop sekali", hadiah: 10 },
    { id: "warkop_8", judul: "Shift Warkop: layani 8 pesanan dalam satu ronde", hadiah: 20 },
    { id: "jalur_balik", judul: "Perbaiki kesalahan lewat jalur balik", hadiah: 10 },
  ];

  TJ.keadaan = K;
})();
