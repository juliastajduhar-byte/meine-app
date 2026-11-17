# QA-Testergebnisse – PROJ-9 Insights

**Getestet:** 2026-11-17
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `full` (erster QA-Lauf)

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Insights liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist deshalb über Code, Migrationen und Unit-Tests, über Gegenproben mit den echten Modulen im Scratchpad und über Proben als Besucher. Das Laufzeitverhalten eingeloggt ist **NICHT VERIFIZIERT**; dazu gehört der offene Team-Check T16.
>
> **Zum Stand von T8:** Die Migrationen sind im Testprojekt eingespielt.
> - `GET /rest/v1/wissensbeitraege?select=id,…,inhalt,client_id,bearbeitet_am` liefert 42501 (Tabelle und Spalten existieren). Zum Vergleich: Eine nicht existierende Spalte liefert 42703, eine nicht existierende Tabelle 404 PGRST205.
> - Der Bucket `beitragsbilder` existiert: Ein Text-Upload liefert 415, ein WebP-Upload 403 (RLS). Ein erfundener Bucket liefert „Bucket not found“.
> - T8 ist in `tasks.md` trotzdem nicht abgehakt (siehe BUG-9). Die Themen-Regel der dritten Migration lässt sich mit anon nicht prüfen.

## Acceptance Criteria

#### AC-1: Liste mit Titel, Kurztext, Autor:in, Thema, Datum
- [x] `src/features/wissen/beitrags-liste.tsx:112-129`, `wissen.data.ts:81-87`. Test `wissen-ansichten.test.tsx:43`.
- [!] NICHT VERIFIZIERT: eingeloggte Darstellung.

#### AC-2: Filter nach Thema und Suche
- [x] Thema und Suche werden kombiniert (`wissen.rules.ts:135-142`). Der Filter steht in der Adresse, es gibt einen Leer-Hinweis mit „Filter zurücksetzen“ (`beitrags-liste.tsx:34-41,88-100`). Tests `wissen-ansichten.test.tsx:53`, `wissen.rules.test.ts:48`.
- [x] Laufzeit: `/insights?thema=praxis&q=test` leitet mit erhaltenem Filter in `weiter` um. Gefiltert wird nur im Browser, es gibt also keinen DB-Filter-String und keine Injection-Fläche. `q` ist auf 60 Zeichen begrenzt, `thema` ist ein Enum (`wissen.schema.ts:28-31`).

#### AC-3: Vollständiger Beitrag mit Autor:in und Datum
- [x] `beitrag-ansicht.tsx:50-78`. Test `wissen-ansichten.test.tsx:91`.
- [ ] BUG-6 (Low): Eine ID, die keine UUID ist, führt eingeloggt zu einer Fehlerseite statt 404.

#### AC-4: Beitrag veröffentlichen mit Bestätigung
- [x] Anlegen und Neuladen (`wissen.actions.ts:95-108,115`). Test `wissen.actions.test.ts:136`.
- [ ] BUG-7 (Low): Die Bestätigung erscheint auf der Beitragsseite statt „in der Liste“. design.md:33 hat das so gewählt, ohne `/refine`.

#### AC-5: Pflichtfelder serverseitig geprüft
- [x] Zod (`wissen.schema.ts:17-24`), Fehler am Feld (`wissen.actions.ts:71-76`, `beitrag-formular.tsx:69-128`), DB-Prüfung (`20261116190000_wissensbeitraege.sql:7,10`). Tests `wissen.actions.test.ts:130`, `beitrag-formular.test.tsx:76`.

#### AC-6: Bearbeiten und Löschen mit Rückfrage
- [x] `wissen.actions.ts:83-93,121-137`, „· bearbeitet“ (`beitrag-ansicht.tsx:74`), AlertDialog (`:89-109`). Tests `wissen-ansichten.test.tsx:106`, `wissen.actions.test.ts:156,174`.
- [ ] BUG-10 (Low): Ein Fehler beim Löschen liegt hinter dem offenen Dialog.

