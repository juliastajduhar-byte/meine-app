# QA-Testergebnisse – PROJ-4 Mein Profil

**Getestet:** 2026-11-17
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `full` (erster QA-Lauf)

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Es gibt keine Testkonten, und Turnstile blockt den Agenten. Das ganze Feature liegt hinter dem Login, deshalb ist es über Code, Migrationen (RLS, Constraints) und Unit-Tests belegt. Mit dem öffentlichen Schlüssel wurde als Besucher geprobt. Das Laufzeitverhalten im eingeloggten Zustand ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team.

## Acceptance Criteria

#### AC-1: Nach der ersten Anmeldung geht es zum Profil anlegen
- [x] `src/features/konto/konto.actions.ts:125-133,168,226-228`, `konto.rules.ts:8`. Test `konto.actions.test.ts:167-186` grün.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-2: Pflichtfelder markiert, freiwillige Felder ohne *
- [x] `src/features/profil/profil-formular.tsx:205,206,210,240`. Test `profil-formular.test.tsx:37`.

#### AC-3: Fehlende Pflichtangaben verhindern das Speichern
- [x] Server prüft mit Zod und schreibt nichts (`profil.actions.ts:59-77`, `profil.schema.ts:33-62`). Tests `profil.actions.test.ts:82`, `profil-formular.test.tsx:48`.

#### AC-4: Bestätigung „Profil gespeichert."
- [x] `profil.actions.ts:98` leitet weiter auf `/profil?hinweis=profil-gespeichert`, der Toast kommt aus `src/components/rueckmeldung.tsx:14`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit, Toast client-seitig.

#### AC-5: Abbrechen mit Rückfrage bei ungespeicherten Änderungen
- [x] `profil-formular.tsx:130-134,322-333`. Test `profil-formular.test.tsx:85`.

#### AC-6: Standort freiwillig, nur Stadt
- [x] Zod verbietet Ziffern (`profil.schema.ts:47`). Ein leeres Feld entfernt die Stadt (`:18,25`). Test `profil.schema.test.ts:43`.
- [ ] BUG-5 (Low): Die Datenbank erlaubt Ziffern in der Stadt. Mit dem eigenen Token lässt sich die Zod-Prüfung per direktem PATCH umgehen.

#### AC-7: Nicht freigegebene Felder für andere unsichtbar
- [x] Die Sicht `profile_fuer_mitglieder` gibt Stadt, Beruf und LinkedIn nur bei Freigabe aus (`case when`), mit `security_barrier` (`supabase/migrations/20261117200000_jahrgang_studienbeginn.sql:13-33`). Die Tabelle liest nur die eigene Zeile (`20261113150000_profiles.sql:17-20`).
- [x] Alle fremden Lesezugriffe im Code laufen über die Sicht (`mitglieder.data.ts:26,35`, `chats.data.ts:55,214,250`, `chats.actions.ts:343`, `wissen.data.ts:54`). Sweep `grep -rn "from('profiles')" src` → 4 Treffer, alle auf die eigene Zeile.
- [x] Als Besucher: Die Sicht liefert 42501, `profiles` liefert `[]`.
- [ ] BUG-1 (Medium): Profilfotos sind trotzdem bucketweit lesbar, auch Entwürfe und Fotos unvollständiger Profile.
- [!] NICHT VERIFIZIERT: Inhalt der Sicht aus Sicht eines eingeloggten Mitglieds.

#### AC-8: Nur die Besitzerin oder der Besitzer ändert das Profil
- [x] `profil.actions.ts:89` (`.eq('id', nutzer.id)`). RLS in `profiles.sql:24-28`, Spaltenrechte in `20261116120000_profil_felder.sql:46-50`. Fremde Foto-Pfade werden abgelehnt (`profil.actions.ts:43-45,81-83`; DB `profil_felder.sql:42`; Test `profil.actions.test.ts:140`).
- [x] Besucher-Proben: POST, PATCH und DELETE auf `profiles` liefern 401/42501. Die Server Action ohne Sitzung (`profilSpeichern` per `Next-Action`) liefert 307 zum Login.
- [!] NICHT VERIFIZIERT: Ein eingeloggtes Mitglied versucht, eine fremde Zeile zu ändern (kein Testkonto).

