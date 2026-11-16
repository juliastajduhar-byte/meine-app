# PROJ-7 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Daten, Regeln, Mail

- [x] T1 [P]  Migration: `chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`, Sicht `gruppen_uebersicht`, Datenbankfunktionen (Einzelchat öffnen, Gruppe erstellen/beitreten/verlassen/bearbeiten, Anfrage beantworten, Verwalter ernennen, stummschalten, gelesen, melden), Aufräum-Trigger, Zugriffsregeln, Realtime  · files: supabase/migrations/20261116150000_chats.sql  · → AC-1 bis AC-8, AC-10 bis AC-12, AC-16, AC-19 bis AC-24, EC-2 bis EC-4, EC-8 bis EC-11
- [x] T2 [P]  Zod-Schemas und reine Regeln + Tests  · files: src/features/chats/chats.schema.ts, src/features/chats/chats.schema.test.ts, src/features/chats/chats.rules.ts, src/features/chats/chats.rules.test.ts  · → AC-1, AC-9, AC-10, AC-16, AC-17, AC-18, EC-5, EC-7
- [x] T3 [P]  Mailversand über Brevo (ohne Schlüssel: nur Log) + Test; Platzhalter in `.env.local.example`  · files: src/lib/mail.ts, src/lib/mail.test.ts, .env.local.example  · → AC-23

## Stufe 2 — Server

- [ ] T4 [P]  Daten laden: eigene Chats, Chat mit Nachrichten, Gruppenübersicht, Verwaltung, Mitgliedersuche, Ungelesen-Zahl + Tests  · files: src/features/chats/chats.data.ts, src/features/chats/chats.data.test.ts  · → AC-1, AC-2, AC-10, AC-15, AC-17, AC-21
- [ ] T5 [P]  Server Actions (senden, Einzelchat, Gruppen, Anfragen, Verwalter, verlassen, stumm, gelesen, melden) + Tests  · files: src/features/chats/chats.actions.ts, src/features/chats/chats.actions.test.ts  · → AC-3, AC-5, AC-7, AC-9, AC-11, AC-16, AC-19, AC-20, AC-22, AC-23, EC-1, EC-2, EC-9, EC-10
- [ ] T6 [P]  Echtzeit-Hook mit Nachladen nach Verbindungsabbruch + Test  · files: src/features/chats/use-echtzeit.ts, src/features/chats/use-echtzeit.test.ts  · → AC-4, EC-3, EC-6

## Stufe 3 — Oberfläche

- [ ] T7 [P]  Chat-Liste mit Suche und neuem Chat + Tests  · files: src/features/chats/chat-liste.tsx, src/features/chats/chat-liste.test.tsx  · → AC-1, AC-13, AC-15, AC-5
- [ ] T8 [P]  Chat-Fenster mit Eingabe, Senden-Zustand, Menü (stumm, melden, verlassen) + Tests  · files: src/features/chats/chat-fenster.tsx, src/features/chats/nachricht-eingabe.tsx, src/features/chats/melden-dialog.tsx, src/features/chats/chat-fenster.test.tsx  · → AC-2, AC-3, AC-7, AC-9, AC-11, AC-13, AC-14, AC-23, EC-1, EC-5, EC-7
- [ ] T9 [P]  Gruppenübersicht, Karten, „Neue Gruppe erstellen" + Tests  · files: src/features/chats/gruppen-uebersicht.tsx, src/features/chats/gruppen-karte.tsx, src/features/chats/gruppe-erstellen-dialog.tsx, src/features/chats/gruppen-uebersicht.test.tsx  · → AC-16 bis AC-19, AC-21, EC-9
- [ ] T10 [P]  Gruppe verwalten (Anfragen, Verwalter, bearbeiten) + Tests  · files: src/features/chats/gruppen-verwaltung.tsx, src/features/chats/gruppen-verwaltung.test.tsx  · → AC-20, AC-22, EC-11

## Stufe 4 — Seiten und Abschluss

- [ ] T11  Seiten `/dashboard/chats`, `/dashboard/chats/[id]`, `/dashboard/gruppenchats`, `/dashboard/gruppenchats/[id]`  · files: src/app/dashboard/chats/layout.tsx, src/app/dashboard/chats/page.tsx, src/app/dashboard/chats/[id]/page.tsx, src/app/dashboard/gruppenchats/page.tsx, src/app/dashboard/gruppenchats/[id]/page.tsx  · → AC-13, AC-14, AC-17, AC-19
- [ ] T12  Ungelesen-Zahl in der Seitenleiste, echte Kennzahlen auf dem Dashboard  · files: src/components/dashboard-seitenleiste.tsx, src/app/dashboard/layout.tsx, src/features/dashboard/dashboard.data.ts, src/features/dashboard/kennzahlen.tsx  · → AC-10
- [ ] T13  Migration ins Test-Projekt übertragen; Zugriffsregeln mit dem öffentlichen Schlüssel prüfen  · files: —  · → AC-8, AC-21
- [ ] T14  Prüfen: `npm run check`, Browser (zwei Mitglieder: Einzelchat, Gruppe offen/privat, Echtzeit, Melden, 360 px)  · files: —  · → AC-1 bis AC-24
- [ ] T15 [user go-live]  Brevo: Konto auf den Studiengangsleiter, Absender bestätigen, API-Schlüssel; `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL` beim Hosting eintragen; AVV abschließen  · where: brevo.com → Senders / SMTP & API → API Keys; Hosting → Umgebungsvariablen  · → AC-23

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- T15 ist Arbeit für `/deploy`; bis dahin wird die Meldungs-Mail nur protokolliert (Testzwilling).
