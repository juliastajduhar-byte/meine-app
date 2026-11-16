# PROJ-9 — Tech Design

> Technisches Design (das WIE) für „Wissen & Insights". Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Eigener Bereich der Hauptnavigation (`/wissen`), außerhalb des Dashboard-Bereichs – also ohne Seitenleiste (PROJ-3 EC-4), mit Header, Footer und Seitenmuster.

## Komponentenstruktur

```
/wissen?q=&thema=                                                     → AC-1, AC-2, EC-3
+-- Seitenkopf „Wissen & Insights" · Button „Beitrag schreiben"
+-- Suchfeld · Themen-Chips (Alle + 6 Themen)
+-- Beitragsliste (Karten, 1 / 2 Spalten): Thema-Badge · Titel · Kurztext (erste ~180 Zeichen ohne Formatierung)
|     · Avatar + Name · Datum („4. Nov. 2026")
|     leer: „Noch keine Beiträge. Teil als Erste:r dein Wissen." → Beitrag schreiben
|     keine Treffer: „Kein Beitrag passt." + „Filter zurücksetzen"
+-- je 12, darunter „Weitere anzeigen"

/wissen/[id]                                                          → AC-3, AC-6, AC-13, EC-2
+-- „Zurück zu Wissen & Insights" · Thema-Badge · Titel (Oswald)
+-- Autor:in (Avatar + Name, Klick → Profil-Dialog mit „Nachricht schreiben", wie im Verzeichnis) · Datum (· „bearbeitet")
+-- Text, formatiert (nur die erlaubte Auswahl)
+-- für den Autor: „Bearbeiten" · „Löschen" (AlertDialog „Beitrag wirklich löschen?")

/wissen/neu, /wissen/[id]/bearbeiten                                  → AC-4, AC-5, AC-10, AC-11, AC-12, EC-1, EC-4, EC-5
+-- ohne vollständiges Profil: Hinweis „Leg zuerst dein Profil an" → /profil/bearbeiten
+-- Titel* (5–120) · Thema* (Auswahl) · Text* (20–10 000, Zähler ab 9 000)
+-- Werkzeugleiste über dem Text: Zwischenüberschrift · Fett · Aufzählung · Nummerierung · Link
+-- Reiter „Schreiben" | „Vorschau"
+-- „Veröffentlichen"/„Speichern" · „Abbrechen" (Rückfrage bei Änderungen)
```

Nach dem Speichern: Weiterleitung auf den Beitrag mit Einblendung „Beitrag veröffentlicht." bzw. „Änderungen gespeichert." (Rückmeldung `?hinweis=`); nach dem Löschen auf `/wissen` mit „Beitrag gelöscht.".

**Dashboard (PROJ-5 AC-16):** unter „Deine ungelesenen Chats" eine Kachel „Neueste Beiträge" mit den drei neuesten (Thema, Titel, Autor:in, Datum) und „Alle Beiträge".

## Formatierung (AC-12, EC-2)

Der Text wird so gespeichert, wie er getippt wurde, in einer kleinen Markdown-Auswahl:

| Getippt | Angezeigt |
| --- | --- |
| `## Text` am Zeilenanfang | Zwischenüberschrift |
| `**Text**` | fett |
| `- Punkt` | Aufzählung |
| `1. Punkt` | nummerierte Liste |
| `[Text](https://…)` oder eine nackte `https://…`-Adresse | Link (öffnet in neuem Tab, nur `https:`/`http:`) |
| Leerzeile | neuer Absatz |

