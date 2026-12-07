# Übergabe an den Studiengangsleiter – Konten und Hosting

> Stand 2026-12-07. Bis zum Start laufen alle Dienste über die Konten von Julia. Vor dem Livegang gehen sie an den Studiengangsleiter über, denn er ist als Privatperson der **Verantwortliche** im Sinne der DSGVO (`docs/privacy.md`). Die Konten, über die echte Nutzerdaten laufen, gehören deshalb ihm, und die Auftragsverarbeitungsverträge (AVV) schließt er selbst ab.
>
> Diese Liste ist die Vorbereitung. Den eigentlichen Livegang führt `/deploy` durch, sobald alle Features „Approved“ sind.

## Grundregeln

- **Zugangsdaten nie per Mail oder Chat weitergeben.** Neue Schlüssel (API-Keys, Secrets) erzeugt der Studiengangsleiter selbst in seinem Konto und trägt sie selbst bei Hostinger ein. Julia bekommt eine Einladung als Mitglied und keine Passwörter.
- **Testumgebung und Live-Umgebung bleiben getrennt.** Das Testprojekt (Supabase „dev“) darf weiter Julias Entwicklung dienen. Das Live-Projekt mit echten Mitgliedern wird direkt im Konto des Studiengangsleiters angelegt.
- **Was sich nicht übertragen lässt, wird im neuen Konto neu angelegt.** Danach werden die neuen Werte eingetragen.

## Was wohin gehört

| Dienst | Wofür | Heute | Übergabe | Wer handelt |
|--------|-------|-------|----------|-------------|
| **GitHub** | Code, automatischer Deploy | Repo `juliastajduhar-byte/meine-app` | Repo übertragen (Settings → Danger Zone → *Transfer ownership*), am besten an eine GitHub-Organisation, in der beide Owner sind. Alternativ an sein Konto, mit Julia als Collaborator. | Julia startet, er nimmt an |
| **Supabase – Live-Projekt** | Echte Konten, Profile, Chats, Fotos | gibt es noch nicht | In **seiner** Supabase-Organisation neu anlegen, Region **eu-central-1 (Frankfurt)**. Julia wird als Mitglied eingeladen. Schema per Migrationen (`supabase db push`) bei `/deploy`. | er legt an, `/deploy` füllt |
| **Supabase – Testprojekt** | Entwicklung | Julias Organisation | Kann bleiben. Falls es ihm gehören soll: *Project Settings → General → Transfer project* in seine Organisation (Julia muss dafür in beiden Organisationen Owner sein, laut Supabase vorher prüfen). | optional |
| **Supabase – AVV** | DSGVO Art. 28 | ☐ | In seiner Organisation: *Organization Settings → Legal Documents* | er |
| **Cloudflare Turnstile** | Bot-Schutz bei Anmeldung und Registrierung | Widget in Julias Konto | Widgets lassen sich nicht zwischen Konten verschieben. In **seinem** Cloudflare-Konto ein neues Widget anlegen (Hostname = Live-Domain, Modus „Managed“). Den neuen Site Key bei Hostinger als `NEXT_PUBLIC_TURNSTILE_SITE_KEY` eintragen, den Secret Key im Live-Supabase unter *Authentication → Attack Protection*. | er |
| **Hostinger** | Hosting der Website (Node.js) | noch nicht angelegt | Konto und Vertrag auf **seinen** Namen. Tarif mit Node.js-App-Hosting wählen (beim Buchen prüfen, ob „Node.js-Apps“ enthalten sind; eine reine statische Seite reicht nicht). Repo verbinden, Umgebungsvariablen eintragen, AVV abschließen. | er, Julia hilft |
| **Brevo** | Mail mit Meldungen an die Moderation; später Bestätigungs- und Passwort-Mails | geplant (PROJ-7 T15) | Konto auf **seinen** Namen, Absender bestätigen, API-Key erzeugen. | er |
| **Domain** | Adresse der Website | offen | Klären: eigene Domain (z. B. über Hostinger) oder Subdomain der DHBW? Muss vor dem Starttag feststehen, denn sie wird an vier Stellen gebraucht: `NEXT_PUBLIC_SITE_URL`, Hostname des Turnstile-Widgets, Site-URL und Redirect-URLs im Live-Supabase (PROJ-2 T24). Das DHBW-Logo wird nicht verwendet (Team, 2026-12-07); ob der Name „DHBW Mannheim“ genannt werden darf, ist noch mit der DHBW zu klären. | er / DHBW |

