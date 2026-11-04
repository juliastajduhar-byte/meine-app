# PROJ-5: Dashboard

## Dependencies
- Requires: PROJ-3 (App-Shell & Navigation)
- Einstiege zu PROJ-6, PROJ-7, PROJ-8, PROJ-9 und PROJ-4

## User Stories
- Als Mitglied möchte ich nach dem Login einen Überblick sehen, damit ich schnell zu dem komme, was ich suche.
- Als Mitglied möchte ich sehen, ob es Neues für mich gibt (Nachrichten, Jobs, Beiträge).
- Als Mitglied möchte ich mit einem Klick in Networking, Jobbörse und Wissen & Insights springen.

## Out of Scope
- Eigene Inhalte der Bereiche (PROJ-6 bis PROJ-9)
- Anpassbares Dashboard, Statistiken, Benachrichtigungs-Einstellungen

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied ist eingeloggt, wenn es das Dashboard öffnet, dann sieht es eine Begrüßung mit seinem Vornamen
- [ ] **AC-2** — Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann bietet es Einstiegs-Karten für Networking (Mitgliederverzeichnis, Chats), Jobbörse, Wissen & Insights und Mein Profil, jeweils mit Beschriftung
- [ ] **AC-3** — Angenommen ein Mitglied klickt auf eine Einstiegs-Karte, wenn der Klick erfolgt, dann gelangt es direkt zum Bereich (maximal 2 Klicks von der Startseite)
- [ ] **AC-4** — Angenommen es gibt neue Inhalte, wenn das Dashboard lädt, dann zeigt es kurze Vorschauen: ungelesene Chats, neueste Jobs, neueste Beiträge (je bis zu 3)
- [ ] **AC-5** — Angenommen ein Bereich hat noch keine Inhalte, wenn das Dashboard angezeigt wird, dann steht dort ein freundlicher Leer-Hinweis mit Weg zur ersten Aktion
- [ ] **AC-6** — Angenommen das Profil ist unvollständig, wenn das Dashboard geöffnet wird, dann erinnert ein Hinweis daran, das Profil zu vervollständigen
- [ ] **AC-7** — Angenommen Daten laden noch oder das Laden schlägt fehl, wenn das Dashboard angezeigt wird, dann sieht das Mitglied Skeletons bzw. eine Fehlermeldung mit „Erneut versuchen", ohne dass die ganze Seite ausfällt
- [ ] **AC-8** — Angenommen ein Besucher ist nicht eingeloggt, wenn er das Dashboard aufruft, dann wird er zum Login geleitet

## Edge Cases
- **EC-1** — Angenommen eine Vorschau (z. B. Jobs) lädt nicht, wenn die anderen laden, dann fällt nur diese Vorschau aus
- **EC-2** — Angenommen der Vorname ist leer, wenn die Begrüßung entsteht, dann steht dort „Hallo!" ohne Namen
- **EC-3** — Angenommen es gibt sehr viele ungelesene Chats, wenn die Zahl angezeigt wird, dann steht „99+"

## Open Questions
- [ ] Sollen die Vorschauen anfangs Demo-Daten zeigen (laut PRD erlaubt, gekennzeichnet)?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Karten + kurze Vorschauen statt Statistiken | Klarer Nutzen, wenig Text (Heuristik 8) | 2026-11-04 |
| Networking-Unterseiten über das Dashboard erreichbar | Vorgabe des Teams | 2026-11-04 |
