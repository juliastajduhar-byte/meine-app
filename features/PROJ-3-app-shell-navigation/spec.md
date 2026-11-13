# PROJ-3: App-Shell & Navigation

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login) — für den Anmeldestatus
- Übernimmt Header und Footer aus PROJ-1

## User Stories
- Als Mitglied möchte ich in einer Navigation sehen, wo ich bin und wohin ich kann, damit ich mich nicht verlaufe.
- Als Mitglied am Smartphone möchte ich die Navigation in einem Menü öffnen können.
- Als Mitglied möchte ich von jeder Seite mit einem Klick zur Startseite bzw. zum Dashboard zurück.
- Als Besucher möchte ich Anmelden und Registrieren immer im Kopf sehen.

## Out of Scope
- Inhalte der einzelnen Bereiche (PROJ-4 bis PROJ-9)
- Benachrichtigungen im Header
- Rollenabhängige Navigation

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher ist ausgeloggt, wenn eine Seite angezeigt wird, dann zeigt der Header Logo, „Anmelden" und „Registrieren"
- [ ] **AC-2** — Angenommen ein Mitglied ist eingeloggt, wenn eine Seite angezeigt wird, dann zeigt der Header Logo, die Hauptnavigation (Dashboard, Mein Profil, Wissen & Insights) und ein Profilmenü mit „Mein Konto" und „Abmelden" _(neu gefasst 2026-11-13)_
- [ ] **AC-3** — Angenommen ein Mitglied ist auf einer Seite, wenn die Navigation angezeigt wird, dann ist der aktuelle Bereich sichtbar markiert und per Screenreader als aktuelle Seite gekennzeichnet
- [ ] **AC-4** — Angenommen ein Nutzer klickt auf das Logo, wenn er ausgeloggt ist, dann kommt er zur Startseite, wenn er eingeloggt ist, zum Dashboard
- [ ] **AC-5** — Angenommen die Bildschirmbreite ist unter `md`, wenn die Seite angezeigt wird, dann ist die Navigation hinter einem beschrifteten „Menü"-Button, der eine Schublade öffnet und per Tastatur schließbar ist
- [ ] **AC-6** — Angenommen ein Besucher ist ausgeloggt, wenn er eine geschützte Seite aufruft, dann wird er zum Login geleitet
- [ ] **AC-7** — Angenommen ein Mitglied meldet sich ab, wenn es „Abmelden" klickt, dann kommt es zur Startseite und sieht eine Bestätigung
- [ ] **AC-8** — Angenommen eine beliebige Seite wird angezeigt, wenn der Nutzer nach unten schaut, dann enthält der Footer Kontakt, FAQ, Impressum und Datenschutz
- [ ] **AC-9** — Angenommen ein Feature lädt Daten, wenn es lädt, leer ist oder fehlschlägt, dann nutzt es das gemeinsame Seitenmuster (Skeleton, Leer-Hinweis, Fehlermeldung mit „Erneut versuchen")
- [ ] **AC-10** — Angenommen ein Nutzer bedient nur die Tastatur, wenn er die Seite lädt, dann gibt es einen „Zum Inhalt springen"-Link und alle Navigationselemente haben sichtbaren Fokus

## Edge Cases
- **EC-1** — Angenommen der Anmeldestatus ist beim Laden noch unklar, wenn der Header gerendert wird, dann springt er nicht zwischen ausgeloggt und eingeloggt, sondern zeigt kurz einen neutralen Platzhalter
- **EC-2** — Angenommen der Profilname ist sehr lang, wenn er im Header steht, dann wird er gekürzt, ohne das Layout zu brechen
- **EC-3** — Angenommen die Sitzung läuft in einem zweiten Tab ab, wenn der Nutzer dort navigiert, dann wird er zum Login geleitet

## Open Questions
- [x] Reihenfolge und Beschriftung der Navigationspunkte final bestätigen → Dashboard · Mein Profil · Wissen & Insights; Jobbörse nicht in der Navigation, erreichbar über das Dashboard (2026-11-13)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Obere Navigation statt Seitenleiste | Wenige Hauptbereiche, mobil einfacher | 2026-11-04 |
| Networking (Verzeichnis, Chats) erreichbar über das Dashboard | Sie sind Unterseiten des Dashboards (Vorgabe) | 2026-11-04 |
| Hauptnavigation: Dashboard · Mein Profil · Wissen & Insights, ohne Jobbörse (AC-2 neu gefasst) | Vom Team so entschieden; Jobbörse, Mitglieder und Chats erreicht man über das Dashboard | 2026-11-13 |
| Profilmenü enthält „Mein Konto" (Daten, Löschen) und „Abmelden" | Konto-Seite aus PROJ-2 braucht einen festen Platz in der Shell | 2026-11-13 |
