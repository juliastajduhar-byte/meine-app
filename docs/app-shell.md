# App-Shell & Navigation

> Die App-weite Karte **des Rahmens, in dem alle Features erscheinen**: Navigation, Layout-Bereiche und das Seitenmuster. Struktur, kein Styling (das steht in `docs/design-system.md`).

## Verantwortliches Feature

Owner: **PROJ-3 App-Shell & Navigation**. Der öffentliche Header und Footer entstehen in PROJ-1 und werden danach von PROJ-3 übernommen. Änderungen am Rahmen laufen über `/refine PROJ-3`.

## Hauptbereiche

| Bereich | Was man dort tut | Sichtbar für | Feature |
|---------|------------------|--------------|---------|
| Startseite | Netzwerk kennenlernen, registrieren, anmelden | alle | PROJ-1 |
| Dashboard (Übersicht) | Überblick nach dem Login | eingeloggte Mitglieder | PROJ-5 |
| ↳ Chats | Einzelchats | eingeloggte Mitglieder | PROJ-7 |
| ↳ Gruppenchats | Gruppen finden, beitreten, erstellen, darin schreiben | eingeloggte Mitglieder | PROJ-7 |
| ↳ Mitgliederverzeichnis | Mitglieder finden (Liste und Karte) und kontaktieren | eingeloggte Mitglieder | PROJ-6 |
| Mein Profil | Eigenes Profil ansehen und pflegen | eingeloggte Mitglieder | PROJ-4 |
| Mein Profil (Profilkreis) | eigenes Profil; dazu Konto löschen und abmelden | eingeloggte Mitglieder | PROJ-2 / PROJ-4 |
| Anmelden / Registrieren | Konto mit E-Mail und Passwort anlegen, Adresse per Link bestätigen, anmelden, Passwort zurücksetzen | ausgeloggte Besucher | PROJ-2 |
| Insights | Beiträge und Alumni-Stories lesen und schreiben | eingeloggte Mitglieder | PROJ-9 |

Chats, Gruppenchats und Mitgliederverzeichnis sind Unterseiten des Dashboard-Bereichs. Man wechselt zwischen ihnen über die Dashboard-Seitenleiste (PROJ-3 AC-11 bis AC-15).

## Layout-Bereiche

- **Header (ausgeloggt):** Logo oben links (führt zur Startseite), Anmelden, Registrieren.
- **Header (eingeloggt):** Logo oben links (führt zum Dashboard), Hauptnavigation Dashboard · Insights mit markierter aktiver Seite, rechts der Profilkreis als direkter Link zu „Mein Profil“ (dort u. a. Abmelden).
- **Inhalt:** das jeweilige Feature, zentriert, `max-w-6xl`.
- **Dashboard-Bereich:** unter dem Header links eine Seitenleiste (Dashboard, Chats, Gruppenchats, Mitgliederverzeichnis) mit markierter Unterseite, rechts der Inhalt der Unterseite. Nur der Inhalt wechselt. Keine eigene Kopfzeile, keine Profil- oder Einstellungs-Einträge. Mobil (unter `md`) wird die Seitenleiste zur waagerechten Reiterleiste über dem Inhalt. Außerhalb des Bereichs gibt es keine Seitenleiste.
- **Footer:** Kontakt, Impressum, Datenschutz und „© 2026 digital.connect“ – auf jeder Seite (FAQ nur auf der Startseite).
- **Mobil (unter `md`):** Hauptnavigation als Menü-Schublade (Burger mit Beschriftung „Menü").

## Seitenmuster

- **Seitenkopf:** Titel, optional Untertitel, Hauptaktion rechts. Zurück-Weg zur Startseite immer mit einem Klick.
- **Ladezustand:** Skeleton an der Stelle des Inhalts.
- **Leerer Zustand:** kurze freundliche Erklärung und ein Button für den nächsten Schritt.
- **Fehlerzustand:** einfache Meldung, was los ist und was man tun kann, plus „Erneut versuchen".
- **Rückmeldung:** Bestätigungen als Meldung unten bzw. oben rechts, nach Aktionen immer sichtbar. Nach einer Weiterleitung über `?hinweis=<art>` (`abgemeldet`, `geloescht`, ab PROJ-5 auch `willkommen` und `passwort`), angezeigt von `Rueckmeldung` im Layout.

## Anmeldestatus

- **Ausgeloggt:** nur Startseite sowie Anmelden, Registrieren, Passwort vergessen und die Seiten hinter den Mail-Links (`/auth/…`); geschützte Seiten leiten zum Login.
- **Eingeloggt:** alle Bereiche; Anmelden/Registrieren entfallen (Aufruf leitet zum Dashboard bzw. vorerst zu `/konto`), stattdessen Profilmenü mit Abmelden.
- **Rollen:** keine in der ersten Version.

## Shell-Komponenten

| Komponente | Datei | Zweck |
|------------|-------|-------|
| SiteHeader | `src/components/site-header.tsx` | Kopfzeile, ausgeloggt und eingeloggt |
| SiteFooter | `src/components/site-footer.tsx` | Fußzeile mit Kontakt und Rechtstexten |
| HauptNavigation | `src/components/haupt-navigation.tsx` | Hauptnavigation mit aktiver Markierung |
| ProfilLink / MobilMenue | `src/components/profil-link.tsx`, `mobil-menue.tsx` | Profilkreis → Mein Profil (ab md) und Menü-Schublade (mobil) |
| Rueckmeldung | `src/components/rueckmeldung.tsx` | Hinweise nach Weiterleitungen |
| Seitenmuster | `src/components/seitenmuster.tsx` | Seitenkopf, Lade-, Leer- und Fehlerzustand |

---

_Lebendes Dokument. `/architecture` aktualisiert es, wenn ein Feature einen Eintrag oder ein Muster hinzufügt._
