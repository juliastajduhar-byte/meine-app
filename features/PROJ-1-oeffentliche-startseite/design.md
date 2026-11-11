# PROJ-1 — Tech Design

> Technisches Design (das WIE) für die öffentliche Startseite. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.

> **Veraltet seit 2026-11-11:** `/refine PROJ-1` hat Aufbau und Gestaltung auf Vorschlag D umgestellt (neue Abschnitte, kein Dunkelmodus, neue Schriften). Komponentenstruktur und „Design-Umsetzung" unten beschreiben noch den alten Stand – `/architecture PROJ-1` schreibt sie neu.

## Komponentenstruktur

```
Startseite (/)
+-- SiteHeader (gemeinsam, aus docs/app-shell.md)
|   +-- Logo (Text-Logo, Link zur Startseite)
|   +-- Button "Anmelden" (outline)
|   +-- Button "Registrieren" (primär)
+-- Hero
|   +-- Überschrift (h1) mit Leitidee
|   +-- Erklärtext
|   +-- Buttons "Jetzt registrieren" und "Anmelden"
+-- Nutzen-Bereich (h2)
|   +-- 4 Karten: Menschen finden · Jobs entdecken · Wissen austauschen · Community
+-- Studiengänge (h2)
|   +-- Karte MMK
|   +-- Karte MPG
+-- FAQ (h2)
|   +-- Aufklappbare Fragen (Accordion)
+-- SiteFooter (gemeinsam)
    +-- Links: Kontakt · FAQ · Impressum · Datenschutz
```

Zusätzliche Platzhalterseiten, damit alle Links ankommen: `/anmelden`, `/registrieren` (bis PROJ-2 gebaut ist), `/kontakt`, `/impressum`, `/datenschutz`. Jede zeigt Header, Footer, eine Überschrift und einen kurzen Hinweis „Diese Seite folgt in Kürze" mit Link zurück zur Startseite.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/app/page.tsx` | Startseite: setzt die Abschnitte zusammen | `src/features/startseite/`, `site-header`, `site-footer` |
| `src/app/layout.tsx` | Schrift Inter, Sprache `de`, Seitentitel, Theme-Anbindung | `next/font`, `next-themes` |
| `src/app/{anmelden,registrieren,kontakt,impressum,datenschutz}/page.tsx` | Platzhalterseiten | `src/features/startseite/placeholder-page.tsx` |
| `src/features/startseite/hero.tsx` | Hero-Abschnitt | shadcn `button`, `src/components/ui/` |
| `src/features/startseite/nutzen.tsx` | Nutzen-Karten | shadcn `card`, lucide-Icons |
| `src/features/startseite/studiengaenge.tsx` | MMK- und MPG-Karten | shadcn `card`, `badge` |
| `src/features/startseite/faq.tsx` | FAQ-Accordion | shadcn `accordion` |
| `src/features/startseite/startseite.content.ts` | Alle Texte als Daten (Leitidee, Karten, Fragen), damit Texte ohne Code-Eingriff änderbar sind | keine |
| `src/features/startseite/placeholder-page.tsx` | Gemeinsame Platzhalter-Seite | shadcn `button` |
| `src/components/site-header.tsx` | Gemeinsamer Header (ausgeloggt-Ansicht) | shadcn `button`; PROJ-3 erweitert ihn |
| `src/components/site-footer.tsx` | Gemeinsamer Footer | keine |

Alle Komponenten sind Server Components. Es gibt keine Client-Logik außer dem Accordion (shadcn) und der Theme-Anbindung.

## Footprint

- Code und Tests: `src/features/startseite/`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, 6 Seiten unter `src/app/`; Tests (Vitest) neben den Komponenten
- Migrationen, Tabellen, Zugriffsregeln: none
- Umgebungsvariablen: none
- Pakete: keine neuen (shadcn/ui, lucide-react und next-themes sind installiert)
- Anbindung: Route `/` und die fünf Platzhalter-Routen; `layout.tsx` für Schrift und Theme; Header und Footer sind die Shell-Komponenten aus `docs/app-shell.md`

## Data Model

Keine Daten. Alle Inhalte sind feste Texte in `startseite.content.ts`. Es werden keine personenbezogenen Daten verarbeitet, keine Cookies gesetzt, kein Tracking eingebunden.

## Behaviors & Access

Entfällt (kein Backend). Alle Seiten sind öffentlich zugänglich.

## Design-Umsetzung

