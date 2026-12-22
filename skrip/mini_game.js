// Mini game penghasil diamond: Saring Spam dan Shift Warkop. Maksimal 100 diamond per hari.
window.TJ = window.TJ || {};

(function () {
  const UI = TJ.ui, K = TJ.keadaan;
  const tunda = UI.tunda;

  function buatLayar(judul) {
    const el = document.createElement("div");
    el.className = "mg";
    el.innerHTML = `<div class="mg-atas"><button class="hud-tombol mg-keluar">✕</button><b>${judul}</b><span class="mg-skor">0</span></div><div class="mg-waktu"><i></i></div><div class="mg-tengah"></div><div class="mg-bawah"></div>`;
    document.querySelector("#layar").appendChild(el);
    return el;
  }

  async function tampilkanHasil(el, ikon, judul, skor, hadiahKotor, catatan) {
    const dapat = K.hadiahMiniGame(hadiahKotor);
    const sisa = K.sisaDiamondMiniGame();
    el.querySelector(".mg-tengah").innerHTML = `<div class="mg-hasil"><div class="besar">${ikon}</div><h2>${judul}</h2><div>Skor: <b>${skor}</b></div>
      <div class="dapat">+${dapat} <i class="berlian"></i></div>
      <div class="mg-petunjuk">${dapat < hadiahKotor ? "Diamond hari ini sudah penuh, balik lagi besok ya.<br>" : ""}${catatan || ""}<br>Sisa jatah diamond mini game hari ini: ${sisa}</div></div>`;
    el.querySelector(".mg-bawah").innerHTML = `<div class="mg-tombol"><button class="terima mg-ulang">Main lagi</button><button class="tolak mg-tutup">Selesai</button></div>`;
    if (dapat > 0) UI.terbangDiamond(el.querySelector(".dapat"), dapat, false);
    return new Promise((r) => {
      el.querySelector(".mg-ulang").onclick = () => { el.remove(); r("ulang"); };
      el.querySelector(".mg-tutup").onclick = () => { el.remove(); r("tutup"); };
    });
  }

  // ================= SARING SPAM =================
  const PESAN = [
    { dari: "Mama", t: "Nak, jangan lupa makan ya. Mama transfer uang bulanan besok pagi.", spam: false },
    { dari: "Pak Harun (Dosen)", t: "Kelas statistik besok pindah ke ruang 204, jam 8 tepat.", spam: false },
    { dari: "Kurir Paket", t: "Kak, paketnya saya titip di depan pintu kos ya.", spam: false },
    { dari: "Grup Kelas", t: "Guys tugas kelompok dikumpulin Jumat, jangan lupa.", spam: false },
    { dari: "Raka", t: "bro nitip gorengan dong, 5 rebu aja", spam: false },
    { dari: "Bu Tini", t: "Air di lantai 1 mati sebentar ya, sedang diperbaiki.", spam: false },
    { dari: "Bank (resmi)", t: "Transaksi Rp25.000 di minimarket berhasil. Abaikan jika ini Anda.", spam: false },
    { dari: "Adik", t: "Kak, pinjem charger yang putih ya, punyaku rusak.", spam: false },
    { dari: "+62 812-xxxx", t: "SLOT GACOR hari ini! Deposit 10rb langsung MAXWIN 🔥", spam: true },
    { dari: "Promo VIP", t: "Bonus new member 100%! Klik link sekarang sebelum kehabisan!!", spam: true },
    { dari: "+62 857-xxxx", t: "Selamat! Nomor Anda menang undian Rp50 juta. Klaim di link ini.", spam: true },
    { dari: "Dana Cepat", t: "Pinjaman cair 5 menit tanpa jaminan! Cukup KTP. Klik!", spam: true },
    { dari: "Rina", t: "Kak, ini aku Rina. Cek foto kita kemarin di link ini ya hehe", spam: true },
    { dari: "Loker Online", t: "Kerja dari HP gaji 300rb/hari! Cukup like video. Chat admin.", spam: true },
    { dari: "Game Center", t: "Top up diamond GRATIS! Masukkan nomor HP dan kode OTP kamu.", spam: true },
    { dari: "Admin Cuan", t: "Butuh uang cepat? Jadi agen kami, komisi harian langsung cair.", spam: true },
    { dari: "Info Kampus", t: "Beasiswa 10jt tanpa seleksi! Transfer biaya admin 150rb dulu.", spam: true },
    { dari: "Kurir J&X", t: "Paket gagal dikirim. Download aplikasi cek resi (file .apk) di sini.", spam: true },
  ];

  async function saringSpam() {
    const el = buatLayar("Saring Spam");
    const tengah = el.querySelector(".mg-tengah"), bawah = el.querySelector(".mg-bawah");
    tengah.innerHTML = `<div class="mg-hasil"><div class="besar">Mini game</div><h2>Saring Spam</h2><p class="mg-petunjuk">Geser ke <b>kiri</b> untuk spam, judol, atau penipuan.<br>Geser ke <b>kanan</b> untuk pesan asli.<br>30 detik. Makin lama makin cepat!</p></div>`;
    bawah.innerHTML = `<div class="mg-tombol"><button class="terima mg-mulai">Mulai</button></div>`;
    el.querySelector(".mg-keluar").onclick = () => { el.dataset.keluar = 1; el.remove(); };
    await new Promise((r) => { bawah.querySelector(".mg-mulai").onclick = r; });

    let skor = 0, benar = 0, waktu = 30, aktif = true;
    const skorEl = el.querySelector(".mg-skor"), batang = el.querySelector(".mg-waktu i");
    bawah.innerHTML = `<div class="mg-tombol"><button class="tolak">Spam</button><button class="terima">Asli</button></div><div class="mg-petunjuk">atau geser kartunya</div>`;
    const mulai = performance.now();
    const jam = setInterval(() => {
      const sisa = Math.max(0, waktu - (performance.now() - mulai) / 1000);
      batang.style.width = `${(sisa / waktu) * 100}%`;
      if (sisa <= 0) { aktif = false; clearInterval(jam); }
    }, 100);

    let urutan = [...PESAN].sort(() => Math.random() - 0.5);
    while (aktif && el.isConnected) {
      if (!urutan.length) urutan = [...PESAN].sort(() => Math.random() - 0.5);
      const p = urutan.pop();
      const kartu = document.createElement("div");
      kartu.className = "kartu-spam";
      const av = UI.avatar({ warna: p.spam ? "#9b2fd0" : "#3f8f66", inisial: p.dari[0] });
      kartu.innerHTML = `<div class="dari"></div><p></p>`;
      kartu.querySelector(".dari").append(av, document.createTextNode(p.dari));
      kartu.querySelector("p").textContent = p.t;
      tengah.innerHTML = ""; tengah.appendChild(kartu);

      const jawab = await new Promise((r) => {
        bawah.querySelector(".tolak").onclick = () => r(true);
        bawah.querySelector(".terima").onclick = () => r(false);
        let x0 = null;
        kartu.onpointerdown = (e) => { x0 = e.clientX; kartu.setPointerCapture(e.pointerId); kartu.style.transition = "none"; };
        kartu.onpointermove = (e) => { if (x0 === null) return; const dx = e.clientX - x0; kartu.style.transform = `translateX(${dx}px) rotate(${dx / 15}deg)`; };
        kartu.onpointerup = (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; kartu.style.transition = ""; kartu.style.transform = ""; if (dx < -70) r(true); else if (dx > 70) r(false); };
        const cek = setInterval(() => { if (!aktif || !el.isConnected) { clearInterval(cek); r(null); } }, 100);
      });
      if (jawab === null) break;
      kartu.classList.add(jawab ? "ke-kiri" : "ke-kanan");
      const umpan = document.createElement("div");
      umpan.className = "mg-umpan";
      if (jawab === p.spam) { skor += 1; benar += 1; umpan.textContent = "Benar!"; umpan.style.background = "#d3ecc4"; TJ.suara.putar("pilih"); }
      else { skor = Math.max(0, skor - 1); umpan.textContent = p.spam ? "Itu jebakan!" : "Itu pesan asli"; umpan.style.background = "#f7c9c0"; TJ.suara.putar("salah"); el.classList.add("goyang"); setTimeout(() => el.classList.remove("goyang"), 400); }
      tengah.appendChild(umpan);
      skorEl.textContent = skor;
      const cepat = Math.max(120, 320 - benar * 12);
      await tunda(cepat);
    }
    clearInterval(jam);
    if (!el.isConnected) return;
    K.selesaikanMisi("spam_main");
    if (benar >= 15) K.selesaikanMisi("spam_15");
    const sk = K.data.miniGame.skorTerbaik;
    sk.spam = Math.max(sk.spam || 0, skor);
    const hasil = await tampilkanHasil(el, "Hasil", skor >= 12 ? "Mata elang!" : "Hati-hati, banyak jebakan", skor, Math.min(40, skor * 3), `Skor terbaik: ${sk.spam}`);
    if (hasil === "ulang") saringSpam();
  }

  // ================= SHIFT WARKOP =================
  const BAHAN = [
    { id: "kopi", nama: "Kopi", warna: "#6b4226" }, { id: "teh", nama: "Teh", warna: "#b5651d" }, { id: "susu", nama: "Susu", warna: "#f4f1ea" }, { id: "gula", nama: "Gula", warna: "#ffffff" },
    { id: "es", nama: "Es batu", warna: "#bfe6f5" }, { id: "air", nama: "Air panas", warna: "#e9eef2" }, { id: "mi", nama: "Mi", warna: "#f3d27a" }, { id: "telur", nama: "Telur", warna: "#f6b73c" },
  ];
  const MENU = [
    { nama: "Kopi susu", resep: ["kopi", "susu", "air"] },
    { nama: "Kopi hitam", resep: ["kopi", "air"] },
    { nama: "Es teh manis", resep: ["teh", "gula", "es"] },
    { nama: "Teh tarik", resep: ["teh", "susu", "gula"] },
    { nama: "Mi rebus telur", resep: ["mi", "telur", "air"] },
    { nama: "Es kopi susu", resep: ["kopi", "susu", "es"] },
    { nama: "Teh panas", resep: ["teh", "air"] },
  ];
  const PELANGGAN = ["Mas ojol", "Mbak kantoran", "Pak satpam", "Anak kos sebelah", "Bapak ronda", "Mahasiswa begadang", "Ibu warung", "Abang parkir"];

  async function shiftWarkop() {
    const el = buatLayar("Shift Warkop");
    const tengah = el.querySelector(".mg-tengah"), bawah = el.querySelector(".mg-bawah");
    tengah.innerHTML = `<div class="mg-hasil"><div class="besar">Mini game</div><h2>Shift Warkop</h2><p class="mg-petunjuk">Kamu kerja part-time di warkop. Pilih bahan sesuai pesanan, lalu sajikan sebelum pelanggan kehabisan sabar.<br>45 detik.</p></div>`;
    bawah.innerHTML = `<div class="mg-tombol"><button class="terima mg-mulai">Buka warung</button></div>`;
    el.querySelector(".mg-keluar").onclick = () => el.remove();
    await new Promise((r) => { bawah.querySelector(".mg-mulai").onclick = r; });

    let dilayani = 0, aktif = true;
    const waktu = 45, mulai = performance.now();
    const batang = el.querySelector(".mg-waktu i"), skorEl = el.querySelector(".mg-skor");
    const jam = setInterval(() => {
      const sisa = Math.max(0, waktu - (performance.now() - mulai) / 1000);
      batang.style.width = `${(sisa / waktu) * 100}%`;
      if (sisa <= 0) { aktif = false; clearInterval(jam); }
    }, 100);

    bawah.innerHTML = `<div class="racikan"></div><div class="bahan"></div><div class="mg-tombol"><button class="tolak mg-buang">Buang</button><button class="terima mg-saji">Sajikan</button></div>`;
    const racikanEl = bawah.querySelector(".racikan"), bahanEl = bawah.querySelector(".bahan");
    let racikan = [];
    const gambarRacikan = () => {
      racikanEl.innerHTML = racikan.length ? "" : '<span style="opacity:.4;border-style:dashed">gelas kosong</span>';
      racikan.forEach((id) => { const b = BAHAN.find((x) => x.id === id); const s = document.createElement("span"); s.textContent = b.nama; s.style.background = b.warna; racikanEl.appendChild(s); });
      bahanEl.querySelectorAll("button").forEach((btn) => btn.classList.toggle("dipilih", racikan.includes(btn.dataset.id)));
    };
    BAHAN.forEach((b) => {
      const btn = document.createElement("button");
      btn.dataset.id = b.id;
      btn.innerHTML = `<i class="titik-bahan" style="background:${b.warna}"></i>${b.nama}`;
      btn.onclick = () => { racikan = racikan.includes(b.id) ? racikan.filter((x) => x !== b.id) : [...racikan, b.id]; TJ.suara.putar("ketik"); gambarRacikan(); };
      bahanEl.appendChild(btn);
    });
    gambarRacikan();

    while (aktif && el.isConnected) {
      const menu = MENU[Math.floor(Math.random() * MENU.length)];
      const sabar = Math.max(6, 12 - dilayani * 0.5);
      tengah.innerHTML = `<div class="pesanan"><div class="pelanggan">${PELANGGAN[Math.floor(Math.random() * PELANGGAN.length)]}</div><div class="gelembung">${menu.nama}, satu ya!</div><div class="sabar"><i style="width:100%"></i></div></div>`;
      const sabarEl = tengah.querySelector(".sabar i");
      const awal = performance.now();
      const hasil = await new Promise((r) => {
        const tik = setInterval(() => {
          const sisa = 1 - (performance.now() - awal) / 1000 / sabar;
          sabarEl.style.width = `${Math.max(0, sisa) * 100}%`;
          if (sisa <= 0) { clearInterval(tik); r("kabur"); }
          if (!aktif || !el.isConnected) { clearInterval(tik); r(null); }
        }, 100);
        bawah.querySelector(".mg-saji").onclick = () => {
          const cocok = racikan.length === menu.resep.length && menu.resep.every((x) => racikan.includes(x));
          if (cocok) { clearInterval(tik); r("puas"); }
          else { TJ.suara.putar("salah"); tengah.querySelector(".pesanan").classList.add("goyang"); setTimeout(() => tengah.querySelector(".pesanan")?.classList.remove("goyang"), 400); }
        };
        bawah.querySelector(".mg-buang").onclick = () => { racikan = []; gambarRacikan(); };
      });
      if (hasil === null) break;
      racikan = []; gambarRacikan();
      const umpan = document.createElement("div");
      umpan.className = "mg-umpan";
      if (hasil === "puas") { dilayani++; skorEl.textContent = dilayani; umpan.textContent = "Mantap, enak!"; umpan.style.background = "#d3ecc4"; TJ.suara.putar("pilih"); }
      else { umpan.textContent = "Kelamaan, kabur deh."; umpan.style.background = "#f7c9c0"; TJ.suara.putar("salah"); }
      tengah.appendChild(umpan);
      await tunda(600);
    }
    clearInterval(jam);
    if (!el.isConnected) return;
    K.selesaikanMisi("warkop_main");
    if (dilayani >= 8) K.selesaikanMisi("warkop_8");
    const sk = K.data.miniGame.skorTerbaik;
    sk.warkop = Math.max(sk.warkop || 0, dilayani);
    const h = await tampilkanHasil(el, "Hasil", dilayani >= 8 ? "Barista andalan!" : "Shift selesai", dilayani, Math.min(40, dilayani * 4), `Skor terbaik: ${sk.warkop}. Uang hasil kerja sendiri rasanya beda, kan?`);
    if (h === "ulang") shiftWarkop();
  }

  TJ.miniGame = { saringSpam, shiftWarkop };
})();
