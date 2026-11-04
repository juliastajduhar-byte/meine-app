# PROJ-6: Mitgliederverzeichnis mit Karte

## Dependencies
- Requires: PROJ-4 (Mein Profil), PROJ-5 (Dashboard) — Unterseite des Dashboards
- Kontaktieren führt zu PROJ-7

## User Stories
- Als Mitglied möchte ich andere Mitglieder suchen und filtern (Studiengang, Jahrgang, Beruf, Ort), damit ich passende Kontakte finde.
- Als Mitglied möchte ich Mitglieder auf einer Karte sehen, um Leute in meiner Nähe zu finden.
- Als Mitglied möchte ich ein Profil ansehen und direkt eine Nachricht schreiben.

## Out of Scope
- Chat selbst (PROJ-7)
- Genaue Standorte, nur grobe Stadtebene
- Kontaktanfragen/Freundschaften

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet das Verzeichnis, wenn Profile existieren, dann sieht es eine Liste mit Karten (Name, Studiengang, Jahrgang, Beruf)
- [ ] **AC-2** — Angenommen ein Mitglied tippt in die Suche, wenn es einen Namen oder Begriff eingibt, dann filtert die Liste passend
- [ ] **AC-3** — Angenommen ein Mitglied wählt Filter (Studiengang, Abschlussjahr, Ort), wenn es sie anwendet, dann zeigt die Liste nur Treffer, und aktive Filter sind sichtbar und einzeln entfernbar
- [ ] **AC-4** — Angenommen es gibt keine Treffer, wenn gesucht oder gefiltert wird, dann erscheint ein Leer-Hinweis mit „Filter zurücksetzen"
- [ ] **AC-5** — Angenommen ein Mitglied wechselt auf „Karte", wenn Profile mit freigegebenem Standort existieren, dann sieht es Markierungen auf Stadtebene, nie genaue Adressen
- [ ] **AC-6** — Angenommen ein Mitglied klickt auf eine Karte oder Markierung, wenn das Profil geöffnet wird, dann sieht es nur die freigegebenen Felder
- [ ] **AC-7** — Angenommen ein Mitglied sieht ein fremdes Profil, wenn es „Nachricht schreiben" klickt, dann öffnet sich der Chat mit dieser Person (PROJ-7)
- [ ] **AC-8** — Angenommen ein Mitglied hat Standort oder Felder auf „nicht öffentlich" gestellt, wenn andere das Verzeichnis nutzen, dann tauchen diese Daten nirgends auf, auch nicht in Karte oder Suche
- [ ] **AC-9** — Angenommen die Liste ist lang, wenn das Mitglied scrollt oder blättert, dann werden Profile seitenweise geladen (z. B. 20 pro Seite)
- [ ] **AC-10** — Angenommen ein Besucher ist nicht eingeloggt, wenn er das Verzeichnis aufruft, dann wird er zum Login geleitet
- [ ] **AC-11** — Angenommen die Karte nutzt einen externen Kartendienst, wenn sie geladen wird, dann geschieht dies erst nach einer Zustimmung des Mitglieds *(aus der Datenschutz-Prüfung)*

## Edge Cases
- **EC-1** — Angenommen noch niemand hat einen Standort geteilt, wenn die Karte geöffnet wird, dann steht dort ein Hinweis statt einer leeren Karte
- **EC-2** — Angenommen viele Mitglieder wohnen in derselben Stadt, wenn die Karte zeigt, dann werden Markierungen zu einer Zahl gruppiert
- **EC-3** — Angenommen ein Mitglied schreibt sich selbst, wenn es sein eigenes Profil sieht, dann gibt es keinen „Nachricht schreiben"-Button
- **EC-4** — Angenommen die Karte oder Suche lädt nicht, wenn ein Fehler auftritt, dann bleibt die Liste nutzbar und es erscheint eine Meldung

## Technical Requirements
- Datenschutz: Sichtbarkeit wird serverseitig und per Row Level Security erzwungen
- Barrierefreiheit: Karte hat eine gleichwertige Listenansicht

## Open Questions
- [ ] Welcher Kartendienst (EU-konform, kostenlos) kommt zum Einsatz? Entscheidung in `/architecture`
- [ ] Sollen sich Mitglieder per Profileinstellung ganz aus dem Verzeichnis ausblenden können?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Standort nur auf Stadtebene | Datensparsamkeit (PRD) | 2026-11-04 |
| Karte gleichwertig mit Liste | Barrierefreiheit und Fallback bei Kartenausfall | 2026-11-04 |
