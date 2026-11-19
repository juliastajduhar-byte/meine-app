# QA-Testergebnisse – PROJ-9 Insights

**Getestet:** 2026-11-19, zweite Re-Verifikation (erster Lauf 2026-11-17, erste Re-Verifikation 2026-11-19 in `343bc2e`)
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Drei unabhängige `qa-engineer`-Läufe (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session. Den neuen High-Befund (BUG-19) hat die /qa-Session selbst mit dem echten Modul nachgeprüft.
**Scope:** Re-Verifikation des Fix-Commits `8a146a3`.
- Bezug: `git log -1 --format=%H -- features/PROJ-9-wissen-insights/qa-report.md` → `343bc2e`; `git diff --stat 343bc2e..HEAD` → 11 Dateien.
- Geänderte Produktionsdateien: `src/app/globals.css` (eine Zeile), `src/features/wissen/{beitrag-editor.tsx, dokument-anzeige.tsx, wissen.data.ts, wissen.dokument.rules.ts, wissen.schema.ts}`. Keine Migration (`git diff --stat 343bc2e..HEAD -- supabase` leer).
- Mehr als drei Produktionsdateien und eine geteilte Datei (`globals.css`), deshalb lief die volle Auffächerung.
- Geprüft: BUG-1 (Rest) nach Fehlerklasse samt Sweeps, BUG-13, BUG-15, BUG-17, die vom Diff berührten Deferred-Bugs (BUG-12, 14, 16, 18) und alle AC/EC, deren Dateien im Diff liegen. Alles andere ist übernommen und als „unverändert, in diesem Lauf nicht erneut geprüft“ markiert.

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund) · „unverändert“ = früheres Ergebnis übernommen, nicht neu abgehakt
>
> **Rahmen:**
> - Insights liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Eingeloggtes Laufzeitverhalten ist **NICHT VERIFIZIERT**.
> - Belegt ist über Code, die Test-Suite, Gegenproben mit den echten Modulen (Node-Skripte und Vitest-Einzeldateien im Scratchpad der Session; Repo danach sauber, `git status --short` leer) und Proben als Besucher.
> - Laut Auftrag hat das Team Startnummer (BUG-13) und Einfügen hinter einem markierten Bild (BUG-15) im Browser getestet. Das ist eine Angabe des Teams, kein Beleg aus diesem Lauf.

## Acceptance Criteria

#### AC-1: Liste mit Titel, Kurztext, Autor:in, Thema, Datum
- [x] Die Liste bleibt stabil bei 3 000 Listenebenen (198 kB, Maximum unter der DB-Grenze) und bei einem Dokument, das beim Lesen wirft: Der Beitrag erscheint leer, die Nachbarn bleiben intakt (Gegenprobe Akzeptanz-Lane über das echte `wissen.data.ts` mit gemocktem Supabase; `wissen.data.ts:38-48,66`).
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.
- Hinweis: BUG-23 (Medium, Deferred): Die Liste schickt das volle `inhalt` aller Beiträge an den Browser.

#### AC-2: Filter nach Thema und Suche
- [x] Such- und Kurztext kommen aus `alsText` des gekappten Dokuments (`wissen.data.ts:43`). Gegenprobe: 190 000 gespeicherte Zeichen → Text-Länge 10 000. Die Filterlogik ist nicht im Diff.

#### AC-3: Vollständiger Beitrag mit Autor:in und Datum
- [x] `beitrag()` liefert höchstens 10 signierte Bilder (Gegenprobe). `DokumentAnzeige` gibt `<ol start>` aus (`dokument-anzeige.tsx:56`, Test `dokument-anzeige.test.tsx` „Startnummer“).
- [ ] BUG-19 (High): Ein Beitrag im Markdown-Format (`inhalt null`) mit präpariertem Text blockiert beim Öffnen den Server rund 8–9 s.
- BUG-6 (Low, Deferred) unverändert.
- [!] NICHT VERIFIZIERT: eingeloggt.

#### AC-4: Beitrag veröffentlichen mit Bestätigung
- Unverändert seit 2026-11-17, in diesem Lauf nicht erneut geprüft (`wissen.actions.ts` nicht im Diff: `git log 343bc2e..HEAD -- src/features/wissen/wissen.actions.ts` leer). BUG-7 (Low, Deferred) besteht weiter.

