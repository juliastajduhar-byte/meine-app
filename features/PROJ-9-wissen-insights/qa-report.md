# QA-Testergebnisse – PROJ-9 Insights

**Getestet:** 2026-11-22, dritte Re-Verifikation (erster Lauf 2026-11-17, Re-Verifikationen 2026-11-19 in `343bc2e` und `710d4c8`)
**App-URL:** Dev-Server dieses Repos (`probe.kind: http`). Die Lane hat auf http://localhost:3000 geprüft, weil der für sie gestartete Server auf :3001 nicht antwortete; beide laufen aus diesem Arbeitsordner. Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`.
**Tester:** QA Engineer (KI). Ein unabhängiger `qa-engineer`-Lauf mit den Scopes Akzeptanz → Sicherheit → Regression, beschränkt auf den Diff, zusammengeführt von der /qa-Session. Die /qa-Session hat BUG-19 und den neuen High-Befund (BUG-24) selbst mit dem echten Modul nachgemessen.
**Scope:** Re-Verifikation des Fix-Commits `615858d` (BUG-19).
- Bezug: `git log -1 --format=%H -- features/PROJ-9-wissen-insights/qa-report.md` → `710d4c8`; `git diff --stat 710d4c8..HEAD` → 3 Dateien.
- Einzige geänderte Produktionsdatei: `src/features/wissen/wissen.rules.ts`. Dazu `wissen.rules.test.ts` (nur Zusätze) und eine Zeile in `design.md`.
- Keine Migration und keine geteilte Datei im Diff, deshalb lief eine Lane statt der vollen Auffächerung.
- Geprüft: BUG-19 in der Breite seiner Klasse (Sweep neu, präparierte Eingaben gegen `zerlege`, `kurztext`, `markdownAlsDokument` und `FormatierterText` per SSR). Dazu ein differenzieller Vergleich alt gegen neu für normale Texte und alle AC/EC, deren Dateien den geänderten Code aufrufen (AC-1, 3, 6, 8, 12, EC-2, 4).
- Alles andere ist aus dem Bericht vom 2026-11-19 übernommen und als „unverändert, in diesem Lauf nicht erneut geprüft“ markiert.
- Geschlossene Bugs wurden laut Auftrag nur stichprobenartig nachgeprüft (BUG-1 und BUG-13 über die grüne Suite).

> Legende:
> - `[x]` in diesem Lauf geprüft (mit Beleg)
> - `[ ] BUG` als fehlerhaft belegt
> - `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
> - „unverändert“ heißt: früheres Ergebnis übernommen, nicht neu abgehakt
>
> **Rahmen:**
> - Insights liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Eingeloggtes Laufzeitverhalten ist **NICHT VERIFIZIERT**.
> - Belegt ist über Code, die Test-Suite, Messungen mit den echten Modulen (Node-Skripte im Scratchpad der Session: `own/`, `lane/`; `alt.ts` = `git show 710d4c8:…`, `neu.ts` = HEAD) und Proben als Besucher. `git status --short` war danach leer.

## Acceptance Criteria

#### AC-1: Liste mit Titel, Kurztext, Autor:in, Thema, Datum
- [x] Die Liste ruft `kurztext(b.text)` je Beitrag auf (`beitrags-liste.tsx:120`), per SSR über `src/app/insights/page.tsx:37`. Bei 30 000 realistischen Texten ist die Ausgabe gleich wie in `710d4c8` (Lane, `real.mjs`).
- [ ] **BUG-24 (High):** Ein Markdown-Text mit Leerzeichen-Polster blockiert `kurztext` rund 3,4 s, bei jedem Aufruf von `/insights`.
- [ ] BUG-25 (Low): Die Kurzvorschau weicht in zwei Grenzfällen von der alten Ausgabe ab.
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.
- BUG-23 (Medium, Deferred) unverändert.

#### AC-2: Filter nach Thema und Suche
- Unverändert seit 2026-11-19, in diesem Lauf nicht erneut geprüft. `beitraegeFiltern` ist nicht im Diff, `git diff 710d4c8..HEAD -- src/features/wissen/wissen.rules.ts` berührt nur `inline`, `nurText` und `kurztext`.

#### AC-3: Vollständiger Beitrag mit Autor:in und Datum
- [x] **BUG-19 behoben.** Die Gegenprobe aus dem Bericht (`("http://a.de ").repeat(200) + "[".repeat(7600)`) ergibt:
  - `zerlege`: 1,4 ms (alt 8 894 ms)
  - SSR von `FormatierterText` per `renderToString`: 4,7 ms (/qa-Session, `own/ssr.mjs`) bzw. 11,5 ms (Lane), alt 8 697 ms
- [x] Langsamster SSR-Fall bis 10 000 Zeichen: 66–71 ms (`"http://a" + "!"×9990 + "a"`, `"-" + " "×9998 + "\n"`). Gepolsterte Texte bis 210 000 Zeichen: `zerlege` ≤ 9 ms.
- [!] NICHT VERIFIZIERT: eingeloggt.
- BUG-6 (Low, Deferred) unverändert.

#### AC-4: Beitrag veröffentlichen mit Bestätigung
- Unverändert seit 2026-11-17, nicht erneut geprüft (`wissen.actions.ts` nicht im Diff). BUG-7 (Low, Deferred) besteht weiter.

#### AC-5: Pflichtfelder serverseitig geprüft
- Unverändert seit 2026-11-17, nicht erneut geprüft (`wissen.schema.ts` nicht im Diff).

#### AC-6: Bearbeiten und Löschen mit Rückfrage
- [x] Markdown-Beiträge öffnen im Editor über `markdownAlsDokument` (`beitrag-formular.tsx:40`). Die Ausgabe ist gleich wie alt (Lane: 1,03 Mio. Vergleiche, 0 Abweichungen). Laufzeit ≤ 78 ms bei 10 000 Zeichen.
- Sonst unverändert seit 2026-11-19. Die Bearbeiten-Seite lädt weiter das gekappte Dokument, siehe BUG-20.

#### AC-7: Nur Autor:innen ändern und löschen
- Unverändert seit 2026-11-19, nicht erneut geprüft (RLS und Actions nicht im Diff).
- Hinweis: Die Column-Grants auf `text` (`20261116190000_wissensbeitraege.sql:25-26`) sind der Angriffsweg von BUG-24.

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl` (Lane) auf `/insights`, `/insights/neu`, `/insights/<uuid>`, `/insights/<uuid>/bearbeiten`, `/insights?q=%3Cscript%3E` und `/dashboard` → 307 nach `/anmelden?weiter=…`.
- [x] `/wissen` → 308 nach `/insights`. `POST /insights/neu` mit `Next-Action` ohne Sitzung → 307.

