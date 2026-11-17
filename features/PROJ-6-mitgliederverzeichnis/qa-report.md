# QA-Testergebnisse – PROJ-6 Mitgliederverzeichnis mit Karte

**Getestet:** 2026-11-17
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `full` (erster QA-Lauf)

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Das Verzeichnis liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist deshalb über Code, Migrationen und Unit-Tests sowie Proben als Besucher. Das eingeloggte Laufzeitverhalten ist **NICHT VERIFIZIERT** (Aufgabe fürs Team). AC-11 ist laut Spec gestrichen (2026-11-16). Die Karte lädt nichts von Dritten.

## Acceptance Criteria

#### AC-1: Liste mit Foto bzw. Initialen, Name, Studiengang, Jahrgang, Stadt
- [x] `src/features/mitglieder/mitglieder-liste.tsx:27-50`, Initialen als Fallback in `src/components/profil-avatar.tsx:21-27`. Test `mitglieder-liste.test.tsx:28`.
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.

#### AC-2: Suche nach Namen oder Begriff
- [x] Suche nach „Vorname Nachname“ funktioniert (`mitglieder.rules.ts:44`).
- [ ] BUG-1 (Medium): Beruf, Interessen und Kurzvorstellung sind nicht durchsuchbar, und „Nachname Vorname“ findet niemanden.

#### AC-3: Filter Studiengang, Stadt, Jahrgang sofort; Liste und Karte gemeinsam; zurücksetzen
- [x] Liste und Karte rechnen aus denselben gefilterten Daten (`mitglieder-verzeichnis.tsx:44-46`). „Filter zurücksetzen“ setzt alles zurück (`:38-41`). Tests `mitglieder-verzeichnis.test.tsx:39,47`, `mitglieder.rules.test.ts:37`.
- [ ] BUG-2 (Medium): Die Filter wirken nicht sofort. Jeder Wechsel ist ein Server-Roundtrip, der alle Profile neu lädt.

#### AC-4: Leerer Treffer mit Hinweis und „Filter zurücksetzen“
- [x] `mitglieder-verzeichnis.tsx:130-139`. Test `mitglieder-verzeichnis.test.tsx:66`.

#### AC-5: Karte mit Ballungsräumen (Städte im Umkreis von 25 km zusammen), ohne Personen
- [x] Eigene SVG-Karte ohne fremden Dienst (`deutschland-karte.tsx:36-39`). Je Region ein Kreis mit Zahl und Name des Zentrums, keine Personen. Der Raum Mannheim mit Heidelberg, Ludwigshafen und Worms ist korrekt.
- [ ] BUG-3 (Medium): Die Zuordnung „erstes Zentrum der Liste im Umkreis“ trennt 47 Städtepaare, die höchstens 25 km auseinanderliegen.

#### AC-6: Klick öffnet das Profil mit nur freigegebenen Feldern
- [x] `mitglieder-liste.tsx:24,61`, `mitglied-dialog.tsx:34-48`. Die Daten kommen nur aus der Sicht `profile_fuer_mitglieder`, die nicht freigegebene Felder leert (`supabase/migrations/20261117200000_jahrgang_studienbeginn.sql:24-27`). Test `mitglieder-liste.test.tsx:44`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-7: „Nachricht schreiben“ öffnet den Einzelchat
- [x] `mitglied-dialog.tsx:22` ruft `einzelchatOeffnen` auf (`src/features/chats/chats.actions.ts:84-95`), dieses die RPC `einzelchat_oeffnen`. Gegen doppelte Einzelchats schützt `einzel_schluessel text unique` mit `on conflict do nothing` (`20261116150000_chats.sql:10,233-235`).
- [ ] BUG-4 (Medium): Wer selbst ein unvollständiges Profil hat, bekommt nur „Das geht hier leider nicht.“
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-8: Nicht freigegebene Felder nie sichtbar, auch nicht über Filter
- [x] anon: Die Sicht liefert 401/42501, `profiles` liefert `[]`. Gefälschte JWTs gegen die Sicht liefern 401 PGRST301.
- [x] Code: Die Sicht leert Stadt, Beruf und LinkedIn ohne Freigabe, zeigt nur vollständige Profile und hat `security_barrier`. Der Server liest nur die Sicht (`mitglieder.data.ts:11,26,35`), `foto_pfad` wird entfernt (`:15`), die E-Mail nie gelesen. Test `mitglieder.data.test.ts:27-45`.
- [x] Stadtfilter, Auswahlliste und Karte lesen nur die bereits geleerte `stadt` (`mitglieder.rules.ts:47,60,87`).
- [ ] BUG-5 (Low): Das ganze Verzeichnis mit allen freigegebenen Feldern geht vorab an jeden eingeloggten Client.
- [!] NICHT VERIFIZIERT: RSC-Payload eines eingeloggten Mitglieds, zwei Konten gegeneinander.