#### AC-7: Nur Autor:innen ändern und löschen
- [x] Die Actions filtern zusätzlich `.eq('autor_id', nutzer.id)` (`wissen.actions.ts:87-88,126`). RLS bei UPDATE und DELETE nur mit `autor_id = auth.uid()` (`wissensbeitraege.sql:37-46`). `autor_id` ist nicht im Update-Grant. Die Bearbeiten-Route leitet Fremde um (`src/app/insights/[id]/bearbeiten/page.tsx:19`).
- [x] Proben als anon: PATCH und DELETE liefern 401/42501.
- [ ] BUG-1 (High): Die eigene Zeile ist direkt per REST beschreibbar. Damit lässt sich die Positivliste umgehen, und `/insights` fällt für alle aus.
- [!] NICHT VERIFIZIERT: ein zweites Konto, das einen fremden Beitrag ändert.

#### AC-8: Nur eingeloggt erreichbar
- [x] `/insights`, `/insights/neu`, `/insights/<uuid>`, `/insights/<uuid>/bearbeiten`, `/insights/kein-uuid`, `/insights/abc.png` liefern 307 zum Login. Die Seite fängt Pfade ab, die der Proxy-Matcher auslässt (`insights/[id]/page.tsx:15`).
- [x] `/wissen…` leitet mit 308 weiter (`next.config.ts:7-8`).
- [x] REST als anon: SELECT, INSERT, PATCH und DELETE liefern 401/42501. Ein Action-POST auf `/insights/neu` ohne Sitzung liefert 307.

#### AC-9: Beiträge werden mit dem Konto gelöscht
- [x] Kaskade `profiles` → `wissensbeitraege` (`20261113150000_profiles.sql:5`, `wissensbeitraege.sql:6`). Der Bildordner wird geleert (`konto.data.ts:20-28`). Ab 100 Dateien gilt die Einschränkung aus PROJ-2 BUG-8.
- [!] NICHT VERIFIZIERT: Laufzeit.

#### AC-10: Feste Themen
- [x] `wissen.schema.ts:5`, `wissen.rules.ts:5-11`, `beitrag-formular.tsx:98-102`, DB-Regel `…230000_insights_themen.sql:14-15`. Test `beitrag-formular.test.tsx:19`.
- [!] NICHT VERIFIZIERT: ob die DB-Regel im Testprojekt aktiv ist. Mit anon nicht beobachtbar.

#### AC-11: Schreiben nur mit vollständigem Profil
- [x] Hinweis mit Link (`src/app/insights/neu/page.tsx:23-29`). Die Insert-Policy verlangt `profil_vollstaendig(auth.uid())` (`wissensbeitraege.sql:32-36`), die Action übersetzt 42501 verständlich (`wissen.actions.ts:99`). Test `wissen.actions.test.ts:151`.

#### AC-12: Formatierung (Überschrift, fett, Listen, Link)
- [x] Tiptap ist auf die Formate der Spec beschränkt, Links nur http/https (`beitrag-editor.tsx:43-57`). Der Server prüft gegen eine Positivliste (`wissen.dokument.rules.ts:90-108`). Die Anzeige baut React-Elemente, 0× `dangerouslySetInnerHTML`/`innerHTML`. Links haben `rel="noopener noreferrer nofollow"`. Tests `beitrag-formular.test.tsx:26`, `wissen-ansichten.test.tsx:31,67`, `wissen.dokument.rules.test.ts:6-48`.
- [x] Gegenprobe der Positivliste: `javascript:` und ` JaVaScRiPt:` werden verworfen, fremde Bildpfade und `../` ebenfalls, `script`-Knoten auch.
- [ ] BUG-2 (High): Eingerückte Listen und Bilder in Listen gehen beim Speichern still verloren.
- [ ] BUG-8 (Low): `formatEinfuegen` wird nur noch in Tests benutzt. Der Test gibt AC-12 eine falsche Abdeckung.
- [!] NICHT VERIFIZIERT: Formatierung beim Tippen und Tastenkürzel. Kein Browser, laut design.md:172 in jsdom nicht testbar.

#### AC-13: Klick auf Autor:in öffnet das Profil
- [x] `beitrag-ansicht.tsx:56-69,113`, Daten nur aus `profile_fuer_mitglieder`. Test `wissen-ansichten.test.tsx:99`.

