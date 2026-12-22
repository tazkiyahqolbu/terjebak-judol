// Naskah Terjebak Judol dalam bentuk data. Sumber: dokumen/naskah_terjebak_judol.txt (Draf 1).
//
// Jenis langkah:
//   {n}            narasi
//   {s, t, e}      tokoh berbicara / mengirim chat (e = ekspresi)
//   {k}            kamu berbicara / mengirim chat
//   {notif}        notifikasi di layar kunci {dari, ikon, t}
//   {foto, s}      kirim foto di chat
//   {sistem}       baris sistem di chat
//   {pilih}        pilihan {judul, opsi:[{t, k, aksi, efek, flag, premium, salah, syarat, balas, balik}]}
//   {jika, maka, lain}, {efek}, {flag}, {latar}, {tokoh, e}, {ilustrasi}, {iklan}, {jeda}, {ke}
//   {bab}          kartu bab, {selesai_bab} tandai bab selesai, {ending} hitung ending
// Syarat ditulis sebagai ekspresi: p = poin, f = penanda (flag). Contoh: "p.KP >= 6 && f.tahu_awal".
window.TJ = window.TJ || {};

const R = (t, e) => ({ s: "RAKA", t, e });
const D = (t, e) => ({ s: "DINDA", t, e });
const O = (t, e) => ({ s: "OJAN", t, e });
const I = (t) => ({ s: "IBU", t });
const K = (t) => ({ k: t });
const N = (t) => ({ n: t });

