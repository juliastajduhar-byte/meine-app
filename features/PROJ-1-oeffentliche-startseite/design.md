# PROJ-1 — Tech Design

> Technisches Design (das WIE) für die öffentliche Startseite. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.
>
> Neu geschrieben am 2026-11-11 nach `/refine PROJ-1` (Corporate Design Vorschlag D). Gestaltungsvorlage: `docs/design-proposals/vorschlag-d-editorial.html`, Abschnitt „Beispielseite“. Der Styleguide-Teil dieser Datei kommt **nicht** auf die Website. Ebenso nicht der Abschnitt „Finde deine Leute“ und die Menülinks im Header der Vorlage, siehe Spec.

## Komponentenstruktur

```
Startseite (/)
+-- „Zum Inhalt springen"-Link (erstes fokussierbares Element)
+-- SiteHeader (gemeinsam, aus docs/app-shell.md)
|   +-- Logo: Platzhalter-Bildmarke (zwei schräge, überlappende Flächen Rot/Grau) + „Alumni MMK · MPG", Link zur Startseite   → AC-5
|   +-- Textlink „Anmelden" → /anmelden                                                                                   → AC-1, AC-7
|   +-- Button „Registrieren" (rot) → /registrieren                                                                       → AC-7
+-- main#inhalt
|   +-- Hero                                                                                                              → AC-1, AC-18
|   |   +-- Meta-Zeile: „DHBW Mannheim" · „Medien & Kommunikation" · „MMK · MPG"
|   |   +-- h1 (Display): „gemeinsam →"  (Screenreader liest „Gemeinsam gewachsen, verbunden geblieben")
|   |   +-- Erklärtext (ein Satz)
|   |   +-- Button „Profil anlegen" (rot) → /registrieren · Button „Umschauen" (Umriss) → #was-dich-erwartet
|   |   +-- Hero-Bild: S/W-Bildfläche mit Alt-Text
|   |       +-- Schwebende Job-Karte „NEU · Praktikum Kommunikation · Heidelberg" + Demo-Tag   (aria-hidden)
|   |       +-- Schwebende Chat-Karte: Avatar, Name, eine Nachricht hellgrau, eine Antwort rot-zart + Demo-Tag (aria-hidden)
|   +-- Zahlen-Reihe                                                                                                      → AC-13, AC-12
|   |   +-- Kachel rot: „+1.240 · Studis & Alumni sind schon dabei"
|   |   +-- Kachel hellgrau: „86 · offene Jobs & Praktika"
|   |   +-- Kachel hellgrau: „12 · Jahrgänge an einem Ort"
|   |   +-- Kachel schwarz mit rotem Stern (dekorativ)
|   |   +-- Ein sichtbarer Demo-Tag für die ganze Reihe
|   +-- „Was dich erwartet" (h2, id was-dich-erwartet)                                                                    → AC-2
|   |   +-- 4 Kacheln, nummeriert 01–04: Mitglieder (grau) · Chats (rot) · Jobbörse (grau) · Wissen (schwarz)
|   |   +-- Fußzeile „Alles an einem Ort. Ohne Hochglanz."
|   +-- „So geht's" (h2)                                                                                                  → AC-14
|   |   +-- Geordnete Liste mit 3 Schritten (große Ziffer + Titel + 1–2 Sätze)
|   |   +-- Kleine S/W-Bildfläche (Porträt), Pfeil nach unten (dekorativ)
|   +-- Jobs (h2 „Jobs von Leuten, die hier studiert haben")                                                              → AC-15, AC-12
|   |   +-- Liste mit 4 Job-Zeilen (Kachel rot/grau/rot/schwarz), jede ein Link → /registrieren
|   |   +-- S/W-Bildfläche (Arbeitsplatz), Button „Alle Jobs" (schwarz) → /registrieren, Demo-Tag
|   +-- „Alumni-Stories" (h2)                                                                                             → AC-16, AC-12
|   |   +-- 3 S/W-Bildflächen (dekorativ)
|   |   +-- Zitat-Kachel: Zitat, Name, Beruf, Tag „MMK '18", Demo-Tag
|   +-- FAQ (h2, id faq)                                                                                                  → AC-4
|   |   +-- Aufklappbare Fragen (shadcn Accordion), 4–6 Fragen
|   +-- „Dabei sein" (h2)                                                                                                 → AC-17
|       +-- Kachel rot: Display-Headline, ein Satz, Button „Registrieren" (schwarz) → /registrieren
|       +-- Kachel schwarz: Stern, „Fragen?", Button „Zum FAQ" (rot) → #faq
+-- SiteFooter (gemeinsam)                                                                                                → AC-6
    +-- © Zeile · Links: FAQ (/#faq) · Kontakt · Impressum · Datenschutz
```

