"""Ubah dokumen teks (naskah, panduan visual) menjadi PDF yang rapi untuk direview.

Cara pakai:
  python buat_pdf_naskah.py                         (naskah_terjebak_judol.txt)
  python buat_pdf_naskah.py panduan_visual_gemini.txt
"""

from __future__ import annotations

import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus.flowables import PageBreakIfNotEmpty
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

FOLDER = Path(__file__).resolve().parent
import sys

SUMBER = FOLDER / (sys.argv[1] if len(sys.argv) > 1 else "naskah_terjebak_judol.txt")
HASIL = SUMBER.with_suffix(".pdf")
KAKI = {"teks": "Terjebak Judol"}

FONT_DIR = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Segoe", str(FONT_DIR / "segoeui.ttf")))
pdfmetrics.registerFont(TTFont("Segoe-Bold", str(FONT_DIR / "segoeuib.ttf")))
pdfmetrics.registerFont(TTFont("Segoe-Italic", str(FONT_DIR / "segoeuii.ttf")))
pdfmetrics.registerFont(TTFont("Segoe-SemiBold", str(FONT_DIR / "seguisb.ttf")))
pdfmetrics.registerFontFamily("Segoe", normal="Segoe", bold="Segoe-Bold", italic="Segoe-Italic", boldItalic="Segoe-Bold")

TINTA = colors.HexColor("#1f2328")
ABU = colors.HexColor("#5b6470")
AKSEN = colors.HexColor("#b4472c")
HIJAU = colors.HexColor("#2f6f4f")
EMAS = colors.HexColor("#9a6b00")
LATAR_CATATAN = colors.HexColor("#f1f2f4")
LATAR_PILIHAN = colors.HexColor("#fbf6ef")
GARIS = colors.HexColor("#d9dce1")
LATAR_PROMPT = colors.HexColor("#fff8e6")

gaya = {
    "judul": ParagraphStyle("judul", fontName="Segoe-Bold", fontSize=30, leading=36, textColor=TINTA, alignment=TA_CENTER),
    "subjudul": ParagraphStyle("subjudul", fontName="Segoe", fontSize=13, leading=18, textColor=ABU, alignment=TA_CENTER),
    "h1": ParagraphStyle("h1", fontName="Segoe-Bold", fontSize=20, leading=26, textColor=AKSEN, spaceAfter=10),
    "h2": ParagraphStyle("h2", fontName="Segoe-SemiBold", fontSize=13.5, leading=18, textColor=TINTA, spaceBefore=12, spaceAfter=6),
    "h3": ParagraphStyle("h3", fontName="Segoe-Bold", fontSize=11, leading=15, textColor=HIJAU, spaceBefore=4, spaceAfter=4),
    "isi": ParagraphStyle("isi", fontName="Segoe", fontSize=10, leading=14.5, textColor=TINTA, spaceAfter=4),
    "narasi": ParagraphStyle("narasi", fontName="Segoe-Italic", fontSize=10, leading=14.5, textColor=ABU, spaceAfter=5),
    "dialog": ParagraphStyle("dialog", fontName="Segoe", fontSize=10, leading=14.5, textColor=TINTA, leftIndent=10, spaceAfter=2),
    "butir": ParagraphStyle("butir", fontName="Segoe", fontSize=10, leading=14.5, textColor=TINTA, leftIndent=14, bulletIndent=4, spaceAfter=2),
    "catatan": ParagraphStyle("catatan", fontName="Segoe", fontSize=9, leading=13, textColor=ABU),
    "opsi": ParagraphStyle("opsi", fontName="Segoe-SemiBold", fontSize=10, leading=14, textColor=TINTA),
    "efek": ParagraphStyle("efek", fontName="Segoe", fontSize=9, leading=12.5, textColor=HIJAU, leftIndent=14),
    "respon": ParagraphStyle("respon", fontName="Segoe", fontSize=9.5, leading=13.5, textColor=TINTA, leftIndent=14),
    "balik": ParagraphStyle("balik", fontName="Segoe", fontSize=9.5, leading=13.5, textColor=TINTA, leftIndent=26),
    "prompt": ParagraphStyle("prompt", fontName="Segoe", fontSize=9.3, leading=13.5, textColor=TINTA),
    "sel": ParagraphStyle("sel", fontName="Segoe", fontSize=8.8, leading=12, textColor=TINTA),
    "sel_kepala": ParagraphStyle("sel_kepala", fontName="Segoe-Bold", fontSize=8.8, leading=12, textColor=colors.white),
}

