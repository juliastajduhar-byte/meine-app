// All texts of the public start page. It explains what the network offers and how to join –
// no insights into the network itself (AC-20): no member numbers, names, messages, jobs or stories.

export const hero = {
  // Full sentence for screen readers and search engines; the visible h1 is the display word below.
  titel: "digital.connect – das Netzwerk für Alumni und Studis der Digitalen Medien an der DHBW Mannheim",
  anzeige: "digital.connect",
  meta: ["DHBW Mannheim", "Digitale Medien", "MMK · MPG"],
  text: "Im Studium zusammen gewachsen – und danach nicht aus den Augen verloren. Das Netzwerk für Studis und Alumni aus MMK und MPG.",
  bildAlt: "Schwarz-Weiß-Foto: eine Gruppe Studierender und Alumni",
} as const

// Public facts about the degree programme, from the DHBW Mannheim programme page (checked 2026-11-11).
export const studiengang = {
  titel: "Der Studiengang Digitale Medien",
  quelle: {
    text: "Quelle: DHBW Mannheim",
    url: "https://www.mannheim.dhbw.de/en/dual-study/bachelors-degree-courses/business/digital-media",
  },
  eintraege: [
    { wert: "B.A.", text: "Bachelor of Arts · 6 Semester, 210 ECTS", ton: "rot" },
    { wert: "Dual", text: "Theorie an der DHBW Mannheim, Praxis im Partnerunternehmen", ton: "grau" },
    { wert: "MMK · MPG", text: "Medienmanagement & Kommunikation oder Mediapublishing & Gestaltung", ton: "grau" },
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
  schritte: [
    { titel: "Mit einem Link per Mail registrieren", text: "Du gibst deine E-Mail-Adresse ein und klickst auf den Link, den wir dir schicken. Ein Passwort brauchst du nicht." },
    { titel: "Profil anlegen – in zwei Minuten", text: "Nur das Nötigste: Name, Studiengang, Jahrgang. Den Standort gibst du nur grob an – und nur, wenn du willst." },
    { titel: "Leute finden und direkt schreiben", text: "Filtere nach Studiengang oder Jahrgang und schreib einfach los." },
  ],
} as const

export const dabeiSein = {
  titel: "Dabei sein",
  text: "Kostenlos, ohne Passwort – du bekommst einen Link per Mail.",
  fragenTitel: "Fragen?",
  fragenText: "Kurze Antworten findest du im FAQ.",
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
