# QA-Testergebnisse – PROJ-9 Insights

**Getestet:** 2026-11-19 (Re-Verifikation; erster Lauf 2026-11-17)
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Drei unabhängige `qa-engineer`-Läufe (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session.
**Scope:** Re-Verifikation plus neue Kriterien aus `/refine`. Der Diff berührt eine Migration und mehr als drei Produktionsdateien, deshalb lief die volle Auffächerung.
- Bezug: `git log -1 --format=%H -- features/PROJ-9-wissen-insights/qa-report.md` → `0d59534`; `git diff --stat 0d59534..HEAD` → 17 Dateien.
- Geänderte Produktionsdateien: `src/app/globals.css`, `src/lib/bild.ts`, `src/features/wissen/{beitrag-editor.tsx, dokument-anzeige.tsx, wissen.actions.ts, wissen.data.ts, wissen.dokument.rules.ts}`, `supabase/migrations/20261119100000_wissen_inhalt_absichern.sql`.
- Commits: `746aec2` (Fix BUG-1/BUG-2), `14d2196` + `9540fc6` (AC-18/EC-8), `343be39` (AC-19), `f90a36d` (AC-20).
- Geprüft: BUG-1 und BUG-2 samt Sweeps, AC-18 bis AC-20 und EC-8 neu, alle AC/EC, deren Dateien im Diff liegen. Was der Diff nicht berührt, ist übernommen und als „unverändert seit 2026-11-17, in diesem Lauf nicht erneut geprüft“ markiert.

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund) · „unverändert“ = Ergebnis vom 2026-11-17 übernommen, nicht neu abgehakt
>
> **Rahmen:**
> - Insights liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten.
> - Belegt ist deshalb über Code, Unit-Tests, Gegenproben mit den echten Modulen (Vitest-Einzeldateien bzw. Node-Skripte im Scratchpad, danach aus dem Repo entfernt) und Proben als Besucher.
> - Eingeloggtes Laufzeitverhalten ist **NICHT VERIFIZIERT**.
> - Die Browser-Checks T19, T21 und T23 hat laut `tasks.md` das Team abgehakt. Das ist eine Angabe des Teams, kein Beleg aus diesem Lauf.
> - Die Migration `20261119100000` ist im verknüpften Projekt eingespielt (`npx supabase migration list --linked` → local = remote = `20261119100000`). `add constraint … check` ohne `not valid` lief durch, also verletzt keine vorhandene Zeile die neue Formregel.

## Acceptance Criteria

#### AC-1: Liste mit Titel, Kurztext, Autor:in, Thema, Datum
- [x] Der Lesepfad läuft jetzt über `geprueft` → `dokumentBereinigen` (`wissen.data.ts:38-42,58-59`). Test `wissen.data.test.ts:43ff` (Suite grün).
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.
- [ ] BUG-1 (High, Rest): Ein tief verschachteltes `inhalt` lässt die Liste weiter abstürzen.

#### AC-2: Filter nach Thema und Suche
- [x] Such- und Kurztext kommen jetzt aus dem geprüften Dokument (`wissen.data.ts:41`). Test „nimmt Such- und Kurztext aus dem angezeigten Dokument“ in `wissen.data.test.ts`. Die Filterlogik ist unverändert.

#### AC-3: Vollständiger Beitrag mit Autor:in und Datum
- [x] `DokumentAnzeige` im Textfluss, verschachtelte Blöcke rekursiv (`dokument-anzeige.tsx:29-66,71`). Test `dokument-anzeige.test.tsx:6ff`.
- [ ] BUG-6 (Low, Deferred) unverändert: Sweep `grep -rn "\.eq('id', id)" src/features | grep -v test | wc -l` → 4.

#### AC-4: Beitrag veröffentlichen mit Bestätigung
- Unverändert seit 2026-11-17, in diesem Lauf nicht erneut geprüft. Der Diff berührt nur `wissen.actions.ts:87` (Update ohne `bearbeitet_am`). BUG-7 (Low, Deferred) besteht weiter.

#### AC-5: Pflichtfelder serverseitig geprüft
- Unverändert seit 2026-11-17. Die Validierung `wissen.actions.ts:66-77` ist im Diff nicht berührt.

#### AC-6: Bearbeiten und Löschen mit Rückfrage
- [x] `bearbeitet_am` setzt jetzt der Trigger `20261119100000_wissen_inhalt_absichern.sql:18-31` (before update, `now()`). Die Action sendet das Feld nicht mehr (`wissen.actions.ts:87-88`). Die Migration ist laut `migration list` eingespielt.
- [!] NICHT VERIFIZIERT: ob der Trigger zur Laufzeit feuert (mit anon nicht beobachtbar). Hinweis: Kein Test prüft die Markierung „· bearbeitet“ nach der Umstellung.
- BUG-10 (Low, Deferred) unverändert.

