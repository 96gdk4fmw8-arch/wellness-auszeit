# wellness-auszeit

Private Geschenkseite: ein erfundenes Reiseportal („Kofferklar"), auf dem die Beschenkte ihren Urlaub selbst „bucht". Es wird nichts verkauft, nichts bezahlt und nichts gespeichert oder verschickt. Eingaben bleiben im Browser des Handys.

**Seite:** https://96gdk4fmw8-arch.github.io/wellness-auszeit/

## Ablauf
1. Namen und Zeitraum eingeben
2. Reiseziel per Rebus erraten
3. Unterkunft wählen, nur eine ist buchbar
4. Gutscheincode vom Prospekt einlösen und bestellen
5. Nachricht, Ticket speichern, per Foto in Google Wallet legen

## Anpassen
- `config.js`: Zeitraum, Code, Nachricht, Reisen
- `druck/`: Prospekt und QR-Karte. Nach Änderungen `python druck/pdf_bauen.py` ausführen (braucht `pymupdf` und Edge)
- `ticket-qr.js`: QR-Code auf dem Ticket

## Lizenzen
Bildnachweis steht im Fuß der Seite. Prospektfotos: gemeinfrei (CC0). Schrift: Fira Sans, SIL Open Font License (`fonts/OFL.txt`).