Ein eigener, kleiner Übersetzer baut daraus **React-Elemente** – kein HTML-String, kein `dangerouslySetInnerHTML`. Alles andere (auch `<script>`, `<b>`, Bilder-Syntax) bleibt sichtbarer Text. Die Werkzeugleiste fügt nur diese Zeichen um die Markierung ein.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/wissen/wissen.schema.ts` | Zod: `beitragEingabe` (Titel, Thema, Text, Client-ID), `wissenFilter` (q, thema) | `zod` |
| `src/features/wissen/wissen.rules.ts` | Rein: `THEMEN` + Namen, `zerlege(text)` → Blöcke (Überschrift, Absatz, Liste) mit Inline-Teilen (Text, fett, Link), `kurztext(text)`, `beitraegeFiltern`, `formatEinfuegen(text, auswahl, art)` für die Werkzeugleiste | `zod` |
| `src/features/wissen/wissen.data.ts` | Nur Server: `alleBeitraege()`, `beitrag(id)` mit Autor:in aus `profile_fuer_mitglieder`, `neuesteBeitraege(3)` | `server-only`, `supabase/server`, `profilfoto` |
| `src/features/wissen/wissen.actions.ts` | `beitragSpeichern` (neu oder bearbeiten), `beitragLoeschen` | `wissen.schema`, `supabase/server`, `nutzer` |
| `src/features/wissen/formatierter-text.tsx` | Rendert `zerlege(...)` als React-Elemente | `wissen.rules` |
| `src/features/wissen/*.tsx` | `beitrags-liste`, `beitrag-ansicht`, `beitrag-formular` (mit Werkzeugleiste und Vorschau), `beitrag-loeschen` | shadcn `tabs`, `alert-dialog`, `badge`, `profil-avatar`, `mitglied-dialog` (PROJ-6) |
| `src/app/wissen/page.tsx`, `wissen/neu/page.tsx`, `wissen/[id]/page.tsx`, `wissen/[id]/bearbeiten/page.tsx` | Seiten; ersetzen den Platzhalter | `src/features/wissen/` |
| `src/features/dashboard/beitrags-vorschau.tsx` | Kachel „Neueste Beiträge" (PROJ-5 AC-16) | `wissen.data` |
| `src/components/rueckmeldung.tsx` | Hinweise `beitrag-veroeffentlicht`, `beitrag-gespeichert`, `beitrag-geloescht` | — |
| `supabase/migrations/2026111…_wissensbeitraege.sql` | Tabelle, Prüfregeln, Zugriffsregeln | — |

## Footprint

- **Code und Tests:** `src/features/wissen/` (≈ 12 Module mit Tests), 4 Seiten, eine Dashboard-Kachel, drei Hinweistexte
- **Migrationen, Tabellen, Zugriffsregeln:** 1 Migration: Tabelle `wissensbeitraege` mit 4 Zugriffsregeln
- **Umgebungsvariablen:** none
- **Pakete:** none (eigener Übersetzer statt Markdown-Bibliothek)
- **Anbindung:** Hauptnavigation „Wissen & Insights" (besteht), Dashboard-Kachel

## Data Model

**`wissensbeitraege`**

| Feld | Bedeutung |
| --- | --- |
| id | Kennung |
| autor_id | Mitglied; **wird mit dem Konto gelöscht** (AC-9) |
| titel | 5–120 Zeichen |
| thema | `alumni-story`, `karriere`, `studium-praxis`, `tools-skills`, `selbststaendigkeit`, `branche-trends` |
| text | 20–10 000 Zeichen (EC-4), Markdown-Auswahl |
| client_id | vom Formular erzeugt, **eindeutig je Autor:in** – doppeltes Absenden ergibt einen Beitrag (EC-1) |
| erstellt_am, bearbeitet_am | Zeitpunkte; „bearbeitet" erscheint, wenn geändert |

`docs/data-model.md` kennt den Wissensbeitrag schon; ergänzt wird nur „wird mit dem Konto gelöscht".

## Behaviors & Access

```
- Beiträge lesen — alle eingeloggten Mitglieder (Besucher: nichts, AC-8)
- Beitrag schreiben — eingeloggte Mitglieder mit vollständigem Profil, nur als sie selbst (AC-11)
- Beitrag ändern / löschen — nur die Autorin / der Autor (AC-6, AC-7)
```

Durchgesetzt doppelt: Server Actions prüfen Anmeldung und Eingabe; die Zeilenregeln der Datenbank erlauben Lesen nur angemeldet, Schreiben nur mit `autor_id = eigene Konto-ID` und vollständigem Profil (Hilfsfunktion `profil_vollstaendig` aus PROJ-7), Ändern und Löschen nur der eigenen Zeilen. Autor:innen-Namen und -Fotos kommen aus `profile_fuer_mitglieder`.

## Design-Umsetzung

- Beitragskarten als weiße Kacheln mit Rahmen; Thema als kleines Badge (Rot zart), Titel fett, Kurztext grau, unten Avatar + Name + Datum.
- Beitragsseite mit schmaler Lesebreite (~68 Zeichen), Titel in Oswald, Zwischenüberschriften in Plus Jakarta fett.
- Werkzeugleiste als Reihe beschrifteter Knöpfe (Icon + Tooltip, für Screenreader benannt).

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Eigener kleiner Markdown-Übersetzer → React-Elemente | Nur die erlaubte Auswahl, kein HTML möglich (EC-2), keine Abhängigkeit | `react-markdown`; Rich-Text-Editor (Tiptap) | Formatierung über Zeichen statt sichtbar im Eingabefeld; dafür Vorschau | 2026-11-16 |
| Text als Markdown speichern | Lesbar, klein, später erweiterbar | HTML speichern | — | 2026-11-16 |
| Client-ID je Beitrag | EC-1 ohne Wettlauf | Button sperren | — | 2026-11-16 |
| Beiträge mit dem Konto löschen | Spec AC-9 | Anonymisieren | Wissen geht mit dem Konto verloren | 2026-11-16 |
| Alles laden, im Browser filtern | Kleine Community, sofortige Filter (wie Verzeichnis) | Serverseitige Suche | Später auf Seiten umstellen | 2026-11-16 |
| Bereich ohne Seitenleiste unter `/wissen` | Eigener Punkt der Hauptnavigation (PROJ-3) | Unter `/dashboard/…` | — | 2026-11-16 |

## Open Questions

none

## Umsetzungsnotizen (/build, 2026-11-16)

- Migration `20261116190000_wissensbeitraege.sql` ins Test-Projekt übertragen; mit dem öffentlichen Schlüssel geprüft: Lesen, Schreiben und Löschen für Besucher gesperrt (42501). Nicht automatisch geprüft: ein eingeloggtes Mitglied, das einen fremden Beitrag ändert – Server Action und Zeilenregel lehnen ab; gehört in `/qa`.
- Neu anlegen über `upsert … ignoreDuplicates` auf (autor_id, client_id); ein zweiter Klick findet den vorhandenen Beitrag (EC-1).
- Der Text bleibt bei jedem Fehler stehen, weil das Formular Titel, Thema und Text selbst hält (EC-5).
- Die Profil-Karte der Autor:in nutzt den Dialog aus dem Mitgliederverzeichnis (PROJ-6).