#### AC-7: Nur Autor:innen ändern und löschen
- [x] RLS und Grants unverändert. Die Actions filtern weiter `.eq('autor_id', nutzer.id)` (`wissen.actions.ts:89-90,128`).
- [x] anon-REST: GET, PATCH (`inhalt`, `bearbeitet_am`), POST und DELETE → 401/42501.
- [!] NICHT VERIFIZIERT: ein zweites Konto gegen einen fremden Beitrag.
- [ ] BUG-1 (High, Rest): Die eigene Zeile ist weiter direkt beschreibbar. Der Lesepfad fängt das inzwischen meist ab, aber nicht vollständig.

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl -s -o /dev/null -w "%{http_code} %{redirect_url}"`:
  - `/insights`, `/insights/neu`, `/insights/<uuid>`, `/insights/<uuid>/bearbeiten`, `/insights/abc` → 307 nach `/anmelden?weiter=…`
  - `/wissen`, `/wissen/neu`, `/wissen/123` → 308 nach `/insights…`
- [x] Ein Action-POST `beitragsbildHochladen` auf `/insights/neu` ohne Sitzung → 307 zum Login. Die Action prüft zuerst die Anmeldung (`wissen.actions.ts:148-149`).

#### AC-9: Beiträge werden mit dem Konto gelöscht
- [x] Code: Kaskade unverändert (`20261116190000_wissensbeitraege.sql:6`). Der neue Trigger feuert nur `before update` und stört die Kaskade nicht. `konto.data.ts` ist nicht im Diff.
- [!] NICHT VERIFIZIERT: Laufzeit.

#### AC-10, AC-11, AC-13
- Unverändert seit 2026-11-17, in diesem Lauf nicht erneut geprüft. Der Diff berührt Themen, `insights/neu/page.tsx` und `beitrag-ansicht.tsx` nicht.

#### AC-12: Formatierung (Überschrift, fett, Listen, Link)
- [x] BUG-2 behoben: Verschachtelte Listen, Bilder und Überschriften im Listenpunkt bleiben erhalten. Belege:
  - Gegenprobe mit dem echten Editor-Schema: Listenpunkt mit Unterliste und Bild → Text `"Danach\n\nOber\nUnter"`, `bilderIn` = 2.
  - Tests `wissen.dokument.rules.test.ts:75ff`.
- [x] Ab 5 Ebenen wird bewusst flach gemacht (Entscheidung in design.md). Gegenprobe mit 7 Ebenen und Bild: Text vollständig, Bild bleibt.
- [ ] BUG-13 (Medium): Die Startnummer nummerierter Listen geht beim Speichern verloren (gleiche Klasse wie BUG-2).
- [ ] BUG-14 (Low): Mail-, Telefon- und relative Links verschwinden still (gleiche Klasse wie BUG-2).
- BUG-8 (Low, Deferred) unverändert.
- [!] NICHT VERIFIZIERT: Formatierung beim Tippen, Tastenkürzel (kein Browser).

#### AC-14: Bilder im Text
- [x] Einfügen und Zählen der Bilder arbeiten rekursiv (`beitrag-editor.tsx:54-56,255-258`).
- [ ] BUG-15 (Medium): „Bild einfügen“ ersetzt ein markiertes Bild, statt ein neues dazuzustellen. Das alte Bild wird beim Speichern aus dem Speicher gelöscht.
- BUG-4 (Medium, Deferred) weiter reproduzierbar. BUG-12 (Low, Deferred) unverändert: Sweep `grep -n 'alt || "Bild"' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:120`).
- [!] NICHT VERIFIZIERT: Einfügen an der Cursorstelle im Browser.

#### AC-15: Erstes Bild als Titelbild in Liste und Dashboard
- [x] `bilderIn` rekursiv in Lesereihenfolge (`wissen.dokument.rules.ts:151-158`). Titelbild aus dem bereinigten Dokument (`wissen.data.ts:49,86`). Test `wissen.data.test.ts:43ff`.

#### AC-16: Bilder nur für Mitglieder, verkleinert, ohne Metadaten
- [x] Storage als anon:
  - `list/beitragsbilder` → `[]`
  - Public-URL → 400
  - `sign`/`authenticated` → „Object not found“
  - Upload → 403 RLS
- [x] Gegenprobe Aufbereitung: JPEG 3000×2000 mit EXIF/GPS → WebP 1600×1067 mit `exif/xmp/icc: false`; mit Zuschnitt → WebP 900×900, ebenfalls ohne Metadaten (`bild.ts:46-68`).
- BUG-5 (Low, Deferred) unverändert.

#### AC-17: Rechte-Hinweis im Bild-Dialog
- Unverändert seit 2026-11-17. Der Text steht jetzt in `beitrag-editor.tsx:356`.

#### AC-18: Zuschneiden vor dem Einfügen (neu)
- [x] Formate: genau Original, 16:9, 4:3 und 1:1 als `<button>` mit `aria-pressed`, „Original“ vorgewählt (`beitrag-editor.tsx:264-269,385-398`). Test `beitrag-formular.test.tsx:70`.
- [x] Ohne Änderung wird das ganze Bild eingefügt: Ohne `veraendert` (`:304`) werden keine x/y gesendet (`:336-341`). Test `:70` prüft `daten.has("x") === false`.
- [x] Server:
  - `ausschnitt` muss ganzzahlig 0…20000 sein, Breite/Höhe ≥ 1 (`profil.schema.ts:71-74`).
  - Abgelehnt mit Meldung: `-1`, `NaN`, `Infinity`, `1e9`, `1.5`, `20001`, `breite=0`, nur `x` (Gegenproben beider Lanes).
  - Ein Ausschnitt außerhalb des Bildes wird geklemmt (`bild.ts:51-55`).
  - Gespeichert wird nur der Ausschnitt (`wissen.actions.ts:165-166`).
- [x] Gegenprobe mit echtem sharp: 16:9 aus 1200×800 → 1200×675. EXIF-Orientierung 6 wird erst aufgerichtet, dann geschnitten (1:1 → 800×800). Tests `bild.test.ts:74`, `wissen.actions.test.ts:123`.
- [!] NICHT VERIFIZIERT: Zuschneiden per Ziehen und Zoom im Browser. Kein Test belegt, dass ein geänderter Ausschnitt gesendet wird, weil react-easy-crop in jsdom kein Bild lädt. Belegt ist das nur im Code (`onCropComplete` bei Zoom- und Formatwechsel).

#### AC-19: Bildgröße Klein, Mittel, Groß (neu)
- [x] Positivliste: nur `klein`/`mittel`, alles andere = Groß. Ältere Bilder ohne Merkmal sind Groß. Neue Bilder werden ohne `groesse` eingefügt (`wissen.dokument.rules.ts:116`, `beitrag-editor.tsx:257`). Tests `wissen.dokument.rules.test.ts:127`, `dokument-anzeige.test.tsx:34`.
- [x] Editor (Gegenprobe in jsdom): Die Gruppe „Bildgröße“ erscheint nur bei markiertem Bild. Echte `<button type="button">` mit korrektem `aria-pressed`. „Klein“ setzt `data-groesse="klein"`. **Im Repo gibt es dafür keinen Test.**
- [x] CSS: Die Regeln `.beitrag-bild[data-groesse=…]` ab 40rem (⅓ bzw. 50 %) sind im ausgelieferten CSS, darunter textbreit (`globals.css:143-165`). Das Scoping ist sauber, die Klassen kommen nur in Wissen-Dateien vor.
- [ ] BUG-16 (Low): Für dasselbe Bild gelten in Editor und Anzeige verschiedene Größenregeln (`max-h-[420px] w-auto` gegenüber `max-h-[560px] w-full`).
- [ ] BUG-17 (Low): Die Markierung des ausgewählten Bildes im Editor ist unsichtbar (ungültige CSS-Farbe).
- [!] NICHT VERIFIZIERT: Darstellung bei 375/768/1440 px, Bild per Tastatur markieren (kein Browser). T21 laut Team erledigt.

#### AC-20: Bildposition Links, Mitte, Rechts mit Umfließen (neu)
- [x] Positivliste: Eine Position bleibt nur zusammen mit einer Größe, sonst Mitte (`wissen.dokument.rules.ts:117`). Test `wissen.dokument.rules.test.ts:141`.
- [x] CSS: `float` nur bei `[data-groesse][data-position]` und ab 40rem, darunter kein Umfließen. Die Floats sind in Anzeige und Editor von `flow-root` umschlossen (`dokument-anzeige.tsx:71`, `beitrag-editor.tsx:95`).
- [x] Editor (Gegenprobe in jsdom):
  - Bei „Groß“ fehlt die Gruppe „Bildposition“.
  - Bei „Klein“ ist „Mitte“ voreingestellt (`aria-pressed=true`).
  - „Links“ setzt `data-position="links"`, und „Groß“ setzt die Position zurück.
- [x] Keine Injektion über `groesse`/`position`: `"klein\" onerror=…"` und `"links; background:url(x)"` werden verworfen. Die Werte erscheinen nur als `data-*`.
- [!] NICHT VERIFIZIERT: Umfließen und Handy-Darstellung im Browser, Bedienung per Tastatur. T23 laut Team erledigt.

## Edge Cases

#### EC-1: Doppeltes Absenden
- Unverändert seit 2026-11-17. Der Upsert mit `ignoreDuplicates` ist unverändert, und der neue Trigger läuft nur bei UPDATE (Migration `:30-31`).

#### EC-2: Kein ausführbarer Code im Beitrag
- [x] Lesepfad: `data:`, `javascript:`, `file:` und `vbscript:`-Links werden verworfen (`wissen.dokument.rules.ts:40-48`). Ebenso fremde Knoten (`script`, `html`, `codeBlock`), fremde Attribute, `src` aus der DB, fremde Bildpfade und `../`. 0× `dangerouslySetInnerHTML`.
- [x] Kaputte Formen werfen nicht mehr. Getestet: `null`, String, Zahl, Array, `content` als String oder Objekt, Bild ohne `attrs`, `marks` mit falschem Typ, `__proto__`. Ebenso der alte BUG-1-Repro `{"type":"image"}`.
- [ ] BUG-1 (High, Rest): Tiefe Verschachtelung bringt `dokumentBereinigen` zum Stack-Überlauf.

#### EC-3: Noch keine Beiträge
- Unverändert seit 2026-11-17.

#### EC-4: Text zu lang
- [x] Über die App: Die Länge kommt aus `alsText` des geprüften Dokuments (`wissen.actions.ts:69`), Unterpunkte zählen mit (`wissen.dokument.rules.ts:140-149`).
- [ ] BUG-1 (Rest): Per Direktschreiben ist das Limit umgehbar, der Lesepfad prüft es nicht.
- [ ] BUG-18 (Low): Die neue DB-Grenze von 200 kB hat keine Meldung in der App.

#### EC-5: Netzwerkfehler beim Speichern
- Unverändert seit 2026-11-17. BUG-3 (Medium, Deferred) besteht weiter.

#### EC-6: Bild zu groß oder falscher Typ
- [x] Sofortmeldung bei der Dateiwahl, ohne Formatwahl (`beitrag-editor.tsx:376-377`, Commit `9540fc6`). Test `beitrag-formular.test.tsx:117`.
- [x] Format-Manipulation abgelehnt (`bild.ts:34-43`): SVG mit `onload` als PNG, GIF als PNG, TIFF als JPEG, AVIF als WebP.
- [ ] BUG-4 (Medium, Deferred) weiter reproduzierbar, siehe unten.

#### EC-7: Verworfene Bilder werden aufgeräumt
- [x] Das Aufräumen liest gespeicherte Dokumente geprüft (`wissen.actions.ts:42-43`). Bilder in Listen zählen als genutzt. Eigene Pfade passen zu `istEigenesBild` (`wissen.actions.ts:165`).
- BUG-11 (Low, Deferred) unverändert. Siehe auch BUG-15: Ein ersetztes Bild wird gelöscht.

#### EC-8: Abbrechen nach dem Zuschneiden (neu)
- [x] Hochgeladen wird nur in `hochladen()` (`beitrag-editor.tsx:329-349`). Schließen, Escape und „Abbrechen“ laufen über `schliessen(false)` mit Zurücksetzen (`:317-321`). Test `beitrag-formular.test.tsx:103`: „1:1“ gewählt, abgebrochen, `hochladen` nicht aufgerufen.
- [!] NICHT VERIFIZIERT: im Browser. T19 laut Team erledigt.

## Sicherheits-Audit

- [x] **Authentifizierung:** siehe AC-8. `src/proxy.ts` und `src/lib/supabase` sind nicht im Diff.
- [x] **Autorisierung, Datenschicht:** RLS und Grants unverändert. anon wird bei allen Methoden abgelehnt.
- [ ] **BUG-1 (High, Rest):** Die Grants auf `inhalt`, `text` und `bearbeitet_am` bestehen weiter (Sweep → 4 Treffer). Der Fix setzt auf den Lesepfad und eine DB-Formregel. Beide begrenzen weder die Tiefe noch Textlänge und Bildzahl.
- [!] NICHT VERIFIZIERT: zwei Konten gegeneinander, PATCH mit eigenem Token (kein Testkonto). Ob die Formregel zur Laufzeit greift, ist mit anon nicht beobachtbar, weil der Grant-Fehler zuerst kommt.
- [x] **Eingabe und XSS:** siehe EC-2 und AC-20. `bearbeitet_am` ist nicht mehr fälschbar (Trigger, Code).
- [x] **Upload und Zuschnitt:** siehe AC-18 und EC-6.
- [x] **Dekompressionsbombe:** Gemessen über die echte Action. PNG 16000×16000 (31 KB): 0,9 s, +193 MB RSS. Über 268 MP lehnt sharp per Standardwert ab. Gleichzeitige Uploads wurden nicht geprüft.
- [!] **Rate Limiting:** NICHT VERIFIZIERT, nicht implementiert (optional für MVP). `beitragsbildHochladen` hat weiter keine Obergrenze.
- [!] **Brute Force:** nicht anwendbar, PROJ-9 prüft keine Zugangsdaten.
- [x] **Zugangsdaten in der URL:** Der Bild-Dialog sendet per FormData an die Server Action, das Hauptformular per React-Form-Action (POST).
- [x] **Secrets im Client-Bundle:** Der ausgelieferte Chunk enthält nur den publishable-Schlüssel. In den Chunks von `/anmelden`: 0 Treffer für `sb_secret_`, `service_role`, `TURNSTILE_SECRET`, `sk_live` und `sk_test`.
- [!] **Security-Header:** NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] **Test-Suite** (einmal vor der Auffächerung, `npm test`): 79 Dateien, 439 Tests bestanden, EXIT 0.
- [x] **`npm run build`:** EXIT 0, TypeScript fehlerfrei, 23/23 Seiten. **`npm run lint`:** EXIT 0.
- [x] **Deployed-Features:** keine (`grep -c "| Deployed |" features/INDEX.md` → 0).
- [x] **Routen:** Öffentliche Seiten (`/`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/datenschutz`, `/impressum`, `/kontakt`, `/nutzungsbedingungen`) liefern 200. Alle geschützten Seiten liefern 307 zum Login. `/wissen…` liefert 308.
- [x] **`src/lib/bild.ts`:** `profilbildAufbereiten` (PROJ-4) und `gruppenbildAufbereiten` (PROJ-7) sind byte-gleich mit `0d59534`. Ihre Aufrufer sind nicht im Diff. Die Tests sind in der grünen Suite.
- [x] **`globals.css`:** Alle neuen Selektoren hängen an `.beitrag-bild`/`.beitrag-editor`. Auf `/` gibt es 0 Treffer.
- [x] **Dashboard-Kachel (PROJ-5 AC-16):** `neuesteBeitraege` läuft über denselben geprüften Pfad (`wissen.data.ts:110-116`). Tests in der grünen Suite. Achtung: Der Rest von BUG-1 trifft auch diesen Pfad, die Fehlergrenze der Kachel fängt das ab.
- [x] **Migration:** Sie ist die jüngste und kommt nach der Spalte `inhalt`. Im verknüpften Projekt ist sie angewendet. Ältere Bilder ohne `groesse`/`position` und Markdown-Beiträge (`inhalt null`) bleiben gültig.
- [!] **Migration-Round-Trip lokal** (`supabase db reset`): NICHT VERIFIZIERT. Es gibt keinen lokalen Stack, die Strategie ist `two-projects`.
- [!] **E2E-Suite:** Es gibt keine (`tests/` fehlt).
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-4, 5 und 7 mit Bezug zu `bild.ts` und zur Kachel.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo: Der Auftrag schloss Code-Änderungen aus.
- Die Gegenproben liegen nur im Scratchpad der Session, unter `acc/`, `sec/` und `reg/`. Dazu gehören `zzacc-ersetzen.test.tsx` (BUG-15), `zzacc-schema.test.tsx` (BUG-13, BUG-14), `tiefe.mts` und `tiefe.mjs` (BUG-1-Rest).
- Sie zeigen die Fehler und gehören als Regressionstests zum Fix in `/build`.
- Lücken, die beim Fix mit Tests geschlossen werden sollten:
  - Editor-Knöpfe für Größe und Position
  - Markierung „· bearbeitet“ nach der Trigger-Umstellung
  - Senden eines geänderten Ausschnitts

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **Alles Eingeloggte zur Laufzeit:** AC-1, 3, 4, 6, 7 (zweites Konto), 9, 11–15 und 18–20 sowie EC-1 und EC-5–8. Grund: kein Testkonto, kein Login.
- [!] **Browser:**
  - Darstellung bei 375, 768 und 1440 px, Umfließen, Cross-Browser
  - Zuschneiden per Ziehen und Zoom
  - Bild per Tastatur markieren
  - Formatierung beim Tippen
  - Sichtbarkeit der Bildmarkierung (BUG-17)
  - Die Team-Checks T19, T21 und T23 sind übernommen, nicht geprüft.
