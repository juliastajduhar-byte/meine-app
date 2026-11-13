# PROJ-5 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. Der geordnete, nachvollziehbare Bauplan – die Brücke zwischen Vertrag (WAS) und Bau (WIE).
> `[P]` = parallel: Die Dateien der Aufgabe überschneiden sich mit keiner anderen `[P]`-Aufgabe derselben Stufe, `/build` kann sie an einen eigenen Sub-Agenten geben.
> Stufen laufen **nacheinander** (jede ist eine Schranke). Aufgaben **innerhalb** einer Stufe laufen parallel, wo `[P]` steht. Jede Aufgabe nennt die AC-IDs aus `spec.md`, die sie erfüllt (Kette AC → Aufgabe → Test).
> Kein Status hier – die Häkchen sind der Fortschritt, der Status des Features steht nur in `features/INDEX.md`.

## Stufe 1 — Grundlagen

- [ ] T1 [P]  Reine Regeln: `begruessung(vorname)` („Hallo, Lea!" / „Hallo!"), `anzahlText(n)` („99+" ab 100), die vier Einstiege als Daten (Nummer, Titel, Ziel, Kachel-Ton) · files: src/features/dashboard/dashboard.rules.ts, src/features/dashboard/dashboard.rules.test.ts · → AC-1, AC-2, EC-2, EC-3
- [ ] T2 [P]  Datenquellen: `profilUebersicht()` (nur Server, liefert vorerst `{ vorname: null, vollstaendig: false }`), `neueNachrichten()` und `neuesteBeitraege()` (liefern vorerst leere Listen) · files: src/features/dashboard/dashboard.data.ts, src/features/dashboard/dashboard.data.test.ts, src/features/dashboard/vorschau-quellen.ts, src/features/dashboard/vorschau-quellen.test.ts · → AC-1, AC-4, AC-5, AC-6
- [ ] T3 [P]  Kachel teilen: `kachel.tsx` von `src/features/startseite/` nach `src/components/` verschieben, Importe der Startseite anpassen · files: src/features/startseite/kachel.tsx, src/components/kachel.tsx, src/features/startseite/was-dich-erwartet.tsx, src/features/startseite/dabei-sein.tsx · → AC-2
- [ ] T4 [P]  Landung auf dem Dashboard: `STANDARD_ZIEL` → `/dashboard`; nach Bestätigung `?hinweis=willkommen`, nach neuem Passwort `?hinweis=passwort` (bzw. Ziel aus `weiter`); Tests anpassen · files: src/features/konto/konto.rules.ts, src/features/konto/konto.rules.test.ts, src/features/konto/konto.actions.ts, src/features/konto/konto.actions.test.ts, src/proxy.test.ts · → AC-9
- [ ] T5 [P]  Einblendungen `willkommen` („Willkommen bei digital.connect! Deine E-Mail-Adresse ist bestätigt.") und `passwort` („Dein neues Passwort ist gespeichert.") in der Rückmeldung; alte Meldungen auf „Mein Profil" entfernen · files: src/components/rueckmeldung.tsx, src/components/rueckmeldung.test.tsx, src/app/profil/page.tsx · → AC-9

## Stufe 2 — Bausteine

- [ ] T6 [P]  Vorschau-Rahmen: Titel, eigene Suspense-Grenze mit LadeZustand, eigene Fehlergrenze mit FehlerZustand und „Erneut versuchen", höchstens 3 Einträge oder LeerZustand mit Aktion · files: src/features/dashboard/vorschau.tsx, src/features/dashboard/vorschau.test.tsx, src/features/dashboard/vorschau-fehlergrenze.tsx, src/features/dashboard/vorschau-fehlergrenze.test.tsx · → AC-4, AC-5, AC-7, EC-1
- [ ] T7 [P]  Einstiegs-Kacheln: vier Links (01 Mitglieder, 02 Chats, 03 Wissen & Insights, 04 Mein Profil) mit Hover und rotem Fokusring; mobil 2 × 2, ab `md` vier in einer Reihe · files: src/features/dashboard/einstiege.tsx, src/features/dashboard/einstiege.test.tsx · → AC-2, AC-3
- [ ] T8 [P]  Platzhalterseiten `/netzwerk` („Mitglieder folgt in Kürze") und `/chats` („Chats folgt in Kürze") · files: src/app/netzwerk/page.tsx, src/app/chats/page.tsx · → AC-3

## Stufe 3 — Seite und Abschluss

- [ ] T9  Dashboard-Seite: Seitenkopf mit Begrüßung, Profil-Hinweis (nur bei unvollständigem Profil), Einstiege, „Neues für dich" mit zwei Vorschauen und ihren Leer-Hinweisen; ersetzt den Platzhalter, prüft die Anmeldung wie `/profil` · files: src/features/dashboard/dashboard-seite.tsx, src/features/dashboard/dashboard-seite.test.tsx, src/app/dashboard/page.tsx · → AC-1, AC-4, AC-5, AC-6, AC-8
- [ ] T10  Prüfen: `npm run check`, Ansicht bei 360 px, Tastaturbedienung, Login landet auf dem Dashboard, Logo führt dorthin · files: — · → AC-1 bis AC-9

## Parallelisierung

- **Stufen sind Schranken.** Eine Stufe beginnt erst, wenn die vorherige zusammengeführt und gegen ihre AC-IDs geprüft ist.
- **`[P]` heißt: keine gemeinsamen Dateien.** Die `files:`-Listen der `[P]`-Aufgaben einer Stufe überschneiden sich nicht.
- **Keine `[user]`-Aufgaben:** Das Dashboard braucht keine Einstellungen in Supabase oder Cloudflare.
- Während `/build` läuft jede `[P]`-Aufgabe einer Stufe in einem eigenen Sub-Agenten; der Haupt-Agent führt zusammen, prüft und hakt hier ab.
