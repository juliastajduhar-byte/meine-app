# PROJ-4: Mein Profil

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login)

## User Stories
- Als neues Mitglied möchte ich mein Profil mit wenigen Angaben anlegen, damit andere mich finden.
- Als Mitglied möchte ich mein Profil jederzeit ändern.
- Als Mitglied möchte ich selbst bestimmen, was andere sehen, vor allem beim Standort.
- Als Mitglied möchte ich sehen, wie mein Profil für andere aussieht.

## Out of Scope
- Profile anderer ansehen (PROJ-6)
- Lebenslauf-Upload, Verifizierung des Abschlusses
- Genaue Adresse (nur grober Standort)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied loggt sich zum ersten Mal ein, wenn sein Profil leer ist, dann wird es zum Anlegen des Profils geleitet
- [ ] **AC-2** — Angenommen das Formular wird angezeigt, wenn das Mitglied es ausfüllt, dann sind Pflichtfelder markiert (Vorname, Nachname, Studiengang MMK/MPG, Abschlussjahr) und die übrigen freiwillig (Beruf/Firma, Kurzvorstellung, LinkedIn-Link, Interessen)
- [ ] **AC-3** — Angenommen ein Pflichtfeld fehlt oder ist ungültig, wenn das Mitglied speichern will, dann erscheint direkt am Feld eine verständliche Meldung und nichts wird gespeichert
- [ ] **AC-4** — Angenommen das Formular ist gültig, wenn das Mitglied speichert, dann erscheint „Profil gespeichert" und es sieht sein Profil
- [ ] **AC-5** — Angenommen ein Mitglied bearbeitet sein Profil, wenn es „Abbrechen" klickt, dann kehrt es ohne Speichern zurück (bei Änderungen nach Rückfrage)
- [ ] **AC-6** — Angenommen ein Mitglied möchte seinen Standort teilen, wenn es ihn eingibt, dann ist das nur auf Stadtebene möglich, freiwillig, und es kann ihn jederzeit entfernen
- [ ] **AC-7** — Angenommen ein Mitglied legt die Sichtbarkeit fest, wenn es einzelne Felder (Standort, LinkedIn, Firma) als „nicht öffentlich" markiert, dann sehen andere Mitglieder diese Felder nie
- [ ] **AC-8** — Angenommen ein Mitglied will ein fremdes Profil ändern, wenn es das versucht (auch direkt über die Schnittstelle), dann wird es serverseitig abgelehnt
- [ ] **AC-9** — Angenommen ein Mitglied hat ein Profil, wenn es „Vorschau" wählt, dann sieht es sein Profil so, wie andere Mitglieder es sehen
- [ ] **AC-10** — Angenommen Text enthält HTML oder Skripte, wenn er gespeichert und angezeigt wird, dann wird er sicher dargestellt und nicht ausgeführt

## Edge Cases
- **EC-1** — Angenommen das Mitglied speichert zweimal schnell, wenn beide Anfragen ankommen, dann entsteht kein doppeltes Profil
- **EC-2** — Angenommen das Netzwerk fällt beim Speichern aus, wenn das Mitglied speichert, dann sieht es eine Fehlermeldung und seine Eingaben bleiben im Formular
- **EC-3** — Angenommen die Kurzvorstellung ist über dem Limit (500 Zeichen), wenn das Mitglied tippt, dann sieht es einen Zeichenzähler und kann nicht weiter speichern, bis es kürzt
- **EC-4** — Angenommen zwei Tabs bearbeiten dasselbe Profil, wenn beide speichern, dann gewinnt der letzte Stand und beide sehen danach den aktuellen
- **EC-5** — Angenommen das Mitglied hat noch kein Profilfoto, wenn Profil oder Verzeichnis es zeigen, dann erscheint ein Avatar mit Initialen

## Technical Requirements
- Datenschutz: Datensparsamkeit; nicht öffentliche Felder werden nie an andere Mitglieder ausgeliefert (serverseitig und per Row Level Security)

## Open Questions
- [ ] Soll es ein Profilfoto geben (Upload, Speicherung, Löschung)?
- [ ] Liste der Interessen/Themen: freie Eingabe oder feste Auswahl?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Wenige Pflichtfelder | Fehlervermeidung und geringe Hürde (Heuristik 5) | 2026-11-04 |
| Standort nur Stadtebene, freiwillig | Vorgabe aus dem PRD (Datensparsamkeit) | 2026-11-04 |
| Foto-Upload vorerst nicht dabei | Spart Speicher- und Datenschutzaufwand, später per `/refine` | 2026-11-04 |