#### AC-14: Bilder im Text (Pflicht-Bildbeschreibung, höchstens 10, bis 5 MB)
- [x] Dialog mit Pflicht-Beschreibung, Prüfung von Typ und Größe in Client und Server, höchstens 10 Bilder (`beitrag-editor.tsx:184,220-245`, `wissen.actions.ts:73,142-167`). Das Format wird am Inhalt geprüft: SVG mit `onload` und HTML werden abgelehnt (Gegenprobe). Der Pfad wird serverseitig `${nutzer.id}/${uuid}.webp` gebildet. Tests `beitrag-formular.test.tsx:46`, `wissen.actions.test.ts:84,99-121`.
- [ ] BUG-4 (Medium): Sehr hohe Bilder unter 5 MB scheitern mit einer irreführenden Meldung.
- [ ] BUG-12 (Low): Die Pflicht-Bildbeschreibung wird nur im Browser erzwungen.
- [!] NICHT VERIFIZIERT: Einfügen an der Cursorstelle.

#### AC-15: Erstes Bild als Titelbild in Liste und Dashboard
- [x] `wissen.data.ts:39,75`, `beitrags-liste.tsx:108-111`, `dashboard/beitrags-vorschau.tsx:33-35`. Test `wissen-ansichten.test.tsx:84`. Hinweis: Für die Dashboard-Kachel mit Bild gibt es keinen Test.

#### AC-16: Bilder nur für Mitglieder, verkleinert, ohne Metadaten
- [x] anon: Liste `[]`, Public-URL 400, Sign/Authenticated „Object not found“, Upload 403. Die Lese-Policy gilt nur `to authenticated` (`20261116210000_beitragsbilder.sql:16-19`).
- [x] Gegenprobe: JPEG 3000×2000 mit EXIF/GPS wird zu WebP 1600×1067 mit `exif/icc/xmp: false` (`bild.ts:64-70`). Test `bild.test.ts:58`.
- [ ] BUG-5 (Low): Signierte Adressen gelten 1 h auch ohne Login. Die AC sagt „bekommt er nicht“, design.md:148 nennt es einen Kompromiss. Das muss das Team entscheiden.
- [!] Der Bucket ist für Eingeloggte bucketweit lesbar, siehe PROJ-4 BUG-1 (gleiche Klasse).

#### AC-17: Rechte-Hinweis im Bild-Dialog
- [x] `beitrag-editor.tsx:242`. Test `beitrag-formular.test.tsx:52`; er prüft nur den Teil zum Einverständnis.

## Edge Cases

#### EC-1: Doppeltes Absenden legt keinen zweiten Beitrag an
- [x] Garantie: `unique (autor_id, client_id)` (`wissensbeitraege.sql:15`), `upsert … ignoreDuplicates` (`wissen.actions.ts:97,101-106`), stabile Client-ID (`beitrag-formular.tsx:48`). Tests `wissen.actions.test.ts:136,145`, `beitrag-formular.test.tsx:86`.

#### EC-2: Kein ausführbarer Code im Beitrag
- [x] Über die Server Action: Positivliste, Links nur http/https, Bilder nur aus dem eigenen Ordner. Der Markdown-Altpfad wird escapt (`<script>`, `<img onerror>`, `javascript:` bleiben Text). Tests `wissen.dokument.rules.test.ts:25`, `wissen.rules.test.ts:29`.
- [ ] BUG-1 (High): Am Server-Action-Pfad vorbei lässt sich ungeprüftes JSON speichern. Ausführbares XSS wurde nicht erreicht, weil React 19 `javascript:` blockt; `data:`-Links werden aber ungeprüft gerendert.

#### EC-3: Noch keine Beiträge
- [x] `beitrags-liste.tsx:77-87`. Test `wissen-ansichten.test.tsx:60`.

#### EC-4: Text zu lang
- [x] Zod `max(10000)` mit Meldung, DB-Regel, Zähler ab 9 000 (`wissen.schema.ts:14,21`, `wissensbeitraege.sql:10`, `beitrag-formular.tsx:130-132`). Test `wissen.actions.test.ts:130`.

#### EC-5: Netzwerkfehler beim Speichern, Text bleibt erhalten
- [x] Ein Fehler zwischen Server und DB wird abgefangen (`wissen.actions.ts:111-113`, Test `wissen.actions.test.ts:164`).
- [ ] BUG-3 (Medium): Ein Transportfehler zwischen Browser und Server ersetzt das Formular samt Editor-Inhalt durch die Fehlerseite.

#### EC-6: Bild zu groß oder falscher Typ
- [x] `beitrag-editor.tsx:222,244-245`, `wissen.actions.ts:145-151`. Tests `beitrag-formular.test.tsx:64`, `wissen.actions.test.ts:106`, `bild.test.ts:68`.
- [ ] Siehe BUG-4: Die Ausgabe der Aufbereitung kann trotz einer Datei unter 5 MB zu groß werden.