#### AC-9: Vorschau „so sehen dich andere"
- [x] `profil-ansicht.tsx:29-36`. Test `profil-ansicht.test.tsx:34`.

#### AC-10: Eingaben werden sicher dargestellt (kein XSS)
- [x] `grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(" src` → 0 Treffer. React escapt (`renderToString`-Probe).
- [x] LinkedIn nur `https://(www.)linkedin.com/…` (Zod `profil.schema.ts:57`, DB `profil_felder.sql:40`). Lokal geprüft, abgelehnt werden `javascript:`, gemischte Schreibweise, `linkedin.com.evil.com`, `linkedin.com@evil.com` und Zeilenumbruch. React 19 blockt `javascript:`-hrefs auch in der Vorschau. Test `profil-ansicht.test.tsx:42`.
- [!] NICHT VERIFIZIERT: gespeicherte Payloads zur Laufzeit (nur eingeloggt).

#### AC-11: Profilfoto (JPG, PNG, WebP, bis 5 MB), überall rund
- [x] Server prüft Typ und Größe (`profil.schema.ts:67-83`) und erkennt das Format am Inhalt (`src/lib/bild.ts:34-43`). Bucket-Grenze 1 MB, nur WebP für direkte Uploads (`profil_felder.sql:81-82`). Upload nur in den eigenen Ordner (`:90-104`). Als Besucher ergibt ein Upload 403 (RLS). Tests `profil.actions.test.ts:162,169`.
- [x] Avatar-Komponenten werden genutzt in Header, Chats, Verzeichnis und Insights (`site-header.tsx:10`, `mitglieder-liste.tsx:29`, `beitrags-liste.tsx:124`).
- [!] NICHT VERIFIZIERT: runde Darstellung im Browser.

#### AC-12: Fotoentwurf ändert das Profil erst beim Speichern
- [x] `profil.actions.ts:79-92,105-148`, `profil-formular.tsx:115-128`. Tests `profil.actions.test.ts:113-145`, `profil-formular.test.tsx:144,158,179`.
- [ ] BUG-1: Entwürfe sind für andere Mitglieder über die Storage-API lesbar.

#### AC-13: Fotos nur für eingeloggte Mitglieder
- [x] Bucket privat (`profil_felder.sql:81-82`). Besucher-Proben: Public-URL gibt 400 „Bucket not found", Auflisten gibt `[]`, Signieren gibt 400.
- [x] Signierte Adressen gelten 1 h (`src/lib/supabase/profilfoto.ts:11`). In dieser Zeit funktionieren sie auch weitergegeben, laut Design so gewollt.

#### AC-14: Metadaten (EXIF, GPS) werden entfernt
- [x] `src/lib/bild.ts:15-21` (sharp ohne `withMetadata`). Test `bild.test.ts:25` prüft ein Bild mit EXIF und GPS.
- [ ] BUG-10 (Low): Ein direkter Upload mit eigenem Token in den eigenen Ordner umgeht sharp.

#### AC-15: Datenschutz-Hinweise an Foto und Kurzvorstellung
- [x] Foto-Hinweis vollständig (`foto-feld.tsx:82`).
- [ ] BUG-6 (Low): Am Feld Kurzvorstellung fehlt der Hinweis, wer das Feld sieht.

#### AC-16: Konto löschen entfernt Profil und Foto
- [x] `src/features/konto/konto.data.ts:17-31`, Cascade über `profiles.sql:5`.
- [ ] BUG-9 (Low): Ab 100 Dateien bleibt der Rest liegen, weil `list()` nicht paginiert. Gleiche Klasse wie PROJ-2 BUG-8.
- [!] NICHT VERIFIZIERT: Laufzeit.

#### AC-17: Foto vergrößern
- [x] `src/components/profil-foto-gross.tsx:19,22-41` (Radix-Dialog, Esc), Schließen-Knopf beschriftet (`ui/dialog.tsx:49`).
- [!] NICHT VERIFIZIERT: Klick und Esc im Browser.

#### AC-18: Live-Vorschau im Formular
- [x] `profil-formular.tsx:305,313-320`. Test `profil-formular.test.tsx:188`.