- [!] **Zur Laufzeit nicht beobachtbar:** Trigger `bearbeitet_am` und Formregel im Testprojekt (mit anon nicht beobachtbar), ob PostgREST etwa 1 900 Ebenen Verschachtelung annimmt (BUG-1-Rest, ohne Konto).
- [!] **Ein Probenwiderspruch:** Eine Probe der Sicherheits-Lane fand ein Bild mit Orientierung 6 ohne Zuschnitt unrotiert. Im Code wird immer aufgerichtet (`bild.ts:48`), und die Akzeptanz-Lane fand es korrekt gedreht. Vermutlich hat die Probe die Orientierung falsch gesetzt, nicht weiter verfolgt.
- [!] **Weitere offene Punkte:** lokaler Migration-Round-Trip, Rate Limiting (optional), gleichzeitige Bomben-Uploads, Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Beitragsinhalt am Server vorbei beschreibbar, präpariertes JSON legt `/insights` für alle lahm
- **Severity:** High (ein Mitglied kann die Insights-Liste und die Beitragsseiten für alle Mitglieder ausfallen lassen)
- **Status:** Open (Re-Verifikation 2026-11-19: teilweise behoben, Rest offen)
- **Class:** Validierung nur in der Server Action, obwohl dieselbe Spalte per Column-Grant direkt über die Datenschnittstelle beschreibbar ist und der Lesepfad der gespeicherten Struktur vertraut
- **Sweep:**
  - `grep -rnE "grant (insert|update)[^;]*to authenticated" supabase/migrations` → 4 Treffer, alle `wissensbeitraege`, unverändert.
  - `grep -rn "dokumentBereinigen(" src | grep -v test` → 3 Aufrufer, alle Leser von `inhalt` sind abgedeckt.
  - Neu für den Rest: `grep -nE "bloecke\(p\.content|punkte\(b\.content" src/features/wissen/wissen.dokument.rules.ts` → 2 Treffer (`:94`, `:112`). Das ist die Rekursion ohne Tiefenschranke vor dem Abstieg.
  - `grep -n "MAX_BILDER\|MAX_TEXT" src/features/wissen/wissen.data.ts` → 0 Treffer, die Inhaltsgrenzen fehlen im Lesepfad.