**Platzhalterseiten** `/anmelden`, `/registrieren`, `/kontakt`, `/impressum`, `/datenschutz`: Aufbau bleibt (Header, Footer, Überschrift, Hinweis „Diese Seite folgt in Kürze“, Link zurück). Sie bekommen nur das neue Aussehen: Display-Überschrift in Kleinbuchstaben, Textlink zurück, Button rot.

**Reihenfolge auf dem Handy:** wie oben, alles einspaltig. Kacheln stehen in 2er-Reihen (Zahlen, „Was dich erwartet“), Jobs untereinander. Die schwebende Chat-Karte überlappt das Hero-Bild unten rechts, die Job-Karte oben links.

### Inhalte (Demo, alle als „Demo“ markiert)

| Abschnitt | Inhalt |
| --- | --- |
| Zahlen | +1.240 Mitglieder · 86 offene Jobs & Praktika · 12 Jahrgänge |
| Chat-Vorschau | Tom Krause, MPG 2016, PR-Berater: „Wir suchen noch eine Werkstudentin – Lust?“ · Antwort: „Ja! Ich schick dir mein Portfolio.“ |
| Jobs | Werkstudent*in Social Media · Agentur Kreativkopf · Mannheim · Teilzeit / Praktikum Kommunikation · Stadtwerke · Heidelberg · ab März / Junior Content Producer · Verlagsgruppe · Remote · Vollzeit / Projekt Motion Design · Freelance · 4 Wochen |
| Alumni-Story | „Mein erster Job kam über eine Nachricht von jemandem drei Jahrgänge über mir.“ – Jana Becker, Content Lead, MMK '18 |

Die Texte der Abschnitte „Was dich erwartet“, „So geht's“ und „FAQ“ sind echt, also kein Demo. Sie stehen alle in `startseite.content.ts`.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/app/globals.css` | Tokens aus `docs/design-system.md` (nur hell, kein `.dark`-Block), Zusatztokens `--primary-hover`, `--muted-hover`, `--grau`; Radius 1rem; Schrift-Variablen `--font-display`, `--font-sans` | – |
| `src/app/layout.tsx` | Schriften Oswald (300, 400) und Plus Jakarta Sans (300–700) über `next/font`, Sprache `de`, Seitentitel, „Zum Inhalt springen"-Link. **Kein ThemeProvider mehr.** | `next/font` |
| `src/components/ui/button.tsx` | shadcn-Button erhält die Varianten aus dem Design-System: `default` rot, `contrast` schwarz (neu), `secondary` hellgrau, `outline`, `link` (unterstrichen); Grundform Pille, Höhe 44 px, Text in Großbuchstaben | bestehend |
| `src/components/ui/badge.tsx` | shadcn-Badge erhält die Varianten `demo` (rot gefüllt), `mmk` (schwarz gefüllt), `mpg` (Umriss), `neu` (rot gefüllt); Pille, 11 px, Großbuchstaben | bestehend |
| `src/components/ui/sonner.tsx` | Toaster fest auf helles Theme, ohne `next-themes` | bestehend |
| `src/components/pfeil-punkt.tsx` | Der runde Punkt mit Pfeil (→) oder Punkt (●) rechts im Button; dekorativ (`aria-hidden`). Gemeinsam, weil alle späteren Features ihn nutzen | – |
| `src/components/site-header.tsx` | Header im neuen Look, Bildmarke als Inline-SVG; Struktur unverändert (Logo, Anmelden, Registrieren) | `button`, `pfeil-punkt` |
| `src/components/site-footer.tsx` | Footer im neuen Look, Links unverändert | – |
| `src/features/startseite/startseite.content.ts` | Alle Texte und Demo-Inhalte als Daten (Tabelle oben); jeder Demo-Block hat ein Feld `demo: true` | – |
| `src/features/startseite/kachel.tsx` | Fläche mit Variante `grau` · `rot` · `schwarz` · `weiss`, Radius 16 px, Innenabstand 18 px | shadcn `card` |
| `src/features/startseite/stern.tsx` | Das Stern-Zeichen als Inline-SVG, dekorativ | – |
| `src/features/startseite/bild-platzhalter.tsx` | S/W-Bildfläche mit festem Seitenverhältnis und Alt-Text (`role="img"` + `aria-label`); `dekorativ` blendet sie für Screenreader aus. Später ersetzt `next/image` die Fläche, die Schnittstelle (Alt-Text, Seitenverhältnis) bleibt gleich | – |
| `src/features/startseite/hero.tsx` | Hero inkl. schwebender Chat- und Job-Karte | `button`, `badge`, `pfeil-punkt`, `bild-platzhalter` |
| `src/features/startseite/zahlen.tsx` | Zahlen-Reihe | `kachel`, `stern`, `badge` |
| `src/features/startseite/was-dich-erwartet.tsx` | Vier nummerierte Kacheln (ersetzt `nutzen.tsx`) | `kachel` |
| `src/features/startseite/so-gehts.tsx` | Drei Schritte als geordnete Liste | `bild-platzhalter` |
| `src/features/startseite/jobs-vorschau.tsx` | Job-Zeilen als Links + „Alle Jobs" | `kachel`, `button`, `badge`, `bild-platzhalter` |
| `src/features/startseite/alumni-story.tsx` | Zitat als `figure`/`blockquote` mit `figcaption` | `kachel`, `badge`, `bild-platzhalter` |
| `src/features/startseite/faq.tsx` | FAQ-Accordion im neuen Look (bleibt) | shadcn `accordion` |
| `src/features/startseite/dabei-sein.tsx` | Abschluss-Kacheln | `kachel`, `button`, `stern` |
| `src/features/startseite/placeholder-page.tsx` | Platzhalterseite im neuen Look (bleibt) | `button` |
| `src/app/page.tsx` | Setzt die Abschnitte in der Reihenfolge oben zusammen | `src/features/startseite/`, Header, Footer |

