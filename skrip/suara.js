// Pemutar efek suara sederhana. Semua file CC0 dari Kenney (aset/suara/lisensi_kenney.txt).
window.TJ = window.TJ || {};

(function () {
  const cache = {};
  const volume = { klik: 0.35, naik: 0.32, turun: 0.3, kalimat: 0.16, masuk: 0.5, notif: 0.3, kirim: 0.25, lanjut: 0.18, ketik: 0.06, pilih: 0.28, transisi: 0.14, diamond: 0.35, salah: 0.25, iklan: 0.3, judul: 0.3 };
  // Jeda minimum (ms) sebelum suara yang sama boleh diputar lagi, supaya tidak terdengar berulang-ulang.
  const jedaMin = { klik: 80, naik: 600, turun: 600, kalimat: 120, masuk: 250, notif: 1500, kirim: 500, transisi: 1200, pilih: 300, diamond: 600, ketik: 85, iklan: 1500 };
  const terakhir = {};
  // Beberapa efek memakai file yang sama dengan nada berbeda (semua tetap file asli Kenney).
  const berkas = { masuk: "kirim" };
  const berkasLain = { klik: "aset/suara/efek_klik.mp3" };
  const nada = { masuk: 0.78 };

  // Suara suasana & musik latar. Sumber & lisensi: aset/suara/suasana/sumber.txt, aset/suara/musik/sumber.txt
  const SUASANA = { jangkrik: "jangkrik_malam.mp3", jalan: "jalan_raya.wav", warung: "warung_ramai.mp3", hujan: "hujan_teras.mp3" };
  const MUSIK = { pembuka: "piano_cahaya_pertama.mp3", sedih: "ingin_pulang.mp3", hangat: "hal_kecil.mp3" };

  // Diputar lewat Web Audio: loop tanpa celah (ujung & awal di-crossfade), masuk/keluar pelan.
  let ctx = null;
  const buffer = {};
  function konteks() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // Bunyi klik tombol: lewat Web Audio yang sudah dimuat duluan (tanpa jeda), mulai tepat di titik
  // bunyinya (hening di awal file dilewati), dan dipicu saat jari menyentuh layar, bukan saat diangkat.
  let klikBuf = null, klikMulai = 0;
  async function siapkanKlik() {
    if (klikBuf) return;
    const c = konteks();
    klikBuf = await c.decodeAudioData(await (await fetch("aset/suara/efek_klik.mp3")).arrayBuffer());
    const d = klikBuf.getChannelData(0);
    let n = 0; while (n < d.length && Math.abs(d[n]) < 0.03) n++;
    klikMulai = Math.max(0, n / klikBuf.sampleRate - 0.004);
  }
  function bunyiKlik() {
    if (!TJ.keadaan.data.suara || !klikBuf) return;
    const kini = performance.now();
    if (kini - (terakhir.klik || -1e9) < 70) return;
    terakhir.klik = kini;
    const c = konteks();
    const src = c.createBufferSource(); src.buffer = klikBuf;
    const g = c.createGain(); g.gain.value = 0.4;
    src.connect(g).connect(c.destination);
    src.start(0, klikMulai, 0.35);
  }
  document.addEventListener("pointerdown", (e) => {
    siapkanKlik().catch(() => {});
    const b = e.target.closest("button, .km-baris");
    if (!b || b.disabled || b.matches(".opsi, .rating-bintang button")) return;
    bunyiKlik();
  }, true);
  // Muat lebih awal supaya ketukan pertama pun langsung bunyi.
  setTimeout(() => { try { siapkanKlik().catch(() => {}); } catch (e) {} }, 500);

  // iPhone: buka kunci audio di ketukan pertama, dan tetap bunyi walau tombol senyap aktif.
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  ["pointerdown", "touchend", "click"].forEach((ev) => document.addEventListener(ev, () => { if (ctx && ctx.state === "suspended") ctx.resume(); }, { passive: true }));
  async function muat(url) {
    if (buffer[url]) return buffer[url];
    const c = konteks();
    const mentah = await c.decodeAudioData(await (await fetch(url)).arrayBuffer());
    const sr = mentah.sampleRate, buang = Math.floor(sr * 0.1), cf = Math.floor(sr * 2.5);
    const pjg = mentah.length - buang * 2 - cf;
    const hasil = c.createBuffer(mentah.numberOfChannels, pjg, sr);
    for (let k = 0; k < mentah.numberOfChannels; k++) {
      const a = mentah.getChannelData(k), b = hasil.getChannelData(k);
      for (let n = 0; n < pjg; n++) b[n] = a[n + buang];
      for (let n = 0; n < cf; n++) {
        const r = n / cf;
        b[n] = a[buang + pjg + n] * Math.cos(r * Math.PI / 2) + a[buang + n] * Math.sin(r * Math.PI / 2);
      }
    }
    buffer[url] = hasil;
    return hasil;
  }
  function saluran(folder, peta, opsi) {
    let aktif = { nama: null, node: null, gain: null };
    return (nama, vol) => {
      if (!TJ.keadaan.data.suara) nama = null;
      const c = ctx;
      if (aktif.nama === nama) { if (aktif.gain && c) aktif.gain.gain.setTargetAtTime(vol, c.currentTime, 0.8); return; }
      const lama = aktif;
      if (lama.gain && c) {
        lama.gain.gain.cancelScheduledValues(c.currentTime);
        lama.gain.gain.setTargetAtTime(0, c.currentTime, opsi.keluar);
        setTimeout(() => { try { lama.node.stop(); } catch (e) {} }, opsi.keluar * 6000);
      }
      aktif = { nama, node: null, gain: null };
      if (!nama || !peta[nama]) return;
      const ini = aktif;
      muat(`${folder}/${peta[nama]}`).then((buf) => {
        if (aktif !== ini) return;
        const c = konteks();
        const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
        const g = c.createGain(); g.gain.value = 0;
        let ujung = src;
        if (opsi.lowpass) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = opsi.lowpass; src.connect(f); ujung = f; }
        ujung.connect(g).connect(c.destination);
        src.start(0, opsi.acak ? Math.random() * buf.duration * 0.5 : 0);
        g.gain.setTargetAtTime(vol, c.currentTime, opsi.masuk);
        ini.node = src; ini.gain = g;
      }).catch(() => {});
    };
  }
  const putarSuasana = saluran("aset/suara/suasana", SUASANA, { lowpass: 3200, masuk: 1.4, keluar: 0.9, acak: true });
  const putarMusik = saluran("aset/suara/musik", MUSIK, { masuk: 2.2, keluar: 1.5, acak: false });

  TJ.suara = {
    suasana(nama, vol = 0.08) { putarSuasana(nama, vol); },
    musik(nama, vol = 0.14) { putarMusik(nama, vol); },
    putar(nama) {
      if (!TJ.keadaan.data.suara) return;
      const kini = performance.now();
      if (kini - (terakhir[nama] || -1e9) < (jedaMin[nama] ?? 200)) return;
      terakhir[nama] = kini;
      try {
        let a = cache[nama];
        if (!a) { a = new Audio(berkasLain[nama] || `aset/suara/efek_${berkas[nama] || nama}.wav`); cache[nama] = a; }
        const klon = a.cloneNode();
        klon.volume = volume[nama] ?? 0.4;
        klon.playbackRate = nama === "ketik" ? 0.95 + Math.random() * 0.15 : (nada[nama] || 1);
        klon.preservesPitch = false;
        klon.play().catch(() => {});
      } catch (e) { /* abaikan */ }
    },
  };
})();
