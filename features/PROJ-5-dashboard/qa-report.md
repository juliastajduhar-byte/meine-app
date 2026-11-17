# QA-Testergebnisse – PROJ-5 Dashboard

**Getestet:** 2026-11-17
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `full` (erster QA-Lauf)

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Das Dashboard liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist deshalb alles über Code, Migrationen und Unit-Tests sowie über Proben als Besucher. Das Laufzeitverhalten eingeloggt ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team.
> AC-2, AC-3, AC-4, AC-5, AC-11, AC-13, AC-14 und EC-1 sind laut Spec gestrichen. Der Rückbau ist geprüft: `neuigkeiten.tsx`, `dashboard.demo.ts`, `einstiege.tsx` und `vorschau.tsx` gibt es nicht mehr. Test `dashboard-seite.test.tsx:19`.

## Acceptance Criteria

#### AC-1: Begrüßung mit Vornamen und Untertitel
- [x] `src/features/dashboard/dashboard-seite.tsx:20-24`, `dashboard.rules.ts:8-11`. Test `dashboard-seite.test.tsx:13`.
- [!] NICHT VERIFIZIERT: „eine Zeile ab Tablet-Breite“. **Verdacht aus einer Rechnung**, nicht beobachtet: `whitespace-nowrap` ab md (`src/components/seitenmuster.tsx:29`). Bei 768 px bleiben neben der Seitenleiste etwa 466 px, der Satz braucht etwa 565 px. Zwischen etwa 768 und 870 px (iPad hochkant) dürfte er über die Spalte ragen. Bitte im Browser prüfen.

