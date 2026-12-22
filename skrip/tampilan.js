// Bantuan tampilan: pindah layar, toast, diamond, avatar, gambar dengan cadangan, panel bawah.
window.TJ = window.TJ || {};

(function () {
  const $ = (s) => document.querySelector(s);
  const tunda = (ms) => new Promise((r) => setTimeout(r, ms));

  function ganti(teks) {
    const nama = TJ.keadaan.cerita?.nama || "kamu";
    return String(teks).replaceAll("[Nama]", nama);
  }

  // Elemen gambar yang otomatis diganti tampilan cadangan kalau file belum ada.
  function gambarAtauCadangan(src, cadangan) {
    const wadah = document.createElement("div");
    wadah.style.cssText = "position:absolute;inset:0;";
    wadah.style.background = cadangan.gradien || "#222";
    if (cadangan.label || cadangan.keterangan !== undefined) {
      const ik = document.createElement("div");
      ik.className = "ikon-latar"; ik.textContent = "gambar menyusul";
      wadah.appendChild(ik);
    }
    if (src) {
      const img = new Image();
      img.alt = "";
      img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;";
      img.onload = () => { wadah.querySelectorAll(".ikon-latar").forEach((e) => e.remove()); };
      img.onerror = () => img.remove();
      img.src = src;
      wadah.appendChild(img);
    }
    return wadah;
  }

  function avatar(info, kelas = "avatar") {
    const el = document.createElement("div");
    el.className = kelas;
    el.style.background = info?.warna || "#555";
    el.textContent = info?.inisial || "?";
    if (info?.profil) {
      const img = new Image();
      img.onload = () => { el.textContent = ""; el.appendChild(img); };
      img.src = `aset/gambar/foto/${info.profil}`;
    }
    return el;
  }

  const UI = {
    $, tunda, ganti, gambarAtauCadangan, avatar,

    tampilkan(id) {
      document.querySelectorAll(".tampilan").forEach((v) => v.classList.toggle("aktif", v.id === id));
      $("#hud").classList.toggle("tersembunyi", ["v-menu"].includes(id));
    },

    toast(teks, jenis = "") {
      const t = document.createElement("div");
      t.className = `toast ${jenis}`;
      t.textContent = teks;
      $("#toast-wadah").appendChild(t);
      setTimeout(() => t.remove(), 3800);
    },

    perbaruiDiamond(perubahan = 0) {
      const n = TJ.keadaan.data.diamond.toLocaleString("id-ID");
      $("#jumlah-diamond").textContent = n;
      $("#jumlah-diamond-menu").textContent = n;
      if (perubahan) {
        document.querySelectorAll(".pil-diamond").forEach((p) => { p.classList.remove("denyut"); void p.offsetWidth; p.classList.add("denyut"); });
      }
    },

    // Animasi diamond terbang dari satu titik ke pil diamond (atau sebaliknya).
    terbangDiamond(dariEl, jumlah, keluar = true) {
      const layar = $("#layar").getBoundingClientRect();
      const pil = (document.querySelector("#v-menu.aktif") ? $("#pil-diamond-menu") : $("#pil-diamond")).getBoundingClientRect();
      const asal = dariEl ? dariEl.getBoundingClientRect() : { left: layar.width / 2, top: layar.height / 2, width: 0, height: 0 };
      const n = Math.min(8, Math.max(3, Math.round(jumlah / 10)));
      for (let i = 0; i < n; i++) {
        const d = document.createElement("div");
        d.className = "terbang berlian";
        const [ax, ay] = keluar ? [pil.left - layar.left + 10, pil.top - layar.top] : [asal.left - layar.left + asal.width / 2, asal.top - layar.top + asal.height / 2];
        const [bx, by] = keluar ? [asal.left - layar.left + asal.width / 2, asal.top - layar.top + asal.height / 2] : [pil.left - layar.left + 10, pil.top - layar.top];
        d.style.left = `${ax + (Math.random() * 30 - 15)}px`; d.style.top = `${ay}px`;
        $("#terbang-wadah").appendChild(d);
        setTimeout(() => { d.style.left = `${bx + (Math.random() * 40 - 20)}px`; d.style.top = `${by}px`; d.style.opacity = keluar ? "0" : "1"; }, 30 + i * 60);
        setTimeout(() => d.remove(), 900 + i * 60);
      }
      TJ.suara.putar("diamond");
    },

    // Panel geser dari bawah. isiFn menerima elemen panel dan fungsi tutup.
    bukaPanel(isiFn) {
      const o = $("#o-panel"), p = $("#panel");
      p.innerHTML = '<div class="panel-pegangan"></div>';
      o.classList.remove("tersembunyi");
      return new Promise((selesai) => {
        const tutup = (hasil) => { o.classList.add("tersembunyi"); o.onclick = null; selesai(hasil); };
        o.onclick = (e) => { if (e.target === o) tutup(null); };
        isiFn(p, tutup);
      });
    },

    perbaruiPoin() {
      const c = TJ.keadaan.cerita;
      const o = $("#o-poin");
      if (!c || o.classList.contains("tersembunyi")) return;
      const p = c.poin;
      const baris = (label, nilai, maks, terbalik) => `<div class="poin-baris"><span>${label}</span><b>${nilai}</b></div><div class="poin-batang ${terbalik ? "terbalik" : ""}"><i style="width:${Math.min(100, (nilai / maks) * 100)}%"></i></div>`;
      o.innerHTML = `<h4>POIN (MODE DEMO)</h4>
        ${baris("Kepercayaan", p.KP, 10)}
        ${baris("Dorongan main", p.DM, 10, true)}
        ${baris("Mental Raka", p.MR, 10)}
        ${baris("Keluarga", p.KL, 10)}
        <div class="poin-baris"><span>Utang Raka</span><b>${p.UT} jt</b></div>
        <div class="poin-baris"><span>Uangmu</span><b>${p.UANG} rb</b></div>
        <div class="poin-baris"><span>Klik iklan</span><b>${p.klik_iklan}</b></div>
        <div class="poin-flag">Penanda: ${Object.keys(c.flag).join(", ") || "-"}</div>`;
    },
  };

  TJ.ui = UI;
})();
