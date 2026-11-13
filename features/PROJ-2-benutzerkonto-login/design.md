# PROJ-2 — Tech Design

> **Veraltet seit 2026-11-13:** `/refine PROJ-2` hat die Anmeldung von „E-Mail-Link ohne Passwort" auf „E-Mail + Passwort mit Bestätigungslink" umgestellt und „Passwort vergessen" ergänzt (AC-1, AC-2, AC-4, AC-8 bis AC-12 neu gefasst; AC-16 bis AC-19, EC-7 neu). Komponenten, Abläufe, Throttle, E-Mail-Vorlagen und Einstellungen unten beschreiben noch den alten Stand – `/architecture PROJ-2` schreibt sie neu.

> Technisches Design (das WIE) für Benutzerkonto & Login. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.

## Komponentenstruktur

```
/registrieren
+-- SiteHeader / SiteFooter (aus PROJ-1)
+-- Registrierungs-Formular
|   +-- E-Mail-Feld (Label, Beispieltext, Prüfung beim Tippen)
|   +-- Checkbox "Ich akzeptiere die Nutzungsbedingungen" + Hinweis auf Datenschutzerklärung
|   +-- Bot-Schutz (Cloudflare Turnstile)
|   +-- Button "Link senden" (gesperrt, solange gesendet wird)
|   +-- Zustände: Eingabe · Wird gesendet · Bestätigung "Schau in dein Postfach" · Fehler
+-- Link "Schon dabei? Anmelden"

/anmelden
+-- Anmelde-Formular (wie oben, ohne Checkbox)
+-- Link "Noch kein Konto? Registrieren"

/auth/bestaetigen   (Ziel des E-Mail-Links)
+-- Seite mit Button "Jetzt anmelden"   → erst der Klick meldet an
+-- Fehlerzustand "Link abgelaufen oder schon benutzt" + Button "Neuen Link anfordern" (→ /anmelden)

/konto   (nur eingeloggt)
+-- Abschnitt "Meine Daten herunterladen" (Button)
+-- Abschnitt "Konto löschen"
|   +-- Button "Konto löschen" → Bestätigungsdialog (zweite Bestätigung nötig)
+-- Button "Abmelden"

/nutzungsbedingungen   (Platzhalterseite wie Impressum, Text folgt)
```