#### AC-9, AC-10, AC-11, AC-13
- Unverändert seit 2026-11-17 bzw. 2026-11-19, nicht erneut geprüft (nicht im Diff).

#### AC-12: Formatierung (Überschrift, fett, Listen, Link)
- [x] `zerlege` liefert für normale und zufällige Texte dieselbe Ausgabe wie alt:
  - 30 000 realistische Texte (Links, Adressen mit Satzzeichen, Fett, Überschriften, Listen, CRLF) und 1,0 Mio. Zufallstexte: 0 Abweichungen (Lane, `real.mjs`, `diff.mjs`, `klass.mjs`)
  - Test „erkennt Links, Adressen und Fett genau wie vorher“ (`wissen.rules.test.ts`); das Literal entspricht der Ausgabe von `alt.ts`
- [x] Es wird kein Text verschluckt oder verdoppelt: Lane-Abgleich der Teile gegen den Quelltext, 600 000 Texte (`sec.mjs`), mit und ohne Fett.
- [x] SSR eines Mustertexts (Überschrift, Link, Fett, Adresse mit Punkt, beide Listenarten) ergibt das erwartete HTML. Der Punkt nach `https://a.de` bleibt außerhalb des Links (`own/ssr.mjs`).
- Sonst unverändert seit 2026-11-19. BUG-8, BUG-14 und BUG-21 (Low, Deferred) bleiben bestehen.
- [!] NICHT VERIFIZIERT: Formatierung beim Tippen (kein Browser).

#### AC-14 bis AC-20
- Unverändert seit 2026-11-19, nicht erneut geprüft. Editor, Bilder, `dokument-anzeige.tsx` und `wissen.dokument.rules.ts` sind nicht im Diff.

## Edge Cases

#### EC-2: Kein ausführbarer Code im Beitrag
- [x] `renderToString(FormatierterText)` gibt `<script>`, `<img onerror>` und `**<b>x</b>**` escaped als Text aus. `[x](javascript:alert(1))` bleibt Text (Lane und `own/ssr.mjs`).
- [x] Aus `[b](https://a.de/"><script>)` wird `href="https://a.de/%22%3E%3Cscript%3E"`. Alt und neu liefern identisches HTML.
- [x] Links bleiben auf http(s) beschränkt. Die Lane hat 636 000 Links mit `javascript:`, `JaVaScRiPt:`, `data:`, `vbscript:`, `file:` und `HTTPS://` erzeugt, dazu führende Leerzeichen und Steuerzeichen (`\u0000`, `\u001f`, `\u007f`, Zero-Width, BOM), `https:javascript:` und `https://javascript:…`.
  - Ergebnis: 0 hrefs außerhalb von http(s), jede href gleich `new URL(href).href`, auch in `markdownAlsDokument`.
  - Grundlage: `schema()` (`wissen.rules.ts:43-47`) und `sichereAdresse` (`:23-30`).

#### EC-4: Text zu lang
- [x] Die Speicherprüfung im App-Weg ist unverändert (`wissen.schema.ts:22` nicht im Diff).
- [ ] Zur Klasse von BUG-24: Die DB begrenzt nur `char_length(btrim(text))` (`20261116190000_wissensbeitraege.sql:10`). `btrim` entfernt nur `' '`. Per Direktschreiben lässt sich `text` deshalb beliebig mit Leerzeichen polstern, und der Markdown-Lesepfad kappt nicht (`wissen.data.ts:39`).
- BUG-18 und BUG-20 (Low, Deferred) unverändert.

#### EC-1, EC-3, EC-5, EC-6, EC-7, EC-8
- Unverändert seit 2026-11-17 bzw. 2026-11-19, nicht erneut geprüft (nicht im Diff). BUG-3 und BUG-4 (Medium, Deferred) bleiben bestehen.

## Sicherheits-Audit