#### AC-5: Pflichtfelder serverseitig geprüft
- Unverändert seit 2026-11-17. `MAX_TEXT` ist nur umgezogen: Definition jetzt `wissen.dokument.rules.ts:9`, weiter exportiert von `wissen.schema.ts:2,9`, Wert 10 000 (`grep -rn "MAX_TEXT" src`).

#### AC-6: Bearbeiten und Löschen mit Rückfrage
- Unverändert seit der ersten Re-Verifikation 2026-11-19. Hinweis: Die Bearbeiten-Seite lädt das beim Lesen gekappte Dokument (`src/app/insights/[id]/bearbeiten/page.tsx:25`), siehe BUG-20.

#### AC-7: Nur Autor:innen ändern und löschen
- [x] anon-REST gegen das Testprojekt: `wissensbeitraege` GET, HEAD, POST, PATCH (`inhalt`, `text`) und DELETE → alle 401 `42501`. RLS unverändert (`20261116190000_wissensbeitraege.sql:39-46`, nicht im Diff).
- [x] Server Actions `beitragSpeichern`, `beitragsbilderVerwerfen`, `beitragsbildHochladen`, `beitragLoeschen` per POST ohne Sitzung auf `/insights/...` → 307 vom Proxy (`src/proxy.ts:6-15`). Jede Action prüft die Sitzung (`wissen.actions.ts:63-64,124-125,148-149,179`).
- [!] NICHT VERIFIZIERT: zweites Konto gegen fremden Beitrag, PATCH mit eigenem Token (kein Testkonto).
- Die Column-Grants auf `inhalt`, `text` und `bearbeitet_am` bestehen bewusst weiter (design.md, Entscheidung 2026-11-19: Abwehr über den Lesepfad). Der Lesepfad für `inhalt` hält jetzt, der für `text` nicht (BUG-19).

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl -s -o /dev/null -w "%{http_code} %{redirect_url}"`: `/insights`, `/insights/neu`, `/insights/<uuid>`, `/insights/<uuid>/bearbeiten`, `/insights/abc`, `/insights?q=%3Cscript%3E`, `/dashboard` → 307 nach `/anmelden?weiter=…`; `/wissen`, `/wissen/neu`, `/wissen/abc/bearbeiten` → 308 nach `/insights…`.

#### AC-9: Beiträge werden mit dem Konto gelöscht
- Unverändert seit der ersten Re-Verifikation 2026-11-19 (keine Migration und kein Konto-Code im Diff).

#### AC-10, AC-11, AC-13
- Unverändert seit 2026-11-17, in diesem Lauf nicht erneut geprüft. Der Diff berührt Themen, `insights/neu/page.tsx` und `beitrag-ansicht.tsx` nicht.

#### AC-12: Formatierung (Überschrift, fett, Listen, Link)
- [x] BUG-13 behoben: Die Startnummer bleibt erhalten. Gegenprobe mit dem echten Editor-Schema (`beitragsErweiterungen`) in jsdom: Eingaberegel „3. “ → `{start:3}` → gespeichert `{start:3}` → `<ol start="3">` in Editor und `DokumentAnzeige`; eingefügtes `<ol start="7">` bleibt 7.
- [x] Nur ganze Zahlen 2 bis 10 000 werden übernommen (`wissen.dokument.rules.ts:162-165`). Injektionsversuche (`'3" onmouseover="x'`, `"5"`, `3.5`, `NaN`, `Infinity`, `1e400`, `true`, `[5]`, Objekte mit `toString`/`valueOf`, `start` über `__proto__`) werden verworfen (beide Lanes, `renderToString`).
- [ ] BUG-21 (Low): Startnummer 0, Startnummern über 10 000 und `<ol type="a">` werden still verworfen.
- BUG-8 (Low, Deferred) und BUG-14 (Low, Deferred) unverändert.
- [!] NICHT VERIFIZIERT: Formatierung beim Tippen, Tastenkürzel (kein Browser).

#### AC-14: Bilder im Text
- [x] BUG-15 behoben: `bildEinfuegen` (`beitrag-editor.tsx:74-78`) fügt bei markiertem Bild per `insertContentAt(selection.to)` dahinter ein, sonst am Cursor. Gegenprobe in jsdom: markiertes Bild am Ende → `['01','02']`; markiertes Bild im Listenpunkt → beide bleiben im Listenpunkt und überstehen die Positivliste; Cursor im Text → neues Bild am Cursor, das alte bleibt. Test `beitrag-editor.test.ts`.
- [x] Die Grenze von 10 Bildern bleibt (`beitrag-editor.tsx:268`, `voll={anzahlBilder(...) >= MAX_BILDER}`), `bildEinfuegen` ist der einzige Einfügeweg (`:269-270`).
- BUG-4 (Medium, Deferred) nicht im Diff. BUG-12 (Low, Deferred) unverändert.
- [!] NICHT VERIFIZIERT: im Browser, auch Auswahl/Fokus nach dem Radix-Dialog.

#### AC-15: Erstes Bild als Titelbild in Liste und Dashboard
- [x] Titelbild ist das erste Bild des gekappten Dokuments in Lesereihenfolge (`wissen.data.ts:93`). Gegenprobe: Bilder abwechselnd oben und tiefer als `MAX_TIEFE` → ungekappt 00…13, gekappt 00…09; `neuesteBeitraege` mit 1 500 Bildern → Titelbild = erstes Bild, 10 Bilder im Inhalt.

#### AC-16: Bilder nur für Mitglieder, verkleinert, ohne Metadaten
- [x] Storage `beitragsbilder` als anon: `list` → `[]`, Upload → 403 RLS, `DELETE` → `[]`, `public/…` → „Bucket not found“, `sign` → `NoSuchKey`.
- Aufbereitung (`src/lib/bild.ts`) nicht im Diff, unverändert seit der ersten Re-Verifikation. BUG-5 (Low, Deferred) unverändert.

#### AC-17, AC-18
- Unverändert seit der ersten Re-Verifikation 2026-11-19. Der Diff an `beitrag-editor.tsx` berührt Dialog und Zuschnitt nicht (Akzeptanz-Lane, Vergleich mit `git show 343bc2e:…`).

#### AC-19: Bildgröße Klein, Mittel, Groß
- [x] Editor-Erweiterungen unverändert, nur als `beitragsErweiterungen` exportiert (`beitrag-editor.tsx:55-67`).
- [x] BUG-17 behoben: `globals.css:167` `outline: 2px solid hsl(var(--foreground))`; so auch im ausgelieferten CSS des Dev-Servers (`curl` auf den CSS-Chunk, Zeile 4640). Der Selektor `.beitrag-editor img.ProseMirror-selectednode` gilt nur im Editor (`grep -rn "beitrag-editor" src` → nur `beitrag-editor.tsx:108`).
- BUG-16 (Low, Deferred) unverändert.
- [!] NICHT VERIFIZIERT: Darstellung bei 375/768/1440 px, Sichtbarkeit des Rahmens, Tastatur (kein Browser).

#### AC-20: Bildposition Links, Mitte, Rechts mit Umfließen
- [x] Positivliste und Anzeige unverändert; `position` mit Injektion wird weiter verworfen (Sicherheits-Lane, `renderToString`).
- [!] NICHT VERIFIZIERT: Umfließen, Handy-Darstellung, Tastatur (kein Browser).

## Edge Cases

#### EC-1: Doppeltes Absenden
- Unverändert seit 2026-11-17.

#### EC-2: Kein ausführbarer Code im Beitrag
- [x] Bilder, Absätze und Überschriften laufen in beiden Pfaden (`bloecke` und `flach`) durch dasselbe `einzelBlock` (`wissen.dokument.rules.ts:100-123`). Bild-`alt` mit `" onerror=` wird escaped, `src` und `javascript:` aus der DB verworfen, `java\nscript:` und `" javascript:"` als href verworfen, `"` → `%22`. 0× `dangerouslySetInnerHTML`/`innerHTML` in `src`.
- [x] Tiefe Verschachtelung führt nicht mehr zum Stack-Überlauf (BUG-1, siehe unten). Kein Prototype Pollution über `__proto__`/`constructor`-Keys.

#### EC-3: Noch keine Beiträge
- Unverändert seit 2026-11-17.

#### EC-4: Text zu lang
- [x] Speichern meldet weiter, statt still zu kappen: `dokumentAus` ruft `dokumentBereinigen` ohne `grenzen` (`wissen.actions.ts:51`), Länge aus `alsText` (`:69`), `.max(MAX_TEXT)` (`wissen.schema.ts:22`). Gegenprobe: 15 000 Zeichen → „Dein Beitrag ist zu lang – bitte höchstens 10.000 Zeichen.“ Der Test „kappt beim Lesen …“ prüft auch, dass ohne `grenzen` nicht gekappt wird.
- [x] Beim Lesen wird auf 10 000 Textzeichen und 10 Bilder gekappt (`wissen.data.ts:42`, Budget `wissen.dokument.rules.ts:191`).
- [ ] BUG-20 (Low): Lese-Kappung und Speicherprüfung zählen verschieden (führende Leerzeichen); ein gültig gespeicherter Beitrag verliert beim Lesen sein Ende.
- BUG-18 (Low, Deferred) unverändert.

#### EC-5: Netzwerkfehler beim Speichern
- Unverändert seit 2026-11-17. BUG-3 (Medium, Deferred) besteht weiter.

#### EC-6: Bild zu groß oder falscher Typ
- [x] Die Bildgrenze im Dialog ist unverändert (`beitrag-editor.tsx:268`), `bildEinfuegen` umgeht sie nicht. Sonst unverändert seit der ersten Re-Verifikation. BUG-4 (Medium, Deferred).

#### EC-7: Verworfene Bilder werden aufgeräumt
- [x] Das Aufräumen liest ungekappt (`wissen.actions.ts:43`), Bilder jenseits der Lesegrenze gelten also als genutzt und werden nicht fälschlich gelöscht. Der Löschweg „ersetztes Bild“ (BUG-15) entfällt. BUG-11 (Low, Deferred) unverändert.

#### EC-8: Abbrechen nach dem Zuschneiden
- Unverändert seit der ersten Re-Verifikation 2026-11-19.

## Sicherheits-Audit

- [x] **Authentifizierung:** siehe AC-7 und AC-8.
- [x] **Datenschicht, anon:** siehe AC-7 und AC-16. Außerdem `profile_fuer_mitglieder` → 401, `rpc/profil_vollstaendig` → 401.
- [x] **BUG-1-Rest (Lesepfad `inhalt`):** geschlossen, siehe BUG-1.
- [ ] **BUG-19 (High, neu):** ReDoS im Markdown-Lesepfad über die Spalte `text`. Ein Mitglied kann den Server pro Seitenaufruf rund 8–9 s blockieren.
- [ ] **BUG-22 (Low) und BUG-23 (Medium), neu:** Die Lese-Kappung begrenzt keine Strukturknoten; die Liste schickt alle Volldaten an den Browser.
- [!] NICHT VERIFIZIERT: zwei Konten gegeneinander, PATCH mit eigenem Token, BUG-19/23 gegen die laufende App (kein Testkonto). Ob PostgREST/Postgres mehrere tausend Ebenen in `jsonb` annimmt (für das Ergebnis egal, das Modul übersteht 100 000). Der catch-Zweig von `geprueft` zur Laufzeit (mit keiner Eingabe auslösbar).
- [x] **Eingabe und XSS:** siehe EC-2 und AC-12.
- [!] **Rate Limiting:** NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Inserts sind per Action und per Grant unbegrenzt.
- [!] **Brute Force:** nicht anwendbar, PROJ-9 prüft keine Zugangsdaten.
- [x] **Zugangsdaten in der URL:** Formulare nicht im Diff; `inhalt` geht per Server-Action-POST (`beitrag-formular.tsx:63`); `/anmelden` hat `method="post"`.
- [x] **Secrets im Client-Bundle:** 35 Chunks von `/`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/kontakt`: 0 Treffer für `sb_secret_`, `service_role`, `TURNSTILE_SECRET`, `sk_live`, `sk_test`, `SUPABASE_SERVICE` außer dem Schutzcode aus `schluessel.ts`; nur ein publishable-Schlüssel, 0 JWTs.
- [!] **Security-Header:** NICHT VERIFIZIERT, Aufgabe von `/deploy`.
- Am Rande (nicht verifiziert, Plattformverhalten): PostgREST-Fehler an anon nennen Tabellen- und Funktionsnamen samt Grant-Hinweis.

