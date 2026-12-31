# Status nur noch auf eigener Seite (31.12.2026)

- `/status/`: Funktionen und Spiele mit Schild, Kacheln und Animationen (`assets/status-board.css`, `assets/status.js`).
- Startseite: Bereich `#status` samt Statusskript auf Wunsch entfernt, Menüpunkt „Status“ öffnet `/status/`. Alte Links auf `#status` werden dorthin weitergeleitet.
- Startseite oben: neuer Knopf „Zum App Store“ neben „Jetzt entdecken“ (`.pill.quiet`), am Handy zweizeilig.


# App-Vorschau wie in der App 1.96.2 (30.12.2026)

- `#app`: Das iPhone zeigt jetzt die echte Bausteine-Seite mit Automatik-Karte, allen Kacheln (Home 14, WorkBadge 8) und den Farben der App. Neuer Umschalter „WorkBadge / Home“ (`.areas`). Schildbilder stammen aus der echten App.
- Weiterhin auf eine Bildfläche gezeichnet (Schutz vor Dunkelmodus-Browsern). Die Bauteile `media/app/ui-*.webp` rechnet `output/Webseite-Entwurf-App-Vorschau/teile.mjs` aus dem HTML-Entwurf.

# Abstände am Handy (30.12.2026)

- Einheitliche Abstände auf Start- und Home-Seite (Abschnitt 72, Text 16, Knopf 28 Punkte). Bilder bei Rooms und „Im Einsatz“ kleben nicht mehr am Text, Film und Raumbilder stehen bündig, alle fünf Filmkapitel sind sichtbar.

# Dunkelmodus und zwei Abschnitte entfernt (30.12.2026)

- Startseite: Abschnitte „Ein paar Fragen“ (`#einrichten`) und „Kostenlos & Premium“ (`#premium`) samt Menüpunkt „Premium“ auf Wunsch entfernt. Ebenso „Gut zu wissen“ (`#fragen`), damit entfällt `neu.css`. Bitte nicht wieder einbauen. Die Bilder in `media/start/` werden nicht mehr eingebunden.
- App-Vorschau `#app`: iPhone-Bildschirm und Schild werden jetzt gezeichnet (Canvas, Bauteile `media/app/ui-*.webp`). Browser, die Seiten automatisch dunkel färben, können sie nicht mehr verfälschen.
- `#alltag`: Färbt der Browser die Schrift um, bekommt sie einen dunklen Verlauf.

# App 1.96.2 (30.12.2026)

- **Startseite:** neue Abschnitte Einrichtung (vier echte App-Bilder), Kostenlos/Premium und Fragen (`neu.css`, `media/start/`). „Countdown“ entfernt, die Anzeige gibt es in der App nicht mehr. Morgenblatt nicht mehr als Ankündigung.
- **Support:** an die Hilfe der App 1.96.2 angepasst (Einrichtung, Automatik, Siri, Zurücksetzen, Home-Station), mit Inhaltsliste.
- **Nutzungsbedingungen:** Premium-Umfang wie in der App.
- **Textseiten** (Support, Nutzungsbedingungen, Datenschutz, Impressum) im Design der Startseite (`text.css`). Datenschutz und Impressum inhaltlich unverändert.
- Vor der Freigabe von 1.96.2 veröffentlicht. Nach der Freigabe auf der Startseite die zwei Stellen „Kommt mit … 1.96.2“ in „Neu in …“ ändern.

# Bereich „Vom iPhone aufs Schild“ neu, Film mit 60 Bildern pro Sekunde (29.12.2026)

- `#app`: neues 3D-Schreibtischbild (`media/app/tisch-*.webp`) mit bedienbarer App „Bausteine“ auf dem iPhone. Neun Anzeigen (`media/app/*.webp`), Übertragung und E-Ink-Wechsel auf dem Schild. Dateien: `vorschau.css`, `vorschau.js`. Die alte Vorschau ist aus `site.css` und `site.js` entfernt.
- Alle Namen, Nummern und Adressen sind Beispiele (Rufnummer aus dem Bereich, den die Bundesnetzagentur für Filme freihält).
- `workbadge-film-2027.*` und `film-vorschau.mp4` laufen jetzt durchgehend mit 60 Bildern pro Sekunde, Scrollen und Übertragen in der App sind neu aufgenommen.

# Abschnitt „Was soll dein Badge zeigen?“ entfernt (29.12.2026)