Alle Seiten folgen dem Seitenmuster aus `docs/app-shell.md` (Ladezustand, Fehlerzustand, Rückmeldung).

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/konto/konto.schema.ts` | Prüfregeln: E-Mail (gültig, höchstens 254 Zeichen, kleingeschrieben und ohne Leerzeichen), Registrierung (E-Mail plus Pflicht-Haken), Rückkehr-Pfad | nur Zod |
| `src/features/konto/konto.rules.ts` | Reine Regeln: Pfad-Prüfung (nur interne Pfade, die mit `/` beginnen), Throttle-Werte, die Standard-Antwort „Wenn die Adresse passt, haben wir dir einen Link geschickt", Verschlüsselung (Hash) der E-Mail für den Zähler | `konto.schema.ts` |
| `src/features/konto/konto.actions.ts` | Server Actions: Link anfordern, Link bestätigen, Abmelden, Konto löschen. Jede prüft Eingaben, Anmeldung, Throttle | `konto.rules`, `konto.schema`, `konto.data`, `src/lib/rate-limit.ts`, `src/lib/supabase/server.ts` |
| `src/features/konto/konto.data.ts` | Nur Server: aktuellen Nutzer lesen, Datenexport zusammenstellen, Konto samt Daten löschen (privilegierter Schlüssel, nur hier) | `server-only`, Supabase-Server-Client |
| `src/features/konto/login-form.tsx`, `registration-form.tsx` | Formulare (React Hook Form + Zod, senden per POST an die Server Action) | shadcn `form`, `input`, `checkbox`, `button`, `alert`, `turnstile-field.tsx` |
| `src/features/konto/turnstile-field.tsx` | Bot-Schutz-Widget, liefert das Token ans Formular | Paket `@marsidev/react-turnstile` |
| `src/features/konto/confirm-sign-in.tsx` | Bestätigungsseite mit Button und Fehlerzustand | shadcn `button`, `alert` |
| `src/features/konto/account-settings.tsx` | Konto-Seite: Download, Löschen mit Dialog, Abmelden | shadcn `alert-dialog`, `button` |
| `src/lib/rate-limit.ts` | Gemeinsamer Zähler (Upstash) mit zwei Zählern, pro IP und pro Konto | `server-only`, Upstash |
| `src/lib/supabase/session.ts` | Erneuert die Sitzung bei jeder Anfrage, liefert den Anmeldestatus | `@supabase/ssr` |
| `src/proxy.ts` | Schutz auf Anfrage-Ebene: geschützte Pfade leiten ausgeloggte Besucher zu `/anmelden?weiter=…` | `src/lib/supabase/session.ts` |
| `src/app/{anmelden,registrieren,auth/bestaetigen,konto,nutzungsbedingungen}/page.tsx` | Seiten, binden die Feature-Komponenten ein | `src/features/konto/` |
| `src/app/konto/export/route.ts` | Datei-Download der eigenen Daten (nur eingeloggt) | `konto.data.ts` |
| `supabase/migrations/<Zeitstempel>_profiles.sql` | Tabelle `profiles`, Zugriffsregeln, Anlege-Trigger | — |

**Geschützte Bereiche** (Proxy leitet zum Login): `/konto`, `/dashboard`, `/profil`, `/netzwerk`, `/chats`, `/jobs`, `/wissen`. Spätere Features tragen ihre Pfade in dieselbe Liste ein.

## Footprint

- Code und Tests: `src/features/konto/`, `src/lib/rate-limit.ts`, `src/lib/supabase/session.ts`, `src/proxy.ts`, 5 Seiten und 1 Route unter `src/app/`; Tests (Vitest) neben den Modulen
- Migrationen, Tabellen, Zugriffsregeln: `profiles` (RLS an), Trigger beim Anlegen eines Nutzers
- Umgebungsvariablen (nur Namen): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (vorhanden), `SUPABASE_SERVICE_ROLE_KEY` (nur Server), `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- Pakete: `@upstash/ratelimit`, `@upstash/redis`, `@marsidev/react-turnstile`
- Anbindung: Routen `/anmelden`, `/registrieren`, `/auth/bestaetigen`, `/konto`, `/konto/export`, `/nutzungsbedingungen`; `src/proxy.ts` für alle Anfragen; externe Dienste: Supabase Auth (E-Mail-Link), Cloudflare Turnstile, Upstash Redis (EU)

## Data Model

**`profiles`** — eine Zeile pro Person. Die Anmeldedaten (E-Mail) verwaltet Supabase Auth selbst; `profiles` hängt 1:1 daran.

```
Jedes Profil hat:
- ID (eindeutig, identisch mit der Konto-ID von Supabase Auth; Pflicht)
- Erstellt am (Zeitstempel, automatisch)
- Geändert am (Zeitstempel, automatisch)
- Nutzungsbedingungen akzeptiert am (Zeitstempel; beim Registrieren gesetzt, sonst leer)
- Weitere Felder (Name, Studiengang, Abschlussjahr usw.) ergänzt PROJ-4

Gehört zu: genau einem Konto. Wird das Konto gelöscht, verschwindet das Profil sofort mit.
```

**Zugriff:**
- Lesen: nur die eigene Zeile. Die Freigabe einzelner Felder für andere Mitglieder baut PROJ-4/PROJ-6 über eine eigene, begrenzte Ansicht, nie über die Tabelle selbst.
- Ändern: nur die eigene Zeile, und nur die Felder, die Mitglieder ändern dürfen (nicht die ID, nicht den Zeitstempel der Bedingungen).
- Anlegen: nur durch den Trigger beim ersten Anlegen eines Kontos, nie direkt durch Nutzer.
- Löschen: nie direkt, nur durch das Löschen des Kontos.