#### AC-6: Hinweis „Profil vervollständigen“
- [x] `dashboard-seite.tsx:26-40`, Vollständigkeitsregel `src/features/profil/profil.rules.ts:25-27`. Test `dashboard-seite.test.tsx:23`.
- [ ] BUG-5 (Low): Der Button führt auf `/profil` statt auf `/profil/bearbeiten`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-7: Lade- und Fehlerzustand je Abschnitt
- [x] Skeletons je Abschnitt (`dashboard-seite.tsx:43-61`, `LadeZustand` mit `role="status"`). Test `dashboard-seite.test.tsx:29`. Fehler in `meineChats` und `neuesteBeitraege` landen in der Fehlergrenze.
- [ ] BUG-1 (Medium): „Erneut versuchen“ erholt sich nie, auch nicht, wenn die Daten inzwischen wieder laden.
- [ ] BUG-2 (Medium): Lesefehler werden verschluckt und als „0“ bzw. „Ehemaliges Mitglied“ angezeigt.

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl /dashboard` liefert 307 auf `/anmelden?weiter=%2Fdashboard`. Dasselbe mit `?x=1`, Header `RSC: 1`, `x-middleware-subrequest`, ungültigem Cookie, gefälschtem `alg:none`-JWT und `/dashboard/..%2f`. Zweite Prüfung in `src/app/dashboard/layout.tsx:11`. Die Sitzung wird mit `getClaims()` geprüft (`src/lib/supabase/nutzer.ts:10`).

#### AC-9: Nach Login bzw. Bestätigung und über das Logo aufs Dashboard
- [x] `src/features/konto/konto.rules.ts:5`, `konto.actions.ts:148,223-229`, `src/components/kopfzeile.tsx:60`. Tests `konto.actions.test.ts:129,178,192`, `site-header.test.tsx:30`. Ausnahme: Wer ein leeres Profil hat, landet auf `/profil/bearbeiten` (PROJ-4 AC-1).
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-10: Kennzahlen „Aktive Chats“, „Gruppenchats“, „Mitglieder im Netzwerk“
- [x] Labels und Raster in `kennzahlen.tsx:7-11,27`. Test `kennzahlen.test.tsx:5`.
- [x] Quellen: RPC `meine_chats` (`supabase/migrations/20261117210000_chat_hinweis.sql:74-119`, nur `status='dabei'`) und die Sicht `profile_fuer_mitglieder` (nur vollständige Profile) in `chats.data.ts:246-255`. Test `chats.data.test.ts:137-150`.
- [x] Für anon gesperrt: RPC und Sicht liefern 401 bzw. 42501.
- [ ] BUG-6 (Low): Die Definition „aktiv = letzte Nachricht in 30 Tagen“ steht nur im Code (`dashboard.data.ts:18`). Die Open Question in `spec.md:47` ist noch offen. „Aktive Chats“ zählt Gruppen mit und überschneidet sich daher mit „Gruppenchats“.
- [!] NICHT VERIFIZIERT: Zahlen gegen echte Daten, mobile Anordnung.

#### AC-12: Demo-Daten gekennzeichnet
- [x] Die Kennzahlen sind echt (`demo: false`, `dashboard.data.ts:19-21`). Das Badge bleibt für den Fall `demo: true` erhalten (`kennzahlen.tsx:21`). Tests `kennzahlen.test.tsx:12`, `dashboard-seite.test.tsx:36`. Auf dem Dashboard gibt es keine Demo-Daten mehr.

#### AC-15: Ungelesene Chats (höchstens 3) mit Bild, Link und Leer-Hinweis
- [x] `src/features/dashboard/chat-vorschau.tsx` deckt alles ab:
  - nur ungelesene, nicht stumme Chats (`:22-24`)
  - höchstens 3 Einträge (`:40`)
  - Links zum Chat bzw. zur Gruppe (`:70`)
  - „Alle Chats“ (`:51-55`)
  - „alles gelesen“ (`:28`)
  - Leer-Hinweis mit Link ins Verzeichnis (`:58-62`)

  Eigene Nachrichten setzen `zuletzt_gelesen_am` (`chats.sql:160-162`). Tests `chat-vorschau.test.tsx:21-55`.
- [x] Vorschauen zeigen nur eigene Chats: `meine_chats` und `anzahl_ungelesen` filtern auf `auth.uid()` und `status='dabei'` (`chat_hinweis.sql:74-131`). Für `public` und `anon` ist das Recht entzogen.
- [ ] BUG-4 (Low): Gruppen zeigen in der Vorschau immer das Icon statt des Gruppenbilds.
- [ ] BUG-3 (Medium): Wer den Chat-Hinweis noch nicht bestätigt hat, sieht „Noch keine Chats“, obwohl jemand geschrieben hat.
- [ ] Siehe PROJ-7: Andere Teilnehmer können per REST Lesestand, Stumm-Status und Löschzeitpunkt lesen. Die Ursache liegt in der Tabelle `chat_teilnahmen`, der Bug ist in PROJ-7 erfasst.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-16: Drei neueste Beiträge
- [x] `beitrags-vorschau.tsx` zeigt Thema, Titel, Autor:in, Datum, Link, „Alle Beiträge“ und Leer-Hinweis (`:17-44`). `neuesteBeitraege(3)` (`wissen.data.ts:99-105`). Alle Ziele liefern ohne Login 307. Für anon gesperrt (401). Test `beitrags-vorschau.test.tsx:20,31`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

## Edge Cases

#### EC-2: Ohne Vornamen „Willkommen zurück!“
- [x] `dashboard.rules.ts:8-11`. Tests `dashboard.rules.test.ts:9`, `dashboard-seite.test.tsx:23`.

#### EC-3: Große Zahlen, das Layout bricht nicht
- [x] Ab 1000 steht „999+“ (`dashboard.rules.ts:14-16`). Tests `dashboard.rules.test.ts:16`, `kennzahlen.test.tsx:17`.
- [!] NICHT VERIFIZIERT: Rendering. **Verdacht aus einer Rechnung:** Bei 768 bis 850 px bleiben je Kachel etwa 45 px für Zahl und Wort. Ohne `min-w-0` (`kennzahlen.tsx:29-36`) dürften „999+“ und „Mitglieder“ überstehen.

#### Weitere Edge Cases (aus dem Code)
- [x] Sehr langer Vorname: `.display { overflow-wrap: anywhere }` (`globals.css:131`).
- [x] HTML im Namen oder Titel wird nur als Text gerendert, kein `dangerouslySetInnerHTML`.
- [x] Nur stumme Chats ungelesen → „Du hast keine ungelesenen Nachrichten.“ (`chat-vorschau.tsx:23,28,57-63`).
- [x] Gegenüber hat das Konto gelöscht → „Ehemaliges Mitglied“ (`chats.rules.ts:15-17`).
- [x] Ein selbst gelöschter Chat zählt erst nach einer neuen Nachricht wieder (`chat_hinweis.sql:109`).

## Sicherheits-Audit

- [x] Authentifizierung: ohne Login 307. Umgehungsversuche siehe AC-8. Pfade, die der Proxy-Matcher auslässt, fängt das Layout ab.
- [x] Autorisierung für anon: `meine_chats`, `anzahl_ungelesen`, `profile_fuer_mitglieder`, `gruppen_uebersicht` und `wissensbeitraege` liefern 401/42501. `profiles` liefert `[]`.
- [x] SECURITY DEFINER: Alle 38 Funktionen haben `set search_path = ''` (awk-Sweep über die Migrationen). Die Funktionen, die nach Person auswählen, sind an `auth.uid()` gebunden. Alle erreichbaren RPCs liefern für anon 401. Nur `interessen_gueltig` ist offen, eine reine Prüffunktion.
- [ ] Autorisierung zwischen Mitgliedern: `chat_teilnahmen` gibt persönliche Zustandsspalten anderer Teilnehmer frei. Erfasst als Medium in PROJ-7.
- [!] NICHT VERIFIZIERT: Laufzeit mit fremdem JWT. Aufgabe fürs Team.
- [x] Eingabe und XSS: Das Dashboard hat keine Formulare und keine Server Actions. Die Vorschau-Daten bleiben in Server-Komponenten, an den Client gehen nur Text, `href` und signierte URLs.
- [ ] Der Parameter `?hinweis=` (Komponente aus PROJ-3) lässt die Seite mit `constructor` abstürzen. Erfasst als Low in PROJ-3 (BUG-7).
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). 30× `/dashboard` und 20× `rpc/anzahl_ungelesen` liefen ohne Drosselung.
- [!] Brute Force: NICHT VERIFIZIERT. PROJ-5 prüft keine Zugangsdaten.
- [x] Keine Secrets im Client-Bundle: nur der Publishable Key und der Turnstile-Site-Key. Server-Variablen haben kein `NEXT_PUBLIC_`.
- [x] Zugangsdaten in der URL: PROJ-5 hat kein Formular.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Build EXIT 0. Die danach angelegte Datei `src/lib/supabase/profilfoto.test.ts` lief einzeln zusammen mit `chat-vorschau.test.tsx`: 11/11 grün.
- [x] Es gibt keine Features mit Status „Deployed“. Smoke-Test: Die öffentlichen Seiten liefern 200, die geschützten 307 mit dem richtigen `weiter=`.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-3, 4, 6, 7 und 9.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. Für BUG-1 lief eine Wegwerf-Gegenprobe im Scratchpad (`probe-grenze/grenze.test.tsx`, schlägt fehl und belegt damit den Bug). Der bestehende Test `bereich-fehlergrenze.test.tsx:36` ist grün, obwohl der Bug besteht, weil er `kaputt=false` vor dem Klick setzt. Das sollte `/build` beim Fix korrigieren.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Laufzeit eingeloggt für AC-1, AC-6, AC-7, AC-9, AC-10, AC-12, AC-15, AC-16, EC-2 und EC-3. **Aufgabe fürs Team.**
- [!] **Layout bei 768 / 820 / 834 px:** Zu AC-1 (Untertitel) und EC-3 (Kacheln) gibt es Verdachte aus einer Rechnung. Bitte im Browser prüfen. Bestätigt sich der Verdacht, ist es ein Medium-Bug.
- [!] Echtes Skeleton-Streaming und die Fehlergrenze mit echter RSC-Payload: kein Browser.
- [!] Zahlen gegen echte Daten: für anon gesperrt.
- [!] Security-Header: `/deploy`.

## Gefundene Bugs

#### BUG-1: „Erneut versuchen“ in der Bereichs-Fehlergrenze erholt sich nie
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Retry der Error-Boundary ohne Reset, wenn die neue Server-Payload eintrifft
- **Sweep:** `grep -rn "<BereichFehlergrenze" src` → 4 Verwendungen (3 im Dashboard, 1 in `mitglieder-verzeichnis.tsx:146`, PROJ-6)
- **Ursache:** `src/features/dashboard/bereich-fehlergrenze.tsx:19-22` setzt `fehler:false` und ruft `router.refresh()`. Das alte Kind wirft sofort erneut, und bei der neuen, fehlerfreien Payload gibt es keinen Reset. Next empfiehlt `startTransition(() => { router.refresh(); reset() })`.
- **Schritte:**
  1. Eingeloggt eine Abfrage einmal fehlschlagen lassen.
  2. Auf „Erneut versuchen“ klicken.
  3. Erwartet: Der Abschnitt lädt neu.
  4. Tatsächlich: Der Fehler bleibt bis zum kompletten Neuladen der Seite. Gegenprobe in jsdom: Kind wirft, Klick, `rerender` mit fehlerfreiem Kind → „Geladen“ erscheint nicht.

#### BUG-2: Lesefehler werden verschluckt und als 0 oder leer angezeigt
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Supabase-Lesefehler werden in Datenmodulen verworfen und als Null- oder Leerwert angezeigt
- **Sweep:** `grep -rnE "const \{ (data|count) \} = " src --include='*.data.ts'` → 9 Treffer. Relevant hier:
  - `chats.data.ts:250` (Kennzahl)
  - `chats.data.ts:241` (Ungelesen-Zähler in der Seitenleiste)
  - `wissen.data.ts:52` (Autor-Lookup)
- **Schritte:**
  1. Die Zählabfrage schlägt fehl.
  2. Erwartet (AC-7): Fehlerzustand mit „Erneut versuchen“.
  3. Tatsächlich: „0 Mitglieder im Netzwerk“, das Seitenleisten-Badge zeigt 0. Scheitert der Autor-Lookup, steht unter allen Beiträgen „Ehemaliges Mitglied“.

#### BUG-3: Unbestätigter Chat-Hinweis zeigt „Noch keine Chats“, obwohl jemand geschrieben hat
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Ein gesperrter Bereich wird als „leer“ dargestellt statt als „bitte erst bestätigen“
- **Sweep:** `grep -rn "chatHinweisBestaetigt" src/features/dashboard` → 0 Treffer (keine Behandlung). Die Lesepfade filtern mit `chat_hinweis_ok()` (`chat_hinweis.sql:110,128`).
- **Schritte:**
  1. Konto B hat ein vollständiges Profil, aber den Chat-Hinweis nicht bestätigt.
  2. A schreibt B an. `einzelchat_oeffnen` (`chats.sql:218-240`) prüft beim Gegenüber nur, ob das Profil vollständig ist.
  3. B öffnet `/dashboard`.
  4. Erwartet: ein Hinweis, dass eine Nachricht wartet bzw. dass B den Chat-Hinweis bestätigen soll.
  5. Tatsächlich: Kennzahlen 0/0, „Noch keine Chats. Finde Leute …“, Badge 0.

#### BUG-4: Gruppenbild fehlt in der Chat-Vorschau
- **Severity:** Low
- **Status:** Deferred
- **Class:** Der Gruppen-Avatar ignoriert das vorhandene Gruppenbild
- **Sweep:** `grep -rn 'art === "gruppe" ? (' src --include='*.tsx' | grep -v test` → 3 Treffer, nur `chat-vorschau.tsx:73` ist fehlerhaft
- **Schritte:** Eine Gruppe mit Bild hat eine ungelesene Nachricht. Die Vorschau zeigt das Icon, obwohl `fotoAdresse` gesetzt ist (`chats.data.ts:97`). AC-15 verlangt „mit Bild“.

#### BUG-5: „Profil vervollständigen“ führt zur Ansicht statt zum Formular
- **Severity:** Low (ein Klick mehr, Heuristik 7)
- **Status:** Deferred
- **Class:** Aufruf zum Handeln führt nicht direkt zum Ziel
- **Sweep:** `grep -n 'href="/profil"' src/features/dashboard/dashboard-seite.tsx` → 1 Treffer
- **Schritte:** Mit unvollständigem Profil auf „Profil vervollständigen“ klicken. Man landet auf `/profil` statt auf `/profil/bearbeiten`.

#### BUG-6: Definition „Aktive Chats“ nicht im Vertrag, design.md veraltet
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Feature-Doku nicht auf den gebauten Stand nachgezogen
- **Sweep:** `grep -c -E "neuigkeiten|dashboard\.demo|demo: true|Neuigkeiten" features/PROJ-5-dashboard/design.md` → 12 Treffer. `chat-vorschau` und `beitrags-vorschau` kommen 0× vor.
- **Schritte:**
  1. `spec.md:47` (Open Question „aktiv“) klären.
  2. Die Definition „30 Tage, Gruppen eingeschlossen“ in die Spec übernehmen.
  3. `design.md` auf die echten Datenquellen nachziehen. Am besten per `/refine PROJ-5`.

## Weitere Hinweise (kein Bug)
- Das Dashboard ruft `meine_chats` je Aufruf zweimal auf (Kennzahlen und Vorschau, jeweils mit eigener Signier-Runde), es gibt kein `React.cache`. `neuesteBeitraege` lädt den vollen Text, obwohl nur der Titel gebraucht wird.
- Schlägt `profilUebersicht()` fehl (`src/app/dashboard/page.tsx:9`), fällt die ganze Seite aus. Das gehört zur app-weiten fehlenden `error.tsx`, siehe PROJ-3 BUG-3.

## Zusammenfassung
- **Acceptance Criteria:** 7 aktive AC (8 gestrichen) und 2 aktive EC.
  - Mit Medium-Bug: AC-7, AC-15.
  - Mit Low-Bug: AC-6, AC-10.
  - Bestanden im Code und in den Tests: AC-1, AC-8, AC-9, AC-12, AC-16, EC-2, EC-3.
  - Per HTTP zur Laufzeit geprüft: nur AC-8. Die eingeloggte Laufzeit ist NICHT VERIFIZIERT.
- **Bugs:** 6 insgesamt (0 Critical, 0 High, 3 Medium, 3 Low). Open: 0, Deferred: 6. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 6 von 9 Prüfungen verifiziert. 3 sind NICHT VERIFIZIERT: Rate Limiting, Brute Force (gehört zu PROJ-2) und Security-Header (gehört zu `/deploy`). Die Befunde zwischen Mitgliedern sind in PROJ-7 und PROJ-3 erfasst.
- **Production Ready:** JA. Es gibt keine Critical- oder High-Bugs. Zur Laufzeit wurde nur der Zugriffsschutz geprüft.
- **Empfehlung:** Vor dem Deploy das Dashboard eingeloggt bei 375, 768 und 1440 px durchsehen. Die beiden Layout-Verdachte gehören dazu. BUG-1 bis BUG-3 mit `/build PROJ-5 deferred` beheben.

> „Production Ready: JA“ heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