- [x] **ReDoS, gemeldeter Weg (BUG-19):** geschlossen, siehe BUG-19.
- [ ] **ReDoS, Rest der Klasse (BUG-24, High, neu):** quadratische Regexe in `kurztext` und `inline`. Mit Polster: rund 3,4 s pro Aufruf von `/insights`.
- [x] **Eingabe und XSS:** siehe EC-2.
- [x] **Authentifizierung:** siehe AC-8.
- [x] **Secrets im Client-Bundle:** 29 öffentliche Chunks von `/`, `/anmelden` und `/registrieren` (Lane) → 0 Treffer für `sb_secret_`/`service_role`-Muster und 0 JWTs.
  - Weder `sb_publishable` noch die Projekt-URL tauchen in diesen Chunks auf. Deshalb liefen in diesem Lauf keine anon-REST-Proben, siehe NICHT VERIFIZIERT.
- [!] **Datenschicht anon, zwei Konten gegeneinander:** NICHT VERIFIZIERT in diesem Lauf. RLS und Migrationen sind nicht im Diff, das letzte Ergebnis vom 2026-11-19 bleibt unverändert.
- [!] **Rate Limiting:** NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Verstärkt BUG-24, weil Inserts unbegrenzt sind.
- [!] **Brute Force:** nicht anwendbar, PROJ-9 prüft keine Zugangsdaten.
- [x] **Zugangsdaten in der URL:** keine Formulare im Diff (`git diff --stat 710d4c8..HEAD`).
- [!] **Security-Header:** NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] **Test-Suite** (einmal vor der Lane, `npm test`): 80 Dateien, 452 Tests bestanden, EXIT 0. Das sind 7 Tests mehr als im letzten Lauf, alle neu aus `615858d`. Darin bestehen auch die Regressionstests der geschlossenen BUG-1, BUG-13 und BUG-15 (Stichprobe).
- [x] **Neue Tests können scheitern** (Lane, gegen `alt.ts`): „viele [ ohne ]“ 8 364 ms und „viele ](http:// ohne )“ 2 433 ms, beide über der Grenze von 200 ms.
  - Die übrigen vier Zeitfälle liegen schon mit dem alten Code unter 200 ms. Sie schützen nur vor künftigen Rückfällen.
  - Keiner der sechs Fälle deckt BUG-24 ab: Die Polster liegen über 10 000 Zeichen, und „nur Leerraum und Umbrüche“ ist mit rund 50 ms zu schwach.
- [x] **Prüf-Definitionen nicht abgeschwächt:** `git diff 710d4c8..HEAD -- '*.test.*'` enthält nur Zusätze. `package.json` und die Configs sind nicht im Diff.
- [x] **Aufrufer des geänderten Codes:** nur `formatierter-text.tsx:30`, `beitrags-liste.tsx:120` und `beitrag-formular.tsx:40`, alle in PROJ-9 (`grep -rn "zerlege\|kurztext\|markdownAlsDokument\|FormatierterText" src`).
  - Die Dashboard-Kachel (PROJ-5) importiert nur `datum` und `THEMA_NAMEN` (`src/features/dashboard/beitrags-vorschau.tsx:5`) und ist nicht betroffen.
- [x] **Deployed-Features:** keine (INDEX-Tabelle ohne „Deployed“).
- `npm run build` und der Migration-Round-Trip wurden übersprungen. Der Diff berührt nur eine reine Regeldatei ohne Imports außer Typen, `supabase/` ist nicht im Diff. Die Suite hat die Datei typgeprüft importiert. Letzter Build-Lauf: 2026-11-19.
- [!] **E2E-Suite:** Es gibt keine (`tests/` ohne Dateien).

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo, weil der Auftrag Änderungen außer an `qa-report.md` und INDEX ausschloss.
- Für den Fix von BUG-24 gehört ein Zeitmess-Test dazu: `kurztext` und `zerlege` mit `"x"×20 + "\n"×9980 + " "×200 000` unter 50 ms. Vorlage im Scratchpad: `own/pad.mts`, `own/liste.mts`.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **Alles Eingeloggte zur Laufzeit:** Liste, Beitrag, Bearbeiten, Dashboard-Kachel und der Angriffsweg von BUG-24. Grund: kein Testkonto, kein Login.
- [!] **Obergrenze des Polsters bei BUG-24:** Das Body-Limit von PostgREST bzw. dem Supabase-Gateway ist von hier nicht prüfbar. Gemessen bis 210 000 Zeichen.
- [!] **anon-REST gegen das Testprojekt:** in diesem Lauf nicht wiederholt, RLS nicht im Diff.
- [!] **Browser:** Darstellung, 375/768/1440 px, Konsole, Tastatur.
- [!] **Weitere offene Punkte:** Rate Limiting (optional), Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Beitragsinhalt am Server vorbei beschreibbar, präpariertes JSON legt `/insights` für alle lahm
- **Severity:** High
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Validierung nur in der Server Action, obwohl dieselbe Spalte per Column-Grant direkt beschreibbar ist und der Lesepfad der gespeicherten Struktur vertraut
- **Sweep (neu gelaufen):**
  - `grep -rnE "grant (insert|update)[^;]*to authenticated" supabase/migrations` → 4 Treffer, unverändert. Bewusst so gelassen (design.md, 2026-11-19: Abwehr über den Lesepfad).
  - `grep -rn "dokumentBereinigen(" src | grep -v test` → Definition plus 3 Aufrufer (`wissen.data.ts:42`, `wissen.actions.ts:43,51`), alle abgedeckt. Außerhalb von `src/features/wissen` liest niemand `wissensbeitraege`.
  - `grep -nE "bloecke\(p\.content|punkte\(b\.content" src/features/wissen/wissen.dokument.rules.ts` → 2 Treffer (`:155`, `:172`), beide jetzt beschränkt: `:155` steht hinter `tiefe >= MAX_TIEFE ? flach(…)`, `:172` erhöht die Tiefe. Ungeschützt: 0.
  - `grep -n "MAX_BILDER\|MAX_TEXT\|grenzen" src/features/wissen/wissen.data.ts` → 1 Treffer (`:42`, `{ grenzen: true }`).
- **Belege für den Abschluss:**
  1. **Keine Rekursion unterhalb von `MAX_TIEFE`:** Ab dort arbeitet `flach()` iterativ mit eigenem Stapel (`wissen.dokument.rules.ts:133-148`). `einzelBlock`, `inline` und `marken` steigen nicht ab (`:67-123`). Die Ausgabe hat höchstens Listentiefe 5, damit sind auch `alsText`, `bilderIn`, `bilderAnpassen` und die rekursive `BlockAnzeige` beschränkt.
  2. **Gegenprobe, frische Prozesse, echtes Modul (beide Lanes unabhängig):** `bulletList>listItem` mit 1 900 Ebenen (165 kB), 3 000 Ebenen (198 kB, Maximum unter 200 kB), 5 000 / 20 000 / 100 000 / 200 000 Ebenen (bis 13 MB), `orderedList`, gemischt mit Bild und Text je Ebene, listItem mit 8 000 Absätzen, sehr breite Dokumente, `paragraph` in `paragraph`, verschachtelte Marks und `attrs`, unbekannte Knoten mit `content`, `content` als Objekt, `__proto__`/`constructor`-Keys, auch als String gebaut und per `JSON.parse` gelesen. **Kein Wurf.** Laufzeit linear, bei 200 kB 0,3–3 ms, Maximum 23 ms bei 6,3 MB.
  3. **Kappen beim Lesen:** 190 000 Zeichen → 10 000; 1 500 Bilder → 10; 12 Bilder auf 12 Ebenen → 10; Reihenfolge bleibt erhalten. Speichern kappt nicht und meldet EC-4 weiter.
  4. **try/catch in `geprueft`** (`wissen.data.ts:40-48`) deckt alle drei Leser ab (`alleBeitraege`, `beitrag`, `neuesteBeitraege`, alle über `mitAutoren` → `roh.map(geprueft)`). Gegenprobe mit werfendem Getter: Beitrag leer, Nachbarn intakt, `console.error` aufgerufen.
- **Nicht mehr Teil dieses Bugs:** Ein Fall gleicher Folge („ein Mitglied legt Seiten für alle lahm“) über die Spalte `text` hat eine andere Ursache (Regex statt Struktur) und steht als BUG-19.

#### BUG-2: Eingerückte Listen und Bilder in Listen gehen beim Speichern still verloren
- **Severity:** High
- **Status:** Closed (Re-Verifikation 2026-11-19, Commit `746aec2`)
- **Class:** Server-Positivliste strenger als das Editor-Schema; im Editor erlaubte Inhalte werden ohne Meldung verworfen
- **Sweep:** `grep -n 'filter((k) => k.type === "paragraph")' src/features/wissen/wissen.dokument.rules.ts` → 0 Treffer; Klassen-Sweep über das echte Editor-Schema: alle 9 Knotentypen behandelt.
- **Ausnahme:** Ab 5 Ebenen wird flach gemacht, ohne Textverlust (design.md, Entscheidung 2026-11-19).

#### BUG-3: Netzwerkfehler beim Veröffentlichen löscht den getippten Beitrag
- **Severity:** Medium (gleiche app-weite Klasse wie PROJ-2 BUG-9 und PROJ-4 BUG-3)
- **Status:** Deferred (Entscheidung des Teams). Unverändert seit 2026-11-17.
- **Class:** Transportfehler von Server Actions nicht abgefangen, keine Fehlergrenze
- **Sweep:** `grep -rln "useActionState" src | grep -v test | wc -l` → 12 Dateien; `find src/app -name error.tsx` → 0
- **Schritte:** Beitrag schreiben, Netz trennen, „Veröffentlichen“. Erwartet (EC-5): Meldung, Text bleibt. Tatsächlich laut Code: Fehlergrenze greift, Editor-Inhalt ist weg.

#### BUG-4: Sehr hohe Bilder unter 5 MB scheitern mit „Da ist gerade etwas schiefgelaufen“
- **Severity:** Medium
- **Status:** Deferred (Entscheidung des Teams). `src/lib/bild.ts` nicht im Diff.
- **Class:** Die Ausgabe der Bildaufbereitung ist nicht durch das Storage-Limit begrenzt
- **Sweep:** `grep -n "resize(" src/lib/bild.ts` → 3 Treffer, nur `:66` ohne Höhenbegrenzung
- **Schritte:** JPEG 1600×9000 px, 4,46 MB hochladen; ohne Zuschnitt entsteht ein WebP von 7,91 MB über dem Bucket-Limit von 2 MB; allgemeine Fehlermeldung.

#### BUG-5: Signierte Bildadressen 1 h ohne Login abrufbar
- **Severity:** Low
- **Status:** Deferred. Unverändert seit 2026-11-17.
- **Class:** Signierte, zeitlich begrenzte URLs privater Buckets als Zugangskontrolle gegenüber Nicht-Mitgliedern
- **Sweep:** `grep -rn "createSignedUrl" src | grep -v test` → 2 Treffer (`src/lib/supabase/profilfoto.ts:11`)
- **Schritte:** `<img src>` eines Beitragsbilds in einem privaten Fenster ohne Login öffnen; lädt bis zu 1 h.

#### BUG-6: Ungültige Beitrags-ID führt zur Fehlerseite statt 404
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Dynamische Routen-Parameter ohne Formatprüfung vor der DB-Abfrage
- **Sweep:** `grep -rn "\.eq('id', id)" src/features | grep -v test` → 4 Treffer
- **Schritte:** Eingeloggt `/insights/abc` öffnen → 22P02 → Fehlerseite.

#### BUG-7: Bestätigung „Beitrag veröffentlicht.“ erscheint auf der Beitragsseite statt in der Liste
- **Severity:** Low (Spec-Drift)
- **Status:** Deferred. Unverändert.
- **Class:** Spec-Formulierung und gewählter Ablauf weichen ab, ohne `/refine`
- **Sweep:** none
- **Schritte:** Veröffentlichen führt nach `/insights/<id>?hinweis=beitrag-veroeffentlicht`; AC-4 sagt „in der Liste“.

#### BUG-8: `formatEinfuegen` ist toter Code mit Test und gibt AC-12 eine falsche Abdeckung
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Toter Code mit Test hält eine AC-Zuordnung am Leben
- **Sweep:** `grep -rn "formatEinfuegen" src | grep -v "\.test\."` → 1 Treffer (nur die Definition)

#### BUG-9: Doku-Stand weicht vom Code ab (T8, T16, T6, design.md, Spec)
- **Severity:** Low (Doku)
- **Status:** Deferred. Unverändert.
- **Class:** Feature-Doku nach `/refine` bzw. Umbenennung nicht nachgezogen
- **Sweep:** `grep -n "^- \[ \]" features/PROJ-9-wissen-insights/tasks.md` → 2 Treffer (T8, T16); `grep -n "src/app/wissen" features/PROJ-9-wissen-insights/tasks.md` → 1 Treffer

#### BUG-10: Fehler beim Löschen liegt hinter dem offenen Dialog
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Fehlermeldung außerhalb des aktiven Dialogs
- **Sweep:** none

#### BUG-11: Hochgeladene Bilder bleiben liegen, wenn man ohne „Abbrechen“ geht
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Aufräumen hängt an einem UI-Pfad statt an einer Frist
- **Sweep:** none

#### BUG-12: Pflicht-Bildbeschreibung nur im Browser, eingefügte fremde Bilder verschwinden still
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** Pflichtfeld nur clientseitig erzwungen; der Editor nimmt Inhalte an, die der Server verwirft
- **Sweep:** `grep -n 'alt || "Bild"' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:119`, nur verschoben)