## Umgebungsvariablen für Hostinger (Live-Werte)

Die Namen stehen in `.env.local.example`. Bei Hostinger kommen die **Live**-Werte hinein, nie die Testwerte:

| Variable | Woher (Live) |
|----------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live-Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Live-Supabase → Project Settings → API (geheim, ohne `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | sein neues Turnstile-Widget |
| `NEXT_PUBLIC_SITE_URL` | die Live-Adresse, z. B. `https://…` |
| `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL` | sein Brevo-Konto; Adresse der Moderation |

Nach jeder Änderung an den Variablen neu deployen, sonst gelten sie nicht.

## Einstellungen im Live-Supabase (aus den Feature-Designs)

- *Authentication → URL Configuration*: Site URL und Redirect-URLs auf die Live-Adresse (PROJ-2 T24).
- *Authentication → SMTP Settings*: eigener Mailversand, z. B. über Brevo (PROJ-2 T23). Ohne eigenen Versand verschickt Supabase nur 2 Mails pro Stunde (im Testprojekt abgelesen, nicht änderbar). Danach unter *Rate Limits* „Rate limit for sending emails“ auf mindestens 5 je 15 Minuten setzen (PROJ-2 T6).
- *Authentication → Attack Protection*: CAPTCHA mit Turnstile, Secret Key aus seinem Cloudflare-Konto.
- *Authentication → Rate Limits*: wie im Testprojekt (PROJ-2 T6); „Rate limit for sign ups and sign ins“ auf 150 je 5 Minuten (PROJ-2 AC-21, T27). Außerdem „Rate limit for token verifications“ auf 150 je 5 Minuten (PROJ-2 T29), sonst scheitern Bestätigungslinks, wenn sich nach dem Start viele gleichzeitig anmelden.

## Prüfen am Live-Server

- **Echte Nutzer-IP (PROJ-2 BUG-3):** Die App zählt Anfragen je IP mit dem *letzten* Eintrag von `X-Forwarded-For`, also dem, den Hostingers Proxy anhängt. Nach dem Deploy einmal anmelden und im Server-Log ansehen, welche IP ankommt. Steht dort die eigene IP, passt es. Steht dort eine Proxy-Adresse, zählt die Grenze alle Nutzer gemeinsam, und die Auswahl der IP in `clientIp()` (`src/features/konto/konto.actions.ts`) muss angepasst werden.

## Inhalte vor dem Start

- **Impressum und Datenschutzerklärung:** Name, Anschrift und Kontakt des Studiengangsleiters, Hosting-Anbieter (Hostinger) mit Serverstandort und Aufsichtsbehörde eintragen. Danach den Beispieltext-Schalter `BEISPIELTEXT` in `src/features/rechtliches/rechtliches.content.ts` ausschalten. Die Texte sollte jemand mit Rechtskenntnis prüfen.
- **AVV** mit Supabase, Cloudflare, Hostinger und Brevo, alle durch ihn (`docs/privacy.md` → Auftragsverarbeiter).

## Reihenfolge

1. QA abschließen, alle Features „Approved“, offener High-Bug PROJ-2 BUG-1 behoben.
2. Er legt seine Konten an (GitHub-Organisation bzw. Annahme des Repos, Supabase-Organisation, Cloudflare, Hostinger, Brevo) und lädt Julia jeweils als Mitglied ein.
3. GitHub-Repo übertragen. Danach lokal die neue Adresse eintragen: `git remote set-url origin <neue URL>`. GitHub leitet die alte Adresse zwar weiter, darauf sollte man sich aber nicht verlassen.
4. Live-Supabase in eu-central-1 anlegen, AVV annehmen.
5. Turnstile-Widget und Brevo in seinen Konten einrichten.
6. `/deploy` ausführen: Migrationen ins Live-Projekt, Hostinger verbinden, Variablen setzen, Einstellungen oben, Security-Header, Prüfung gegen die Live-Adresse.
7. Danach Julias Testwerte nirgends mehr in der Live-Umgebung; Julias Cloudflare-Widget kann für die lokale Entwicklung bleiben.