#### AC-9: Bei vielen Mitgliedern seitenweise laden
- [x] Angezeigt wird seitenweise in 20er-Schritten mit „Weitere anzeigen (n übrig)“ (`mitglieder-liste.tsx:12-15,56-59`). Test `mitglieder-liste.test.tsx:37`.
- [ ] BUG-5 (Low): Geladen werden immer alle Profile, ohne `range`/`limit` (`mitglieder.data.ts:26`). Die Spec sagt „geladen“, design.md hat das bewusst in „angezeigt“ umgedeutet.

#### AC-10: Nur eingeloggt erreichbar
- [x] `curl /dashboard/mitglieder` liefert 307 auf `/anmelden?weiter=%2Fdashboard%2Fmitglieder`, mit Filtern in `weiter`. Ebenso mit `RSC: 1` und gefälschten Cookies. 25 Aufrufe in Folge: alle 307. Code: `src/proxy.ts:7-14`, `src/app/dashboard/layout.tsx:11`, `mitglieder.data.ts:23-24`.

#### AC-12: Mitglieder ohne bekannte Stadt nur in der Liste
- [x] `mitglieder.rules.ts:60-64` (`ohneKarte`), die Liste ist davon unabhängig. Tests `mitglieder.rules.test.ts:56`, `deutschland-karte.test.tsx:31`.
- [ ] BUG-7 (Low): Der Hinweistext passt nicht für eine freigegebene, aber unbekannte Stadt.

#### AC-13: Klick auf einen Kreis filtert die Liste, mit Chip und „×“
- [x] `deutschland-karte.tsx:51`, `mitglieder-verzeichnis.tsx:109-123`, `mitglieder.rules.ts:41,48`. Tests `mitglieder-verzeichnis.test.tsx:53`, `deutschland-karte.test.tsx:20`.

#### AC-14: Kreise für Screenreader beschriftet
- [x] `<button>` mit `aria-label` „Mannheim und Umgebung, 12 Mitglieder“ und `aria-pressed`, das SVG ist `aria-hidden` (`deutschland-karte.tsx:37,46-51`). Test `deutschland-karte.test.tsx:11`.
- [!] NICHT VERIFIZIERT: Ausgabe mit einem echten Screenreader, Tab-Reihenfolge.

## Edge Cases

#### EC-1: Niemand mit Stadt, Hinweis statt Karte
- [x] `deutschland-karte.tsx:31-34`. Test `deutschland-karte.test.tsx:36`.

#### EC-2: Kreisgröße wächst gedämpft, kleine Kreise oben
- [x] `kreisGroesse` mit 18–44 px über die Wurzel der Anzahl, große Kreise zuerst gezeichnet (`mitglieder.rules.ts:73,77-80`). Test `mitglieder.rules.test.ts:76`.
- [!] NICHT VERIFIZIERT: Überdeckung im Rendering. Benachbarte Zentren liegen bei 460 px Kartenbreite nur etwa 18 px auseinander (siehe BUG-3).

#### EC-3: Kein „Nachricht schreiben“ beim eigenen Profil
- [x] Client: `mitglied-dialog.tsx:50`. Server: `einzelchat_oeffnen` lehnt `p_mit = v_ich` ab (`chats.sql:226-228`). Test `mitglieder-liste.test.tsx:53`.

#### EC-4: Karte lädt nicht, Liste bleibt
- [x] Ein Renderfehler der Karte wird von `BereichFehlergrenze` aufgefangen, die Liste bleibt (`mitglieder-verzeichnis.tsx:146-153`). Scheitern die Foto-Signaturen, erscheinen Initialen (`profilfoto.ts:26-28`).
- [ ] „Erneut versuchen“ erholt sich nie. Siehe PROJ-5 BUG-1, gleiche Komponente.
- [ ] Scheitert die gemeinsame Abfrage, fällt die ganze Seite aus. Siehe PROJ-3 BUG-3 (kein `error.tsx`).

#### Weitere Edge Cases
- [ ] BUG-8 (Low): Ein unbekannter `region`-Wert in der URL filtert unsichtbar auf 0 Treffer.
- [ ] BUG-9 (Low): Das Suchfeld synchronisiert sich nach „Zurück“ im Browser nicht mit der URL.
- [ ] BUG-10 (Low): Mobil steht die Liste vor der Karte, design.md sagt „Karte oben“.
- [ ] BUG-11 (Low): Freitext-Städte erscheinen je nach Schreibweise mehrfach in der Auswahlliste.