- Der Menüpunkt „Funktionen“ führt jetzt zum Abschnitt `#alltag` (Anker `#funktionen` bleibt für alte Links bestehen). „Anzeigen ausprobieren“ führt zur interaktiven Vorschau bei `#app`.

# Film als eigener Bereich (29.12.2026)

- Neuer Abschnitt `#film` direkt unter dem Einstieg: lautlose Vorschau (`assets/video/film-vorschau.mp4`, 1 MB, erst beim Heranscrollen geladen), Film mit Ton an Ort und Stelle, fünf Kapitel. Dateien: `film.css`, `film.js`. Das frühere Fenster (`dialog`) entfällt, „Film ansehen“ führt jetzt hierher.
- Bei reduzierter Bewegung oder Datensparmodus läuft keine Vorschau, es bleibt das Standbild.

# Neuer Produktfilm (29.12.2026)

- `assets/video/workbadge-film-2027.*` ersetzt auf der Startseite den alten Film: 59 Sekunden, 1920 × 1080, neun Szenen (Studio, App, Sakko, Haustür, Küche, Wohnzimmer, Rooms am Laptop, Türschild, Schluss).
- Name auf dem Schild größer, linksbündig mit gleichmäßigem Rand (auch `media/display-name.png` und 3D-Schild auf der Startseite), neue Musik (Gitarre, Marimba, Fingerschnipsen).
- Kulissen selbst gerendert (Blender, Schildmodell `WorkBadge-Perlweiss.glb`), Musik eigens erzeugt, keine Fremdrechte. Rooms-Oberfläche und großes Türschild stammen aus `rooms/app/` im Demo-Modus. Der App-Bildschirm „Bausteine“ ist nach App 1.96.1 nachgebaut, die Übertragung als „Zeitraffer“ gekennzeichnet.
- Die alten Dateien `workbadge-film.*` und `workbadge-film-hochkant.*` liegen noch im Ordner, werden aber nicht mehr eingebunden.

# WorkBadge Home neu gestaltet (29.12.2026)

- `/home/` komplett neu im Stil der Startseite: Abendszene mit Home-Station (Lampe, Küche, Heizung schaltbar, Lichtpunkt zum Schild) und drei Räume mit je drei wechselnden Anzeigen. Dateien: `home/home.css`, `home/home.js`, `media/home/`.
- Räume und Schild sind selbst gerenderte 3D-Bilder (Blender, Schildmodell `WorkBadge-Perlweiss.glb`). Das Zimmerfoto aus der App wurde nicht verwendet, weil seine Herkunft ungeklärt ist. Thermostat, Ablauf und Lichtpunkt sind der App-Animation nachempfunden.
- Anzeigen folgen Inhalt und Aufbau der Schildbilder aus App 1.96.1, neu in Inter gesetzt. Beispieldaten sind erfunden. Das WLAN-Passwort steht bewusst nicht lesbar auf dem Schild.
- „Alles zu?“ entfernt (entfällt mit App 1.96.2). Klingel-Code ist nicht erwähnt.
- Echte App-Ansichten werden nicht eingebaut (Entscheidung vom 29.12.2026).

# Startseite: Abschnitt „Alltag“ (29.12.2026)

- Neuer Abschnitt `#alltag` nach „Funktionen“ mit drei Momenten: Morgenblatt (mit Hinweis „Kommt mit dem nächsten App-Update“), Losgeh-Wecker (Premium), Autopilot. Beim Scrollen wechseln Licht, Text und Anzeige. Dateien: `alltag.css`, `alltag.js`, `media/tag/`.
- Grundlage sind das vorhandene Bild `media/badge.webp` (Aufdruck entfernt) und `media/studio.webp` (Ausschnitt). Die Anzeigen folgen Inhalt und Aufbau der echten Schildbilder aus App 1.96.1 (Zweig `schildbilder`), für hohe Auflösung in Inter neu gesetzt. Beispieldaten sind erfunden.
- Bei reduzierter Bewegung oder sehr niedrigen Fenstern wird nicht gescrollt, sondern über die drei Schaltflächen gewechselt.
- Nach Erscheinen von App 1.96.2 den Hinweis beim Morgenblatt entfernen. Erst dann zeigen: Türnachricht, Fundschild, Einkaufsliste, „Pünktlich ankommen“. Klingel-Code ist in der Testphase.