#### BUG-13: Startnummer nummerierter Listen geht beim Speichern verloren
- **Severity:** Medium
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Server-Positivliste strenger als das Editor-Schema; ein Knoten-Attribut mit sichtbarer Wirkung wird verworfen
- **Sweep:** `grep -nE "start" src/features/wissen/wissen.dokument.rules.ts src/features/wissen/dokument-anzeige.tsx` → 8 Treffer (vorher 0); das Attribut wird behandelt und als `<ol start>` ausgegeben.
- **Beleg:** siehe AC-12 (Rundreise mit echtem Editor-Schema, Injektionsproben, Rot-Probe des Tests).
- **Rest derselben Klasse:** BUG-21 (Low).

#### BUG-14: Mail-, Telefon- und relative Links verschwinden still
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** wie BUG-13
- **Sweep:** `grep -n "isAllowedUri\|validate" src/features/wissen/beitrag-editor.tsx | wc -l` → 0; Server erlaubt nur http(s) (`wissen.dokument.rules.ts:56`).

#### BUG-15: „Bild einfügen“ ersetzt ein markiertes Bild
- **Severity:** Medium
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Einfügen auf eine Knoten-Auswahl ersetzt den Knoten statt an der Cursorstelle einzufügen
- **Sweep:** `grep -n "insertContent(" src/features/wissen/beitrag-editor.tsx` → 2 Treffer: `:77` im Nicht-Bild-Zweig von `bildEinfuegen`, `:137` Link-Einfügen nur bei leerer Auswahl. Ungeschützt: 0.
- **Beleg:** siehe AC-14 (jsdom-Gegenproben, Rot-Probe des Tests).
- **Am Rande, kein Bug:** Eine Textauswahl über ein Bild hinweg („Alles markieren“) ersetzt beim Einfügen auch das Bild. Das ist übliches Editorverhalten; EC-7 räumt die Datei auf.