#### EC-7: Verworfene Bilder werden aufgeräumt
- [x] Beim Speichern, Löschen und „Abbrechen“ (`wissen.actions.ts:37-45,110,129`, `beitrag-formular.tsx:54-58`) und bei der Kontolöschung. Tests `wissen.actions.test.ts:91`, `beitrag-formular.test.tsx:98`.
- [ ] BUG-11 (Low): Wer die Seite ohne „Abbrechen“ verlässt, hinterlässt die Bilder.

## Sicherheits-Audit

- [x] Authentifizierung: siehe AC-8. Jede Action beginnt mit `angemeldeterNutzer()` (`wissen.actions.ts:61,122,143,172`).
- [x] Autorisierung, Datenschicht: RLS bei INSERT, UPDATE und DELETE, `autor_id` ist nicht umhängbar. anon wird überall abgelehnt.
- [ ] BUG-1 (High): Die Column-Grants auf `inhalt`, `text` und `bearbeitet_am` erlauben ungeprüfte Direktschreibzugriffe. Der Lesepfad vertraut dem gespeicherten JSON.
- [!] NICHT VERIFIZIERT: zwei Konten gegeneinander. Aufgabe fürs Team.
- [x] Eingabe und XSS über die App: Positivliste, React-Escaping, `rel` an allen externen Links (Sweep: 0 Links ohne `rel`).
- [x] Upload: Größe, Typ am Inhalt, eigener Ordner, Bucket nur WebP bis 2 MB.
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Hinweis: `beitragsbildHochladen` prüft die Grenze von 10 Bildern nicht, Uploads werden unbegrenzt angenommen.
- [!] Brute Force: nicht anwendbar, PROJ-9 prüft keine Zugangsdaten.
- [x] Zugangsdaten in der URL: Das Formular sendet per React-Form-Action (POST).
- [x] Keine Secrets im Client-Bundle.
- [!] Speicher- und CPU-Last durch eine Dekompressionsbombe (sehr großes PNG unter 5 MB): nicht geprüft. `bild.ts` setzt kein eigenes `limitInputPixels`, es gilt der sharp-Standard.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Build EXIT 0.
- [x] Es gibt keine Features mit Status „Deployed“. `/wissen…` liefert 308. Öffentliche Seiten 200, geschützte 307. Die gemeinsame Bildaufbereitung mit PROJ-4 lehnt SVG und HTML ab. Die Dashboard-Kachel (PROJ-5) ist durch eine Fehlergrenze isoliert.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-4, 5, 6 und 7 mit Insights-Bezug.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. BUG-1, BUG-2 und BUG-4 sind mit Wegwerf-Gegenproben im Scratchpad belegt (`p9/probe.mts`, `p9/hoch.mjs`, `sec/probe.test.tsx`, `sec/bild.test.ts`). Sie zeigen die Fehler, gehören aber als Regressionstests zum Fix in `/build`. Die übrige Logik ist schon breit getestet.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **T16, Browser-Check eingeloggt**: AC-1, 3, 4, 6, 7 (zweites Konto), 9, 11 bis 15 sowie EC-1, 5, 6 und 7 zur Laufzeit. **Aufgabe fürs Team.**
- [!] Formatierung beim Tippen und Bild an der Cursorstelle (AC-12, AC-14): kein Browser.
- [!] DB-Themenregel im Testprojekt (AC-10), echter Bildpfad als Besucher (AC-16): mit anon nicht beobachtbar.
- [!] Repro von BUG-1 per PATCH mit eigenem Token: ohne Konto nicht ausgeführt. Der Absturz ist per Gegenprobe belegt, die Schreibbarkeit per Grant und Policy.
- [!] Darstellung bei 375, 768 und 1440 px, Cross-Browser: kein Browser.
- [!] Rate Limiting (optional), Dekompressionsbombe, Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Beitragsinhalt am Server vorbei beschreibbar, kaputtes JSON legt `/insights` für alle lahm
- **Severity:** High (ein Mitglied kann die Insights-Liste für alle Mitglieder ausfallen lassen; die Positivliste aus EC-2 lässt sich umgehen)
- **Status:** Open
- **Class:** Validierung nur in der Server Action, obwohl dieselbe Spalte per Column-Grant direkt über die Datenschnittstelle beschreibbar ist und der Lesepfad der gespeicherten Struktur vertraut
- **Sweep:** `grep -rnE "grant (insert|update)[^;]*to authenticated" supabase/migrations` → 4 Treffer, alle `wissensbeitraege` (u. a. `20261116210000_beitragsbilder.sql:5-6` für `inhalt`, `wissensbeitraege.sql:25-26` für `text`/`bearbeitet_am`). `grep -rnE "\bjsonb\b" supabase/migrations` → 1 Treffer (`inhalt`, ohne CHECK).
- **Schritte:**
  1. Als Mitglied mit vollständigem Profil einen eigenen Beitrag X anlegen und das Access-Token aus der Sitzung nehmen (der Browser-Client hält es, `src/lib/supabase/client.ts:7`).
  2. `curl -X PATCH "https://xqaspevwojyqahjkuxty.supabase.co/rest/v1/wissensbeitraege?id=eq.X" -H "apikey: <publishable>" -H "Authorization: Bearer <token>" -H "Content-Type: application/json" --data '{"inhalt":{"type":"doc","content":[{"type":"image"}]}}'` ausführen.
  3. Als anderes Mitglied `/insights` öffnen.
  4. Erwartet: Die Liste lädt, der kaputte Beitrag wird ignoriert oder bereinigt.
  5. Tatsächlich, belegt per Gegenprobe mit den echten Modulen: `bilderIn` wirft „Cannot read properties of undefined (reading 'pfad')“. Damit wirft `alleBeitraege()`, und weil es kein `error.tsx` gibt, fällt `/insights` aus, ebenso `/insights/<id>`. Die Dashboard-Kachel fängt die Fehlergrenze ab.
  6. Weitere Folgen: `data:`-Links werden ungeprüft gerendert, `text` (Suche) und `inhalt` (Anzeige) laufen auseinander, und `bearbeitet_am` lässt sich fälschen.
