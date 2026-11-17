# QA-Testergebnisse – PROJ-3 App-Shell & Navigation

**Getestet:** 2026-11-17
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `full` (erster QA-Lauf)

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Es gibt keine Testkonten, und eingeloggte Browser-Tests scheitern an Turnstile (der Agent wird als Bot erkannt). Alles Eingeloggte ist deshalb über Code und Unit-Tests belegt. Das Laufzeitverhalten eingeloggt ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team, ebenso der offene Browser-Check T10 (Tastatur, mobil).

## Acceptance Criteria

#### AC-1: Kopfzeile ausgeloggt (Logo, Anmelden, Registrieren)
- [x] Geprüft auf 10 öffentlichen Seiten: Logo-Link `href="/"` mit `aria-label`, „Anmelden" und „Registrieren". Beleg: curl auf `/`, `/impressum`, `/kontakt`, `/datenschutz`, `/nutzungsbedingungen`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/auth/bestaetigen`, `/auth/passwort-neu`; Code `src/components/kopfzeile.tsx:27-45`.
- [ ] BUG-1: Die 404-Seite hat keine Kopfzeile (siehe unten).

#### AC-2: Kopfzeile eingeloggt (Dashboard, Insights, Profilkreis)
- [x] Code + Test: `src/components/haupt-navigation.tsx:9-12` (genau Dashboard und Insights), `src/components/profil-link.tsx:24-31` (ein Klick auf `/profil`). Tests `haupt-navigation.test.tsx`, `profil-link.test.tsx`, `site-header.test.tsx` (im Suite-Lauf grün).
- [!] NICHT VERIFIZIERT: Laufzeit nur eingeloggt prüfbar.

#### AC-3: Aktive Seite markiert
- [x] Desktop: `aria-current="page"` plus Füllung, `haupt-navigation.tsx:35,40`, `profil-link.tsx:27,38`.
- [ ] BUG-2: In der mobilen Schublade ist „Mein Profil" nicht als aktive Seite markiert (`src/components/mobil-menue.tsx:34-40`).

#### AC-4: Logo führt zur Startseite bzw. zum Dashboard
- [x] Ausgeloggt `href="/"` (curl `/`). Eingeloggt `<Logo href="/dashboard">` in `kopfzeile.tsx:60`, Test `site-header.test.tsx`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-5: Mobiles Menü
- [x] Code + Test: `kopfzeile.tsx:61-69` (`hidden md:block` / `md:hidden`); `mobil-menue.tsx:17-24` beschrifteter Button „Menü" öffnet shadcn-Sheet. Tests in `mobil-menue.test.tsx` „öffnet über einen beschrifteten Menü-Button" und „schließt per Esc-Taste".
- [!] NICHT VERIFIZIERT: Viewport unter md, Fokusfalle und Tastatur im echten Browser (offener Team-Check T10).

#### AC-6: Geschützte Seiten nur mit Login
- [x] Ohne Sitzung liefern alle geschützten Routen aus der Build-Liste 307 auf `/anmelden?weiter=<pfad>`, die Query bleibt erhalten. Geprüft per curl: `/dashboard` mit allen Unterseiten, `/profil`, `/profil/bearbeiten`, `/insights` mit `/neu`, `/[id]` und `/[id]/bearbeiten`, `/konto`, `/chats`, `/netzwerk`. Code: `src/proxy.ts:6-15`, `src/features/konto/konto.rules.ts:11,53-62`; zweite Prüfung in `src/app/dashboard/layout.tsx:11`, `src/app/profil/page.tsx:20`, `src/app/insights/page.tsx:18`.
- [x] Umgehungsversuche abgewiesen:
  - Pfad-Varianten: `/Dashboard`, `/%64ashboard`, `//dashboard`, `/./dashboard`, `..`-Pfade
  - `x-middleware-subrequest`-Header (CVE-2025-29927-Muster)
  - fremder `Host`/`X-Forwarded-Host`
  - RSC-Anfragen
  - gefälschte JWT-Cookies (alg none, HS256 und ES256 mit falscher Signatur) → alle 307 bzw. 404