**Entfällt:** `src/features/startseite/nutzen.tsx`, `studiengaenge.tsx` samt ihren Tests sowie `src/components/theme-provider.tsx`.

Alle Komponenten sind Server Components, außer dem Accordion (shadcn, Client). Es gibt keine weitere Client-Logik und keine Animationen, die Bewegung voraussetzen.

## Footprint

- **Code und Tests:** `src/features/startseite/` (9 Abschnitts- und Hilfsmodule, Inhaltsdatei, Platzhalterseite); `src/components/site-header.tsx`, `site-footer.tsx`, `pfeil-punkt.tsx`; Varianten in `src/components/ui/button.tsx`, `badge.tsx`, `sonner.tsx`; `src/app/layout.tsx`, `globals.css`, `page.tsx` und die fünf Platzhalter-Routen. Vitest-Tests liegen neben den Komponenten.
- **Migrationen, Tabellen, Zugriffsregeln:** none
- **Umgebungsvariablen:** none
- **Pakete:** `next-themes` wird entfernt, sonst nichts Neues
- **Anbindung:** Route `/` und die fünf Platzhalter-Routen; `layout.tsx` für Schriften; Header und Footer sind die Shell-Komponenten aus `docs/app-shell.md`

## Data Model

Keine Daten. Alle Inhalte sind feste Texte in `startseite.content.ts`. Demo-Inhalte sind dort als `demo: true` markiert, damit die Kennzeichnung nicht vergessen werden kann. Die Seite verarbeitet keine personenbezogenen Daten (die Namen in den Demos sind erfunden), setzt keine Cookies und bindet kein Tracking ein.

## Behaviors & Access

Entfällt (kein Backend). Alle Seiten sind öffentlich. Jeder Button und Link der Startseite führt zu einer bestehenden Seite oder zu einem Anker auf der Seite.

## Design-Umsetzung

