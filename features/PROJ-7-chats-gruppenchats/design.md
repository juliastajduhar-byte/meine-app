# PROJ-7 — Tech Design

> Technisches Design (das WIE) für Chats und Gruppenchats. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Beide Bereiche sitzen im Dashboard-Bereich aus PROJ-3 (Seitenleiste). Namen und Fotos kommen aus „Mein Profil" (PROJ-4), fremde Profile ausschließlich über die Sicht `profile_fuer_mitglieder`.

## Komponentenstruktur

```
/dashboard/chats                     Liste links, rechts „Wähl links einen Chat"          → AC-1, AC-13, AC-15
/dashboard/chats/[id]                Liste links, rechts der Chat                          → AC-2 bis AC-5, AC-9, AC-11, AC-13
  (unter md: /chats zeigt nur die Liste, /chats/[id] nur den Chat mit „Zurück")            → AC-14
+-- ChatListe (Client)
|     Überschrift „Chats" · Button „Neuer Chat" (+) · Suchfeld
|     Einträge: Avatar · Name (bzw. Gruppenname) · letzte Nachricht (gekürzt) · Zeit · roter Punkt bei ungelesen
|     Suche: filtert die Liste und zeigt darunter „Mitglieder" aus profile_fuer_mitglieder (Name)
|     leer: LeerZustand „Noch keine Chats. Finde Leute im Mitgliederverzeichnis." → /dashboard/mitglieder
+-- ChatFenster (Client)
      Kopf: Avatar, Name · Menü (⋯): „Stummschalten"/„Ton an", „Person melden" (nur Einzelchat),
            bei Gruppen „Gruppe verlassen", für Verwalter „Gruppe verwalten"
      Verlauf: eigene Nachrichten rechts (Rot zart), empfangene links (Hellgrau), Absender bei Gruppen,
               Zeit; Datums-Trenner; neueste unten; ältere beim Hochscrollen nachladen (50 je Schritt)
      leer: „Schreib die erste Nachricht"                                                   → EC-5
      Eingabe: Textfeld (Enter sendet, Shift+Enter Zeilenumbruch, Zähler ab 1800/2000) · „Senden"
      nicht gesendet: an der Nachricht „Nicht gesendet – erneut versuchen"                 → EC-1

/dashboard/gruppenchats              Gruppenübersicht                                        → AC-16 bis AC-21
+-- Überschrift „Gruppenchats" · Suchfeld · Button „Neue Gruppe erstellen"
+-- Reiter „Alle Gruppen" | „Meine Gruppen" · Kategorie-Chips: Alle, Studium, Karriere, Regionen, Interessen
+-- Raster (1 / 2 / 3 Spalten): GruppenKarte
|     Kategorie-Fläche mit Icon (Studium: Mütze, Karriere: Koffer, Regionen: Pin, Interessen: Stern)
|     Name · Schloss bei privat · „34 Mitglieder" · Beschreibung (2 Zeilen)
|     Button: „Beitreten" (offen) · „Anfragen" (privat) · „Angefragt" (deaktiviert) · „Öffnen" (Mitglied)
|     ohne Treffer: LeerZustand mit „Filter zurücksetzen"
+-- Dialog „Neue Gruppe erstellen": Gruppenname* · Beschreibung · Kategorie* · offen/privat · Abbrechen/Erstellen

/dashboard/gruppenchats/[id]         der Gruppenchat (dasselbe ChatFenster, volle Breite, „Zurück zur Übersicht")
+-- „Gruppe verwalten" (Sheet, nur Verwalter): Anfragen annehmen/ablehnen, Mitglieder mit „Zum Verwalter machen",
    Name/Beschreibung/Kategorie ändern                                                    → AC-20, AC-22
```