- [ ] BUG-5 (Low): Der Proxy-Matcher lässt Pfade mit Bildendung aus. Die zweite Prüfung im Layout hält aber.

#### AC-7: Abmelden mit Bestätigung
- [x] Code + Test: `src/features/konto/konto-einstellungen.tsx:34` (`<form action={abmelden} method="POST">`), `src/lib/supabase/abmelden.ts:8-11` (`signOut`, dann `redirect('/?hinweis=abgemeldet')`), Toast in `src/components/rueckmeldung.tsx:10,29-37`. Test `rueckmeldung.test.tsx` (AC-7).
- [x] Gegen CSRF geschützt: `abmelden` mit fremdem `Origin` → 500 „Invalid Server Actions request".
- [!] NICHT VERIFIZIERT: Ablauf eingeloggt, Toast (wird client-seitig gerendert).

#### AC-8: Fußzeile mit Kontakt, Impressum, Datenschutz, ©
- [x] curl auf 10 öffentlichen Seiten: Links `/kontakt`, `/impressum`, `/datenschutz` und „© 2026 digital.connect", kein FAQ im Footer. Code `src/components/site-footer.tsx:3-7,13`.
- [ ] BUG-1: Die 404-Seite hat keine Fußzeile.
- [ ] BUG-6 (Low, Doku): Der AC-Text sagt „© digital.connect", Decision Log und Code sagen „© 2026 digital.connect".

#### AC-9: Gemeinsames Seitenmuster mit Lade-, Leer- und Fehlerzustand
- [x] Das Muster existiert: `src/components/seitenmuster.tsx:37-79`. Die Dashboard-Übersicht nutzt es (`src/features/dashboard/dashboard-seite.tsx:43-61`).
- [ ] BUG-3: Die übrigen datenladenden Routen haben keine Lade- und Fehlergrenze. Es gibt kein `loading.tsx`, `error.tsx` oder `not-found.tsx` in `src/app`.

#### AC-10: Zum Inhalt springen, sichtbarer Fokus
- [x] „Zum Inhalt springen" ist das erste Element (`src/app/layout.tsx:30-35`, curl auf allen öffentlichen Seiten). `main#inhalt` kommt genau einmal vor. Rote Fokusringe an allen Shell-Elementen (u. a. `kopfzeile.tsx:16`, `haupt-navigation.tsx:38`, `profil-link.tsx:29`, `site-footer.tsx:20`, `ui/sheet.tsx:68`; `--ring` in `globals.css:94`).
- [ ] BUG-1: Auf der 404-Seite zeigt der Skip-Link ins Leere.
- [!] NICHT VERIFIZIERT: sichtbarer Fokus und Tab-Reihenfolge im echten Browser (T10).

#### AC-11: Dashboard-Seitenleiste mit vier beschrifteten Unterseiten
- [x] `src/app/dashboard/layout.tsx:15-22`, `src/components/dashboard-seitenleiste.tsx:10-15,27` (`<nav aria-label="Dashboard-Bereich">`, Icon plus Text). Test `dashboard-seitenleiste.test.tsx` (AC-11).
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-12: Seitenleiste bleibt beim Wechsel stehen
- [x] Code: Alle vier Unterseiten teilen das Segment-Layout `src/app/dashboard/layout.tsx`, nur `{children}` wechselt.
- [!] NICHT VERIFIZIERT: Dass nicht neu gerendert wird, sieht man nur im Browser.

#### AC-13: Aktive Unterseite markiert
- [x] `dashboard-seitenleiste.tsx:18-21,35`, `haupt-navigation.tsx:14-16`. Tests `dashboard-seitenleiste.test.tsx` (AC-13), `haupt-navigation.test.tsx`.
- [ ] BUG-4 (Low): Zwei Links tragen gleichzeitig `aria-current="page"`.

