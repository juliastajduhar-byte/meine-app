# PROJ-5 — Tech Design

> Technisches Design (das WIE) für das Dashboard. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.
>
> Das Dashboard ist die Startseite nach dem Login (AC-9). Es sitzt im Rahmen aus PROJ-3 (Header, Seitenmuster, Rückmeldung) und ersetzt dort die Platzhalterseite `/dashboard`.

## Komponentenstruktur

```
/dashboard   (nur eingeloggt – Proxy aus PROJ-2, AC-8)
+-- SiteHeader (PROJ-3)
+-- main#inhalt
|   +-- Seitenkopf (Seitenmuster)                                                         → AC-1, EC-2
|   |     h1 (Display): „Hallo, Lea!" bzw. „Hallo!", wenn kein Vorname da ist
|   |     Untertitel: „Schön, dass du da bist."
|   +-- Profil-Hinweis (nur bei unvollständigem Profil)                                   → AC-6
|   |     hellgraue Kachel: „Dein Profil ist noch nicht vollständig. Andere finden dich leichter,
|   |     wenn Name, Studiengang und Jahrgang drinstehen."  ·  Button „Profil vervollständigen" → /profil
|   +-- Einstiege (h2, nur für Screenreader sichtbar)                                     → AC-2, AC-3
|   |     4 Kacheln als Links, nummeriert wie auf der Startseite:
|   |     01 Mitglieder → /netzwerk (grau) · 02 Chats → /chats (rot)
|   |     03 Wissen & Insights → /wissen (schwarz) · 04 Mein Profil → /profil (grau)
|   +-- Neues für dich (h2, Kachel-Titel)                                                 → AC-4, AC-5, AC-7, EC-1
|         zwei kompakte Vorschauen nebeneinander (mobil untereinander), je bis zu 3 Einträge:
|         +-- Nachrichten   – heute: Leer-Hinweis „Noch keine Nachrichten. Finde Leute
|         |                   aus deinem Jahrgang und schreib ihnen." → /netzwerk
|         +-- Alumni-Stories & Beiträge – heute: Leer-Hinweis „Noch keine Stories. Teile als
|                             Erste:r deine Erfahrungen." → /wissen
|         jede Vorschau lädt für sich (eigene Suspense-Grenze mit LadeZustand und eigener
|         Fehlergrenze mit FehlerZustand) – fällt eine aus, bleibt der Rest stehen
+-- SiteFooter
```

**Platzhalterseiten** für Einstiege, die es noch nicht gibt: `/netzwerk` („Mitglieder folgt in Kürze“, PROJ-6) und `/chats` („Chats folgt in Kürze“, PROJ-7). Beide sind nur eingeloggt erreichbar und stehen schon in der Liste der geschützten Pfade.

**Begrüßung und Bestätigungen nach Weiterleitungen** laufen über die Rückmeldung aus PROJ-3 (`?hinweis=`), damit sie auf jeder Zielseite gleich aussehen:
- `?hinweis=willkommen` → „Willkommen bei digital.connect! Deine E-Mail-Adresse ist bestätigt.“
- `?hinweis=passwort` → „Dein neues Passwort ist gespeichert.“

