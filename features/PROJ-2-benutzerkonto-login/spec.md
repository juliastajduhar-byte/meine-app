# PROJ-2: Benutzerkonto & Login

## Dependencies
- Keine (Grundlage für PROJ-3 bis PROJ-9)

## User Stories
- Als Studi oder Alumni möchte ich mich mit meiner E-Mail-Adresse registrieren und per Link bestätigen, damit ich Mitglied werde.
- Als Mitglied möchte ich mich per E-Mail-Link anmelden, damit ich kein Passwort merken muss.
- Als Mitglied möchte ich mich abmelden können, damit niemand sonst auf mein Konto zugreift.
- Als Mitglied möchte ich sicher sein, dass nur ich meine Daten ändern kann.
- Als Mitglied möchte ich mein Konto mit allen Daten löschen können.

## Out of Scope
- Passwort-Anmeldung und Anmeldung über Fremdkonten (Google, LinkedIn)
- Rollen (Admin, Moderation)
- Profilpflege (PROJ-4)
- Prüfung der Hochschulzugehörigkeit

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher gibt eine gültige E-Mail-Adresse ein, wenn er „Link senden" klickt, dann erhält er eine Bestätigung auf der Seite und eine E-Mail mit Anmeldelink
- [ ] **AC-2** — Angenommen ein Besucher öffnet den Link aus der E-Mail, wenn der Link gültig ist, dann ist er eingeloggt und sein Profil-Grundeintrag existiert
- [ ] **AC-3** — Angenommen ein Besucher gibt eine ungültige E-Mail-Adresse ein, wenn er tippt oder absendet, dann erscheint „Bitte gib eine gültige E-Mail-Adresse ein"
- [ ] **AC-4** — Angenommen ein Link ist abgelaufen oder bereits benutzt, wenn er geöffnet wird, dann sieht der Nutzer eine verständliche Meldung und kann einen neuen Link anfordern
- [ ] **AC-5** — Angenommen ein Mitglied ist eingeloggt, wenn es „Abmelden" klickt, dann ist die Sitzung beendet und geschützte Seiten leiten zum Login
- [ ] **AC-6** — Angenommen ein Besucher ist nicht eingeloggt, wenn er eine geschützte Seite aufruft, dann wird er zum Login geleitet und kommt nach dem Login zur gewünschten Seite
- [ ] **AC-7** — Angenommen ein Mitglied ist eingeloggt, wenn es Daten eines anderen Mitglieds ändern oder nicht freigegebene Felder lesen will (auch direkt über die Schnittstelle), dann wird dies serverseitig abgelehnt
- [ ] **AC-8** — Angenommen für dieselbe E-Mail-Adresse gab es 5 Link-Anfragen innerhalb von 15 Minuten, wenn eine weitere erfolgt, dann wird sie abgelehnt und der Nutzer sieht, dass er es in 15 Minuten erneut versuchen kann
- [ ] **AC-9** — Angenommen von derselben Adresse (IP) kommen mehr als 20 Anfragen pro Stunde, wenn eine weitere erfolgt, dann wird sie abgelehnt
- [ ] **AC-10** — Angenommen eine Anfrage wird gestellt, wenn die Antwort angezeigt wird, dann ist sie für bekannte und unbekannte E-Mail-Adressen identisch („Wenn die Adresse passt, haben wir dir einen Link geschickt")
- [ ] **AC-11** — Angenommen ein Skript ruft das Formular massenhaft auf, wenn es Anfragen sendet, dann verhindert ein CAPTCHA die automatische Nutzung
- [ ] **AC-12** — Angenommen das Formular wird abgeschickt, wenn es sendet, dann geschieht dies per POST und die E-Mail-Adresse steht nie in der URL
- [ ] **AC-13** — Angenommen ein Mitglied ist eingeloggt, wenn es „Konto löschen" wählt und bestätigt, dann sind Konto, Profil und alle seine Daten innerhalb von 30 Tagen gelöscht und es wird abgemeldet *(aus der Datenschutz-Prüfung)*
- [ ] **AC-14** — Angenommen ein Mitglied ist eingeloggt, wenn es „Meine Daten herunterladen" wählt, dann erhält es seine gespeicherten Daten in maschinenlesbarer Form *(aus der Datenschutz-Prüfung)*
- [ ] **AC-15** — Angenommen ein Besucher registriert sich, wenn er das Formular sieht, dann steht dort ein Hinweis auf die Datenschutzerklärung, und er muss die Nutzungsbedingungen bestätigen *(aus der Datenschutz-Prüfung)*

## Edge Cases
- **EC-1** — Angenommen ein Nutzer fordert zweimal schnell einen Link an, wenn beide Mails ankommen, dann ist nur der neueste Link gültig
- **EC-2** — Angenommen der Link wird auf einem anderen Gerät als dem angefragten geöffnet, wenn er geklickt wird, dann wird dort die Sitzung gestartet
- **EC-3** — Angenommen der Mailversand schlägt fehl oder das Netzwerk fällt aus, wenn der Nutzer absendet, dann sieht er eine verständliche Fehlermeldung und kann es erneut versuchen
- **EC-4** — Angenommen ein Nutzer klickt doppelt auf „Link senden", wenn beide Klicks ankommen, dann wird nur eine Mail verschickt
- **EC-5** — Angenommen ein Mitglied löscht sein Konto, wenn es Chats und Beiträge hatte, dann werden seine Nachrichten und Beiträge entfernt oder anonymisiert (genaue Regel in `/architecture`)
- **EC-6** — Angenommen die Sitzung läuft ab, wenn das Mitglied eine Aktion ausführt, dann wird es zum Login geleitet, ohne dass eingegebene Daten ohne Hinweis verloren gehen

## Technical Requirements
- Security: Zugriff wird in jedem Request und zusätzlich in der Datenbank geprüft (Row Level Security)
- Datenschutz: GDPR; Daten in der EU (Frankfurt); E-Mail-Versand über einen EU-konformen Dienst

## Open Questions
- [ ] Soll die Registrierung auf bestimmte E-Mail-Domains (z. B. `@dhbw-mannheim.de`) beschränkt werden, oder kann jeder mit gültiger Adresse beitreten?
- [ ] Welche Regel gilt für Nachrichten gelöschter Konten (löschen oder anonymisieren)?
- [ ] Texte für Nutzungsbedingungen und Datenschutzerklärung (rechtlich zu klären)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Anmeldung nur per E-Mail-Link | So im PRD festgelegt, kein Passwort nötig | 2026-11-04 |
| 5 Versuche / 15 Minuten pro E-Mail, 20 pro Stunde pro IP | Standardwerte gegen automatisiertes Raten, Zahlen zu bestätigen | 2026-11-04 |
| AC-8 bis AC-12 sind Missbrauchsschutz, AC-13 bis AC-15 kommen aus dem Datenschutz | Gehören zu einem fertigen Login und sind nicht optional | 2026-11-04 |