**Aufbewahrung:** bis zur Löschung des Kontos. Zähler für das Throttle (Upstash) enthalten nur einen Hash der E-Mail bzw. die IP und verfallen nach 15 Minuten bzw. 1 Stunde.

## Behaviors & Access

```
Operationen:
- Link anfordern (Anmelden) — jeder Besucher. Eingabe: E-Mail (gültig, höchstens 254 Zeichen), Bot-Token.
  Legt KEIN neues Konto an. Antwort immer gleich, auch bei unbekannter Adresse.
- Link anfordern (Registrieren) — jeder Besucher. Eingabe: E-Mail, Haken "Nutzungsbedingungen", Bot-Token.
  Legt bei unbekannter Adresse ein Konto an und speichert den Zeitpunkt der Zustimmung. Antwort immer gleich.
- Link bestätigen — jeder Besucher mit gültigem Link, nur per Klick auf den Button (POST).
  Danach ist die Sitzung gestartet.
- Abmelden — nur eingeloggt.
- Daten herunterladen — nur eingeloggt; liefert die eigenen Daten als JSON-Datei.
- Konto löschen — nur eingeloggt; erst nach Bestätigung im Dialog; löscht Konto und alle Daten sofort, meldet ab.

Abgelehnt bei:
- ungültiger Eingabe (Meldung am Feld)
- zu vielen Anfragen (siehe Throttle), mit "Versuche es in 15 Minuten erneut"
- fehlendem oder falschem Bot-Token
- nicht eingeloggt bei allen geschützten Aktionen
- Zugriff auf Daten anderer Personen (auch direkt über die Datenbank-Schnittstelle)
```

**Missbrauchsschutz (Zahlen aus den Spec-Kriterien AC-8 bis AC-12):**
- Pro E-Mail-Adresse höchstens 5 Anfragen in 15 Minuten, danach Sperre bis zum Ablauf der 15 Minuten.
- Pro IP-Adresse höchstens 20 Anfragen pro Stunde.
- Beide Zähler gelten gleichzeitig. Die Prüfung läuft vor dem Versand der E-Mail.
- Bot-Schutz (Turnstile) auf Registrieren und Anmelden.
- Immer dieselbe Antwort für bekannte und unbekannte Adressen. Die Antwortzeit bleibt vergleichbar, weil die Anfrage nicht auf den Versand wartet.
- Alle Formulare senden per POST, die E-Mail steht nie in der URL, auch nicht, wenn JavaScript noch nicht geladen ist.
- **Was Supabase selbst begrenzt:** Mindestabstand von 60 Sekunden pro Adresse zwischen zwei Links und ein Stundenlimit für E-Mails insgesamt. Das schützt nicht vor verteilten Angriffen auf ein Konto und kennt unsere Zahlen (5/15 Min, 20/Stunde) nicht. Deshalb braucht es zusätzlich das eigene Throttle.
- **Passwort-Regeln:** entfallen, es gibt keine Passwörter. Prüfung auf bekannte, geleakte Passwörter entfällt damit ebenfalls.
- **Zwei-Faktor-Anmeldung:** nicht vorgesehen. Der E-Mail-Link ist bereits der einzige Faktor. Optional später, wenn sensible Daten dazukommen.

## Dependencies

- `@upstash/ratelimit`, `@upstash/redis` — Zähler für das Throttle pro IP und pro Konto
- `@marsidev/react-turnstile` — Bot-Schutz-Widget im Formular

## Settings the user makes

