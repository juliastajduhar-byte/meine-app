# Design-System

> Gilt für jede Seite. `/build` wendet diese Werte an, ohne neu zu fragen. Die Tokens stehen als HSL-Werte in `src/app/globals.css`.

**Stimmung:** freundlich, modern, lebendig – eine Community, keine klassische Hochschulseite. Viel Weißraum, klare Hierarchie, kurze Texte.

## Farben

| Token | Hell | Dunkel | Verwendung |
|-------|------|--------|------------|
| `--background` | `40 20% 98%` (warmes Off-White) | `240 10% 8%` | Seitenhintergrund |
| `--foreground` | `240 10% 12%` (warmes Anthrazit) | `40 15% 94%` | Text |
| `--primary` | `354 100% 44%` (DHBW-Rot, ca. #E2001A) | `354 85% 62%` | Buttons, Links, Akzente |
| `--primary-foreground` | `0 0% 100%` | `240 10% 8%` | Text auf Primärfarbe |
| `--secondary` / `--muted` | `30 15% 94%` | `240 8% 15%` | ruhige Flächen, Karten-Hintergründe |
| `--muted-foreground` | `240 5% 38%` | `240 5% 70%` | Nebentext |
| `--accent` | `354 100% 96%` (zartes Rot) | `354 40% 18%` | Hover-/Auswahl-Hintergrund |
| `--destructive` | `0 72% 42%` | `0 70% 60%` | Fehler, Löschen |
| `--border` / `--input` | `30 10% 88%` | `240 8% 22%` | Linien, Eingabefelder |
| `--ring` | `354 100% 44%` | `354 85% 62%` | Fokusring |

- Primär hat Zustände: Hover etwas dunkler (Hell) bzw. heller (Dunkel), Active noch eine Stufe, dazu der Hintergrund `--accent`.
- Reines `#000`/`#fff` wird nicht als Hintergrund oder Text verwendet (Ausnahme: Text auf Primär in Hell).
- Text hat gegenüber seinem Hintergrund mindestens 4,5:1 Kontrast, in beiden Themes.

## Hell und Dunkel
Beide Themes sind von Anfang an definiert. Standard folgt der Systemeinstellung (`prefers-color-scheme`); später per Schalter umstellbar.

## Typografie
- **Schrift:** Inter (Sans-Serif), über `next/font` geladen.
- **Skala:** Fließtext 16 px, klein 14 px; Überschriften h3 20 px, h2 30 px, h1 36 px mobil / 48 px ab `md`.
- **Gewichte:** Überschriften 700, Zwischenüberschriften 600, Fließtext 400.
- Zeilenhöhe Fließtext 1,6; maximale Textbreite ca. 65 Zeichen.

## Form und Abstand
- **Radius:** ein Wert für alles, `--radius: 0.75rem`.
- **Abstand:** 4-px-Raster; Abschnitte auf der Seite haben `py-12` mobil, `py-20` ab `md`.
- **Flächen:** Karten trennen sich per feinem Rahmen, Schatten nur dezent bei Hover.
- **Layout:** mobile first, Inhaltsbreite maximal `max-w-6xl`, seitlicher Rand 16 px.

## Komponenten-Konventionen
- Es werden nur installierte shadcn/ui-Komponenten verwendet (`src/components/ui/`), nie nachgebaut.
- **Buttons:** Standardgröße Höhe 40 px, Primär-Button für die eine Hauptaktion pro Bereich, sonst `outline` oder `ghost`.
- **Formularfelder:** Höhe 40 px, immer mit sichtbarem Label und Beispieltext.
- **Hover und Fokus:** Jedes interaktive Element hat sichtbaren Hover und einen deutlichen Fokusring (`--ring`, 2 px).
- **Icons:** immer mit Beschriftung oder `aria-label`.
- **Zustände:** Jede interaktive Fläche hat Lade- (Skeleton), Leer-, Erfolgs- und Fehlerzustand. Meldungen sind in einfachen Worten.
- **Demo-Daten** werden sichtbar mit einem Badge „Demo" gekennzeichnet.