#### AC-19: Foto zuschneiden
- [x] `foto-feld.tsx:108-147`, nur die Koordinaten gehen an den Server (`:56-61`, `profil.schema.ts:71-74`). Der Zuschnitt passiert serverseitig (`bild.ts:45-56`). Test `bild.test.ts:36`.
- [!] NICHT VERIFIZIERT: Ziehen und Zoomen im Browser.

#### AC-20: Stadtvorschläge ab zwei Buchstaben, freie Eingabe möglich
- [x] Freie Eingabe ist möglich.
- [ ] BUG-7 (Low): Die Datalist zeigt alle 136 Städte (`profil-formular.tsx:251-257`). Die getestete Regel `stadtVorschlaege` (`src/lib/staedte.rules.ts:185-191`) wird nirgends verwendet.

#### AC-21: Hinweis „erscheint auf der Karte" am Stadt-Schalter, Standard aus
- [x] `profil-formular.tsx:259`, die Sicht gibt `stadt` nur bei Freigabe aus (`jahrgang_studienbeginn.sql:25`), Standard `false` (`profil_felder.sql:17`). Test `profil-formular.test.tsx:111`.

#### AC-22: Jahrgang = Jahr des Studienbeginns, 1990 bis nächstes Jahr
- [x] Label „Jahrgang (Studienbeginn)", Beispiel „z. B. 2024", Pflichtfeld (`profil-formular.tsx:240-244`).
- [x] Serverprüfung 1990 bis nächstes Jahr (`profil.schema.ts:28-44`). Test `profil.schema.test.ts:36`: 2027 angenommen, 2028 abgelehnt.
- [x] Anzeige „Jahrgang …" in Profil, Dialog, Verzeichnis und Filter (`profil-karte.tsx:40`, `mitglied-dialog.tsx:39`, `mitglieder-liste.tsx:43`, `mitglieder-verzeichnis.tsx:94`).
- [x] `grep -rni abschluss src` → 0 Treffer. Testprojekt: `select=abschlussjahr` ergibt 42703, `select=anfangsjahr` ergibt 200.
- [ ] BUG-2 (Medium): Der Feldhinweis „Noch im Studium? Dann dein voraussichtliches Jahr." stammt noch vom Abschlussjahr.
- [ ] BUG-5 (Low): Die Datenbank erlaubt `anfangsjahr` bis 2100. Design.md verspricht, dass die DB die Grenze selbst prüft.

#### AC-23: Bestehende Werte werden umgerechnet (Abschlussjahr − 3)
- [x] `jahrgang_studienbeginn.sql:4-5`. Im Testprojekt eingespielt (`select=anfangsjahr` ergibt 200). Das Formular lädt den Wert, er ist also korrigierbar (`profil-formular.tsx:44`).
- [ ] BUG-8 (Low): Für Abschlussjahre 1990–1992 widerspricht die Umrechnung der Untergrenze 1990.

## Edge Cases

#### EC-1: Doppeltes Profil ausgeschlossen
- [x] Garantie: `profiles.id` ist PK (`profiles.sql:5`), es gibt kein Insert-Recht (`:30-31`), Speichern ist ein reines Update (`profil.actions.ts:88-89`).

#### EC-2: Netzwerkfehler beim Speichern, Eingaben bleiben erhalten
- [x] Fehler, die der Server zurückgibt, werden gemeldet und die Eingaben bleiben erhalten (`profil.actions.ts:93-95`, Test `profil.actions.test.ts:105`).
- [ ] BUG-3 (Medium): Ein echter Transportfehler wird nicht abgefangen. Gegenprobe im Scratchpad (`mockRejectedValue(new TypeError("Failed to fetch"))`): Die Fehlergrenze greift, das Formular ist weg.

#### EC-3: Kurzvorstellung mit Zähler, höchstens 500 Zeichen
- [x] `profil-formular.tsx:273-276`, `profil.schema.ts:49`, DB `profil_felder.sql:38`. Test `profil-formular.test.tsx:71`.

#### EC-4: Zwei Tabs speichern, der letzte Stand gewinnt
- [x] Garantie laut design.md: einfaches Update (`profil.actions.ts:89`).
- [ ] BUG-11 (Low): Mit Foto kann über zwei Tabs ein Verweis auf eine gelöschte Datei entstehen.