# Abo, Support, Nutzungsbedingungen, Datenschutz-Abgleich (27.11.2026, App 1.95.5)

- **Neu:** `support/index.html` (Support-URL für App Store Connect) und `nutzungsbedingungen/index.html` (Apple-Standard-EULA, Abo-Hinweise, Hardware-Hinweis). Beide im Footer aller Seiten verlinkt, in `sitemap.xml` ergänzt (zusammen mit `/rooms/`).
- **Abo:** FAQ „Was kostet die App?“ (sichtbar und JSON-LD wortgleich) auf Premium-Monatsabo über Apple umgestellt, Event-Pass gestrichen, kein Preis. Premium-Umfang aus `GamesPaywall.swift`: Smart-Home-Werte, Familien-Pinnwand, Bus und Bahn mit Losgeh-Wecker, Begegnungen, Icebreaker-Bingo, Gedächtnisrunde.
- **Home-Seite:** „Kommt mit dem nächsten Update“ entfernt (Pinnwand, Losgeh-Wecker, Home-Station sind in 1.95.5 vorhanden); Pinnwand, Losgeh-Wecker und Smart-Home-Werte mit „Premium“ gekennzeichnet.
- **Rooms:** `/rooms/` und `/rooms/app/` vom Live-Stand gesichert (curl). Nav-Link „Rooms“ und Footer-Links wie live. Hinweis: `rooms/app/install.html` und die Firmware-Datei dazu fehlen auch live (404).
- **Impressum:** interner Hinweissatz entfernt.
- **Datenschutz:** Stand 27.11.2026, Arbeitshinweis in §7 entfernt, neue Abschnitte 10 bis 17 (Wetter/Open-Meteo/Bright Sky/aWATTar, Musik inkl. Spotify zwischen `<!-- SPOTIFY -->` und `<!-- /SPOTIFY -->`, Ankündigungen, Update-Hinweise, Gerätezugriffe, Mitteilungen/Widgets/Watch, StoreKit, Spiele/CloudKit), Rechte = 18, Änderungen = 19. Spotify ist in 1.95.5 per `SpotifyConfig.available = false` ausgeblendet: Abschnitt kann entfernt werden.
- Hochzuladen: `index.html`, `home/index.html`, `datenschutz/index.html`, `impressum/index.html`, `status/index.html`, `sitemap.xml`, `support/`, `nutzungsbedingungen/`, `rooms/` (inkl. `rooms/app/`).

# Webseite entschlackt, neue Seite WorkBadge Home (04.11.2026)

- **Startseite** deutlich kürzer: Überschrift plus höchstens ein Satz je Abschnitt, mehr Bilder. Vorteile 7 → 4 Kacheln, App-Funktionen und Spiele nur noch Stichworte, „Ohne Schild“ mit vier Anzeigebildern, Vergleich 4 Zeilen, FAQ 9 → 6 (FAQ-JSON-LD wortgleich angepasst), Rooms ohne Ideenliste. Der alte Abschnitt `#home-funktionen` ist durch einen großen Teaser mit Bild ersetzt (`#home`, Button nach `/home/`). Nav: Vorteile · Home · Die App · Fragen · Dein WorkBadge. Texte im Detail-Umschalter (`assets/rooms.js`) gekürzt.
- **Neue Seite `home/index.html`** „WorkBadge Home“ nach Orten: Flur/Haustür (Losgeh-Wecker, Alles zu?, Wetter & Warnungen), Küche (Familien-Pinnwand, Abfallkalender, Haushaltsplan), Wohnzimmer (Strompreis-Ampel, Smart-Home-Werte), Gäste (WLAN per QR), Abschluss (kostenlose App, Familie ohne Schild, wenig Strom). Losgeh-Wecker und Pinnwand mit „Kommt mit dem nächsten Update“.
- **Bilder:** neun selbst gezeichnete SVG-Schildanzeigen (`assets/home/*.svg`, 250×122, nur Schwarz/Weiß, Herkunft in `assets/home/IMAGE-SOURCE.md`), Szenen/Schildrahmen per CSS (`assets/home.css`). Alle Inhalte sind Beispiele, der QR-Code ist ein nicht scanbares Muster. Die KI-Rooms-Szene wird auf der Home-Seite bewusst nicht verwendet (Büro-Tür, anderes Gerät).
- Sitemap um `/home/` ergänzt. Keine neuen Skripte, keine neuen externen Dienste.
- **Zur Prüfung durch Marcel:** (1) Smart-Home-Werte und „Alles zu?“ sind allgemein formuliert – stimmen Namen/Voraussetzungen (Home-Station, HomeKit/Matter)? (2) Beispielwerte (Strompreis 24 ct, Namen Lea/Ben/Max) sind erfunden und als Beispiel gekennzeichnet. (3) Seite erst zusammen mit dem App-Update veröffentlichen, wenn der Hinweis „Kommt mit dem nächsten Update“ entfallen soll.
- Hochzuladen: `index.html`, `home/index.html`, `sitemap.xml`, `assets/home.css`, `assets/home/` (9 SVG + IMAGE-SOURCE.md), `assets/rooms.js`.

