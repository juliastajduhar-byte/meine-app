# PROJ-1: Öffentliche Startseite

## Dependencies
- Keine. Die Buttons „Registrieren" und „Anmelden" führen zu PROJ-2 (bis dahin zu einer Platzhalterseite).

## User Stories
- Als Besucher möchte ich sofort verstehen, was das Alumni-Netzwerk bringt, damit ich entscheide, ob ich mitmache.
- Als aktueller Studi (MMK/MPG) möchte ich sehen, was mir das Netzwerk für Kontakte, Praktika und Berufseinstieg bringt.
- Als Alumni möchte ich schnell sehen, welchen Nutzen das Portal für Austausch, Kooperationen und Karriere hat.
- Als Besucher möchte ich mich mit einem Klick registrieren oder anmelden können.
- Als Besucher möchte ich Antworten auf typische Fragen und einen Kontakt-Link finden.

## Out of Scope
- Echte Mitgliederdaten, Live-Zahlen oder Jobs auf der Startseite (statische Inhalte)
- Registrierung und Login selbst (PROJ-2)
- Navigation für eingeloggte Mitglieder (PROJ-3)
- Mehrsprachigkeit (laut PRD nur Deutsch)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher öffnet die Startseite, wenn die Seite lädt, dann sieht er ohne Scrollen eine Überschrift mit der Leitidee, einen kurzen Erklärtext sowie die Buttons „Jetzt registrieren" und „Anmelden"
- [ ] **AC-2** — Angenommen ein Besucher scrollt, wenn er den Nutzen-Bereich erreicht, dann sieht er drei bis vier Karten (Menschen finden, Jobs entdecken, Wissen austauschen, Community) mit je Titel und einem Satz
- [ ] **AC-3** — Angenommen ein Besucher scrollt weiter, wenn er den Studiengang-Bereich erreicht, dann sieht er MMK und MPG mit je einer kurzen Beschreibung
- [ ] **AC-4** — Angenommen ein Besucher scrollt zum FAQ, wenn er eine Frage anklickt, dann klappt die Antwort auf, und ein erneuter Klick klappt sie wieder zu
- [ ] **AC-5** — Angenommen ein Besucher ist auf einer beliebigen Stelle der Seite, wenn er auf das Logo oben links klickt, dann gelangt er zur Startseite
- [ ] **AC-6** — Angenommen ein Besucher ist am Seitenende, wenn er den Footer sieht, dann enthält dieser Links zu Kontakt, Impressum und Datenschutz
- [ ] **AC-7** — Angenommen ein Besucher klickt „Jetzt registrieren" oder „Anmelden", wenn der Klick erfolgt, dann gelangt er mit einem Klick zur jeweiligen Seite
- [ ] **AC-8** — Angenommen die Seite wird auf einem Smartphone (ab 360 px Breite) geöffnet, wenn sie angezeigt wird, dann gibt es keinen horizontalen Scroll und alle Inhalte sind lesbar und bedienbar
- [ ] **AC-9** — Angenommen ein Nutzer bedient die Seite nur mit der Tastatur, wenn er mit Tab navigiert, dann hat jedes interaktive Element einen sichtbaren Fokus, und die Reihenfolge folgt der visuellen Reihenfolge
- [ ] **AC-10** — Angenommen die Systemeinstellung ist Dunkelmodus, wenn die Seite lädt, dann erscheint sie im dunklen Design mit ausreichendem Kontrast (mindestens 4,5:1)
- [ ] **AC-11** — Angenommen die Seite wird von Screenreadern gelesen, wenn Überschriften, Bilder und Buttons ausgelesen werden, dann sind Überschriften hierarchisch, Bilder haben Alt-Texte und Buttons verständliche Beschriftungen
- [ ] **AC-12** — Angenommen die Startseite zeigt Beispielinhalte (z. B. Zitate), wenn sie erfundene Daten enthält, dann sind diese sichtbar als „Demo" gekennzeichnet

## Edge Cases
- **EC-1** — Angenommen JavaScript ist deaktiviert, wenn die Seite geöffnet wird, dann bleiben alle Texte lesbar und die Links funktionieren (das FAQ darf offen dargestellt sein)
- **EC-2** — Angenommen die Seite wird auf sehr breiten Bildschirmen (über 1920 px) geöffnet, wenn sie angezeigt wird, dann bleibt der Inhalt auf eine lesbare Breite begrenzt und zentriert
- **EC-3** — Angenommen ein Bild lädt nicht, wenn die Seite angezeigt wird, dann bleibt das Layout stabil und der Alt-Text ist sichtbar
- **EC-4** — Angenommen ein eingeloggtes Mitglied öffnet die Startseite, wenn die Seite lädt, dann sieht es sie wie ein Besucher, ergänzt um einen Link zum Dashboard statt „Registrieren"/„Anmelden" (sobald PROJ-2 existiert)

## Technical Requirements
- Performance: schnelle Ladezeit, statisch erzeugbar
- Barrierefreiheit: BFSG/WCAG, semantisches HTML
- Browser: aktuelle Versionen von Chrome, Firefox, Safari, Edge
- Datenschutz: Die Seite verarbeitet keine personenbezogenen Daten und setzt keine Tracking-Cookies. Es ist keine Einwilligungsabfrage nötig.

## Open Questions
- [ ] Endgültiger Text für Impressum, Datenschutz und Kontakt-Adresse (rechtlich zu klären)
- [ ] Logo und Bildmaterial: bis dahin ein Platzhalter-Logo (Text)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Statische Inhalte, keine Live-Daten | Seite bleibt schnell, braucht weder Login noch Datenbank | 2026-11-04 |
| Aufbau: Hero, Nutzen, Studiengänge, FAQ, Footer | Beantwortet auf einen Blick, was das Netzwerk bringt (Usability-Heuristiken 1, 8, 10) | 2026-11-04 |
| Zwei Hauptbuttons „Registrieren" und „Anmelden" | Wichtige Aktionen in maximal 2 Klicks (Heuristik 7) | 2026-11-04 |
| Öffentlicher Header und Footer gehören zu diesem Feature, PROJ-3 übernimmt sie später | Erste sichtbare Seite ohne Abhängigkeit zur App-Shell | 2026-11-04 |