- **Behoben:**
  - Der alte Absturz (`{"type":"image"}` ohne `attrs`) und alle getesteten kaputten Formen werfen nicht mehr.
  - `data:`-Links werden verworfen.
  - Suche und Anzeige laufen nicht mehr auseinander.
  - `bearbeitet_am` setzt der Trigger.
- **Rest 1, Absturz durch Tiefe (blockiert):**
  - `punkte()` ruft `bloecke()` auf, bevor `MAX_TIEFE` greift (`wissen.dokument.rules.ts:94-96`).
  - Die DB-Formregel begrenzt nur die Bytes (≤ 200 000, Migration `:12-13`), nicht die Tiefe.
  - Gegenprobe in frischen Node-Prozessen (beide Lanes unabhängig): Ab etwa 1 900 Ebenen `bulletList > listItem` (rund 137–140 kB, also unter dem DB-Limit) wirft `dokumentBereinigen` `RangeError: Maximum call stack size exceeded`.
  - `geprueft()` fängt das nicht ab, deshalb wirft `alleBeitraege()`. Ohne `error.tsx` fällt `/insights` aus, ebenso `/insights/<id>` und die Bearbeiten-Seite. Das gilt sicher nach einem Neustart bzw. Kaltstart, bei aufgewärmtem Prozess liegt die Schwelle höher.