#### EC-5: Ohne Foto erscheinen Initialen
- [x] `profil-foto-gross.tsx:19`, `profil.rules.ts:57-60`. Test `profil-ansicht.test.tsx:48`. Zusätzlicher QA-Test für die Initialen im Header: `src/lib/supabase/profilfoto.test.ts`.

#### EC-6: Falscher Dateityp oder zu groß
- [x] `foto-feld.tsx:42-45`, `profil.schema.ts:15,80-83`, `bild.ts:34-43`. Tests `profil-formular.test.tsx:137`, `profil.actions.test.ts:162`, `bild.test.ts:49`.

#### EC-7: Konto löschen entfernt auch Fotos
- [x] `konto.data.ts:20-28`, siehe AC-16 und BUG-9.

#### EC-8: Upload scheitert, das Foto bleibt
- [x] Fehler, die der Server zurückgibt, werden behandelt (`foto-feld.tsx:64-68`, Test `profil-formular.test.tsx:171`).
- [ ] BUG-3: Bei einem Netzwerkausfall verschwindet das Formular ohne Meldung (Gegenprobe). Es gibt kein „Erneut versuchen" als Aktion.

#### EC-9: Verworfene Entwürfe werden aufgeräumt
- [x] Speichern löscht alles außer dem aktuellen Foto (`profil.actions.ts:50-54,91-92`). Test `profil.actions.test.ts:123-138`.
- [ ] BUG-1 und BUG-9: Wer die Seite einfach verlässt, lässt Entwürfe bis zum nächsten Speichern liegen. In dieser Zeit sind sie für andere Mitglieder lesbar.

## Sicherheits-Audit

- [x] Authentifizierung: `/profil` und `/profil/bearbeiten` liefern ohne Sitzung 307. Server Actions ohne Sitzung leiten zum Login (`profil.actions.ts:36-39`).
- [x] Autorisierung, Datenschicht: RLS nur auf die eigene Zeile, Spalten-Grants, Sicht mit `security_barrier`. Alle anon-Schreibproben (Tabelle, Bucket) werden abgelehnt.
- [ ] BUG-1 (Medium): Die Storage-Lese-Policy gilt bucketweit.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei eingeloggten Nutzern. Aufgabe fürs Team.
- [x] Eingabevalidierung und XSS: Zod in der Server Action, React-Escaping, LinkedIn-Regex in Zod und DB (siehe AC-10). SQL läuft nur parametrisiert über PostgREST.
- [ ] BUG-5 (Low): Die DB-Prüfregeln sind weicher als das Zod-Schema. Mit dem eigenen Token gehen per direktem PATCH durch: Stadt mit Ziffern, `anfangsjahr` bis 2100, Namen nur aus Leerzeichen, doppelte Interessen.
- [!] Rate Limiting (`profilSpeichern`, `fotoEntwurfHochladen`): NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Hinweis: Jeder Entwurf legt eine neue Datei an, sharp dekodiert bis zu 5 MB, und nichts drosselt das.
- [!] Brute Force und Enumeration: NICHT VERIFIZIERT. PROJ-4 prüft keine Zugangsdaten (siehe PROJ-2).
- [ ] BUG-4 (Medium): Das Profilformular hat kein `method="post"`. Vor der Hydration würden personenbezogene Daten in die URL geraten.
- [x] Keine Secrets im Client-Bundle: Im Bundle stehen nur `sb_publishable_…` und der Turnstile-Site-Key. Im Code werden nur `NEXT_PUBLIC_SUPABASE_URL`, `…_ANON_KEY` und `…_TURNSTILE_SITE_KEY` verwendet.
- [x] Sensible Daten in Antworten (Besucher): `profiles` liefert `[]`, die Sicht und `rpc/profil_vollstaendig` liefern 42501. `anonymous_users:false` (keine anonymen Konten mit Rolle `authenticated`).
- [!] Security-Header: NICHT VERIFIZIERT, fehlen lokal app-weit, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Build EXIT 0.
- [x] Keine Features mit Status „Deployed". Mitbenutzte Teile wurden ausgeloggt geprüft:
  - öffentliche Seiten liefern 200
  - geschützte Bereiche liefern 307, `/wissen` liefert 308
  - Shell auf `/` vorhanden
  - Umbenennung `abschlussjahr` → `anfangsjahr` ist in `profil_vollstaendig()` nachgezogen
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-5, 6, 7 und 9 mit Profildaten.

