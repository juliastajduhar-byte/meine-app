// All texts of the public start page. Invented example content carries `demo: true`,
// so every section that renders it must show the "Demo" tag (AC-12).

export const hero = {
  // Full sentence for screen readers and search engines; the visible h1 is the display word below.
  titel: "Gemeinsam im Studium gewachsen – Kontakte, die bleiben",
  anzeige: "gemeinsam",
  meta: ["DHBW Mannheim", "Medien & Kommunikation", "MMK · MPG"],
  text: "Im Studium zusammen gewachsen – und danach nicht aus den Augen verloren. Das Netzwerk für Studis und Alumni aus MMK und MPG.",
  bildAlt: "Schwarz-Weiß-Foto: eine Gruppe Studierender und Alumni",
  chat: {
    demo: true,
    name: "Tom Krause",
    initialen: "TK",
    info: "MPG 2016 · PR-Berater",
    nachricht: "Wir suchen noch eine Werkstudentin – Lust?",
    antwort: "Ja! Ich schick dir mein Portfolio.",
  },
  job: { demo: true, text: "Praktikum Kommunikation · Heidelberg" },
} as const

export const zahlen = {
  demo: true,
  titel: "Das Netzwerk in Zahlen",
  eintraege: [
    { wert: "+1.240", text: "Studis & Alumni sind schon dabei", ton: "rot" },
    { wert: "86", text: "offene Jobs & Praktika", ton: "grau" },
    { wert: "12", text: "Jahrgänge an einem Ort", ton: "grau" },
  ],
} as const

export const wasDichErwartet = {
  titel: "Was dich erwartet",
  kacheln: [
    { nr: "01", titel: "Mitglieder", text: "Wer aus deinem Studiengang arbeitet wo – grob auf der Karte.", ton: "grau" },
    { nr: "02", titel: "Chats", text: "Direkt schreiben, einzeln oder in der Jahrgangsgruppe.", ton: "rot" },
    { nr: "03", titel: "Jobbörse", text: "Jobs, Praktika und Projekte von Alumni.", ton: "grau" },
    { nr: "04", titel: "Wissen", text: "Alumni-Stories und ehrliche Tipps.", ton: "schwarz" },
  ],
  fuss: "Alles an einem Ort. Ohne Hochglanz.",
} as const

export const soGehts = {
  titel: "So geht's",
  bildAlt: "Schwarz-Weiß-Porträt einer Studentin",
  schritte: [
    { titel: "Mit einem Link per Mail registrieren", text: "Du gibst deine E-Mail-Adresse ein und klickst auf den Link, den wir dir schicken. Ein Passwort brauchst du nicht." },
    { titel: "Profil anlegen – in zwei Minuten", text: "Nur das Nötigste: Name, Studiengang, Jahrgang. Den Standort gibst du nur grob an – und nur, wenn du willst." },
    { titel: "Leute finden und direkt schreiben", text: "Filtere nach Studiengang oder Jahrgang und schreib einfach los." },
  ],
} as const

export const jobs = {
  demo: true,
  titel: "Jobs von Leuten, die hier studiert haben",
  bildAlt: "Schwarz-Weiß-Foto eines Arbeitsplatzes",
  eintraege: [
    { titel: "Werkstudent*in Social Media", details: "Agentur Kreativkopf · Mannheim · Teilzeit", ton: "rot" },
    { titel: "Praktikum Kommunikation", details: "Stadtwerke · Heidelberg · ab März", ton: "grau" },
    { titel: "Junior Content Producer", details: "Verlagsgruppe · Remote · Vollzeit", ton: "rot" },
    { titel: "Projekt Motion Design", details: "Freelance · 4 Wochen · von Tom, MPG '16", ton: "schwarz" },
  ],
} as const

export const alumniStory = {
  demo: true,
  titel: "Alumni-Stories",
  zitat: "Mein erster Job kam über eine Nachricht von jemandem drei Jahrgänge über mir.",
  name: "Jana Becker",
  beruf: "Content Lead",
  studiengang: "MMK",
  jahrgang: "'18",
} as const

export const dabeiSein = {
  titel: "Dabei sein",
  text: "Kostenlos, ohne Passwort – du bekommst einen Link per Mail.",
  fragenTitel: "Fragen?",
  fragenText: "Kurze Antworten findest du im FAQ.",
} as const

// Replaced by the sections above; removed together with nutzen.tsx and studiengaenge.tsx (T11).
export const nutzen = {
  titel: "Was dir das Netzwerk bringt",
  karten: [
    { icon: "users", titel: "Menschen finden", text: "Finde Alumni und Studis aus deinem Studiengang und schreib sie direkt an." },
    { icon: "briefcase", titel: "Jobs entdecken", text: "Praktika, Jobs und Projekte aus dem Netzwerk, für den Einstieg und den nächsten Schritt." },
    { icon: "book", titel: "Wissen austauschen", text: "Tipps, Erfahrungen und Alumni-Stories von Menschen, die deinen Weg schon gegangen sind." },
    { icon: "heart", titel: "Community erleben", text: "Chats und Gruppen für Jahrgänge und Interessen, damit der Kontakt nach dem Studium bleibt." },
  ],
} as const

export const studiengaenge = {
  titel: "Für diese Studiengänge",
  eintraege: [
    { kuerzel: "MMK", text: "Alumni und Studierende des Studiengangs MMK an der DHBW Mannheim." },
    { kuerzel: "MPG", text: "Alumni und Studierende des Studiengangs MPG an der DHBW Mannheim." },
  ],
} as const

export const faq = {
  titel: "Häufige Fragen",
  fragen: [
    {
      frage: "Wer kann mitmachen?",
      antwort: "Aktuelle Studierende und Alumni der Studiengänge MMK und MPG an der DHBW Mannheim.",
    },
    {
      frage: "Wie melde ich mich an?",
      antwort: "Du gibst deine E-Mail-Adresse ein und bekommst einen Link zugeschickt. Mit einem Klick darauf bist du dabei. Ein Passwort brauchst du nicht.",
    },
    {
      frage: "Was kostet das Netzwerk?",
      antwort: "Die Teilnahme ist kostenlos.",
    },
    {
      frage: "Wer sieht meine Daten?",
      antwort: "Nur angemeldete Mitglieder sehen dein Profil, und du bestimmst selbst, welche Angaben sichtbar sind. Deinen Standort gibst du freiwillig und nur grob an. Private Nachrichten sehen nur die Beteiligten.",
    },
    {
      frage: "An wen wende ich mich bei Fragen?",
      antwort: "Über den Link „Kontakt“ im Seitenende erreichst du uns.",
    },
  ],
} as const
