# Prototyp: Lizenzportal (EduKSX-Licence)

**Status:** in-arbeit · **Technik:** html · **Ziel-Modul:** EduKSX-Licence · **Version:** siehe `prototyp.json`

## Frage

Wie fühlt sich das Lizenzportal der Schule (Repo `edu-license-portal`, Laravel/React) als Teil der EduKSX-Plattform an?
Die Demo-Ansicht macht den ganzen Ablauf ohne Server und ohne Anmeldung klickbar – vom Produktkatalog über
Genehmigung und Beschaffung bis zur zugewiesenen Lizenz – damit Fachpersonen ihn prüfen können.

## Starten

`index.html` im Browser öffnen (oder über die Einstiegsseite auf GitHub Pages). Oben rechts die Rolle wechseln.
Zustand bleibt im Browser gespeichert; «↺ Testdaten» setzt alles zurück.

## Umfang

| Bereich | Rolle | Umsetzung im Prototyp |
|---|---|---|
| Übersicht | alle | Kacheln je Rolle (offene Genehmigungen, zu bündeln, Lizenzeingang, Überarbeitung, Warenkorb), letzte Bestellungen, Bestellfenster, Punkte |
| Produktkatalog | alle | Suche, Kategorie, Produkttyp, Sortierung, Preis mit Preisverlauf, Punktepreis, Kennzeichen Lizenz und «nur im Bestellfenster»; ICT: Entwürfe/eingestellte, neues Produkt, Status |
| Warenkorb | Lehrperson, Leitungen | Jederzeit und je offenes Bestellfenster; Menge, Empfänger (ich, Klasse, Einheit); Einheit und Kostenstelle; Punktevorschau und Genehmigungsablauf vor dem Einreichen |
| Meine Bestellungen | Lehrperson, Leitungen | Status mit Fortschritt, Positionen, Genehmigungsverlauf; Zurückziehen, Erneut einreichen (nach Überarbeitung mit Mengenanpassung), Stornieren, Erhalt bestätigen |
| Genehmigungen | Leitung, Schulleitung, Verwaltung | Bis CHF 999.99 Leitung der kostentragenden Einheit, ab CHF 1000 zusätzlich Verwaltung; Punkteüberschreitung ergibt eine zusätzliche Stufe bei der Schulleitung; Begründung Pflicht bei Überarbeitung/Ablehnung |
| Stellvertretungen | Leitung, Schulleitung, Verwaltung | Zeitraum erfassen, Überschneidung geprüft; in Vertretung entscheiden, sichtbar im Verlauf |
| Bestellfenster | Verwaltung | Geplant → Offen → Geschlossen → Gebündelt; neues Fenster ohne Überschneidung je Einheit |
| Beschaffung | Verwaltung | Genehmigte Positionen je Lieferant bündeln, CSV-Export, versandt, Wareneingang (auch teilweise); Lizenzprodukte gehen in den Lizenzeingang, Punkte werden verbraucht |
| Punktekonten | Verwaltung | Klassen, Mitarbeitende, Fachbereiche/Fachschaften; reserviert, verbraucht, verfügbar; Anpassung mit Begründung |
| Lizenzeingang, Lizenzen | ICT | Bestätigen mit Lizenzmodell, Kapazität, Gültigkeit, Sammelvertrag je Lieferant und Schuljahr; Kontingente mit Belegung (Klassen zählen Lernende), überbelegt/voll; Zuweisen, Entziehen, Codes hinterlegen, Abrufprotokoll |
| Meine Lizenzen | Lehrperson, Leitungen | Lizenzen für mich und meine Klassen; Codes erst auf Klick, jeder Abruf protokolliert |
| Genehmigungsabläufe | ICT | Regeln und Stufen, Aktivieren/Deaktivieren, Bearbeiten als neue Version |
| Organisation, Personenimport | ICT | Einheitenbaum mit Kostenstellen und Leitung, Schuljahre, Klassen; Import-Zwischenstand prüfen und übernehmen (ändert Klassengrössen und damit die Belegung) |

Vorlage war der Stand des Lizenzportals vom 15.12.2026 (Seiten, Statuswerte, Standardabläufe und Beispieldaten).
Wie vereinbart erscheinen keine Hersteller- oder Fremdnamen; Begriffe aus dem Portal (z. B. Name des Portals,
Anbieter der Anmeldung, Lehrmittelverlag-Export) sind neutral ersetzt.

## Entscheide und offene Punkte

- Produktname: **EduKSX-Licence** («Lizenzen und Zugänge» im Modulregister); die Demo trägt den Untertitel
  «Lizenzen und Bestellungen». Ob Katalog, Warenkorb und Beschaffung zu **EduKSX-Shop** («Bestellungen») gehören und
  EduKSX-Licence nur Lizenzeingang, Kontingente und Codes umfasst – **OFFEN**.
- Anrede «du» wie im Lizenzportal (andere Prototypen verwenden «Sie») – **ZU PRÜFEN**.
- Geräte (Zuweisung an Geräte, Geräteverwaltung) und Anmeldungen zuordnen sind im Portal noch nicht umgesetzt und
  fehlen deshalb auch hier.
- Entwicklerbereich (Datenmodell, API) wie bei den anderen Prototypen fehlt noch; Grundlage wäre das freigegebene
  Datenmodell des Portals – **OFFEN**, erst nach Freigabe.

## Ergebnis

Noch in Abstimmung.

## Hinweise

- Nur erfundene Testdaten; Anmeldung, Mails, verschlüsselte Ablage der Codes und der Export an Lieferanten sind
  simuliert.
- Version in `prototyp.json` und `VERSION` in `assets/app.js` erhöhen, wenn sich der Prototyp ändert.