- **Rest 2, Grenzen umgehbar (für sich allein Low):** Per Direktschreiben lassen sich die Grenzen von EC-4 (10 000 Zeichen) und von 10 Bildern umgehen. Gegenprobe: 190 000 Zeichen werden angezeigt und durchsucht. 1 500 Bildknoten erscheinen 1 500-mal.
- **Schritte (Rest 1):**
  1. Als Mitglied mit vollständigem Profil einen eigenen Beitrag X anlegen und das Access-Token aus der Sitzung nehmen.
  2. `PATCH /rest/v1/wissensbeitraege?id=eq.X` mit `apikey: <publishable>`, `Authorization: Bearer <token>` und einem `inhalt` aus etwa 1 900 verschachtelten `bulletList`→`listItem`-Ebenen senden.
  3. Nach einem Server-Neustart als anderes Mitglied `/insights` öffnen.
  4. Erwartet: Die Liste lädt, der Beitrag wird gekürzt oder ignoriert.
  5. Tatsächlich, belegt per Gegenprobe mit dem echten Modul: Stack-Überlauf, die Seite fällt aus.
- **Hinweis:** Der PATCH zur Laufzeit wurde ohne Konto nicht ausgeführt. Mögliche Abhilfe:
  - Tiefe vor dem Abstieg begrenzen bzw. iterativ arbeiten.
  - `geprueft` mit try/catch absichern (kaputter Beitrag → leeres Dokument).
  - Text- und Bildgrenzen auch beim Lesen kappen.
  - Alternativ die Grants entziehen und nur über die Action schreiben.

