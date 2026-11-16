# PROJ-9 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Daten und Regeln

- [x] T1 [P]  Migration `wissensbeitraege` mit Prüfregeln und Zugriffsregeln  · files: supabase/migrations/20261116190000_wissensbeitraege.sql  · → AC-7, AC-8, AC-9, AC-11, EC-1, EC-4
- [x] T2 [P]  Schema und reine Regeln (Themen, Markdown-Auswahl zerlegen, Kurztext, Filter, Werkzeugleiste) + Tests  · files: src/features/wissen/wissen.schema.ts, src/features/wissen/wissen.rules.ts, src/features/wissen/wissen.rules.test.ts  · → AC-2, AC-5, AC-10, AC-12, EC-2, EC-4

## Stufe 2 — Server und Bausteine

- [x] T3 [P]  Daten laden und Server Actions (speichern, löschen) + Tests  · files: src/features/wissen/wissen.data.ts, src/features/wissen/wissen.actions.ts, src/features/wissen/wissen.actions.test.ts  · → AC-1, AC-3, AC-4, AC-6, AC-7, AC-11, EC-1, EC-5
- [x] T4 [P]  Formatierter Text, Beitragsliste, Beitragsansicht mit Autor-Dialog und Löschen + Tests  · files: src/features/wissen/formatierter-text.tsx, src/features/wissen/beitrags-liste.tsx, src/features/wissen/beitrag-ansicht.tsx, src/features/wissen/wissen-ansichten.test.tsx  · → AC-1, AC-2, AC-3, AC-6, AC-12, AC-13, EC-2, EC-3
- [x] T5 [P]  Beitragsformular mit Werkzeugleiste und Vorschau + Test  · files: src/features/wissen/beitrag-formular.tsx, src/features/wissen/beitrag-formular.test.tsx  · → AC-4, AC-5, AC-10, AC-11, AC-12, EC-4, EC-5

## Stufe 3 — Seiten und Anbindung

- [ ] T6  Seiten `/wissen`, `/wissen/neu`, `/wissen/[id]`, `/wissen/[id]/bearbeiten`; Hinweise in der Rückmeldung  · files: src/app/wissen/page.tsx, src/app/wissen/neu/page.tsx, src/app/wissen/[id]/page.tsx, src/app/wissen/[id]/bearbeiten/page.tsx, src/components/rueckmeldung.tsx  · → AC-1 bis AC-8
- [ ] T7  Dashboard-Kachel „Neueste Beiträge" + Test  · files: src/features/dashboard/beitrags-vorschau.tsx, src/features/dashboard/beitrags-vorschau.test.tsx, src/features/dashboard/dashboard-seite.tsx  · → PROJ-5 AC-16
- [ ] T8  Migration ins Test-Projekt, Zugriffsregeln als Besucher prüfen, `npm run check`, Browser  · files: —  · → AC-1 bis AC-13

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien. Keine `[user]`-Aufgaben.