## Regression

- [x] **Test-Suite** (einmal vor der Auffächerung, `npm test`): 80 Dateien, 445 Tests bestanden, EXIT 0. Das sind alle 80 Testdateien im Repo.
- [x] **`npm run build`:** EXIT 0, TypeScript fehlerfrei, 23/23 statische Seiten. **`npm run lint`:** EXIT 0.
- [x] **Prüf-Definitionen nicht abgeschwächt:** Diff auf `package.json`, `vitest.config.mts`, `playwright.config.ts`, `eslint.config.mjs` leer; `git diff 343bc2e..HEAD -- '*.test.*'` nur Zusätze; `grep -rn "\.skip\|\.only\|\.todo\|xit(\|xdescribe" src --include='*.test.*'` → 0.
- [x] **Neue Tests können scheitern** (Gegenprobe in einer Kopie von HEAD im Scratchpad, Fix je Datei zurückgenommen, danach alle Dateien = HEAD):
  - BUG-15: `beitrag-editor.test.ts` FAIL (`expected ['u-1/neu.webp'] to deeply equal ['u-1/alt.webp','u-1/neu.webp']`).
  - BUG-13: `dokument-anzeige.test.tsx` und `wissen.dokument.rules.test.ts` FAIL beim Startnummer-Test.
  - BUG-1: `wissen.dokument.rules.test.ts` FAIL mit `RangeError: Maximum call stack size exceeded` und beim Kappen-Test; `wissen.data.test.ts` FAIL (`expected 1500 to have a length of 10`).