#### AC-14: Dashboard-Link führt zur Übersicht
- [x] `kopfzeile.tsx:60`, `haupt-navigation.tsx:10`, `src/app/dashboard/page.tsx:8-11`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-15: Seitenleiste mobil als wischbare Reiterleiste über dem Inhalt
- [x] Code: `dashboard-seitenleiste.tsx:27-28` (`flex overflow-x-auto` unter md, `md:grid`). Die Leiste steht vor `main` (`dashboard/layout.tsx:16-20`).
- [!] NICHT VERIFIZIERT: Wischen und Viewport (kein Browser; T10).

## Edge Cases

#### EC-1: Kein Flackern zwischen aus- und eingeloggter Kopfzeile
- [x] Der Header ist eine async Server-Komponente und liest den Status vor der Auslieferung (`src/components/site-header.tsx:7-11`, `src/lib/supabase/nutzer.ts:8-14`). Das SSR-HTML hat keinen Zwischenzustand (curl `/`). Ein gefälschtes Cookie schaltet den eingeloggten Header nicht frei.
- [!] NICHT VERIFIZIERT: eingeloggte Darstellung.

#### EC-2: Lange Namen und E-Mails
- [x] Im Kreis stehen höchstens 2 Initialen (`src/lib/supabase/profilfoto.ts:41`; neuer Unit-Test `src/lib/supabase/profilfoto.test.ts`). Die feste Kreisgröße `size-10` steht in `profil-avatar.tsx:20`. Die E-Mail ist mobil mit `truncate` gekürzt (`mobil-menue.tsx:27`).
- [!] NICHT VERIFIZIERT: Layout im Viewport.

#### EC-3: Sitzung läuft ab bzw. ist ungültig
- [x] Ungültige oder gefälschte Tokens gelten als ausgeloggt: geschützte Seiten → 307, öffentliche Seiten zeigen den ausgeloggten Header (`src/lib/supabase/session.ts:24`, `getClaims`).
- [!] NICHT VERIFIZIERT: echter Sitzungsablauf in einem zweiten Tab (nur eingeloggt). Laut design.md bleibt eine auf einem anderen Gerät widerrufene Sitzung bis zum Token-Ablauf gültig. Das ist ein bewusster Trade-off.

#### EC-4: Insights und Profil ohne Seitenleiste
- [x] `DashboardSeitenleiste` wird nur in `src/app/dashboard/layout.tsx:17` verwendet (grep).
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### EC-5: Alte Adressen leiten weiter
- [x] `/wissen` → 308 `/insights`, `/wissen/abc` → 308 `/insights/abc` (curl, `next.config.ts:7-8`). `/chats`, `/netzwerk`, `/konto` → `permanentRedirect` auf feste interne Ziele (`src/app/chats/page.tsx:5`, `src/app/netzwerk/page.tsx:5`, `src/app/konto/page.tsx:5`). Ausgeloggt greift vorher der Login-Schutz.
- [!] NICHT VERIFIZIERT: letzter Sprung eingeloggt.

## Sicherheits-Audit

- [x] Authentifizierung: Ohne Login gibt es keinen Zugriff. Alle geschützten Routen liefern 307 (curl, siehe AC-6); `src/proxy.ts` und zweite Prüfung in Layout/Seite.
- [x] Autorisierung, Datenschicht für Besucher: Mit dem öffentlichen anon-Schlüssel liefert `profiles` → `[]`.
  - Abgelehnt mit 42501: `profile_fuer_mitglieder`, `chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`, `wissensbeitraege`, `anmelde_zaehler`, `gruppen_uebersicht` sowie die RPCs `angemeldet`, `anzahl_ungelesen`, `meine_chats`, `chat_hinweis_ok`.
  - Die Storage-Listen aller drei Buckets sind leer.
  - INSERT/PATCH sowie Uploads in alle Buckets wurden abgewiesen.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern (X liest Daten von Y). Nur eingeloggt prüfbar, Aufgabe fürs Team.
