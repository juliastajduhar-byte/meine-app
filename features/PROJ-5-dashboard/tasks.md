# PROJ-5 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. Neu gefasst am 2026-11-13 nach dem Wireframe; die erste Fassung (T1–T10) steht unten als abgelöst.
> `[P]` = parallel: Die Dateien der Aufgabe überschneiden sich mit keiner anderen `[P]`-Aufgabe derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).
> Voraussetzung: PROJ-3 Level 7 und 8 (Dashboard-Layout mit Seitenleiste).

## Stufe 1 — Grundlagen

- [ ] T11 [P]  Reine Regeln: `begruessung` („Willkommen zurück, …!"), `kennzahlText` („999+"), `relativeZeit`, `initialen` + Test  · files: src/features/dashboard/dashboard.rules.ts, src/features/dashboard/dashboard.rules.test.ts  · → AC-1, AC-11, EC-2, EC-3
- [ ] T12 [P]  Demo-Daten und Datenfunktionen `kennzahlen()`, `neuigkeiten()` mit `demo: true` + Test der Demo-Daten (nur erlaubte Arten, AC-14)  · files: src/features/dashboard/dashboard.demo.ts, src/features/dashboard/dashboard.demo.test.ts, src/features/dashboard/dashboard.data.ts  · → AC-10, AC-11, AC-12, AC-14
- [ ] T13 [P]  Rückbau der ersten Fassung: Einstiege, Vorschau, Vorschau-Quellen löschen; Fehlergrenze umbenennen  · files: src/features/dashboard/einstiege.tsx (+test), src/features/dashboard/vorschau.tsx (+test), src/features/dashboard/vorschau-quellen.ts, src/features/dashboard/vorschau-fehlergrenze.tsx (+test) → bereich-fehlergrenze.tsx (+test)  · → AC-7, EC-1

## Stufe 2 — Bausteine

- [ ] T14 [P]  Kennzahlen: drei Kacheln mit Icon, Zahl, Beschriftung, Demo-Badge + Test  · files: src/features/dashboard/kennzahlen.tsx, src/features/dashboard/kennzahlen.test.tsx  · → AC-10, AC-12, EC-3
- [ ] T15 [P]  Neuigkeiten: Liste (Avatar, Name, Beschreibung, Zeit), Leer-Hinweis, Demo-Badge, keine Links + Test  · files: src/features/dashboard/neuigkeiten.tsx, src/features/dashboard/neuigkeiten.test.tsx  · → AC-11, AC-12, AC-13

## Stufe 3 — Seite und Abschluss

- [ ] T16  Übersichtsseite: Seitenkopf, Profil-Hinweis, Kennzahlen und Neuigkeiten mit je Suspense + Fehlergrenze; Seite ohne eigenen Header (kommt aus dem Layout) + Test  · files: src/features/dashboard/dashboard-seite.tsx, src/features/dashboard/dashboard-seite.test.tsx, src/app/dashboard/page.tsx  · → AC-1, AC-6, AC-7, AC-8, EC-1
- [ ] T17  Prüfen: `npm run check`, Browser (Desktop, 360 px, Tastatur), Login landet auf der Übersicht  · files: —  · → AC-1, AC-6 bis AC-14

## Erste Fassung (abgelöst am 2026-11-13)

T1–T9 wurden gebaut (Commits 6e3105c, d634013, 822f594). T1, T4 und T5 bleiben gültig (Regeln werden in T11 neu gefasst; Landung auf dem Dashboard und Einblendungen bleiben). T2, T6, T7, T8, T9 werden durch T12–T16 und PROJ-3 T14 ersetzt. T10 entfällt.

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- Keine `[user]`-Aufgaben.