#### BUG-16: Bildgröße in Editor und veröffentlichtem Beitrag nicht deckungsgleich
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** Zwei getrennte Größenregeln für dasselbe Bild
- **Sweep:** `grep -n "max-h-\[" src/features/wissen/beitrag-editor.tsx src/features/wissen/dokument-anzeige.tsx` → weiter 2 verschiedene Bildregeln (`beitrag-editor.tsx:39` `max-h-[420px] w-auto`, `dokument-anzeige.tsx:50` `max-h-[560px] w-full`), der dritte Treffer gehört zum Dialog.

#### BUG-17: Markierung des ausgewählten Bildes im Editor unsichtbar
- **Severity:** Low
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`; im Code und im ausgelieferten CSS, im Browser nicht gesehen)
- **Class:** shadcn-HSL-Tripel-Variable direkt als Farbwert verwendet, ohne `hsl()`
- **Sweep:** `grep -rnE "var\(--(foreground|background|border|ring|primary|muted|accent|card|popover|secondary|destructive|input)[a-z-]*\)" src | grep -v "hsl(var("` → 0 Treffer.

#### BUG-18: DB-Größengrenze für Beiträge ohne Meldung in der App
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** DB-Grenze ohne gleichlautende Prüfung im App-Schema
- **Sweep:** `grep -n "octet_length" supabase/migrations/*.sql` → 1 Treffer; `grep -rn "200000\|200_000" src` → 0 Treffer

#### BUG-19: Präparierter Markdown-Text blockiert den Server rund 9 s pro Aufruf
- **Severity:** High
- **Status:** Closed (dritte Re-Verifikation 2026-11-22, Commit `615858d`), für den gemeldeten Weg. Der Rest der Klasse ist BUG-24.
- **Class:** Superlineare Regex in einer Schleife über frei setzbaren Text auf dem Lesepfad (ReDoS)
- **Sweep (neu gelaufen):** `grep -rn "\.exec(rest)" src | grep -v "\.test\."` → 0 Treffer (vorher 3). `LINK`, `ADRESSE` und `FETT` sind entfernt. `inline()` liest jetzt in einem Durchlauf mit vorberechneten Nächster-Zeichen-Tabellen (`wissen.rules.ts:36-113`).
- **Belege für den Abschluss:**
  1. Gegenprobe aus dem Bericht, echtes Modul: `zerlege` 1,4 ms (alt 8 894 ms), `kurztext` 0,8 ms, `markdownAlsDokument` 0,9 ms. SSR von `FormatierterText` 4,7–11,5 ms (alt 8 697 ms).
  2. Weitere präparierte Eingaben bis 10 000 Zeichen (`own/redos.mts`, 23 Fälle) laufen in `zerlege` in ≤ 3,3 ms. Davon ausgenommen sind Satzzeichen-Läufe in einer Adresse: 67–93 ms, die gab es schon vor dem Fix (BUG-24).
     - Geprüfte Fälle: `[`, `]`, `[a](`, `[a](http://x`, `**a`, `*`, `h`, `http:`, lange Link-Beschriftung, Fett mit Link, Ziffern, Überschrift mit Leerraum, `\r`, Mischungen.
  3. Die Ausgabe für normale Texte ist unverändert (siehe AC-12).
  4. Die Rot-Probe der neuen Zeitmess-Tests gegen den alten Code scheitert wie erwartet (siehe Regression).

#### BUG-20: Lese-Kappung schneidet das Ende eines gültig gespeicherten Beitrags ab
- **Severity:** Low (seltener Pfad: Beitrag beginnt mit Leerzeichen und liegt nahe 10 000 Zeichen; beim erneuten Speichern über „Bearbeiten“ wird der Verlust dauerhaft)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Lese-Kappung zählt anders als die Speicherprüfung
- **Sweep:** `grep -n "budget.zeichen\|\.trim()" src/features/wissen/wissen.dokument.rules.ts src/features/wissen/wissen.schema.ts` → 7–8 Treffer; zur Klasse gehören das Budget (`wissen.dokument.rules.ts:87-90`) gegenüber der getrimmten Prüfung (`wissen.dokument.rules.ts:207`, `wissen.schema.ts:22`).
- **Schritte (Gegenprobe zweier Lanes unabhängig):**
  1. Dokument aus Absatz `"     "` (5 Leerzeichen) und Absatz `"x"×9995 + "ENDE!"`.
  2. Speichern: `beitragEingabe` meldet Erfolg (getrimmt genau 10 000 Zeichen).
  3. Lesen: Text-Länge 9 995, „ENDE!“ fehlt.
  4. Die Bearbeiten-Seite lädt das gekappte Dokument (`src/app/insights/[id]/bearbeiten/page.tsx:25`), Speichern schreibt es so zurück.
- **Gleiche Stelle:** `slice` schneidet mitten in einem Surrogatpaar (9 999 × „a“ + „😀😀“ → einsames `\ud83d`, angezeigt als „�“); betrifft nur Beiträge über 10 000 Zeichen.

#### BUG-21: Startnummer 0, über 10 000 und Buchstaben-Listen werden still verworfen
- **Severity:** Low
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Server-Positivliste strenger als das Editor-Schema (wie BUG-2, BUG-13), hier bei Attributwerten
- **Sweep:** `grep -n "start > 1 && start <= MAX_START\|type: null" src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:164`). Ein Klassen-Sweep über alle Editor-Attribute ist per grep nicht ausdrückbar.
- **Schritte:** „0. Schritt“ tippen → Editor `{start:0}`, gespeichert ohne Attribut, der Beitrag zeigt „1.“. Ebenso `10001. `, eingefügtes `<ol start="-5">`, und `<ol type="a" start="4">` (Editor Buchstaben, Beitrag Zahlen).

#### BUG-22: Lese-Kappung begrenzt nur Text und Bilder, nicht die Struktur
- **Severity:** Low (kein Absturz, Rendern unter 65 ms; nur über Direktschreiben)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Kappung auf Inhaltsmenge statt auf Ausgabeumfang
- **Sweep:** `grep -n "budget" src/features/wissen/wissen.dokument.rules.ts` → Budget nur in `inline` (Text) und `einzelBlock` (Bilder); Struktur, Marks und hrefs sind nicht erfasst (genauere Suche: none).
- **Schritte:** PATCH `inhalt` = Liste mit rund 9 000 leeren `listItem` (< 200 kB) → `/insights/<id>` zeigt rund 9 000 leere Aufzählungspunkte; bereinigt 479 kB JSON (2,4-fach). Ähnlich: 9 472 leere Überschriften, 8 648 Zeilenumbrüche, ein href mit 190 013 Zeichen, 10 000 doppelte Marks.

#### BUG-23: `/insights` schickt das volle `inhalt` aller Beiträge an den Browser
- **Severity:** Medium (Payload wächst mit Zahl und Größe der Beiträge, mit BUG-22 rund 479 kB je präpariertem Beitrag für jedes Mitglied bei jedem Aufruf)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation; das Team kann ihn auf Open stellen)
- **Class:** Server liefert ungenutzte Volldaten aller Zeilen an eine Client-Komponente
- **Sweep:** `grep -rn "alleBeitraege()\|neuesteBeitraege(" src --include='*.tsx' | grep -v test` → 2 Treffer; betroffen nur `src/app/insights/page.tsx:37` → `BeitragsListe` (`"use client"`, `beitrags-liste.tsx:1`), die `inhalt` nicht nutzt (`grep -c inhalt src/features/wissen/beitrags-liste.tsx` → 0). `alleBeitraege` hat kein `.limit()` (`wissen.data.ts:102`). Die Dashboard-Kachel ist Server-Komponente und nicht betroffen.
- **Schritte:** Mehrere Beiträge (präpariert oder lang) anlegen, `/insights` öffnen, RSC-Payload enthält alle Dokumente. Zur Laufzeit nicht gemessen (kein Konto).

#### BUG-24: Ein gepolsterter Markdown-Text blockiert `/insights` für alle, rund 3,4 s pro Aufruf (neu)
- **Severity:** High
  - Ein einziger Beitrag blockiert bei jedem Aufruf der Liste den Node-Prozess für alle Mitglieder, danach auch den Browser der Lesenden.
  - Gleiche Folge und gleiche Klasse wie BUG-19, andere Stelle.
  - Der Fehler war schon vor `615858d` da (alt 1 712 ms bei 110 000 Zeichen) und wurde in diesem Lauf gefunden.
- **Status:** Open
- **Class:** Quadratische Regex über frei setzbaren Text auf dem Lesepfad (ReDoS ohne Schleife). Verstärkt wird sie durch eine Längengrenze, die nur getrimmt zählt.
- **Ursache:**
  - `kurztext` nutzt weiter `.replace(/^\s*([-*]|\d+[.)])\s+/gm, "")` (`wissen.rules.ts:169`). Wegen `m` startet die Regex an jedem Zeilenanfang (auch `\r`), und `\s*` läuft über alle folgenden Umbrüche und Leerzeichen. Das ist quadratisch.
  - Die DB prüft nur `char_length(btrim(text)) between 20 and 10000` (`20261116190000_wissensbeitraege.sql:10`). `btrim` entfernt nur `' '`.
  - Markdown-Beiträge (`inhalt null`) werden beim Lesen nicht gekappt (`wissen.data.ts:39`).
  - Die Liste ruft `kurztext(b.text)` für jeden Beitrag ohne Limit auf (`beitrags-liste.tsx:120`, `wissen.data.ts:102`).
- **Messung** (echtes Modul, /qa-Session `own/pad.mts`, Lane `pad.mjs` unabhängig). Text `"x"×20 + "\n"×9980 + " "×N`, btrim-Länge jeweils 10 000, die DB-Prüfung besteht:

  | N | Länge | `kurztext` | `zerlege` |
  |---|---|---|---|
  | 20 000 | 30 000 | 430 ms | 2 ms |
  | 100 000 | 110 000 | 1 768 ms | 2 ms |
  | 200 000 | 210 000 | 3 370 ms | 2 ms |

- **Rest derselben Klasse bis 10 000 Zeichen** (quadratisch, je Aufruf beschränkt, summiert sich aber pro Beitrag in der Liste):
  - `kurztext`, Zeilen-Regex `:169`: 105–136 ms bei `"\n"×9999 + "x"` bzw. `"\r"×10000`. 50 solche Beiträge kosten rund 4 s pro Listenaufruf (`own/liste.mts`, alt gleich).
  - `[.,;:!?]+$` (`:92`) bei einer Adresse mit langem Satzzeichen-Lauf (`"http://a" + "!"×9990 + "a"`): `zerlege` 67–93 ms (alt gleich).
    - **Neu durch den Fix:** auch `kurztext` 75–112 ms, alt 0 ms, weil die Kurzvorschau jetzt `inline()` nutzt.
  - Zeilen-Regexe in `zerlege` (`:136-138`): je um 55 ms bei `"#"|"-"|"1." + " "×9998 + "\n"` (Lane).
- **Sweep:**
  - `grep -nE '\^\\s\*|\]\+\$/|\(\.\+\)\$/' src/features/wissen/wissen.rules.ts` → 5 Treffer (`:92`, `:136`, `:137`, `:138`, `:169`). Über 10 000 Zeichen hinaus ausnutzbar ist `:169`.
  - Längengrenze nur getrimmt: `grep -n "btrim(text)" supabase/migrations/*.sql` → 2 Treffer: `20261116190000_wissensbeitraege.sql:10` und `20261116150000_chats.sql:52` (PROJ-7, Nachrichten, nicht geprüft).
- **Schritte:**
  1. Als Mitglied mit vollständigem Profil mit eigenem Token `POST /rest/v1/wissensbeitraege` senden, Body `{autor_id: <eigene>, titel, thema, client_id, text: "x"×20 + "\n"×9980 + " "×200000}`, ohne `inhalt`. Die Column-Grants erlauben das (`…wissensbeitraege.sql:25-26`).
  2. Ein beliebiges Mitglied öffnet `/insights`.
  3. Erwartet: normale Ladezeit. Tatsächlich laut Messung: rund 3,4 s synchroner CPU-Block pro Aufruf.
  - Der App-Weg speichert getrimmt (`wissen.schema.ts:22`), deshalb braucht der Angriff Direktschreiben. Zur Laufzeit nicht ausgeführt (kein Konto). Die Obergrenze des Polsters (Body-Limit) ist nicht verifiziert.
- **Mögliche Abhilfe:**
  - `kurztext` erst auf einen kurzen Anfang schneiden (z. B. 2 000 Zeichen) und dann bereinigen, oder die Zeilenmarken zeilenweise mit verankerten Regexen ohne `m` entfernen.
  - `[.,;:!?]+$` durch eine Schleife vom Ende her ersetzen.
  - Die DB-Grenze auf `char_length(text)` bzw. ein Trimmen aller Leerzeichen umstellen.
  - Dazu ein Zeitmess-Test mit gepolstertem Text.

#### BUG-25: Kurzvorschau weicht in zwei Grenzfällen von der alten Ausgabe ab (neu)
- **Severity:** Low (nur bei kaputten oder ungewöhnlich zusammengeschriebenen Links; die neue Vorschau stimmt mit der vollen Ansicht überein)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Die Kurzvorschau liest Links jetzt wie die volle Ansicht, abweichend von der Aussage in `design.md` („Ergebnis für normale Texte unverändert“)
- **Sweep:** none. Eine Textsuche kann das nicht abbilden; Nachweis über den Klassen-Vergleich der Lane (`klass.mjs`): rund 14 % der Zufallstexte weichen ab, alle in den zwei Klassen unten, Rest 0.
- **Schritte:**
  - `kurztext("[a](http://[)")`: alt `a`, neu `[a](http://[)`.
  - `kurztext("http://[k](http://a)")`: alt `http://k`, neu `http://[k](http://a)`.
  - Bei 30 000 realistischen Texten: 0 Abweichungen.

## Zusammenfassung
- **Acceptance Criteria:** 20 AC und 8 EC.
  - In diesem Lauf geprüft (Aufrufer des geänderten Codes): AC-1, 3, 6, 8, 12 und EC-2, 4. Im Code, in den Tests und in den Messungen bestanden, mit Ausnahme von BUG-24. Darstellung und Eingeloggtes sind nicht verifiziert.
  - Mit High-Bug: AC-1 und EC-4 (BUG-24).
  - Übernommen und unverändert: alle übrigen AC und EC.
- **Re-Verifikation:**
  - **BUG-19 geschlossen.** Der Sweep findet 0 Treffer, die Gegenprobe dauert 1,4 ms statt 8,9 s, das SSR rund 5–12 ms statt 8,7 s.
  - Die Ausgabe normaler Markdown-Beiträge ist in `zerlege` und `markdownAlsDokument` unverändert: 1,03 Mio. Vergleiche, 0 Abweichungen.
- **Neue Befunde:** BUG-24 (High, Open) und BUG-25 (Low, Deferred).
- **Bugs:** 25 insgesamt (0 Critical, 4 High, 7 Medium, 14 Low).
  - Closed: 6 (BUG-1, 2, 13, 15, 17, 19).
  - Open: 1 (BUG-24, High).
  - Deferred: 18.
- **Sicherheit:** 10 Prüfungen.
  - 5 verifiziert ohne Befund.
  - 1 neuer High-Bug (BUG-24).
  - 4 NICHT VERIFIZIERT: Datenschicht und zwei Konten (nicht im Diff, kein Konto), Rate Limiting, Security-Header, Brute Force (nicht anwendbar).
- **Production Ready:** **NEIN.** BUG-24 (High) ist offen.
- **Empfehlung:** `/build PROJ-9` für BUG-24 nach Klasse, danach `/qa PROJ-9` als Re-Verifikation.
  - Alle quadratischen Regexe in `wissen.rules.ts` beseitigen (`:92`, `:136-138`, `:169`).
  - Die getrimmte Längengrenze in der DB schließen.
  - Einen Zeitmess-Test mit gepolstertem Text ergänzen.
  - Dieselbe `btrim`-Grenze bei PROJ-7 (`20261116150000_chats.sql:52`) separat prüfen.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