- [x] **`globals.css`:** Eine Zeile (`:166-167`) im Editor-Selektor, auf anderen Seiten ohne Wirkung.
- [x] **Dashboard-Kachel (PROJ-5 AC-16):** `neuesteBeitraege` läuft über `geprueft` mit Kappung und try/catch, Form von `Beitrag` unverändert, Dashboard-Tests in der grünen Suite. Einziger Importeur außerhalb von PROJ-9 neben `beitrags-vorschau.tsx` (nur Typ und `wissen.rules`).
- [x] **Routen als Besucher:** öffentliche Seiten (`/`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/datenschutz`, `/impressum`, `/nutzungsbedingungen`, `/kontakt`, `/auth/passwort-neu`, `/auth/bestaetigen`) → 200; alle geschützten Seiten → 307 zum Login; `/wissen…` → 308; `/gibtsnicht` → 404.
- [x] **Deployed-Features:** keine (INDEX-Tabelle ohne „Deployed“).
- Migration-Round-Trip: übersprungen, `supabase/` nicht im Diff (`git diff --stat 343bc2e..HEAD -- supabase` leer).
- [!] **E2E-Suite:** Es gibt keine (`tests/` ohne Dateien).
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe (Liste, Detail, Bearbeiten, Dashboard-Kachel).

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo: Der Auftrag schloss Änderungen außer `qa-report.md` und INDEX aus.
- Die Regressionstests aus `8a146a3` (BUG-1, BUG-13, BUG-15) sind per Rot-Probe belegt, siehe Regression.
- Die Gegenproben liegen nur im Scratchpad der Session (`acc/`, `sec/`, `own/`, `gegenprobe/`). Für den Fix von BUG-19 gehört die Zeitmessung `own/redos.mts` als Regressionstest dazu (z. B. `zerlege` mit 10 000 Zeichen unter 100 ms).

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **Alles Eingeloggte zur Laufzeit:** AC-1, 3, 12, 14, 15, 19, 20, EC-4, 6, 7; ein echter PATCH mit tiefem Dokument; BUG-19 und BUG-23 gegen die laufende App. Grund: kein Testkonto, kein Login.
- [!] **Browser:** Sichtbarkeit des Bildrahmens (BUG-17), Einfügen nach Klick auf ein Bild bei geöffnetem Dialog, Bildgrößen und Umfließen, Tastatur, 375/768/1440 px, Formatierung beim Tippen. Die Browser-Tests des Teams zu BUG-13 und BUG-15 sind übernommen, nicht geprüft.
- [!] **Datenbank:** ob PostgREST/Postgres tief verschachteltes `jsonb` annimmt; der catch-Zweig in `geprueft` zur Laufzeit.
- [!] **Weitere offene Punkte:** Rate Limiting (optional), Security-Header (`/deploy`), lokaler Migration-Round-Trip (kein lokaler Stack, Strategie `two-projects`).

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

#### BUG-19: Präparierter Markdown-Text blockiert den Server rund 9 s pro Aufruf (neu)
- **Severity:** High (ein Mitglied kann mit einem einzigen Beitrag den Server-Prozess für alle Mitglieder wiederholt blockieren; gleiche Folge wie BUG-1, andere Ursache)
- **Status:** Open
- **Class:** Superlineare Regex in einer Schleife über frei setzbaren Text auf dem Lesepfad (ReDoS)
- **Sweep:** `grep -rn "\.exec(rest)" src | grep -v "\.test\."` → 3 Treffer, eine Schleife (`wissen.rules.ts:41-43`); superlinear ist `LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/` (`:22`), das bei jedem Treffer erneut über den ganzen Rest läuft. `ADRESSE` und `FETT` im selben Durchlauf mitprüfen.
- **Ursache:** Bei vielen `[` ohne schließendes `]` probiert `LINK` von jeder Startstelle bis zum Zeilenende; `inline()` wiederholt das nach jedem `ADRESSE`-Treffer für den Rest.
- **Gegenprobe (von der /qa-Session selbst wiederholt, echtes Modul, Node):** `("http://a.de ").repeat(200) + "[".repeat(n)`, Aufruf `zerlege`:
  - n = 1 000 (3 400 Zeichen): 154 ms
  - n = 2 000 (4 400 Zeichen): 569 ms
  - n = 4 000 (6 400 Zeichen): 2 344 ms
  - n = 7 600 (10 000 Zeichen): **8 424 ms**
  - Sicherheits-Lane: SSR von `FormatierterText` per `renderToString` 9 350 ms synchron; `beitragEingabe.safeParse` akzeptiert den Text (`success: true`).
- **Erreichbar über die App, ohne Direktschreiben:** `beitragSpeichern` ohne Feld `inhalt` speichert einen Markdown-Beitrag (`wissen.actions.ts:65,69`, `inhalt` bleibt null). Alternativ per PATCH `text` + `inhalt: null` (Column-Grants). `beitrag-ansicht.tsx:78` rendert dann `FormatierterText` → `zerlege` (`formatierter-text.tsx:2`), auf dem Server per SSR und danach im Browser der Lesenden. Die Bearbeiten-Seite ebenso (`beitrag-formular.tsx:40` → `markdownAlsDokument` → `zerlege`). Die Liste ist kaum betroffen (`kurztext` 33–75 ms).
- **Schritte:**
  1. Als Mitglied mit vollständigem Profil `beitragSpeichern` ohne `inhalt` aufrufen, `text` = obiger String (10 000 Zeichen).
  2. `/insights/<id>` öffnen, gern wiederholt.
  3. Erwartet: Seite in normaler Zeit. Tatsächlich laut Gegenprobe: rund 8–9 s synchroner CPU-Block pro Aufruf; währenddessen beantwortet der Node-Prozess keine anderen Anfragen.
- **Hinweis:** Code seit `786be70` (2026-11-16), nicht im Diff dieses Laufs; in den früheren Läufen nicht gefunden. Zur Laufzeit nicht ausgeführt (kein Konto). Mögliche Abhilfe: Link-Muster linear zerlegen (z. B. `]` per `indexOf` suchen statt Regex mit Backtracking) und einen Zeitmess-Test mit 10 000 Zeichen dazu; prüfen, ob `beitragSpeichern` ohne `inhalt` überhaupt noch neue Markdown-Beiträge anlegen soll.

#### BUG-20: Lese-Kappung schneidet das Ende eines gültig gespeicherten Beitrags ab (neu)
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

#### BUG-21: Startnummer 0, über 10 000 und Buchstaben-Listen werden still verworfen (neu)
- **Severity:** Low
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Server-Positivliste strenger als das Editor-Schema (wie BUG-2, BUG-13), hier bei Attributwerten
- **Sweep:** `grep -n "start > 1 && start <= MAX_START\|type: null" src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:164`). Ein Klassen-Sweep über alle Editor-Attribute ist per grep nicht ausdrückbar.
- **Schritte:** „0. Schritt“ tippen → Editor `{start:0}`, gespeichert ohne Attribut, der Beitrag zeigt „1.“. Ebenso `10001. `, eingefügtes `<ol start="-5">`, und `<ol type="a" start="4">` (Editor Buchstaben, Beitrag Zahlen).

#### BUG-22: Lese-Kappung begrenzt nur Text und Bilder, nicht die Struktur (neu)
- **Severity:** Low (kein Absturz, Rendern unter 65 ms; nur über Direktschreiben)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Kappung auf Inhaltsmenge statt auf Ausgabeumfang
- **Sweep:** `grep -n "budget" src/features/wissen/wissen.dokument.rules.ts` → Budget nur in `inline` (Text) und `einzelBlock` (Bilder); Struktur, Marks und hrefs sind nicht erfasst (genauere Suche: none).
- **Schritte:** PATCH `inhalt` = Liste mit rund 9 000 leeren `listItem` (< 200 kB) → `/insights/<id>` zeigt rund 9 000 leere Aufzählungspunkte; bereinigt 479 kB JSON (2,4-fach). Ähnlich: 9 472 leere Überschriften, 8 648 Zeilenumbrüche, ein href mit 190 013 Zeichen, 10 000 doppelte Marks.

#### BUG-23: `/insights` schickt das volle `inhalt` aller Beiträge an den Browser (neu)
- **Severity:** Medium (Payload wächst mit Zahl und Größe der Beiträge, mit BUG-22 rund 479 kB je präpariertem Beitrag für jedes Mitglied bei jedem Aufruf)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation; das Team kann ihn auf Open stellen)
- **Class:** Server liefert ungenutzte Volldaten aller Zeilen an eine Client-Komponente
- **Sweep:** `grep -rn "alleBeitraege()\|neuesteBeitraege(" src --include='*.tsx' | grep -v test` → 2 Treffer; betroffen nur `src/app/insights/page.tsx:37` → `BeitragsListe` (`"use client"`, `beitrags-liste.tsx:1`), die `inhalt` nicht nutzt (`grep -c inhalt src/features/wissen/beitrags-liste.tsx` → 0). `alleBeitraege` hat kein `.limit()` (`wissen.data.ts:102`). Die Dashboard-Kachel ist Server-Komponente und nicht betroffen.
- **Schritte:** Mehrere Beiträge (präpariert oder lang) anlegen, `/insights` öffnen, RSC-Payload enthält alle Dokumente. Zur Laufzeit nicht gemessen (kein Konto).

## Zusammenfassung
- **Acceptance Criteria:** 20 AC und 8 EC.
  - Neu geprüft (Dateien im Diff): AC-1, 2, 3, 7, 8, 12, 14, 15, 16 (Storage), 19, 20 und EC-2, 4, 6, 7. Im Code, in den Tests und in den Gegenproben bestanden; Darstellung und Eingeloggtes nicht verifiziert.
  - Mit High-Bug: AC-3 (BUG-19).
  - Übernommen und unverändert: AC-4, 5, 6, 9, 10, 11, 13, 17, 18 und EC-1, 3, 5, 8.
- **Re-Verifikation:**
  - **BUG-1 geschlossen:** keine Rekursion unterhalb von `MAX_TIEFE`, Kappung beim Lesen auf 10 000 Zeichen und 10 Bilder, try/catch in `geprueft`, Gegenproben bis 200 000 Ebenen ohne Wurf.
  - **BUG-13, BUG-15 und BUG-17 geschlossen.**
  - BUG-12, 14, 16, 18: Sweeps neu gelaufen, unverändert Deferred.
- **Neue Befunde:** BUG-19 (High, Open), BUG-23 (Medium, Deferred), BUG-20, 21, 22 (Low, Deferred).
- **Bugs:** 23 insgesamt (0 Critical, 3 High, 7 Medium, 13 Low).
  - Closed: 5 (BUG-1, 2, 13, 15, 17).
  - Open: 1 (BUG-19, High).
  - Deferred: 17.
- **Sicherheit:** 13 Prüfungen. 8 verifiziert ohne Befund, 1 neuer High-Bug (BUG-19), 4 NICHT VERIFIZIERT: zwei Konten gegeneinander, Rate Limiting, Security-Header, Brute Force (nicht anwendbar).
- **Production Ready:** **NEIN.** BUG-19 (High) ist offen.
- **Empfehlung:** `/build PROJ-9` für BUG-19 nach Klasse (alle Regex-Schleifen in `wissen.rules.ts` linear machen, Zeitmess-Test mit 10 000 Zeichen), danach `/qa PROJ-9` als Re-Verifikation. BUG-23 auf Wunsch gleich mitnehmen.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