LEBAR_ISI = A4[0] - 40 * mm


def format_inline(teks: str) -> str:
    """Escape teks lalu beri warna pada penanda khusus."""
    t = escape(teks)
    t = re.sub(r"PILIHAN SALAH", f'<font color="{AKSEN.hexval()}"><b>PILIHAN SALAH</b></font>', t)
    t = re.sub(r"PREMIUM (\d+) diamond", rf'<font color="{EMAS.hexval()}"><b>PREMIUM \1 diamond</b></font>', t)
    t = re.sub(r"\[(CHAT|KETEMU|LAYAR KUNCI)\]", rf'<font color="{AKSEN.hexval()}">[\1]</font>', t)
    return t


def format_dialog(teks: str) -> str:
    """Tebalkan nama pembicara di depan titik dua."""
    m = re.match(r"^([A-Z][A-Z0-9 .\-]*(?:\s*\([^)]*\))?):\s(.*)$", teks)
    if m:
        return f"<b>{escape(m.group(1))}:</b> {format_inline(m.group(2))}"
    return format_inline(teks)


def kotak(isi: list, latar, garis_kiri=None) -> Table:
    tabel = Table([[isi]], colWidths=[LEBAR_ISI])
    perintah = [
        ("BACKGROUND", (0, 0), (-1, -1), latar),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]
    if garis_kiri is not None:
        perintah.append(("LINEBEFORE", (0, 0), (0, -1), 2.5, garis_kiri))
    tabel.setStyle(TableStyle(perintah))
    return tabel


def buat_tabel(baris: list[list[str]]) -> Table:
    data = []
    for i, b in enumerate(baris):
        g = gaya["sel_kepala"] if i == 0 else gaya["sel"]
        data.append([Paragraph(format_inline(s.strip()), g) for s in b])
    kolom = len(baris[0])
    panjang = [min(max(max(len(b[k].strip()) for b in baris), 6), 70) ** 0.8 for k in range(kolom)]
    lebar = [LEBAR_ISI * x / sum(panjang) for x in panjang]
    minimum = [max(len(w) for b in baris for w in b[k].split() or [""]) * 5.0 + 12 for k in range(kolom)]
    for k in range(kolom):
        if lebar[k] < minimum[k]:
            kurang = minimum[k] - lebar[k]
            lebar[k] = minimum[k]
            terlebar = max(range(kolom), key=lambda j: lebar[j])
            lebar[terlebar] -= kurang
    tabel = Table(data, colWidths=lebar, repeatRows=1)
    tabel.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HIJAU),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LATAR_CATATAN]),
        ("GRID", (0, 0), (-1, -1), 0.4, GARIS),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]))
    return tabel


def baca_naskah() -> tuple[dict, list[str]]:
    meta, isi = {}, []
    for baris in SUMBER.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^(JUDUL|SUBJUDUL|TANGGAL|KAKI):\s*(.*)$", baris)
        if m and not isi:
            meta[m.group(1)] = m.group(2)
        else:
            isi.append(baris)
    return meta, isi