Suche und Filter der Gruppen stehen in der Adresse (`?q=…&reiter=meine&kategorie=karriere`), damit „Zurück" und Neuladen den Stand behalten.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/chats/chats.schema.ts` | Zod: `nachricht` (1–2000 Zeichen nach Trimmen, Client-ID), `gruppeEingabe` (Name 3–60, Beschreibung ≤ 300, Kategorie, Sichtbarkeit), `meldung` (Grund 10–500), `gruppenFilter` (q, reiter, kategorie) | `zod` |
| `src/features/chats/chats.rules.ts` | Rein: `istUngelesen`, `anzahlUngelesen`, `vorschauText` (letzte Nachricht kürzen), `anzeigeName` (Name oder „Ehemaliges Mitglied"), `datumTrenner`, `gruppenFiltern`, `knopfFuerGruppe` (Beitreten/Anfragen/Angefragt/Öffnen), `KATEGORIEN` | `zod`, `dashboard.rules` (relativeZeit) |
| `src/features/chats/chats.data.ts` | Nur Server, über die Sitzung: `meineChats()`, `chatMitNachrichten(id, vorId?)`, `gruppenUebersicht()`, `gruppenVerwaltung(id)`, `mitgliederSuchen(q)`, `zaehleUngelesen()` | `server-only`, `supabase/server`, `profilfoto` |
| `src/features/chats/chats.actions.ts` | Server Actions: `nachrichtSenden`, `einzelchatOeffnen`, `gruppeErstellen`, `gruppeBeitreten`, `anfrageBeantworten`, `zumVerwalterMachen`, `gruppeBearbeiten`, `gruppeVerlassen`, `stummschalten`, `alsGelesenMarkieren`, `personMelden` – jede prüft Anmeldung, validiert, ruft die passende Datenbankfunktion | `chats.schema`, `supabase/server`, `src/lib/mail.ts` |
| `src/features/chats/use-echtzeit.ts` | Client: abonniert neue Nachrichten eines Chats bzw. der eigenen Chats (Supabase Realtime), lädt nach einem Verbindungsabbruch das Verpasste nach | `supabase/client` |
| `src/features/chats/*.tsx` | `chat-liste`, `chat-fenster`, `nachricht-eingabe`, `neuer-chat-suche`, `melden-dialog`, `gruppen-uebersicht`, `gruppen-karte`, `gruppe-erstellen-dialog`, `gruppen-verwaltung` | shadcn `dialog`, `sheet`, `tabs`, `dropdown-menu`, `textarea`, `input`, `radio-group`, `profil-avatar`, `seitenmuster` |
| `src/lib/mail.ts` | Nur Server: `mailSenden({ an, betreff, text })` über die Brevo-API; ohne Schlüssel wird nichts gesendet und es wird protokolliert | `server-only` |
| `src/app/dashboard/chats/{layout,page}.tsx`, `chats/[id]/page.tsx`, `gruppenchats/page.tsx`, `gruppenchats/[id]/page.tsx` | Seiten; ersetzen die Platzhalter | `src/features/chats/` |
| `src/components/dashboard-seitenleiste.tsx` | Zahl ungelesener Chats neben „Chats" (AC-10) | — |
| `src/features/dashboard/dashboard.data.ts` | Kennzahlen „Aktive Chats" und „Gruppenchats" echt, „Mitglieder im Netzwerk" aus der Profil-Sicht; Demo-Kennzeichnung entfällt (PROJ-5 AC-12) | `chats.data`, `profil` |
| `supabase/migrations/2026111…_chats.sql` | Tabellen, Funktionen, Zugriffsregeln, Realtime | — |

## Footprint

- **Code und Tests:** `src/features/chats/` (≈ 16 Module mit Tests), `src/lib/mail.ts`, 5 Seiten; kleine Änderungen an Seitenleiste und Dashboard-Daten
- **Migrationen, Tabellen, Zugriffsregeln:** 1 Migration: 4 Tabellen (`chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`), 1 Sicht (`gruppen_uebersicht`), ≈ 10 Datenbankfunktionen, Zugriffsregeln, Realtime für `nachrichten`
- **Umgebungsvariablen:** `BREVO_API_KEY` (geheim, nur Server), `MAIL_ABSENDER`, `MODERATION_EMAIL` – als Platzhalter in `.env.local.example`
- **Pakete:** none (Brevo per `fetch`)
- **Anbindung:** Seitenleisten-Punkte Chats und Gruppenchats; „Nachricht schreiben" aus PROJ-6 ruft später `einzelchatOeffnen`

## Data Model

**`chats`** – eine Unterhaltung
| Feld | Bedeutung |
| --- | --- |
| id | Kennung |
| art | `einzel` oder `gruppe` |
| einzel_schluessel | nur Einzelchat: die beiden Konto-IDs sortiert, **eindeutig** – zwei Mitglieder haben nie zwei Einzelchats (AC-5, EC-4) |
| name, beschreibung | nur Gruppe: Name 3–60 Zeichen, **eindeutig ohne Groß/Klein** (EC-9); Beschreibung ≤ 300 |
| kategorie | nur Gruppe: `studium`, `karriere`, `regionen`, `interessen` |
| sichtbarkeit | nur Gruppe: `offen` oder `privat` |
| erstellt_von, erstellt_am | Ersteller (wird bei Kontolöschung leer), Zeitpunkt |
| letzte_nachricht_am | für Sortierung und „ungelesen"; setzt die Datenbank beim Senden |

**`chat_teilnahmen`** – wer in welchem Chat ist (eindeutig je Chat und Person)
| Feld | Bedeutung |
| --- | --- |
| chat_id, profil_id | Chat und Mitglied (verschwindet mit dem Konto) |
| rolle | `verwalter` oder `mitglied` (Einzelchats: beide `mitglied`) |
| status | `dabei` oder `angefragt` (nur private Gruppen) |
| beigetreten_am | für die Nachfolge-Regel (EC-8) |
| zuletzt_gelesen_am | für „ungelesen" (AC-1, AC-10) |
| stumm | ja/nein – stumme Chats zählen nicht als ungelesen (AC-11) |

**`nachrichten`**
| Feld | Bedeutung |
| --- | --- |
| id, chat_id | Kennung, Chat |
| absender_id | Mitglied; **wird bei Kontolöschung leer** → Anzeige „Ehemaliges Mitglied" (AC-12) |
| text | 1–2000 Zeichen, nur Text (AC-9, EC-7) |
| client_id | vom Browser erzeugte Kennung, **eindeutig je Absender** – Doppelklick ergibt eine Nachricht (EC-2) |
| erstellt_am | Serverzeit; Reihenfolge nach erstellt_am, dann id – bei allen gleich (EC-3) |

**`meldungen`** – meldende Person, gemeldete Person, Chat, Grund (10–500), Zeitpunkt. Niemand außer dem Server liest sie (keine Zugriffsregel für Mitglieder).

**Sicht `gruppen_uebersicht`** – je Gruppe: id, Name, Beschreibung, Kategorie, Sichtbarkeit, Anzahl Mitglieder (`dabei`) und der **eigene** Status (keiner/angefragt/dabei/verwalter). Keine Teilnehmerliste (AC-21).

**Aufräumen (AC-24, EC-8):** Verschwindet eine Teilnahme (Verlassen oder Kontolöschung), sorgt die Datenbank dafür, dass eine Gruppe ohne Verwalter das am längsten dabei gewesene Mitglied als Verwalter bekommt, eine Gruppe ohne Mitglieder gelöscht wird und ein Einzelchat ohne Teilnehmer gelöscht wird.

`docs/data-model.md` ist entsprechend ergänzt (Meldung als neue Entität).

## Behaviors & Access

```
- Chat sehen, Nachrichten lesen — nur Teilnehmer mit Status „dabei" (auch über die Schnittstelle, AC-8)
- Gruppe in der Übersicht sehen — alle eingeloggten Mitglieder, nur Name/Beschreibung/Kategorie/Zahl (AC-21)
- Nachricht senden — Teilnehmer „dabei", nur als sie selbst, 1–2000 Zeichen
- Einzelchat öffnen/anlegen — eingeloggte Mitglieder, nur mit vollständigem Profil auf beiden Seiten
- Gruppe erstellen — eingeloggte Mitglieder mit vollständigem Profil; wird Verwalter
- Offener Gruppe beitreten — alle; private Gruppe anfragen — alle; Anfrage annehmen/ablehnen — Verwalter der Gruppe
- Zum Verwalter machen, Gruppe bearbeiten — Verwalter der Gruppe (AC-22)
- Gruppe verlassen — Teilnehmer selbst; Stummschalten, als gelesen markieren — nur eigene Teilnahme
- Person melden — Teilnehmer eines Einzelchats; Meldung lesen — niemand in der App (Mail an Moderation, AC-23)
```

**Wie das durchgesetzt wird:** Lesen über Zeilenregeln (eine Hilfsfunktion „bin ich dabei?", ohne Rekursion). **Alles Schreiben außer dem Senden läuft über Datenbankfunktionen**, die die Regeln oben selbst prüfen (z. B. „ist Verwalter"); direkte Schreibrechte auf `chats` und `chat_teilnahmen` haben Mitglieder nicht. So kann niemand über die Schnittstelle sich selbst zum Verwalter machen oder in eine private Gruppe schreiben.

**Echtzeit (AC-4, EC-6):** `nachrichten` wird für Supabase Realtime freigegeben; Realtime liefert nur Zeilen, die die Zeilenregel erlaubt. Der Chat abonniert seine Nachrichten, die Liste die eigenen Chats. Bricht die Verbindung ab, lädt der Chat nach dem Wiederverbinden alles nach der zuletzt gesehenen Nachricht.

**Senden (AC-3, EC-1, EC-2):** Die Nachricht erscheint sofort (vorläufig, grau). Bestätigt der Server, wird sie normal; scheitert es, steht „Nicht gesendet – erneut versuchen" daran, der Text bleibt. Erneutes Senden nutzt dieselbe Client-ID.

**Melden (AC-23):** Meldung speichern → Mail an `MODERATION_EMAIL` mit Grund, Name der gemeldeten Person, Chat-Kennung und Zeitpunkt (ohne Name der meldenden Person in der Betreffzeile). Schlägt die Mail fehl, bleibt die Meldung gespeichert und wird protokolliert; das Mitglied sieht trotzdem die Bestätigung.

## Design-Umsetzung

- Wie im Wireframe, in unserer Palette: Liste und Chat als weiße Kacheln mit Rahmen; aktiver Chat in der Liste Rot zart; eigene Blasen Rot zart (#FCE4E7, wie im Design-System), fremde Hellgrau; Senden-Button rot mit Pfeil.
- Gruppenkarten: Kategorie-Fläche oben (Hellgrau, Rot zart, Schwarz, Grau je Kategorie) mit großem Icon statt Foto; „Beitreten" als rote Pille, „Öffnen" schwarz, „Angefragt" grau deaktiviert.
- Kein Online-Status, keine Anruf-, Video- oder Anhang-Symbole.

## Dependencies

Keine neuen Pakete. Brevo wird per `fetch` angesprochen.

## Settings the user makes

| Einstellung | Wo | Wert | Warum | Wann |
| --- | --- | --- | --- | --- |
| Brevo-Konto anlegen (durch den Studiengangsleiter als Verantwortlichen) und Absender-Adresse bestätigen | brevo.com → Senders, Domains & Dedicated IPs | eine Adresse, die er verwaltet (z. B. `noreply@…`) | Ohne bestätigten Absender verschickt Brevo nichts | go-live |
| API-Schlüssel erzeugen und eintragen | Brevo → SMTP & API → API Keys; dann in `.env.local` bzw. beim Hosting: `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL` | Schlüssel; Absender; Adresse der Hilfskraft | AC-23 | go-live |
| AVV mit Brevo abschließen | Brevo → Account → Security/Legal (DPA) | — | Art. 28 DSGVO | go-live |
| Dieselben drei Variablen beim Hosting eintragen | Hosting → Umgebungsvariablen | wie oben | Mail aus der Live-App | go-live |

Brevo wird erst vor dem Livegang eingerichtet, weil das Konto auf den Studiengangsleiter als Verantwortlichen laufen soll (Entscheidung des Teams 2026-11-16). Bis dahin funktioniert alles außer der Mail: Meldungen werden gespeichert, die Mail wird im Server-Log protokolliert statt gesendet (Testzwilling für `/qa`; AC-23 gilt dort als „Mail-Versand NICHT VERIFIZIERT").

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Schreiben (außer Senden) nur über Datenbankfunktionen mit eigenen Prüfungen | Rollen- und Statusregeln (Verwalter, Anfragen, Nachfolge) lassen sich mit reinen Zeilenregeln kaum sicher abbilden | Zeilenregeln für Insert/Update | Mehr SQL, dafür eine Stelle für jede Regel | 2026-11-16 |
| Eindeutiger Einzelchat-Schlüssel aus beiden Konto-IDs | EC-4 ohne Wettlauf: die Datenbank verhindert den zweiten | Prüfen im Code | — | 2026-11-16 |
| Client-ID je Nachricht, eindeutig je Absender | EC-2: Doppelklick und „erneut senden" erzeugen keine Doppelten | Button sperren | — | 2026-11-16 |
| Supabase Realtime (Postgres Changes) mit Zeilenregeln | Liefert nur, was das Mitglied lesen darf; kein eigener Server nötig | Polling alle paar Sekunden | Verbindung pro offenem Tab | 2026-11-16 |
| Gruppenchat unter `/dashboard/gruppenchats/[id]`, gleiches ChatFenster | Seitenleiste markiert „Gruppenchats"; ein Chat-Baustein für beide | Gruppen in der Chat-Liste | Gruppen erscheinen zusätzlich in der Chat-Liste (alle eigenen Unterhaltungen) | 2026-11-16 |
| Kategorie-Fläche mit Icon statt Gruppenfoto | Kein Upload, keine Bildmoderation (Spec) | Foto-Upload | Weniger lebendig als im Wireframe | 2026-11-16 |
| Mail über die Brevo-API per `fetch`, Schlüssel nur auf dem Server | Kein zusätzliches Paket; EU-Anbieter; später auch SMTP für Supabase-Login-Mails | Resend, Supabase Edge Function | Ein neuer Auftragsverarbeiter (AVV nötig) | 2026-11-16 |
| Kennzahlen „Aktive Chats" und „Gruppenchats" echt; „aktiv" = Nachricht in den letzten 30 Tagen | Beantwortet die offene Frage aus PROJ-5; Demo-Kennzeichnung entfällt dort (AC-12) | weiter Demo | Neuigkeiten bleiben Demo, bis ihre Speicherung geklärt ist | 2026-11-16 |
| Nur Mitglieder mit vollständigem Profil können chatten | Ohne Namen wüsste niemand, wer schreibt; fremde Profile gibt es nur über die Sicht (vollständige Profile) | Chat mit E-Mail-Adresse | Neue Mitglieder müssen erst ihr Profil anlegen (dorthin führt der erste Login ohnehin) | 2026-11-16 |
| Keine eigene Sendebremse in dieser Fassung | Kein Anmelde-Merkmal, geschlossene Community; Text auf 2000 Zeichen begrenzt | 30 Nachrichten pro Minute | Spam durch ein Mitglied wäre nur über Meldungen greifbar | 2026-11-16 |

## Open Questions

- [ ] Wie lange werden Meldungen aufbewahrt (Vorschlag: 6 Monate nach Bearbeitung)? → mit der Hilfskraft klären, in `docs/privacy.md` eintragen.
- [ ] Maximale Gruppengröße – vorerst keine Grenze.

## Umsetzungsnotizen (/build, 2026-11-16)

- Migration `20261116150000_chats.sql` am 2026-11-16 ins Test-Projekt übertragen. Mit dem öffentlichen Schlüssel geprüft: alle vier Tabellen und die Gruppen-Sicht gesperrt (42501), direktes Schreiben gesperrt, alle Datenbankfunktionen für Besucher gesperrt. Nicht automatisch geprüft: zwei eingeloggte Mitglieder gegeneinander (fremde Chats lesen, sich selbst zum Verwalter machen, in private Gruppe schreiben) – das gehört in `/qa`.
- Die Liste der eigenen Chats und die Ungelesen-Zahl liefern die Datenbankfunktionen `meine_chats()` und `anzahl_ungelesen()` (je eine Abfrage statt vieler).
- `ChatsRahmen` nutzt das gewählte Layout-Segment, damit unter `md` entweder die Liste oder der Chat zu sehen ist (AC-14).
- Fotos in Listen werden gesammelt signiert (`fotosSignieren` in `src/lib/supabase/profilfoto.ts`).
- Die Ungelesen-Zahl steht neben „Chats" in der Seitenleiste; das Dashboard-Layout lädt sie, das Chat-Fenster aktualisiert sie nach dem Lesen.
- Die Kennzahlen auf dem Dashboard sind jetzt echt (PROJ-5 AC-12 erfüllt für die Zahlen); nur die Neuigkeiten bleiben Demo.
- Meldungs-Mail: bis Brevo eingerichtet ist (T15, go-live), steht nur der Betreff im Server-Log.