- [x] Offene Weiterleitung: `sichererRueckkehrPfad` (`konto.rules.ts:39-45`) setzt `//evil.com`, `/\evil.com`, `https://…` und `javascript:` auf `/dashboard` zurück. Die Location ist immer relativ (curl mit fremdem Host-Header).
- [x] Eingabe-Injektion: `weiter="><script>` landet escaped im HTML. `?hinweis=` wird nur gegen eine feste Liste ausgewertet (`rueckmeldung.tsx:30`).
- [!] Rate Limiting auf normalen Endpunkten: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). 30× `/dashboard` liefen ohne Drosselung durch.
- [!] Brute Force und Konto-Enumeration: NICHT VERIFIZIERT. PROJ-3 hat keine eigene Credential-Prüfung; das prüft der Bericht zu PROJ-2.
- [x] Zugangsdaten nie in der URL: Die Shell hat kein Formular mit Zugangsdaten. Abmelden nutzt `method="POST"` (`konto-einstellungen.tsx:34`), die Login-Formulare rendern `method="post"`.
- [x] Keine Secrets im Client-Bundle: `grep -rlE "service_role|sb_secret_|xkeysib-|TURNSTILE_SECRET|BREVO" .next/static` → nur Präfix-Literale der Schutzprüfung in `schluessel.ts`, keine Werte. Die Git-Historie enthält keine Schlüssel.
- [!] Security-Header (X-Frame-Options, nosniff, Referrer-Policy, HSTS): NICHT VERIFIZIERT. Sie fehlen lokal (`next.config.ts` ohne `headers()`, `curl -D -` zeigt keinen davon) und werden laut Regeln bei `/deploy` gesetzt und gegen die Live-URL geprüft.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): `npm test` → 76 Dateien, 416 Tests bestanden, EXIT 0. Produktions-Build `npm run build` → EXIT 0.
- [x] Es gibt keine Features mit Status „Deployed" (INDEX). Die geteilten Teile wurden ausgeloggt gegen die laufende App geprüft: Header, Footer, Skip-Link auf 9 öffentlichen Seiten sowie der Proxy-Schutz.
- [!] Keine E2E-Suite vorhanden (`tests/` fehlt), deshalb übersprungen.

## Unit-Tests aus diesem QA-Lauf

