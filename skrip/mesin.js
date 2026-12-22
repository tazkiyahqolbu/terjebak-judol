// Mesin cerita: menjalankan adegan dari data/cerita.js di tiga mode (layar kunci, chat, ketemu).
window.TJ = window.TJ || {};

(function () {
  const UI = TJ.ui, K = TJ.keadaan, cfg = TJ.konfigurasi;
  const $ = UI.$, tunda = UI.tunda, ganti = UI.ganti;

  const BATAL = { batal: true };
  let token = 0;
  let resolverKetuk = null;
  let sedangMengetik = false;
  let lewatiKetik = false;
  let adeganAktif = null;
  let babAktif = "Prolog";
  let adeganSebelumnya = false;
  let tokohTampil = { kode: null, e: null };

  // Warna tokoh pengganti selama gambar sprite belum ada.
  const PENGGANTI = {
    RAKA: { kulit: "#a8714a", rambut: "#1b1512", baju: "#3f8f66", dalam: "#55585f" },
    DINDA: { kulit: "#e3b98f", rambut: "#b5523a", baju: "#22386a", dalam: "#f4f4f4", hijab: true },
    OJAN: { kulit: "#8a5a38", rambut: "#151210", baju: "#efefef", dalam: "#8a5a38" },
    IBU: { kulit: "#d9a77a", rambut: "#b8987a", baju: "#8a6a4a", dalam: "#c9a57a", hijab: true },
  };

  function cekToken(t) { if (t !== token) throw BATAL; }

  // Saat pemain membuka daftar chat, alur chat berhenti sampai ia kembali.
  let gerbang = null;
  function tungguGerbang() { return gerbang ? gerbang.janji : Promise.resolve(); }
  function tutupGerbang() { if (!gerbang) { let buka; const janji = new Promise((r) => { buka = r; }); gerbang = { janji, buka }; } }
  function bukaGerbang() { if (gerbang) { const g = gerbang; gerbang = null; g.buka(); } }

  function gambarKotakMasuk() {
    const daftar = $("#km-daftar");
    daftar.innerHTML = "";
    const aktif = adeganAktif?.mode === "chat" ? adeganAktif.kontak : null;
    const log = K.cerita?.log || {};
    const urut = Object.keys(TJ.kontak).filter((id) => id === aktif || (log[id] && log[id].length));
    urut.sort((x, y) => (y === aktif) - (x === aktif));
    for (const id of urut) {
      const k = TJ.kontak[id];
      const terakhir = (log[id] || []).filter((m) => m.tipe !== "sistem").slice(-1)[0];
      const baris = document.createElement("button");
      baris.className = `km-baris ${id === aktif ? "aktif" : "terkunci"}`;
      baris.appendChild(UI.avatar(k.tokoh ? TJ.tokoh[k.tokoh] : k));
      const teks = document.createElement("div");
      teks.className = "km-teks";
      const pratinjau = id === aktif && !document.querySelector("#v-chat.dibuka") ? "Pesan baru" : terakhir ? (terakhir.tipe === "keluar" ? "Kamu: " : "") + (terakhir.foto ? "Foto" : ganti(terakhir.t)) : "";
      teks.innerHTML = "<b></b><span></span>";
      teks.querySelector("b").textContent = k.nama;
      teks.querySelector("span").textContent = pratinjau;
      const kanan = document.createElement("div");
      kanan.className = "km-kanan";
      kanan.innerHTML = `<small>${id === aktif ? adeganAktif.jam || "" : terakhir?.jam || ""}</small>${id === aktif ? "<i>1</i>" : ""}`;
      baris.append(teks, kanan);
      baris.onclick = (e) => {
        e.stopPropagation();
        if (id !== aktif) { UI.toast(`Belum ada pesan baru dari ${k.nama}.`); return; }
        TJ.suara.putar("pilih");
        tutupKotakMasuk();
      };
      daftar.appendChild(baris);
    }
  }
  function bukaKotakMasuk() {
    tutupGerbang();
    gambarKotakMasuk();
    $("#v-chat").classList.remove("dibuka");
  }
  function tutupKotakMasuk() {
    $("#v-chat").classList.add("dibuka");
    const isi = $("#chat-isi"); isi.scrollTop = isi.scrollHeight;
    setTimeout(bukaGerbang, 350);
  }

  // ---------- ketuk untuk lanjut ----------
  function tungguKetuk() {
    return new Promise((r) => { resolverKetuk = r; });
  }
  function ketuk() {
    if (sedangMengetik) { lewatiKetik = true; return; }
    if (resolverKetuk) { const r = resolverKetuk; resolverKetuk = null; TJ.suara.putar("kalimat"); r(); }
  }
  document.addEventListener("DOMContentLoaded", () => {
    $("#layar").addEventListener("click", (e) => {
      if (e.target.closest("button, .opsi, #hud, .panel, #o-iklan, #o-panel, .mg, #v-menu, #v-ending, #o-poin")) return;
      ketuk();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && !document.querySelector("#o-panel:not(.tersembunyi), .mg")) { e.preventDefault(); ketuk(); }
    });
  });

  async function ketikTeks(el, teks, t) {
    el.textContent = "";
    sedangMengetik = true; lewatiKetik = false;
    for (let i = 0; i < teks.length; i++) {
      if (lewatiKetik) { el.textContent = teks; break; }
      el.textContent += teks[i];
      await tunda(cfg.kecepatanKetik);
      if (t !== token) { sedangMengetik = false; throw BATAL; }
    }
    sedangMengetik = false;
  }

  function teksUcapan(opsi) {
    if (opsi.k) return opsi.k;
    const m = opsi.t.match(/"([^"]+)"/);
    return m ? m[1] : opsi.t;
  }

  // ================= LAYAR KUNCI =================
  function siapkanKunci(a) {
    UI.tampilkan("v-kunci");
    $("#kunci-jam").textContent = a.jam || "";
    $("#kunci-hari").textContent = a.hari || "";
    $("#kunci-notif").innerHTML = "";
    $("#kunci-teks").textContent = "";
    $("#kunci-pilihan").innerHTML = "";
    $("#kunci-petunjuk").classList.remove("tampil");
    const latar = document.querySelector(".kunci-latar");
    latar.innerHTML = "";
    const img = new Image();
    img.onerror = () => img.remove();
    img.src = "aset/gambar/latar/kamar_kamu_malam.jpg";
    latar.appendChild(img);
  }

  function tambahNotif(n) {
    const wadah = $("#kunci-notif");
    const el = document.createElement("div");
    const judol = /bonus|deposit|gacor|freebet|vip|maxwin|cuan|agen/i.test(n.t + n.dari);
    el.className = `notif ${judol ? "judol" : ""}`;
    const ikon = document.createElement("div");
    ikon.className = "notif-ikon";
    if (n.tokoh) ikon.appendChild(UI.avatar(TJ.tokoh[n.tokoh], "avatar")).style.cssText = "width:100%;height:100%;border-radius:8px;font-size:13px";
    else {
      // Ikon aplikasi sederhana: huruf awal pengirim di kotak berwarna.
      const berita = /kabar|berita/i.test(n.dari);
      ikon.style.background = judol ? "#c2187a" : berita ? "#c8352a" : /^\+/.test(n.dari) ? "#3b8f4c" : "#4a5a75";
      ikon.textContent = /^\+/.test(n.dari) ? "SMS" : (n.dari.replace(/[^A-Za-z]/g, "")[0] || "•").toUpperCase();
      if (ikon.textContent === "SMS") ikon.style.fontSize = "10px";
    }
    const isi = document.createElement("div");
    isi.className = "notif-isi";
    isi.innerHTML = `<b><span></span><small>sekarang</small></b><div></div>`;
    isi.querySelector("b span").textContent = ganti(n.dari);
    isi.querySelector("div").textContent = ganti(n.t);
    if (n.foto && TJ.foto[n.foto]) {
      const f = document.createElement("div");
      f.className = "notif-foto"; f.style.position = "relative";
      f.appendChild(UI.gambarAtauCadangan(`aset/gambar/foto/${TJ.foto[n.foto].gambar}`, TJ.foto[n.foto]));
      isi.appendChild(f);
    }
    el.append(ikon, isi);
    wadah.appendChild(el);
    while (wadah.children.length > 5) wadah.firstElementChild.remove();
    TJ.suara.putar(judol ? "iklan" : "notif");
    if (navigator.vibrate) navigator.vibrate(30);
  }

  // ================= CHAT =================
  function siapkanChat(a) {
    UI.tampilkan("v-chat");
    const k = TJ.kontak[a.kontak];
    const info = k.tokoh ? TJ.tokoh[k.tokoh] : k;
    const av = $("#chat-avatar");
    av.replaceWith(Object.assign(UI.avatar(info), { id: "chat-avatar" }));
    $("#chat-nama").textContent = k.nama;
    $("#chat-status").textContent = k.status || "";
    $("#chat-status").style.color = "";
    $("#chat-pilihan").innerHTML = "";
    $("#chat-bantuan").classList.add("tersembunyi");
    $("#chat-input").textContent = "Ketik pesan";
    $("#chat-input").classList.remove("mengisi");
    const isi = $("#chat-isi");
    isi.innerHTML = "";
    for (const m of K.cerita.log[a.kontak] || []) gambarBalon(m, true);
    const tgl = document.createElement("div");
    tgl.className = "sistem-chat tanggal";
    tgl.textContent = "Hari ini";
    isi.appendChild(tgl);
    isi.scrollTop = isi.scrollHeight;
    tutupLaci();
    bukaKotakMasuk();
  }

  function gambarBalon(m, lama = false) {
    const isi = $("#chat-isi");
    let el;
    if (m.tipe === "sistem") {
      el = document.createElement("div"); el.className = "sistem-chat"; el.textContent = ganti(m.t);
    } else {
      el = document.createElement("div");
      el.className = `balon ${m.tipe === "keluar" ? "keluar" : "masuk"} ${m.foto ? "foto" : ""} ${lama ? "lama" : ""}`;
      const kontak = TJ.kontak[adeganAktif?.kontak];
      if (m.tipe === "masuk" && kontak?.grup && m.s) {
        const nm = document.createElement("span");
        nm.className = "pengirim"; nm.style.color = TJ.tokoh[m.s]?.warna || "#ccc";
        nm.textContent = TJ.tokoh[m.s]?.nama || m.s;
        el.appendChild(nm);
      }
      if (m.foto && TJ.foto[m.foto]) {
        const f = document.createElement("div");
        f.className = "foto-isi"; f.style.position = "relative";
        f.appendChild(UI.gambarAtauCadangan(`aset/gambar/foto/${TJ.foto[m.foto].gambar}`, TJ.foto[m.foto]));
        el.appendChild(f);
        if (TJ.foto[m.foto].keterangan) { const k = document.createElement("div"); k.className = "keterangan"; k.textContent = TJ.foto[m.foto].keterangan; el.appendChild(k); }
      } else {
        el.appendChild(document.createTextNode(ganti(m.t)));
      }
      const w = document.createElement("span");
      w.className = "waktu";
      w.innerHTML = `${m.jam || ""}${m.tipe === "keluar" ? (m.belumDibaca ? ' <span class="centang abu">✓</span>' : ' <span class="centang">✓✓</span>') : ""}`;
      el.appendChild(w);
    }
    isi.appendChild(el);
    isi.scrollTop = isi.scrollHeight;
    return el;
  }

  function catatBalon(m) {
    K.tambahLog(adeganAktif.kontak, m);
    return gambarBalon(m);
  }

  async function pesanMasuk(langkah, t) {
    await tungguGerbang(); cekToken(t);
    const isi = $("#chat-isi");
    const tunggu = cfg.jedaMengetikMin + Math.min(2600, (langkah.t || "").length * cfg.jedaMengetikPerHuruf);
    const ind = document.createElement("div");
    ind.className = "mengetik"; ind.innerHTML = "<i></i><i></i><i></i>";
    isi.appendChild(ind); isi.scrollTop = isi.scrollHeight;
    const status = $("#chat-status");
    const statusLama = status.textContent;
    const kontak = TJ.kontak[adeganAktif.kontak];
    status.textContent = kontak.grup ? `${TJ.tokoh[langkah.s]?.nama || ""} mengetik...` : "mengetik...";
    await tunda(lewatiKetik ? 150 : tunggu);
    cekToken(t);
    ind.remove(); status.textContent = statusLama;
    catatBalon({ tipe: "masuk", s: langkah.s, t: langkah.t, foto: langkah.foto, jam: adeganAktif.jam });
    TJ.suara.putar("masuk");
    await tunda(700);
  }

  async function pesanKeluar(teks, t, foto, langsung = false) {
    await tungguGerbang(); cekToken(t);
    const input = $("#chat-input");
    if (!foto && !langsung) {
      input.classList.add("mengisi");
      const isiTeks = ganti(teks);
      for (let i = 0; i <= isiTeks.length; i += 2) { input.textContent = isiTeks.slice(0, i); await tunda(12); cekToken(t); }
      input.textContent = isiTeks;
      await tunda(180);
    }
    input.textContent = "Ketik pesan"; input.classList.remove("mengisi");
    catatBalon({ tipe: "keluar", t: teks, foto, jam: adeganAktif.jam });
    TJ.suara.putar("kirim");
    await tunda(800);
  }

  // ================= KETEMU =================
  function siapkanKetemu(a) {
    UI.tampilkan("v-ketemu");
    const l = TJ.latar[a.latar] || {};
    const latar = $("#vn-latar");
    latar.innerHTML = "";
    latar.appendChild(UI.gambarAtauCadangan(`aset/gambar/latar/${l.gambar}`, l));
    $("#vn-label").textContent = `${l.label || ""} · ${a.jam || ""}`;
    $("#vn-tokoh").innerHTML = "";
    tokohTampil = { kode: null, e: null };
    $("#vn-pilihan").innerHTML = "";
    $("#vn-nama").textContent = "";
    $("#vn-teks").textContent = "";
    $("#vn-ilustrasi").classList.remove("tampil");
    $("#vn-kotak").classList.remove("siap");
  }

  function aturTokoh(kode, e) {
    const wadah = $("#vn-tokoh");
    if (!kode) { wadah.innerHTML = ""; tokohTampil = { kode: null, e: null }; return; }
    const info = TJ.tokoh[kode];
    if (!info?.sprite) return; // tokoh tanpa sprite (misal Ibu lewat telepon) tidak ditampilkan
    const ekspresi = e || (tokohTampil.kode === kode ? tokohTampil.e : Object.keys(info.ekspresi)[0]);
    if (tokohTampil.kode === kode && tokohTampil.e === ekspresi) return;
    const gantiTokoh = tokohTampil.kode !== kode;
    tokohTampil = { kode, e: ekspresi };

    const img = new Image();
    img.alt = info.nama;
    const pengganti = buatPengganti(kode, ekspresi);
    img.onload = () => {
      wadah.innerHTML = ""; wadah.appendChild(img);
      if (!gantiTokoh) { img.classList.add("lompat"); }
      if (["kaget", "marah"].includes(ekspresi)) { const v = $("#v-ketemu"); v.classList.remove("goyang"); void v.offsetWidth; v.classList.add("goyang"); }
    };
    img.onerror = () => {
      if (gantiTokoh || !wadah.querySelector(".tokoh-pengganti")) { wadah.innerHTML = ""; wadah.appendChild(pengganti); }
      else {
        const lama = wadah.querySelector(".tokoh-pengganti");
        lama.querySelector(".tp-wajah").className = `tp-wajah e-${ekspresi}`;
        lama.querySelector(".tp-papan").textContent = `${info.nama} (${ekspresi}) · gambar menyusul`;
        lama.querySelector(".tp-kepala").classList.remove("lompat"); void lama.offsetWidth;
        lama.querySelector(".tp-kepala").classList.add("lompat");
      }
    };
    // Ekspresi tanpa gambar sendiri memakai gambar yang paling mirip (lihat alias di data/tokoh.js).
    img.src = `aset/gambar/tokoh/${info.sprite}_${info.alias?.[ekspresi] || ekspresi}.png`;
  }

  function buatPengganti(kode, e) {
    const info = TJ.tokoh[kode], w = PENGGANTI[kode] || {};
    const el = document.createElement("div");
    el.className = "tokoh-pengganti";
    el.style.cssText = `--kulit:${w.kulit};--rambut:${w.rambut};--baju:${w.baju};--dalam:${w.dalam}`;
    el.innerHTML = `<div class="tp-kepala ${w.hijab ? "hijab" : ""}"><div class="tp-rambut"></div><div class="tp-wajah"></div></div><div class="tp-badan"><div class="tp-papan"></div></div>`;
    el.querySelector(".tp-wajah").className = `tp-wajah e-${e}`;
    el.querySelector(".tp-wajah").innerHTML = "<i></i><i></i><b></b>";
    el.querySelector(".tp-papan").textContent = `${info.nama} (${e}) · gambar menyusul`;
    return el;
  }

  async function dialogVN(nama, warna, teks, narasi, t) {
    const kotak = $("#vn-kotak");
    kotak.classList.remove("siap", "sembunyi");
    $("#vn-nama").textContent = nama || "";
    kotak.style.setProperty("--warna-nama", warna || "var(--hangat)");
    const el = $("#vn-teks");
    el.classList.toggle("narasi", !!narasi);
    await ketikTeks(el, ganti(teks), t);
    kotak.classList.add("siap");
    await tungguKetuk();
    cekToken(t);
    kotak.classList.remove("siap");
  }

  // ================= PILIHAN =================
  function wadahPilihan() {
    const mode = adeganAktif.mode;
    return mode === "chat" ? $("#chat-pilihan") : mode === "kunci" ? $("#kunci-pilihan") : $("#vn-pilihan");
  }

  // Di chat, pilihan disimpan di laci bawah. Kolom ketik berkedip dan pemain mengetuknya untuk membuka.
  function bukaLaci() {
    const w = $("#chat-pilihan");
    w.classList.add("buka");
    $("#chat-input").classList.remove("ajak");
    $("#chat-input").textContent = "Pilih balasanmu";
    setTimeout(() => { const isi = $("#chat-isi"); isi.scrollTop = isi.scrollHeight; }, 380);
  }
  function tutupLaci() {
    $("#chat-pilihan").classList.remove("buka");
    $("#chat-input").classList.remove("ajak");
  }

  async function tampilkanOpsi(daftar, judul, t) {
    if (adeganAktif.mode === "chat") { await tungguGerbang(); await tunda(900); }
    else if (adeganAktif.mode === "ketemu") await tunda(450);
    cekToken(t);
    return new Promise((pilih) => {
      const wadah = wadahPilihan();
      wadah.innerHTML = "";
      if (adeganAktif.mode === "chat") {
        const pegangan = document.createElement("button");
        pegangan.className = "laci-pegangan"; pegangan.setAttribute("aria-label", "Tutup pilihan");
        pegangan.onclick = (e) => { e.stopPropagation(); tutupLaci(); $("#chat-input").classList.add("ajak"); $("#chat-input").textContent = "Ketuk untuk membalas…"; };
        wadah.appendChild(pegangan);
      }
      if (judul) { const j = document.createElement("div"); j.className = "judul-pilihan"; j.textContent = judul; wadah.appendChild(j); }
      if (adeganAktif.mode === "chat") {
        const input = $("#chat-input");
        input.textContent = "Ketuk untuk membalas…";
        input.classList.add("ajak");
      }
      daftar.forEach((o, i) => {
        const b = document.createElement("button");
        b.className = `opsi ${o.aksi ? "aksi" : ""} ${o.premium ? "premium" : ""} ${o._balik ? "balik" : ""}`;
        b.style.animationDelay = `${i * 70}ms`;
        b.textContent = ganti(o.t);
        if (o.premium) { const h = document.createElement("span"); h.className = "harga"; h.innerHTML = `<i class="berlian"></i>${o.premium}`; b.appendChild(h); }
        b.onclick = async (e) => {
          e.stopPropagation();
          if (t !== token) return;
          if (o.premium) {
            if (!K.pakaiDiamond(o.premium)) { b.classList.add("goyang"); setTimeout(() => b.classList.remove("goyang"), 400); kurangDiamond(o.premium); return; }
            UI.terbangDiamond(b, o.premium, true);
          }
          if (adeganAktif.mode !== "chat") TJ.suara.putar("pilih");
          [...wadah.querySelectorAll(".opsi")].forEach((x) => x.classList.add(x === b ? "terpilih" : "pudar"));
          if (adeganAktif.mode === "chat") { tutupLaci(); await tunda(150); }
          else await tunda(320);
          wadah.innerHTML = "";
          if (adeganAktif.mode === "chat") $("#chat-input").textContent = "Ketik pesan";
          pilih(o);
        };
        wadah.appendChild(b);
      });
    });
  }

  function kurangDiamond(butuh) {
    UI.bukaPanel((p, tutup) => {
      p.insertAdjacentHTML("beforeend", `<h2>Diamond kurang</h2><p class="sub">Butuh ${butuh} diamond. Kumpulkan lewat klaim harian, misi, atau mini game (maksimal ${cfg.batasDiamondMiniGameHarian} per hari dari mini game). Diamond tidak bisa dibeli.</p>
        <div class="baris-tombol"><button class="tombol utama" id="kd-mini">Mini game</button><button class="tombol utama kedua" id="kd-misi">Misi</button></div>`);
      p.querySelector("#kd-mini").onclick = () => { tutup(); TJ.menu.bukaMiniGame(); };
      p.querySelector("#kd-misi").onclick = () => { tutup(); TJ.menu.bukaMisi(); };
    });
  }

  // Label kecil setiap kali poin berubah, supaya pemain tahu efek pilihannya.
  const LABEL_POIN = {
    KP: [(n) => `Raka makin percaya +${n}`, (n) => `Raka jadi defensif ${n}`],
    DM: [(n) => `Dorongan main Raka naik +${n}`, (n) => `Dorongan main Raka turun ${n}`],
    MR: [(n) => `Mental Raka membaik +${n}`, (n) => `Mental Raka memburuk ${n}`],
    KL: [(n) => `Keluarga makin dekat +${n}`, (n) => `Keluarga makin jauh ${n}`],
    UT: [(n) => `Utang Raka bertambah ${n} jt`, (n) => `Utang Raka berkurang ${-n} jt`],
    UANG: [(n) => `Uangmu +${n} rb`, (n) => `Uangmu ${n} rb`],
  };
  const BAIK = { KP: 1, DM: -1, MR: 1, KL: 1, UT: -1, UANG: 1 };
  function umpanBalik(perubahan, opsi) {
    let jeda = 0;
    for (const [k, n] of Object.entries(perubahan || {})) {
      if (!n || !LABEL_POIN[k]) continue;
      const teks = LABEL_POIN[k][n > 0 ? 0 : 1](n);
      const jenis = Math.sign(n) === BAIK[k] ? "baik" : "buruk";
      setTimeout(() => UI.toast(teks, jenis), jeda);
      jeda += 350;
    }
    // Satu bunyi per umpan balik: naik kalau perubahan terpentingnya baik, turun kalau buruk.
    const utama = ["KP", "DM", "MR", "KL", "UT", "UANG"].find((k) => perubahan?.[k] && LABEL_POIN[k]);
    if (utama) TJ.suara.putar(Math.sign(perubahan[utama]) === BAIK[utama] ? "naik" : "turun");
    if (opsi?.premium) setTimeout(() => UI.toast("Jalan cerita khusus terbuka.", "emas"), jeda);
    perbaruiMeter(perubahan?.KP);
    UI.perbaruiPoin();
  }
  function perbaruiMeter(ubahKP) {
    const c = K.cerita, m = $("#meter-kp");
    if (!c) return;
    const isi = m.querySelector(".meter-isi");
    isi.innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < c.poin.KP ? "isi" : ""}"></i>`).join("");
    if (ubahKP) { m.classList.remove("naik", "turun"); void m.offsetWidth; m.classList.add(ubahKP > 0 ? "naik" : "turun"); }
  }

  async function ucapkanPilihan(opsi, t) {
    if (opsi.aksi) return;
    const teks = teksUcapan(opsi);
    if (adeganAktif.mode === "chat") await pesanKeluar(teks, t, null, true);
    else if (adeganAktif.mode === "ketemu") await dialogVN(K.cerita.nama, TJ.tokoh.KAMU.warna, teks, false, t);
  }

  async function jalankanPilihan(langkah, t) {
    const daftar = langkah.pilih.opsi.filter((o) => K.syarat(o.syarat));
    const opsi = await tampilkanOpsi(daftar, langkah.pilih.judul, t);
    cekToken(t);
    await ucapkanPilihan(opsi, t);
    const ubah = K.terapkanEfek(opsi.efek);
    K.setFlag(opsi.flag);
    umpanBalik(ubah, opsi);
    K.simpan();
    if (opsi.balas) await jalankanLangkah(opsi.balas, t);
    if (opsi.salah && opsi.balik) {
      TJ.suara.putar("salah");
      const balik = await tampilkanOpsi([{ ...opsi.balik, _balik: true }], "Masih bisa diperbaiki", t);
      cekToken(t);
      await ucapkanPilihan(balik, t);
      umpanBalik(K.terapkanEfek(balik.efek));
      K.selesaikanMisi("jalur_balik");
      K.simpan();
      if (balik.balas) await jalankanLangkah(balik.balas, t);
    }
  }

  // ================= LAPISAN =================
  async function tampilkanBab(b, t) {
    babAktif = b.nomor;
    const o = $("#o-bab");
    $("#bab-nomor").textContent = b.nomor;
    $("#bab-judul").textContent = b.judul;
    o.classList.remove("tersembunyi");
    TJ.suara.putar("judul");
    await Promise.race([tunda(2300), new Promise((r) => { o.onclick = r; })]);
    o.classList.add("tersembunyi");
    cekToken(t);
    perbaruiHud();
  }

  function tampilkanIklan(ik, t) {
    return new Promise((selesai) => {
      const o = $("#o-iklan");
      o.innerHTML = `<div class="iklan"><button class="iklan-tutup">✕</button><div class="iklan-buah">777</div><h2></h2><p></p><button class="iklan-tombol">KLAIM SEKARANG</button><div class="iklan-angka">🔥 <span>1.284</span> orang menang hari ini</div><div class="iklan-catatan">Iklan fiktif di dalam game</div></div>`;
      o.querySelector("h2").textContent = ik.judul;
      o.querySelector("p").textContent = ik.teks;
      o.classList.remove("tersembunyi");
      TJ.suara.putar("iklan");
      const angka = o.querySelector(".iklan-angka span");
      const putar = setInterval(() => { angka.textContent = (1284 + Math.floor(Math.random() * 400)).toLocaleString("id-ID"); }, 160);
      const tutup = () => { clearInterval(putar); o.classList.add("tersembunyi"); o.innerHTML = ""; selesai(); };
      o.querySelector(".iklan-tutup").onclick = tutup;
      o.querySelector(".iklan-tombol").onclick = (e) => {
        const kartu = o.querySelector(".iklan");
        kartu.classList.add("goyang");
        e.target.textContent = "Ini cuma simulasi. Di dunia nyata, tombol ini awal jebakan.";
        e.target.style.fontSize = "13px";
        setTimeout(tutup, 1800);
      };
    });
  }

  function bukaBantuan() {
    UI.bukaPanel((p) => {
      p.insertAdjacentHTML("beforeend", `<h2>Kamu tidak sendirian</h2>
        <p class="sub">Kalau kamu atau temanmu sedang kesulitan karena judi online, utang, atau merasa ingin menyakiti diri sendiri, bicaralah dengan orang yang kamu percaya dan cari bantuan profesional.</p>
        ${TJ.bantuanHTML()}
        <p class="catatan-kecil">Kalau ada bahaya langsung terhadap nyawa, hubungi 112.</p>`);
    });
  }

  // ================= LANGKAH =================
  async function jalankanLangkah(daftar, t) {
    const mode = adeganAktif.mode;
    for (const l of daftar) {
      if (mode === "chat") await tungguGerbang();
      cekToken(t);
      if (l.bab) await tampilkanBab(l.bab, t);
      else if (l.n !== undefined || l.notif_ketemu) {
        const teks = l.n ?? l.notif_ketemu;
        if (mode === "ketemu") await dialogVN("", "", teks, true, t);
        else if (mode === "chat") { catatBalon({ tipe: "sistem", t: teks }); await tunda(1800); }
        else { const el = $("#kunci-teks"); el.textContent = ganti(teks); $("#kunci-petunjuk").classList.add("tampil"); await tungguKetuk(); $("#kunci-petunjuk").classList.remove("tampil"); el.textContent = ""; }
      } else if (l.s) {
        if (mode === "chat") await pesanMasuk(l, t);
        else if (mode === "ketemu") {
          if (TJ.tokoh[l.s]?.sprite) aturTokoh(l.s, l.e);
          await dialogVN(TJ.tokoh[l.s]?.nama, TJ.tokoh[l.s]?.warna, l.t, false, t);
        } else { tambahNotif({ dari: TJ.tokoh[l.s]?.nama, t: l.t, tokoh: l.s }); await tunda(1700); }
      } else if (l.k !== undefined) {
        if (mode === "chat" && l.jam) { catatBalon({ tipe: "keluar", t: l.k, jam: l.jam, belumDibaca: l.belumDibaca }); await tunda(500); }
        else if (mode === "chat") await pesanKeluar(l.k, t);
        else if (mode === "ketemu") await dialogVN(K.cerita.nama, TJ.tokoh.KAMU.warna, l.k, false, t);
      } else if (l.notif) { tambahNotif(l.notif); await tunda(1700); }
      else if (l.foto) {
        if (l.s === "KAMU") await pesanKeluar("", t, l.foto);
        else { await pesanMasuk({ s: l.s, t: "", foto: l.foto }, t); }
      } else if (l.sistem) {
        if (mode === "chat") { catatBalon({ tipe: "sistem", t: l.sistem }); await tunda(1600); }
        else if (mode === "ketemu") await dialogVN("", "", l.sistem, true, t);
      } else if (l.pilih) await jalankanPilihan(l, t);
      else if (l.jika !== undefined) await jalankanLangkah(K.syarat(l.jika) ? l.maka || [] : l.lain || [], t);
      else if (l.efek) umpanBalik(K.terapkanEfek(l.efek));
      else if (l.flag) K.setFlag(l.flag);
      else if (l.latar) siapkanKetemu({ ...adeganAktif, latar: l.latar });
      else if (l.tokoh !== undefined) aturTokoh(l.tokoh, l.e);
      else if (l.ilustrasi !== undefined) {
        const el = $("#vn-ilustrasi");
        if (l.ilustrasi) {
          const il = TJ.ilustrasi[l.ilustrasi];
          el.innerHTML = ""; el.appendChild(UI.gambarAtauCadangan(`aset/gambar/ilustrasi/${il.gambar}`, il));
          el.classList.add("tampil"); TJ.suara.putar("transisi");
          await tunda(600);
        } else el.classList.remove("tampil");
      } else if (l.iklan) await tampilkanIklan(l.iklan, t);
      else if (l.jeda) await tunda(l.jeda);
      else if (l.bantuan) { $("#chat-bantuan").classList.remove("tersembunyi"); }
      else if (l.catatan) {
        const p = document.createElement("p"); p.textContent = l.catatan; $("#catatan-isi").appendChild(p);
        await tungguKetuk();
      } else if (l.selesai_bab) {
        K.data.babSelesai[l.selesai_bab] = true; K.selesaikanMisi(l.selesai_bab); K.simpan();
        // Jeda dukungan, sekali per permainan.
        const c = K.cerita;
        if ((cfg.jedaDukungSetelah || []).includes(l.selesai_bab) && !c.jedaDukung?.[l.selesai_bab]) {
          c.jedaDukung = { ...(c.jedaDukung || {}), [l.selesai_bab]: true }; K.simpan();
          await tunda(600); cekToken(t);
          await TJ.menu.jedaDukung(l.selesai_bab); cekToken(t);
        }
      }
      else if (l.ke) throw { ke: l.ke };
      else if (l.ending) throw { ending: true };
    }
  }

  let hariTerakhir = null;
  const BULAN = { januari: "Jan", februari: "Feb", maret: "Mar", april: "Apr", mei: "Mei", juni: "Jun", juli: "Jul", agustus: "Agu", september: "Sep", oktober: "Okt", november: "Nov", desember: "Des" };
  function lembarKalender(hari) {
    // "Sabtu, 14 September" -> nama hari, tanggal, bulan
    const m = String(hari || "").match(/^([^,]+),?\s*(\d+)?\s*(\w+)?/);
    const nama = m?.[1] || hari || "", tgl = m?.[2] || "", bln = BULAN[(m?.[3] || "").toLowerCase()] || m?.[3] || "";
    return `<div class="lembar"><i class="ring"></i><small>${bln}</small><b>${tgl || "&middot;"}</b><span>${nama}</span></div>`;
  }

  async function kartuPindah(a, t) {
    const o = $("#o-pindah");
    const gantiHari = a.hari && a.hari !== hariTerakhir;
    const kal = $("#pindah-kalender");
    if (gantiHari) {
      kal.innerHTML = (hariTerakhir ? lembarKalender(hariTerakhir).replace('class="lembar"', 'class="lembar lama"') : "") + lembarKalender(a.hari).replace('class="lembar"', 'class="lembar baru"');
      kal.classList.add("tampil");
    } else kal.classList.remove("tampil");
    o.classList.toggle("ganti-hari", !!gantiHari);
    if (a.hari) hariTerakhir = a.hari;
    const tempat = a.mode === "chat" ? `Chat dengan ${TJ.kontak[a.kontak]?.nama || ""}` : a.mode === "kunci" ? "Layar HP-mu" : a.mode === "catatan" ? "Buku catatan Raka" : TJ.latar[a.latar]?.label || "";
    $("#pindah-jam").textContent = (a.hari && a.hari !== hariTerakhir ? a.jam : [a.jam].filter(Boolean).join("")) || "Beberapa saat kemudian";
    $("#pindah-tempat").textContent = tempat;
    $("#pindah-batin").textContent = a.batin ? ganti(a.batin) : "";
    // Beri napas dulu setelah kalimat terakhir, baru layar menggelap pelan.
    if (adeganSebelumnya) await tunda(900);
    cekToken(t);
    o.classList.remove("tersembunyi");
    void o.offsetWidth;
    o.classList.add("tampil");
    TJ.suara.putar("transisi");
    await tunda(1050);
    cekToken(t);
    siapkanLayar(a);
    if (gantiHari) { setTimeout(() => TJ.suara.putar("lanjut"), 500); }
    const lama = (gantiHari ? 2300 : 1400) + (a.batin ? Math.min(3200, a.batin.length * 45) : 0);
    await Promise.race([tunda(lama), new Promise((r) => { o.onclick = r; })]);
    o.classList.remove("tampil");
    await tunda(1050);
    o.classList.add("tersembunyi");
    adeganSebelumnya = true;
    cekToken(t);
  }

  // Suasana per tempat: { nama, vol }. Adegan bisa menimpa lewat a.suasana.
  const SUASANA_LATAR = {
    teras_kos_malam: ["jangkrik", 0.06], warung_padang_siang: ["warung", 0.08], kamar_raka_gelap: ["hujan", 0.1],
    kamar_raka_kosong: ["hujan", 0.12], kafe_kantor: ["warung", 0.05], warkop_malam: ["jalan", 0.06],
    teras_minimarket: ["jalan", 0.07], kamar_raka_hangat: ["jangkrik", 0.04], terminal_bus: ["jalan", 0.09],
  };
  function aturSuasana(a) {
    const pilih = a.suasana !== undefined ? a.suasana : (a.mode === "ketemu" ? SUASANA_LATAR[a.latar] : null);
    if (!pilih) TJ.suara.suasana(null); else TJ.suara.suasana(pilih[0], pilih[1]);    // Musik hanya di adegan yang perlu rasa: a.musik = ["sedih", 0.12] atau null.
    if (a.musik !== undefined) { if (a.musik) TJ.suara.musik(a.musik[0], a.musik[1]); else TJ.suara.musik(null); }
  }

  function siapkanLayar(a) {
    aturSuasana(a);
    if (a.mode === "kunci") siapkanKunci(a);
    else if (a.mode === "chat") siapkanChat(a);
    else if (a.mode === "catatan") { UI.tampilkan("v-catatan"); $("#catatan-isi").innerHTML = ""; }
    else siapkanKetemu(a);
  }

  async function mainkanAdegan(a, t) {
    adeganAktif = a;
    perbaruiHud();
    $("#meter-kp").classList.toggle("tersembunyi", a.mode === "catatan");
    perbaruiMeter();
    await kartuPindah(a, t);
    await tunda(500);
    await jalankanLangkah(a.langkah, t);
    if (a.mode === "kunci" || a.mode === "chat") {
      // Beri jeda di akhir adegan supaya pemain sempat membaca.
      if (a.mode === "kunci") $("#kunci-petunjuk").classList.add("tampil");
      else catatBalon({ tipe: "sistem", t: "ketuk untuk lanjut" });
      if (a.mode === "chat") await tungguGerbang();
      await tungguKetuk();
      if (a.mode === "chat") { const isi = $("#chat-isi"); isi.lastElementChild?.remove(); K.cerita.log[a.kontak]?.pop(); }
    }
  }

  function perbaruiHud() {
    const a = adeganAktif;
    $("#hud-info").innerHTML = a ? `<span>${babAktif}${a.jam ? " · " + a.jam : ""}</span>` : "";
  }

  function indeksAdegan(id) { return TJ.cerita.findIndex((a) => a.id === id); }

  function cariBab(id) {
    let nama = "Prolog";
    for (const a of TJ.cerita) { const b = a.langkah.find((l) => l.bab); if (b) nama = b.bab.nomor; if (a.id === id) break; }
    return nama;
  }

  async function mainkanDari(id) {
    const t = ++token;
    resolverKetuk = null;
    hariTerakhir = null;
    adeganSebelumnya = false;
    babAktif = cariBab(id);
    let i = indeksAdegan(id);
    try {
      while (i >= 0 && i < TJ.cerita.length) {
        const a = TJ.cerita[i];
        if (!K.syarat(a.syarat)) { i++; continue; }
        K.cerita.logAwalAdegan = JSON.parse(JSON.stringify(K.cerita.log));
        K.tandaiAwalAdegan(a.id);
        try {
          await mainkanAdegan(a, t);
          i++;
        } catch (sinyal) {
          if (sinyal && sinyal.ke) { i = indeksAdegan(sinyal.ke); continue; }
          throw sinyal;
        }
      }
    } catch (sinyal) {
      if (sinyal === BATAL) return;
      if (sinyal && sinyal.ending) { await mainkanEnding(t); return; }
      console.error(sinyal);
    }
  }

  function tentukanEnding() {
    const p = K.cerita.poin, f = K.cerita.flag;
    if (p.UT >= 7 && p.KP <= 5 && !f.lapor_pinjol && !f.keluarga_tahu) return "pelaku";
    if (p.KP <= 3) return "menjauh";
    if (p.KP >= 8 && p.DM <= 3 && f.cari_bantuan) return "pulih";
    if (p.KP >= 6 && p.DM <= 5) return "pahit";
    return "kambuh";
  }

  async function mainkanEnding(t, paksa) {
    const kunci = paksa || tentukanEnding();
    K.cerita.endingTerakhir = kunci;
    K.cerita.selesai = true;
    if (!K.data.endingDidapat.includes(kunci)) K.data.endingDidapat.push(kunci);
    K.simpan();
    const a = { id: `ending_${kunci}`, ...TJ.adeganEnding[kunci] };
    babAktif = "Ending";
    try { await mainkanAdegan(a, t); await tampilkanPenutup(t); } catch (s) { if (s === BATAL) return; throw s; }
    TJ.menu.tampilkanEnding(kunci);
  }

  // Penutup: layar gelap, kalimat diketik pelan satu per satu. Ketuk untuk mempercepat / lanjut.
  async function tampilkanPenutup(t) {
    const o = document.createElement("div");
    o.className = "penutup-akhir";
    o.innerHTML = `<div class="penutup-isi"></div><span class="pembuka-ketuk">ketuk untuk lanjut</span><button class="pembuka-lewati">Lewati</button>`;
    $("#layar").appendChild(o);
    TJ.suara.suasana(null);
    TJ.suara.musik("pembuka", 0.14);
    const isi = o.querySelector(".penutup-isi");
    let lewati = false, cepat = false, lanjut = null;
    o.querySelector(".pembuka-lewati").onclick = (e) => { e.stopPropagation(); lewati = true; if (lanjut) lanjut(); };
    o.onclick = () => { if (lanjut) lanjut(); else cepat = true; };
    try {
      await tunda(900);
      for (const kalimat of TJ.penutup) {
        if (lewati) break;
        cekToken(t);
        const p = document.createElement("p");
        isi.appendChild(p);
        cepat = false;
        for (let i = 1; i <= kalimat.length; i++) {
          if (cepat || lewati) { p.textContent = kalimat; break; }
          p.textContent = kalimat.slice(0, i);
          if (kalimat[i - 1] !== " ") TJ.suara.putar("ketik");
          await tunda(/[.,:]/.test(kalimat[i - 1]) ? 260 : 34);
        }
        // Sisakan tiga kalimat terakhir di layar supaya tidak penuh.
        [...isi.children].slice(0, -3).forEach((el) => el.classList.add("redup"));
        if (lewati) break;
        await new Promise((r) => { lanjut = r; setTimeout(r, 2600 + kalimat.length * 25); });
        lanjut = null;
      }
    } finally {
      o.classList.add("pudar");
      setTimeout(() => o.remove(), 800);
    }
  }

  async function mainkanRahasia() {
    const t = ++token;
    const a = { id: "ending_rahasia", ...TJ.adeganEnding.rahasia };
    babAktif = "Rahasia";
    if (!K.data.endingDidapat.includes("rahasia")) K.data.endingDidapat.push("rahasia");
    K.data.rahasiaTerbuka.rahasia = true;
    K.simpan();
    try { await mainkanAdegan(a, t); } catch (s) { if (s === BATAL) return; throw s; }
    TJ.menu.tampilkanEnding("rahasia");
  }

  TJ.mesin = {
    mulaiBaru(nama) { K.ceritaBaru(nama); mainkanDari(TJ.cerita[0].id); },
    lanjutkan() {
      const c = K.cerita;
      K.pulihkanAwalAdegan();
      if (c.logAwalAdegan) c.log = JSON.parse(JSON.stringify(c.logAwalAdegan));
      mainkanDari(c.adegan);
    },
    ulangAdegan() { TJ.mesin.lanjutkan(); },
    hentikan() { token++; resolverKetuk = null; adeganAktif = null; bukaGerbang(); TJ.suara.suasana(null); TJ.suara.musik(null); },
    // Mode demo: lompat ke adegan tertentu dengan poin & penanda contoh.
    lompatKe(id, nama, preset) {
      K.ceritaBaru(nama);
      Object.assign(K.cerita.poin, preset.poin || {});
      Object.assign(K.cerita.flag, preset.flag || {});
      mainkanDari(id);
    },
    lihatEnding(kunci, nama) {
      if (!K.cerita) K.ceritaBaru(nama);
      if (kunci === "rahasia") { mainkanRahasia(); return; }
      resolverKetuk = null;
      mainkanEnding(++token, kunci);
    },
    adegan: () => TJ.cerita,
    tempatAdegan: (a) => a.mode === "chat" ? `Chat ${TJ.kontak[a.kontak]?.nama || ""}` : a.mode === "kunci" ? "Layar HP" : TJ.latar[a.latar]?.label || a.latar || "",
    mainkanRahasia,
    bukaBantuan,
    tentukanEnding,
  };

  document.addEventListener("DOMContentLoaded", () => {
    $("#tombol-bantuan").onclick = (e) => { e.stopPropagation(); bukaBantuan(); };
    $("#chat-kembali").onclick = (e) => { e.stopPropagation(); bukaKotakMasuk(); };
    $("#chat-input").onclick = (e) => { if ($("#chat-pilihan").querySelector(".opsi") && !$("#chat-pilihan").classList.contains("buka")) { e.stopPropagation(); TJ.suara.putar("pilih"); bukaLaci(); } };
  });
})();