- **Hinweis:** Laufzeit-PATCH ohne Konto nicht ausgeführt. Mögliche Abhilfe: Grants auf `inhalt`/`text`/`bearbeitet_am` entziehen und nur über eine RPC oder die Server Action mit Service-Rolle schreiben, plus den Lesepfad robust machen (`dokumentBereinigen` beim Lesen).

#### BUG-2: Eingerückte Listen und Bilder in Listen gehen beim Speichern still verloren
- **Severity:** High (stiller Verlust von Nutzerinhalt; das Bild wird zusätzlich aus dem Speicher gelöscht)
- **Status:** Open
- **Class:** Server-Positivliste strenger als das Editor-Schema; im Editor erlaubte Inhalte werden ohne Meldung verworfen
- **Sweep:** `grep -n 'filter((k) => k.type === "paragraph")' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (Zeile 83, der Kommentar in Zeile 82 behauptet „flattened“, der Code verwirft); `grep -rln "useEditor(" src | grep -v test` → 1 Editor
- **Schritte:**
  1. „Beitrag schreiben“ öffnen, eine Aufzählung anlegen, Enter, dann Tab drücken und „Unterpunkt mit wichtigem Inhalt“ tippen. Alternativ den Cursor in einen Listenpunkt setzen und „Bild einfügen“ wählen.
  2. Veröffentlichen.
  3. Erwartet: Der Beitrag erscheint wie geschrieben.
  4. Tatsächlich, belegt per Gegenprobe: Gespeichert wird nur „Oberpunkt“, der Unterpunkt fehlt. Bei einem Bild ist `bilderIn: []`, und `bilderAufraeumen` löscht das Bild aus dem Bucket (`wissen.actions.ts:42-44`).
- **Ursache:** Tiptap 3.32.2 erlaubt im Listenpunkt `paragraph block*`, und Tab führt `sinkListItem` aus.

#### BUG-3: Netzwerkfehler beim Veröffentlichen löscht den getippten Beitrag
- **Severity:** Medium (gleiche app-weite Klasse wie PROJ-2 BUG-9 und PROJ-4 BUG-3; hier bis zu 10 000 Zeichen betroffen)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Transportfehler von Server Actions nicht abgefangen, keine Fehlergrenze
- **Sweep:** `grep -rln "useActionState" src | grep -v test | wc -l` → 12 Dateien; `find src/app -name error.tsx` → 0
- **Schritte:**
  1. Einen Beitrag schreiben.
  2. Das Netz trennen.
  3. „Veröffentlichen“ klicken.
  4. Erwartet (EC-5): eine Meldung, der Text bleibt.
  5. Tatsächlich laut Code: Die Fehlergrenze greift, und der Editor-Inhalt ist weg. Im Browser nicht beobachtet.

#### BUG-4: Sehr hohe Bilder unter 5 MB scheitern mit „Da ist gerade etwas schiefgelaufen“
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Die Ausgabe der Bildaufbereitung ist nicht durch das Storage-Limit begrenzt (die Höhe ist offen, es gibt keine Größenschleife)
- **Sweep:** `grep -n "resize(" src/lib/bild.ts` → 3 Treffer, nur `:68` ohne Höhenbegrenzung
- **Schritte:**
  1. Ein langes Bildschirmfoto hochladen. Die Gegenprobe nutzt ein JPEG mit 1600×9000 px und 3,15 MB.
  2. Es wird zu 2,60 MB WebP, also über dem Bucket-Limit von 2 MB (`20261116210000_beitragsbilder.sql:11`).
  3. Der Upload scheitert, die Person sieht die allgemeine Fehlermeldung. Jeder neue Versuch scheitert genauso.

#### BUG-5: Signierte Bildadressen 1 h ohne Login abrufbar
- **Severity:** Low (Spec und Design widersprechen sich; gilt genauso für Profil- und Gruppenbilder)
- **Status:** Deferred (Entscheidung fürs Team: hinnehmen und AC-16 per `/refine` anpassen oder Gültigkeit verkürzen)
- **Class:** Signierte, zeitlich begrenzte URLs privater Buckets als Zugangskontrolle gegenüber Nicht-Mitgliedern
- **Sweep:** `grep -rn "createSignedUrl" src | grep -v test` → 2 Treffer, eine Stelle für alle Buckets (`src/lib/supabase/profilfoto.ts:11`)
- **Schritte:** Als Mitglied die `<img src>`-Adresse eines Beitragsbilds kopieren und in einem privaten Fenster ohne Login öffnen. Das Bild lädt bis zu 1 h lang.

#### BUG-6: Ungültige Beitrags-ID führt zur Fehlerseite statt 404
- **Severity:** Low
- **Status:** Deferred
- **Class:** Dynamische Routen-Parameter ohne Formatprüfung vor der DB-Abfrage, ein Lesefehler wird als Absturz behandelt
- **Sweep:** `grep -rn "\.eq('id', id)" src/features | grep -v test` → 4 Treffer; Routen ohne UUID-Prüfung → 4 (`insights/[id]`, `insights/[id]/bearbeiten`, `dashboard/chats/[id]`, `dashboard/gruppenchats/[id]`)
- **Schritte:** Eingeloggt `/insights/abc` öffnen. PostgREST liefert 22P02, `wissen.data.ts:93-94` wirft, und ohne `error.tsx` erscheint die Fehlerseite. Die Chats behandeln den Fall mit `null`.

#### BUG-7: Bestätigung „Beitrag veröffentlicht.“ erscheint auf der Beitragsseite statt in der Liste
- **Severity:** Low (Spec-Drift)
- **Status:** Deferred
- **Class:** Spec-Formulierung und gewählter Ablauf weichen ab, ohne `/refine`
- **Sweep:** none
- **Schritte:** Veröffentlichen führt nach `/insights/<id>?hinweis=beitrag-veroeffentlicht` (`wissen.actions.ts:108`). AC-4 sagt „in der Liste“.

#### BUG-8: `formatEinfuegen` ist toter Code mit Test und gibt AC-12 eine falsche Abdeckung
- **Severity:** Low
- **Status:** Deferred
- **Class:** Toter Code mit Test hält eine AC-Zuordnung am Leben (gleiche Klasse wie PROJ-4 BUG-7)
- **Sweep:** `grep -rn "formatEinfuegen" src | grep -v "\.test\."` → 1 Treffer (nur die Definition, `wissen.rules.ts:150-182`)
- **Schritte:** Der Test „formatEinfuegen – Werkzeugleiste (AC-12)“ in `wissen.rules.test.ts:56-73` prüft eine Werkzeugleiste, die es seit Tiptap nicht mehr gibt. Die echte Werkzeugleiste ist nur in `beitrag-formular.test.tsx:26` ohne Formatwechsel getestet.

#### BUG-9: Doku-Stand weicht vom Code ab (T8, T6, design.md, Spec)
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Feature-Doku nach `/refine` bzw. Umbenennung nicht nachgezogen
- **Sweep:** `grep -c -E "/wissen|alumni-story|Vorschau" features/PROJ-9-wissen-insights/design.md` → 22 Treffer; `grep -n "src/app/wissen" features/PROJ-9-wissen-insights/tasks.md` → 1 Treffer
- **Abweichungen:**
  1. T8 (Migration) ist nicht abgehakt, obwohl sie nachweislich im Testprojekt eingespielt ist (Belege oben im Rahmen).
  2. T6 nennt `src/app/wissen/…`.
  3. design.md beschreibt noch `/wissen`, die sechs alten Themen und den Reiter „Vorschau“.
  4. Die Spec-Open-Question 3 (`spec.md:51`) nennt noch „Werkzeugleiste und Vorschau“.

#### BUG-10: Fehler beim Löschen liegt hinter dem offenen Dialog
- **Severity:** Low
- **Status:** Deferred
- **Class:** Fehlermeldung außerhalb des aktiven Dialogs
- **Sweep:** none
- **Schritte:** `beitragLoeschen` lehnt ab. Die Meldung wird im Seiten-Footer gesetzt (`beitrag-ansicht.tsx:40,82`), der AlertDialog bleibt offen und verdeckt sie.

#### BUG-11: Hochgeladene Bilder bleiben liegen, wenn man ohne „Abbrechen“ geht
- **Severity:** Low
- **Status:** Deferred
- **Class:** Aufräumen hängt an einem UI-Pfad statt an einer Frist
- **Sweep:** none
- **Schritte:** Ein Bild einfügen, dann den Tab schließen. Die Datei bleibt im Bucket, bis dieselbe Person wieder speichert, löscht oder abbricht.

#### BUG-12: Pflicht-Bildbeschreibung nur im Browser, eingefügte fremde Bilder verschwinden still
- **Severity:** Low
- **Status:** Deferred
- **Class:** Pflichtfeld nur clientseitig erzwungen; der Editor nimmt Inhalte an, die der Server verwirft (gleiche Klasse wie BUG-2)
- **Sweep:** `grep -n 'alt || "Bild"' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer
- **Schritte:**
  1. Ohne Beschreibung setzt der Server still `alt: "Bild"` (`wissen.dokument.rules.ts:103-104`).
  2. Ein aus einer Webseite kopiertes `<img src="https://…">` wird im Editor angezeigt und dabei von fremden Servern geladen. Beim Speichern wird es ohne Hinweis verworfen (Gegenprobe: `{"content":[]}`).