- `src/lib/supabase/profilfoto.test.ts` (neu, 6 Tests: Initialen aus Name, E-Mail oder „?", signierte Fotoadresse, Mehrfach-Signierung ohne Duplikate). Grün. Rot-Probe gemacht: alle Erwartungen umgedreht, Datei einzeln gelaufen, 6/6 rot; danach wiederhergestellt, 6/6 grün.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Alle eingeloggten Laufzeit-Zustände (AC-2, AC-3 Desktop, AC-4 eingeloggt, AC-5, AC-7, AC-11 bis AC-15, EC-1, EC-3 bis EC-5): keine Testkonten, Turnstile blockt den Agenten. **Aufgabe fürs Team.**
- [!] Tastaturbedienung und mobile Ansicht (Team-Check T10): Fokusfalle der Schublade, Tab-Reihenfolge, sichtbarer Fokus, wischbare Reiterleiste. Kein Browser.
- [!] Cross-Browser und Responsive-Darstellung bei 375 / 768 / 1440 px: kein Browser.
- [!] Autorisierung zwischen zwei eingeloggten Nutzern: nur eingeloggt prüfbar.
- [!] Fehlerzustand bei DB-Ausfall (AC-9): nicht provoziert, aus dem Code abgeleitet.
- [!] Security-Header: Aufgabe von `/deploy`, gegen die Live-URL.
- [!] Rate Limiting auf normalen Endpunkten: nicht implementiert (optional).

## Gefundene Bugs

#### BUG-1: 404-Seite ist englisch und ohne Shell
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Fehlende App-Router-Sonderseiten (`not-found.tsx` / `error.tsx`), deshalb Seiten außerhalb der Shell
- **Sweep:** `find src/app -name not-found.tsx -o -name error.tsx` → 0 Treffer; `grep -rn "notFound()" src/app src/features | grep -v test` → 3 Aufrufe (`dashboard/chats/[id]`, `insights/[id]`, `insights/[id]/bearbeiten`)
- **Schritte:**
  1. `http://localhost:3000/gibtsnicht` öffnen (oder einen gelöschten Chat bzw. Beitrag).
  2. Erwartet: deutsche Fehlerseite mit Kopf- und Fußzeile und einem Weg zur Startseite (AC-1, AC-8, AC-10, Heuristik 3 und 9).
  3. Tatsächlich: „404: This page could not be found." ohne Header und Footer. Der Skip-Link zeigt auf ein nicht vorhandenes `#inhalt`.

#### BUG-2: „Mein Profil" in der mobilen Schublade nicht als aktiv markiert
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Navigationslink ohne Aktiv-Zustand (`aria-current`) in einer Variante der Navigation
- **Sweep:** `grep -n '<Link' -A3 src/components/{mobil-menue,haupt-navigation,profil-link,dashboard-seitenleiste}.tsx | grep -c aria-current` → 3 von 4. Fehlende Stelle: `mobil-menue.tsx:34`
- **Schritte:**
  1. Eingeloggt, Fensterbreite unter md, `/profil` öffnen.
  2. „Menü" öffnen.
  3. Erwartet: „Mein Profil" ist als aktuelle Seite markiert (AC-3).
  4. Tatsächlich: weder sichtbare Markierung noch `aria-current`.

#### BUG-3: Datenladende Seiten ohne Lade- und Fehlerzustand des Seitenmusters
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Datenladende Routen nicht an das gemeinsame Lade- und Fehlermuster angeschlossen (fehlende `loading.tsx` / `error.tsx`)
- **Sweep:** `grep -rnE "throw new Error\(\`[^\`]*nicht lesbar" src/features --include='*.data.ts'` → 10 werfende Loader; `find src/app \( -name error.tsx -o -name loading.tsx \)` → 0. Betroffene Seiten:
  - `src/app/dashboard/mitglieder/page.tsx:12`
  - `src/app/dashboard/chats/layout.tsx:9`
  - `src/app/insights/page.tsx:37`
  - `src/app/profil/page.tsx:21`
- **Schritte:**
  1. Eingeloggt `/dashboard/mitglieder` oder `/insights` öffnen, während die Datenbank nicht antwortet.
  2. Erwartet: FehlerZustand mit „Erneut versuchen" (AC-9).
  3. Tatsächlich laut Code: die Standard-Fehlerseite von Next, beim Laden kein Skeleton. Nicht provoziert.

#### BUG-4: Zwei Links gleichzeitig `aria-current="page"`
- **Severity:** Low
- **Status:** Deferred
- **Class:** Übergeordneter Navigationspunkt mit `aria-current="page"` statt Bereichs-Kennzeichnung (`"true"` / `"location"`)
- **Sweep:** `grep -rn 'aria-current={aktiv ? "page"' src/components | grep -v test` → 3 Treffer. Der übergeordnete ist `haupt-navigation.tsx:35`.
- **Schritte:** Eingeloggt `/dashboard/chats` öffnen. „Dashboard" oben und „Chats" in der Seitenleiste melden beide „aktuelle Seite".

#### BUG-5: Proxy-Matcher überspringt geschützte Pfade mit Bildendung
- **Severity:** Low (die zweite Prüfung im Layout hält, es wurden keine Nutzerdaten ausgeliefert)
- **Status:** Deferred
- **Class:** Die Auth-Schicht deckt nicht alle geschützten Pfade ab. Der Matcher schließt Pfade per Dateiendung aus, und vier Seiten prüfen nur im Layout.
- **Sweep:**
  - `find src/app -type d -name '\[*\]'` → 3 dynamische Routen
  - `for f in $(find src/app/dashboard src/app/profil src/app/insights src/app/konto -name page.tsx); do grep -qE "angemeldeterNutzer|redirect\(" $f || echo $f; done` → 4 Seiten ohne eigene Prüfung
- **Schritte:**
  1. `curl -s -o /dev/null -w "%{http_code} %{redirect_url}" http://localhost:3000/dashboard/chats/x.png`
  2. Erwartet: Der Proxy leitet mit `weiter=/dashboard/chats/x.png` um.
  3. Tatsächlich: Die Seite wird gerendert und erst der Layout-Guard leitet um (`weiter=%2Fdashboard`). Ursache: `src/proxy.ts:19`.

#### BUG-6: Doku-Abweichungen (Spec und Design)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Feature-Doku nicht auf den gebauten Stand nachgezogen
- **Sweep:** `grep -nE "Profilmenü|/wissen|/konto/export|FAQ" features/PROJ-3-app-shell-navigation/design.md` → mehrere Treffer im ursprünglichen Abschnitt
- **Details:**
  - AC-8 nennt „© digital.connect", gebaut ist „© 2026 digital.connect".
  - Der obere Teil von `design.md` nennt noch Profilmenü, `/wissen`, Footer-FAQ und `/konto/export` (entfernt in 65529bb).
  - Am besten per `/refine PROJ-3` bereinigen.

#### BUG-7: `?hinweis=constructor` bringt die Seite zum Absturz (gefunden im Sicherheitslauf von PROJ-5)
- **Severity:** Low (kein XSS, keine Daten, aber ein präparierter Link lässt die Seite clientseitig abstürzen)
- **Status:** Deferred
- **Class:** URL-Wert wird in einem Objekt-Literal ohne `Object.hasOwn` bzw. `Map` nachgeschlagen
- **Sweep:** `grep -rnE "[A-Z_]{3,}\[[a-zA-Z.]+\]" src | grep -v .test.` → 15 Treffer, davon nur 1 mit einem URL-Wert als Schlüssel (`src/components/rueckmeldung.tsx:30-32`)
- **Schritte:**
  1. `/dashboard?hinweis=constructor` öffnen (oder über `weiter=` nach dem Login).
  2. `HINWEISE[hinweis]` trifft die geerbte Prototyp-Funktion. Sonner ruft Titel, die Funktionen sind, auf (`node_modules/sonner/dist/index.mjs:860`), das Rendern wirft.
  3. Erwartet: unbekannter Hinweis wird ignoriert.
  4. Tatsächlich laut Code: Absturz. Im Browser nicht beobachtet.

## Zusammenfassung
- **Acceptance Criteria:** 15 AC und 5 EC.
  - Fehlerhaft mit Medium-Bug: AC-3, AC-9 sowie AC-1, AC-8 und AC-10 (nur die 404-Seite).
  - Im Code bzw. per curl bestanden: alle übrigen.
  - Eingeloggte Laufzeit: bei 12 AC/EC NICHT VERIFIZIERT.
- **Bugs:** 7 insgesamt (0 Critical, 0 High, 3 Medium, 4 Low). Open: 0, Deferred: 7. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 7 von 11 Prüfungen verifiziert, 4 NICHT VERIFIZIERT (Autorisierung zwischen zwei Nutzern, Rate Limiting, Brute Force (gehört zu PROJ-2), Security-Header (gehört zu /deploy)).
- **Production Ready:** JA. Es gibt keine Critical- oder High-Bugs. Ausgeloggt wurde die Laufzeit per HTTP geprüft, eingeloggt nicht.
- **Empfehlung:** Deploy möglich. Vorher sollte das Team T10 (Tastatur, mobil) und den eingeloggten Durchlauf im Browser machen. Die drei Medium-Bugs am besten gesammelt mit `/build PROJ-3 deferred` beheben.

> „Production Ready: JA" heißt nur, dass es keine Critical- oder High-Bugs gibt. Es heißt nicht, dass alles geprüft wurde. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