- **Farben, Schrift, Radius:** aus `docs/design-system.md`. Die Tokens in `src/app/globals.css` werden auf die dortigen Hell- und Dunkel-Werte gesetzt.
- **Layout:** mobile first, Inhalt höchstens `max-w-6xl`, 16 px seitlicher Rand. Die Nutzen-Karten stehen mobil untereinander, ab `md` zu zweit, ab `lg` zu viert.
- **Hero:** Akzentfläche mit zartem Rot-Verlauf (`--accent`), keine Fotos. Dekorative Icons sind für Screenreader ausgeblendet.
- **Barrierefreiheit:** genau eine h1, darunter h2 je Abschnitt; Landmarks (`header`, `main`, `footer`); „Zum Inhalt springen"-Link als erstes fokussierbares Element; sichtbarer Fokusring; Accordion per Tastatur bedienbar.
- **Dunkelmodus:** folgt der Systemeinstellung (kein Schalter in dieser Version).

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Statische Seite ohne Datenbank | Inhalte ändern sich selten, Seite lädt schnell und braucht keinen Login | Inhalte aus der Datenbank | Textänderungen erfordern eine Code-Änderung | 2026-11-04 |
| Texte in einer Inhaltsdatei | Texte sind an einer Stelle änderbar und von der Darstellung getrennt | Texte direkt in den Komponenten | Eine Datei mehr | 2026-11-04 |
| Header/Footer als gemeinsame Komponenten in `src/components/` | PROJ-3 und alle weiteren Seiten nutzen sie, keine zweite Navigation | In der Startseite eingebaut | Bei Erweiterung durch PROJ-3 muss `/refine PROJ-3` den Umbau abdecken | 2026-11-04 |
| Platzhalterseiten für Anmelden, Registrieren und Rechtstexte | Alle Links der Startseite führen ins Ziel, kein 404 | Links auf `#` | Fünf zusätzliche, fast leere Seiten, später ersetzt | 2026-11-04 |
| Dunkelmodus über Systemeinstellung (`next-themes`) | Erfüllt AC-10 ohne Schalter | Eigener Schalter | Kein manuelles Umschalten | 2026-11-04 |
| Schrift Inter über `next/font` | Wird selbst gehostet, keine Verbindung zu Google beim Seitenaufruf (Datenschutz) | Schrift per Google-Link einbinden | Schrift wird beim Build geladen | 2026-11-04 |
| Keine Fotos, nur Icons und Text-Logo | Keine Bildrechte und keine Alt-Text-Fallen; EC-3 nur eingeschränkt relevant | Stockfotos | Weniger emotional, später ergänzbar | 2026-11-04 |
| Kein Demo-Inhalt (keine erfundenen Zitate/Zahlen) | AC-12 entfällt in der Praxis, nichts muss gekennzeichnet werden | Beispiel-Alumni-Zitate mit „Demo"-Badge | Seite wirkt nüchterner | 2026-11-04 |
| EC-4 (eingeloggt auf der Startseite) wird erst mit PROJ-2/3 umgesetzt | Ohne Login gibt es noch keinen Zustand „eingeloggt" | Jetzt vorbauen | Header erhält später eine zweite Variante | 2026-11-04 |
| Kein Dunkelmodus mehr – ersetzt „Dunkelmodus über Systemeinstellung (`next-themes`)" | Spec AC-10 gestrichen, AC-19 verlangt immer helles Design | Dunkle Variante von Vorschlag D | `next-themes` und `.dark`-Tokens fallen weg | 2026-11-11 |
| Schriften Oswald (Headlines) und Plus Jakarta Sans (Text) über `next/font` – ersetzt „Schrift Inter" | Vorschlag D; weiterhin selbst gehostet (Datenschutz) | Inter behalten | Zwei Schriftdateien statt einer | 2026-11-11 |
| Schwarz-Weiß-Fotos als Platzhalterflächen mit Alt-Text – ersetzt „Keine Fotos" | Vorschlag D lebt von Bildern; echte Fotos folgen nach Klärung der Bildrechte | Weiter ohne Bilder | EC-3 wird relevant | 2026-11-11 |
| Demo-Inhalte mit „Demo"-Kennzeichnung – ersetzt „Kein Demo-Inhalt" | Spec AC-12 bis AC-18 | Leere Abschnitte | Inhalte müssen später ausgetauscht werden | 2026-11-11 |

## Open Questions

- [ ] Texte der Platzhalterseiten Impressum und Datenschutz: vorläufig ohne Inhalt, bis die rechtlichen Texte vorliegen.
