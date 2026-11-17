# PROJ-4: Mein Profil

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login)

## User Stories
- Als neues Mitglied möchte ich mein Profil mit wenigen Angaben anlegen, damit andere mich finden.
- Als Mitglied möchte ich mein Profil jederzeit ändern.
- Als Mitglied möchte ich selbst bestimmen, was andere sehen, vor allem beim Standort.
- Als Mitglied möchte ich sehen, wie mein Profil für andere aussieht.
- Als Mitglied möchte ich ein Foto von mir zeigen, damit andere mich wiedererkennen.

## Out of Scope
- Profile anderer ansehen (PROJ-6)
- Lebenslauf-Upload, Verifizierung des Abschlusses
- Genaue Adresse (nur grober Standort)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied loggt sich zum ersten Mal ein, wenn sein Profil leer ist, dann wird es zum Anlegen des Profils geleitet
- [ ] **AC-2** — Angenommen das Formular wird angezeigt, wenn das Mitglied es ausfüllt, dann sind Pflichtfelder markiert (Vorname, Nachname, Studiengang MMK/MPG, Abschlussjahr – seit 2026-11-17: Jahrgang (Studienbeginn), siehe AC-22) und die übrigen freiwillig (Beruf/Firma, Kurzvorstellung, LinkedIn-Link, Interessen)
- [ ] **AC-3** — Angenommen ein Pflichtfeld fehlt oder ist ungültig, wenn das Mitglied speichern will, dann erscheint direkt am Feld eine verständliche Meldung und nichts wird gespeichert
- [ ] **AC-4** — Angenommen das Formular ist gültig, wenn das Mitglied speichert, dann erscheint „Profil gespeichert" und es sieht sein Profil
- [ ] **AC-5** — Angenommen ein Mitglied bearbeitet sein Profil, wenn es „Abbrechen" klickt, dann kehrt es ohne Speichern zurück (bei Änderungen nach Rückfrage)
- [ ] **AC-6** — Angenommen ein Mitglied möchte seinen Standort teilen, wenn es ihn eingibt, dann ist das nur auf Stadtebene möglich, freiwillig, und es kann ihn jederzeit entfernen
- [ ] **AC-7** — Angenommen ein Mitglied legt die Sichtbarkeit fest, wenn es einzelne Felder (Standort, LinkedIn, Firma) als „nicht öffentlich" markiert, dann sehen andere Mitglieder diese Felder nie
- [ ] **AC-8** — Angenommen ein Mitglied will ein fremdes Profil ändern, wenn es das versucht (auch direkt über die Schnittstelle), dann wird es serverseitig abgelehnt
- [ ] **AC-9** — Angenommen ein Mitglied hat ein Profil, wenn es „Vorschau" wählt, dann sieht es sein Profil so, wie andere Mitglieder es sehen
- [ ] **AC-10** — Angenommen Text enthält HTML oder Skripte, wenn er gespeichert und angezeigt wird, dann wird er sicher dargestellt und nicht ausgeführt
- [ ] **AC-11** — Angenommen ein Mitglied möchte ein Profilfoto, wenn es freiwillig ein Bild (JPG, PNG oder WebP, höchstens 5 MB) hochlädt, dann erscheint es rund zugeschnitten überall dort, wo sonst seine Initialen stehen (Profilkreis im Header, Chats, Verzeichnis, Neuigkeiten)
- [ ] **AC-12** — Angenommen ein Mitglied ändert oder entfernt sein Foto beim Bearbeiten, wenn es danach „Speichern" klickt, dann gilt das neue Foto bzw. die Initialen und das alte Bild wird gelöscht; klickt es stattdessen „Abbrechen" (oder verlässt die Seite), bleibt das bisherige Foto unverändert _(neu gefasst 2026-11-16: das Foto wird erst mit „Speichern" übernommen)_
- [ ] **AC-13** — Angenommen jemand ist nicht eingeloggt, wenn er die Adresse eines Profilfotos aufruft, dann bekommt er das Bild nicht; Fotos sehen nur eingeloggte Mitglieder
- [ ] **AC-14** — Angenommen ein Mitglied lädt ein Foto hoch, wenn es gespeichert wird, dann sind versteckte Bildinformationen (z. B. GPS-Aufnahmeort, Kameradaten) entfernt *(aus der Datenschutz-Prüfung, Art. 5 Abs. 1 lit. c DSGVO)*
- [ ] **AC-15** — Angenommen ein Mitglied füllt die Kurzvorstellung aus oder wählt ein Foto, wenn das Feld angezeigt wird, dann steht ein kurzer Hinweis dabei: keine sensiblen Angaben (z. B. Gesundheit, Religion), nur ein Foto von dir selbst, und wer es sieht (nur eingeloggte Mitglieder) *(aus der Datenschutz-Prüfung)*
- [ ] **AC-16** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung bestätigt ist, dann sind Profil und Profilfoto sofort entfernt *(aus der Datenschutz-Prüfung, Art. 17 DSGVO)*
- [ ] **AC-18** — Angenommen ein Mitglied bearbeitet sein Profil, wenn es „Vorschau" wählt, dann sieht es noch auf der Bearbeitungsseite groß, wie andere sein Profil mit den aktuellen, noch nicht gespeicherten Angaben und Foto sehen würden
- [ ] **AC-19** — Angenommen ein Mitglied wählt ein Foto, wenn es hochgeladen werden soll, dann kann es vorher einen quadratischen Ausschnitt verschieben und zoomen; gespeichert wird nur dieser Ausschnitt
- [ ] **AC-20** — Angenommen ein Mitglied tippt seine Stadt ein, wenn es mindestens zwei Buchstaben getippt hat, dann schlägt das Formular passende deutsche Städte vor; eine andere Eingabe bleibt möglich, erscheint aber nicht auf der Karte im Verzeichnis (PROJ-6 AC-12)
- [ ] **AC-21** — Angenommen ein Mitglied legt sein Profil an oder bearbeitet es, wenn es den Schalter „Stadt zeigen" sieht, dann steht dabei, dass es mit eingeschaltetem Schalter auch auf der Landkarte im Mitgliederverzeichnis erscheint; ausgeschaltet sehen andere die Stadt nirgends, auch nicht auf der Karte
- [ ] **AC-17** — Angenommen ein Profil mit Foto wird angezeigt (eigene Vorschau, später Verzeichnis und Chats), wenn ein Mitglied auf das Foto klickt, dann öffnet sich das Foto groß in einem Fenster, das sich per „Schließen" oder Esc wieder schließt; ohne Foto gibt es nichts zu vergrößern
- [ ] **AC-22** — Angenommen ein Mitglied füllt sein Profil aus, wenn es den Jahrgang angibt, dann ist das Pflichtfeld „Jahrgang (Studienbeginn)" mit Beispiel „z. B. 2024" und nimmt ein Jahr zwischen 1990 und dem nächsten Jahr an; überall, wo bisher das Abschlussjahr stand (Profil, Verzeichnis, Profil-Dialog, Filter), steht „Jahrgang 2024" für das Jahr des Studienbeginns
- [ ] **AC-23** — Angenommen ein Mitglied hatte vor der Umstellung ein Abschlussjahr eingetragen, wenn die Umstellung läuft, dann steht als Jahrgang das Abschlussjahr minus 3 (sechs Semester); das Mitglied kann es im Profil korrigieren

## Edge Cases
- **EC-1** — Angenommen das Mitglied speichert zweimal schnell, wenn beide Anfragen ankommen, dann entsteht kein doppeltes Profil
- **EC-2** — Angenommen das Netzwerk fällt beim Speichern aus, wenn das Mitglied speichert, dann sieht es eine Fehlermeldung und seine Eingaben bleiben im Formular
- **EC-3** — Angenommen die Kurzvorstellung ist über dem Limit (500 Zeichen), wenn das Mitglied tippt, dann sieht es einen Zeichenzähler und kann nicht weiter speichern, bis es kürzt
- **EC-4** — Angenommen zwei Tabs bearbeiten dasselbe Profil, wenn beide speichern, dann gewinnt der letzte Stand und beide sehen danach den aktuellen
- **EC-5** — Angenommen das Mitglied hat noch kein Profilfoto, wenn Profil oder Verzeichnis es zeigen, dann erscheint ein Avatar mit Initialen
- **EC-6** — Angenommen die Datei ist zu groß oder kein Bild, wenn das Mitglied sie hochladen will, dann erscheint „Bitte wähl ein Bild (JPG, PNG oder WebP) bis 5 MB" und nichts wird gespeichert
- **EC-7** — Angenommen das Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann ist auch sein Profilfoto gelöscht
- **EC-9** — Angenommen ein Mitglied lädt Fotos hoch und bricht dann ab, wenn es später wieder speichert oder sein Konto löscht, dann werden auch diese nie übernommenen Fotos gelöscht
- **EC-8** — Angenommen das Hochladen bricht ab, wenn das Netzwerk ausfällt, dann bleibt das bisherige Foto (oder die Initialen) und es erscheint eine Meldung mit „Erneut versuchen"

## Technical Requirements
- Datenschutz: Datensparsamkeit; nicht öffentliche Felder werden nie an andere Mitglieder ausgeliefert (serverseitig und per Row Level Security)

## Open Questions
- [x] Soll es ein Profilfoto geben (Upload, Speicherung, Löschung)? → Ja, freiwillig, nur für eingeloggte Mitglieder sichtbar (AC-11 bis AC-13, 2026-11-16)
- [ ] Liste der Interessen/Themen: freie Eingabe oder feste Auswahl?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Wenige Pflichtfelder | Fehlervermeidung und geringe Hürde (Heuristik 5) | 2026-11-04 |
| Standort nur Stadtebene, freiwillig | Vorgabe aus dem PRD (Datensparsamkeit) | 2026-11-04 |
| ~~Foto-Upload vorerst nicht dabei~~ – ersetzt am 2026-11-16 | – | 2026-11-04 |
| Freiwilliges Profilfoto (AC-11 bis AC-13) | Vom Team gewünscht (Wireframe zeigt Fotos); Wiedererkennen macht die Community lebendiger | 2026-11-16 |
| Das Foto bleibt immer freiwillig; wer eins hochlädt, entscheidet sich damit selbst dafür. Keine an die Mitgliedschaft gekoppelte Einwilligung | Eine gekoppelte Einwilligung wäre nicht freiwillig (Art. 7 Abs. 4 DSGVO); Rechtsgrundlage ist die Mitgliedschaft (Art. 6 Abs. 1 lit. b) | 2026-11-16 |
| Datenschutz-Kriterien AC-14 bis AC-16 aufgenommen; kein Daten-Download | Aus `/dsgvo PROJ-4`; der Download aus PROJ-2 entfällt auf Wunsch des Teams | 2026-11-16 |
| Profilfoto per Klick groß ansehen (AC-17) | Vom Team gewünscht; der gemeinsame Baustein wird später in Verzeichnis und Chats wiederverwendet | 2026-11-16 |
| Foto wird erst mit „Speichern" übernommen, „Abbrechen" lässt das alte (AC-12 neu gefasst) | Vom Team so gewünscht: ein Bearbeitungsvorgang, eine Entscheidung | 2026-11-16 |
| Vorschau groß auf der Bearbeitungsseite (AC-18) und Zuschneiden vor dem Hochladen (AC-19) | Vom Team gewünscht | 2026-11-16 |
| Stadt mit Vorschlägen aus einer Liste deutscher Städte (AC-20) | Für die Deutschlandkarte im Verzeichnis (PROJ-6) | 2026-11-16 |
| Schalter „Stadt zeigen" mit Hinweis auf die Landkarte (AC-21) | Vom Team gewünscht: man entscheidet bewusst, ob man auf der Karte erscheint | 2026-11-16 |
| Jahrgang = Jahr des Studienbeginns statt Abschlussjahr (AC-22, AC-23); vorhandene Abschlussjahre werden um 3 Jahre zurückgerechnet | Die Studierenden identifizieren sich mit dem Jahrgang, mit dem sie anfangen (Team, 2026-11-17) | 2026-11-17 |