TJ.cerita = [
  // ================= PROLOG =================
  {
    id: "p1", musik: null, batin: "Kos baru. Kota baru. Hidup baru. Katanya sih gitu.", mode: "kunci", jam: "21.47", hari: "Sabtu, 14 September",
    langkah: [
      { bab: { nomor: "Prolog", judul: "Notifikasi" } },
      N("Malam pertama di kos baru. Kardus masih numpuk di pojok, kasurnya masih bau plastik."),
      { notif: { dari: "Kabar Kini", ikon: "📰", t: "PPATK: perputaran dana judi online sepanjang 2024 capai Rp359,81 triliun." } },
      { notif: { dari: "+62 812-xxxx-3310", ikon: "✉️", t: "SELAMAT!! Anda dapat BONUS NEW MEMBER 100%. Daftar sekarang, klik link!!" } },
      { notif: { dari: "Kabar Kini", ikon: "📰", t: "Jutaan orang tercatat menyetor uang ke situs judi online. Banyak di antaranya anak muda." } },
      { notif: { dari: "@rejeki.malam88", ikon: "📩", t: "kak, lagi gacor nih malam ini. mampir yuk 🔥" } },
      { notif: { dari: "Raka", ikon: "💬", t: "WOI udah nyampe kos belum??", tokoh: "RAKA" } },
      {
        pilih: {
          judul: "Ada SMS promo nyelip. Mau diapain?",
          opsi: [
            { t: "Hapus SMS-nya", aksi: true, flag: "saring_spam", balas: [N("Kuhapus. Belum sempat lega, notif lain udah numpuk lagi.")] },
            {
              t: "Buka link-nya", aksi: true, efek: { klik_iklan: 1 },
              balas: [
                { iklan: { judul: "BONUS NEW MEMBER 100%", teks: "Deposit 10RB langsung MAXWIN!! 🔥🔥 Ribuan member sudah JP hari ini!" } },
                N("Buru-buru kututup. Tapi sejak malam itu, iklan sejenis makin rajin nongol di HP-ku."),
              ],
            },
            { t: "Abaikan, buka chat Raka", aksi: true, balas: [] },
          ],
        },
      },
    ],
  },
  {
    id: "p2", batin: "Baru juga rebahan, HP-ku bunyi. Raka, siapa lagi.", mode: "chat", kontak: "raka", jam: "21.49",
    langkah: [
      R("WOI udah nyampe kos belum??"),
      R("kamar lu yg deket tangga apa yg deket kamar mandi"),
      {
        pilih: {
          opsi: [
            { t: "udah. lagi beresin baju nih" },
            { t: "belum, nyasar di gang wkwk. semua gangnya mirip", balas: [R("wkwk gang kelinci itu. belok kiri pas ada warung mbak sri")] },
            { t: "deket kamar mandi. pas buat lu numpang mandi", efek: { KP: 1 }, balas: [R("anjir tau aja. air di kamar gw ngocor dikit doang")] },
          ],
        },
      },
      R("turun lah. gw di teras. laper parah"),
    ],
  },
  {
    id: "p3", batin: "Aku turun lewat tangga yang lampunya kedap-kedip. Raka udah nunggu di teras.", mode: "ketemu", latar: "teras_kos_malam", jam: "21.55",
    langkah: [
      N("Raka bersandar di tiang teras. Kaus pudar, sandal jepit beda warna kiri-kanan. Senyumnya masih sama kayak waktu SMA."),
      R("Akhirnya nyampe juga lu! Serumah lagi kita, kayak pas PKL dulu.", "ketawa"),
      R("Nyokap lu nangis nggak pas lu berangkat?", "biasa"),
      {
        pilih: {
          opsi: [
            { t: "\"Nangis lah. Sampe dibekelin rendang sekotak.\"", efek: { KP: 1 }, flag: "rendang", balas: [R("Bagi lah. Gue udah tiga hari makan mi.", "ketawa")] },
            { t: "\"Biasa aja. Ibu lu gimana, sehat?\"", efek: { KP: 1, KL: 1 }, balas: [R("Sehat. Ya... ibu mah ngakunya sehat terus.", "sedih"), R("Udah ah. Malam pertama jangan mellow.", "malu")] },
            { t: "\"Udah ah, jangan bahas nyokap. Ntar gue mewek.\"", balas: [R("Dari dulu lu emang cengeng.", "ketawa")] },
          ],
        },
      },
      N("Pintu kamar sebelah kebuka. Keluar cowok umur tiga puluhan, kaus singlet, satu tangan garuk perut, satu lagi megang HP."),
      O("Wih, anak baru! Raka, ini temen lu yang dari kampung itu?", "nyengir"),
      R("Iya, Bang. Ini [Nama].", "biasa"),
      O("Sip. Eh Ka, ntar malem jam sebelas ya. Jam gacor.", "nyengir"),
      R("Iya, Bang, iya.", "malu"),
      N("Raka melirikku sebentar, terus buru-buru buang muka."),
      {
        pilih: {
          opsi: [
            { t: "\"Jam gacor apaan, Bang?\"", flag: "curiga", balas: [O("Wah, rahasia dapur. Nanti Raka yang ngajarin.", "nyengir"), R("Game doang. Biasa, Bang Ojan mah.", "malu")] },
            { t: "Diam saja", aksi: true },
            {
              t: "Perhatikan layar HP Bang Ojan", aksi: true, premium: 20, flag: "tahu_awal",
              balas: [O("...", "gugup"), N("Sekilas kelihatan layarnya: buah-buahan berputar, angka berkedip, tulisan MAXWIN gede-gede. Bang Ojan buru-buru mengunci HP.")],
            },
          ],
        },
      },
      O("Yaudah, gue cabut dulu. Selamat datang di kos paling adem se-kecamatan!", "nyengir"),
      { tokoh: "RAKA", e: "biasa" },
      R("Udah, masuk sana. Beresin kamar lu. Ntar gue chat.", "biasa"),
      N("Raka balik ke kamarnya. Sebelum pintunya ketutup, sempat kulihat layar HP-nya nyala terang di tangan."),
      { tokoh: null },
    ],
  },
  {
    id: "p4", batin: "Udah mau tengah malam. Baru mau merem, Raka chat lagi.", mode: "chat", kontak: "raka", jam: "23.58",
    langkah: [
      R("btw makasih ya lu mau ngekos di sini bareng gw"),
      R("seneng aja ada temen sekampung. kadang di sini sepi banget"),
      {
        pilih: {
          opsi: [
            { t: "santai. kalo ada apa-apa bilang aja ya", efek: { KP: 1 } },
            { t: "iya lah. siapa lagi yg mau nampung lu", efek: { KP: 1 }, balas: [R("wkwk sialan")] },
            { t: "tidur ka. udah jam 12 nih" },
          ],
        },
      },
    ],
  },
  {
    id: "p5", batin: "Jam dua pagi. Entah kenapa aku kebangun.", mode: "kunci", jam: "02.13", hari: "Minggu, 15 September",
    langkah: [
      N("Aku kebangun, tenggorokan kering. Pas ngambil minum, layar HP-ku nyala."),
      { notif: { dari: "Raka", ikon: "🟢", t: "sedang online", tokoh: "RAKA" } },
      { notif: { dari: "Promo Malam", ikon: "🎰", t: "Deposit 10rb, bonus 50rb. Khusus malam ini!" } },
      { selesai_bab: "prolog" },
    ],
  },

  // ================= BAB 1 =================
  {
    id: "b1_1", batin: "Paginya Raka chat duluan. Tumben.", mode: "chat", kontak: "raka", jam: "07.12",
    langkah: [
      { bab: { nomor: "Bab 1", judul: "Cuma Iseng" } },
      R("BANGUN"),
      R("gw traktir nasi padang. rezeki lagi bagus nih 😎"),
      {
        pilih: {
          opsi: [
            { t: "tumben. abis dapet duit dari mana lu?", flag: "tanya_duit", balas: [R("ada deh. nanti gw cerita")] },
            { t: "gas. lauknya rendang ya", efek: { KP: 1 }, balas: [{ jika: "f.rendang", maka: [R("rendang mulu. kemarin kan udah dibekelin nyokap lu")], lain: [R("siap bos")] }] },
            { t: "lu belum bayar utang seblak minggu lalu loh", efek: { KP: 1 }, balas: [R("makanya ini gw bayar pake nasi padang. lunas ya")] },
          ],
        },
      },
      R("jam 12 ya. warung padang depan kampus"),
      R("jangan telat. gw udah laper dari subuh"),
    ],
  },
  {
    id: "b1_2", batin: "Siangnya dia beneran nraktir. Aku masih penasaran duitnya dari mana.", mode: "ketemu", latar: "warung_padang_siang", jam: "12.20",
    langkah: [
      N("Kipas angin di pojok warung muter malas. Raka nunjuk rendang, terus ayam pop juga. Padahal biasanya dia mikir lama cuma buat milih satu lauk."),
      R("Semalem gue menang lima ratus rebu.", "pamer"),
      R("Iseng doang, sumpah. Depositnya cuma dua puluh rebu.", "ketawa"),
      {
        pilih: {
          opsi: [
            { t: "\"Serius? Mantap lah!\"", efek: { KP: 1, DM: 1 }, balas: [R("Nah kan! Lu emang paling ngerti.", "pamer")] },
            { t: "\"Menang dari apa? Judi online?\"", balas: [R("Ya... namanya hiburan. Bukan judi-judi amat lah. Cuma slot.", "malu")] },
            {
              t: "\"Ka, itu judol. Berhenti sekarang sebelum kebablasan.\"", salah: true, efek: { KP: -2, DM: 1 },
              balas: [N("Sendok Raka berhenti di udara, lalu ditaruh pelan ke piring."), R("Yaelah. Baru juga duduk udah diceramahin. Kayak ibu-ibu komplek lu.", "defensif")],
              balik: { t: "\"Sori, sori. Gue kaget aja. Makan dulu deh.\"", efek: { KP: 1 }, balas: [R("...Iya, iya. Abisin tuh perkedel.", "biasa")] },
            },
            {
              t: "\"Wih. Terus duitnya lu pake buat apa?\"", premium: 20, efek: { KP: 1 }, flag: "motif_ibu",
              balas: [R("Sebagian gue kirim ke ibu. Biar ibu nggak usah ngutang ke warung lagi.", "lega"), N("Raka senyum. Kecil, kayak malu sendiri."), R("Pertama kali gue bisa kirim duit ke rumah, tau.", "lega")],
            },
            {
              t: "\"Itu yang Bang Ojan bilang jam gacor, ya?\"", syarat: "f.tahu_awal", efek: { DM: -1 }, flag: "sumber_ojan",
              balas: [R("Lu liat? ...Iya. Bang Ojan yang ngajarin.", "kaget"), R("Katanya ada pola jamnya. Jam sebelas sama jam tiga pagi.", "malu")],
            },
          ],
        },
      },
      R("Tenang. Gue tau batas kok. Nyampe sejuta, gue berhenti.", "pamer"),
      {
        pilih: {
          opsi: [
            { t: "\"Janji, ya?\"", efek: { KP: 1 }, flag: "janji_sejuta", balas: [R("Janji. Sumpah pramuka.", "ketawa")] },
            { t: "\"Semua orang juga ngomongnya gitu, Ka.\"", efek: { KP: -1, DM: -1 }, balas: [R("Gue bukan semua orang.", "defensif")] },
            { t: "\"Yaudah. Eh, statistik lu dosennya siapa?\"", balas: [R("Pak Harun. Killer. Udah ah, jangan dibahas. Nafsu makan gue ilang.", "capek")] },
          ],
        },
      },
      N("Raka yang bayar. Dompetnya tebal, isinya lembaran merah semua. Aku cuma bisa ngeliatin."),
      R("Santai. Rezeki mah dibagi.", "pamer"),
    ],
  },
  {
    id: "b1_3", batin: "Malamnya grup anak kos mendadak rame. Yang ini nggak ada Bu Tini-nya, jadi Bang Ojan bebas pamer.", mode: "chat", kontak: "grup_anak_kos", jam: "20.31",
    langkah: [
      { foto: "wd_ojan", s: "OJAN" },
      { s: "OJAN", t: "malem ini rezeki anak soleh. siapa mau diajarin, japri 😎" },
      { s: "PENGHUNI4", t: "wih bang" },
      { s: "RAKA", t: "mantap bang" },
      {
        pilih: {
          opsi: [
            { t: "Tidak membalas", aksi: true },
            { t: "bang, jangan ngajak-ngajak lah. ini grup kos, bukan grup slot", efek: { KP: -1, DM: -1 }, balas: [{ s: "OJAN", t: "yaelah anak baru udah sok suci" }, { sistem: "Raka japri kamu: \"santai aja napa\"" }] },
            {
              t: "Japri Bang Ojan: \"bang, emang beneran untung terus?\"", premium: 20, flag: "rahasia_ojan",
              balas: [{ sistem: "Chat pribadi dengan Bang Ojan" }, { s: "OJAN", t: "untung mah kadang. tapi yg pasti tiap ada yg daftar lewat link gw, gw dapet komisi" }, { s: "OJAN", t: "utang gw aja 8 juta. makanya gw nyari orang buat daftar. jangan bilang raka ya" }],
            },
          ],
        },
      },
    ],
  },
  {
    id: "b1_4", batin: "Jam tiga pagi. Story Raka baru aja diunggah.", mode: "kunci", jam: "03.12", hari: "Senin, 16 September",
    langkah: [
      { notif: { dari: "Story Raka", ikon: "🖼️", t: "Foto layar laptop di kamar gelap, tulisannya \"dikit lagi\"", tokoh: "RAKA", foto: "story_laptop" } },
      { notif: { dari: "Promo Malam", ikon: "🎰", t: "Akun kamu dapat FREEBET 25rb. Klaim sekarang!" } },
      {
        pilih: {
          opsi: [
            { t: "Abaikan", aksi: true },
            { t: "Klaim freebet", aksi: true, efek: { klik_iklan: 1 }, balas: [{ iklan: { judul: "FREEBET 25RB AKTIF!", teks: "Saldo bonus masuk! Main sekarang sebelum hangus dalam 59:59 ⏰" } }, N("Kututup. Saldoku nggak kepotong sepeser pun. Tapi besoknya, iklan serupa datang lebih sering.")] },
            { t: "Balas story Raka: \"dikit lagi apaan? tidur woi\"", aksi: true, efek: { KP: 1 }, balas: [{ notif: { dari: "Raka", ikon: "💬", t: "wkwk iya iya. 5 menit lagi", tokoh: "RAKA" } }] },
          ],
        },
      },
      { selesai_bab: "bab1" },
    ],
  },

  // ================= BAB 2 =================
  {
    id: "b2_1", batin: "Dari pagi chatku nggak dibales. Kelas pun dia nggak masuk.", mode: "chat", kontak: "raka", jam: "13.04",
    langkah: [
      { bab: { nomor: "Bab 2", judul: "Balik Modal" } },
      { k: "ka, lu masuk kelas pagi?", jam: "08.05", belumDibaca: true },
      { k: "woi. absen lu udah merah loh", jam: "10.20", belumDibaca: true },
      { sistem: "Raka baru online siang ini" },
      R("bro"),
      R("ada duit nggak. pinjem 300 dulu. besok gw ganti sumpah"),
      {
        pilih: {
          opsi: [
            { t: "Kirim 300 ribu", aksi: true, efek: { UANG: -300, KP: 1, DM: 2 }, flag: "pinjam_uang", balas: [{ sistem: "Kamu mengirim Rp300.000" }, R("lu emang terbaik. besok gw balikin 🙏")] },
            {
              t: "buat apa dulu?",
              balas: [
                R("buat makan lah. sama kuota"),
                {
                  pilih: {
                    opsi: [
                      { t: "Kirim 300 ribu", aksi: true, efek: { UANG: -300, KP: 1, DM: 2 }, flag: "pinjam_uang", balas: [{ sistem: "Kamu mengirim Rp300.000" }, R("lu emang terbaik. besok gw balikin 🙏")] },
                      { t: "gw beliin makan aja ya, jangan duit", efek: { KP: 1, DM: -1, UANG: -25 }, balas: [R("...yaudah. nasi goreng depan ya")] },
                    ],
                  },
                },
              ],
            },
            { t: "nggak ada ka. gw juga ngepas", efek: { KP: -1 }, balas: [R("oke")] },
            {
              t: "buat deposit lagi kan? nggak, ka.", salah: true, efek: { KP: -2 },
              balas: [R("anjir. lu pikir gw separah itu?"), { sistem: "Raka offline" }],
              balik: { t: "sori, gw kebawa pikiran. gw beliin makan aja ya?", efek: { KP: 1, DM: -1 }, balas: [R("...nasi goreng depan. pedes")] },
            },
            {
              t: "gw bantu, tapi lu jujur dulu. udah kalah berapa?", premium: 30, efek: { KP: 1, DM: -1, UANG: -100 }, flag: "tahu_kalah",
              balas: [R("..."), R("2,3 juta. dalam tiga hari"), R("termasuk duit kiriman ibu"), { sistem: "Kamu mengirim Rp100.000, khusus untuk makan." }],
            },
          ],
        },
      },
    ],
  },
  {
    id: "b2_2", musik: ["sedih", 0.08], batin: "Malamnya aku mampir ke kamar Raka. Lampunya mati.", mode: "ketemu", latar: "kamar_raka_gelap", jam: "22.40",
    langkah: [
      N("Kamar gelap. Cuma layar laptop yang nyala, bikin muka Raka kebiruan. Bungkus mi instan numpuk di pojok. Matanya merah, kayak belum tidur dua hari."),
      R("Lagi rungkad, bro. Sial terus dari kemarin.", "capek"),
      { jika: "f.janji_sejuta", maka: [R("Iya, gue tau gue janji berhenti di sejuta. Tapi sejutanya kan belum dapet.", "defensif")] },
      R("Gue cuma perlu balik modal. Abis itu udah, gue uninstall.", "capek"),
      {
        pilih: {
          opsi: [
            { t: "\"Udahan aja sekarang. Anggep aja duitnya buat bayar pelajaran.\"", efek: { DM: -1, MR: -1 }, balas: [R("Bayar pelajaran apaan? Itu duit ibu gue!", "defensif"), N("Raka langsung diam. Kayak baru dengar omongannya sendiri."), { tokoh: "RAKA", e: "sedih" }] },
            {
              t: "\"Coba kita itung. Total udah keluar berapa?\"", efek: { KP: 1, DM: -2, MR: -1 }, flag: "catatan_kalah",
              balas: [N("Raka buka catatan di HP dan mulai ngetik angka. Makin lama makin pelan."), R("...Tiga koma delapan juta. Gue kira nggak nyampe segini.", "kaget")],
            },
            { t: "\"Yaudah, main sekali lagi aja. Abis itu beneran udah.\"", efek: { KP: 1, DM: 2 }, flag: "ikut_mendukung", balas: [R("Nah, gitu dong. Temen sejati.", "pamer")] },
            {
              t: "\"Lu bego apa gimana sih?\"", salah: true, efek: { KP: -3, MR: -1 },
              balas: [N("Raka nutup laptop sampai bunyi brak."), R("Keluar.", "defensif")],
              balik: { t: "\"Gue marah karena gue peduli, Ka. Bukan karena gue nganggep lu bego.\"", efek: { KP: 2 }, balas: [N("Hening lama. Cuma kipas angin yang bunyi."), R("...Duduk. Jangan berdiri di pintu kayak satpam.", "malu")] },
            },
            {
              t: "Ceritakan soal komisi Bang Ojan", aksi: true, premium: 40, syarat: "f.rahasia_ojan", efek: { KP: 1, DM: -2 }, flag: "jauhi_ojan",
              balas: [K("Ka, Bang Ojan dapet komisi tiap ada yang daftar lewat link dia. Utangnya sendiri delapan juta."), R("Jadi tiap gue deposit lewat link dia, dia dapet duit?", "kaget"), R("Pantesan dia baik banget sama gue.", "sedih")],
            },
            {
              t: "\"Ka, di judi yang pasti untung cuma bandarnya. Bukan lu.\"", premium: 40, syarat: "!f.rahasia_ojan", efek: { KP: 1, DM: -2 }, flag: "jauhi_ojan",
              balas: [R("...", "malu"), R("Bang Ojan dulu juga pernah ngomong gitu. Tapi dia tetep main.", "sedih"), R("Gue nggak mau kayak dia.", "sedih")],
            },
          ],
        },
      },
      R("Udah, lu tidur sana. Besok kuliah pagi, kan?", "capek"),
      N("Aku balik ke kamar lewat tengah malam. Dari balik dinding, masih kedengeran bunyi klik pelan dari kamar Raka."),
    ],
  },
  {
    id: "b2_3", musik: null, batin: "Subuh-subuh ada chat dari nomor yang nggak kusimpan. Foto profilnya ibu-ibu berkerudung.", mode: "chat", kontak: "ibu", jam: "06.15",
    langkah: [
      I("Assalamualaikum Nak [Nama]. Ini ibunya Raka."),
      I("Raka sehat? Telpon ibu jarang diangkat."),
      I("Kemarin ibu kirim uang buat bayar kuliahnya. Raka ada cerita nggak, Nak?"),
      {
        pilih: {
          opsi: [
            { t: "Waalaikumsalam, Bu. Sehat kok. Lagi banyak tugas aja.", efek: { KP: 1, KL: -1 }, balas: [I("Alhamdulillah. Titip Raka ya, Nak.")] },
            { t: "Waalaikumsalam, Bu. Sehat. Nanti saya bilang ke Raka buat telpon Ibu, ya.", efek: { KL: 1 }, balas: [I("Makasih ya, Nak. Ibu tenang dengernya.")] },
            {
              t: "Bu, sebenarnya Raka lagi ada masalah...", salah: true, efek: { KL: 2, KP: -2 },
              balas: [I("Masalah apa, Nak? Ya Allah..."), { sistem: "Satu jam kemudian, chat dari Raka" }, R("LU NGADU KE IBU GW?")],
              balik: { t: "gw nggak cerita soal judi. gw cuma bilang lu lagi capek. ibu lu khawatir, ka", efek: { KP: 1 }, balas: [R("...oke. jangan sampe ibu tau ya. please")] },
            },
            {
              t: "Waalaikumsalam, Bu. Kalau boleh tahu, Raka pernah cerita soal kebutuhan di rumah?", premium: 20, efek: { KL: 1 }, flag: "motif_keluarga",
              balas: [I("Sejak bapaknya nggak ada, Raka itu kayak ngerasa harus jadi kepala keluarga, Nak."), I("Adiknya mau masuk SMP. Ibu jualan kue, cukup kok sebenarnya."), I("Tapi Raka nggak pernah percaya kalau ibu bilang cukup.")],
            },
          ],
        },
      },
      I("Ibu doain kalian berdua sehat ya, Nak. Jangan lupa makan."),
    ],
  },
  {
    id: "b2_4", batin: "HP-ku nyala lagi. Belum juga subuh.", mode: "kunci", jam: "04.20", hari: "Rabu, 18 September",
    langkah: [
      { notif: { dari: "Raka", ikon: "🟢", t: "masih online", tokoh: "RAKA" } },
      { notif: { dari: "Kos Bu Tini Lt. 1", ikon: "👥", t: "Bu Tini: Pengingat ya, kos bulan ini dibayar paling lambat tanggal 25 🙏" } },
      { jika: "p.klik_iklan >= 2", maka: [{ notif: { dari: "VIP Club", ikon: "👑", t: "Akun kamu terdaftar sebagai member VIP. Deposit pertama bonus 200%" } }, N("Iklannya makin nekat sejak aku sempat ngeklik.")] },
      { selesai_bab: "bab2" },
    ],
  },

  // ================= BAB 3 =================
  {
    id: "b3_1", batin: "Siang itu ada nomor asing masuk. Nadanya nggak enak.", mode: "chat", kontak: "penagih", jam: "11.02",
    langkah: [
      { bab: { nomor: "Bab 3", judul: "Pinjol" } },
      { efek: { UT_set: 4.7 } },
      { jika: "f.pinjam_uang", maka: [{ efek: { UT: 0.3 } }] },
      { s: "PENAGIH", t: "Selamat siang. Apakah Anda kerabat Sdr. RAKA?" },
      { s: "PENAGIH", t: "Yang bersangkutan menunggak di aplikasi kami. Mohon diingatkan." },
      { s: "PENAGIH", t: "Jika tidak dibayar hari ini, data dan foto yang bersangkutan akan kami sebarkan ke seluruh kontak." },
      {
        pilih: {
          opsi: [
            { t: "Saya bukan keluarganya! Jangan ganggu saya!", balas: [{ s: "PENAGIH", t: "Kami tidak peduli. Ingatkan dia atau Anda ikut kami sebar." }, { sistem: "Penagih mengirim foto KTP Raka (diburamkan)" }] },
            { t: "Tangkap layar semua pesannya, lalu blokir", aksi: true, flag: "bukti_teror", balas: [{ sistem: "Tangkapan layar tersimpan. Nomor diblokir." }] },
            { t: "Berapa utangnya?", flag: "tahu_utang", balas: [{ s: "PENAGIH", t: "Rp4.700.000. Bunga dan denda bertambah setiap hari." }] },
            { t: "Cari tahu apakah aplikasi pinjamannya resmi", aksi: true, premium: 20, flag: "pinjol_ilegal", balas: [{ sistem: "Kamu mengecek nama aplikasinya di daftar resmi. Tidak ada. Aplikasi ini ilegal." }] },
          ],
        },
      },
    ],
  },
  {
    id: "b3_2", musik: ["sedih", 0.11], batin: "Sorenya aku langsung ke kamar Raka.", mode: "ketemu", latar: "kamar_raka_kosong", jam: "16.45",
    langkah: [
      N("Meja Raka kosong. Laptop yang biasanya nyala sampai subuh udah nggak ada. Raka duduk di lantai, punggungnya nyender ke kasur."),
      R("Gue jual. Buat nutup pinjol yang satunya.", "capek"),
      R("Kemarin UTS gue juga nggak dateng. Kesiangan. Atau... ya, nggak sanggup aja ke kampus.", "sedih"),
      {
        pilih: {
          opsi: [
            { t: "\"Kenapa lu nggak bilang dari awal?\"", efek: { KP: 1 }, balas: [R("Malu, anjir. Tiap hari gue bilang gue baik-baik aja.", "malu")] },
            {
              t: "\"Lu nyebarin nomor gue ke pinjol, ya?!\"", salah: true, efek: { KP: -2, MR: -1 },
              balas: [R("...Gue nggak tau mereka bakal sejauh itu. Sori.", "sedih")],
              balik: { t: "\"Udah. Itu urusan belakangan. Sekarang yang penting lu.\"", efek: { KP: 1 }, balas: [R("...Makasih.", "sedih")] },
            },
            {
              t: "\"Ayo kita lapor. Pinjol ilegal bisa dilaporin.\"",
              balas: [{ jika: "f.bukti_teror || f.pinjol_ilegal", maka: [{ efek: { KP: 1, MR: 1 } }, { flag: "lapor_pinjol" }, R("Serius bisa? Lu punya buktinya?", "kaget"), K("Ada. Gue simpen semua."), R("...Oke. Ayo.", "lega")], lain: [R("Lapor pake apa? Chatnya udah gue hapus semua.", "capek")] }],
            },
            { t: "\"Gue bantu cicil, deh.\"", efek: { UANG: -200, UT: -0.2, KP: 2, DM: 1 }, flag: "bantu_cicil", balas: [R("Serius? Lu emang... makasih banget.", "lega")] },
            {
              t: "Duduk di sebelahnya. Tidak bilang apa-apa", aksi: true, premium: 40, efek: { KP: 3, MR: 1 }, flag: "raka_terbuka",
              balas: [{ ilustrasi: "raka_lantai" }, N("Kami diam lama. Terus bahu Raka mulai gemetar."), R("Gue capek, [Nama].", "nangis"), R("Tiap kalah, gue pengen main lagi. Biar lupa kalahnya.", "nangis"), R("Bego banget, kan?", "nangis"), { ilustrasi: null }],
            },
          ],
        },
      },
      N("Sore itu nggak ada yang beres. Kami cuma duduk di lantai, sampai azan magrib kedengeran dari musala ujung gang."),
    ],
  },
  {
    id: "b3_3", musik: null, batin: "Malamnya ada orang lain yang nyari Raka. Kali ini lewat aku.", mode: "chat", kontak: "dinda", jam: "19.10",
    langkah: [
      D("Halo, kamu temennya Raka kan? Aku Dinda, sepupunya."),
      D("Raka pinjem duit ke aku 2 juta, katanya buat bayar kos."),
      D("Bener nggak sih? Soalnya dia aneh banget belakangan."),
      {
        pilih: {
          opsi: [
            { t: "Iya, Kak. Buat kos.", efek: { KP: 1, KL: -2, UT: 2 }, flag: "bohong_dinda", balas: [D("Oke deh, aku transfer ya. Makasih.")] },
            { t: "Kak, jangan dikasih dulu. Nanti aku jelasin.", efek: { KL: 1, KP: -1 }, flag: "dinda_curiga", balas: [D("Hah? Kenapa? Oke, aku tahan dulu.")] },
            { t: "Ceritakan semuanya ke Kak Dinda", aksi: true, efek: { KL: 3, KP: -2 }, flag: "lapor_dinda", balas: [K("Kak, Raka main judi online. Udah kalah banyak, sekarang kena pinjol."), D("Ya Allah. Serius kamu?"), D("Oke. Makasih udah jujur.")] },
            { t: "Kak, bisa ketemu? Aku nggak mau bahas ini lewat chat.", premium: 30, efek: { KL: 2 }, flag: "ketemu_dinda", balas: [D("Bisa. Besok sore di kafe deket kantorku ya.")] },
          ],
        },
      },
      D("Tolong jagain dia ya. Aku kenal Raka dari kecil. Dia nggak gini."),
    ],
  },
  {
    id: "b3_4", batin: "Besok sorenya aku ketemu Kak Dinda.", mode: "ketemu", latar: "kafe_kantor", jam: "17.20", syarat: "f.ketemu_dinda",
    langkah: [
      N("Kak Dinda datang masih pakai seragam kantor, ID card belum dilepas. Kopi pesanannya nggak disentuh sampai dingin."),
      D("Jadi beneran judi?", "kaget"),
      D("Ya Allah, Raka...", "kecewa"),
      D("Aku pengen nampar dia, jujur. Tapi kalau aku dateng marah-marah, dia pasti kabur.", "marah"),
      {
        pilih: {
          opsi: [
            { t: "\"Makanya, Kak. Kita ngomong bareng. Aku yang buka, Kakak yang dengerin dulu.\"", efek: { KL: 1 }, flag: "rencana_bareng", balas: [D("Oke. Aku coba tahan emosi.", "biasa")] },
            { t: "\"Kakak marahin aja. Biar dia kapok.\"", efek: { KL: 1, KP: -1 }, balas: [D("Pasti. Sekali-kali anak itu emang harus dimarahin.", "marah")] },
            {
              t: "\"Kak, Raka main karena dia ngerasa harus nanggung ibunya sendirian.\"", premium: 20, syarat: "f.motif_ibu || f.motif_keluarga", efek: { KL: 2 }, flag: "dinda_paham",
              balas: [N("Kak Dinda lama nggak ngomong. Matanya lari ke luar jendela."), D("Dia nggak pernah minta tolong. Dari kecil gitu.", "nangis")],
            },
          ],
        },
      },
      D("Minggu ini kita ajak dia ketemu. Bertiga.", "biasa"),
      N("Kak Dinda pamit duluan. Sebelum pergi, dia bilang pelan, \"Makasih ya, udah nggak ninggalin dia.\""),
    ],
  },
  {
    id: "b3_5", batin: "Seharian Raka nggak kelihatan. Kamarnya juga dikunci.", mode: "kunci", jam: "23.11", hari: "Jumat, 20 September",
    langkah: [
      { notif: { dari: "Admin Cuan Harian", ikon: "💰", t: "Lagi butuh duit kak? Gabung jadi agen, komisi harian, kerja dari HP." } },
      { notif: { dari: "Raka", ikon: "⚪", t: "terakhir dilihat 2 jam lalu", tokoh: "RAKA" } },
      { selesai_bab: "bab3" },
    ],
  },

  // ================= BAB 4 =================
  {
    id: "b4_1", batin: "Pagi-pagi grup kos udah rame. Kali ini soal Raka.", mode: "chat", kontak: "grup_kos", jam: "09.30",
    langkah: [
      { bab: { nomor: "Bab 4", judul: "Titik Terendah" } },
      { s: "BU_TINI", t: "Mas Raka, kos sudah telat 2 bulan ya. Tolong segera, Ibu juga butuh 🙏" },
      { s: "OJAN", t: "siap bu, nanti saya ingetin raka 🙏" },
      { sistem: "Raka keluar dari grup." },
      { s: "BU_TINI", t: "Lho, Mas Raka kok keluar? 😟" },
    ],
  },
  {
    id: "b4_2", batin: "Malamnya kami bertiga ketemu di warkop. Aku deg-degan.", mode: "ketemu", latar: "warkop_malam", jam: "20.15",
    langkah: [
      N("Aku, Raka, dan Kak Dinda duduk semeja. Motor lalu-lalang, sendok beradu gelas. Raka nggak mau natap siapa pun."),
      {
        jika: "f.rencana_bareng",
        maka: [D("Ka, aku nggak dateng buat marah. Aku cuma mau denger dari kamu.", "biasa"), R("...", "malu"), D("Dua juta itu tabungan nikah aku. Tapi aku lebih takut kehilangan kamu.", "sedih")],
        lain: [D("Dua juta itu tabungan nikah aku, Ka.", "marah"), R("Ya nanti gue ganti! Kenapa sih semua orang ngurusin hidup gue?", "defensif"), D("Karena hidup kamu lagi berantakan!", "marah")],
      },
      {
        pilih: {
          opsi: [
            { t: "Bela Raka: \"Kak, Raka lagi susah. Jangan dipojokin.\"", efek: { KP: 2, KL: -1, DM: 1 }, balas: [{ s: "DINDA", t: "Aku nggak mojokin. Aku takut.", e: "kecewa" }] },
            {
              t: "Dukung Kak Dinda: \"Kak Dinda bener, Ka.\"", salah: true, efek: { KP: -2, KL: 2 },
              balas: [R("Oh. Jadi kalian sekongkol.", "defensif")],
              balik: { t: "\"Kita di sini bukan buat ngehakimin lu. Kita di sini karena takut kehilangan lu.\"", efek: { KP: 2 }, balas: [N("Raka menunduk."), R("...Oke. Gue dengerin.", "malu")] },
            },
            { t: "Tengahi: \"Udah. Kita bahas cara keluarnya, bukan salah siapa.\"", efek: { KP: 1, KL: 1, DM: -1 }, balas: [{ s: "DINDA", t: "...Oke. Kamu bener.", e: "biasa" }] },
            {
              t: "\"Kak, Raka main karena dia ngerasa harus nanggung ibu sama adiknya sendirian.\"", premium: 40, syarat: "f.motif_ibu || f.motif_keluarga", efek: { KP: 2, KL: 3, DM: -1 }, flag: "keluarga_tahu",
              balas: [{ s: "DINDA", t: "Kenapa nggak bilang, Ka? Kita ini keluarga.", e: "nangis" }, R("Karena gue yang harusnya nolong, Kak. Bukan ditolong.", "nangis")],
            },
            { t: "Diam saja", aksi: true, efek: { KP: -1, KL: -1 } },
          ],
        },
      },
      { jika: "p.KP < 6", maka: [N("Kursi Raka bergeser kasar. Dia nyambar jaket dan pergi tanpa nengok."), { tokoh: null }, { ke: "b4_3" }] },
      R("...Gue nggak tau harus mulai dari mana.", "sedih"),
      { s: "DINDA", t: "Kita mulai pelan-pelan. Bareng.", e: "lega" },
      { ke: "b4_4" },
    ],
  },
  {
    id: "b4_3", musik: ["sedih", 0.1], batin: "Lewat tengah malam. Raka belum pulang.", mode: "chat", kontak: "raka", jam: "00.40",
    langkah: [
      N("Raka nggak pulang ke kos. Chatku dari tadi cuma centang satu."),
      R("maaf ya"),
      R("gw emang cuma nyusahin semua orang"),
      { bantuan: true },
      {
        pilih: {
          opsi: [
            { t: "Telepon dia terus sampai diangkat", aksi: true, efek: { KP: 1, MR: 1 }, balas: [N("Kutelepon berkali-kali. Akhirnya diangkat. Suaranya serak."), R("gw di minimarket deket JPO")] },
            { t: "lu di mana? gw ke sana sekarang. gw nggak marah", efek: { KP: 2, MR: 1 }, balas: [R("minimarket deket kampus")] },
            { t: "Kabari Kak Dinda, lalu cari bareng", aksi: true, efek: { KL: 1, MR: 1 }, flag: "cari_bareng", balas: [N("Aku kabari Kak Dinda. Kami cari dia bareng-bareng.")] },
            {
              t: "yaudah. istirahat aja dulu", salah: true, efek: { MR: -2 },
              balas: [N("Kubaca ulang pesannya. Kok perasaanku nggak enak.")],
              balik: { t: "Ka, lu di mana? Gw ke sana.", efek: { MR: 1 }, balas: [R("minimarket deket kampus")] },
            },
          ],
        },
      },
    ],
  },
  {
    id: "b4_4", musik: ["sedih", 0.12], batin: "Aku nyari dia ke mana-mana. Ketemu di teras minimarket.", mode: "ketemu", latar: "teras_minimarket", jam: "01.15",
    langkah: [
      { ilustrasi: "minimarket" },
      N("Raka duduk di teras minimarket, meluk lutut. Di sebelahnya ada sebotol air mineral, segelnya belum dibuka."),
      { jika: "f.cari_bareng", maka: [N("Kak Dinda ikut datang, berdiri agak jauh, ngasih kami ruang.")] },
      { ilustrasi: null },
      R("Gue udah hapus aplikasinya tiga kali.", "capek"),
      R("Tiga kali juga gue install lagi.", "sedih"),
      R("Gue nggak tau caranya berhenti, [Nama].", "nangis"),
      {
        pilih: {
          opsi: [
            { t: "\"Lu nggak harus sembuh sendirian. Ada konselor di kampus. Gue temenin.\"", efek: { KP: 1 }, balas: [{ jika: "p.KP >= 6", maka: [{ flag: "cari_bantuan" }, R("...Konselor? Emang mereka ngurusin yang kayak gini?", "kaget"), K("Ngurusin. Gue anter, gue tungguin di luar.")], lain: [R("Ntar mereka laporin ke kampus. Nggak lah.", "defensif")] }] },
            { t: "\"Mulai besok, tiap malem HP lu gue pegang.\"", efek: { DM: -2, KP: -1 }, flag: "pegang_hp", balas: [R("...Kayak anak SD aja gue. Tapi... oke.", "malu")] },
            { t: "\"Ayo bilang ke ibu lu. Bareng gue.\"", efek: { KL: 2 }, balas: [{ jika: "f.keluarga_tahu", maka: [{ efek: { KP: 1 } }, R("Kak Dinda juga bilang gitu. ...Iya. Udah waktunya.", "sedih")], lain: [{ efek: { KP: -1 } }, R("Jangan. Ibu bisa sakit kalau tau.", "defensif")] }] },
            {
              t: "Ceritakan rahasiamu sendiri: Om kamu dulu habis-habisan karena judi", aksi: true, premium: 60, efek: { KP: 3, DM: -2, MR: 1 }, flag: ["cari_bantuan", "cerita_om"],
              balas: [
                K("Rumah nenek gue dijual gara-gara om gue, Ka. Dulu dia juga bilang cuma iseng. Terus bilang tinggal balik modal."),
                K("Gue nggak mau liat itu kejadian lagi. Apalagi ke lu."),
                { jika: "p.klik_iklan >= 1", maka: [K("Gue juga sempet kegoda klik iklannya, tau. Gampang banget.")] },
                R("...Lu nggak pernah cerita.", "kaget"),
                K("Gue nggak pernah sanggup."),
              ],
            },
          ],
        },
      },
      R("...Temenin gue, ya.", "lega"),
      N("Kami jalan pulang berdua. Nggak ada yang ngomong. Tapi kali ini diamnya nggak berat."),
      { selesai_bab: "bab4" },
    ],
  },

  // ================= BAB 5 =================
  {
    id: "b5_1", musik: null, batin: "Paginya ada chat dari Raka.", mode: "chat", kontak: "raka", jam: "07.40",
    langkah: [
      { bab: { nomor: "Bab 5", judul: "Pulang" } },
      { jika: "f.cari_bantuan", maka: [R("jam 10 gw ada jadwal ketemu konselor kampus. lu bisa anter?")], lain: [R("gw kayaknya mau pulang kampung dulu. kepala gw penuh")] },
      {
        pilih: {
          opsi: [
            { t: "bisa. gw tungguin di luar", efek: { KP: 1 }, balas: [R("👍")] },
            { t: "gw bolos kelas pagi aja. santai", efek: { KP: 1 }, flag: "nemenin_full", balas: [R("jangan bolos gara gara gw dong. ...tapi makasih")] },
            { t: "Kirim foto lama kalian berdua waktu SMA, tanpa kata-kata", aksi: true, premium: 20, efek: { KP: 1, MR: 2 }, balas: [{ foto: "foto_sma", s: "KAMU" }, R("anjir jelek banget kita"), R("makasih")] },
          ],
        },
      },
      R("nanti malem gw mau nelpon ibu. lu di kamar gw aja ya"),
    ],
  },
  {
    id: "b5_2", musik: ["hangat", 0.12], batin: "Malam itu kamar Raka terasa beda. Lampunya nyala.", mode: "ketemu", latar: "kamar_raka_hangat", jam: "19.30",
    langkah: [
      {
        jika: "f.keluarga_tahu || f.lapor_dinda || p.KL >= 6",
        maka: [
          { ilustrasi: "video_call" },
          N("HP Raka disandarin ke gelas. Wajah ibunya memenuhi layar, di belakangnya toples-toples kue berjejer."),
          { ilustrasi: null },
          R("Bu... Raka mau ngomong. Tapi Ibu jangan marah, ya.", "sedih"),
          N("Raka mulai cerita. Suaranya pelan, tangannya meremas ujung celana."),
          I("(lama diam) Nak."),
          I("Uang bisa dicari. Kamu jangan hilang."),
          {
            pilih: {
              opsi: [
                { t: "Pegang bahu Raka, tidak bicara", aksi: true, efek: { KP: 1 } },
                { t: "\"Bu, Raka udah mau berubah. Saya saksinya.\"", efek: { KL: 1 }, balas: [I("Makasih ya, Nak. Ibu titip Raka.")] },
                { t: "\"Bu, Raka kecil dulu kayak gimana?\"", premium: 20, efek: { MR: 2 }, balas: [I("(tertawa sambil menangis) Dulu dia nabung di celengan ayam. Setahun. Katanya buat beliin ibu kerudung lebaran."), R("Ibu ngapain cerita itu...", "malu")] },
              ],
            },
          },
        ],
        lain: [N("Raka nelepon ibunya sendirian di luar kamar. Aku cuma dengar suaranya dari jauh, pelan, putus-putus."), R("(dari luar) ...iya, Bu. Raka baik-baik aja.", "sedih")],
      },
      N("Telepon ditutup. Raka lama natap layar yang udah gelap. Terus dia narik napas, panjang, kayak baru selesai lari jauh."),
      R("Laper. Martabak, yuk. Gue yang beli, pake duit jajan. Duit beneran.", "lega"),
    ],
  },
  {
    id: "b5_3", musik: ["hangat", 0.09], batin: "Udah larut. Kami masih duduk di lantai, ngobrol.", mode: "ketemu", latar: "kamar_raka_hangat", jam: "23.05",
    langkah: [
      N("Semuanya terasa lebih ringan. Kami makan martabak di lantai kamar."),
      R("Martabak paling enak se-kota nih. Sumpah.", "ketawa"),
      N("Terus HP Raka bunyi."),
      { iklan: { judul: "KANGEN KAMU! 💜", teks: "Deposit 10rb bonus 50rb. Khusus member lama, malam ini saja!" } },
      N("Raka natap layar. Lama banget."),
      { tokoh: "RAKA", e: "kaget" },
      {
        pilih: {
          judul: "Ini penentuannya.",
          opsi: [
            { t: "\"Ka.\"", balas: [{ jika: "p.KP >= 8", maka: [{ efek: { DM: -3 } }, N("Raka narik napas panjang. Notifnya dia hapus, nomornya dia blokir."), R("Makasih udah manggil.", "lega")], lain: [N("Raka nggak nengok. Jempolnya udah gerak.")] }] },
            { t: "Ambil HP-nya", aksi: true, balas: [{ jika: "f.pegang_hp", maka: [{ efek: { DM: -2 } }, R("Iya, iya. Kan udah janji.", "malu")], lain: [{ efek: { KP: -2 } }, R("Woi! Balikin!", "defensif")] }] },
            { t: "\"Mau begadang? Kita main game beneran aja. Yang nggak pake duit.\"", efek: { DM: -1 }, balas: [R("...Boleh. Tapi gue yang pilih game-nya.", "biasa")] },
            { t: "Diam. Lihat apa yang dia lakukan", aksi: true },
            {
              t: "\"Lu masih simpen catatan yang kemarin?\"", premium: 30, syarat: "f.catatan_kalah", efek: { DM: -3 },
              balas: [{ ilustrasi: "hari_pertama" }, N("Raka membuka catatannya. 3,8 juta. Di bawahnya dia menambahkan satu baris: \"Berhenti. Hari ke-1.\""), { ilustrasi: null }],
            },
          ],
        },
      },
      { selesai_bab: "bab5" },
      { ending: true },
    ],
  },
];

