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

export const wasDichErwartet = {
  titel: "Was dich erwartet",
  kacheln: [
    { nr: "01", titel: "Mitglieder", ton: "grau" },
    { nr: "02", titel: "Chats", ton: "rot" },
    { nr: "03", titel: "Jobbörse", ton: "grau" },
    { nr: "04", titel: "Wissen", ton: "schwarz" },
  ],
} as const

export const soGehts = {
  titel: "So geht's",
  schritte: [
    { titel: "E-Mail eingeben und Passwort erstellen", text: "Du registrierst dich mit deiner E-Mail-Adresse und legst ein eigenes Passwort fest." },
    { titel: "Bestätigungslink in der Mail klicken", text: "Wir schicken dir eine Mail. Ein Klick auf den Link darin bestätigt deine Adresse." },
    { titel: "Loslegen", text: "Danach bist du drin: Profil anlegen, Leute finden und direkt schreiben." },
  ],
} as const

export const dabeiSein = {
  titel: "Dabei sein",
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
      antwort: "Du gibst deine E-Mail-Adresse ein und erstellst ein Passwort. Danach schicken wir dir eine Mail mit einem Bestätigungslink. Sobald du darauf klickst, kannst du auf digital.connect loslegen.",
    },
    {
      frage: "Ist die Plattform kostenlos?",
      antwort: "Ja, sie ist vollständig kostenlos.",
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
