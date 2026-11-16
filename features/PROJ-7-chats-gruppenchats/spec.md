# PROJ-7: Chats & Gruppenchats

## Dependencies
- Requires: PROJ-4 (Mein Profil) — wird vorher gebaut, damit Chats echte Namen zeigen und die Personensuche funktioniert (2026-11-16)
- Requires: PROJ-3 (Dashboard-Bereich mit Seitenleiste) — Chats unter `/dashboard/chats`, Gruppenchats unter `/dashboard/gruppenchats`
- Einstieg auch aus PROJ-6 („Nachricht schreiben")

## User Stories
- Als Mitglied möchte ich einer Person direkt schreiben, damit ich Kontakte pflegen kann.
- Als Mitglied möchte ich Gruppenchats anlegen, damit sich Jahrgänge oder Interessengruppen austauschen.
- Als Mitglied möchte ich neue Nachrichten sofort sehen und ungelesene erkennen.
- Als Mitglied möchte ich sicher sein, dass nur Teilnehmende meine Nachrichten lesen.
- Als Mitglied möchte ich Gruppen zu Studium, Karriere, Regionen und Interessen finden und ihnen beitreten.
- Als Mitglied möchte ich eine private Gruppe gründen, in die nur kommt, wen ich annehme.

## Out of Scope
- Audio- und Videoanrufe, Dateianhänge (nur Text)
- Ende-zu-Ende-Verschlüsselung (laut PRD nicht Ziel)
- Nachrichten bearbeiten, Reaktionen, Moderationswerkzeuge
- Online-Status, Anruf- und Video-Buttons, Büroklammer für Anhänge (aus dem Wireframe; Datensparsamkeit bzw. PRD-Nicht-Ziele, 2026-11-16)
- Gruppenbilder zum Hochladen und der Reiter „Empfehlungen" (aus dem Wireframe, 2026-11-16)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet „Chats", wenn es Unterhaltungen hat, dann sieht es eine Liste mit Name, letzter Nachricht, Zeit und Ungelesen-Markierung
- [ ] **AC-2** — Angenommen ein Mitglied öffnet einen Chat, wenn Nachrichten existieren, dann sieht es sie chronologisch mit Absender und Zeit, neueste unten
- [ ] **AC-3** — Angenommen ein Mitglied schreibt Text, wenn es senden klickt oder Enter drückt, dann erscheint die Nachricht sofort im Chat
- [ ] **AC-4** — Angenommen eine andere Person schreibt, wenn der Chat geöffnet ist, dann erscheint ihre Nachricht ohne Neuladen
- [ ] **AC-5** — Angenommen ein Mitglied startet einen neuen Chat, wenn es eine Person aus dem Verzeichnis wählt, dann entsteht ein Einzelchat, und existiert er schon, wird er geöffnet statt ein zweiter angelegt
- [ ] **AC-6** — ~~Angenommen ein Mitglied legt eine Gruppe an, wenn es Namen und mindestens 2 weitere Mitglieder wählt, dann entsteht ein Gruppenchat und alle Teilnehmenden sehen ihn~~ _(ersetzt 2026-11-16 durch AC-16: Gruppen werden mit Name, Kategorie und Sichtbarkeit angelegt, Mitglieder treten selbst bei)_
- [ ] **AC-7** — Angenommen ein Mitglied ist Teilnehmer einer Gruppe, wenn es „Gruppe verlassen" wählt, dann sieht es den Chat nicht mehr
- [ ] **AC-8** — Angenommen ein Mitglied ist nicht Teilnehmer eines Chats, wenn es diesen aufruft oder abfragt (auch direkt über die Schnittstelle), dann wird der Zugriff serverseitig abgelehnt
- [ ] **AC-9** — Angenommen eine Nachricht ist leer oder länger als 2000 Zeichen, wenn das Mitglied sendet, dann wird sie nicht gesendet und es erscheint eine verständliche Meldung
- [ ] **AC-10** — Angenommen das Mitglied hat ungelesene Nachrichten, wenn es das Dashboard oder die Navigation sieht, dann ist die Zahl der ungelesenen Chats sichtbar
- [ ] **AC-11** — Angenommen ein Mitglied will jemanden melden oder blockieren, wenn es dies im Chat wählt, dann kann es den Chat stummschalten und die Person melden *(aus der Datenschutz-Prüfung)*
- [ ] **AC-12** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann sind seine Nachrichten entfernt oder anonymisiert (Regel aus PROJ-2) *(aus der Datenschutz-Prüfung)*
- [ ] **AC-13** — Angenommen ein Mitglied öffnet „Chats", wenn die Seite angezeigt wird, dann ist sie zweispaltig: links Überschrift, Suchfeld, Button „Neuer Chat" und die Liste der Unterhaltungen (Bild bzw. Initialen, Name, letzte Nachricht, Zeit); rechts der ausgewählte Chat mit Kopfzeile (Bild, Name), Verlauf (eigene Nachrichten rechts, empfangene links) und unten Eingabefeld mit „Senden"
- [ ] **AC-14** — Angenommen die Bildschirmbreite ist unter `md`, wenn ein Mitglied „Chats" öffnet, dann sieht es zuerst nur die Liste; nach Auswahl nur den Chat mit einem „Zurück"-Button zur Liste
- [ ] **AC-15** — Angenommen ein Mitglied tippt in das Suchfeld der Chats, wenn es einen Namen eingibt, dann findet es bestehende Unterhaltungen und registrierte Mitglieder; ein Klick auf ein Mitglied öffnet den Einzelchat (wie AC-5)
- [ ] **AC-16** — Angenommen ein Mitglied klickt „Neue Gruppe erstellen", wenn es im Dialog Gruppenname (Pflicht, max. 60 Zeichen), Kategorie (Pflicht: Studium, Karriere, Regionen oder Interessen), Sichtbarkeit (offen oder privat) und optional eine Beschreibung (max. 300 Zeichen) angibt und „Erstellen" klickt, dann entsteht die Gruppe, es ist ihr Verwalter und der Gruppenchat öffnet sich; „Abbrechen" schließt ohne Speichern
- [ ] **AC-17** — Angenommen ein Mitglied öffnet „Gruppenchats", wenn Gruppen existieren, dann sieht es Überschrift, Suchfeld, „Neue Gruppe erstellen", die Reiter „Alle Gruppen" und „Meine Gruppen", Kategorie-Filter und ein Raster von Gruppenkarten (auf Desktop drei nebeneinander) mit Kategorie-Fläche und Icon, Name, Schloss bei privaten Gruppen, Mitgliederzahl und einem Button („Beitreten", „Anfragen", „Angefragt" oder „Öffnen")
- [ ] **AC-18** — Angenommen ein Mitglied sucht oder filtert Gruppen, wenn es Begriff, Reiter und Kategorie kombiniert, dann zeigt das Raster nur passende Gruppen; ohne Treffer erscheint ein Leer-Hinweis mit „Filter zurücksetzen"
- [ ] **AC-19** — Angenommen eine Gruppe ist offen, wenn ein Mitglied „Beitreten" klickt, dann ist es sofort Teilnehmer und der Gruppenchat öffnet sich
- [ ] **AC-20** — Angenommen eine Gruppe ist privat, wenn ein Mitglied „Anfragen" klickt, dann sieht der Verwalter die Anfrage und kann sie annehmen oder ablehnen; erst nach dem Annehmen sieht das Mitglied Nachrichten (serverseitig geprüft, wie AC-8)
- [ ] **AC-21** — Angenommen ein Mitglied ist nicht in einer Gruppe, wenn es die Übersicht sieht, dann erfährt es nur Name, Kategorie, Beschreibung und Mitgliederzahl, nicht wer Mitglied ist
- [ ] **AC-22** — Angenommen ein Mitglied ist Verwalter einer Gruppe, wenn es ein anderes Gruppenmitglied „Zum Verwalter machen" wählt, dann ist diese Person ebenfalls Verwalter; alle Verwalter dürfen Anfragen annehmen oder ablehnen und Name, Beschreibung und Kategorie ändern
- [ ] **AC-23** — Angenommen ein Mitglied meldet eine Person im Chat, wenn es einen Grund angibt und absendet, dann wird die Meldung gespeichert, die Moderation (studentische Hilfskraft) bekommt eine Mail mit Grund, gemeldeter Person und Chat, und das Mitglied sieht „Danke, wir schauen uns das an"; die gemeldete Person erfährt nicht, wer gemeldet hat
- [ ] **AC-24** — Angenommen ein Chat besteht, wenn Zeit vergeht, dann bleiben seine Nachrichten gespeichert, solange der Chat besteht; ein Einzelchat wird gelöscht, sobald beide Konten gelöscht sind, eine Gruppe, sobald niemand mehr in ihr ist

## Edge Cases
- **EC-1** — Angenommen das Netzwerk fällt beim Senden aus, wenn das Mitglied sendet, dann steht „Nicht gesendet – erneut versuchen" an der Nachricht und der Text geht nicht verloren
- **EC-2** — Angenommen ein Mitglied klickt doppelt auf Senden, wenn beide Klicks ankommen, dann entsteht nur eine Nachricht
- **EC-3** — Angenommen zwei Personen schreiben gleichzeitig, wenn beide senden, dann erscheinen beide in einer einheitlichen Reihenfolge bei allen
- **EC-4** — Angenommen zwei Mitglieder starten gleichzeitig einen Einzelchat miteinander, wenn beide anlegen, dann entsteht nur ein Chat
- **EC-5** — Angenommen ein Chat hat noch keine Nachrichten, wenn er geöffnet wird, dann erscheint ein Hinweis „Schreib die erste Nachricht"
- **EC-6** — Angenommen die Echtzeitverbindung bricht ab, wenn sie wieder steht, dann werden verpasste Nachrichten nachgeladen
- **EC-7** — Angenommen eine Nachricht enthält HTML oder Skripte, wenn sie angezeigt wird, dann wird sie als Text dargestellt
- **EC-8** — Angenommen der letzte Verwalter verlässt seine Gruppe (oder löscht sein Konto), wenn noch andere Teilnehmer da sind, dann wird das am längsten dabei gewesene Mitglied Verwalter; verlässt die letzte Person die Gruppe, wird sie gelöscht _(neu gefasst 2026-11-16: mehrere Verwalter)_
- **EC-9** — Angenommen ein Gruppenname ist schon vergeben (ohne Groß-/Kleinschreibung), wenn ein Mitglied erstellen will, dann erscheint am Feld „Diesen Namen gibt es schon" und nichts wird angelegt
- **EC-10** — Angenommen ein Mitglied klickt „Anfragen" doppelt, wenn beide Klicks ankommen, dann entsteht nur eine Anfrage
- **EC-11** — Angenommen eine Anfrage wurde abgelehnt, wenn das Mitglied die Gruppe wieder sieht, dann kann es erneut anfragen

## Technical Requirements
- Datenschutz: Private Nachrichten nie öffentlich, nur Teilnehmende lesen sie (Row Level Security)
- Performance: Nachricht erscheint bei Empfängern in unter 2 Sekunden

## Open Questions
- [x] Wie lange werden Nachrichten aufbewahrt (Löschfrist)? → Solange der Chat besteht (AC-24, 2026-11-16)
- [ ] Maximale Gruppengröße? (vorerst keine Grenze)
- [x] Wer darf Gruppen löschen oder umbenennen (nur Verwalter?) und gibt es mehrere Verwalter? → Mehrere Verwalter; alle Verwalter dürfen umbenennen und Anfragen bearbeiten (AC-22, 2026-11-16)
- [x] Wer prüft Meldungen (Moderation ist hier nicht im Umfang)? → Eine (künftige) studentische Hilfskraft bekommt jede Meldung per Mail; Sperren o. Ä. entscheidet sie außerhalb der Plattform (AC-23, 2026-11-16)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Nur Text | Laut PRD keine Anrufe, einfacher Datenschutz | 2026-11-04 |
| Ungelesen-Zähler im Dashboard | Sichtbarkeit des Systemstatus (Heuristik 1) | 2026-11-04 |
| Melden und Stummschalten schon in der ersten Version | Schutz vor Belästigung in einer privaten Community | 2026-11-04 |
| Chats und Gruppen nach Wireframe; gleich echt (Datenbank, Echtzeit), keine Demo-Phase | Vom Team entschieden (2026-11-16) | 2026-11-16 |
| Mein Profil (PROJ-4) wird vor den Chats gebaut | Chats brauchen echte Namen; E-Mail-Adressen sollen nicht sichtbar sein | 2026-11-16 |
| Gruppen sind offen oder privat; privat = Anfrage, der Verwalter bestätigt (AC-16, AC-19, AC-20) | Vom Team gewählt; private Gruppen bleiben auffindbar, ihr Inhalt nicht | 2026-11-16 |
| Gruppen werden über Kategorie und Beitritt gebildet statt durch Einladen beim Anlegen (AC-6 ersetzt) | Wireframe: Gruppen entdecken und beitreten | 2026-11-16 |
| Kein Online-Status, keine Anruf-/Video-Buttons, keine Anhänge | Datensparsamkeit, PRD-Nicht-Ziele | 2026-11-16 |
| Kategorie-Fläche mit Icon statt Gruppenfoto; keine „Empfehlungen" | Kein Upload, keine Bildmoderation | 2026-11-16 |
| Wer in einer Gruppe ist, sehen nur ihre Teilnehmer (AC-21) | Gruppenzugehörigkeit (z. B. Region) verrät etwas über Personen | 2026-11-16 |
| Mehrere Verwalter pro Gruppe (AC-22, EC-8 neu gefasst) | Vom Team gewünscht | 2026-11-16 |
| Meldungen per Mail an eine studentische Hilfskraft, Versand über Brevo (EU) (AC-23) | Vom Team gewählt; Brevo verschickt später auch die Login-Mails | 2026-11-16 |
| Nachrichten bleiben, solange der Chat besteht (AC-24) | Vom Team gewählt | 2026-11-16 |
