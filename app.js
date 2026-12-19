(() => {
  const G = window.GESCHENK;
  const SPEICHER = "kofferklar-buchung";
  const SCHRITTE = ["daten", "ziel", "wahl", "kasse", "fertig"];
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // Eingaben bleiben nur auf diesem Handy, damit das Ticket nach dem Neuladen noch da ist.
  let stand = { schritt: "daten", name1: "", name2: "", gutschein: false };
  try { stand = { ...stand, ...JSON.parse(localStorage.getItem(SPEICHER)) }; } catch {}
  const merken = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch {} };

  const datum = (iso, art) => new Date(iso + "T12:00").toLocaleDateString("de-DE", art);
  const kurz = { day: "numeric", month: "long" };
  const zeitraum = `${datum(G.von, kurz)} bis ${datum(G.bis, { ...kurz, year: "numeric" })}`;

  function melden(el, text, gut = false) {
    el.textContent = text;
    el.classList.toggle("gut", gut);
  }

  function zeige(schritt, springen = true) {
    stand.schritt = schritt;
    merken();
    $$("[data-schritt]").forEach((s) => { s.hidden = s.dataset.schritt !== schritt; });
    const i = SCHRITTE.indexOf(schritt);
    $$("[data-nav]").forEach((n) => {
      const j = SCHRITTE.indexOf(n.dataset.nav);
      n.classList.toggle("aktiv", j === i);
      n.classList.toggle("fertig", j < i);
      if (j === i) n.setAttribute("aria-current", "step"); else n.removeAttribute("aria-current");
    });
    $$("[data-namen]").forEach((e) => { e.textContent = `${stand.name1} und ${stand.name2}`; });
    $$("[data-name2]").forEach((e) => { e.textContent = stand.name2; });
    // Der Bildnachweis nennt den Ort und würde das Rätsel verraten.
    $("#nachweis").hidden = i < 2;
    if (schritt === "kasse") kasseAnzeigen();
    if (schritt === "fertig") ticketAnzeigen();
    if (springen) {
      window.scrollTo(0, 0);
      $(`[data-schritt=${schritt}] h1`).focus({ preventScroll: true });
    }
  }

  // Schritt 1: Namen und Zeitraum
  $("#f-daten").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, m = f.querySelector(".meldung");
    const name1 = f.name1.value.trim(), name2 = f.name2.value.trim();
    const von = f.von.value, bis = f.bis.value;
    const datumOk = von === G.von && bis === G.bis;
    f.name1.setAttribute("aria-invalid", !name1);
    f.name2.setAttribute("aria-invalid", !name2);
    f.von.setAttribute("aria-invalid", von !== G.von);
    f.bis.setAttribute("aria-invalid", bis !== G.bis);
    if (!name1 || !name2) return melden(m, "Wir brauchen beide Namen, allein fährt hier niemand.");
    if (!von || !bis) return melden(m, "Bitte An- und Abreise auswählen.");
    if (bis <= von) return melden(m, "Die Abreise liegt vor der Anreise. Das wäre ein sehr kurzer Urlaub.");
    if (!datumOk) return melden(m, "Da ist leider alles belegt. Frag deine Begleitung, die weiß, wann etwas frei ist.");
    melden(m, "");
    Object.assign(stand, { name1, name2 });
    zeige("ziel");
  });

  // Schritt 2: Rebus. Schreibweise (groß, klein, Leerzeichen, Bindestrich) ist egal.
  const glatt = (s) => s.toLowerCase().replace(/[^a-zäöüß]/g, "");
  function abstand(a, b) {
    let alt = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const neu = [i];
      for (let j = 1; j <= b.length; j++) {
        neu[j] = Math.min(neu[j - 1] + 1, alt[j] + 1, alt[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      alt = neu;
    }
    return alt[b.length];
  }
  const TIPPS = [
    "Das ist es noch nicht. Lies die Bilder von links nach rechts.",
    "Tipp: In das erste Bild legt man sich zum Baden. Es reichen drei Buchstaben.",
    "Tipp: Die Kirche mit dem Pfeil ist nicht groß, sondern … Und ihr letzter Buchstabe fällt weg.",
    "Tipp: Das letzte Bild ist kein Haus. Es ist dort, wo man daheim ist.",
    "Letzter Tipp: Bad Klein_ _ _ _ _heim"
  ];
  let versuche = 0;
  $("#f-ziel").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, m = f.querySelector(".meldung");
    const ein = glatt(f.ort.value), soll = glatt(G.ort);
    f.ort.setAttribute("aria-invalid", ein !== soll);
    if (!ein) return melden(m, "Tipp deine Lösung ins Feld.");
    if (ein === soll) { versuche = 0; melden(m, ""); return zeige("wahl"); }
    if (ein.length > 8 && soll.endsWith(ein)) return melden(m, "Fast! Das erste Bild fehlt noch.");
    if (abstand(ein, soll) <= 3) return melden(m, "Fast! Du hast es, nur die Schreibweise stimmt noch nicht ganz.");
    melden(m, TIPPS[Math.min(versuche++, TIPPS.length - 1)]);
  });

  // Schritt 3: Unterkunft
  for (const r of G.reisen) {
    const li = document.createElement("li");
    li.className = r.richtig ? "frei" : "zu";
    li.innerHTML = `<img alt="" width="1000" height="600" loading="lazy"><div class="inhalt"><h2></h2><p class="text"></p><p class="preis"><b></b><span></span></p><button class="haupt" type="button"></button></div>`;
    li.querySelector("img").src = r.bild;
    li.querySelector("h2").textContent = r.titel;
    li.querySelector(".text").textContent = r.text;
    li.querySelector("b").textContent = r.preis;
    li.querySelector("span").textContent = r.zusatz;
    const b = li.querySelector("button");
    b.textContent = r.richtig ? "Auswählen" : r.sperre;
    b.disabled = !r.richtig;
    if (r.richtig) b.addEventListener("click", () => zeige("kasse"));
    $("#reisen").append(li);
  }

  // Schritt 4: Kasse
  function kasseAnzeigen() {
    const g = stand.gutschein;
    $$(".rabatt").forEach((e) => { e.hidden = !g; });
    $("#preis").classList.toggle("durch", g);
    $("#summe").textContent = g ? "0,00 €" : "unbezahlbar";
    $("#f-code").hidden = g;
    if (g) melden($("#m-code"), "Gutschein eingelöst. Die Reise geht aufs Haus.", true);
  }
  $("#f-code").addEventListener("submit", (e) => {
    e.preventDefault();
    const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const feld = e.target.code, ok = norm(feld.value) === norm(G.gutscheincode);
    feld.setAttribute("aria-invalid", !ok);
    if (!ok) return melden($("#m-code"), feld.value.trim() ? "Diesen Code kennen wir nicht. Schau ihn dir noch mal genau an." : "Gib erst einen Code ein.");
    stand.gutschein = true;
    merken();
    melden($("#m-bestellen"), "");
    kasseAnzeigen();
  });
  $("#bestellen").addEventListener("click", () => {
    if (!stand.gutschein) {
      return melden($("#m-bestellen"), "Unbezahlbar kannst du nicht bezahlen. Aber lag nicht neulich ein Prospekt von uns im Briefkasten? Da stand ein Code drauf.");
    }
    zeige("fertig");
    konfetti();
  });

  // Schritt 5: Ticket als Bild zeichnen
  function text(c, t, x, y, schrift, farbe, maxBreite) {
    let groesse = parseInt(schrift.match(/(\d+)px/)[1], 10);
    c.fillStyle = farbe;
    do { c.font = schrift.replace(/\d+px/, groesse + "px"); groesse -= 2; }
    while (maxBreite && c.measureText(t).width > maxBreite && groesse > 20);
    c.fillText(t, x, y);
  }
  async function ticketAnzeigen() {
    const fett = '700 10px "Fira Sans Condensed"', normal = '400 10px "Fira Sans"';
    try { await Promise.all([document.fonts.load(fett), document.fonts.load(normal)]); } catch {}
    const foto = new Image();
    foto.src = G.reisen.find((r) => r.richtig).bild;
    try { await foto.decode(); } catch {}

    const B = 1080, H = 1560, R = 70;
    const can = document.createElement("canvas");
    can.width = B; can.height = H;
    const c = can.getContext("2d");
    const T = "#12303f", GR = "#51666f";
    const F = (px) => `700 ${px}px "Fira Sans Condensed", sans-serif`;
    const N = (px) => `400 ${px}px "Fira Sans", sans-serif`;

    c.fillStyle = "#fff"; c.fillRect(0, 0, B, H);
    c.fillStyle = "#0f4c6b"; c.fillRect(0, 0, B, 130);
    text(c, "kofferklar", R, 86, F(60), "#fff");
    c.textAlign = "right";
    text(c, "Reiseticket für 2", B - R, 84, N(36), "#d3e3ea");
    c.textAlign = "left";
    if (foto.naturalWidth) {
      const h = foto.naturalWidth * 330 / B;
      c.drawImage(foto, 0, (foto.naturalHeight - h) * .55, foto.naturalWidth, h, 0, 130, B, 330);
    }
    c.fillStyle = "#ffc61a"; c.fillRect(0, 460, B, 190);
    text(c, G.hotel, R, 545, F(72), T, B - 2 * R);
    text(c, G.adresse, R, 608, N(36), T, B - 2 * R);

    const feld = (titel, wert, x, y, breite) => {
      text(c, titel, x, y, N(32), GR);
      text(c, wert, x, y + 58, F(52), T, breite);
    };
    const tag = { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" };
    feld("Reisende", `${stand.name1} und ${stand.name2}`, R, 725, B - 2 * R);
    feld("Anreise", datum(G.von, tag), R, 860, 440);
    feld("Abreise", datum(G.bis, tag), 570, 860, 440);
    feld("Buchungsnummer", G.buchungsnummer, R, 995, 440);
    feld("Bezahlt", "mit Gutschein", 570, 995, 440);

    c.setLineDash([14, 12]); c.strokeStyle = "#9fb0b8"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 1100); c.lineTo(B, 1100); c.stroke();

    // Ganze Pixel pro Modul, damit der Code scharf und scanbar bleibt.
    const qr = window.TICKET_QR, p = Math.floor(360 / qr.length), g = p * qr.length;
    const x0 = Math.round((B - g) / 2), y0 = 1145;
    c.fillStyle = "#000";
    qr.forEach((z, y) => [...z].forEach((v, x) => { if (v === "1") c.fillRect(x0 + x * p, y0 + y * p, p, p); }));
    c.textAlign = "center";
    text(c, "Bademantel nicht vergessen", B / 2, 1535, N(32), GR);

    can.toBlob((datei) => {
      const bild = URL.createObjectURL(datei);
      $("#ticket").src = bild;
      $("#speichern").href = bild;
    }, "image/png");
  }

  function konfetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const can = $("#konfetti"), c = can.getContext("2d");
    can.hidden = false;
    const B = can.width = innerWidth, H = can.height = innerHeight;
    const farben = ["#ffc61a", "#0f4c6b", "#c8452f", "#7fbcd6"];
    const teile = Array.from({ length: 110 }, () => ({
      x: Math.random() * B, y: -Math.random() * H, v: 2.5 + Math.random() * 3.5,
      s: 6 + Math.random() * 7, d: Math.random() * 6, f: farben[Math.floor(Math.random() * 4)]
    }));
    const start = performance.now();
    (function bild(t) {
      c.clearRect(0, 0, B, H);
      for (const k of teile) {
        k.y += k.v; k.d += .07;
        c.fillStyle = k.f;
        c.fillRect(k.x + Math.sin(k.d) * 14, k.y, k.s, k.s * Math.abs(Math.cos(k.d)));
      }
      if (t - start < 4500) requestAnimationFrame(bild); else can.hidden = true;
    })(start);
  }

  // Feste Texte und Navigation
  $$("[data-ort]").forEach((e) => { e.textContent = G.ort; });
  $$("[data-hotel]").forEach((e) => { e.textContent = G.hotel; });
  $$("[data-zeitraum]").forEach((e) => { e.textContent = zeitraum; });
  $("#nachricht").textContent = G.nachricht;
  $("#f-daten").name1.value = stand.name1;
  $("#f-daten").name2.value = stand.name2;
  $$("[data-zu]").forEach((b) => b.addEventListener("click", () => zeige(b.dataset.zu)));
  $("#neu").addEventListener("click", () => {
    try { localStorage.removeItem(SPEICHER); } catch {}
    location.reload();
  });
  zeige(SCHRITTE.includes(stand.schritt) ? stand.schritt : "daten", false);
})();
