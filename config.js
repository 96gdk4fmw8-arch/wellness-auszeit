// Alles, was man am Geschenk anpassen will, steht hier.
// Achtung: Wird Zeitraum oder Code geändert, auch den Flyer (druck/flyer.html)
// und ticket-qr.js anpassen.
window.GESCHENK = {
  von: "2027-03-14",
  bis: "2027-03-16",
  ort: "Bad Kleinkirchheim",
  hotel: "Thermenwelt Hotel Pulverer",
  adresse: "Thermenstraße 4, 9546 Bad Kleinkirchheim",
  gutscheincode: "AUSZEIT-2027",
  buchungsnummer: "KK-140327",
  nachricht: "Pack den Bademantel ein, ich freu mich auf zwei Tage nur mit dir.",

  // Reihenfolge = Reihenfolge auf der Seite. Nur die Reise mit "richtig" ist wählbar.
  reisen: [
    {
      bild: "img/bergtour.jpg",
      titel: "Geführte Bergtour mit 1.500 Höhenmetern",
      text: "Treffpunkt 4:30 Uhr am Parkplatz. Stirnlampe und gute Laune bitte selbst mitbringen.",
      preis: "ab 189 €",
      zusatz: "Blasenpflaster gegen Aufpreis",
      sperre: "Ausgebucht"
    },
    {
      bild: "img/zelt.jpg",
      titel: "Zelten auf 2.000 Metern",
      text: "Ein Zelt, ein Schlafsack, minus 8 Grad. Toilette 400 Meter bergab.",
      preis: "ab 39 €",
      zusatz: "zweiter Schlafsack auf Anfrage",
      sperre: "Erst ab Juni buchbar"
    },
    {
      bild: "img/schweigen.jpg",
      titel: "Schweigeseminar für Paare",
      text: "Drei Tage kein Wort. Laut Veranstalter kommen die meisten Paare sehr erholt zurück.",
      preis: "ab 420 €",
      zusatz: "Reden kostet extra",
      sperre: "Nur noch 1 Platz frei"
    },
    {
      bild: "img/ort.jpg",
      titel: "Thermenwelt Hotel Pulverer",
      text: "Zwei Nächte in Bad Kleinkirchheim mit 4.200 m² Therme und Saunalandschaft, 10 Saunen und Bademantelpflicht.",
      preis: "unbezahlbar",
      zusatz: "2 Nächte, 2 Personen",
      richtig: true
    },
    {
      bild: "img/zimmer.jpg",
      titel: "Bett im 12er-Zimmer mit Schnarchgarantie",
      text: "Oberes Stockbett neben der Tür. Das Licht geht um 5:45 Uhr automatisch an.",
      preis: "ab 24 €",
      zusatz: "Ohrstöpsel ausverkauft",
      sperre: "Wegen Schlafmangel geschlossen"
    },
    {
      bild: "img/stall.jpg",
      titel: "Aktivurlaub im Kuhstall",
      text: "Ausmisten ab 5 Uhr, danach Frühstück, danach wieder ausmisten. Mistgabel wird gestellt.",
      preis: "ab 0 €",
      zusatz: "Gummistiefel Größe 46 vorhanden",
      sperre: "Kühe sind selbst im Urlaub"
    }
  ]
};
