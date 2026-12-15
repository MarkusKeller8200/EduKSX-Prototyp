# EduKSX-Prototyp

Ablage für Prototypen der EduKSX-Plattform: Klickprototypen und lauffähige Versuche, je als eigenes Unterprojekt unter prototypen/<name>/ – zum Ausprobieren und Abstimmen von Ideen, bevor sie in ein Modul-Repository übernommen werden.

## Prototypen

**Online ausprobieren:** https://markuskeller8200.github.io/EduKSX-Prototyp/ – Einstiegsseite mit allen Prototypen
(GitHub Pages, Workflow `seite`).

<!-- prototypen:start -->
| Prototyp | Beschreibung | Version | Status | Technik | Ziel-Modul |
|---|---|---|---|---|---|
| [EduKSX-Flow – Abläufe und Termine](prototypen/ablaufplanung/) | Abläufe einer Schulgemeinde als Schritte planen (45 Vorlagen: Gemeindeversammlung, Schulbehörde, RPK, Finanzen, Lernende, Personal, Infrastruktur, ICT) – mit Quellenangabe je Schritt, Fristen ab Stichtag und Zuständigkeit nach Funktionendiagramm; jeder Schritt ruft einen Vorgang aus einem anderen EduKSX-Modul auf. Jahreskalender mit Zeitregeln, Ferien und Verknüpfung zu Abläufen. | 0.17.5 | in-arbeit | html | EduKSX-Flow |
| [EduKSX-Staffing – Einsatzplanung](prototypen/einsatzplanung/) | Pensen, Ressourcen und Berufsauftrag planen, Stellenplan und VZE nach den Vorgaben des Kantons Zürich, Anstellungsfreigaben, Pensenumfrage, Stellvertretungen, Personalgespräche und Tagesstrukturen. | 0.2.3 | in-arbeit | html | EduKSX-Staffing |
| [EduKSX-Experience – Bedienoberflächen](prototypen/gui-ex/) | Sieben Bedienoberflächen für verschiedene Arten von Arbeit zum Ausprobieren und Vergleichen – gleicher Inhalt, anderes Erlebnis: A Fokus (Befehlszeile statt Menü), B Kacheln (lebende Kacheln und Dock für Touch), C Zeitstrahl (alle Module auf einer Zeitachse), D Arbeitsfläche (Fenster wie am Desktop), E Cockpit (Bedienpult mit Leuchtringen, fester Stil Neo-Dunkel), F Tabelle (direkt in der Zelle bearbeiten), G Dossier (geöffnete Datensätze als Tabs, geschützte Felder je Rolle). Suche aus A per Ctrl/⌘ K in allen Varianten. Fenster «Erscheinungsbild» mit fünf Einstellungen (20 Stile, Farbmodus, Dichte, Akzentfarbe, Barrierefreiheit); Bewertung je Variante. | 0.6.1 | in-arbeit | html | EduKSX-Experience |
| [EduKSX-AI – Interne KI](prototypen/interne-ki/) | KI-Plattform im internen, geschützten Umfeld: Chat wie bei bekannten KI-Assistenten mit offenen Modellen (Apertus, Qwen, DeepSeek, GLM, Kimi …) auf dem eigenen KI-Server oder bei geprüften Schweizer Anbietern; Schutzbedarf je Unterhaltung steuert den Betriebsort, Personendaten-Prüfung, Assistenten, Wissenssammlungen mit Quellen, Werkzeuge über MCP, Verwaltung von Modellen, Betriebsorten, Rollen und Datenschutz. | 0.1.2 | in-arbeit | html | EduKSX-AI |
| [EduKSX-Licence – Lizenzportal](prototypen/lizenzportal/) | Klickbare Demo-Ansicht des Lizenzportals der Schule: Produktkatalog, Warenkorb mit Bestellfenstern, Genehmigung nach Betrag und Punktekonto (mit Stellvertretung), Bündeln je Lieferant mit Export und Wareneingang, Lizenzeingang, Kontingente mit Belegung, Zuweisungen und protokollierten Codes, Punktekonten, Organisation und Personenimport – mit Rollenwechsel zwischen Lehrperson, Leitung, Schulleitung, Verwaltung und ICT. | 0.1.0 | in-arbeit | html | EduKSX-Licence |
| [EduKSX-Codex – Systematische Rechtssammlungen](prototypen/rechtssammlung/) | Systematische Rechtssammlungen der Zürcher Gemeinden und Schulgemeinden erfassen und vergleichen: Menü nach Bezirk › Gemeinde (mit Vermerk Einheitsgemeinde) › Rubriken, alle 160 Gemeinden und 60 Schulgemeinden, Struktur-Matrix mit Ähnlichkeitserkennung, Nachbau der Original-Seiten, einbettbares iFrame-Widget mit PDF-Vorschau und geteiltes Fenster Original ⟷ Nachbau, Prüfung gegen den kantonalen Leitfaden systematische Rechtssammlung (Grundlagen mit ZH-Lex-Systematik). | 0.41.4 | in-arbeit | html | EduKSX-Codex |
| [EduKSX-Sign – Unterschriften](prototypen/signatur/) | Persönliche Ablage je Mitarbeiter:in mit Ordnern, Drag & Drop und Abgleich mit der persönlichen Cloud-Ablage; PDF-Formulare inline ausfüllen, Text, Kommentar, Datum und Unterschriftsfeld setzen; Word inline bearbeiten; Signaturprozess mit PDF/A-Umwandlung, Unterzeichnenden, Signaturstufe und Feldern – Ergebnis mit Suffix _sign im Ursprungsordner; Dokumente versiegeln; Eingang für Signaturanfragen aus den anderen Modulen. | 0.2.4 | in-arbeit | html | EduKSX-Sign |
| [EduKSX-Time – Zeiterfassung](prototypen/zeiterfassung/) | Installierbare Mobil-App (PWA) zum Ein- und Ausstempeln: Kommen, Pause, Gehen mit Buchungsart (Arbeitszeit, Homeoffice), Tagesliste, Ist/Soll/Saldo, Verlauf der letzten 14 Tage, funktioniert offline. Schritt 1 – Abwesenheiten, Korrekturen, Monatsabschluss und Visum folgen. | 0.4.4 | in-arbeit | html | EduKSX-Time |
<!-- prototypen:ende -->

