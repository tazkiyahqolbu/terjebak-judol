// Fakta dan layanan bantuan. Semua dari sumber resmi; dicek 22 Desember 2026.
// Cek ulang sebelum rilis, karena nomor dan angka bisa berubah.
window.TJ = window.TJ || {};

TJ.fakta = {
  // PPATK, rilis Januari 2026 (data tahun 2025).
  perputaran2025: "Rp286,84 triliun",
  transaksi2025: "422,1 juta",
  penyetor2025: "12,3 juta",
  perputaran2024: "Rp359,81 triliun",
  sumber: "PPATK, data tahun 2025 (dirilis Januari 2026)",
};

TJ.bantuan = [
  {
    judul: "Butuh teman bicara (gratis, Kemenkes)",
    isi: [
      ["Telepon 119, lalu tekan 8", "tel:119"],
      ["WhatsApp Healing119: 0811-3855-472", "https://wa.me/628113855472"],
      ["healing119.id", "https://healing119.id"],
    ],
    catatan: "Pertolongan pertama psikologis. Untuk konseling lanjutan, datangi puskesmas atau rumah sakit terdekat.",
  },
  {
    judul: "Laporkan situs atau promosi judi online (Komdigi)",
    isi: [
      ["aduankonten.id", "https://aduankonten.id"],
      ["WhatsApp aduan: 0811-9224-545", "https://wa.me/628119224545"],
      ["Rekening tujuan deposit: cekrekening.id", "https://cekrekening.id"],
    ],
  },
  {
    judul: "Diteror pinjol ilegal (OJK)",
    isi: [
      ["Telepon 157", "tel:157"],
      ["WhatsApp 081-157-157-157", "https://wa.me/6281157157157"],
      ["sipasti.ojk.go.id", "https://sipasti.ojk.go.id"],
    ],
    catatan: "Simpan tangkapan layar ancaman penagih sebagai bukti.",
  },
];

// Teks penutup setelah ending, diketik pelan satu per satu.
TJ.penutup = [
  "Ini cuma cerita. Raka nggak pernah ada.",
  `Tapi sepanjang 2025, PPATK mencatat ${TJ.fakta.penyetor2025} orang di Indonesia menyetor uang ke judi online.`,
  `Uang yang berputar: ${TJ.fakta.perputaran2025}. Dari ${TJ.fakta.transaksi2025} kali transaksi.`,
  "Di balik angka sebesar itu, ada kamar-kamar kos yang lampunya mati sampai subuh. Ada ibu yang nanya \"udah makan, Nak?\" dan dijawab bohong.",
  "Dan hampir semuanya mulai dari kalimat yang sama: cuma iseng.",
  "Kalau kamu sedang di posisi Raka: kamu bukan orang bego. Mesin itu memang dibuat supaya rumahnya yang selalu menang, bukan kamu.",
  "Berhenti nggak harus langsung sempurna. Hapus aplikasinya, jatuh lagi, hapus lagi. Hari ke-1 tetap hitungan. Hari ke-1 yang kesekian kali juga.",
  "Ceritakan ke satu orang. Satu aja cukup. Beban yang dibagi dua nggak pernah seberat yang dipikul sendirian.",
  "Kalau kamu sedang di posisi aku: jangan pergi. Kadang yang dia butuhin bukan ceramah, tapi seseorang yang duduk di sebelahnya dan nggak beranjak.",
  "Mungkin ada Raka di sekitarmu. Atau mungkin, Raka itu kamu.",
  "Dan kalau iya, pintunya belum terkunci.",
];

// Kartu bantuan dalam HTML (dipakai di panel bantuan dan layar ending).
TJ.bantuanHTML = function () {
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return TJ.bantuan.map((b) => `<div class="kartu bantuan"><h3>${esc(b.judul)}</h3><ul>${b.isi
    .map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>${b.catatan ? `<p class="catatan-kecil">${esc(b.catatan)}</p>` : ""}</div>`).join("");
};
