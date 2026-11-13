# Datenmodell

> Die App-weite Karte davon, **welche Daten das Produkt speichert und wie sie zusammenhängen**. Spaltentypen, Indizes und Fremdschlüssel entscheidet jedes Feature in seiner `design.md`.
>
> Erstellt von `/init`, verfeinert von `/architecture` pro Feature.

## Entitäten

| Entität | Was sie darstellt | Gehört / sichtbar für |
|---------|-------------------|-----------------------|
| Konto | Anmeldedaten einer Person (E-Mail, Passwort nur als Hash, Bestätigungsstatus), verwaltet von der Anmeldung selbst, nicht von uns gespeichert | nur die Person selbst |
| Profil | Das Profil einer Person: Zeitpunkt der Zustimmung zu den Nutzungsbedingungen, dazu Name, Studiengang (MMK/MPG), Abschlussjahr, Beruf, Kurzvorstellung, optional grober Standort | Besitzer ändert; Mitglieder sehen nur die freigegebenen Felder; nicht öffentliche Felder nie öffentlich |
| Chat | Eine Unterhaltung, einzeln oder als Gruppe | nur Teilnehmer |
| Chat-Teilnahme | Wer in welchem Chat ist | Teilnehmer des Chats |
| Nachricht | Eine Text-Nachricht in einem Chat | nur Teilnehmer des Chats |
| Job | Eine Jobbörsen-Anzeige (Job, Praktikum oder Projekt) | alle Mitglieder; ändern nur die Ersteller |
| Wissensbeitrag | Ein Beitrag in „Wissen & Insights" (z. B. Alumni-Story, Tipp) | alle Mitglieder; ändern nur die Autoren |
| Anmelde-Zähler | Technischer Zähler gegen Passwort-Raten: Hash von E-Mail oder IP, Anzahl, Ablaufzeit; verfällt nach 15 Min bzw. 1 Stunde | niemand außer dem Server (PROJ-2) |

## Beziehungen

- Eine Person hat genau ein Konto und genau ein Profil; das Profil entsteht automatisch beim ersten Anlegen des Kontos und verschwindet mit dem Konto.
- Ein Profil nimmt an vielen Chats teil, und ein Chat hat viele Teilnehmer (über die Chat-Teilnahme).
- Ein Chat hat viele Nachrichten; jede Nachricht gehört zu genau einem Chat und hat genau einen Absender (ein Profil).
- Ein Profil erstellt viele Jobs; jeder Job gehört zu genau einem Profil.
- Ein Profil schreibt viele Wissensbeiträge; jeder Beitrag gehört zu genau einem Profil.

## Diagramm

```
Profil
  ├─ nimmt teil an ── Chat ── hat viele ── Nachricht (Absender: Profil)
  ├─ erstellt ─────── Job
  └─ schreibt ─────── Wissensbeitrag
```

---

_Lebendes Dokument. Neue oder geänderte Entitäten trägt `/architecture` zuerst hier ein._
