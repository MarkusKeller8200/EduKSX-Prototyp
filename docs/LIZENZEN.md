# Lizenzen

Eigene Einschätzungen (Rechte am Code, Dienste, Vorlagen) gehören hierher; beim Neuerzeugen ersetzt `third_party.py --lizenzen` nur den markierten Block unten.

## Komponenten und Lizenzen

<!-- third-party:liste -->

Erzeugt aus `docs/third-party.json` mit `python3 .github/blueprint/third_party.py --lizenzen`. Die Spalte «Vermarkten» sagt, ob ein vermarktetes bzw. kostenpflichtiges Angebot die Komponente so einsetzen darf.

### Dieses Projekt

| Komponente                                                             | Verwendung     | Lizenz | Vermarkten |
| ---------------------------------------------------------------------- | -------------- | ------ | ---------- |
| [EduKSX-Prototyp](https://github.com/MarkusKeller8200/EduKSX-Prototyp) | Dieses Projekt | MIT    | ❔ offen   |

### Im Programm bzw. auf dem Server enthalten

| Komponente                                                            | Verwendung                                                                                                                                                                                               | Lizenz       | Vermarkten |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ---------- |
| [Scalar API Reference (standalone)](https://github.com/scalar/scalar) | Interaktive API-Dokumentation im Bereich «Entwickler» jedes Prototyps (entwickler/api.html); je Prototyp eigene Kopie unter entwickler/lib/scalar, ohne Schriften/CDN aus dem Netz – wie EduKSX-Glossary | MIT          | ❔ offen   |
| [Swagger UI](https://github.com/swagger-api/swagger-ui)               | Swagger-Ansicht der API im Bereich «Entwickler» jedes Prototyps (entwickler/swagger.html, Anfragen senden ausgeschaltet); je Prototyp eigene Kopie unter entwickler/lib/swagger-ui                       | Apache-2.0   | ❔ offen   |
| [Leaflet](https://leafletjs.com/)                                     | Karte «Schulstandorte» im Prototyp EduKSX-Codex; Kopie unter prototypen/rechtssammlung/assets/lib/leaflet, ohne CDN                                                                                      | BSD-2-Clause | ❔ offen   |

### Online-Dienste

| Komponente                                                                                                                                                              | Verwendung                                                                                                                                                                                                                                    | Lizenz                                             | Vermarkten |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------- |
| [EduKSX-Glossary (Einbindung 1.0.0)](https://glossary.eduksx.ch/entwickler)                                                                                             | Erklärung von Abkürzungen im Prototyp EduKSX-Staffing; Index-Daten CC BY 4.0                                                                                                                                                                  | CC BY 4.0 (Daten)                                  | ❔ offen   |
| [swisstopo (geo.admin.ch): Landeskarte grau, Gebäudeadressverzeichnis, swissNAMES3D, Gemeindegrenzen](https://www.geo.admin.ch/de/nutzungsbedingungen)                  | Kartenhintergrund (WMTS) der Karte «Schulstandorte»; beim Import: Adresse → Koordinaten/EGID, Schulareale, BFS-Nummer (tools/schulverzeichnis.py)                                                                                             | Open Government Data (Quellenangabe «© swisstopo») | ❔ offen   |
| [Stadt Zürich Open Data – Schulanlagen (WFS)](https://data.stadt-zuerich.ch/dataset/geo_schulanlagen)                                                                   | Volksschulen, Kindergärten und Sonderschulen der Stadt Zürich für die Karte «Schulstandorte»                                                                                                                                                  | CC0                                                | ❔ offen   |
| [Kanton Zürich, Bildungsdirektion – «Schule finden» (Schulverzeichnis Volksschule)](https://www.zh.ch/de/bildung/schulen.html)                                          | Schulträger, VSA-Nr., Kontaktstelle, Adresse und Kontakt; ohne Personendaten übernommen                                                                                                                                                       | Amtliche Information (Quellenangabe)               | ❔ offen   |
| [Kanton Zürich, Gemeindeamt/Statistisches Amt – Schulträgerkarte (Observable-Daten, Geometrien web.statistik.zh.ch)](https://www.zh.ch/de/politik-staat/gemeinden.html) | Primar- und Sekundarschulträger je Gemeinde, Mitgliedgemeinden, Gebiete (tools/schulverzeichnis.py); Vorbild der Darstellung «Schulträgerkarte» im Prototyp (eigene Umsetzung, kein Code übernommen; Quellenangabe auf der Seite und im Code) | Amtliche Information (Quellenangabe)               | ❔ offen   |
| [Kanton Zürich – OGD-WFS (maps.zh.ch), Geodatensatz Schulen SekII](https://maps.zh.ch/wfs/OGDZHWFS)                                                                     | Standorte der Sekundarstufe II für die Karte                                                                                                                                                                                                  | Open Government Data                               | ❔ offen   |

**Noch zu klären (Vermarkten):** EduKSX-Glossary (Einbindung 1.0.0), Scalar API Reference (standalone), Swagger UI, Leaflet, swisstopo (geo.admin.ch): Landeskarte grau, Gebäudeadressverzeichnis, swissNAMES3D, Gemeindegrenzen, Stadt Zürich Open Data – Schulanlagen (WFS), Kanton Zürich, Bildungsdirektion – «Schule finden» (Schulverzeichnis Volksschule), Kanton Zürich, Gemeindeamt/Statistisches Amt – Schulträgerkarte (Observable-Daten, Geometrien web.statistik.zh.ch), Kanton Zürich – OGD-WFS (maps.zh.ch), Geodatensatz Schulen SekII

<!-- /third-party:liste -->
