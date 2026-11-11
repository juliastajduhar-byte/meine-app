# PROJ-1: Öffentliche Startseite

## Dependencies
- Keine. Der Registrieren-Button („Mitmachen" bzw. „Profil anlegen") und „Anmelden" führen zu PROJ-2 (bis dahin zu einer Platzhalterseite).
- Gestaltung nach `docs/design-system.md` (Vorschlag D „Editorial × Fokus", Referenz: `docs/design-proposals/vorschlag-d-editorial.html`).

## User Stories
- Als Besucher möchte ich sofort verstehen, was das Alumni-Netzwerk bringt, damit ich entscheide, ob ich mitmache.
- Als aktueller Studi (MMK/MPG) möchte ich sehen, was mir das Netzwerk für Kontakte, Praktika und Berufseinstieg bringt.
- Als Alumni möchte ich schnell sehen, welchen Nutzen das Portal für Austausch, Kooperationen und Karriere hat.
- Als Besucher möchte ich sehen, wie der Einstieg funktioniert, damit ich weiß, was mich nach der Registrierung erwartet.
- Als Besucher möchte ich mich mit einem Klick registrieren oder anmelden können.
- Als Besucher möchte ich Antworten auf typische Fragen und einen Kontakt-Link finden.

## Out of Scope
- Echte Mitgliederdaten, Live-Zahlen oder echte Jobs auf der Startseite (statische Inhalte, Beispiele als Demo gekennzeichnet)
- Mitgliedersuche und Karte auf der Startseite (gibt es erst im eingeloggten Bereich, PROJ-6)
- Ein E-Mail-Formular auf der Startseite – Registrierung passiert auf der eigenen Seite (PROJ-2)
- Registrierung und Login selbst (PROJ-2)
- Navigation für eingeloggte Mitglieder (PROJ-3)
- Dunkelmodus – die Seite ist immer hell
- Eigener Studiengang-Bereich (MMK und MPG erscheinen als Tags und im Text)
- Mehrsprachigkeit (laut PRD nur Deutsch)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher öffnet die Startseite, wenn die Seite lädt, dann sieht er ohne Scrollen eine große Überschrift mit der Leitidee, einen kurzen Erklärtext, einen Button zur Registrierung und einen Link „Anmelden"
- [ ] **AC-2** — Angenommen ein Besucher scrollt, wenn er den Bereich „Was dich erwartet" erreicht, dann sieht er vier nummerierte Kacheln (Mitglieder, Chats, Jobbörse, Wissen) mit je Titel und einem Satz
- ~~**AC-3**~~ — entfällt: kein eigener Studiengang-Bereich mehr (siehe Decision Log, 2026-11-11)
- [ ] **AC-4** — Angenommen ein Besucher scrollt zum FAQ, wenn er eine Frage anklickt, dann klappt die Antwort auf, und ein erneuter Klick klappt sie wieder zu
- [ ] **AC-5** — Angenommen ein Besucher ist auf einer beliebigen Stelle der Seite, wenn er auf das Logo oben links klickt, dann gelangt er zur Startseite
- [ ] **AC-6** — Angenommen ein Besucher ist am Seitenende, wenn er den Footer sieht, dann enthält dieser Links zu FAQ, Kontakt, Impressum und Datenschutz
- [ ] **AC-7** — Angenommen ein Besucher klickt einen Registrieren-Button oder „Anmelden", wenn der Klick erfolgt, dann gelangt er mit einem Klick zur jeweiligen Seite
- [ ] **AC-8** — Angenommen die Seite wird auf einem Smartphone (ab 360 px Breite) geöffnet, wenn sie angezeigt wird, dann gibt es keinen horizontalen Scroll und alle Inhalte sind lesbar und bedienbar
- [ ] **AC-9** — Angenommen ein Nutzer bedient die Seite nur mit der Tastatur, wenn er mit Tab navigiert, dann hat jedes interaktive Element einen sichtbaren Fokus, und die Reihenfolge folgt der visuellen Reihenfolge
- ~~**AC-10**~~ — entfällt: kein Dunkelmodus, ersetzt durch AC-19 (siehe Decision Log, 2026-11-11)
- [ ] **AC-11** — Angenommen die Seite wird von Screenreadern gelesen, wenn Überschriften, Bilder und Buttons ausgelesen werden, dann sind Überschriften hierarchisch, Bilder haben Alt-Texte und Buttons verständliche Beschriftungen
- [ ] **AC-12** — Angenommen die Startseite zeigt Beispielinhalte (Zahlen, Jobs, Zitate, Chat-Vorschau), wenn sie erfundene Daten enthält, dann sind diese sichtbar als „Demo" gekennzeichnet
- [ ] **AC-13** — Angenommen ein Besucher sieht den Hero, wenn er darunter scrollt, dann sieht er eine Reihe Zahlen-Kacheln (Mitglieder, offene Jobs, Jahrgänge), als „Demo" gekennzeichnet, solange es keine echten Zahlen gibt
- [ ] **AC-14** — Angenommen ein Besucher erreicht den Bereich „So geht's", wenn er ihn liest, dann sieht er drei nummerierte Schritte: per Link registrieren, Profil anlegen, Leute finden und schreiben
- [ ] **AC-15** — Angenommen ein Besucher erreicht den Jobs-Bereich, wenn er ihn sieht, dann stehen dort drei bis vier Beispiel-Jobs (Titel, Firma, Ort, Art) als „Demo", und ein Klick auf einen Job oder auf „Alle Jobs" führt zur Registrierung
- [ ] **AC-16** — Angenommen ein Besucher erreicht den Bereich „Alumni-Stories", wenn er ihn sieht, dann steht dort ein Zitat mit Name, Beruf, Studiengang und Jahrgang, als „Demo" gekennzeichnet
- [ ] **AC-17** — Angenommen ein Besucher erreicht das Seitenende vor dem Footer, wenn er den Abschnitt „Dabei sein" sieht, dann gibt es dort einen Button zur Registrierung und eine Kachel mit Link zum FAQ
- [ ] **AC-18** — Angenommen ein Besucher sieht den Hero, wenn die Seite lädt, dann gibt es ein Schwarz-Weiß-Bild mit einer dekorativen Chat-Vorschau und einem Job-Hinweis darüber; diese Karten sind als Demo erkennbar und werden von Screenreadern übersprungen
- [ ] **AC-19** — Angenommen die Systemeinstellung ist Dunkelmodus, wenn die Seite lädt, dann erscheint sie trotzdem im hellen Design, und jeder Text erreicht gegenüber seinem Hintergrund mindestens 4,5:1 Kontrast

## Edge Cases
- **EC-1** — Angenommen JavaScript ist deaktiviert, wenn die Seite geöffnet wird, dann bleiben alle Texte lesbar und die Links funktionieren (das FAQ darf offen dargestellt sein)
- **EC-2** — Angenommen die Seite wird auf sehr breiten Bildschirmen (über 1920 px) geöffnet, wenn sie angezeigt wird, dann bleibt der Inhalt auf eine lesbare Breite begrenzt und zentriert
- **EC-3** — Angenommen ein Bild lädt nicht, wenn die Seite angezeigt wird, dann bleibt das Layout stabil und der Alt-Text ist sichtbar
- **EC-4** — Angenommen ein eingeloggtes Mitglied öffnet die Startseite, wenn die Seite lädt, dann sieht es sie wie ein Besucher, ergänzt um einen Link zum Dashboard statt „Registrieren"/„Anmelden" (sobald PROJ-2 existiert)
- **EC-5** — Angenommen ein Besucher hat ein sehr schmales Display (360 px), wenn die großen Headlines angezeigt werden, dann brechen sie um, ohne dass Wörter abgeschnitten werden oder die Seite seitlich scrollt

## Technical Requirements
- Performance: schnelle Ladezeit, statisch erzeugbar
- Barrierefreiheit: BFSG/WCAG, semantisches HTML
- Browser: aktuelle Versionen von Chrome, Firefox, Safari, Edge
- Datenschutz: Die Seite verarbeitet keine personenbezogenen Daten und setzt keine Tracking-Cookies. Es ist keine Einwilligungsabfrage nötig. Schriften werden selbst gehostet (keine Verbindung zu Google beim Seitenaufruf).

## Open Questions
- [ ] Endgültiger Text für Impressum, Datenschutz und Kontakt-Adresse (rechtlich zu klären)
- [ ] Logo: Darf das Original-DHBW-Logo genutzt werden? Bis dahin ein Platzhalter im Stil des Logos
- [ ] Bildmaterial: echte Schwarz-Weiß-Fotos (Bildrechte, Einverständnis der Abgebildeten). Bis dahin Platzhalterflächen
- [ ] Ab wann werden die Demo-Zahlen und Demo-Jobs durch echte Inhalte ersetzt (nach PROJ-6/PROJ-8)?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Statische Inhalte, keine Live-Daten | Seite bleibt schnell, braucht weder Login noch Datenbank | 2026-11-04 |
| Aufbau: Hero, Nutzen, Studiengänge, FAQ, Footer | Beantwortet auf einen Blick, was das Netzwerk bringt (Usability-Heuristiken 1, 8, 10) | 2026-11-04 |
| Zwei Hauptbuttons „Registrieren" und „Anmelden" | Wichtige Aktionen in maximal 2 Klicks (Heuristik 7) | 2026-11-04 |
| Öffentlicher Header und Footer gehören zu diesem Feature, PROJ-3 übernimmt sie später | Erste sichtbare Seite ohne Abhängigkeit zur App-Shell | 2026-11-04 |
| Corporate Design Vorschlag D „Editorial × Fokus" ersetzt das bisherige Design (Look und Aufbau) | Vom Team aus vier Vorschlägen gewählt: Referenzen (Editorial-Headlines, Kacheln) kombiniert mit Vorschlag B, nur DHBW-Rot als Buntfarbe | 2026-11-11 |
| Neuer Aufbau: Hero mit Bild, Zahlen-Kacheln, „Was dich erwartet", „So geht's", Jobs, Alumni-Stories, FAQ, „Dabei sein", Footer – ersetzt „Hero, Nutzen, Studiengänge, FAQ, Footer" | Folgt der Beispielseite von Vorschlag D; zeigt konkreter, was drinnen passiert | 2026-11-11 |
| Studiengang-Bereich entfällt (AC-3 gestrichen) | Vom Team so entschieden; MMK und MPG tauchen in Text, Tags und Zitat auf | 2026-11-11 |
| FAQ bleibt als ausklappbarer Bereich (AC-4) | Usability-Heuristik 10 | 2026-11-11 |
| Keine Mitgliedersuche auf der Startseite | Ohne echte Daten wäre ein Suchfeld irreführend; die Suche kommt mit PROJ-6 | 2026-11-11 |
| Kein Dunkelmodus (AC-10 gestrichen, AC-19 neu) | Briefing verlangt weißen Hintergrund; ein Design statt zwei | 2026-11-11 |
| Demo-Inhalte (Zahlen, Jobs, Zitat, Chat-Vorschau) erlaubt, immer als „Demo" gekennzeichnet | Seite wirkt lebendig, PRD erlaubt Demo-Daten mit Kennzeichnung (ersetzt „Kein Demo-Inhalt" aus design.md) | 2026-11-11 |
| Kein E-Mail-Formular auf der Startseite, „Dabei sein" verlinkt zur Registrierung | Anmeldung und Datenverarbeitung bleiben vollständig in PROJ-2 | 2026-11-11 |
| Header bleibt wie in `docs/app-shell.md` (Logo, Anmelden, Registrieren), keine zusätzlichen Menülinks | Header gehört strukturell zu PROJ-3; Änderungen am Rahmen laufen über `/refine PROJ-3` | 2026-11-11 |
