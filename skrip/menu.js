// Menu utama, panel misi, mini game, ending, pengaturan, dan menu jeda.
window.TJ = window.TJ || {};

(function () {
  const UI = TJ.ui, K = TJ.keadaan, cfg = TJ.konfigurasi;
  const $ = UI.$;

  function perbaruiMenu() {
    const c = K.cerita;
    const bisaLanjut = c && !c.selesai;
    $("#m-lanjut").classList.toggle("tersembunyi", !bisaLanjut);
    $("#m-mulai").textContent = c ? "Mulai dari Awal" : "Mulai Cerita";
    $("#m-mulai").classList.toggle("kedua", !!bisaLanjut);
    const siapKlaim = TJ.misi.filter((m) => K.data.misiSelesai[m.id] && !K.data.misiDiklaim[m.id]).length + (K.bisaKlaimHarian() ? 1 : 0);
    const l = $("#lencana-misi");
    l.textContent = siapKlaim; l.classList.toggle("tersembunyi", !siapKlaim);
    $("#m-ending").innerHTML = `Ending ${K.data.endingDidapat.length}/6`;
    UI.perbaruiDiamond();
  }

  function keMenu() {
    TJ.mesin.hentikan();
    document.querySelectorAll(".mg").forEach((e) => e.remove());
    $("#o-poin").classList.add("tersembunyi");
    UI.tampilkan("v-menu");
    perbaruiMenu();
  }

  // ---------- hujan notifikasi di menu ----------
  const TEKS_HUJAN = [
    ["SLOT GACOR MAXWIN 🔥", 1], ["Bonus new member 100%", 1], ["Deposit 10rb bonus 50rb", 1], ["Mama: udah makan, Nak?", 0],
    ["Raka: woi bangun", 0], ["Freebet 25rb, klaim!", 1], ["Grup kelas: tugas jumat ya", 0], ["Pinjaman cair 5 menit", 1], ["Admin: jadi agen yuk", 1], ["Bu Tini: air mati sebentar", 0],
  ];
  function hujan() {
    const w = $("#hujan-notif");
    if (!document.querySelector("#v-menu.aktif")) return;
    const [t, j] = TEKS_HUJAN[Math.floor(Math.random() * TEKS_HUJAN.length)];
    const n = document.createElement("div");
    n.className = `notif-jatuh ${j ? "judol" : ""}`;
    n.textContent = t;
    n.style.left = `${Math.random() * 70}%`;
    n.style.animationDuration = `${9 + Math.random() * 6}s`;
    n.style.setProperty("--putar", `${Math.random() * 16 - 8}deg`);
    w.appendChild(n);
    setTimeout(() => n.remove(), 16000);
  }

  // ---------- panel ----------
  function bukaMisi() {
    UI.bukaPanel((p) => {
      const gambar = () => {
        p.innerHTML = '<div class="panel-pegangan"></div><h2>Misi & Hadiah</h2><p class="sub">Diamond tidak bisa dibeli. Kumpulkan dari klaim harian, misi, dan mini game.</p>';
        const kl = document.createElement("div");
        kl.className = "kartu-klaim";
        kl.innerHTML = `<div><b>Klaim harian</b>+${cfg.klaimHarian} diamond setiap hari. Bolos sehari tidak apa-apa.</div>`;
        const tb = document.createElement("button");
        tb.className = "tombol-kecil"; tb.textContent = K.bisaKlaimHarian() ? "Klaim" : "Besok lagi"; tb.disabled = !K.bisaKlaimHarian();
        tb.onclick = () => { const n = K.klaimHarian(); if (n) { UI.terbangDiamond(tb, n, false); UI.toast(`+${n} diamond`, "emas"); gambar(); perbaruiMenu(); } };
        kl.appendChild(tb);
        p.appendChild(kl);
        TJ.misi.forEach((m) => {
          const baris = document.createElement("div");
          baris.className = "baris-misi";
          const selesai = K.data.misiSelesai[m.id], diklaim = K.data.misiDiklaim[m.id];
          baris.innerHTML = `<span class="tanda ${diklaim ? "diklaim" : selesai ? "selesai" : ""}">${diklaim ? "✓" : selesai ? "!" : ""}</span><span class="nama"></span><span class="hadiah">+${m.hadiah} <i class="berlian"></i></span>`;
          baris.querySelector(".nama").textContent = m.judul;
          const b = document.createElement("button");
          b.textContent = diklaim ? "Sudah" : selesai ? "Klaim" : "Belum";
          if (selesai && !diklaim) { b.classList.add("bisa"); b.onclick = () => { const n = K.klaimMisi(m.id); UI.terbangDiamond(b, n, false); UI.toast(`+${n} diamond`, "emas"); gambar(); perbaruiMenu(); }; }
          baris.appendChild(b);
          p.appendChild(baris);
        });
        if (cfg.modeDemo) p.insertAdjacentHTML("beforeend", '<p class="sub" style="margin-top:10px">Mode demo aktif: diamond diisi ulang otomatis kalau tinggal sedikit.</p>');
      };
      gambar();
    });
  }

  function bukaMiniGame() {
    UI.bukaPanel((p, tutup) => {
      const sisa = K.sisaDiamondMiniGame();
      const didapat = cfg.batasDiamondMiniGameHarian - sisa;
      const sk = K.data.miniGame.skorTerbaik;
      p.insertAdjacentHTML("beforeend", `<h2>Mini Game</h2><p class="sub">Kumpulkan diamond untuk membuka pilihan premium.</p>
        <div class="daftar-mini">
          <button class="kartu-mini" id="mg-spam"><span class="ikon">SS</span><span><b>Saring Spam</b><small>Pilah pesan asli vs judol & penipuan. Skor terbaik: ${sk.spam || 0}</small></span></button>
          <button class="kartu-mini" id="mg-warkop"><span class="ikon" style="background:var(--merah)">SW</span><span><b>Shift Warkop</b><small>Racik pesanan sebelum pelanggan kabur. Skor terbaik: ${sk.warkop || 0}</small></span></button>
        </div>
        <div class="batas-harian">Diamond dari mini game hari ini: <b>${didapat}/${cfg.batasDiamondMiniGameHarian}</b><div class="batang"><i style="width:${(didapat / cfg.batasDiamondMiniGameHarian) * 100}%"></i></div></div>`);
      p.querySelector("#mg-spam").onclick = () => { tutup(); TJ.miniGame.saringSpam(); };
      p.querySelector("#mg-warkop").onclick = () => { tutup(); TJ.miniGame.shiftWarkop(); };
    });
  }

  function daftarEndingHTML() {
    const urut = ["pulih", "pahit", "kambuh", "menjauh", "pelaku", "rahasia"];
    return `<div class="koleksi-ending">${urut.map((k) => {
      const dapat = K.data.endingDidapat.includes(k);
      return `<div class="${dapat ? "dapat" : ""}"><b>${dapat ? "#" + (TJ.ending[k].nomor || "R") : "?"}</b>${dapat ? TJ.ending[k].judul : "???"}</div>`;
    }).join("")}</div>`;
  }

  function bukaEnding() {
    UI.bukaPanel((p) => {
      p.insertAdjacentHTML("beforeend", `<h2>Koleksi Ending</h2><p class="sub">${K.data.endingDidapat.length} dari 6 ending sudah kamu temukan. Pilihan berbeda membawa akhir yang berbeda.</p>${daftarEndingHTML()}`);
    });
  }

  function dukung() {
    if (cfg.tautanSaweria) { window.open(cfg.tautanSaweria, "_blank", "noopener"); return; }
    UI.bukaPanel((p) => {
      p.insertAdjacentHTML("beforeend", `<h2>Dukung pembuat game</h2><p class="sub">Game ini gratis dan tanpa iklan. Kalau kamu suka, kamu bisa mendukung lewat Saweria.</p><div class="kartu"><h3>Segera hadir</h3><ul><li>Tautan Saweria akan dipasang sebelum rilis.</li></ul></div>`);
    });
  }

  function pengaturan() {
    UI.bukaPanel((p, tutup) => {
      p.insertAdjacentHTML("beforeend", `<h2>Pengaturan</h2>
        <div class="baris-misi"><span class="nama">Efek suara</span><button id="at-suara" class="bisa">${K.data.suara ? "Nyala" : "Mati"}</button></div>
        <div class="baris-misi"><span class="nama">Hapus semua progres, misi, dan ending</span><button id="at-reset">Hapus</button></div>
        <p class="sub">Progres tersimpan otomatis di browser ini. Tidak perlu akun.</p>`);
      p.querySelector("#at-suara").onclick = (e) => { K.data.suara = !K.data.suara; K.simpan(); e.target.textContent = K.data.suara ? "Nyala" : "Mati"; if (!K.data.suara) TJ.suara.suasana(null); };
      const r = p.querySelector("#at-reset");
      r.onclick = () => {
        if (r.dataset.yakin) { K.reset(); tutup(); keMenu(); UI.toast("Progres dihapus."); return; }
        r.dataset.yakin = 1; r.textContent = "Yakin?"; r.classList.add("bisa");
      };
    });
  }

  // ---------- rating & jeda dukungan ----------
  function kotakRating(wadah) {
    const lama = K.data.rating;
    const k = document.createElement("div");
    k.className = "kartu rating";
    k.innerHTML = `<h3>${lama ? "Makasih udah kasih nilai!" : "Gimana ceritanya sejauh ini?"}</h3>
      <div class="rating-bintang">${[1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" aria-label="${n} bintang">★</button>`).join("")}</div>
      <textarea class="rating-komentar" maxlength="300" placeholder="Ada kesan atau saran? (boleh dikosongkan)"></textarea>
      <button class="tombol utama kedua rating-kirim" disabled>Kirim nilai</button>`;
    let nilai = lama?.bintang || 0;
    const bintang = [...k.querySelectorAll(".rating-bintang button")];
    const kom = k.querySelector(".rating-komentar"), kirim = k.querySelector(".rating-kirim");
    if (lama?.komentar) kom.value = lama.komentar;
    const gambar = () => { bintang.forEach((b) => b.classList.toggle("nyala", +b.dataset.n <= nilai)); kirim.disabled = !nilai; };
    bintang.forEach((b) => (b.onclick = () => { nilai = +b.dataset.n; TJ.suara.putar("pilih"); gambar(); }));
    kirim.onclick = () => {
      K.data.rating = { bintang: nilai, komentar: kom.value.trim().slice(0, 300), waktu: Date.now() };
      K.simpan();
      k.querySelector("h3").textContent = "Makasih udah kasih nilai!";
      kirim.textContent = "Terkirim";
      TJ.suara.putar("naik");
      const f = cfg.formRating;
      if (f?.aksi) {
        const data = new URLSearchParams();
        data.append(f.bintang, String(nilai));
        data.append(f.komentar, K.data.rating.komentar);
        fetch(f.aksi, { method: "POST", mode: "no-cors", body: data }).catch(() => {});
        UI.toast("Makasih! Nilaimu sudah terkirim.");
      } else if (cfg.tautanRating) window.open(cfg.tautanRating, "_blank", "noopener");
      else UI.toast("Makasih! Nilaimu kami simpan.");
    };
    gambar();
    wadah.appendChild(k);
    return k;
  }

  // Dipanggil mesin setelah bab tertentu. Selesai (lanjut cerita) saat panel ditutup.
  function jedaDukung(bab) {
    const nomor = { prolog: "Prolog", bab1: "Bab 1", bab2: "Bab 2", bab3: "Bab 3", bab4: "Bab 4", bab5: "Bab 5" }[bab] || "bab ini";
    return UI.bukaPanel((p, tutup) => {
      p.insertAdjacentHTML("beforeend", `<div class="jeda-label">Jeda sebentar</div><h2>${nomor} selesai</h2>
        <p class="sub">Terjebak Judol gratis dan tanpa iklan. Kalau ceritanya kena di hati, kamu bisa bantu dengan dua cara ini. Nggak wajib kok.</p>
        <button class="tombol utama" id="jd-dukung">Dukung lewat Saweria</button>
        <div class="jd-rating"></div>
        <button class="tombol tipis" id="jd-lanjut" disabled>Lanjut cerita</button>`);
      kotakRating(p.querySelector(".jd-rating"));
      p.querySelector("#jd-dukung").onclick = dukung;
      const l = p.querySelector("#jd-lanjut");
      setTimeout(() => { l.disabled = false; }, 1500);
      l.onclick = () => tutup(true);
    });
  }

  // ---------- mode demo: pilih bab / adegan / ending ----------
  const PRESET_DEMO = {
    poin: { KP: 7, DM: 4, MR: 6, KL: 5 },
    flag: { tahu_awal: true, motif_ibu: true, rahasia_ojan: true, janji_sejuta: true, catatan_kalah: true, bukti_teror: true, ketemu_dinda: true, rencana_bareng: true },
  };
  const NAMA_ENDING = { pulih: "Pulih", pahit: "Pahit tapi jujur", kambuh: "Kambuh", menjauh: "Menjauh", pelaku: "Jadi pelaku", rahasia: "Catatan rahasia" };
  function bukaPilihBab() {
    UI.bukaPanel((p, tutup) => {
      p.insertAdjacentHTML("beforeend", `<h2>Pilih Bab</h2><p class="sub">Khusus mode demo. Poin diisi contoh (Kedekatan 7) dan jalur premium dibuka, supaya semua adegan bisa dilihat.</p><div class="demo-bab"></div>`);
      const w = p.querySelector(".demo-bab");
      const nama = K.cerita?.nama || "Dimas";
      let bab = "Prolog", grup = null;
      TJ.mesin.adegan().forEach((a) => {
        const b = a.langkah.find((l) => l.bab);
        if (b || !grup) {
          if (b) bab = `${b.bab.nomor} · ${b.bab.judul}`;
          grup = document.createElement("div"); grup.className = "demo-grup";
          grup.innerHTML = `<b></b><div class="demo-chip-baris"></div>`;
          grup.querySelector("b").textContent = bab;
          w.appendChild(grup);
        }
        const c = document.createElement("button");
        c.className = "demo-chip";
        c.innerHTML = `<small></small><span></span>`;
        c.querySelector("small").textContent = a.jam || "";
        c.querySelector("span").textContent = TJ.mesin.tempatAdegan(a);
        c.onclick = () => { tutup(); TJ.mesin.lompatKe(a.id, nama, PRESET_DEMO); };
        grup.querySelector(".demo-chip-baris").appendChild(c);
      });
      const e = document.createElement("div"); e.className = "demo-grup";
      e.innerHTML = `<b>Ending</b><div class="demo-chip-baris"></div>`;
      Object.entries(NAMA_ENDING).forEach(([k, n]) => {
        const c = document.createElement("button"); c.className = "demo-chip ending";
        c.innerHTML = "<span></span>"; c.querySelector("span").textContent = n;
        c.onclick = () => { tutup(); TJ.mesin.lihatEnding(k, nama); };
        e.querySelector(".demo-chip-baris").appendChild(c);
      });
      w.appendChild(e);
    });
  }

  // ---------- pembuka cerita: beberapa kalimat batin, lalu menulis nama di buku penghuni kos ----------
  const KALIMAT_PEMBUKA = [
    "Orang bilang kota ini nggak pernah tidur.",
    "Bus terakhir nurunin aku di pinggir jalan. Udah malam, gerimis pula.",
    "Aku cuma bawa tas isi baju, rendang dari Ibu, sama alamat kos dari teman sebangkuku waktu SMA.",
    "Raka. Anaknya paling berisik seangkatan. Apa-apa dijawab, \"Santai, bisa diatur.\"",
    "Sebelum berangkat aku sempat nanya, di sana dia gimana. \"Aman, santai aja 😂\" katanya.",
    "Dari dulu dia emang begitu. Jadi aku percaya.",
    "Aku belum tahu kalau dia lagi nggak aman sama sekali. Dia sendiri juga belum mau ngaku.",
  ];

  function bukaPembuka() {
    const o = document.createElement("div");
    o.className = "pembuka";
    o.innerHTML = `<button class="pembuka-lewati">Lewati</button><p class="pembuka-teks"></p><span class="pembuka-ketuk">ketuk untuk lanjut</span>`;
    document.getElementById("layar").appendChild(o);
    TJ.suara.musik("pembuka", 0.16);
    TJ.suara.suasana("hujan", 0.07);
    const teks = o.querySelector(".pembuka-teks");
    let i = -1, siap = false;
    const selesai = () => { o.onclick = null; o.classList.add("pudar"); setTimeout(() => o.remove(), 700); mintaNama(); };
    const berikut = () => {
      if (!siap) return;
      i++;
      if (i >= KALIMAT_PEMBUKA.length) { selesai(); return; }
      siap = false;
      teks.classList.remove("tampil");
      setTimeout(() => {
        teks.textContent = KALIMAT_PEMBUKA[i];
        teks.classList.add("tampil");
        setTimeout(() => { siap = true; }, 700);
      }, i === 0 ? 900 : 450);
    };
    o.onclick = berikut;
    o.querySelector(".pembuka-lewati").onclick = (e) => { e.stopPropagation(); selesai(); };
    siap = true; berikut();
  }

  function mintaNama() {
    UI.bukaPanel((p, tutup) => {
      p.classList.add("buku-tamu");
      p.insertAdjacentHTML("beforeend", `<p class="sub buku-pengantar">Di depan kos, Bu Tini nyodorin buku penghuni sambil senyum. "Tulis namanya dulu ya, Nak."</p>
        <div class="buku-halaman"><h2>Buku Penghuni Kos Bu Tini</h2>
          <div class="buku-baris"><span>Kamar</span><b>3 (dekat kamar mandi)</b></div>
          <div class="buku-baris"><span>Nama</span><input class="input-nama" id="input-nama" maxlength="16" placeholder="tulis namamu..." autocomplete="off" /></div>
          <div class="buku-baris"><span>Asal</span><b>dari kampung, bawa rendang</b></div>
        </div>
        <button class="tombol utama" id="nama-ok" style="width:100%">Tulis & masuk kos</button>`);
      const inp = p.querySelector("#input-nama");
      setTimeout(() => inp.focus(), 300);
      const ok = () => {
        const nama = inp.value.trim().replace(/[<>]/g, "") || "Dimas";
        tutup();
        TJ.mesin.mulaiBaru(nama);
      };
      p.querySelector("#nama-ok").onclick = ok;
      inp.onkeydown = (e) => { if (e.key === "Enter") ok(); };
    });
  }

  function menuJeda() {
    UI.bukaPanel((p, tutup) => {
      p.insertAdjacentHTML("beforeend", `<h2>Jeda</h2><p class="sub">Progres tersimpan otomatis di awal setiap adegan.</p>
        <div class="daftar-mini">
          <button class="kartu-mini" id="j-lanjut"><span class="ikon">&gt;</span><span><b>Lanjut</b></span></button>
          <button class="kartu-mini" id="j-misi"><span class="ikon" style="background:var(--kuning);color:var(--tinta)">!</span><span><b>Misi & Hadiah</b></span></button>
          <button class="kartu-mini" id="j-mini"><span class="ikon" style="background:var(--merah)">MG</span><span><b>Mini Game</b><small>Cerita dijeda, lanjut lagi setelahnya</small></span></button>
          <button class="kartu-mini" id="j-ulang"><span class="ikon" style="background:var(--hijau)">&#8634;</span><span><b>Ulang adegan ini</b></span></button>
          <button class="kartu-mini" id="j-menu"><span class="ikon" style="background:var(--tinta)">&lt;</span><span><b>Menu utama</b></span></button>
        </div>`);
      p.querySelector("#j-lanjut").onclick = () => tutup();
      p.querySelector("#j-misi").onclick = () => { tutup(); bukaMisi(); };
      p.querySelector("#j-mini").onclick = () => { tutup(); bukaMiniGame(); };
      p.querySelector("#j-ulang").onclick = () => { tutup(); TJ.mesin.ulangAdegan(); };
      p.querySelector("#j-menu").onclick = () => { tutup(); keMenu(); };
    });
  }

  // ---------- layar ending ----------
  function tampilkanEnding(kunci) {
    const e = TJ.ending[kunci];
    const f = K.cerita?.flag || {};
    const bisaRahasia = ["pulih", "pahit"].includes(kunci) && f.cerita_om && !K.data.rahasiaTerbuka.rahasia;
    K.selesaikanMisi("bab5");
    UI.tampilkan("v-ending");
    $("#hud").classList.add("tersembunyi");
    const isi = $("#ending-isi");
    isi.innerHTML = `
      <div class="ending-nomor">${kunci === "rahasia" ? "Ending rahasia" : `Ending ${e.nomor} dari 5`}</div>
      <h1 class="ending-judul"></h1>
      <div class="ending-penutup"></div>
      ${bisaRahasia ? '<button class="tombol utama" id="e-rahasia">Baca "Dari Mata Raka" <span style="opacity:.85">· 60 diamond</span></button>' : ""}
      ${!bisaRahasia && ["pulih", "pahit"].includes(kunci) && !f.cerita_om && !K.data.rahasiaTerbuka.rahasia ? '<div class="kartu"><h3>Ada ending rahasia</h3><ul><li>Petunjuk: ada satu cerita masa lalu yang belum pernah kamu ceritakan ke Raka.</li></ul></div>' : ""}
      <div class="kartu"><h3>Judi online di Indonesia</h3><ul><li>Sepanjang 2025, ${TJ.fakta.penyetor2025} orang menyetor uang ke judi online.</li><li>Uang yang berputar ${TJ.fakta.perputaran2025}, dari ${TJ.fakta.transaksi2025} transaksi (tahun sebelumnya ${TJ.fakta.perputaran2024}).</li></ul><p class="catatan-kecil">Sumber: ${TJ.fakta.sumber}.</p></div>
      <h3 class="judul-bantuan">Butuh bantuan?</h3>
      ${TJ.bantuanHTML()}
      <div class="kartu"><h3>Koleksi ending</h3>${daftarEndingHTML()}</div>
      <div id="e-rating"></div>
      <button class="tombol utama" id="e-dukung">Dukung pembuat lewat Saweria</button>
      <div class="baris-tombol"><button class="tombol utama kedua" id="e-ulang">Main lagi</button><button class="tombol utama kedua" id="e-menu">Menu</button></div>
      <div class="ending-penutup" style="font-size:14px;opacity:.75;margin-top:6px">Mungkin ada Raka di sekitarmu.</div>`;
    isi.querySelector(".ending-judul").textContent = e.judul;
    isi.querySelector(".ending-penutup").textContent = e.penutup;
    TJ.suara.putar("judul");
    const r = isi.querySelector("#e-rahasia");
    if (r) r.onclick = () => {
      if (!K.pakaiDiamond(60)) { UI.toast("Diamond kurang", "buruk"); return; }
      UI.terbangDiamond(r, 60, true);
      setTimeout(() => TJ.mesin.mainkanRahasia(), 500);
    };
    isi.querySelector("#e-dukung").onclick = dukung;
    kotakRating(isi.querySelector("#e-rating"));
    isi.querySelector("#e-ulang").onclick = () => bukaPembuka();
    isi.querySelector("#e-menu").onclick = keMenu;
    $("#v-ending").scrollTop = 0;
  }

  document.addEventListener("DOMContentLoaded", () => {
    K.muat();
    if (cfg.modeDemo) document.body.classList.add("demo");
    perbaruiMenu();
    setInterval(hujan, 1300);
    for (let i = 0; i < 4; i++) setTimeout(hujan, i * 300);

    $("#m-mulai").onclick = () => bukaPembuka();
    $("#m-bab").onclick = bukaPilihBab;
    $("#m-lanjut").onclick = () => TJ.mesin.lanjutkan();
    $("#m-misi").onclick = bukaMisi;
    $("#m-mini").onclick = bukaMiniGame;
    $("#m-ending").onclick = bukaEnding;
    $("#m-dukung").onclick = dukung;
    $("#m-atur").onclick = pengaturan;
    $("#pil-diamond-menu").onclick = bukaMisi;
    $("#pil-diamond").onclick = (e) => { e.stopPropagation(); bukaMisi(); };
    $("#tombol-menu").onclick = (e) => { e.stopPropagation(); menuJeda(); };
    $("#tombol-poin").onclick = (e) => { e.stopPropagation(); $("#o-poin").classList.toggle("tersembunyi"); UI.perbaruiPoin(); };
  });

  TJ.menu = { bukaMisi, bukaMiniGame, tampilkanEnding, keMenu, perbaruiMenu, jedaDukung };
})();