# WorkBadge Home auf der Webseite (04.11.2026)

- Neuer Abschnitt `#home-funktionen` (zwischen „Ohne Schild ausprobieren“ und „Vergleich“), gleicher Stil wie „Ohne Schild“: **Losgeh-Wecker** und **Familien-Pinnwand** mit NEU-Kennzeichnung, dazu eine Zeile mit den Home-Kacheln (Gäste-WLAN, Haushaltsplan, Abfallkalender, Strompreis-Ampel, Warnungen & Pollen, „Alles zu?“). Nur vorhandenes Stylesheet (`usp.css`), keine neuen Dateien, Skripte oder Dienste.
- Datenschutz: neuer Abschnitt 9 „Familien-Pinnwand und Losgeh-Wecker“ (iCloud/CloudKit des Einrichtenden, Teilen nur mit Eingeladenen, Ablauf 4 Std. bis 1 Woche, Transitous-Abfrage). Danach Nummerierung um eins verschoben (Rechte = 10, Änderungen = 11). Stand-Datum der Erklärung nicht geändert.
- **Zur Prüfung durch Marcel (offen, nicht erfunden):**
  - Datenschutz Abschnitt 9: Die Transitous-Angaben stammen aus dem App-Code (`Transit.swift`): direkter Abruf von api.transitous.org, übertragen werden Suchtext, Haltestellenkennungen, Zeit, Sprache und App-Kennung sowie technisch bedingt die IP-Adresse; kein GPS, kein Termininhalt. Rechtsgrundlage (Art. 6 DSGVO) fehlt bewusst. Ein Link auf die Datenschutzhinweise von Transitous fehlt, weil die URL nicht bestätigt ist.
  - Die Texte beschreiben Funktionen der App-Version 1.64. Die Seite sollte erst zusammen mit dieser Version online gehen.
  - Ob die Home-Kacheln auf der Seite auch in der App-Version 1.62 so heißen, bitte prüfen.
- Hochzuladen: `index.html`, `datenschutz/index.html`, `AENDERUNGEN.md` (nur Doku).

# Statusbereich und Nachrichten (02.11.2026)

- `assets/status-config.js` (Token **leer**: kein Statusbereich, kein Netzwerkaufruf), `assets/status.js`, `assets/status.css`. Liest nach VERTRAG-STATUSSEITE.md `WorkBadgeGameSwitch/games` und `WorkBadgeAnnouncement` (website = show) per CloudKit JS, Zeitlimit 5 s, bei Fehler still ausgeblendet, Neuladen alle 5 Min bei sichtbarer Seite. Texte nur per textContent, Links nur https.
- Startseite: Nachrichten-Banner oben (schließbar, sessionStorage), Statusleiste unter der Kopfzeile mit Link auf `/status/`; Footer-Link „Status“.
- Neue Seite `status/index.html` (alle Spiele mit Status, Hinweis, „Stand“, Nachrichten), in `sitemap.xml`.
- Demo: `?statusdemo=1` (Startseite und Statusseite) mit Beispieldaten, ohne Token.
- **Zur Prüfung durch Marcel:** Datenschutz neuer Abschnitt 8 „Statusanzeige und Nachrichten (Apple CloudKit)“ (Folgeabschnitte neu nummeriert, Stand-Datum der Erklärung nicht geändert). Der Absatz ist neutral formuliert und nicht rechtlich geprüft.
- Offen: Web-API-Token eintragen (nur lesen, Domain workbadge.de); Feld `website` in CloudKit indizieren. Die Spieleliste enthält auch „Halbe Sachen“ (laut Vertrag), obwohl `GameAvailabilityPolicy.knownIDs` es noch nicht kennt.
- Nicht geprüft: echter CloudKit-Abruf (kein Token).