## Zusammenfassung
- **Acceptance Criteria:** 17 AC und 7 EC.
  - Mit High-Bug: AC-7/EC-2 (BUG-1), AC-12 (BUG-2).
  - Mit Medium-Bug: EC-5, AC-14.
  - Mit Low-Bug: AC-3, AC-4, AC-6, AC-16, EC-7.
  - Im Code und in den Tests bestanden: alle übrigen.
  - Zur Laufzeit wurde nur der Zugriff als Besucher geprüft. Alles Eingeloggte ist NICHT VERIFIZIERT (T16).
- **Bugs:** 12 insgesamt (0 Critical, 2 High, 2 Medium, 8 Low). Open: 2, Deferred: 10. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 7 von 12 Prüfungen verifiziert, 1 Bug (BUG-1, High). NICHT VERIFIZIERT: zwei Konten gegeneinander, Rate Limiting, Dekompressionsbombe, Security-Header. Brute Force ist nicht anwendbar.
- **Production Ready:** **NEIN.** Es gibt 2 High-Bugs (BUG-1, BUG-2).
- **Empfehlung:** `/build PROJ-9`, um BUG-1 und BUG-2 zu beheben:
  - BUG-1: Direktschreiben sperren und den Lesepfad robust machen.
  - BUG-2: Die Positivliste an das Editor-Schema angleichen oder Verschachtelung im Editor abschalten.

  Danach `/qa PROJ-9` als Re-Verifikation, außerdem T16 im Browser durch das Team und T8 in `tasks.md` abhaken.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