def susun(meta: dict, baris_baris: list[str]) -> list:
    cerita: list = [
        Spacer(1, 70 * mm),
        Paragraph(escape(meta.get("JUDUL", "")), gaya["judul"]),
        Spacer(1, 6 * mm),
        Paragraph(escape(meta.get("SUBJUDUL", "")), gaya["subjudul"]),
        Spacer(1, 3 * mm),
        Paragraph(escape(meta.get("TANGGAL", "")), gaya["subjudul"]),
    ]
    i = 0
    n = len(baris_baris)
    while i < n:
        b = baris_baris[i]
        s = b.strip()
        if not s:
            i += 1
            continue
        if b.startswith("# "):
            cerita += [PageBreakIfNotEmpty(), Paragraph(format_inline(b[2:]), gaya["h1"])]
        elif b.startswith("## "):
            cerita.append(Paragraph(format_inline(b[3:]), gaya["h2"]))
        elif b.startswith("### "):
            # Kumpulkan satu blok pilihan sampai baris kosong berikutnya yang diikuti bukan opsi.
            judul = Paragraph(format_inline(b[4:]), gaya["h3"])
            isi_blok: list = [judul]
            i += 1
            while i < n:
                bb = baris_baris[i]
                if bb.startswith("- "):
                    isi_blok.append(Spacer(1, 3))
                    isi_blok.append(Paragraph(format_inline(bb[2:]), gaya["opsi"]))
                elif bb.startswith("  >> = "):
                    isi_blok.append(Paragraph(format_inline(bb[7:]), ParagraphStyle("efb", parent=gaya["efek"], leftIndent=26)))
                elif bb.startswith("  >> JALUR BALIK:"):
                    isi_blok.append(Paragraph(
                        f'<font color="{HIJAU.hexval()}"><b>JALUR BALIK (satu-satunya pilihan):</b></font> ' + format_inline(bb[17:].strip()),
                        gaya["balik"]))
                elif bb.startswith("  >> "):
                    isi_blok.append(Paragraph(format_dialog(bb[5:]), gaya["balik"]))
                elif bb.startswith("  = "):
                    isi_blok.append(Paragraph("Efek: " + format_inline(bb[4:]), gaya["efek"]))
                elif bb.startswith("  > "):
                    isi_blok.append(Paragraph(format_dialog(bb[4:]), gaya["respon"]))
                elif bb.startswith("  ! "):
                    isi_blok.append(Paragraph("<i>Catatan: " + format_inline(bb[4:]) + "</i>", ParagraphStyle("cop", parent=gaya["catatan"], leftIndent=14)))
                elif not bb.strip():
                    # berhenti jika baris berikut bukan opsi
                    j = i + 1
                    while j < n and not baris_baris[j].strip():
                        j += 1
                    if j < n and baris_baris[j].startswith("- "):
                        i += 1
                        continue
                    break
                else:
                    break
                i += 1
            cerita.append(kotak(isi_blok, LATAR_PILIHAN, HIJAU))
            cerita.append(Spacer(1, 6))
            continue
        elif b.startswith("$ "):
            isi_prompt = []
            while i < n and baris_baris[i].startswith("$ "):
                isi_prompt.append(escape(baris_baris[i][2:]))
                i += 1
            cerita.append(kotak([Paragraph("<br/>".join(isi_prompt), gaya["prompt"])], LATAR_PROMPT, EMAS))
            cerita.append(Spacer(1, 6))
            continue
        elif b.startswith("~ "):
            cerita.append(Paragraph(format_inline(b[2:]), gaya["narasi"]))
        elif b.startswith("! "):
            cerita.append(Spacer(1, 2))
            cerita.append(kotak([Paragraph("<b>Catatan desain:</b> " + format_inline(b[2:]), gaya["catatan"])], LATAR_CATATAN, ABU))
            cerita.append(Spacer(1, 5))
        elif b.startswith("@ "):
            cerita.append(Paragraph(format_dialog(b[2:]), gaya["dialog"]))
        elif b.startswith("* "):
            cerita.append(Paragraph(format_inline(b[2:]), gaya["butir"], bulletText="•"))
        elif b.startswith("|"):
            baris_tabel = []
            while i < n and baris_baris[i].startswith("|"):
                baris_tabel.append([c for c in baris_baris[i].strip().strip("|").split("|")])
                i += 1
            cerita.append(Spacer(1, 3))
            cerita.append(buat_tabel(baris_tabel))
            cerita.append(Spacer(1, 6))
            continue
        else:
            cerita.append(Paragraph(format_inline(s), gaya["isi"]))
        i += 1
    # Buang spasi tepat sebelum ganti halaman, supaya tidak tercipta halaman kosong.
    rapi: list = []
    for f in cerita:
        if isinstance(f, PageBreakIfNotEmpty):
            while rapi and isinstance(rapi[-1], Spacer):
                rapi.pop()
        rapi.append(f)
    return rapi


def nomor_halaman(kanvas, dok) -> None:
    if dok.page == 1:
        return
    kanvas.saveState()
    kanvas.setFont("Segoe", 8)
    kanvas.setFillColor(ABU)
    kanvas.drawString(20 * mm, 12 * mm, KAKI["teks"])
    kanvas.drawRightString(A4[0] - 20 * mm, 12 * mm, f"Halaman {dok.page}")
    kanvas.restoreState()


def main() -> None:
    meta, isi = baca_naskah()
    KAKI["teks"] = meta.get("KAKI", "Terjebak Judol")
    dok = SimpleDocTemplate(
        str(HASIL), pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm, bottomMargin=20 * mm,
        title=meta.get("SUBJUDUL", "Terjebak Judol"), author="Tim Terjebak Judol",
    )
    dok.build(susun(meta, isi), onFirstPage=nomor_halaman, onLaterPages=nomor_halaman)
    print(f"Selesai: {HASIL}")


if __name__ == "__main__":
    main()