# Änderungen an der Webseite (02.11.2026)

- Rooms-Ausblick vor den FAQ: klarer Konzeptstatus, Türszene, umschaltbare Frei-/Belegt-Beispielanzeige und unverbindliche Interessentenanfrage per E-Mail.
- Navigation und Footer verlinken den Ausblick; die sichtbare Rooms-FAQ und die strukturierten FAQ-Daten stimmen überein.
- Realistische KI-Konzeptszene auf Grundlage der vorhandenen Rooms-Referenz; deutlich direkt am Bild gekennzeichnet. Zwei WebP-Größen für Desktop und Mobilgeräte.
- WorkBadge-Detailbereich mit Vorderseite, Rückseite und Explosionsansicht aus den vorhandenen STL-basierten Produktvisualisierungen. Bildherkunft unter `assets/details/IMAGE-SOURCE.md` und `assets/rooms/IMAGE-SOURCE.md`.
- Ruhige einmalige Einblendungen, Hover-Details, Lesefortschritt und weiche Bildwechsel. Keine neue Bibliothek. Betrieb ohne JavaScript und mit reduzierter Bewegung berücksichtigt.
- Impressum, Datenschutz, Domain und bestehende App-/Shop-Konfiguration beibehalten.

## Vorheriger Stand (30.10.2026)

Grundlage: `KONZEPT-USP-UND-BINDUNG.md`, aufgesetzt auf den Stand von origin/main (3D-Modell im Kopfbereich, aktueller App-Look, keine Abo-Preise). Geändert: `index.html`, neu `assets/usp.css`. Impressum und Datenschutz unverändert.

## Neu
- **Vorteile (`#vorteile`)**: die 7 Alleinstellungsmerkmale, die ersten vier hervorgehoben (Autopilot, Begegnungen ohne Internet, E-Ink ohne Strom, auch ohne Schild nutzbar).
- **Ohne Schild ausprobieren (`#ohne-schild`)**: App laden, Handy-Schild, BadgeBuddy kennenlernen, Bingo per Code, danach sanfter Hinweis auf das Schild.
- **Vergleich (`#vergleich`)**: WorkBadge, Papier-Namensschild, LCD-/LED-Schild. Nur allgemeine Eigenschaften, als echte Tabelle, mobil horizontal scrollbar.
- **FAQ** auf 8 Fragen (ohne Schild, Akku, Datenschutz, Abo neu; iPhone-Frage nennt den Autopilot). Keine Preise, Verweis auf App Store und App.
- **Navigation**: Vorteile, Ohne Schild, Vergleich ergänzt.

## Technik
- Titel, Description, Open Graph und Twitter-Tags angepasst.
- JSON-LD `Product` (ohne Preis) und `FAQPage` (deckungsgleich mit der sichtbaren FAQ).
- Fokusrahmen, Schrift mindestens 13 px, Tabelle mit `caption`/`scope`, 16 px Seitenrand mobil, keine neuen Skripte.

## Bewusst nicht versprochen
Keine Akku-Laufzeitzahl („wochenlang“), keine Tages-Serie, kein StandBy, keine NFC-Kontaktkarte, keine Preise, kein „Gemacht in Deutschland“.

## Nicht geprüft
Echte Geräte, vollständiger axe-core-Lauf. `VERIFICATION.md` ist der Stand vom 29.10.

## 2026-11-07 – Feinschliff nach apple-design
- `assets/experience.css`: Druck-Feedback auf `:active` (scale .97, 80–120 ms ease-out) für Knöpfe, Store-Button, Navigation, Karten; weiche Schatten statt harter Kartenrahmen; Navigation als `backdrop-filter`-Material mit Fallback (`@supports`, `prefers-reduced-transparency`, `prefers-contrast`); Überschriften enger (`-0.035em`), `text-wrap: balance`, Fließtext mobil mindestens 16 px; Reduced Motion ohne Bewegung.
- `assets/experience.js`: Einblenden kürzer (400 ms statt 620 ms, 10 px statt 18 px, Staffelung max. 90 ms).
- Cache-Busting `experience.css/js` auf `20261107-apple1`. Keine neuen Skripte, Texte unverändert.
