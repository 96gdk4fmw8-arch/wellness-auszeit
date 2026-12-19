"""Baut aus den HTML-Vorlagen die Druck-PDFs. Aufruf: python druck/pdf_bauen.py"""
import pathlib, subprocess, tempfile
import pymupdf

HIER = pathlib.Path(__file__).resolve().parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

def drucken(name):
    ziel = HIER / f"{name}.pdf"
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profil:
        subprocess.run([EDGE, "--headless", "--disable-gpu", f"--user-data-dir={profil}",
                        "--no-pdf-header-footer", f"--print-to-pdf={ziel}",
                        (HIER / f"{name}.html").as_uri()], check=True, timeout=40, capture_output=True)
    return ziel

drucken("qr-karte")
flyer = pymupdf.open(drucken("flyer"))
assert len(flyer) == 2, f"Flyer hat {len(flyer)} Seiten statt 2"

# A4 quer mit zwei A5-Flyern nebeneinander: beidseitig drucken, in der Mitte schneiden.
a4 = pymupdf.open()
for nr in range(2):
    seite = a4.new_page(width=841.89, height=595.28)
    for links in (0, 420.945):
        seite.show_pdf_page(pymupdf.Rect(links, 0, links + 420.945, 595.28), flyer, nr)
a4.save(HIER / "flyer-a4-zum-schneiden.pdf", garbage=4, deflate=True)
print("fertig")