#### BUG-2: Eingerückte Listen und Bilder in Listen gehen beim Speichern still verloren
- **Severity:** High
- **Status:** Closed (Re-Verifikation 2026-11-19, Commit `746aec2`)
- **Class:** Server-Positivliste strenger als das Editor-Schema; im Editor erlaubte Inhalte werden ohne Meldung verworfen
- **Sweep:**
  - `grep -n 'filter((k) => k.type === "paragraph")' src/features/wissen/wissen.dokument.rules.ts` → 0 Treffer.
  - `grep -rln "useEditor(" src | grep -v test` → 1 Editor.
  - Klassen-Sweep über das echte Editor-Schema: alle 9 Knotentypen behandelt. Verschachtelte Listen, Bilder und Überschriften im Listenpunkt bleiben erhalten (Gegenprobe).
- **Ausnahme:** Ab 5 Ebenen wird flach gemacht, ohne Textverlust (design.md, Entscheidung 2026-11-19).
- **Weitere Fälle derselben Klasse, getrennt erfasst:** Sie betreffen Attribute, nicht Inhalt. Der Text bleibt erhalten, deshalb geringere Severity: BUG-13 (`orderedList.start`), BUG-14 (Link-Protokolle), BUG-12 (fremde Bilder, schon bekannt).

#### BUG-3: Netzwerkfehler beim Veröffentlichen löscht den getippten Beitrag
- **Severity:** Medium (gleiche app-weite Klasse wie PROJ-2 BUG-9 und PROJ-4 BUG-3)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet). Unverändert seit 2026-11-17.
- **Class:** Transportfehler von Server Actions nicht abgefangen, keine Fehlergrenze
- **Sweep:** `grep -rln "useActionState" src | grep -v test | wc -l` → 12 Dateien; `find src/app -name error.tsx` → 0
- **Schritte:**
  1. Einen Beitrag schreiben.
  2. Das Netz trennen.
  3. „Veröffentlichen“ klicken.
  4. Erwartet (EC-5): eine Meldung, der Text bleibt.
  5. Tatsächlich laut Code: Die Fehlergrenze greift, der Editor-Inhalt ist weg.

#### BUG-4: Sehr hohe Bilder unter 5 MB scheitern mit „Da ist gerade etwas schiefgelaufen“
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet). Re-Verifikation 2026-11-19: Die Datei liegt im Diff, der Fehler ist weiter reproduzierbar.
- **Class:** Die Ausgabe der Bildaufbereitung ist nicht durch das Storage-Limit begrenzt (die Höhe ist offen, es gibt keine Größenschleife)
- **Sweep:** `grep -n "resize(" src/lib/bild.ts` → 3 Treffer, nur `:66` ohne Höhenbegrenzung
- **Schritte:**
  1. JPEG 1600×9000 px, 4,46 MB hochladen.
  2. Ohne Zuschnitt oder mit „Original“ entsteht ein WebP von 7,91 MB, über dem Bucket-Limit von 2 MB.
  3. Es erscheint die allgemeine Fehlermeldung. Mit 1:1 (1,41 MB) klappt es.

#### BUG-5: Signierte Bildadressen 1 h ohne Login abrufbar
- **Severity:** Low
- **Status:** Deferred (Entscheidung fürs Team: hinnehmen und AC-16 per `/refine` anpassen oder Gültigkeit verkürzen). Unverändert seit 2026-11-17.
- **Class:** Signierte, zeitlich begrenzte URLs privater Buckets als Zugangskontrolle gegenüber Nicht-Mitgliedern
- **Sweep:** `grep -rn "createSignedUrl" src | grep -v test` → 2 Treffer (`src/lib/supabase/profilfoto.ts:11`)
- **Schritte:** Die `<img src>`-Adresse eines Beitragsbilds in einem privaten Fenster ohne Login öffnen. Das Bild lädt bis zu 1 h lang.

#### BUG-6: Ungültige Beitrags-ID führt zur Fehlerseite statt 404
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Dynamische Routen-Parameter ohne Formatprüfung vor der DB-Abfrage
- **Sweep:** `grep -rn "\.eq('id', id)" src/features | grep -v test` → 4 Treffer
- **Schritte:** Eingeloggt `/insights/abc` öffnen. PostgREST liefert 22P02, `wissen.data.ts` wirft, und es erscheint die Fehlerseite.

#### BUG-7: Bestätigung „Beitrag veröffentlicht.“ erscheint auf der Beitragsseite statt in der Liste
- **Severity:** Low (Spec-Drift)
- **Status:** Deferred. Unverändert.
- **Class:** Spec-Formulierung und gewählter Ablauf weichen ab, ohne `/refine`
- **Sweep:** none
- **Schritte:** Veröffentlichen führt nach `/insights/<id>?hinweis=beitrag-veroeffentlicht`. AC-4 sagt „in der Liste“.

