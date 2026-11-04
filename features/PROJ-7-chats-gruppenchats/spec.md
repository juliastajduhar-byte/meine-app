# PROJ-7: Chats & Gruppenchats

## Dependencies
- Requires: PROJ-4 (Mein Profil), PROJ-5 (Dashboard) — Unterseite des Dashboards
- Einstieg auch aus PROJ-6

## User Stories
- Als Mitglied möchte ich einer Person direkt schreiben, damit ich Kontakte pflegen kann.
- Als Mitglied möchte ich Gruppenchats anlegen, damit sich Jahrgänge oder Interessengruppen austauschen.
- Als Mitglied möchte ich neue Nachrichten sofort sehen und ungelesene erkennen.
- Als Mitglied möchte ich sicher sein, dass nur Teilnehmende meine Nachrichten lesen.

## Out of Scope
- Audio- und Videoanrufe, Dateianhänge (nur Text)
- Ende-zu-Ende-Verschlüsselung (laut PRD nicht Ziel)
- Nachrichten bearbeiten, Reaktionen, Moderationswerkzeuge

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet „Chats", wenn es Unterhaltungen hat, dann sieht es eine Liste mit Name, letzter Nachricht, Zeit und Ungelesen-Markierung
- [ ] **AC-2** — Angenommen ein Mitglied öffnet einen Chat, wenn Nachrichten existieren, dann sieht es sie chronologisch mit Absender und Zeit, neueste unten
- [ ] **AC-3** — Angenommen ein Mitglied schreibt Text, wenn es senden klickt oder Enter drückt, dann erscheint die Nachricht sofort im Chat
- [ ] **AC-4** — Angenommen eine andere Person schreibt, wenn der Chat geöffnet ist, dann erscheint ihre Nachricht ohne Neuladen
- [ ] **AC-5** — Angenommen ein Mitglied startet einen neuen Chat, wenn es eine Person aus dem Verzeichnis wählt, dann entsteht ein Einzelchat, und existiert er schon, wird er geöffnet statt ein zweiter angelegt
- [ ] **AC-6** — Angenommen ein Mitglied legt eine Gruppe an, wenn es Namen und mindestens 2 weitere Mitglieder wählt, dann entsteht ein Gruppenchat und alle Teilnehmenden sehen ihn
- [ ] **AC-7** — Angenommen ein Mitglied ist Teilnehmer einer Gruppe, wenn es „Gruppe verlassen" wählt, dann sieht es den Chat nicht mehr
- [ ] **AC-8** — Angenommen ein Mitglied ist nicht Teilnehmer eines Chats, wenn es diesen aufruft oder abfragt (auch direkt über die Schnittstelle), dann wird der Zugriff serverseitig abgelehnt
- [ ] **AC-9** — Angenommen eine Nachricht ist leer oder länger als 2000 Zeichen, wenn das Mitglied sendet, dann wird sie nicht gesendet und es erscheint eine verständliche Meldung
- [ ] **AC-10** — Angenommen das Mitglied hat ungelesene Nachrichten, wenn es das Dashboard oder die Navigation sieht, dann ist die Zahl der ungelesenen Chats sichtbar
- [ ] **AC-11** — Angenommen ein Mitglied will jemanden melden oder blockieren, wenn es dies im Chat wählt, dann kann es den Chat stummschalten und die Person melden *(aus der Datenschutz-Prüfung)*
- [ ] **AC-12** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann sind seine Nachrichten entfernt oder anonymisiert (Regel aus PROJ-2) *(aus der Datenschutz-Prüfung)*

## Edge Cases
- **EC-1** — Angenommen das Netzwerk fällt beim Senden aus, wenn das Mitglied sendet, dann steht „Nicht gesendet – erneut versuchen" an der Nachricht und der Text geht nicht verloren
- **EC-2** — Angenommen ein Mitglied klickt doppelt auf Senden, wenn beide Klicks ankommen, dann entsteht nur eine Nachricht
- **EC-3** — Angenommen zwei Personen schreiben gleichzeitig, wenn beide senden, dann erscheinen beide in einer einheitlichen Reihenfolge bei allen
- **EC-4** — Angenommen zwei Mitglieder starten gleichzeitig einen Einzelchat miteinander, wenn beide anlegen, dann entsteht nur ein Chat
- **EC-5** — Angenommen ein Chat hat noch keine Nachrichten, wenn er geöffnet wird, dann erscheint ein Hinweis „Schreib die erste Nachricht"
- **EC-6** — Angenommen die Echtzeitverbindung bricht ab, wenn sie wieder steht, dann werden verpasste Nachrichten nachgeladen
- **EC-7** — Angenommen eine Nachricht enthält HTML oder Skripte, wenn sie angezeigt wird, dann wird sie als Text dargestellt

## Technical Requirements
- Datenschutz: Private Nachrichten nie öffentlich, nur Teilnehmende lesen sie (Row Level Security)
- Performance: Nachricht erscheint bei Empfängern in unter 2 Sekunden

## Open Questions
- [ ] Wie lange werden Nachrichten aufbewahrt (Löschfrist)?
- [ ] Maximale Gruppengröße?
- [ ] Wer prüft Meldungen (Moderation ist hier nicht im Umfang)?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Nur Text | Laut PRD keine Anrufe, einfacher Datenschutz | 2026-11-04 |
| Ungelesen-Zähler im Dashboard | Sichtbarkeit des Systemstatus (Heuristik 1) | 2026-11-04 |
| Melden und Stummschalten schon in der ersten Version | Schutz vor Belästigung in einer privaten Community | 2026-11-04 |