Die Tabelle erzeugt `python3 tools/pruefen.py --schreiben` aus den `prototyp.json` der einzelnen Ordner.

## Aufbau

```
prototypen/
  _vorlage/              Vorlage für neue Prototypen (nicht direkt bearbeiten)
  <name>/                ein Prototyp = ein Unterprojekt, Ordnername in kebab-case
    prototyp.json        Name, Beschreibung, Version, Status, Technik, Ziel-Modul, Startdatei
    README.md            Frage, Starten, Ergebnis
    …                    eigene Dateien und Abhängigkeiten (HTML/JS, Laravel, …)
seite/
  eduksx.css             Farbwerte nach CI MarKusSXCH für die Einstiegsseite
tools/
  seite_bauen.py         Einstiegsseite (Menü) und Prototypen nach _site/ für GitHub Pages
  eduksx_icons.py        EduKSX-Icons aus EduKSX-UI einsetzen (Platzhalter <!--eduksx-icon:NAME-->)
  neuer_prototyp.py      neuen Prototyp aus der Vorlage anlegen
  pruefen.py             alle Prüfungen (lokal und im Workflow «pruefungen»)
```

- **Neuer Prototyp:** `python3 tools/neuer_prototyp.py stundenplan-raster --titel "Stundenplan-Raster" --technik html --modul EduKSX-Time`
- **Technik je Prototyp:** `html` (Klickprototyp, `index.html` im Browser öffnen), `laravel`/`php`, `node`, `python`,
  `andere`. Abhängigkeiten (`composer.json`, `package.json`) liegen im Ordner des Prototyps.
- **Status:** `idee` → `in-arbeit` → `abgestimmt` → `uebernommen` (ins Modul-Repository) oder `verworfen`.
- **Version:** jeder Prototyp hat eine eigene Version in `prototyp.json`; wer einen Prototyp ändert, erhöht sie
  (geprüft beim Release). Das Repository selbst zählt in `VERSION`.
- **Daten:** nur erfundene Testdaten, keine echten Personendaten, keine Zugangsdaten.
- **Prüfen:** `python3 tools/pruefen.py` (Python 3.11+, nur Standardbibliothek; inkl. Kontrastprüfung der CI-Farben).
- **Veröffentlichen:** Jeder Push auf `main` unter `prototypen/` baut die Einstiegsseite neu (`python3 tools/seite_bauen.py`
  lokal zum Ansehen). Neue Prototypen erscheinen automatisch im Menü; Prototypen mit Startdatei bekommen «öffnen».
- **Auftritt:** CI MarKusSXCH (EduKSX: Orange als UI-Akzent, Wortmarke E violett · du · K orange · SX blau).

## Mitmachen

Fehler, Verbesserungen und Ideen bitte über die Issue-Formulare melden. Wie Meldungen freigegeben und umgesetzt
werden, steht in [CONTRIBUTING.md](CONTRIBUTING.md) und [docs/GITHUB-ABLAUF.md](docs/GITHUB-ABLAUF.md).
Sicherheitslücken bitte nicht öffentlich melden, sondern wie in [SECURITY.md](SECURITY.md) beschrieben.

## Versionen

Änderungen stehen im [CHANGELOG.md](CHANGELOG.md). Releases entstehen nach Freigabe automatisch (`VERSION`,
Workflow `release.yml`).

## Icons

Dieses Repo hält keine Kopien der EduKSX-Icons. Einzige Quelle ist EduKSX-UI (`icons/`). Prototypen enthalten nur den
Platzhalter `<!--eduksx-icon:NAME-->`; `tools/seite_bauen.py` setzt beim Bauen das Icon aus EduKSX-UI ein (Workflow
`seite.yml` holt es selbst, lokal EduKSX-UI neben dieses Repo klonen). Direkt geöffnete Prototypen zeigen kein Icon.