| Setting | Where | When | Value | Why | → AC |
| --- | --- | --- | --- | --- | --- |
| Turnstile-Widget anlegen | Cloudflare → Turnstile → Add widget; Site Key in `.env.local` als `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | now | Hostname `localhost` (später die Live-Adresse), Modus „Managed" | Bot-Schutz für beide Formulare | AC-11 |
| CAPTCHA in Supabase einschalten | Supabase (Dev-Projekt) → Authentication → Attack Protection → Enable CAPTCHA protection | now | Anbieter Turnstile, Secret Key aus Cloudflare einfügen | Supabase prüft das Token auf dem Server | AC-11 |
| E-Mail-Vorlage „Magic Link" ändern | Supabase → Authentication → Email Templates → Magic Link | now | Link auf `{{ .SiteURL }}/auth/bestaetigen?token_hash={{ .TokenHash }}&type=email`, Text auf Deutsch | Der Link meldet erst nach Klick auf den Button an, damit Mail-Scanner den Link nicht verbrauchen | AC-1, AC-2, AC-4 |
| Adressen für Weiterleitung | Supabase → Authentication → URL Configuration | now | Site URL `http://localhost:3000`, Redirect-URL `http://localhost:3000/**` | Der Link zeigt auf die richtige Seite | AC-2 |
| Upstash-Datenbank anlegen | Upstash → Create Database, Region eu-central-1 (Frankfurt); URL und Token in `.env.local` | now | Namen `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Zähler für das Throttle | AC-8, AC-9 |
| Service-Schlüssel eintragen | Supabase → Project Settings → API → `service_role`; in `.env.local` als `SUPABASE_SERVICE_ROLE_KEY` | now | nur Server, nie mit `NEXT_PUBLIC_` | Konto löschen und Daten exportieren | AC-13, AC-14 |
| Eigener E-Mail-Versand (SMTP) | Supabase → Authentication → SMTP Settings | go-live | EU-Anbieter, Absender mit eigener Domain | Der eingebaute Versand ist für Tests gedacht, begrenzt und liefert nur an Teammitglieder; Testersatz: der eingebaute Versand an deine eigene Adresse | AC-1 |
| Live-Adressen eintragen | Supabase (Prod-Projekt) → Authentication → URL Configuration; Turnstile-Hostname ergänzen | go-live | Site URL und Redirect-URL auf die Produktionsadresse | Links zeigen nicht mehr auf `localhost` | AC-2 |

Alle Werte gehören dem Dev-Projekt. Das Prod-Projekt bekommt dieselben Einstellungen bei `/deploy`.

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Anmeldung per E-Mail-Link über Supabase Auth, ohne Passwort | So im PRD festgelegt; kein Passwort zu merken, zu leaken oder zu raten | Passwort-Anmeldung | Abhängigkeit vom Postfach; Mailversand muss zuverlässig sein | 2026-11-04 |
| Anmelden und Registrieren sind derselbe Ablauf, nur Registrieren legt Konten an und verlangt die Zustimmung | Anmelden mit unbekannter Adresse darf kein Konto erzeugen und nichts verraten (AC-10) | Ein einziges Formular für beides | Zwei Seiten, aber klare Absicht pro Seite | 2026-11-04 |
| Link führt auf eine Seite mit Button statt direkt anzumelden | Mail-Programme und Virenscanner rufen Links vorab ab und würden den einmaligen Link verbrauchen | Direkte Anmeldung beim Aufruf | Ein Klick mehr | 2026-11-04 |
| Eigenes Throttle mit Upstash pro E-Mail (5 / 15 Min) und pro IP (20 / Stunde) | Supabase-Limits kennen unsere Zahlen nicht und decken verteilte Angriffe auf ein Konto nicht ab; entspricht dem Projekt-Standard | Zähler in der Datenbank | Ein weiterer Dienst, dafür kostenlos und in der EU möglich | 2026-11-04 |
| E-Mail wird für den Zähler gehasht | Datensparsamkeit: Im Zähler steht nie die Klartext-Adresse | Klartext als Schlüssel | Ein Rechenschritt mehr | 2026-11-04 |
| Throttle läuft vor dem Mailversand, die Antwort wartet nicht auf den Versand | Gleiche Antwort und vergleichbare Antwortzeit bei bekannter und unbekannter Adresse | Auf den Versand warten | Fehler beim Versand sieht der Nutzer nur, wenn Supabase sofort ablehnt | 2026-11-04 |
| Turnstile statt hCaptcha | Datenschutzfreundlich, kostenlos, meist ohne sichtbare Rätsel; Supabase unterstützt es | hCaptcha, Google reCAPTCHA | Cloudflare als zusätzlicher Dienst, in der Datenschutzerklärung zu nennen | 2026-11-04 |
| Zugriffsschutz doppelt: Proxy auf Anfrage-Ebene und Zugriffsregeln (RLS) in der Datenbank | Zwei unabhängige Prüfungen, wie in den Sicherheitsregeln gefordert (AC-6, AC-7) | Nur Prüfung in der Seite | Etwas mehr Code | 2026-11-04 |
| Rückkehr nach Login über `?weiter=<Pfad>`, nur interne Pfade erlaubt | Verhindert, dass Angreifer nach dem Login auf fremde Seiten weiterleiten | Beliebige Adressen | Externe Rückkehrziele sind nicht möglich | 2026-11-04 |
| Konto-Löschung sofort statt innerhalb von 30 Tagen | Einfacher und strenger als gefordert; ein einziger Löschvorgang statt Warteschlange | Löschung mit Wartefrist | Kein Rückgängig; Sicherungskopien beim Anbieter laufen nach deren Frist aus | 2026-11-04 |
| Privilegierter Supabase-Schlüssel nur im Server-Modul für Löschen und Export | Minimaler Einsatz des mächtigen Schlüssels; nie im Browser | Löschung per Datenbank-Funktion | Der Schlüssel liegt in der Server-Umgebung und muss geschützt werden | 2026-11-04 |
| Zählt Zustimmung zu den Nutzungsbedingungen als Zeitstempel im Profil | Nachweis, wann zugestimmt wurde, ohne weitere Daten | Nur Haken im Formular | Eine Spalte mehr | 2026-11-04 |
| **EC-1/EC-4 (zwei schnelle Anfragen):** Supabase hält pro Person nur den neuesten Link gültig und verlangt 60 Sekunden Abstand; der Button ist beim Senden gesperrt; das Throttle zählt jede Anfrage | Nur eine Mail, nur der neueste Link gilt | — | Wer im Abstand von 60 Sekunden erneut klickt, sieht eine Wartemeldung | 2026-11-04 |
| **Profil-Anlage ist wiederholungssicher:** Die ID des Profils ist die Konto-ID, es kann also nie zwei Profile pro Konto geben | Doppelte Auslösung des Triggers erzeugt keine zweite Zeile | Prüfung im Code | — | 2026-11-04 |
| **Ablauf der Sitzung (EC-6):** Der Proxy erneuert die Sitzung bei jeder Anfrage; eine abgelaufene Sitzung führt zu `/anmelden?weiter=…` | Nutzer landet nach dem Login wieder dort, wo er war | — | Nicht gespeicherte Formulareingaben anderer Features liegen bei diesen Features (jedes Formular bewahrt seine Eingaben bei Fehlern) | 2026-11-04 |
| Datenexport enthält heute E-Mail und Profil; jedes spätere Feature ergänzt seine Daten | Die Export-Funktion ist der eine Ort, an dem alle Daten einer Person zusammenlaufen | Export erst später bauen | Jedes neue Feature muss daran denken (wird in dessen Design vermerkt) | 2026-11-04 |

## Open Questions

- [ ] Registrierung nur mit Hochschul-Adresse (`@dhbw-mannheim.de`)? Alumni haben oft private Adressen. Vorläufig: jede Adresse (so im Spec offen gelassen).
- [ ] Nachrichten und Beiträge gelöschter Konten (EC-5): Entscheidung fällt in PROJ-7 bis PROJ-9, bis dahin gibt es keine solchen Daten.
- [ ] Text der Nutzungsbedingungen und der Datenschutzerklärung (rechtlich zu klären).
- [ ] Ob Supabase für neue Konten den Magic-Link- oder den Confirm-Signup-Mailtext verwendet, wird beim Bauen geprüft; ggf. beide Vorlagen anpassen.
- [ ] Das Dev-Projekt in Supabase (EU, Frankfurt) und seine Schlüssel in `.env.local` müssen vor dem Bauen stehen (`/verify-setup`).