## Sicherheits-Audit

- [x] Authentifizierung: siehe AC-10. Die Server Action `mitgliedProfilLaden` gibt ohne Sitzung `{}` bzw. 307 zurück und prüft die UUID (`mitglieder.actions.ts:9`).
- [x] Autorisierung für anon: Sicht, `profiles` und `rpc/profil_vollstaendig` sind gesperrt (siehe AC-8).
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Mitgliedern. Braucht zwei Testkonten. Garantie: Spalten-CASE in der Sicht plus RLS „read own row“.
- [x] Eingabe und Injection: Filter aus der URL gehen durch Zod (`mitglieder.schema.ts:4-14`) und wirken nur im Browser. Kein Filterwert erreicht eine Datenbankabfrage. Die einzige `.or()`-Suche mit Nutzereingabe (PROJ-7, `chats.data.ts:210-216`) lässt nur Buchstaben, Ziffern, Leerzeichen und Bindestrich durch, mit `node` gegengeprüft.
- [x] XSS: Kein `dangerouslySetInnerHTML`. LinkedIn-`href` ist per DB-Constraint auf `https://(www.)linkedin.com/` beschränkt.
- [x] Karte nur auf Stadtebene: aggregierte Punkte je Ballungsraum, keine Koordinaten pro Person, kein Geocoding (`mitglieder.rules.ts:59-77`, `staedte.rules.ts:217-220`).
- [ ] BUG-6 (Low): Der Suchbegriff (meist ein Personenname) landet als `?q=` in der URL.
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP).
- [!] Brute Force: nicht anwendbar, PROJ-6 prüft keine Zugangsdaten.
- [x] Keine Secrets im Client-Bundle. `profile_fuer_mitglieder` kommt im Bundle nicht vor, die Seite ist dynamisch.
- [x] Zugangsdaten in der URL: PROJ-6 hat keine `<form>`.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`. Der Profilfoto-Bucket ist bucketweit lesbar, siehe PROJ-4 BUG-1.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Darin sind 7 Testdateien zu PROJ-6 und `staedte.rules.test.ts`. Gegenprobe einzeln: `mitglieder-verzeichnis.test.tsx` 5/5 grün.
- [x] Es gibt keine Features mit Status „Deployed“. Öffentliche Seiten liefern 200, geschützte 307. Der Seitenleisten-Eintrag und `/netzwerk` führen auf `/dashboard/mitglieder`. Die Umbenennung `abschlussjahr` → `anfangsjahr` ist bei allen Lesern der Sicht nachgezogen.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-4, 5, 7 und 9.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. Die Regeln (`mitglieder.rules`, `staedte.rules`, Schema, Daten) sind schon abgedeckt. Für BUG-3 lief eine Analyse im Scratchpad (`probe/paare.ts`, `probe/analyse.ts`), die die 47 getrennten Städtepaare zählt. Der passende Regressionstest gehört zum Fix in `/build`.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Eingeloggte Laufzeit von AC-1 bis AC-7, AC-9, AC-12 bis AC-14 und EC-1 bis EC-4: **Aufgabe fürs Team**.
- [!] RSC-Payload eines eingeloggten Mitglieds und Autorisierung zwischen zwei Konten.
- [!] Server-Roundtrip und Neuladen der Avatare beim Filtern (BUG-2): aus dem Code belegt, braucht DevTools mit Login.
- [!] Kreis-Überdeckung bei 375, 768 und 1440 px, Tastatur und Screenreader: kein Browser.
- [!] Rate Limiting (optional), Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Suche nur über den Namen
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Suchumfang schmaler als der Vertrag
- **Sweep:** `grep -n "includes(begriff)" src/features/mitglieder/mitglieder.rules.ts` → 1 Treffer (Zeile 44)
- **Schritte:**
  1. Ein Mitglied hat den Beruf „UX Designerin“ freigegeben.
  2. Im Verzeichnis nach „Designerin“ suchen.
  3. Erwartet: AC-2 („Namen oder Begriff“, die User Story nennt den Beruf).
  4. Tatsächlich: „Niemand passt zu deiner Suche.“ Auch „Nachname Vorname“ findet niemanden.

#### BUG-2: Filter lösen einen Server-Roundtrip mit komplettem Neuladen aus
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Client-Filterzustand über die URL an eine dynamische Server-Seite gekoppelt, die den kompletten Datensatz neu lädt
- **Sweep:** `grep -rn "router.replace" src/features | grep -v test` → 5 Treffer in 3 Dateien:
  - `mitglieder-verzeichnis.tsx:35,40`
  - `chats/gruppen-uebersicht.tsx:33`
  - `wissen/beitrags-liste.tsx:40,95`
- **Schritte:**
  1. Eingeloggt einen Studiengang wählen.
  2. Erwartet (AC-3 und design.md: „einmal geladen und im Browser gefiltert“): Der Filter wirkt sofort.
  3. Tatsächlich laut Code: `router.replace` führt dazu, dass die Seite `alleMitglieder()` neu ausführt und alle Fotos neu signiert. Die Avatare laden neu, und das `<select>` springt bis zur Antwort auf den alten Wert zurück, weil es keinen Pending-Zustand gibt.

#### BUG-3: Ballungsräume trennen nahe Städte
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Greedy First-Match-Clustering statt nächstgelegener bzw. transitiver Zuordnung
- **Sweep:** Skript im Scratchpad (`probe/paare.ts` auf einer Kopie von `src/lib/staedte.rules.ts:194-205`) → 47 Städtepaare mit ≤ 25 km Abstand landen in verschiedenen Kreisen; 10 Städte hängen nicht am nächsten Zentrum
- **Schritte:**
  1. Mitglieder in Oberhausen und in Mülheim an der Ruhr (5,2 km Abstand) eintragen.
  2. Erwartet (AC-5): ein gemeinsamer Ballungsraum.
  3. Tatsächlich: zwei Kreise, „Essen“ und „Düsseldorf“. Mülheim liegt 9,6 km von Essen entfernt, wird aber Düsseldorf (23,5 km) zugeordnet. Weitere Beispiele: Solingen und Remscheid (7,5 km), Duisburg und Moers (9,7 km).
  4. Die engsten Zentrenpaare liegen auf der Karte nur 17,6 bis 18,6 px auseinander, Kreise bis 44 px überdecken sich also.

#### BUG-4: Unvollständiges eigenes Profil führt bei „Nachricht schreiben“ zu einer unklaren Fehlermeldung
- **Severity:** Medium (Heuristik 9)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Fehlerfälle unter einem generischen Fehlercode zusammengefasst
- **Sweep:** `grep -n "not public.profil_vollstaendig(v_ich) or" supabase/migrations/*.sql` → 1 Treffer (`20261116150000_chats.sql:226`)
- **Schritte:**
  1. Mit einem Konto ohne Namen oder Studiengang das Verzeichnis öffnen. Das Layout prüft nur den Login.
  2. Ein fremdes Profil öffnen und „Nachricht schreiben“ wählen.
  3. Erwartet: „Leg zuerst dein Profil an …“. Die Meldung `PROFIL_FEHLT` gibt es bereits (`chats.actions.ts:24`), die Schwesterfunktionen werfen `profil_unvollstaendig`.
  4. Tatsächlich: „Das geht hier leider nicht.“ Der Code liegt in PROJ-7, der Weg dorthin führt über PROJ-6.

#### BUG-5: Verzeichnis lädt vorab alle Profile mit allen freigegebenen Feldern
- **Severity:** Low (kein Leck nicht freigegebener Daten)
- **Status:** Deferred
- **Class:** Listenansicht liefert vorab volle Profildaten statt nur der Listenfelder (Datensparsamkeit, AC-9 „seitenweise geladen“)
- **Sweep:** `grep -rn "kurzvorstellung, interessen, linkedin" src | grep -v test` → 3 Treffer, relevant: `mitglieder.data.ts:11`, `wissen.data.ts:55` (PROJ-9)
- **Schritte:**
  1. Als Mitglied `/dashboard/mitglieder` laden.
  2. Der Flight-Payload enthält alle vollständigen Profile mit Kurzvorstellung, Interessen, Beruf, LinkedIn und signierten Foto-URLs, auch wenn nur 20 angezeigt werden.
  3. Da die Registrierung offen ist und es keine Domain-Beschränkung gibt, kann jedes bestätigte Konto das Verzeichnis mit einem Request abziehen.
  4. PROJ-7 AC-31 lädt Profile dagegen bewusst erst beim Klick.

#### BUG-6: Personenname als Suchbegriff in der URL
- **Severity:** Low (laut design.md:10 gewollt; `security.md` verbietet PII in URLs)
- **Status:** Deferred (Team-Entscheidung: hinnehmen oder `q` nur im Zustand halten)
- **Class:** Such- bzw. Filterzustand mit personenbezogenem Begriff im Query-String
- **Sweep:** `grep -rnE '\.set\("q"' src | grep -v test` → 3 Treffer. Nur `mitglieder-verzeichnis.tsx:29` sucht nach Personen.
- **Schritte:**
  1. Im Verzeichnis „Müller“ eingeben und Enter drücken.
  2. Die Adresse lautet `/dashboard/mitglieder?q=M%C3%BCller` und landet so in Verlauf und Server-Logs.
  3. Läuft die Sitzung ab, steht der Name zusätzlich in `weiter=`.

#### BUG-7: Kartenhinweis falsch bei freigegebener, aber unbekannter Stadt
- **Severity:** Low
- **Status:** Deferred
- **Class:** Hinweistext deckt nicht alle Fälle ab
- **Sweep:** `grep -n "ohne freigegebene Stadt" src/features/mitglieder/deutschland-karte.tsx` → 1 Treffer (Zeile 83)
- **Schritte:** Ein Mitglied gibt die Stadt „Kleinkleckersdorf“ frei. Der Hinweis lautet „… ohne freigegebene Stadt nicht auf der Karte“, obwohl die Stadt freigegeben ist.

#### BUG-8: Unbekannter Region-Wert in der URL filtert unsichtbar
- **Severity:** Low
- **Status:** Deferred
- **Class:** Filterwert ohne Anzeige
- **Sweep:** none
- **Schritte:** `/dashboard/mitglieder?region=Foo` ergibt 0 Treffer (`mitglieder.rules.ts:41`), aber keinen Chip (`mitglieder-verzeichnis.tsx:48`). Nur „Filter zurücksetzen“ hilft.

#### BUG-9: Suchfeld nach Browser-„Zurück“ nicht mit der URL synchron
- **Severity:** Low
- **Status:** Deferred
- **Class:** URL-State nicht synchronisiert
- **Sweep:** `grep -rn "useState(filter\." src/features` → 1 Treffer (`mitglieder-verzeichnis.tsx:23`)
- **Schritte:**
  1. Suchen.
  2. Im Browser zurückgehen.
  3. Die Liste filtert weiter mit dem alten Text.

#### BUG-10: Mobil steht die Karte unter der Liste
- **Severity:** Low (Abweichung vom Design, Rendering nicht geprüft)
- **Status:** Deferred
- **Class:** Reihenfolge im DOM entspricht nicht dem Design
- **Sweep:** none
- **Schritte:** `order` greift erst ab `lg` (`mitglieder-verzeichnis.tsx:126,145`). Mobil steht die Karte unter einer langen Liste, design.md sagt „Karte oben“.

#### BUG-11: Freitext-Städte mehrfach in der Auswahlliste
- **Severity:** Low
- **Status:** Deferred
- **Class:** Freitext wird nicht normalisiert
- **Sweep:** none
- **Schritte:** „weinheim“ und „Weinheim“ erscheinen getrennt, und der Filter vergleicht exakt (`mitglieder.rules.ts:47,87`).

## Zusammenfassung
- **Acceptance Criteria:** 13 aktive AC (AC-11 gestrichen) und 4 EC.
  - Mit Medium-Bug: AC-2, AC-3, AC-5, AC-7.
  - Mit Low-Bug: AC-8, AC-9, AC-12.
  - Im Code und in den Tests bestanden: AC-1, AC-4, AC-6, AC-10, AC-13, AC-14, EC-1 bis EC-3.
  - Zur Laufzeit per HTTP geprüft: nur AC-10. Die eingeloggte Laufzeit ist NICHT VERIFIZIERT.
- **Bugs:** 11 insgesamt (0 Critical, 0 High, 4 Medium, 7 Low). Open: 0, Deferred: 11. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team. Dazu kommen Verweise auf PROJ-3 BUG-3, PROJ-4 BUG-1 und PROJ-5 BUG-1.
- **Sicherheit:** 7 von 10 Prüfungen verifiziert. NICHT VERIFIZIERT sind die Autorisierung zwischen zwei Mitgliedern, Rate Limiting und die Security-Header (`/deploy`). Brute Force ist nicht anwendbar.
- **Production Ready:** JA. Keine Critical- oder High-Bugs. Zur Laufzeit wurde nur der Zugriffsschutz geprüft.
- **Empfehlung:** Vor dem Deploy das Verzeichnis eingeloggt durchklicken: Suche, Filter, Karte und „Nachricht schreiben“. BUG-1 bis BUG-4 am besten gesammelt mit `/build PROJ-6 deferred`.

> „Production Ready: JA“ heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