#### BUG-8: `formatEinfuegen` ist toter Code mit Test und gibt AC-12 eine falsche Abdeckung
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Toter Code mit Test hält eine AC-Zuordnung am Leben
- **Sweep:** `grep -rn "formatEinfuegen" src | grep -v "\.test\."` → 1 Treffer (nur die Definition)
- **Schritte:** Der Test „formatEinfuegen – Werkzeugleiste (AC-12)“ prüft eine Werkzeugleiste, die es seit Tiptap nicht mehr gibt.

#### BUG-9: Doku-Stand weicht vom Code ab (T8, T16, T6, design.md, Spec)
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Feature-Doku nach `/refine` bzw. Umbenennung nicht nachgezogen
- **Sweep:** `grep -n "^- \[ \]" features/PROJ-9-wissen-insights/tasks.md` → 2 Treffer (T8, T16); `grep -n "src/app/wissen" features/PROJ-9-wissen-insights/tasks.md` → 1 Treffer
- **Abweichungen:**
  1. T8 ist nicht abgehakt, obwohl die Migrationen nachweislich eingespielt sind.
  2. T16 (Browser-Check eingeloggt) ist offen.
  3. T6 nennt `src/app/wissen/…`.
  4. Spec-Open-Question 3 nennt noch „Werkzeugleiste und Vorschau“.

#### BUG-10: Fehler beim Löschen liegt hinter dem offenen Dialog
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Fehlermeldung außerhalb des aktiven Dialogs
- **Sweep:** none
- **Schritte:** `beitragLoeschen` lehnt ab. Die Meldung steht im Seiten-Footer, der AlertDialog verdeckt sie.

#### BUG-11: Hochgeladene Bilder bleiben liegen, wenn man ohne „Abbrechen“ geht
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Aufräumen hängt an einem UI-Pfad statt an einer Frist
- **Sweep:** none
- **Schritte:** Ein Bild einfügen, dann den Tab schließen. Die Datei bleibt im Bucket.

#### BUG-12: Pflicht-Bildbeschreibung nur im Browser, eingefügte fremde Bilder verschwinden still
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Pflichtfeld nur clientseitig erzwungen; der Editor nimmt Inhalte an, die der Server verwirft
- **Sweep:** `grep -n 'alt || "Bild"' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:120`)
- **Schritte:**
  1. Ohne Beschreibung setzt der Server still `alt: "Bild"`.
  2. Ein kopiertes `<img src="https://…">` wird im Editor angezeigt und beim Speichern ohne Hinweis verworfen.

#### BUG-13: Startnummer nummerierter Listen geht beim Speichern verloren (neu)
- **Severity:** Medium (sichtbar falsche Nummerierung, z. B. bei Anleitungen; der Text bleibt)
- **Status:** Deferred (Vorschlag der QA: Open, weil `/build` wegen BUG-1 ohnehin läuft; das Team entscheidet)
- **Class:** Server-Positivliste strenger als das Editor-Schema (wie BUG-2); ein Knoten-Attribut mit sichtbarer Wirkung wird verworfen
- **Sweep:** `grep -nE "start" src/features/wissen/wissen.dokument.rules.ts src/features/wissen/dokument-anzeige.tsx` → 0 Treffer, gegenüber dem Editor-Schema `orderedList attrs = start, type`
- **Schritte:**
  1. In einer neuen Zeile `3. Dritter Schritt` tippen. Die Input-Regel erzeugt `orderedList` mit `start = 3`, belegt per Gegenprobe.
  2. Veröffentlichen.
  3. Die Anzeige beginnt bei 1. Eine durch einen Absatz unterbrochene Liste wird so zu „1. … / 1. …“.

#### BUG-14: Mail-, Telefon- und relative Links verschwinden still (neu)
- **Severity:** Low
- **Status:** Deferred
- **Class:** wie BUG-13
- **Sweep:** `grep -n "isAllowedUri\|validate" src/features/wissen/beitrag-editor.tsx | wc -l` → 0. Der Editor erlaubt die Tiptap-Standardprotokolle, der Server nur http(s) (`wissen.dokument.rules.ts:44`).
- **Schritte:**
  1. `Schreib an kontakt@dhbw.de ` tippen. Autolink macht sofort `mailto:` daraus, im Editor unterstrichen.
  2. Veröffentlichen. Der Link fehlt, der Text bleibt.
  3. Im Link-Dialog wird `kontakt@dhbw.de` zu `https://kontakt@dhbw.de/` (`beitrag-editor.tsx:121`).

#### BUG-15: „Bild einfügen“ ersetzt ein markiertes Bild (neu)
- **Severity:** Medium (Inhalt geht verloren, das alte Bild wird beim Speichern aus dem Speicher gelöscht; Ausweg Strg+Z vor dem Speichern)
- **Status:** Deferred (Vorschlag der QA: Open, weil `/build` wegen BUG-1 ohnehin läuft; das Team entscheidet)
- **Class:** Einfügen auf eine Knoten-Auswahl ersetzt den Knoten statt an der Cursorstelle einzufügen. Neu ausgelöst durch AC-19/20: Für die Größenwahl bleibt ein Bild absichtlich markiert (`beitrag-editor.tsx:180`).
- **Sweep:** `grep -n "insertContent(" src/features/wissen/beitrag-editor.tsx` → 2 Treffer. `:124` ist geschützt, `:257` nicht.
- **Schritte:**
  1. Ein Bild im Text anklicken und „Mittel“ wählen.
  2. „Bild einfügen“ wählen, Datei und Beschreibung angeben, „Einfügen“.
  3. Gegenprobe: vorher `[paragraph, image …6666, paragraph]`, nachher `[paragraph, image …6667, paragraph]`. Das alte Bild ist weg.
  4. Beim Speichern löscht `bilderAufraeumen` die Datei (`wissen.actions.ts:37-45`).

