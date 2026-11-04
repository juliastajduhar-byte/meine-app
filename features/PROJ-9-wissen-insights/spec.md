# PROJ-9: Wissen & Insights

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login), PROJ-4 (Profil für den Autor)

## User Stories
- Als Mitglied möchte ich Beiträge und Alumni-Stories lesen, damit ich aus Erfahrungen anderer lerne.
- Als Alumni möchte ich mein Wissen als Beitrag teilen.
- Als Mitglied möchte ich Beiträge nach Thema finden.

## Out of Scope
- Kommentare, Likes, Moderationsworkflow
- Bilder-Uploads in Beiträgen
- Öffentlich sichtbare Beiträge (nur für Mitglieder)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet „Wissen & Insights", wenn Beiträge existieren, dann sieht es eine Liste mit Titel, Kurztext, Autor, Thema und Datum
- [ ] **AC-2** — Angenommen ein Mitglied wählt ein Thema oder sucht, wenn es filtert, dann zeigt die Liste nur Treffer, mit Leer-Hinweis bei keinem Treffer
- [ ] **AC-3** — Angenommen ein Mitglied klickt einen Beitrag, wenn er sich öffnet, dann liest es den vollen Text mit Autor und Datum
- [ ] **AC-4** — Angenommen ein Mitglied schreibt einen Beitrag, wenn es Titel, Thema und Text ausfüllt und speichert, dann erscheint der Beitrag mit Bestätigung in der Liste
- [ ] **AC-5** — Angenommen Pflichtfelder fehlen, wenn das Mitglied speichert, dann erscheint direkt am Feld eine Meldung und nichts wird gespeichert
- [ ] **AC-6** — Angenommen ein Mitglied ist Autor, wenn es den Beitrag bearbeitet oder löscht (Löschen nach Rückfrage), dann wird die Änderung gespeichert
- [ ] **AC-7** — Angenommen ein Mitglied ist nicht Autor, wenn es einen fremden Beitrag ändern will (auch direkt über die Schnittstelle), dann wird dies serverseitig abgelehnt
- [ ] **AC-8** — Angenommen ein Besucher ist nicht eingeloggt, wenn er einen Beitrag aufruft, dann wird er zum Login geleitet
- [ ] **AC-9** — Angenommen ein Beitrag wird angezeigt, wenn der Autor sein Konto gelöscht hat, dann ist der Beitrag entfernt oder anonymisiert (Regel aus PROJ-2)

## Edge Cases
- **EC-1** — Angenommen ein Mitglied speichert doppelt, wenn beide Anfragen ankommen, dann entsteht nur ein Beitrag
- **EC-2** — Angenommen ein Beitrag enthält HTML oder Skripte, wenn er angezeigt wird, dann wird er sicher als Text dargestellt
- **EC-3** — Angenommen es gibt noch keine Beiträge, wenn der Bereich geöffnet wird, dann lädt ein Hinweis ein, den ersten Beitrag zu schreiben
- **EC-4** — Angenommen ein sehr langer Beitrag (über 10 000 Zeichen), wenn das Mitglied speichert, dann wird es auf das Limit hingewiesen
- **EC-5** — Angenommen das Netzwerk fällt beim Speichern aus, wenn das Mitglied speichert, dann bleibt der Text im Editor erhalten

## Open Questions
- [ ] Feste Themenliste oder freie Schlagwörter?
- [ ] Dürfen alle Mitglieder schreiben oder nur Alumni?
- [ ] Textformatierung (Überschriften, Listen) in der ersten Version?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Nur lesen und schreiben, ohne Kommentare | Klein halten, kann später per `/refine` wachsen (P2) | 2026-11-04 |
| Nur für eingeloggte Mitglieder | Inhalte bleiben in der Community | 2026-11-04 |