- **Tokens und Bausteine:** ausschließlich aus `docs/design-system.md`. Keine Farbe, die dort nicht steht, insbesondere kein Blau, Grün oder Violett.
- **Headlines:** Display-Stil (Oswald 300, Kleinbuchstaben) für h1 und die h2 der Abschnitte „Was dich erwartet“, „So geht's“, „Alumni-Stories“ und „Dabei sein“. Die Jobs-h2 ist ein Kachel-Titel (Großbuchstaben). Größen fließend per `clamp`, das Minimum ist so gewählt, dass bei 360 px kein Wort über den Rand ragt (EC-5).
- **Kleinschreibung nur optisch:** Die Texte stehen in der Inhaltsdatei normal geschrieben, Kleinbuchstaben kommen per CSS. So lesen Screenreader sie korrekt.
- **Raster:** Inhalt maximal 1240 px, zentriert, 16 px Rand (EC-2). Grid-Spalten so, dass kein Kind breiter werden kann als die Spalte (verhindert seitliches Scrollen, AC-8).
- **Barrierefreiheit:** genau eine h1, darunter h2 je Abschnitt. Landmarks `header`, `main`, `footer`. Fokusring rot, 2 px. Dekorative Elemente (Stern, Pfeile, schwebende Karten, Story-Bilder) bekommen `aria-hidden`. Demo-Tags sind sichtbarer Text. Die Tab-Reihenfolge folgt der Lesereihenfolge (AC-9, AC-11, AC-18).
- **Immer hell:** keine `.dark`-Tokens und kein Theme-Umschalter. Die Seite setzt `color-scheme: light`, damit Formularelemente und Scrollbalken im Dunkelmodus des Systems ebenfalls hell bleiben (AC-19).
- **Ohne JavaScript:** Inhalte sind serverseitig gerendert. Das FAQ darf dann offen erscheinen (EC-1).
- **Bilder:** Solange keine echten Fotos da sind, zeigen Platzhalterflächen einen grauen Verlauf mit dem Hinweis „S/W-Foto“. Sie haben ein festes Seitenverhältnis, damit das Layout stabil bleibt (EC-3).

## Dependencies

- Entfernen: `next-themes`
- Neu: keine (Schriften über das eingebaute `next/font`)

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Statische Seite ohne Datenbank | Inhalte ändern sich selten, Seite lädt schnell und braucht keinen Login | Inhalte aus der Datenbank | Textänderungen erfordern eine Code-Änderung | 2026-11-04 |
| Texte in einer Inhaltsdatei | Texte sind an einer Stelle änderbar und von der Darstellung getrennt | Texte direkt in den Komponenten | Eine Datei mehr | 2026-11-04 |
| Header/Footer als gemeinsame Komponenten in `src/components/` | PROJ-3 und alle weiteren Seiten nutzen sie, keine zweite Navigation | In der Startseite eingebaut | Bei Erweiterung durch PROJ-3 muss `/refine PROJ-3` den Umbau abdecken | 2026-11-04 |
| Platzhalterseiten für Anmelden, Registrieren und Rechtstexte | Alle Links der Startseite führen ins Ziel, kein 404 | Links auf `#` | Fünf zusätzliche, fast leere Seiten, später ersetzt | 2026-11-04 |
| ~~Dunkelmodus über Systemeinstellung (`next-themes`)~~ – ersetzt am 2026-11-11 | Erfüllte AC-10 ohne Schalter | Eigener Schalter | – | 2026-11-04 |
| ~~Schrift Inter über `next/font`~~ – ersetzt am 2026-11-11 | Selbst gehostet (Datenschutz) | Google-Link | – | 2026-11-04 |
| ~~Keine Fotos, nur Icons und Text-Logo~~ – ersetzt am 2026-11-11 | Keine Bildrechte nötig | Stockfotos | – | 2026-11-04 |
| ~~Kein Demo-Inhalt~~ – ersetzt am 2026-11-11 | Nichts musste gekennzeichnet werden | Demo-Zitate | – | 2026-11-04 |
| EC-4 (eingeloggt auf der Startseite) wird erst mit PROJ-2/3 umgesetzt | Ohne Login gibt es noch keinen Zustand „eingeloggt" | Jetzt vorbauen | Header erhält später eine zweite Variante | 2026-11-04 |
| Kein Dunkelmodus, `next-themes` und ThemeProvider entfernt, `color-scheme: light` | AC-19; ein Design statt zwei | Dunkle Variante von D | Nutzer mit Dunkelmodus sehen eine helle Seite | 2026-11-11 |
| Oswald (Headlines) und Plus Jakarta Sans (Text) über `next/font` | Vorschlag D; Schriften werden beim Build geladen und selbst ausgeliefert, also keine Verbindung zu Google beim Seitenaufruf | Inter behalten; Schriften per Google-Link | Zwei Schriftdateien statt einer | 2026-11-11 |
| Design-Varianten direkt in shadcn `button` und `badge` (CVA-Varianten) | Regel „shadcn first“: kein zweiter Button, alle Features erben den Look | Eigene Button-Komponente | shadcn-Updates müssen die Varianten übernehmen | 2026-11-11 |
| `kachel`, `stern`, `bild-platzhalter` vorerst feature-lokal | Bisher nutzt nur die Startseite sie; die Pack-Regel sagt, nur teilen, wenn ein zweiter Aufrufer da ist | Sofort nach `src/components/` | Das Dashboard (PROJ-5) verschiebt `kachel` später nach `src/components/` | 2026-11-11 |
| `pfeil-punkt` gleich gemeinsam in `src/components/` | Header (Shell) braucht ihn schon jetzt, also gibt es zwei Aufrufer | Feature-lokal | – | 2026-11-11 |
| S/W-Bildflächen als Platzhalter mit Alt-Text | Echte Fotos fehlen noch (Bildrechte offen); feste Seitenverhältnisse halten das Layout stabil | Stockfotos | Wirkt weniger lebendig, bis echte Fotos da sind | 2026-11-11 |
| Demo-Inhalte mit Feld `demo: true` in der Inhaltsdatei | AC-12: die Kennzeichnung hängt an den Daten und kann nicht vergessen werden | Kennzeichnung nur im Markup | – | 2026-11-11 |
| Schwebende Chat- und Job-Karten `aria-hidden` | AC-18: dekorativ, Screenreader sollen keine erfundene Unterhaltung vorlesen | Als Text vorlesen lassen | Screenreader-Nutzer erfahren die Chat-Idee nur über „Was dich erwartet“ | 2026-11-11 |
| Kleinschreibung der Headlines per CSS, nicht im Text | Screenreader und Suchmaschinen bekommen korrekt geschriebene Wörter | Text klein schreiben | – | 2026-11-11 |
| Header-Bildmarke als Platzhalter im Stil des Logos (Inline-SVG) | Nutzungsrechte am DHBW-Logo noch offen (Open Question in der Spec) | Original-Logo einbauen | Muss später getauscht werden | 2026-11-11 |

