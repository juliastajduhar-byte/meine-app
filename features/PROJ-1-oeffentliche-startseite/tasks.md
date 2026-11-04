# PROJ-1 Tasks

> Erzeugt von `/tasks` aus `spec.md` + `design.md`. Geordneter, nachvollziehbarer Bauplan (AC → Task → Test).
> `[P]` = parallelisierbar: Die Dateien sind in diesem Level disjunkt zu allen anderen `[P]`-Aufgaben.
> Level laufen nacheinander (jedes ist eine Schranke). Aufgaben innerhalb eines Levels laufen parallel, wo `[P]` steht.
> Owner: `/tasks` erstellt die Datei, `/build` hakt die Kästchen ab.
> Kein Statusfeld: Der Fortschritt steht in den Kästchen, der Feature-Status nur in `features/INDEX.md`.

## Level 1 — Grundlagen

- [x] T1 [P]  Farben, Schrift (Inter), Dunkelmodus, Sprache `de`, „Zum Inhalt springen"-Link  · files: src/app/globals.css, src/app/layout.tsx, src/components/theme-provider.tsx  · → AC-9, AC-10, AC-11
- [x] T2 [P]  Inhaltsdatei mit allen Texten (Leitidee, Nutzen-Karten, Studiengänge, FAQ)  · files: src/features/startseite/startseite.content.ts  · → AC-1, AC-2, AC-3, AC-4
- [x] T3 [P]  SiteHeader (Logo, Anmelden, Registrieren) + Test  · files: src/components/site-header.tsx, src/components/site-header.test.tsx  · → AC-1, AC-5, AC-7, AC-9
- [x] T4 [P]  SiteFooter (Kontakt, FAQ, Impressum, Datenschutz) + Test  · files: src/components/site-footer.tsx, src/components/site-footer.test.tsx  · → AC-6

## Level 2 — Abschnitte

- [x] T5 [P]  Hero-Abschnitt + Test  · files: src/features/startseite/hero.tsx, src/features/startseite/hero.test.tsx  · → AC-1, AC-7
- [x] T6 [P]  Nutzen-Karten + Test  · files: src/features/startseite/nutzen.tsx, src/features/startseite/nutzen.test.tsx  · → AC-2, AC-11
- [x] T7 [P]  Studiengänge MMK und MPG + Test  · files: src/features/startseite/studiengaenge.tsx, src/features/startseite/studiengaenge.test.tsx  · → AC-3
- [x] T8 [P]  FAQ-Accordion + Test  · files: src/features/startseite/faq.tsx, src/features/startseite/faq.test.tsx  · → AC-4, EC-1
- [x] T9 [P]  Gemeinsame Platzhalter-Seite + Test  · files: src/features/startseite/placeholder-page.tsx, src/features/startseite/placeholder-page.test.tsx  · → AC-7

## Level 3 — Seiten

- [x] T10 [P]  Startseite zusammensetzen (Header, Abschnitte, Footer), keine erfundenen Inhalte  · files: src/app/page.tsx  · → AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-11, AC-12
- [x] T11 [P]  Platzhalter-Routen Anmelden, Registrieren, Kontakt, Impressum, Datenschutz  · files: src/app/anmelden/page.tsx, src/app/registrieren/page.tsx, src/app/kontakt/page.tsx, src/app/impressum/page.tsx, src/app/datenschutz/page.tsx  · → AC-5, AC-6, AC-7

## Level 4 — Absicherung

- [x] T12  Seitentest: Überschriften-Hierarchie, Landmarks, Alt-Texte, Links; Prüfung von Kontrast, Mobilansicht ab 360 px und breiten Bildschirmen  · files: src/app/page.test.tsx  · → AC-8, AC-9, AC-10, AC-11, EC-2, EC-3

## Parallelization

- **Level sind Schranken.** Ein Level startet erst, wenn das vorherige integriert und gegen seine AC-IDs geprüft ist.
- **`[P]` verlangt disjunkte Dateien.** Keine zwei `[P]`-Aufgaben eines Levels teilen sich einen Pfad.
- **Grob statt Kleinschritte,** jede Aufgabe passt in den Kontext eines Subagenten (ein Anliegen, höchstens etwa fünf Dateien).
- **Nicht umgesetzt:** EC-4 (eingeloggtes Mitglied) kommt mit PROJ-2/PROJ-3. AC-12 (Demo-Kennzeichnung) hat keine eigene Aufgabe, weil es keine erfundenen Inhalte gibt (T10 stellt das sicher).
- Während `/build` läuft jede `[P]`-Aufgabe des aktiven Levels in einem eigenen Subagenten mit isoliertem Worktree. Der Hauptagent integriert, prüft gegen die AC-IDs des Levels und hakt die Kästchen ab.