## Unit-Tests aus diesem QA-Lauf
- `src/lib/supabase/profilfoto.test.ts` (neu, siehe PROJ-3-Bericht) deckt die Initialen und das Signieren der Profilfotos ab. Rot-Probe gemacht.
- Darüber hinaus keine neuen Tests. Die Profil-Logik (`profil.schema`, `profil.rules`, `bild`, `staedte.rules`, Actions) ist schon abgedeckt. BUG-7 zeigt, dass ein Test toten Code abdeckt; neue Tests würden daran nichts ändern.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Laufzeit aller eingeloggten Abläufe: AC-1, AC-4, AC-5, AC-9, AC-11, AC-12, AC-16 bis AC-19, AC-21, Anzeige zu AC-22, EC-1 bis EC-9. Ebenso AC-8 mit fremder Zeile und fremdem Foto-Ordner sowie die Direkt-PATCH-Proben zu BUG-5. **Aufgabe fürs Team** (keine Testkonten, Turnstile).
- [!] Browserdarstellung: rundes Foto, Datalist-Verhalten, Zuschneiden, Dialog mit Esc und Fokus, Responsive bei 375/768/1440 px, Cross-Browser.
- [!] EC-2/EC-8 im echten Browser offline: nur per Komponenten-Gegenprobe (jsdom) belegt.
- [!] Ob im Testprojekt Profile mit Jahrgang über 2027 liegen (BUG-8): mit anon nicht lesbar.
- [!] Rate Limiting (optional) und Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Profilfotos bucketweit lesbar, auch Entwürfe und Fotos unvollständiger Profile
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Storage-Lese-Policy für den ganzen Bucket statt nur für veröffentlichte Dateien
- **Sweep:** `grep -n -A3 "on storage.objects for select" supabase/migrations/*.sql | grep -E "using \(bucket_id = '[a-z]+'\);"` → 3 Treffer (profilfotos, beitragsbilder, gruppenbilder). Relevant ist hier `profilfotos` (`profil_felder.sql:85-88`).
- **Schritte (nur eingeloggt, zwei Konten):**
  1. A wählt ein Foto (Entwurf) und schließt den Tab.
  2. B ruft mit eigenem Token `POST /storage/v1/object/list/profilfotos {"prefix":"<A-id>"}` auf, danach `…/object/sign/profilfotos/<A-id>/<datei>`.
  3. Erwartet: B sieht nur veröffentlichte Fotos vollständiger Profile.
  4. Tatsächlich laut Policy: B listet und signiert alles, auch Entwürfe. Außerdem lassen sich so die Konto-IDs aller Mitglieder mit Foto auflisten. Das umgeht den Grundsatz, fremde Profile nur über die Sicht zu lesen.

#### BUG-2: Feldhinweis zum Jahrgang stammt noch vom Abschlussjahr
- **Severity:** Medium (führt zu falsch gespeicherten Jahrgängen)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Texte aus der alten Feldbedeutung nach der Umdeutung nicht nachgezogen
- **Sweep:** `grep -rn "voraussichtlich" src` → 1 Treffer (`src/features/profil/profil-formular.tsx:243`)
- **Schritte:**
  1. `/profil/bearbeiten` öffnen.
  2. Unter „Jahrgang (Studienbeginn)" steht „Noch im Studium? Dann dein voraussichtliches Jahr."
  3. Wer noch studiert, trägt deshalb das voraussichtliche Abschlussjahr ein. Weil es bis zum nächsten Jahr gültig ist, wird es angenommen und als falscher Jahrgang gespeichert (AC-22).

#### BUG-3: Netzwerkfehler beim Speichern oder Foto-Upload lässt das Formular verschwinden
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Server-Action-Aufrufe im Client ohne Behandlung von Transportfehlern (kein try/catch, keine Fehlergrenze). Gleiche Klasse wie PROJ-2 BUG-9.
- **Sweep:** `find src/app -name error.tsx -o -name global-error.tsx | wc -l` → 0; `grep -rln useActionState src | grep -v .test.` → 12 Client-Komponenten; dazu `foto-feld.tsx:62-70` (`startTransition` ohne try/catch)
- **Schritte:**
  1. `/profil/bearbeiten` öffnen, Felder ändern.
  2. Netzwerk auf offline stellen.
  3. Speichern oder ein Foto übernehmen.
  4. Erwartet (EC-2, EC-8): Meldung, die Eingaben bleiben erhalten.
  5. Tatsächlich (Gegenprobe in jsdom): Die Fehlergrenze greift, das Formular und die Eingaben sind weg. In der App führt das ohne `error.tsx` zur Standard-Fehlerseite von Next.