// Adegan ending. Dipanggil oleh mesin setelah ending ditentukan.
TJ.adeganEnding = {
  pulih: {
    musik: ["hangat", 0.14], mode: "kunci", jam: "07.02", hari: "Enam bulan kemudian",
    langkah: [
      { notif: { dari: "Raka", ikon: "💬", t: "bro", tokoh: "RAKA" } },
      { notif: { dari: "Raka", ikon: "💬", t: "hari ke-180 nggak main", tokoh: "RAKA" } },
      { notif: { dari: "Raka", ikon: "💬", t: "utang tinggal 1,2. bulan depan lunas insyaallah", tokoh: "RAKA" } },
      { notif: { dari: "Raka", ikon: "📷", t: "Foto: Kue Ibu, Pesan Online", tokoh: "RAKA", foto: "kue_ibu" } },
      { notif: { dari: "Raka", ikon: "💬", t: "makasih ya. serius", tokoh: "RAKA" } },
    ],
  },
  pahit: {
    musik: ["sedih", 0.1], mode: "ketemu", latar: "terminal_bus", jam: "06.30",
    langkah: [
      { ilustrasi: "ending_terminal" }, { ilustrasi: null },
      R("Gue cuti dulu. Kerja di bengkel om gue, bayar utang.", "biasa"),
      R("Kampus nanti dulu. Yang penting gue nggak main lagi.", "lega"),
      R("Jangan nangis lu. Malu dilihat orang.", "ketawa"),
    ],
  },
  kambuh: {
    mode: "kunci", jam: "02.47", hari: "Seminggu kemudian",
    langkah: [
      N("Kelihatannya semua baik-baik aja. Raka balik ngampus, balik ngelawak di grup."),
      { notif: { dari: "Notifikasi di HP Raka", ikon: "✅", t: "Deposit berhasil." } },
    ],
  },
  menjauh: {
    musik: ["sedih", 0.12], mode: "chat", kontak: "raka", jam: "21.00",
    langkah: [
      K("ka?"),
      K("lu di mana"),
      { sistem: "Pesan tidak terkirim. Raka memblokirmu." },
      N("Beberapa minggu kemudian, aku lihat story Raka lewat akun teman: foto langit malam, tanpa caption."),
    ],
  },
  pelaku: {
    mode: "ketemu", latar: "ruang_kunjungan", jam: "10.00",
    langkah: [
      { notif_ketemu: "Tiga bulan kemudian. Berita: Polisi amankan jaringan admin judi online. Beberapa pelaku masih berstatus mahasiswa." },
      { ilustrasi: "ending_kunjungan" }, { ilustrasi: null },
      R("Awalnya cuma disuruh nyebar link. Komisinya gede. Utang gue lunas dalam sebulan.", "capek"),
      R("Terus gue sadar. Gue jadi Bang Ojan.", "sedih"),
    ],
  },
  rahasia: {
    musik: ["pembuka", 0.12], mode: "catatan",
    langkah: [
      { catatan: "Hari pertama dia datang ke kos: Akhirnya ada yang kenal gue sebelum gue jadi kayak gini." },
      { catatan: "Malam di warung nasi padang: Gue pengen dia bilang stop. Tapi gue juga pengen dia bilang mantap." },
      { catatan: "Malam di teras minimarket: Dia cerita soal Om-nya. Pertama kali gue ngerasa bukan satu-satunya orang bego di dunia." },
      { catatan: "Catatan terakhir: Kalau lu baca ini, makasih udah nggak pergi." },
    ],
  },
};
