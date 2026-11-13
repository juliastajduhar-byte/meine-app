# PROJ-5: Dashboard

## Dependencies
- Requires: PROJ-3 (App-Shell & Navigation)
- Die Vorschauen füllen sich mit PROJ-7 (Nachrichten) und PROJ-9 (Alumni-Stories, Beiträge); bis dahin Leer-Hinweise
- Einstiege zu PROJ-6, PROJ-7, PROJ-9 und PROJ-4 (die Jobbörse, PROJ-8, ist gestrichen)

## User Stories
- Als Mitglied möchte ich nach dem Login einen Überblick sehen, damit ich schnell zu dem komme, was ich suche.
- Als Mitglied möchte ich sehen, ob es Neues für mich gibt (Nachrichten, Alumni-Stories, Beiträge).
- Als Mitglied möchte ich mit einem Klick in Networking und Wissen & Insights springen.

## Out of Scope
- Eigene Inhalte der Bereiche (PROJ-6 bis PROJ-9)
- Anpassbares Dashboard, Statistiken, Benachrichtigungs-Einstellungen

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied ist eingeloggt, wenn es das Dashboard öffnet, dann sieht es eine Begrüßung mit seinem Vornamen
- [ ] **AC-2** — Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann bietet es Einstiegs-Karten für Networking (Mitgliederverzeichnis, Chats), Wissen & Insights und Mein Profil, jeweils mit Beschriftung _(neu gefasst 2026-11-13: Jobbörse gestrichen)_
- [ ] **AC-3** — Angenommen ein Mitglied klickt auf eine Einstiegs-Karte, wenn der Klick erfolgt, dann gelangt es direkt zum Bereich (maximal 2 Klicks von der Startseite)
- [ ] **AC-4** — Angenommen es gibt neue Inhalte, wenn das Dashboard lädt, dann zeigt es kleine, kompakte Vorschauen auf neue Nachrichten und die neuesten Alumni-Stories bzw. Beiträge (je bis zu 3) – ohne eigenen, großen Story-Abschnitt _(neu gefasst 2026-11-13)_
- [ ] **AC-5** — Angenommen ein Bereich hat noch keine Inhalte oder ist noch nicht gebaut, wenn das Dashboard angezeigt wird, dann steht in seiner Vorschau ein freundlicher Leer-Hinweis mit Weg zur ersten Aktion, keine Demo-Inhalte _(neu gefasst 2026-11-13)_
- [ ] **AC-6** — Angenommen das Profil ist unvollständig, wenn das Dashboard geöffnet wird, dann erinnert ein Hinweis daran, das Profil zu vervollständigen
- [ ] **AC-7** — Angenommen Daten laden noch oder das Laden schlägt fehl, wenn das Dashboard angezeigt wird, dann sieht das Mitglied Skeletons bzw. eine Fehlermeldung mit „Erneut versuchen", ohne dass die ganze Seite ausfällt
- [ ] **AC-8** — Angenommen ein Besucher ist nicht eingeloggt, wenn er das Dashboard aufruft, dann wird er zum Login geleitet

- [ ] **AC-9** — Angenommen ein Mitglied meldet sich an oder bestätigt seine E-Mail-Adresse, wenn es nicht von einer bestimmten Seite kam, dann landet es auf dem Dashboard; das Logo im Header führt ebenfalls dorthin
## Edge Cases
- **EC-1** — Angenommen eine Vorschau (z. B. Nachrichten) lädt nicht, wenn die anderen laden, dann fällt nur diese Vorschau aus
- **EC-2** — Angenommen der Vorname ist leer, wenn die Begrüßung entsteht, dann steht dort „Hallo!" ohne Namen
- **EC-3** — Angenommen es gibt sehr viele ungelesene Chats, wenn die Zahl angezeigt wird, dann steht „99+"

## Open Questions
- [x] Sollen die Vorschauen anfangs Demo-Daten zeigen? → Nein, Leer-Hinweise, bis die Bereiche gebaut sind (2026-11-13)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Karten + kurze Vorschauen statt Statistiken | Klarer Nutzen, wenig Text (Heuristik 8) | 2026-11-04 |
| Networking-Unterseiten über das Dashboard erreichbar | Vorgabe des Teams | 2026-11-04 |
| Dashboard ist die Startseite nach dem Login (AC-9) | UX: Knotenpunkt für alle Bereiche, Mitglieder und Chats sind nur von hier erreichbar | 2026-11-13 |
| Alumni-Stories und neue Nachrichten nur als kleine Vorschau, kein eigener Abschnitt (AC-4 neu gefasst) | Vom Team so gewünscht; das Dashboard bleibt knapp | 2026-11-13 |
| Keine Demo-Inhalte, Leer-Hinweise bis die Bereiche gebaut sind (AC-5 neu gefasst) | Ehrlich, kein späterer Austausch nötig | 2026-11-13 |
| Keine Jobbörse: keine Einstiegs-Karte und keine Vorschau (AC-2 neu gefasst) | Die Jobbörse ist aus dem ganzen Produkt gestrichen (PROJ-8) | 2026-11-13 |