Sie ersetzen die bisherigen Meldungen auf „Mein Profil“ (`?willkommen=1`, `?passwort=neu`).

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/dashboard/dashboard.rules.ts` | Reine Regeln: `begruessung(vorname)` („Hallo, Lea!“ / „Hallo!“), `anzahlText(n)` („99+“ ab 100, EC-3), die vier Einstiege als Daten | keine |
| `src/features/dashboard/dashboard.data.ts` | Nur Server: `profilUebersicht()` → `{ vorname: string \| null, vollstaendig: boolean }`. Heute gibt es keine Profilfelder, also `{ vorname: null, vollstaendig: false }`. PROJ-4 füllt die Funktion mit echten Feldern | `server-only`, `src/lib/supabase/server.ts` |
| `src/features/dashboard/dashboard-seite.tsx` | Setzt Seitenkopf, Profil-Hinweis, Einstiege und Vorschauen zusammen | `seitenmuster`, `einstiege`, `vorschau` |
| `src/features/dashboard/einstiege.tsx` | Die vier Einstiegs-Kacheln als Links | `kachel` aus der Startseite → wird nach `src/components/kachel.tsx` verschoben (zweiter Aufrufer) |
| `src/features/dashboard/vorschau.tsx` | `Vorschau({ titel, laden, leer })`: Rahmen mit Suspense (LadeZustand) und Fehlergrenze (FehlerZustand mit „Erneut versuchen“); zeigt bis zu 3 Einträge oder den LeerZustand | `seitenmuster` |
| `src/features/dashboard/vorschau-quellen.ts` | Datenquellen der Vorschauen: `neueNachrichten()` und `neuesteBeitraege()` liefern heute leere Listen. PROJ-7 und PROJ-9 tauschen sie gegen echte Abfragen | `server-only` |
| `src/components/kachel.tsx` | Kachel-Flächen (verschoben aus `src/features/startseite/`) | shadcn `card` |
| `src/app/dashboard/page.tsx` | ersetzt den Platzhalter | `src/features/dashboard/` |
| `src/app/{netzwerk,chats}/page.tsx` | Platzhalterseiten | `placeholder-page` |
| `src/features/konto/konto.rules.ts` | `STANDARD_ZIEL` → `/dashboard` | — |
| `src/features/konto/konto.actions.ts` | Bestätigen → `/dashboard?hinweis=willkommen`; neues Passwort → `/dashboard?hinweis=passwort` (bzw. Ziel aus `weiter`) | — |
| `src/components/rueckmeldung.tsx` | zwei neue Hinweise | — |
| `src/app/profil/page.tsx` | entfernt die alten Meldungen `willkommen` / `passwort` | — |

## Footprint

- **Code und Tests:** `src/features/dashboard/` (6 Module), `src/components/kachel.tsx` (verschoben), 3 Routen (`/dashboard`, `/netzwerk`, `/chats`), kleine Änderungen in `konto.rules.ts`, `konto.actions.ts`, `rueckmeldung.tsx` und `profil/page.tsx`; Vitest-Tests neben den Modulen
- **Migrationen, Tabellen, Zugriffsregeln:** none (Profilfelder kommen mit PROJ-4)
- **Umgebungsvariablen:** none
- **Pakete:** none
- **Anbindung:** Route `/dashboard`, Standardziel nach dem Login, Logo-Ziel (besteht seit PROJ-3)

## Data Model

Keine eigenen Daten. Gelesen wird nur das eigene Profil, über die Sitzung des Mitglieds und damit unter RLS (nur die eigene Zeile). Heute stehen dort noch keine Namen. Die Vorschauen lesen später Nachrichten (PROJ-7) und Beiträge (PROJ-9), jeweils über deren eigene Zugriffsregeln.

## Behaviors & Access

```
- Dashboard ansehen — nur eingeloggt (Proxy + Seite prüft erneut wie /profil)
- keine Schreib-Aktionen
```

## Design-Umsetzung

- **Einstiegs-Kacheln:** gleiche Optik wie „Was dich erwartet“ auf der Startseite (Nummer oben, Titel unten, 160 px hoch), aber als Links mit Hover (leicht anheben) und rotem Fokusring. Mobil stehen sie in 2er-Reihen, ab `md` zu viert.
- **Vorschauen:** jeweils eine weiße Kachel mit Rahmen und kleinem Kachel-Titel in Großbuchstaben. Später zeigt jede bis zu 3 Zeilen mit einem Link, darunter „Alle ansehen“. Heute steht dort der Leer-Hinweis mit einem Button.
- **Profil-Hinweis:** hellgraue Kachel, oberhalb der Einstiege, gut sichtbar, aber nicht rot (es ist kein Fehler).

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Dashboard als eigenes Feature-Modul `src/features/dashboard/` | Pack-Konvention: ein Feature, ein Ordner | In `src/app/dashboard` direkt bauen | — | 2026-11-13 |
| `kachel` wandert nach `src/components/` | Zweiter Aufrufer (Startseite + Dashboard); Pack-Regel „teilen, sobald zwei es brauchen" (so in PROJ-1 vorgesehen) | Kopie im Dashboard | Startseite importiert künftig aus `src/components` | 2026-11-13 |
| Vorschau-Quellen als eigene Funktionen, die heute leere Listen liefern | Leer-Hinweise ohne Demo (AC-5); PROJ-7/PROJ-9 tauschen nur die Quelle, nicht die Vorschau | Vorschauen erst mit PROJ-7/9 bauen | Zwei Funktionen, die vorerst nichts tun | 2026-11-13 |
| Jede Vorschau mit eigener Suspense- und Fehlergrenze | AC-7, EC-1: Eine Vorschau fällt aus, der Rest bleibt | Ein gemeinsamer Ladezustand | Etwas mehr Code pro Vorschau | 2026-11-13 |
| `profilUebersicht()` liefert heute `vorname: null, vollstaendig: false` | Profilfelder gibt es erst mit PROJ-4; Begrüßung „Hallo!" (EC-2) und Profil-Hinweis (AC-6) sind damit schon richtig | Profilfelder jetzt anlegen | Bis PROJ-4 sieht jedes Mitglied den Profil-Hinweis | 2026-11-13 |
| Willkommen und Passwort-geändert als `?hinweis=` (Rückmeldung) statt eigener Meldungen | Ein Muster für Bestätigungen nach Weiterleitungen (App-Shell) | Meldung im Dashboard selbst | Toast statt fester Meldung; verschwindet nach ein paar Sekunden | 2026-11-13 |
| Platzhalter für `/netzwerk` und `/chats` | Einstiegs-Karten führen nie ins Leere (404) | Karten erst mit PROJ-6/7 zeigen | Zwei fast leere Seiten | 2026-11-13 |

## Open Questions

- [ ] Wann gilt ein Profil als „vollständig“? Vorschlag: wenn alle Pflichtfelder aus PROJ-4 ausgefüllt sind (Vorname, Nachname, Studiengang, Abschlussjahr). Das legt PROJ-4 fest.

## Umsetzungsnotizen (/build, 2026-11-13)

- `dashboard.data.ts` und `vorschau-quellen.ts` liefern bis PROJ-4/7/9 feste Werte ohne Abfrage; eigene Tests dafür wären reine Wiederholungen der Werte und entfallen. Ihr Verhalten prüfen die Tests von Seite und Vorschau.
- Die Seite prüft die Anmeldung über `angemeldeterNutzer()` aus `src/lib/supabase/nutzer.ts` (gemeinsam mit der App-Shell) statt über das Konto-Feature.
- `MELDUNGEN.passwortGeaendert` ist entfallen; der Text steht jetzt nur noch in der Rückmeldung (`?hinweis=passwort`).