#### BUG-16: Bildgröße in Editor und veröffentlichtem Beitrag nicht deckungsgleich (neu)
- **Severity:** Low (abgeleitet aus CSS und Klassen, nicht im Browser beobachtet)
- **Status:** Deferred
- **Class:** Zwei getrennte Größenregeln für dasselbe Bild trotz „dieselbe Regel“ (design.md)
- **Sweep:** `grep -n "max-h-\[" src/features/wissen/beitrag-editor.tsx src/features/wissen/dokument-anzeige.tsx` → 2 Treffer mit verschiedenen Werten (`beitrag-editor.tsx:39` `max-h-[420px] w-auto`, `dokument-anzeige.tsx:50` `max-h-[560px] w-full`)
- **Schritte:**
  1. Ein hochformatiges Bild in „Groß“ einfügen.
  2. Im Editor ist es höchstens 420 px hoch und schmaler als der Text, auch auf dem Handy.
  3. In der Anzeige ist die Fläche textbreit und höchstens 560 px hoch. Das widerspricht AC-19 („im Editor und im veröffentlichten Beitrag in dieser Größe“, „Handy: so breit wie der Text“).

#### BUG-17: Markierung des ausgewählten Bildes im Editor unsichtbar (neu)
- **Severity:** Low (Systemstatus, Usability-Heuristik 1; betrifft die Bedienung von AC-19/20)
- **Status:** Deferred
- **Class:** shadcn-HSL-Tripel-Variable direkt als Farbwert verwendet, ohne `hsl()`
- **Sweep:** `grep -rnE "var\(--(foreground|background|border|ring|primary|muted|accent|card|popover|secondary|destructive|input)[a-z-]*\)" src | grep -v "hsl(var("` → 1 echter Treffer (`src/app/globals.css:167`)
- **Schritte:**
  1. Ein Bild im Editor anklicken.
  2. `outline: 2px solid var(--foreground)` wird zu `2px solid 210 5% 8%` (`globals.css:74`). Das ist ungültig, also gibt es keinen Rahmen.
  3. Richtig wäre `hsl(var(--foreground))`. Im Browser nicht beobachtet.

#### BUG-18: DB-Größengrenze für Beiträge ohne Meldung in der App (neu)
- **Severity:** Low
- **Status:** Deferred
- **Class:** DB-Grenze ohne gleichlautende Prüfung im App-Schema
- **Sweep:** `grep -n "octet_length" supabase/migrations/*.sql` → 1 Treffer; `grep -rn "200000\|200_000" src` → 0 Treffer
- **Schritte:**
  1. Einen gültigen Beitrag mit sehr vielen langen Links oder leeren Absätzen über 200 kB JSON speichern.
  2. Der DB-Check schlägt fehl.
  3. Das Mitglied sieht die allgemeine Meldung statt eines Hinweises am Feld wie bei EC-4. Nicht ausgeführt (kein Konto).

## Zusammenfassung
- **Acceptance Criteria:** 20 AC und 8 EC.
  - Neu geprüft: AC-18, AC-19, AC-20 und EC-8. Im Code, in den Tests und in den Gegenproben bestanden, die Darstellung im Browser ist nicht verifiziert. Neue Bugs: BUG-15 (Medium), BUG-16 und BUG-17 (Low).
  - Mit High-Bug: AC-1, AC-7, EC-2 und EC-4 (Rest von BUG-1).
  - Mit Medium-Bug: AC-12 (BUG-13), AC-14 (BUG-15, BUG-4), EC-5 (BUG-3), EC-6 (BUG-4).
  - Übernommen und unverändert: AC-4, 5, 10, 11, 13, 17, EC-1, 3, 5.
  - Zur Laufzeit wurde nur der Zugriff als Besucher geprüft, alles Eingeloggte ist NICHT VERIFIZIERT.
- **Re-Verifikation:**
  - **BUG-2 geschlossen.**
  - **BUG-1 bleibt Open:** Der gemeldete Fall ist behoben, aber es gibt noch einen Absturz durch tiefe Verschachtelung unter dem DB-Limit.
- **Bugs:** 18 insgesamt (0 Critical, 2 High, 4 Medium, 12 Low).
  - Closed: 1 (BUG-2).
  - Open: 1 (BUG-1).
  - Deferred: 16.
  - Bei BUG-3, BUG-4, BUG-13 und BUG-15 (Medium) schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 12 Prüfungen. 7 verifiziert, 1 Bug (BUG-1, High, Rest), 4 NICHT VERIFIZIERT: zwei Konten gegeneinander, Rate Limiting, Security-Header, Brute Force (nicht anwendbar).
- **Production Ready:** **NEIN.** BUG-1 (High) ist nicht vollständig geschlossen.
- **Empfehlung:** `/build PROJ-9`, um den Rest von BUG-1 nach Klasse zu beheben:
  - Tiefe vor dem Abstieg begrenzen.
  - `geprueft` absichern.
  - Grenzen auch beim Lesen kappen.

  Am besten gleich BUG-13 und BUG-15 mitnehmen. Danach `/qa PROJ-9` als Re-Verifikation, außerdem T16 im Browser durch das Team.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