## Open Questions

- [ ] Texte der Platzhalterseiten Impressum und Datenschutz: vorläufig ohne Inhalt, bis die rechtlichen Texte vorliegen.

## Umsetzungsnotizen (`/build`, 2026-11-11)

- **Gebaut ohne parallele Sub-Agenten:** Alle Aufgaben liefen nacheinander im Hauptkontext, weil es kleine UI-Bausteine mit gemeinsamem Look sind. Die Level-Grenzen und Commits pro Level gelten trotzdem.
- **Inhaltsdatei:** Die alten Schlüssel `nutzen` und `studiengaenge` blieben bis T11 erhalten, damit Level 1 und 2 typkorrekt bleiben. T11 hat sie dann entfernt, obwohl die Datei nicht in seinem `files:` stand.
- **`.display` nutzt direkt `--font-oswald`:** `@theme inline` gibt `--font-display` zur Laufzeit nicht aus. Die Utility `font-display` funktioniert trotzdem, weil Tailwind den Wert einsetzt.
- **Badge rendert `<span>` statt `<div>`:** So darf ein Badge im Fließtext stehen.
- **Job-Hinweis im Hero** trägt zusätzlich zu „Neu“ einen Demo-Tag (AC-18).
- **Schritte in „So geht's“:** Die Titel sind nicht unterstrichen wie in der Vorlage, weil sie keine Links sind. Eine Unterstreichung würde einen Link vortäuschen (Usability-Heuristik 4).
- **Handy:** Die Chat-Karte steht unter dem Hero-Foto statt darüber. Header-Button und Logo-Text sind unter 640 px kleiner.
- **Zu prüfen in `/qa` (EC-1):** Das shadcn-Accordion rendert geschlossene Antworten nicht ins HTML. Ohne JavaScript sind die FAQ-Antworten daher nicht lesbar. Das war schon vor diesem Umbau so.