#### BUG-4: Profilformular ohne `method="post"`, vor der Hydration landen PII in der URL
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Formular mit `onSubmit`, aber ohne `method="post"` als Rückfallebene
- **Sweep:** Formulare mit `onSubmit` ohne `method`/`action` → 2 Treffer: `src/features/profil/profil-formular.tsx:191` und `src/features/chats/nachricht-eingabe.tsx:27` (PROJ-7)
- **Schritte:**
  1. `/profil/bearbeiten` bei langsamem Netz öffnen und absenden, bevor JavaScript geladen ist.
  2. Erwartet: POST oder ein gesperrter Button.
  3. Tatsächlich: natives GET auf `/profil/bearbeiten?vorname=…&stadt=…&linkedin=…`. Nach der Hydration verhindert react-hook-form das, die PROJ-2-Formulare lösen es mit `method="post"` und gesperrtem Button.

#### BUG-5: Datenbank-Prüfregeln weicher als das Zod-Schema
- **Severity:** Low (betrifft nur die eigene Zeile, eine freigegebene Stadt sehen aber andere)
- **Status:** Deferred
- **Class:** DB-Constraints weiter als die serverseitige Validierung, entgegen design.md („Die Grenzen prüft die Datenbank zusätzlich selbst")
- **Sweep:** none (manueller Abgleich, 4 Abweichungen):
  - Stadt ohne Ziffernverbot (`profil_felder.sql:37`)
  - `anfangsjahr between 1990 and 2100` (`jahrgang_studienbeginn.sql:7-8`)
  - Namen nur aus Leerzeichen zulässig
  - doppelte Interessen zulässig
- **Schritte (nur eingeloggt):** `PATCH /rest/v1/profiles?id=eq.<eigene-id>` mit eigenem JWT und `{"stadt":"Hauptstr. 5, 68159 Mannheim","anfangsjahr":2099}`. Laut Constraints wird das angenommen.

#### BUG-6: Datenschutz-Hinweis an der Kurzvorstellung unvollständig
- **Severity:** Low
- **Status:** Deferred
- **Class:** Datenschutz-Hinweis am Feld unvollständig gegenüber der AC
- **Sweep:** `grep -n "HINWEIS_KURZ\s*=" src/features/profil/profil-formular.tsx` → 1 Treffer
- **Schritte:** Formular öffnen. Unter „Kurzvorstellung" steht nur „Bitte keine sensiblen Angaben …". Dass nur eingeloggte Mitglieder das Feld sehen (AC-15), fehlt.

#### BUG-7: Stadtvorschläge ohne Zwei-Buchstaben-Schwelle, die getestete Regel ist nicht angeschlossen
- **Severity:** Low
- **Status:** Deferred
- **Class:** Getestete Regel-Funktion nicht an die Oberfläche angeschlossen (der Test deckt toten Code)
- **Sweep:** Exportierte Funktionen in `src/**/*.rules.ts`, die außerhalb ihrer Datei nur in Tests vorkommen → 3 Treffer: `staedte.rules.ts stadtVorschlaege`, `chats.rules.ts anzahlUngelesen`, `wissen.rules.ts formatEinfuegen`. Die letzten beiden werden in PROJ-7 und PROJ-9 bewertet.
- **Schritte:** `grep -rn stadtVorschlaege src | grep -v test` liefert nur die Definition. Die Datalist hängt alle 136 Städte an, wann Vorschläge erscheinen, entscheidet der Browser.

#### BUG-8: Umrechnung Abschlussjahr − 3 widerspricht für 1990–1992 der Untergrenze 1990
- **Severity:** Low (im Testprojekt durchgelaufen, produktiv gibt es noch keine Daten)
- **Status:** Deferred
- **Class:** Datenmigration ohne Prüfung gegen die geltenden Prüfregeln
- **Sweep:** `grep -n "^update " supabase/migrations/*.sql` (Treffer manuell gegen die Constraints lesen)
- **Schritte:**
  1. Ein Profil mit Abschlussjahr 1990–1992 wird zu 1987–1989 und verletzt AC-22. Je nach Reihenfolge der Constraints bricht die Migration ab.
  2. Umgekehrt ergibt ein altes Abschlussjahr über 2030 einen Jahrgang über 2027. Die DB nimmt das an, das Formular lehnt es beim nächsten Speichern ab.

#### BUG-9: Storage-`list()` ohne Paginierung beim Aufräumen und Löschen
- **Severity:** Low (hier: Entwürfe; das Medium für Beitragsbilder steht in PROJ-2 BUG-8)
- **Status:** Deferred
- **Class:** Storage-`list` ohne Paginierung
- **Sweep:** `grep -rn "\.list(" src | grep -v test` → 3 Treffer (`profil.actions.ts:51`, `konto.data.ts:22`, `wissen.actions.ts:39`)
- **Schritte:** Mehr als 100 liegengebliebene Entwürfe im eigenen Ordner, dann speichern oder das Konto löschen. Nur die ersten 100 werden gelöscht.

#### BUG-10: Direkter Upload umgeht die Metadaten-Entfernung
- **Severity:** Low (nur eigene Daten, bewusste Umgehung)
- **Status:** Deferred
- **Class:** Direkte Storage- bzw. REST-Schreibzugriffe umgehen die Server-Verarbeitung
- **Sweep:** none
- **Schritte:** Mit eigenem Token eine WebP-Datei mit EXIF in den eigenen Ordner laden und `foto_pfad` per PATCH darauf setzen. Die DB prüft nur den Ordner (`profil_felder.sql:42`).

#### BUG-11: Foto-Verweis auf gelöschte Datei bei zwei Tabs
- **Severity:** Low
- **Status:** Deferred
- **Class:** Referenz auf eine Speicherdatei wird ohne Existenzprüfung übernommen
- **Sweep:** `grep -n "foto_pfad: neuerPfad" src/features/profil/profil.actions.ts` → 1 Treffer
- **Schritte:**
  1. Tab A lädt einen Entwurf hoch.
  2. Tab B speichert, `ordnerAufraeumen` löscht den Entwurf.
  3. Tab A speichert. `foto_pfad` zeigt jetzt auf eine gelöschte Datei, das Foto ist stillschweigend weg und es erscheinen Initialen.

## Weitere Hinweise (kein Bug)
- Nach dem erfolgreichen Update ruft `profilSpeichern` noch `eigenesProfil` auf (`profil.actions.ts:91`). Wirft das, meldet die App „schiefgelaufen", obwohl gespeichert wurde.

## Zusammenfassung
- **Acceptance Criteria:** 23 AC und 9 EC.
  - Mit Medium-Bug: AC-7/AC-12/EC-9 (Foto-Policy), AC-22 (Hinweistext), EC-2/EC-8 (Transportfehler).
  - Mit Low-Bug: AC-6, AC-14, AC-15, AC-16, AC-20, AC-23, EC-4.
  - Im Code und in den Tests bestanden: alle übrigen.
  - Das eingeloggte Laufzeitverhalten ist durchgehend NICHT VERIFIZIERT.
- **Bugs:** 11 insgesamt (0 Critical, 0 High, 4 Medium, 7 Low). Open: 0, Deferred: 11. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 6 von 10 Prüfungen verifiziert, 2 als Bug (BUG-1, BUG-4), 4 NICHT VERIFIZIERT (Autorisierung zwischen zwei Nutzern, Rate Limiting, Brute Force (gehört zu PROJ-2), Security-Header (gehört zu `/deploy`)).
- **Production Ready:** JA. Keine Critical- oder High-Bugs. Wichtige Einschränkung: Das Feature liegt komplett hinter dem Login, also ist **kein eingeloggter Ablauf zur Laufzeit geprüft**, nur Code, Tests, RLS und Besucher-Proben.
- **Empfehlung:** Vor dem Deploy das Profil einmal im Browser durchklicken: anlegen, Foto, Jahrgang, Sichtbarkeits-Schalter, Vorschau. BUG-1 und BUG-2 sind schnell behoben, am besten mit `/build PROJ-4 deferred`.

> „Production Ready: JA" heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
