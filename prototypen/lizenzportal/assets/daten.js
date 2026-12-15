/*
 * EduKSX-Licence – Testdaten (alle erfunden: Demo-Organisation, Demo-Konten, Demo-Lieferanten).
 * Abgeleitet aus den Beispieldaten des Lizenzportals (Katalog, Organisation, Konten, Bestellungen); keine echten
 * Personen, Verlage oder Hersteller.
 */
window.LICENCE_DATEN = (function () {
  "use strict";

  // Rollen zum Umschalten (je ein erfundenes Konto) und was sie dürfen
  const ROLLEN = [
    { id: "lp", name: "Demo Lehrperson", funktion: "Lehrperson · Fachschaft Mathematik", einheit: "MINT-MA",
      darf: ["bestellen"] },
    { id: "lm", name: "Demo Leitung MINT", funktion: "Leitung Fachbereich MINT", einheit: "MINT",
      darf: ["bestellen", "genehmigen", "vertretungen"] },
    { id: "sl", name: "Demo Schulleitung", funktion: "Schulleitung", einheit: "SCHULE",
      darf: ["bestellen", "genehmigen", "vertretungen"] },
    { id: "vw", name: "Demo Verwaltung", funktion: "Verwaltung / Finanzen", einheit: "VERW",
      darf: ["genehmigen", "vertretungen", "bestellfenster", "beschaffung", "punktekonten"] },
    { id: "ict", name: "Demo ICT", funktion: "Fachstelle ICT", einheit: "VERW",
      darf: ["katalog", "lizenzen", "ablaeufe", "organisation", "personen"] },
  ];

  // Weitere erfundene Mitarbeitende (für Zuweisungen und Personenimport)
  const PERSONEN = [
    { id: "lp", name: "Demo Lehrperson", einheit: "MINT-MA" },
    { id: "lm", name: "Demo Leitung MINT", einheit: "MINT" },
    { id: "sl", name: "Demo Schulleitung", einheit: "SCHULE" },
    { id: "vw", name: "Demo Verwaltung", einheit: "VERW" },
    { id: "ict", name: "Demo ICT", einheit: "VERW" },
    { id: "p-de", name: "Demo Lehrperson Deutsch", einheit: "SPR-DE" },
    { id: "p-en", name: "Demo Lehrperson Englisch", einheit: "SPR-EN" },
    { id: "p-ls", name: "Demo Leitung Sprachen", einheit: "SPR" },
  ];

  const EINHEITEN = [
    { code: "SCHULE", name: "Demo-Sekundarschule", typ: "school", eltern: null, kosten: false, leitung: "sl" },
    { code: "NORD", name: "Schulhaus Nord", typ: "site", eltern: "SCHULE", kosten: false, leitung: null },
    { code: "SPR", name: "Fachbereich Sprachen", typ: "department", eltern: "SCHULE", kosten: true, kst: "KST-4100", leitung: "p-ls" },
    { code: "MINT", name: "Fachbereich MINT", typ: "department", eltern: "SCHULE", kosten: true, kst: "KST-4200", leitung: "lm" },
    { code: "VERW", name: "Verwaltung", typ: "admin_unit", eltern: "SCHULE", kosten: true, kst: "KST-1000", leitung: "sl" },
    { code: "SPR-EN", name: "Fachschaft Englisch", typ: "subject_group", eltern: "SPR", kosten: false, leitung: null },
    { code: "SPR-DE", name: "Fachschaft Deutsch", typ: "subject_group", eltern: "SPR", kosten: false, leitung: null },
    { code: "MINT-MA", name: "Fachschaft Mathematik", typ: "subject_group", eltern: "MINT", kosten: false, leitung: null },
  ];
  const KOSTENSTELLEN = [
    { code: "KST-4100", name: "Sprachen", einheit: "SPR" },
    { code: "KST-4200", name: "MINT", einheit: "MINT" },
    { code: "KST-1000", name: "Verwaltung", einheit: "VERW" },
  ];
  const SCHULJAHRE = [
    { id: "2025", label: "2025/26", von: "2025-08-01", bis: "2026-07-31", status: "abgeschlossen" },
    { id: "2026", label: "2026/27", von: "2026-08-01", bis: "2027-07-31", status: "laufend" },
    { id: "2027", label: "2027/28", von: "2027-08-01", bis: "2028-07-31", status: "geplant" },
  ];
  const KLASSEN = [
    { id: "1a", name: "1a", stufe: 1, lernende: 20, klp: "lp" },
    { id: "1b", name: "1b", stufe: 1, lernende: 22, klp: "lp" },
    { id: "2a", name: "2a", stufe: 2, lernende: 19, klp: "p-de" },
    { id: "2b", name: "2b", stufe: 2, lernende: 21, klp: "p-en" },
    { id: "3a", name: "3a", stufe: 3, lernende: 18, klp: "lm" },
  ];

  const TYPEN = {
    physical_material: "Lehrmittel (gedruckt)",
    digital_material: "Lehrmittel (digital)",
    software_license: "Softwarelizenz",
    subscription: "Abonnement",
    device: "Gerät",
    accessory: "Zubehör",
  };
  const KATEGORIEN = ["Mathematik", "Deutsch", "Englisch", "Natur und Technik", "Informatik", "Geräte und Zubehör"];
  const LIEFERANTEN = ["Beispielverlag AG", "Musterlernmittel GmbH", "Demo IT-Handel AG"];

  // SKU, Name, Typ, Kategorie, Verlag/Hersteller, Lieferant, Preis CHF, Punkte, Zusätze
  const P = (sku, name, typ, kat, verlag, lieferant, preis, punkte, extra) =>
    Object.assign({ sku, name, typ, kat, verlag, lieferant, preis, punkte, status: "active", bestellbar: true, lizenz: false, nurFenster: false }, extra || {});
  const PRODUKTE = [
    P("DEMO-MA-07", "Mathematik Sekundarstufe 1, Schulbuch", "physical_material", "Mathematik", "Beispielverlag AG", "Beispielverlag AG", 31.9, 4, { preisAlt: 29.5 }),
    P("DEMO-MA-07-AH", "Mathematik Sekundarstufe 1, Arbeitsheft", "physical_material", "Mathematik", "Beispielverlag AG", "Beispielverlag AG", 14.8, 2),
    P("DEMO-MA-DIG", "Mathematik Sekundarstufe 1, digitale Ausgabe (1 Jahr)", "digital_material", "Mathematik", "Beispielverlag AG", "Beispielverlag AG", 12, 1.5, { lizenz: true }),
    P("DEMO-DE-LB", "Deutsch Sekundarstufe, Lesebuch", "physical_material", "Deutsch", "Musterlernmittel GmbH", "Musterlernmittel GmbH", 34, 4.5),
    P("DEMO-DE-GR", "Deutsch Grammatiktrainer", "physical_material", "Deutsch", "Musterlernmittel GmbH", "Musterlernmittel GmbH", 18.5, null),
    P("DEMO-EN-CB", "English Coursebook Level 2", "physical_material", "Englisch", "Musterlernmittel GmbH", "Musterlernmittel GmbH", 39, 5, { nurFenster: true }),
    P("DEMO-NT-EXP", "Experimentierkoffer Elektrizität", "accessory", "Natur und Technik", "Demo Lernmedien", "Demo IT-Handel AG", 149, 20),
    P("DEMO-IN-LP", "Lernplattform Programmieren (Klassenlizenz, 1 Jahr)", "software_license", "Informatik", "Demo Software AG", "Demo IT-Handel AG", 240, 30, { lizenz: true }),
    P("DEMO-IN-OFF", "Bürosoftware-Abo für Lehrpersonen", "subscription", "Informatik", "Demo Software AG", "Demo IT-Handel AG", 0, null, { lizenz: true }),
    P("DEMO-GE-TAB", "Tablet 10 Zoll, 64 GB", "device", "Geräte und Zubehör", "Demo Geräte AG", "Demo IT-Handel AG", 359, 60, { preisAlt: 379 }),
    P("DEMO-GE-HUL", "Schutzhülle mit Tastatur für Tablet 10 Zoll", "accessory", "Geräte und Zubehör", "Demo Geräte AG", "Demo IT-Handel AG", 89, 12),
    P("DEMO-GE-STI", "Eingabestift für Tablet", "accessory", "Geräte und Zubehör", "Demo Geräte AG", "Demo IT-Handel AG", 49, 8),
    P("DEMO-MA-08", "Mathematik Sekundarstufe 2, Schulbuch (in Vorbereitung)", "physical_material", "Mathematik", "Beispielverlag AG", "Beispielverlag AG", null, null, { status: "draft" }),
    P("DEMO-EN-OLD", "English Coursebook Level 2 (alte Auflage)", "physical_material", "Englisch", "Musterlernmittel GmbH", "Musterlernmittel GmbH", 36, null, { status: "discontinued", bestellbar: false }),
    P("DEMO-NT-MIK", "Mikroskop Schulmodell", "device", "Natur und Technik", "Demo Lernmedien", "Demo IT-Handel AG", 420, 70, { bestellbar: false }),
  ];

  const FENSTER = [
    { id: "f1", name: "Lehrmittel Herbst (Demo)", einheit: null, schuljahr: "2026", oeffnet: "2026-09-01", schliesst: "2026-10-15", status: "bundled" },
    { id: "f2", name: "Lehrmittel Frühling (Demo)", einheit: null, schuljahr: "2026", oeffnet: "2026-12-08", schliesst: "2027-01-15", status: "open" },
    { id: "f3", name: "Geräte Fachbereich MINT (Demo)", einheit: "MINT", schuljahr: "2026", oeffnet: "2027-03-01", schliesst: "2027-03-31", status: "planned" },
  ];

  // Genehmigungsabläufe (Standard: bis CHF 999.99 Leitung; ab CHF 1000 zusätzlich Verwaltung)
  const ABLAEUFE = [
    { id: "order_small", name: "Bestellung bis CHF 1000", version: 1, aktiv: true, min: 0, max: 999.99,
      schritte: [{ art: "leitung", modus: "any_one", erinnerung: 3 }] },
    { id: "order_large", name: "Bestellung ab CHF 1000", version: 1, aktiv: true, min: 1000, max: null,
      schritte: [{ art: "leitung", modus: "any_one", erinnerung: 3 }, { art: "rolle", rolle: "Verwaltung / Finanzen", modus: "any_one", erinnerung: 3 }] },
  ];

  // Punktekonten im Schuljahr 2026/27 (Klassen je 200 Punkte)
  const KONTEN = [
    ...KLASSEN.map((k) => ({ id: "k-" + k.id, art: "class", bezug: k.id, vergeben: 200 })),
    { id: "p-lp", art: "person", bezug: "lp", vergeben: 100 },
    { id: "p-lm", art: "person", bezug: "lm", vergeben: 100 },
    { id: "p-sl", art: "person", bezug: "sl", vergeben: 100 },
    { id: "e-MINT-MA", art: "org_unit", bezug: "MINT-MA", vergeben: 500 },
    { id: "e-SPR-DE", art: "org_unit", bezug: "SPR-DE", vergeben: 400 },
  ];

  // Bestellungen wie in den Beispieldaten: zwei genehmigt, eine wartet bei der Verwaltung, eine bei der Leitung
  const S = (nr, art, status, extra) => Object.assign({ nr, art, status, zusaetzlich: false, entscheide: [] }, extra || {});
  const BESTELLUNGEN = [
    { id: "B-2026-0001", von: "lp", einheit: "MINT-MA", kst: "KST-4200", fenster: null, bemerkung: "Mathematik-Lehrmittel 1a",
      status: "approved", eingereicht: "2026-11-24T09:12",
      positionen: [{ sku: "DEMO-MA-07", menge: 20, empf: "class:1a" }, { sku: "DEMO-MA-07-AH", menge: 20, empf: "class:1a" }],
      ablauf: "order_small", schritte: [S(1, "leitung", "approved", { entscheide: [{ wer: "lm", entscheid: "approved", zeit: "2026-11-25T07:40" }] })] },
    { id: "B-2026-0002", von: "lp", einheit: "MINT-MA", kst: "KST-4200", fenster: null, bemerkung: "Lesebücher",
      status: "approved", eingereicht: "2026-11-27T13:30",
      positionen: [{ sku: "DEMO-DE-LB", menge: 10, empf: "person:lp" }],
      ablauf: "order_small", schritte: [S(1, "leitung", "approved", { entscheide: [{ wer: "lm", entscheid: "approved", zeit: "2026-11-28T08:02" }] })] },
    { id: "B-2026-0003", von: "lp", einheit: "MINT-MA", kst: "KST-4200", fenster: null, bemerkung: "Experimentierkoffer",
      status: "in_review", eingereicht: "2026-12-09T16:45",
      positionen: [{ sku: "DEMO-NT-EXP", menge: 8, empf: "person:lp" }],
      ablauf: "order_large", schritte: [S(1, "leitung", "approved", { entscheide: [{ wer: "lm", entscheid: "approved", zeit: "2026-12-10T07:15", kommentar: "Für den Wahlfachkurs Elektrizität." }] }), S(2, "rolle", "open"), S(3, "zusatz", "waiting", { zusaetzlich: true })] },
    { id: "B-2026-0004", von: "lp", einheit: "MINT-MA", kst: "KST-4200", fenster: null, bemerkung: "Tablets 1b",
      status: "in_review", eingereicht: "2026-12-11T10:20",
      positionen: [{ sku: "DEMO-GE-TAB", menge: 4, empf: "class:1b" }],
      ablauf: "order_large", schritte: [S(1, "leitung", "open"), S(2, "rolle", "waiting"), S(3, "zusatz", "waiting", { zusaetzlich: true })] },
    { id: "B-2026-0005", von: "lm", einheit: "MINT", kst: "KST-4200", fenster: null, bemerkung: "Lernplattform für das Wahlfach Informatik 3a",
      status: "delivered", eingereicht: "2026-10-02T08:30",
      positionen: [{ sku: "DEMO-IN-LP", menge: 1, empf: "class:3a", geliefert: 1 }],
      ablauf: "order_small", schritte: [S(1, "leitung", "approved", { entscheide: [{ wer: "sl", entscheid: "approved", zeit: "2026-10-02T11:00", vertretung: "lm" }] })] },
  ];

  // Punktebuchungen zu den Bestellungen (Reservation beim Einreichen, Verbrauch bei Lieferung)
  const BUCHUNGEN = [
    { konto: "k-1a", art: "reservation", punkte: 120, bestellung: "B-2026-0001", zeit: "2026-11-24T09:12" },
    { konto: "p-lp", art: "reservation", punkte: 45, bestellung: "B-2026-0002", zeit: "2026-11-27T13:30" },
    { konto: "p-lp", art: "reservation", punkte: 160, bestellung: "B-2026-0003", zeit: "2026-12-09T16:45" },
    { konto: "k-1b", art: "reservation", punkte: 240, bestellung: "B-2026-0004", zeit: "2026-12-11T10:20" },
    { konto: "k-3a", art: "consumption", punkte: 30, bestellung: "B-2026-0005", zeit: "2026-10-20T14:00" },
    { konto: "e-MINT-MA", art: "adjustment", punkte: 50, zeit: "2026-09-02T09:00", text: "Zusätzliche Punkte für neue Fachschaftsmitglieder" },
  ];

  const LIEFERANTENBESTELLUNGEN = [
    { id: "L-2026-0001", lieferant: "Demo IT-Handel AG", status: "received", erstellt: "2026-10-05T09:00", versandt: "2026-10-05T09:30",
      positionen: [{ bestellung: "B-2026-0005", pos: 0, sku: "DEMO-IN-LP", menge: 1, erhalten: 1 }] },
  ];

  // Lizenzen: Sammelverträge je Lieferant und Schuljahr, Kontingente, Zuweisungen, Codes
  const VERTRAEGE = [
    { id: "V-2026-01", lieferant: "Beispielverlag AG", schuljahr: "2026", von: "2026-08-01", bis: "2027-07-31" },
    { id: "V-2026-02", lieferant: "Demo IT-Handel AG", schuljahr: "2026", von: "2026-08-01", bis: "2027-07-31" },
  ];
  const KONTINGENTE = [
    { id: "K-01", vertrag: "V-2026-01", sku: "DEMO-MA-DIG", metrik: "per_student", kapazitaet: 45, von: "2026-08-01", bis: "2027-07-31",
      zuweisungen: [{ id: "z1", typ: "class", bezug: "1a", ab: "2026-08-12" }, { id: "z2", typ: "class", bezug: "1b", ab: "2026-08-12" }],
      codes: [{ id: "c1", fuer: "class:1a", art: "Klassencode", wert: "MA1A-7K2Q-9XWD", abrufe: [] }, { id: "c2", fuer: "class:1b", art: "Klassencode", wert: "MA1B-3HPL-6TZE", abrufe: [] }] },
    { id: "K-02", vertrag: "V-2026-02", sku: "DEMO-IN-OFF", metrik: "per_user", kapazitaet: 5, von: "2026-08-01", bis: "2027-07-31",
      zuweisungen: [{ id: "z3", typ: "person", bezug: "lp", ab: "2026-08-01" }, { id: "z4", typ: "person", bezug: "lm", ab: "2026-08-01" }, { id: "z5", typ: "person", bezug: "sl", ab: "2026-08-01" }, { id: "z6", typ: "person", bezug: "p-de", ab: "2026-08-01" }],
      codes: [] },
    { id: "K-03", vertrag: "V-2026-02", sku: "DEMO-IN-LP", metrik: "per_student", kapazitaet: 38, von: "2026-08-01", bis: "2027-07-31",
      zuweisungen: [{ id: "z7", typ: "class", bezug: "2a", ab: "2026-08-20" }, { id: "z8", typ: "class", bezug: "2b", ab: "2026-08-20" }],
      codes: [{ id: "c3", fuer: "pool", art: "Schullizenz", wert: "LP-SCHULE-44Q8-ZN2M-A7RC", abrufe: [] }] },
  ];
  // Gelieferte, noch nicht bestätigte Lizenzen (aus L-2026-0001)
  const EINGANG = [
    { id: "E-01", lieferantenbestellung: "L-2026-0001", bestellung: "B-2026-0005", sku: "DEMO-IN-LP", menge: 1, empf: "class:3a" },
  ];

  const STELLVERTRETUNGEN = [
    { id: "d1", von: "lm", an: "sl", ab: "2026-10-01", bis: "2026-10-03", grund: "Weiterbildung" },
    { id: "d2", von: "lm", an: "sl", ab: "2026-12-21", bis: "2027-01-04", grund: "Ferienabwesenheit" },
  ];

  // Personenimport: Zwischenstand einer erfundenen Klassenliste
  const IMPORT = {
    datei: "klassenlisten-2026-27-demo.csv", format: "Vorlage EduKSX (CSV)", schuljahr: "2026", gelesen: "2026-12-14T16:10",
    zeilen: [
      { art: "Lernende", name: "Kind A. Demo", klasse: "1a", aenderung: "unverändert" },
      { art: "Lernende", name: "Kind B. Demo", klasse: "1b", aenderung: "neu" },
      { art: "Lernende", name: "Kind C. Demo", klasse: "2b", aenderung: "Klasse geändert (vorher 2a)" },
      { art: "Lernende", name: "Kind D. Demo", klasse: "3a", aenderung: "fehlt in der Liste" },
      { art: "Mitarbeitende", name: "Demo Lehrperson Englisch", klasse: "–", aenderung: "unverändert" },
      { art: "Klasse", name: "Klasse 3b", klasse: "3b", aenderung: "neu" },
    ],
  };

  return { ROLLEN, PERSONEN, EINHEITEN, KOSTENSTELLEN, SCHULJAHRE, KLASSEN, TYPEN, KATEGORIEN, LIEFERANTEN, PRODUKTE,
    FENSTER, ABLAEUFE, KONTEN, BESTELLUNGEN, BUCHUNGEN, LIEFERANTENBESTELLUNGEN, VERTRAEGE, KONTINGENTE, EINGANG,
    STELLVERTRETUNGEN, IMPORT };
})();
