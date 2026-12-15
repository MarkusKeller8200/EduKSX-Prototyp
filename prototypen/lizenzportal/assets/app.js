/*
 * EduKSX-Licence – Klickprototyp: Lizenzportal (Katalog, Bestellungen, Genehmigungen, Beschaffung, Lizenzen, Punkte)
 *
 * Demo-Ansicht des Lizenzportals der Schule als reine Browser-Anwendung. Abläufe wie im Portal: Warenkorb einreichen,
 * Genehmigung je Betrag (bis CHF 999.99 Leitung, ab CHF 1000 zusätzlich Verwaltung, bei Punkteüberschreitung
 * zusätzlich Schulleitung), Bündeln je Lieferant, Wareneingang, Lizenzeingang, Kontingente und Codes.
 * Zustand im Browser gesichert (localStorage). Nur erfundene Testdaten.
 */
(function () {
  "use strict";

  const D = window.LICENCE_DATEN;
  const VERSION = "0.1.0";
  const EINSTIEG = "https://markuskeller8200.github.io/EduKSX-Prototyp/";
  const SPEICHER = "eduksx-licence-v1";

  // ---------------------------------------------------------------- Hilfen
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const klon = (o) => JSON.parse(JSON.stringify(o));
  const zwei = (n) => String(n).padStart(2, "0");
  function jetzt() { const d = new Date(); return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}T${zwei(d.getHours())}:${zwei(d.getMinutes())}`; }
  const heute = () => jetzt().slice(0, 10);
  function datum(iso) { if (!iso) return "–"; const [j, m, t] = iso.slice(0, 10).split("-"); return `${t}.${m}.${j}`; }
  const datumZeit = (iso) => (iso ? `${datum(iso)} ${iso.slice(11, 16)}` : "–");
  const chf = (n) => (n == null ? "–" : Number(n).toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const pkt = (n) => (n == null ? "–" : Number(n).toLocaleString("de-CH", { minimumFractionDigits: 0, maximumFractionDigits: 2 }));
  let zaehler = Date.now() % 10000;
  const uid = (p) => `${p}-${(zaehler++).toString(36)}`;

  function wordmark(zusatz) {
    const name = "EduKSX" + (zusatz ? "-" + zusatz : "");
    return `<span class="wm" role="img" aria-label="${esc(name)}"><span aria-hidden="true"><span class="v">E</span><span class="n">du</span><span class="o">K</span><span class="b">SX</span>${zusatz ? `<span class="n">-${esc(zusatz)}</span>` : ""}</span></span>`;
  }
  const WM_DEV = `<span class="wm" role="img" aria-label="MarKusSXCH"><span aria-hidden="true"><span class="v">M</span><span class="n">ar</span><span class="o">K</span><span class="n">us</span><span class="b">SXCH</span></span></span>`;
  const ICON_LICENCE = '<!--eduksx-icon:licence-->'; // Icon aus EduKSX-UI, beim Bauen eingesetzt
  const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    uebersicht: ico('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    katalog: ico('<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'),
    warenkorb: ico('<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'),
    bestellungen: ico('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>'),
    lizenzenMeine: ico('<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>'),
    punkteMeine: ico('<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>'),
    genehmigungen: ico('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>'),
    stellvertretungen: ico('<path d="M2 21a8 8 0 0 1 13.292-6"/><circle cx="10" cy="8" r="5"/><path d="m16 19 2 2 4-4"/>'),
    bestellfenster: ico('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M3 10h18M8 2v4M17 14h-6M13 18H7M7 14h.01M17 18h.01"/>'),
    beschaffung: ico('<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'),
    lizenzeingang: ico('<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'),
    lizenzen: ico('<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>'),
    punktekonten: ico('<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/>'),
    ablaeufe: ico('<rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/>'),
    organisation: ico('<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>'),
    personen: ico('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  };

  // Bezeichnungen (wie im Portal)
  const BESTELLSTATUS = {
    draft: ["neutral", "✎", "Entwurf"], submitted: ["info", "↗", "Eingereicht"], in_review: ["info", "⏳", "In Prüfung"],
    approved: ["erfolg", "✓", "Genehmigt"], in_procurement: ["violett", "⇄", "In Beschaffung"], ordered: ["violett", "↗", "Bestellt"],
    partially_delivered: ["warnung", "◐", "Teilweise geliefert"], delivered: ["erfolg", "📦", "Geliefert"], completed: ["neutral", "✓", "Abgeschlossen"],
    revision_required: ["warnung", "↺", "Zur Überarbeitung"], rejected: ["fehler", "✕", "Abgelehnt"], cancelled: ["neutral", "–", "Storniert"],
  };
  const SCHRITTSTATUS = { waiting: ["neutral", "…", "wartet"], open: ["info", "⏳", "offen"], approved: ["erfolg", "✓", "genehmigt"], revision_required: ["warnung", "↺", "zur Überarbeitung"], rejected: ["fehler", "✕", "abgelehnt"], skipped: ["neutral", "–", "entfällt"] };
  const ENTSCHEID = { approved: "Genehmigt", revision_required: "Zur Überarbeitung", rejected: "Abgelehnt" };
  const PRODUKTSTATUS = { draft: ["neutral", "✎", "Entwurf"], active: ["erfolg", "●", "Aktiv"], discontinued: ["neutral", "–", "Eingestellt"] };
  const FENSTERSTATUS = { planned: ["neutral", "◷", "Geplant"], open: ["erfolg", "●", "Offen"], closed: ["warnung", "■", "Geschlossen"], bundled: ["violett", "⇄", "Gebündelt"] };
  const POSTATUS = { draft: ["neutral", "✎", "Entwurf"], sent: ["info", "↗", "Versandt"], partially_received: ["warnung", "◐", "Teilweise erhalten"], received: ["erfolg", "✓", "Erhalten"], cancelled: ["neutral", "–", "Storniert"] };
  const METRIK = { per_user: "pro Person", per_student: "pro Lernende:r", per_class: "pro Klasse", per_device: "pro Gerät", site: "Schullizenz", concurrent: "gleichzeitige Nutzung" };
  const EINHEITTYP = { school: "Schule", site: "Schulhaus", department: "Fachbereich", subject_group: "Fachschaft", admin_unit: "Verwaltungsbereich" };
  const BUCHUNGSART = { reservation: "Reserviert", consumption: "Verbraucht", release: "Freigegeben", adjustment: "Anpassung" };
  const badge = (def, titel) => `<span class="badge ${def[0]}"${titel ? ` title="${esc(titel)}"` : ""}><span aria-hidden="true">${def[1]}</span> ${esc(def[2])}</span>`;

  // ---------------------------------------------------------------- Zustand
  function neuerZustand() {
    return {
      rolle: "lp",
      produkte: klon(D.PRODUKTE), fenster: klon(D.FENSTER), ablaeufe: klon(D.ABLAEUFE), konten: klon(D.KONTEN),
      bestellungen: klon(D.BESTELLUNGEN), buchungen: klon(D.BUCHUNGEN), lieferantenbestellungen: klon(D.LIEFERANTENBESTELLUNGEN),
      vertraege: klon(D.VERTRAEGE), kontingente: klon(D.KONTINGENTE), eingang: klon(D.EINGANG), vertretungen: klon(D.STELLVERTRETUNGEN),
      einheiten: klon(D.EINHEITEN), klassen: klon(D.KLASSEN), schuljahre: klon(D.SCHULJAHRE), import: klon(D.IMPORT),
      warenkorb: {}, // Schlüssel: Rolle + "|" + Fenster-ID bzw. "jederzeit"
      nr: { bestellung: 6, lieferant: 2, vertrag: 3, kontingent: 4 },
    };
  }
  function laden() { try { const r = localStorage.getItem(SPEICHER); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  let S = laden() || neuerZustand();
  function speichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (e) { /* nur Sitzung */ } }
  const E = { suche: "", kat: "", typ: "", sort: "name", reiter: "class", dialog: null, offen: {} };

  const ich = () => D.ROLLEN.find((r) => r.id === S.rolle);
  const darf = (recht) => ich().darf.includes(recht);
  const produkt = (sku) => S.produkte.find((p) => p.sku === sku);
  const person = (id) => D.PERSONEN.find((p) => p.id === id) || { id, name: id };
  const einheit = (code) => S.einheiten.find((e) => e.code === code);
  const klasse = (id) => S.klassen.find((k) => k.id === id);
  const bestellung = (id) => S.bestellungen.find((b) => b.id === id);
  const kst = (code) => D.KOSTENSTELLEN.find((k) => k.code === code);
  const schuljahr = () => S.schuljahre.find((s) => s.status === "laufend");

  function empfText(empf) {
    const [art, id] = String(empf).split(":");
    if (art === "class") return `Klasse ${id}`;
    if (art === "person") return person(id).name;
    if (art === "unit") return (einheit(id) || { name: id }).name;
    return empf;
  }
  // Kostentragende Einheit: die Einheit selbst oder die nächste übergeordnete mit Kostenstelle
  function kostentraeger(code) { let e = einheit(code); while (e && !e.kosten) e = einheit(e.eltern); return e; }
  function leitungVon(code) { let e = einheit(code); while (e && !e.leitung) e = einheit(e.eltern); return e ? e.leitung : null; }

  // ---------------------------------------------------------------- Punkte
  function kontoFuer(empf) {
    const [art, id] = String(empf).split(":");
    const k = S.konten.find((x) => (art === "class" && x.art === "class" && x.bezug === id) || (art === "person" && x.art === "person" && x.bezug === id) || (art === "unit" && x.art === "org_unit" && x.bezug === id));
    return k || null;
  }
  function kontoStand(k) {
    const b = S.buchungen.filter((x) => x.konto === k.id);
    const summe = (art, f) => b.filter((x) => x.art === art && (!f || f(x))).reduce((s, x) => s + Number(x.punkte), 0);
    const anpassung = summe("adjustment");
    const reserviert = summe("reservation", (x) => !x.aufgeloest);
    const verbraucht = summe("consumption");
    const total = k.vergeben + anpassung;
    return { total, reserviert, verbraucht, frei: total - reserviert - verbraucht, anpassung };
  }
  function kontoName(k) {
    if (k.art === "class") return `Klasse ${k.bezug}`;
    if (k.art === "person") return person(k.bezug).name;
    return (einheit(k.bezug) || { name: k.bezug }).name;
  }
  function punkteJeKonto(positionen) {
    const m = new Map();
    positionen.forEach((p) => { const pr = produkt(p.sku); const k = kontoFuer(p.empf); if (!pr || pr.punkte == null || !k) return; m.set(k.id, (m.get(k.id) || 0) + pr.punkte * p.menge); });
    return m;
  }
  function reservieren(b) {
    punkteJeKonto(b.positionen).forEach((punkte, konto) => S.buchungen.push({ konto, art: "reservation", punkte, bestellung: b.id, zeit: jetzt() }));
  }
  function freigeben(b, text) {
    S.buchungen.filter((x) => x.bestellung === b.id && x.art === "reservation" && !x.aufgeloest).forEach((x) => {
      x.aufgeloest = true; S.buchungen.push({ konto: x.konto, art: "release", punkte: x.punkte, bestellung: b.id, zeit: jetzt(), text });
    });
  }
  function verbrauchen(b) {
    S.buchungen.filter((x) => x.bestellung === b.id && x.art === "reservation" && !x.aufgeloest).forEach((x) => {
      x.aufgeloest = true; S.buchungen.push({ konto: x.konto, art: "consumption", punkte: x.punkte, bestellung: b.id, zeit: jetzt() });
    });
  }
  // Überschreitet die Bestellung ein Punktekonto? (vor der eigenen Reservation geprüft)
  function punkteUeberschritten(positionen, ohneBestellung) {
    let ueber = false;
    punkteJeKonto(positionen).forEach((punkte, kid) => {
      const k = S.konten.find((x) => x.id === kid); const st = kontoStand(k);
      const eigene = S.buchungen.filter((x) => x.konto === kid && x.bestellung === ohneBestellung && x.art === "reservation" && !x.aufgeloest).reduce((s, x) => s + x.punkte, 0);
      if (punkte > st.frei + eigene) ueber = true;
    });
    return ueber;
  }

  // ---------------------------------------------------------------- Bestellungen und Genehmigung
  const summe = (b) => b.positionen.reduce((s, p) => s + (produkt(p.sku).preis || 0) * p.menge, 0);
  const punkteSumme = (b) => b.positionen.reduce((s, p) => s + (produkt(p.sku).punkte || 0) * p.menge, 0);
  function ablaufFuer(betrag) { return S.ablaeufe.find((a) => a.aktiv && betrag >= a.min && (a.max == null || betrag <= a.max)); }
  function genehmigende(b, schritt) {
    if (schritt.art === "leitung") { const l = leitungVon(kostentraeger(b.einheit).code); return l ? [l] : []; }
    if (schritt.art === "rolle") return ["vw"];
    if (schritt.art === "zusatz") return [einheit("SCHULE").leitung];
    return [];
  }
  function schrittName(b, s) {
    if (s.art === "leitung") return `Leitung ${kostentraeger(b.einheit).name}`;
    if (s.art === "rolle") return "Verwaltung / Finanzen";
    return "Schulleitung (zusätzliche Stufe)";
  }
  const aktiveVertretung = (von, an) => S.vertretungen.find((v) => v.von === von && v.an === an && !v.beendet && v.ab <= heute() && v.bis >= heute());
  // Darf die aktuelle Rolle entscheiden? Ergebnis: null, { fuer: null } (selbst) oder { fuer: <Person> } (in Vertretung)
  function entscheidenAls(b, s) {
    const g = genehmigende(b, s);
    if (g.includes(S.rolle)) return { fuer: null };
    const v = g.find((p) => aktiveVertretung(p, S.rolle));
    return v ? { fuer: v } : null;
  }
  const offenerSchritt = (b) => (b.status === "in_review" ? b.schritte.find((s) => s.status === "open") : null);
  const meineGenehmigungen = () => S.bestellungen.filter((b) => { const s = offenerSchritt(b); return s && entscheidenAls(b, s); });

  function einreichen(positionen, form, fensterId) {
    const nr = `B-2026-${String(S.nr.bestellung++).padStart(4, "0")}`;
    const b = { id: nr, von: S.rolle, einheit: form.einheit, kst: form.kst, fenster: fensterId, bemerkung: form.bemerkung || "", status: "submitted", eingereicht: jetzt(), positionen: klon(positionen), schritte: [] };
    S.bestellungen.unshift(b);
    starten(b);
    return b;
  }
  function starten(b) {
    if (b.schritte.some((s) => s.entscheide.length)) b.frueher = (b.frueher || []).concat(b.schritte.flatMap((s) => s.entscheide.map((e) => Object.assign({ stufe: schrittName(b, s) }, e))));
    const a = ablaufFuer(summe(b));
    const ueber = punkteUeberschritten(b.positionen, b.id);
    b.ablauf = a.id; b.ablaufVersion = a.version; b.punkteUeberschritten = ueber;
    b.schritte = a.schritte.map((d, i) => ({ nr: i + 1, art: d.art, status: "waiting", zusaetzlich: false, modus: d.modus, entscheide: [] }));
    if (ueber) b.schritte.push({ nr: b.schritte.length + 1, art: "zusatz", status: "waiting", zusaetzlich: true, modus: "any_one", entscheide: [] });
    freigeben(b, "Neu eingereicht"); reservieren(b);
    b.status = "in_review"; b.schritte[0].status = "open";
  }
  function entscheiden(b, entscheid, kommentar) {
    const s = offenerSchritt(b); const als = entscheidenAls(b, s);
    s.entscheide.push({ wer: S.rolle, entscheid, kommentar, zeit: jetzt(), vertretung: als.fuer });
    if (entscheid === "approved") {
      s.status = "approved";
      const naechster = b.schritte.find((x) => x.status === "waiting");
      if (naechster) naechster.status = "open"; else b.status = "approved";
    } else {
      s.status = entscheid; b.schritte.filter((x) => x.status === "waiting").forEach((x) => { x.status = "skipped"; });
      b.status = entscheid; freigeben(b, entscheid === "rejected" ? "Bestellung abgelehnt" : "Zur Überarbeitung zurückgewiesen");
    }
  }

  // ---------------------------------------------------------------- Warenkorb
  const korbSchluessel = (fenster) => `${S.rolle}|${fenster || "jederzeit"}`;
  const korb = (fenster) => (S.warenkorb[korbSchluessel(fenster)] = S.warenkorb[korbSchluessel(fenster)] || []);
  const offeneFenster = () => S.fenster.filter((f) => f.status === "open" && (!f.einheit || f.einheit === kostentraeger(ich().einheit).code));
  const korbAnzahl = () => Object.keys(S.warenkorb).filter((k) => k.startsWith(S.rolle + "|")).reduce((s, k) => s + S.warenkorb[k].length, 0);

  // ---------------------------------------------------------------- Lizenzen
  function belegtVon(pool, z) {
    if (z.typ === "class") return pool.metrik === "per_student" ? (klasse(z.bezug) || { lernende: 0 }).lernende : 1;
    if (z.typ === "unit") return pool.metrik === "per_user" ? D.PERSONEN.filter((p) => p.einheit === z.bezug).length || 1 : 1;
    return 1;
  }
  const belegt = (pool) => pool.zuweisungen.filter((z) => !z.entzogen).reduce((s, z) => s + belegtVon(pool, z), 0);
  const zuweisungText = (z) => (z.typ === "class" ? `Klasse ${z.bezug}` : z.typ === "unit" ? (einheit(z.bezug) || { name: z.bezug }).name : person(z.bezug).name);
  function balken(wert, max) {
    const pr = max ? Math.min(100, Math.round((wert / max) * 100)) : 0;
    const kl = wert > max ? "ueber" : wert >= max ? "voll" : "";
    return `<div class="balken ${kl}" role="img" aria-label="${wert} von ${max} belegt"><span style="width:${pr}%"></span></div>`;
  }
  // Meine Lizenzen: Zuweisungen an mich, an meine Klassen und an Klassen, für die ich bestellt habe
  function meineKlassen() {
    const s = new Set(S.klassen.filter((k) => k.klp === S.rolle).map((k) => k.id));
    S.bestellungen.filter((b) => b.von === S.rolle).forEach((b) => b.positionen.forEach((p) => { if (p.empf.startsWith("class:")) s.add(p.empf.slice(6)); }));
    return s;
  }

  // ---------------------------------------------------------------- Rückmeldungen und Dialog
  function toast(text) {
    document.querySelectorAll(".toast").forEach((x) => x.remove());
    const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = text;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3800);
  }
  let dialogAktion = null;
  function dialog(titel, inhalt, ok, aktion, gefahr) { E.dialog = { titel, inhalt, ok, gefahr }; dialogAktion = aktion; render(); }
  function frage(titel, text, ok, aktion, gefahr) { dialog(titel, `<p>${esc(text)}</p>`, ok, aktion, gefahr); }
  function dialogHTML() {
    if (!E.dialog) return "";
    const d = E.dialog;
    return `<dialog id="dlg" aria-labelledby="dlg-titel"><form id="dlg-form" method="dialog">
      <h2 id="dlg-titel">${esc(d.titel)}</h2><div class="dlg-inhalt">${d.inhalt}</div>
      <p class="fehlertext" id="dlg-fehler" role="alert"></p>
      <div class="aktionen-fuss"><button type="button" class="btn" data-aktion="dlg-abbrechen">Abbrechen</button><button type="submit" class="btn ${d.gefahr ? "gefahr" : "primaer"}">${esc(d.ok)}</button></div>
    </form></dialog>`;
  }

  // ---------------------------------------------------------------- Rahmen
  function navigation() {
    const n = [["uebersicht", "Übersicht"], ["katalog", "Produktkatalog"]];
    if (darf("bestellen")) n.push(["gruppe", "Bestellen"], ["warenkorb", "Warenkorb"], ["bestellungen", "Meine Bestellungen"], ["lizenzenMeine", "Meine Lizenzen"], ["punkteMeine", "Meine Punkte"]);
    const g = [];
    if (darf("genehmigen")) g.push(["genehmigungen", "Genehmigungen"]);
    if (darf("vertretungen")) g.push(["stellvertretungen", "Stellvertretungen"]);
    if (g.length) n.push(["gruppe", "Genehmigen"], ...g);
    const v = [];
    if (darf("bestellfenster")) v.push(["bestellfenster", "Bestellfenster"]);
    if (darf("beschaffung")) v.push(["beschaffung", "Beschaffung"]);
    if (darf("punktekonten")) v.push(["punktekonten", "Punktekonten"]);
    if (darf("lizenzen")) v.push(["lizenzeingang", "Lizenzeingang"], ["lizenzen", "Lizenzen"]);
    if (darf("ablaeufe")) v.push(["ablaeufe", "Genehmigungsabläufe"]);
    if (darf("organisation")) v.push(["organisation", "Organisation"]);
    if (darf("personen")) v.push(["personen", "Personenimport"]);
    if (v.length) n.push(["gruppe", "Verwalten"], ...v);
    return n;
  }
  function zaehlerFuer(seite) {
    const z = { warenkorb: korbAnzahl(), genehmigungen: darf("genehmigen") ? meineGenehmigungen().length : 0, lizenzeingang: S.eingang.length,
      beschaffung: darf("beschaffung") ? S.bestellungen.filter((b) => b.status === "approved").length : 0 }[seite];
    return z ? ` <span class="zaehler" aria-label="${z} offen">${z}</span>` : "";
  }
  const UNTERSEITE = { bestellung: "bestellungen", genehmigung: "genehmigungen", lieferantenbestellung: "beschaffung", kontingent: "lizenzen" };
  function rahmen(seite, inhalt) {
    const nav = navigation().map((n) => {
      if (n[0] === "gruppe") return `<li class="gruppe" aria-hidden="true">${esc(n[1])}</li>`;
      const aktiv = seite === n[0] || UNTERSEITE[seite] === n[0];
      return `<li><a href="#/${n[0]}" ${aktiv ? 'aria-current="page"' : ""}>${ICONS[n[0]]}<span>${esc(n[1])}</span>${zaehlerFuer(n[0])}</a></li>`;
    }).join("");
    const dunkel = document.documentElement.classList.contains("dark");
    return `
      <header class="kopf">
        <a class="marke" href="#/uebersicht">${ICON_LICENCE}${wordmark("Licence")}</a>
        <span class="muted small">Lizenzen und Bestellungen</span>
        <a class="btn zurueck" href="${EINSTIEG}" title="Zurück zur Einstiegsseite aller EduKSX-Prototypen" aria-label="Zurück zur Einstiegsseite aller EduKSX-Prototypen"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
        <div class="werkzeuge">
          <label class="rollenwahl"><span class="small muted">Angemeldet als</span>
            <select data-feld="rolle" aria-label="Rolle wechseln (Demo)">${D.ROLLEN.map((r) => `<option value="${r.id}" ${r.id === S.rolle ? "selected" : ""}>${esc(r.name)} – ${esc(r.funktion)}</option>`).join("")}</select></label>
          <button class="btn" data-aktion="thema" aria-pressed="${dunkel}" title="Hell/Dunkel">${dunkel ? "☀ Hell" : "☾ Dunkel"}</button>
          <button class="btn" data-aktion="zuruecksetzen" title="Testdaten neu laden">↺ Testdaten</button>
        </div>
      </header>
      <div class="hinweis-band" role="note"><strong>Prototyp</strong> – Demo-Ansicht des Lizenzportals. Organisation, Personen, Produkte und Lieferanten sind erfunden; Anmeldung, Mails und Export an Lieferanten werden nur simuliert. Rolle oben rechts wechseln, um den Ablauf aus anderer Sicht zu sehen.</div>
      <div class="rahmen">
        <nav class="navi" aria-label="Hauptnavigation"><ul>${nav}</ul></nav>
        <main id="inhalt" tabindex="-1">${inhalt}</main>
      </div>
      <footer class="fuss"><span>${wordmark("Licence")} · Prototyp ${VERSION} · in Entwicklung · <a href="${EINSTIEG}">Alle Prototypen</a></span><span>Developed by ${WM_DEV}</span></footer>
      ${dialogHTML()}`;
  }
  const kopf = (titel, text, aktionen) => `<div class="seitenkopf"><div><h1>${titel}</h1>${text ? `<p class="muted">${text}</p>` : ""}</div>${aktionen ? `<div class="aktionen">${aktionen}</div>` : ""}</div>`;
  const leer = (text) => `<div class="karte leer"><p class="muted">${text}</p></div>`;
  const kachel = (href, titel, zahl, hinweis, hervor) => `<a class="karte kachel${hervor ? " hervor" : ""}" href="${href}"><div class="titel">${esc(titel)}</div><div class="zahl">${zahl}</div><div class="small muted">${esc(hinweis)}</div></a>`;
  function ablaufLeiste(b) {
    const reihe = ["in_review", "approved", "in_procurement", "ordered", "delivered", "completed"];
    const idx = reihe.indexOf(b.status === "partially_delivered" ? "ordered" : b.status);
    if (idx < 0) return "";
    return `<div class="ablauf" aria-label="Fortschritt">${reihe.map((s, i) => `<span class="${i < idx ? "erledigt" : i === idx ? "aktuell" : ""}">${i < idx ? "✓ " : ""}${esc(BESTELLSTATUS[s][2])}</span>`).join("")}</div>`;
  }

  // ---------------------------------------------------------------- Übersicht
  function seiteUebersicht() {
    const r = ich();
    const eigene = S.bestellungen.filter((b) => b.von === S.rolle);
    const k = [];
    if (darf("genehmigen")) { const n = meineGenehmigungen().length; k.push(kachel("#/genehmigungen", "Offene Genehmigungen", n, "warten auf deinen Entscheid", n > 0)); }
    if (darf("beschaffung")) { const n = S.bestellungen.filter((b) => b.status === "approved").reduce((s, b) => s + b.positionen.length, 0); k.push(kachel("#/beschaffung", "Zu bündeln", n, "genehmigte Positionen für die Beschaffung", n > 0)); }
    if (darf("lizenzen")) { k.push(kachel("#/lizenzeingang", "Lizenzeingang", S.eingang.length, "gelieferte Lizenzen zu bestätigen", S.eingang.length > 0)); const ueber = S.kontingente.filter((p) => belegt(p) > p.kapazitaet).length; k.push(kachel("#/lizenzen", "Überbelegte Kontingente", ueber, "Kapazität erhöhen oder Zuweisung entziehen", ueber > 0)); }
    if (darf("bestellen")) {
      const rev = eigene.filter((b) => b.status === "revision_required").length;
      k.push(kachel("#/bestellungen", "Zur Überarbeitung", rev, "Bestellungen zurückgewiesen", rev > 0));
      k.push(kachel("#/bestellungen", "In Prüfung", eigene.filter((b) => b.status === "in_review").length, "eigene Bestellungen"));
      const n = korbAnzahl(); k.push(kachel("#/warenkorb", "Warenkorb", n, n === 1 ? "Position" : "Positionen"));
    }
    if (darf("organisation") && !darf("bestellen")) k.push(kachel("#/organisation", "Einheiten", S.einheiten.filter((e) => !e.inaktiv).length, `Schuljahr ${schuljahr().label}`));
    const liste = (darf("beschaffung") || darf("lizenzen") ? S.bestellungen : eigene).slice(0, 6);
    const zeilen = liste.map((b) => `<tr><td><a href="#/bestellung/${esc(b.id)}">${esc(b.id)}</a><div class="small muted">${esc(b.bemerkung)}</div></td><td>${datum(b.eingereicht)}</td><td class="zahl">CHF ${chf(summe(b))}</td><td>${badge(BESTELLSTATUS[b.status])}</td></tr>`).join("");
    const fenster = offeneFenster();
    const rechts = darf("bestellen")
      ? `<section class="karte"><h2>Bestellfenster</h2>${fenster.length ? fenster.map((f) => `<p><strong>${esc(f.name)}</strong><br><span class="small muted">offen bis ${datum(f.schliesst)}</span></p><a class="btn" href="#/warenkorb/${esc(f.id)}">Zur Sammelbestellung</a>`).join("") : '<p class="muted">Zurzeit ist kein Bestellfenster offen. Bestellungen sind jederzeit möglich.</p>'}
         <h2 style="margin-top:1rem">Meine Punkte</h2>${meineKonten().map((kt) => { const st = kontoStand(kt); return `<div class="feldzeile"><span>${esc(kontoName(kt))}</span><span><strong>${pkt(st.frei)}</strong> <span class="muted small">von ${pkt(st.total)}</span></span></div>`; }).join("")}</section>`
      : `<section class="karte"><h2>Deine Aufgaben</h2><ul class="infoliste">${aufgabenText().map((t) => `<li>${t}</li>`).join("")}</ul></section>`;
    return `${kopf(`Willkommen, ${esc(r.name.replace(/^Demo /, ""))}`, "Was gerade für dich ansteht.")}
      <div class="karten">${k.join("")}</div>
      <div class="spalten breit-links">
        <section class="karte"><div class="bereichskopf" style="margin-top:0"><h2>Letzte Bestellungen</h2>${darf("bestellen") ? '<a href="#/bestellungen" class="small">Alle anzeigen</a>' : ""}</div>
          ${zeilen ? `<div class="tabelle-wrap"><table><thead><tr><th>Bestellung</th><th>Eingereicht</th><th class="zahl">Total</th><th>Status</th></tr></thead><tbody>${zeilen}</tbody></table></div>` : `<p class="muted">Noch keine Bestellungen.</p><a class="btn" href="#/katalog">Zum Produktkatalog</a>`}</section>
        ${rechts}
      </div>`;
  }
  function aufgabenText() {
    const t = [];
    if (darf("genehmigen")) t.push(`<a href="#/genehmigungen">Genehmigungen</a> entscheiden – auch in Stellvertretung.`);
    if (darf("beschaffung")) t.push(`Genehmigte Positionen in der <a href="#/beschaffung">Beschaffung</a> je Lieferant bündeln, versenden und den Wareneingang erfassen.`);
    if (darf("bestellfenster")) t.push(`<a href="#/bestellfenster">Bestellfenster</a> für Sammelbestellungen öffnen und schliessen.`);
    if (darf("punktekonten")) t.push(`<a href="#/punktekonten">Punktekonten</a> je Schuljahr vergeben und anpassen.`);
    if (darf("lizenzen")) t.push(`Gelieferte Lizenzen im <a href="#/lizenzeingang">Lizenzeingang</a> bestätigen und <a href="#/lizenzen">Kontingente</a> zuweisen.`);
    if (darf("katalog")) t.push(`Den <a href="#/katalog">Produktkatalog</a> pflegen.`);
    if (darf("organisation")) t.push(`<a href="#/organisation">Organisation</a> und <a href="#/personenimport">Personenimport</a> nachführen.`);
    return t;
  }
  function meineKonten() {
    const k = S.konten.filter((x) => x.art === "person" && x.bezug === S.rolle);
    S.klassen.filter((c) => c.klp === S.rolle).forEach((c) => { const kk = S.konten.find((x) => x.art === "class" && x.bezug === c.id); if (kk) k.push(kk); });
    const e = S.konten.find((x) => x.art === "org_unit" && x.bezug === ich().einheit); if (e) k.push(e);
    return k;
  }

  // ---------------------------------------------------------------- Produktkatalog
  function seiteKatalog() {
    const pflege = darf("katalog");
    const q = E.suche.trim().toLowerCase();
    let liste = S.produkte.filter((p) => pflege || (p.status === "active" && p.bestellbar));
    if (q) liste = liste.filter((p) => [p.name, p.sku, p.verlag].some((x) => String(x).toLowerCase().includes(q)));
    if (E.kat) liste = liste.filter((p) => p.kat === E.kat);
    if (E.typ) liste = liste.filter((p) => p.typ === E.typ);
    liste.sort((a, b) => (E.sort === "preis" ? (a.preis || 0) - (b.preis || 0) : a.name.localeCompare(b.name, "de")));
    const fenster = offeneFenster()[0];
    const knopf = (p) => {
      if (!darf("bestellen") || !p.bestellbar || p.status !== "active" || p.preis == null) return "";
      if (p.nurFenster && !fenster) return `<span class="small muted" title="Nur in einem Bestellfenster bestellbar">nur im Bestellfenster</span>`;
      return `<button class="btn klein" data-aktion="in-korb" data-sku="${esc(p.sku)}">${ICONS.warenkorb.replace("<svg", '<svg width="14" height="14"')} In den Warenkorb</button>`;
    };
    const zeilen = liste.map((p) => `<tr>
      <td><strong>${esc(p.name)}</strong><div class="small muted">${esc(p.sku)} · ${esc(p.verlag)}${p.lizenz ? ' · <span class="badge info klein-badge" title="Wird nach der Lieferung als Lizenz erfasst">🔑 Lizenz</span>' : ""}${p.nurFenster ? ' · <span class="badge violett klein-badge">◷ nur im Bestellfenster</span>' : ""}</div></td>
      <td>${esc(D.TYPEN[p.typ])}<div class="small muted">${esc(p.kat)}</div></td>
      <td class="zahl">${p.preis == null ? "–" : `CHF ${chf(p.preis)}`}${p.preisAlt ? `<div class="small muted" title="Preisverlauf">vorher ${chf(p.preisAlt)}</div>` : ""}</td>
      <td class="zahl">${p.punkte == null ? "–" : pkt(p.punkte)}</td>
      ${pflege ? `<td>${badge(PRODUKTSTATUS[p.status])}${p.bestellbar ? "" : ' <span class="badge neutral">⊘ nicht bestellbar</span>'}</td>` : ""}
      <td class="zeilenaktionen">${knopf(p)}${pflege ? `<button class="btn klein" data-aktion="produkt-status" data-sku="${esc(p.sku)}">${p.status === "active" ? "Einstellen" : "Aktivieren"}</button>` : ""}</td></tr>`).join("");
    return `${kopf("Produktkatalog", pflege ? "Alle Produkte, inklusive Entwürfe und eingestellte." : "Bestellbare Produkte mit aktuellem Preis und Punktepreis.", pflege ? `<button class="btn primaer" data-aktion="produkt-neu">＋ Neues Produkt</button>` : `<a class="btn" href="#/warenkorb">${ICONS.warenkorb.replace("<svg", '<svg width="16" height="16"')} Warenkorb (${korbAnzahl()})</a>`)}
      <div class="formzeile">
        <label class="feld" style="flex:1;min-width:14rem">Suchen<input type="text" data-feld="suche" value="${esc(E.suche)}" placeholder="Name, SKU oder Verlag" aria-label="Produkte suchen"></label>
        <label class="feld">Kategorie<select data-feld="kat"><option value="">Alle Kategorien</option>${D.KATEGORIEN.map((k) => `<option ${E.kat === k ? "selected" : ""}>${esc(k)}</option>`).join("")}</select></label>
        <label class="feld">Produkttyp<select data-feld="typ"><option value="">Alle Produkttypen</option>${Object.entries(D.TYPEN).map(([k, v]) => `<option value="${k}" ${E.typ === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
        <label class="feld">Sortierung<select data-feld="sort"><option value="name" ${E.sort === "name" ? "selected" : ""}>Produkt A–Z</option><option value="preis" ${E.sort === "preis" ? "selected" : ""}>Preis aufsteigend</option></select></label>
      </div>
      ${liste.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Produkt</th><th>Produkttyp</th><th class="zahl">Preis</th><th class="zahl">Punkte</th>${pflege ? "<th>Status</th>" : ""}<th><span class="sr-only">Aktionen</span></th></tr></thead><tbody>${zeilen}</tbody></table></div>` : leer("Keine Produkte gefunden.")}
      <p class="small muted" style="margin-top:.5rem">${liste.length} Produkte · Preise in CHF, Punktepreis gilt ab 01.08.2026.</p>`;
  }

  // ---------------------------------------------------------------- Warenkorb
  function empfaengerOptionen() {
    const o = [["person:" + S.rolle, "Für mich"]];
    S.klassen.forEach((k) => o.push(["class:" + k.id, `Klasse ${k.name}`]));
    o.push(["unit:" + ich().einheit, einheit(ich().einheit).name]);
    return o;
  }
  function seiteWarenkorb(fid) {
    const fenster = offeneFenster();
    const f = fid ? S.fenster.find((x) => x.id === fid) : null;
    const reiter = [`<a href="#/warenkorb" class="${!f ? "aktiv" : ""}" ${!f ? 'aria-current="page"' : ""}>Jederzeit (${korb(null).length})</a>`].concat(fenster.map((x) => `<a href="#/warenkorb/${esc(x.id)}" class="${f && f.id === x.id ? "aktiv" : ""}" ${f && f.id === x.id ? 'aria-current="page"' : ""}>${esc(x.name)} (bis ${datum(x.schliesst)}) (${korb(x.id).length})</a>`)).join("");
    const k = korb(f ? f.id : null);
    const total = k.reduce((s, p) => s + (produkt(p.sku).preis || 0) * p.menge, 0);
    const optionen = empfaengerOptionen();
    const zeilen = k.map((p, i) => { const pr = produkt(p.sku); return `<tr>
      <td><strong>${esc(pr.name)}</strong><div class="small muted">${esc(pr.sku)} · CHF ${chf(pr.preis)} · ${pr.punkte == null ? "keine Punkte" : pkt(pr.punkte) + " Punkte"}</div></td>
      <td><input type="number" min="1" step="1" value="${p.menge}" data-feld="korb-menge" data-i="${i}" aria-label="Menge ${esc(pr.name)}"></td>
      <td><select data-feld="korb-empf" data-i="${i}" aria-label="Empfänger ${esc(pr.name)}">${optionen.map((o) => `<option value="${esc(o[0])}" ${o[0] === p.empf ? "selected" : ""}>${esc(o[1])}</option>`).join("")}</select></td>
      <td class="zahl">CHF ${chf((pr.preis || 0) * p.menge)}</td>
      <td><button class="btn klein gefahr" data-aktion="korb-weg" data-i="${i}" aria-label="${esc(pr.name)} entfernen">✕</button></td></tr>`; }).join("");
    // Punkteprüfung als Vorschau
    const pj = punkteJeKonto(k); let pHinweis = "";
    pj.forEach((punkte, kid) => { const kt = S.konten.find((x) => x.id === kid); const st = kontoStand(kt); pHinweis += `<li>${esc(kontoName(kt))}: <strong>${pkt(punkte)}</strong> Punkte, verfügbar ${pkt(st.frei)} ${punkte > st.frei ? '<span class="badge warnung">⚠ überschritten – zusätzliche Genehmigung durch die Schulleitung</span>' : '<span class="badge erfolg">✓ reicht</span>'}</li>`; });
    const ablauf = k.length ? ablaufFuer(total) : null;
    const einheitCode = ich().einheit; const kt = kostentraeger(einheitCode);
    const formular = k.length ? `<section class="karte"><h2>Bestellung einreichen</h2>
      <div class="formzeile">
        <label class="feld">Bestellende Einheit<select id="f-einheit"><option value="${esc(einheitCode)}">${esc(einheit(einheitCode).name)}</option></select></label>
        <label class="feld">Kostenstelle<select id="f-kst"><option value="${esc(kt.kst)}">${esc(kt.kst)} · ${esc(kst(kt.kst).name)}</option></select></label>
      </div>
      <label class="feld" style="margin-bottom:.75rem">Bemerkung (freiwillig)<textarea id="f-bemerkung" rows="2" style="width:100%"></textarea></label>
      ${pHinweis ? `<p class="small"><strong>Punkte</strong></p><ul class="small">${pHinweis}</ul>` : ""}
      <p class="small muted">Genehmigungsablauf: <strong>${esc(ablauf ? ablauf.name : "–")}</strong> – ${ablauf ? ablauf.schritte.map((s) => s.art === "leitung" ? "Leitung " + esc(kt.name) : esc(s.rolle)).join(" → ") : ""}</p>
      <button class="btn primaer" data-aktion="einreichen" data-fenster="${f ? esc(f.id) : ""}">Bestellung einreichen</button></section>` : "";
    return `${kopf("Warenkorb", f ? "Sammelbestellung im Bestellfenster. Einreichen ist möglich, solange das Fenster offen ist." : "Bestellungen jederzeit. Nach dem Einreichen findest du die Bestellung unter «Meine Bestellungen».")}
      <nav class="reiter-links" aria-label="Warenkörbe">${reiter}</nav>
      ${k.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Produkt</th><th>Menge</th><th>Empfänger</th><th class="zahl">Betrag</th><th><span class="sr-only">Entfernen</span></th></tr></thead><tbody>${zeilen}<tr class="summe"><td colspan="3">Total</td><td class="zahl">CHF ${chf(total)}</td><td></td></tr></tbody></table></div>
      <div style="margin-top:1rem">${formular}</div>` : `<div class="karte leer"><p>Der Warenkorb ist leer.</p><a class="btn" href="#/katalog">Zum Produktkatalog</a></div>`}`;
  }

  // ---------------------------------------------------------------- Bestellungen
  function bestellTabelle(liste, mitVon) {
    if (!liste.length) return leer("Keine Bestellungen.");
    return `<div class="tabelle-wrap"><table><thead><tr><th>Bestellung</th>${mitVon ? "<th>Bestellt von</th>" : ""}<th>Eingereicht</th><th class="zahl">Positionen</th><th class="zahl">Total</th><th>Status</th></tr></thead><tbody>${liste.map((b) => `<tr>
      <td><a href="#/bestellung/${esc(b.id)}"><strong>${esc(b.id)}</strong></a><div class="small muted">${esc(b.bemerkung || "–")}</div></td>
      ${mitVon ? `<td>${esc(person(b.von).name)}<div class="small muted">${esc(einheit(b.einheit).name)}</div></td>` : ""}
      <td>${datum(b.eingereicht)}</td><td class="zahl">${b.positionen.length}</td><td class="zahl">CHF ${chf(summe(b))}</td><td>${badge(BESTELLSTATUS[b.status])}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function seiteBestellungen() {
    return `${kopf("Meine Bestellungen", "Eingereichte Bestellungen mit Status und Genehmigungsverlauf.", `<a class="btn primaer" href="#/katalog">${ICONS.katalog.replace("<svg", '<svg width="16" height="16"')} Produktkatalog</a>`)}
      ${bestellTabelle(S.bestellungen.filter((b) => b.von === S.rolle))}`;
  }
  function verlaufHTML(b) {
    if (!b.schritte.length) return "";
    return `<section class="karte"><h2>Genehmigungsverlauf</h2><ol class="verlauf">${b.schritte.map((s) => {
      const warten = s.status === "open" ? genehmigende(b, s).map((p) => person(p).name).join(", ") : "";
      return `<li><div class="verlauf-kopf"><strong>Stufe ${s.nr}: ${esc(schrittName(b, s))}</strong> ${badge(SCHRITTSTATUS[s.status])}</div>
        ${s.zusaetzlich ? '<div class="small muted">Zusätzliche Stufe: Die Bestellung überschreitet das Punktekonto.</div>' : ""}
        ${warten ? `<div class="small">Wartet auf: ${esc(warten)}</div>` : ""}
        ${s.entscheide.map((e) => `<div class="small">${esc(ENTSCHEID[e.entscheid])} von ${esc(person(e.wer).name)}${e.vertretung ? ` <span class="badge neutral">in Vertretung von ${esc(person(e.vertretung).name)}</span>` : ""} · ${datumZeit(e.zeit)}${e.kommentar ? `<br><q>${esc(e.kommentar)}</q>` : ""}</div>`).join("")}</li>`;
    }).join("")}</ol>${(b.frueher || []).length ? `<details class="frueher"><summary class="small">Frühere Runden (${b.frueher.length} Entscheide)</summary>${b.frueher.map((e) => `<div class="small">${esc(e.stufe)}: ${esc(ENTSCHEID[e.entscheid])} von ${esc(person(e.wer).name)} · ${datumZeit(e.zeit)}${e.kommentar ? ` – <q>${esc(e.kommentar)}</q>` : ""}</div>`).join("")}</details>` : ""}</section>`;
  }
  function positionenHTML(b) {
    return `<div class="tabelle-wrap"><table><thead><tr><th>Produkt</th><th>Empfänger</th><th class="zahl">Menge</th><th class="zahl">Preis</th><th class="zahl">Betrag</th><th class="zahl">Punkte</th>${b.positionen.some((p) => p.geliefert != null) ? '<th class="zahl">Geliefert</th>' : ""}</tr></thead><tbody>${b.positionen.map((p) => { const pr = produkt(p.sku); return `<tr>
      <td>${esc(pr.name)}<div class="small muted">${esc(pr.sku)}${pr.lizenz ? " · 🔑 Lizenz" : ""}</div></td><td>${esc(empfText(p.empf))}</td>
      <td class="zahl">${p.menge}</td><td class="zahl">${chf(pr.preis)}</td><td class="zahl">${chf((pr.preis || 0) * p.menge)}</td><td class="zahl">${pr.punkte == null ? "–" : pkt(pr.punkte * p.menge)}</td>
      ${b.positionen.some((x) => x.geliefert != null) ? `<td class="zahl">${p.geliefert || 0}</td>` : ""}</tr>`; }).join("")}
      <tr class="summe"><td colspan="4">Total</td><td class="zahl">CHF ${chf(summe(b))}</td><td class="zahl">${pkt(punkteSumme(b))}</td>${b.positionen.some((x) => x.geliefert != null) ? "<td></td>" : ""}</tr></tbody></table></div>`;
  }
  function seiteBestellung(id) {
    const b = bestellung(id); if (!b) return leer("Bestellung nicht gefunden.");
    const eigene = b.von === S.rolle;
    const akt = [];
    if (eigene && b.status === "in_review") akt.push(`<button class="btn" data-aktion="zurueckziehen" data-id="${esc(b.id)}">Zurückziehen</button>`);
    if (eigene && ["draft", "revision_required"].includes(b.status)) akt.push(`<button class="btn primaer" data-aktion="erneut" data-id="${esc(b.id)}">Erneut einreichen</button>`);
    if (eigene && ["draft", "revision_required", "approved"].includes(b.status)) akt.push(`<button class="btn gefahr" data-aktion="stornieren" data-id="${esc(b.id)}">Stornieren</button>`);
    if (eigene && b.status === "delivered") akt.push(`<button class="btn primaer" data-aktion="abschliessen" data-id="${esc(b.id)}">✓ Erhalt bestätigen</button>`);
    const s = offenerSchritt(b);
    if (s && entscheidenAls(b, s)) akt.push(`<a class="btn primaer" href="#/genehmigung/${esc(b.id)}">Entscheiden</a>`);
    const f = b.fenster ? S.fenster.find((x) => x.id === b.fenster) : null;
    return `${kopf(`Bestellung ${esc(b.id)}`, `${esc(einheit(b.einheit).name)} · Kostenstelle ${esc(b.kst)} · bestellt von ${esc(person(b.von).name)} am ${datumZeit(b.eingereicht)}${f ? ` · ${esc(f.name)}` : ""}`, akt.join(""))}
      <p>${badge(BESTELLSTATUS[b.status])} ${b.bemerkung ? `<span class="muted">– ${esc(b.bemerkung)}</span>` : ""}</p>
      ${ablaufLeiste(b)}
      ${b.status === "revision_required" ? `<div class="meldung warnung">↺ Die Bestellung wurde zur Überarbeitung zurückgewiesen. Menge oder Empfänger anpassen und erneut einreichen.</div>` : ""}
      <div style="margin:1rem 0">${positionenHTML(b)}</div>
      ${eigene && b.status === "revision_required" ? `<section class="karte" style="margin-bottom:1rem"><h2>Positionen anpassen</h2>${b.positionen.map((p, i) => `<div class="feldzeile"><span>${esc(produkt(p.sku).name)} · ${esc(empfText(p.empf))}</span><span><input type="number" min="1" value="${p.menge}" data-feld="rev-menge" data-id="${esc(b.id)}" data-i="${i}" aria-label="Menge"></span></div>`).join("")}</section>` : ""}
      ${verlaufHTML(b)}`;
  }

  // ---------------------------------------------------------------- Genehmigungen
  function seiteGenehmigungen() {
    const offen = meineGenehmigungen();
    const vertretungen = S.vertretungen.filter((v) => v.an === S.rolle && !v.beendet && v.ab <= heute() && v.bis >= heute());
    const erledigt = S.bestellungen.filter((b) => b.schritte.some((s) => s.entscheide.some((e) => e.wer === S.rolle)));
    return `${kopf("Offene Genehmigungen", "Bestellungen, die auf deinen Entscheid warten – direkt oder in Stellvertretung.")}
      ${vertretungen.map((v) => `<div class="meldung info">👥 Du vertrittst heute ${esc(person(v.von).name)} (bis ${datum(v.bis)}).</div>`).join("")}
      ${offen.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Bestellung</th><th>Bestellt von</th><th>Stufe</th><th class="zahl">Total</th><th>Hinweis</th></tr></thead><tbody>${offen.map((b) => { const s = offenerSchritt(b); const als = entscheidenAls(b, s); return `<tr>
        <td><a href="#/genehmigung/${esc(b.id)}"><strong>${esc(b.id)}</strong></a><div class="small muted">${esc(b.bemerkung)}</div></td>
        <td>${esc(person(b.von).name)}<div class="small muted">${esc(einheit(b.einheit).name)}</div></td>
        <td>${s.nr}/${b.schritte.length} · ${esc(schrittName(b, s))}</td><td class="zahl">CHF ${chf(summe(b))}</td>
        <td>${als.fuer ? `<span class="badge neutral">in Vertretung von ${esc(person(als.fuer).name)}</span> ` : ""}${b.punkteUeberschritten ? '<span class="badge warnung">⚠ Punkte überschritten</span>' : ""}</td></tr>`; }).join("")}</tbody></table></div>` : leer("Keine offenen Genehmigungen. ✓")}
      <div class="bereichskopf"><h2>Bereits entschieden</h2></div>
      ${bestellTabelle(erledigt, true)}`;
  }
  function seiteGenehmigung(id) {
    const b = bestellung(id); if (!b) return leer("Bestellung nicht gefunden.");
    const s = offenerSchritt(b); const als = s && entscheidenAls(b, s);
    const entscheid = als ? `<section class="karte entscheid"><h2>Entscheid</h2>
        ${als.fuer ? `<div class="meldung info">Du entscheidest in Vertretung von ${esc(person(als.fuer).name)}. Das bleibt im Verlauf sichtbar.</div>` : ""}
        ${s.zusaetzlich ? '<p class="small">Zusätzliche Stufe: Die Bestellung überschreitet das Punktekonto.</p>' : ""}
        <label class="feld" style="margin-bottom:.75rem">Begründung (Pflicht bei Überarbeitung und Ablehnung)<textarea id="g-kommentar" rows="3" style="width:100%"></textarea></label>
        <p class="fehlertext" id="g-fehler" role="alert"></p>
        <div class="aktionen-zeile"><button class="btn primaer" data-aktion="entscheid" data-wert="approved" data-id="${esc(b.id)}">✓ Genehmigen</button><button class="btn" data-aktion="entscheid" data-wert="revision_required" data-id="${esc(b.id)}">↺ Zur Überarbeitung</button><button class="btn gefahr" data-aktion="entscheid" data-wert="rejected" data-id="${esc(b.id)}">✕ Ablehnen</button></div></section>`
      : `<div class="meldung info">Für diese Bestellung ist kein Entscheid von dir offen.</div>`;
    const konten = []; punkteJeKonto(b.positionen).forEach((p, kid) => { const k = S.konten.find((x) => x.id === kid); const st = kontoStand(k); konten.push(`<div class="feldzeile"><span>${esc(kontoName(k))}</span><span>${pkt(p)} reserviert · frei ${pkt(st.frei)} von ${pkt(st.total)} ${st.frei < 0 ? '<span class="badge warnung">⚠ überschritten</span>' : ""}</span></div>`); });
    return `${kopf(`Bestellung ${esc(b.id)}`, `${esc(person(b.von).name)} · ${esc(einheit(b.einheit).name)} · Kostenstelle ${esc(b.kst)}`)}
      <p>${badge(BESTELLSTATUS[b.status])} ${b.bemerkung ? `<span class="muted">– ${esc(b.bemerkung)}</span>` : ""}</p>
      <div class="spalten breit-links"><div>${positionenHTML(b)}${konten.length ? `<section class="karte" style="margin-top:1rem"><h2>Punktekonten</h2>${konten.join("")}</section>` : ""}</div><div>${entscheid}</div></div>
      <div style="margin-top:1rem">${verlaufHTML(b)}</div>`;
  }
  function seiteVertretungen() {
    const alle = darf("bestellfenster");
    const liste = S.vertretungen.filter((v) => !v.beendet && v.bis >= heute() && (alle || v.von === S.rolle || v.an === S.rolle));
    const genehmigende = D.ROLLEN.filter((r) => r.darf.includes("genehmigen"));
    return `${kopf("Stellvertretungen", "Wer während einer Abwesenheit an deiner Stelle genehmigt. Die Vertretung entscheidet in deinem Namen; das bleibt im Verlauf sichtbar.")}
      <section class="karte" style="margin-bottom:1rem"><h2>Neue Stellvertretung</h2><div class="formzeile">
        <label class="feld">Abwesende Person<select id="v-von">${genehmigende.filter((r) => alle || r.id === S.rolle).map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</select></label>
        <label class="feld">Vertretung<select id="v-an">${genehmigende.filter((r) => r.id !== S.rolle).map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</select></label>
        <label class="feld">Von<input type="date" id="v-ab" value="${heute()}"></label>
        <label class="feld">Bis<input type="date" id="v-bis" value="${heute()}"></label>
        <label class="feld">Grund (freiwillig)<input type="text" id="v-grund"></label>
        <button class="btn primaer" data-aktion="vertretung-neu">Erfassen</button></div><p class="fehlertext" id="v-fehler" role="alert"></p></section>
      ${liste.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Abwesend</th><th>Vertretung</th><th>Zeitraum</th><th>Status</th><th></th></tr></thead><tbody>${liste.map((v) => `<tr><td>${esc(person(v.von).name)}</td><td>${esc(person(v.an).name)}</td><td>${datum(v.ab)} – ${datum(v.bis)}${v.grund ? `<div class="small muted">${esc(v.grund)}</div>` : ""}</td><td>${v.ab <= heute() ? '<span class="badge erfolg">● aktiv</span>' : '<span class="badge neutral">◷ geplant</span>'}</td><td><button class="btn klein" data-aktion="vertretung-ende" data-id="${esc(v.id)}">Beenden</button></td></tr>`).join("")}</tbody></table></div>` : leer("Keine aktuellen oder geplanten Stellvertretungen.")}`;
  }

  // ---------------------------------------------------------------- Bestellfenster
  function seiteFenster() {
    const AKT = { planned: [["open", "Öffnen"]], open: [["closed", "Schliessen"]], closed: [["bundled", "Als gebündelt markieren"]], bundled: [] };
    return `${kopf("Bestellfenster", "Sammelbestellungen: schulweit oder für eine Einheit. Fenster derselben Einheit dürfen sich nicht überschneiden.", `<button class="btn primaer" data-aktion="fenster-neu">＋ Neues Bestellfenster</button>`)}
      <div class="tabelle-wrap"><table><thead><tr><th>Name</th><th>Gilt für</th><th>Zeitraum</th><th class="zahl">Bestellungen</th><th>Status</th><th></th></tr></thead><tbody>${S.fenster.map((f) => `<tr>
        <td><strong>${esc(f.name)}</strong><div class="small muted">Schuljahr ${esc(S.schuljahre.find((s) => s.id === f.schuljahr).label)}</div></td><td>${f.einheit ? esc(einheit(f.einheit).name) : "Schulweit"}</td>
        <td>${datum(f.oeffnet)} – ${datum(f.schliesst)}</td><td class="zahl">${S.bestellungen.filter((b) => b.fenster === f.id).length}</td><td>${badge(FENSTERSTATUS[f.status])}</td>
        <td class="zeilenaktionen">${AKT[f.status].map((a) => `<button class="btn klein" data-aktion="fenster-status" data-id="${esc(f.id)}" data-wert="${a[0]}">${esc(a[1])}</button>`).join("")}</td></tr>`).join("")}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------- Beschaffung
  function seiteBeschaffung() {
    const offen = new Map();
    S.bestellungen.filter((b) => b.status === "approved").forEach((b) => b.positionen.forEach((p, i) => { if (p.inBeschaffung) return; const l = produkt(p.sku).lieferant; if (!offen.has(l)) offen.set(l, []); offen.get(l).push({ b, p, i }); }));
    const gruppen = [...offen.entries()].map(([l, pos]) => `<section class="karte" style="margin-bottom:1rem"><div class="bereichskopf" style="margin-top:0"><h2>${esc(l)}</h2><button class="btn primaer" data-aktion="buendeln" data-lieferant="${esc(l)}">Lieferantenbestellung erstellen (${pos.length} ${pos.length === 1 ? "Position" : "Positionen"})</button></div>
      <div class="tabelle-wrap"><table><thead><tr><th>Bestellung</th><th>Produkt</th><th>Empfänger</th><th class="zahl">Menge</th><th class="zahl">Betrag</th></tr></thead><tbody>${pos.map(({ b, p }) => `<tr><td><a href="#/bestellung/${esc(b.id)}">${esc(b.id)}</a></td><td>${esc(produkt(p.sku).name)}<div class="small muted">L-${esc(p.sku)}</div></td><td>${esc(empfText(p.empf))}</td><td class="zahl">${p.menge}</td><td class="zahl">CHF ${chf(produkt(p.sku).preis * p.menge)}</td></tr>`).join("")}</tbody></table></div></section>`).join("");
    const po = S.lieferantenbestellungen.slice().reverse();
    return `${kopf("Beschaffung", "Genehmigte Positionen je Lieferant bündeln. Der Versand an den Lieferanten erfolgt per Export ausserhalb der Anwendung.")}
      <div class="bereichskopf"><h2>Zu bündeln</h2></div>${gruppen || leer("Keine genehmigten Positionen offen. ✓")}
      <div class="bereichskopf"><h2>Lieferantenbestellungen</h2></div>
      ${po.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Nummer</th><th>Lieferant</th><th>Erstellt</th><th class="zahl">Positionen</th><th class="zahl">Total</th><th>Status</th></tr></thead><tbody>${po.map((x) => `<tr><td><a href="#/lieferantenbestellung/${esc(x.id)}"><strong>${esc(x.id)}</strong></a></td><td>${esc(x.lieferant)}</td><td>${datum(x.erstellt)}</td><td class="zahl">${x.positionen.length}</td><td class="zahl">CHF ${chf(x.positionen.reduce((s, p) => s + produkt(p.sku).preis * p.menge, 0))}</td><td>${badge(POSTATUS[x.status])}</td></tr>`).join("")}</tbody></table></div>` : leer("Noch keine Lieferantenbestellungen.")}`;
  }
  function seiteLieferantenbestellung(id) {
    const x = S.lieferantenbestellungen.find((p) => p.id === id); if (!x) return leer("Lieferantenbestellung nicht gefunden.");
    const akt = [`<button class="btn" data-aktion="export" data-id="${esc(x.id)}">⬇ Export für den Lieferanten (CSV)</button>`];
    if (x.status === "draft") akt.push(`<button class="btn primaer" data-aktion="po-versandt" data-id="${esc(x.id)}">Als versandt markieren</button>`, `<button class="btn gefahr" data-aktion="po-storno" data-id="${esc(x.id)}">Stornieren</button>`);
    if (["sent", "partially_received"].includes(x.status)) akt.push(`<button class="btn primaer" data-aktion="wareneingang" data-id="${esc(x.id)}">📦 Wareneingang erfassen</button>`);
    return `${kopf(`Lieferantenbestellung ${esc(x.id)}`, `${esc(x.lieferant)} · erstellt ${datumZeit(x.erstellt)}${x.versandt ? ` · versandt ${datumZeit(x.versandt)}` : ""}`, akt.join(""))}
      <p>${badge(POSTATUS[x.status])}</p>
      <div class="tabelle-wrap"><table><thead><tr><th>Lieferanten-Nr.</th><th>Produkt</th><th>Bestellung</th><th>Empfänger</th><th class="zahl">Menge</th><th class="zahl">Erhalten</th><th class="zahl">Betrag</th></tr></thead><tbody>${x.positionen.map((p) => { const b = bestellung(p.bestellung); return `<tr><td>L-${esc(p.sku)}</td><td>${esc(produkt(p.sku).name)}${produkt(p.sku).lizenz ? '<div class="small muted">🔑 geht nach dem Eingang in den Lizenzeingang</div>' : ""}</td><td><a href="#/bestellung/${esc(b.id)}">${esc(b.id)}</a></td><td>${esc(empfText(b.positionen[p.pos].empf))}</td><td class="zahl">${p.menge}</td><td class="zahl">${p.erhalten || 0}</td><td class="zahl">CHF ${chf(produkt(p.sku).preis * p.menge)}</td></tr>`; }).join("")}</tbody></table></div>`;
  }

  // ---------------------------------------------------------------- Lizenzen
  function seiteLizenzeingang() {
    const sj = schuljahr();
    return `${kopf("Lizenzeingang", "Gelieferte Lizenzen prüfen und bestätigen: Sammelvertrag je Lieferant und Schuljahr, Kontingent und Zuweisung an die Empfänger der Bestellung.")}
      ${S.eingang.length ? S.eingang.map((e) => { const pr = produkt(e.sku); return `<section class="karte" style="margin-bottom:1rem">
        <h2>${esc(pr.name)}</h2><p class="small muted">${esc(pr.lieferant)} · Bestellung <a href="#/bestellung/${esc(e.bestellung)}">${esc(e.bestellung)}</a> · Lieferantenbestellung <a href="#/lieferantenbestellung/${esc(e.lieferantenbestellung)}">${esc(e.lieferantenbestellung)}</a> · Empfänger aus der Bestellung: <strong>${esc(empfText(e.empf))}</strong></p>
        <div class="formzeile">
          <label class="feld">Lizenzmodell<select id="le-metrik-${esc(e.id)}">${Object.entries(METRIK).map(([k, v]) => `<option value="${k}" ${k === (e.empf.startsWith("class:") ? "per_student" : "per_user") ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
          <label class="feld">Gelieferte Menge<input type="number" min="1" id="le-menge-${esc(e.id)}" value="${e.menge}"></label>
          <label class="feld">Kapazität des Kontingents<input type="number" min="1" id="le-kap-${esc(e.id)}" value="${e.empf.startsWith("class:") ? klasse(e.empf.slice(6)).lernende + 2 : e.menge}"></label>
          <label class="feld">Gültig ab<input type="date" id="le-von-${esc(e.id)}" value="${heute()}"></label>
          <label class="feld">Gültig bis<input type="date" id="le-bis-${esc(e.id)}" value="${sj.bis}"></label>
        </div>
        <label class="checkzeile"><input type="checkbox" id="le-zuw-${esc(e.id)}" checked> Den Empfängern aus der Bestellung zuweisen</label>
        <p class="small muted">Bei Klassen zählt das Kontingent die aktiven Lernenden der Klasse. Erfasst wird im Sammelvertrag ${esc(sj.label)} des Lieferanten.</p>
        <button class="btn primaer" data-aktion="lizenz-bestaetigen" data-id="${esc(e.id)}">✓ Lizenz bestätigen</button></section>`; }).join("") : leer("Keine gelieferten Lizenzen offen. ✓")}`;
  }
  function seiteLizenzen() {
    const vertraege = S.vertraege.map((v) => {
      const pools = S.kontingente.filter((p) => p.vertrag === v.id);
      return `<section class="karte" style="margin-bottom:1rem"><div class="bereichskopf" style="margin-top:0"><h2>${esc(v.id)} · ${esc(v.lieferant)}</h2><span class="small muted">Sammelvertrag ${esc(S.schuljahre.find((s) => s.id === v.schuljahr).label)} · ${datum(v.von)} – ${datum(v.bis)}</span></div>
        ${pools.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Kontingent</th><th>Lizenzmodell</th><th>Belegung</th><th class="zahl">Zuweisungen</th><th>Status</th></tr></thead><tbody>${pools.map((p) => { const n = belegt(p); const z = p.zuweisungen.filter((x) => !x.entzogen).length; return `<tr>
          <td><a href="#/kontingent/${esc(p.id)}"><strong>${esc(produkt(p.sku).name)}</strong></a><div class="small muted">${esc(p.sku)} · gültig bis ${datum(p.bis)}</div></td><td>${esc(METRIK[p.metrik])}</td>
          <td><div class="belegung">${balken(n, p.kapazitaet)}<span class="small">${n} / ${p.kapazitaet}</span></div></td><td class="zahl">${z} ${z === 1 ? "Zuweisung" : "Zuweisungen"}</td>
          <td>${n > p.kapazitaet ? '<span class="badge fehler">⚠ überbelegt</span>' : n === p.kapazitaet ? '<span class="badge warnung">■ voll</span>' : '<span class="badge erfolg">✓ frei</span>'}</td></tr>`; }).join("")}</tbody></table></div>` : '<p class="muted">Noch keine Kontingente.</p>'}</section>`;
    }).join("");
    return `${kopf("Lizenzen", "Verträge, Kontingente und ihre Belegung. Klassen zählen ihre aktiven Lernenden.", `<a class="btn" href="#/lizenzeingang">${ICONS.lizenzeingang.replace("<svg", '<svg width="16" height="16"')} Lizenzeingang (${S.eingang.length})</a>`)}${vertraege || leer("Noch keine Lizenzen erfasst.")}`;
  }
  const maske = (w) => w.replace(/[A-Z0-9]/g, "•");
  function seiteKontingent(id) {
    const p = S.kontingente.find((x) => x.id === id); if (!p) return leer("Kontingent nicht gefunden.");
    const pr = produkt(p.sku); const v = S.vertraege.find((x) => x.id === p.vertrag); const n = belegt(p);
    const aktiv = p.zuweisungen.filter((z) => !z.entzogen);
    const art = E.zuwArt || "class";
    const optionen = art === "class" ? S.klassen.map((k) => [k.id, `Klasse ${k.name} (${k.lernende} Lernende)`]) : art === "unit" ? S.einheiten.filter((e) => !e.inaktiv).map((e) => [e.code, e.name]) : D.PERSONEN.map((x) => [x.id, x.name]);
    return `${kopf(esc(pr.name), `${esc(p.sku)} · ${esc(v.lieferant)} · ${esc(v.id)} · ${esc(METRIK[p.metrik])}`, `<button class="btn" data-aktion="kapazitaet" data-id="${esc(p.id)}">Kapazität ändern</button>`)}
      <div class="karten">
        <div class="karte"><div class="titel">Belegung</div><div class="zahl">${n} / ${p.kapazitaet}</div>${balken(n, p.kapazitaet)}</div>
        <div class="karte"><div class="titel">Gültigkeit</div><div class="zahl klein-zahl">${datum(p.von)} – ${datum(p.bis)}</div></div>
        <div class="karte"><div class="titel">Codes</div><div class="zahl">${p.codes.length}</div><div class="small muted">verschlüsselt gespeichert, jeder Abruf protokolliert</div></div>
      </div>
      ${n > p.kapazitaet ? `<div class="meldung fehler">⚠ Das Kontingent ist überbelegt, z. B. weil eine Klasse gewachsen ist. Kapazität erhöhen oder eine Zuweisung entziehen.</div>` : ""}
      <div class="spalten breit-links"><section class="karte"><h2>Aktuelle Zuweisungen (${aktiv.length})</h2>
        ${aktiv.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Empfänger</th><th>Art</th><th class="zahl">Zählt</th><th>Seit</th><th></th></tr></thead><tbody>${aktiv.map((z) => `<tr><td>${esc(zuweisungText(z))}</td><td>${esc({ person: "Person", class: "Klasse", unit: "Einheit" }[z.typ])}</td><td class="zahl">${belegtVon(p, z)}</td><td>${datum(z.ab)}</td><td><button class="btn klein gefahr" data-aktion="entziehen" data-id="${esc(p.id)}" data-z="${esc(z.id)}">Entziehen</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Keine Zuweisungen.</p>'}
      </section><section class="karte"><h2>Zuweisen</h2>
        <label class="feld">Art<select data-feld="zuw-art"><option value="class" ${art === "class" ? "selected" : ""}>Klasse</option><option value="person" ${art === "person" ? "selected" : ""}>Person</option><option value="unit" ${art === "unit" ? "selected" : ""}>Einheit</option><option disabled>Gerät (folgt mit der Geräteverwaltung)</option></select></label>
        <label class="feld" style="margin-top:.5rem">Empfänger<select id="zuw-id"><option value="">Bitte wählen</option>${optionen.map((o) => `<option value="${esc(o[0])}">${esc(o[1])}</option>`).join("")}</select></label>
        <p class="fehlertext" id="zuw-fehler" role="alert"></p>
        <button class="btn primaer" style="margin-top:.5rem" data-aktion="zuweisen" data-id="${esc(p.id)}">Zuweisen</button></section></div>
      <section class="karte" style="margin-top:1rem"><div class="bereichskopf" style="margin-top:0"><h2>Codes und Schlüssel</h2><button class="btn" data-aktion="code-neu" data-id="${esc(p.id)}">＋ Code hinterlegen</button></div>
        ${p.codes.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Art</th><th>Für</th><th>Wert</th><th>Abrufe</th></tr></thead><tbody>${p.codes.map((c) => `<tr><td>${esc(c.art)}</td><td>${c.fuer === "pool" ? "ganzes Kontingent" : esc(empfText(c.fuer))}</td><td><code>${esc(maske(c.wert))}</code></td><td>${c.abrufe.length ? c.abrufe.slice(-3).reverse().map((a) => `<div class="small">${esc(person(a.wer).name)} · ${datumZeit(a.zeit)}</div>`).join("") : '<span class="small muted">noch nie abgerufen</span>'}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Kein Code hinterlegt (z. B. Anmeldung über das Organisationskonto).</p>'}</section>
`;
  }
  function seiteLizenzenMeine() {
    const kl = meineKlassen(); const zeilen = [];
    S.kontingente.forEach((p) => p.zuweisungen.filter((z) => !z.entzogen).forEach((z) => {
      const meins = (z.typ === "person" && z.bezug === S.rolle) || (z.typ === "class" && kl.has(z.bezug)) || (z.typ === "unit" && z.bezug === ich().einheit);
      if (!meins) return;
      const codes = p.codes.filter((c) => c.fuer === "pool" || c.fuer === `${z.typ}:${z.bezug}`);
      zeilen.push({ p, z, codes });
    }));
    return `${kopf("Meine Lizenzen", "Lizenzen für dich und für Klassen, für die du bestellt hast. Codes erscheinen erst auf Klick; jeder Abruf wird protokolliert.")}
      ${zeilen.length ? `<div class="karten-liste">${zeilen.map(({ p, z, codes }) => `<section class="karte"><h2>${esc(produkt(p.sku).name)}</h2>
        <p class="small muted">${esc(zuweisungText(z))} · ${esc(METRIK[p.metrik])} · gültig bis ${datum(p.bis)}</p>
        ${codes.length ? codes.map((c) => `<div class="feldzeile"><span>${esc(c.art)}</span><span>${E.offen[c.id] ? `<code class="code-offen">${esc(c.wert)}</code> <button class="btn klein" data-aktion="code-kopieren" data-wert="${esc(c.wert)}">Kopieren</button>` : `<code>${esc(maske(c.wert))}</code> <button class="btn klein" data-aktion="code-zeigen" data-id="${esc(p.id)}" data-c="${esc(c.id)}">Code anzeigen</button>`}</span></div>`).join("") : '<p class="small muted">Kein Code hinterlegt – Anmeldung über das Organisationskonto.</p>'}</section>`).join("")}</div>` : leer("Noch keine Lizenzen zugewiesen.")}`;
  }

  // ---------------------------------------------------------------- Punkte
  function kontoZeile(k, mitAktion) {
    const st = kontoStand(k);
    return `<tr><td><strong>${esc(kontoName(k))}</strong></td><td class="zahl">${pkt(k.vergeben)}${st.anpassung ? `<div class="small muted">${st.anpassung > 0 ? "+" : ""}${pkt(st.anpassung)} Anpassung</div>` : ""}</td><td class="zahl">${pkt(st.reserviert)}</td><td class="zahl">${pkt(st.verbraucht)}</td><td class="zahl"><strong>${pkt(st.frei)}</strong></td><td><div class="belegung">${balken(st.reserviert + st.verbraucht, st.total)}</div></td>${mitAktion ? `<td><button class="btn klein" data-aktion="konto-anpassen" data-id="${esc(k.id)}">Anpassen</button></td>` : ""}</tr>`;
  }
  const kontoKopf = (mitAktion) => `<thead><tr><th>Konto</th><th class="zahl">Vergeben</th><th class="zahl">Reserviert</th><th class="zahl">Verbraucht</th><th class="zahl">Verfügbar</th><th>Nutzung</th>${mitAktion ? "<th></th>" : ""}</tr></thead>`;
  function seitePunkteMeine() {
    const k = meineKonten(); const ids = k.map((x) => x.id);
    const b = S.buchungen.filter((x) => ids.includes(x.konto)).slice().sort((a, c) => c.zeit.localeCompare(a.zeit));
    return `${kopf("Meine Punkte", `Eigenes Konto und Konten deiner Klassen im Schuljahr ${esc(schuljahr().label)}. Nicht genutzte Punkte verfallen am Ende des Schuljahres.`)}
      ${k.length ? `<div class="tabelle-wrap"><table>${kontoKopf(false)}<tbody>${k.map((x) => kontoZeile(x, false)).join("")}</tbody></table></div>` : leer("Für dich und deine Klassen sind in diesem Schuljahr noch keine Punkte vergeben.")}
      <div class="bereichskopf"><h2>Buchungen</h2></div>
      ${b.length ? `<div class="tabelle-wrap"><table><thead><tr><th>Datum</th><th>Konto</th><th>Art</th><th>Bestellung</th><th class="zahl">Punkte</th></tr></thead><tbody>${b.map((x) => `<tr><td>${datumZeit(x.zeit)}</td><td>${esc(kontoName(S.konten.find((k2) => k2.id === x.konto)))}</td><td>${esc(BUCHUNGSART[x.art])}${x.aufgeloest ? ' <span class="small muted">(aufgelöst)</span>' : ""}${x.text ? `<div class="small muted">${esc(x.text)}</div>` : ""}</td><td>${x.bestellung ? `<a href="#/bestellung/${esc(x.bestellung)}">${esc(x.bestellung)}</a>` : "–"}</td><td class="zahl">${x.art === "release" || (x.art === "adjustment" && x.punkte > 0) ? "+" : "−"}${pkt(Math.abs(x.punkte))}</td></tr>`).join("")}</tbody></table></div>` : leer("Keine Buchungen.")}`;
  }
  function seitePunktekonten() {
    const reiter = [["class", "Klassen"], ["person", "Mitarbeitende"], ["org_unit", "Fachbereiche und Fachschaften"]];
    const liste = S.konten.filter((k) => k.art === E.reiter);
    return `${kopf("Punktekonten", "Punkte je Schuljahr vergeben. Die erste Vergabe bleibt; spätere Änderungen werden als Anpassung mit Begründung gebucht. Nicht genutzte Punkte verfallen.")}
      <div class="formzeile"><label class="feld">Schuljahr<select><option>${esc(schuljahr().label)}</option></select></label></div>
      <div class="reiter" role="tablist">${reiter.map((r) => `<button role="tab" aria-selected="${E.reiter === r[0]}" data-aktion="reiter" data-wert="${r[0]}">${esc(r[1])}</button>`).join("")}</div>
      ${liste.length ? `<div class="tabelle-wrap"><table>${kontoKopf(true)}<tbody>${liste.map((k) => kontoZeile(k, true)).join("")}</tbody></table></div>` : leer("Keine Konten in dieser Ansicht.")}`;
  }

  // ---------------------------------------------------------------- Verwaltung: Abläufe, Organisation, Personen
  function seiteAblaeufe() {
    return `${kopf("Genehmigungsabläufe", "Welche Bestellungen wer genehmigt. Änderungen gelten sofort für neu eingereichte Bestellungen; laufende behalten ihre Version.")}
      <div class="meldung info">Reihenfolge: Die spezifischste Regel gewinnt (Einheit vor übergeordneter, Produkttyp vor «alle»), dann die Priorität. Überschreitet eine Bestellung ein Punktekonto, kommt automatisch eine zusätzliche Stufe bei der Schulleitung dazu.</div>
      ${S.ablaeufe.map((a) => `<section class="karte" style="margin-bottom:1rem"><div class="bereichskopf" style="margin-top:0"><h2>${esc(a.name)} <span class="small muted">Version ${a.version}</span></h2>
        <span class="aktionen-zeile">${a.aktiv ? '<span class="badge erfolg">● aktiv</span>' : '<span class="badge neutral">○ inaktiv</span>'}<button class="btn klein" data-aktion="ablauf-bearbeiten" data-id="${esc(a.id)}">Bearbeiten</button><button class="btn klein" data-aktion="ablauf-aktiv" data-id="${esc(a.id)}">${a.aktiv ? "Deaktivieren" : "Aktivieren"}</button></span></div>
        <p class="small">Regel: Betrag CHF ${chf(a.min)} ${a.max == null ? "und mehr" : `bis CHF ${chf(a.max)}`} · alle Einheiten · alle Produkttypen</p>
        <ol class="stufen">${a.schritte.map((s) => `<li><strong>${s.art === "leitung" ? "Leitung der kostentragenden Einheit" : esc(s.rolle)}</strong><span class="small muted"> · ${s.modus === "all" ? "alle müssen zustimmen" : "eine Person genügt"} · Erinnerung nach ${s.erinnerung} Tagen</span></li>`).join("")}</ol></section>`).join("")}`;
  }
  function seiteOrganisation() {
    const zweig = (eltern) => {
      const k = S.einheiten.filter((e) => e.eltern === eltern); if (!k.length) return "";
      return `<ul class="baum">${k.map((e) => `<li><div class="baum-zeile${e.inaktiv ? " inaktiv" : ""}"><span><strong>${esc(e.name)}</strong> <span class="badge neutral">${esc(EINHEITTYP[e.typ])}</span>${e.kosten ? ` <span class="badge violett" title="Kostentragende Einheit">💰 ${esc(e.kst)}</span>` : ""}${e.inaktiv ? ' <span class="badge neutral">○ inaktiv</span>' : ""}</span>
        <span class="small muted">${e.leitung ? "Leitung: " + esc(person(e.leitung).name) : ""}</span>${e.typ !== "school" ? `<button class="btn klein" data-aktion="einheit-aktiv" data-id="${esc(e.code)}">${e.inaktiv ? "Aktivieren" : "Deaktivieren"}</button>` : "<span></span>"}</div>${zweig(e.code)}</li>`).join("")}</ul>`;
    };
    return `${kopf("Organisation", "Einheiten der Schule und Schuljahre pflegen. Einheiten werden deaktiviert, nie gelöscht.")}
      <div class="spalten breit-links"><section class="karte"><h2>Einheiten</h2>${zweig(null)}</section>
      <div><section class="karte" style="margin-bottom:1rem"><h2>Schuljahre</h2>${S.schuljahre.map((s) => `<div class="feldzeile"><span><strong>${esc(s.label)}</strong><br><span class="small muted">${datum(s.von)} – ${datum(s.bis)}</span></span><span>${s.status === "laufend" ? '<span class="badge erfolg">● laufend</span>' : s.status === "geplant" ? '<span class="badge neutral">◷ geplant</span>' : '<span class="badge neutral">✓ abgeschlossen</span>'}</span></div>`).join("")}</section>
      <section class="karte"><h2>Klassen ${esc(schuljahr().label)} · Schulhaus Nord</h2><div class="tabelle-wrap"><table><thead><tr><th>Klasse</th><th>Stufe</th><th class="zahl">Lernende</th><th>Klassenlehrperson</th></tr></thead><tbody>${S.klassen.map((k) => `<tr><td>${esc(k.name)}</td><td>${k.stufe}</td><td class="zahl">${k.lernende}</td><td>${esc(person(k.klp).name)}</td></tr>`).join("")}</tbody></table></div></section></div></div>`;
  }
  function seitePersonen() {
    const im = S.import;
    const art = (a) => (a === "unverändert" ? ["neutral", "=", a] : a === "neu" ? ["erfolg", "＋", a] : a.startsWith("fehlt") ? ["warnung", "⚠", a] : ["info", "✎", a]);
    return `${kopf("Personenimport", "Personen und Klassen aus einer Liste in einen Zwischenstand lesen, prüfen und erst dann übernehmen. Fehlende Personen werden nur nach Bestätigung deaktiviert. Lernende haben kein Login.")}
      <section class="karte" style="margin-bottom:1rem"><div class="formzeile"><label class="feld">Datei<input type="file" disabled title="Im Prototyp nicht aktiv"></label><label class="feld">Schuljahr<select><option>${esc(schuljahr().label)}</option></select></label><button class="btn" disabled>Einlesen</button></div>
        <p class="small muted">Vorlage mit den Spalten Art, Name, Klasse, externe Referenz. Passwort-, Telefon- und Login-Spalten werden nie übernommen. Daten von Lernenden bleiben auf Name, Klasse und externe Referenz beschränkt.</p></section>
      <section class="karte"><div class="bereichskopf" style="margin-top:0"><h2>Zwischenstand: ${esc(im.datei)}</h2><span class="small muted">${esc(im.format)} · gelesen ${datumZeit(im.gelesen)}</span></div>
        ${im.uebernommen ? `<div class="meldung info">✓ Übernommen am ${datumZeit(im.uebernommen)}. Klassengrössen und damit die Belegung der Lizenzkontingente sind nachgeführt.</div>` : ""}
        <div class="tabelle-wrap"><table><thead><tr><th>Art</th><th>Name</th><th>Klasse</th><th>Änderung</th>${im.uebernommen ? "" : "<th>Übernehmen</th>"}</tr></thead><tbody>${im.zeilen.map((z, i) => `<tr><td>${esc(z.art)}</td><td>${esc(z.name)}</td><td>${esc(z.klasse)}</td><td>${badge(art(z.aenderung))}</td>${im.uebernommen ? "" : `<td>${z.aenderung === "unverändert" ? "–" : `<input type="checkbox" data-feld="import-wahl" data-i="${i}" ${z.wahl !== false && !z.aenderung.startsWith("fehlt") ? "checked" : ""} aria-label="${esc(z.name)} übernehmen">${z.aenderung.startsWith("fehlt") ? ' <span class="small muted">deaktivieren</span>' : ""}`}</td>`}</tr>`).join("")}</tbody></table></div>
        ${im.uebernommen ? "" : `<div class="aktionen-zeile" style="margin-top:.75rem"><button class="btn primaer" data-aktion="import-uebernehmen">Ausgewählte übernehmen</button></div>`}</section>`;
  }

  // ---------------------------------------------------------------- Aktionen
  function aktion(a, el) {
    const id = el.dataset.id;
    switch (a) {
      case "thema": { const d = document.documentElement.classList.toggle("dark"); try { localStorage.setItem("eduksx-thema", d ? "dunkel" : "hell"); } catch (e) { /* */ } render(); break; }
      case "zuruecksetzen": frage("Testdaten neu laden?", "Alle Bestellungen, Entscheide, Lizenzen und Einstellungen in diesem Prototyp werden auf den Ausgangsstand gesetzt.", "Neu laden", () => { S = neuerZustand(); E.offen = {}; speichern(); location.hash = "#/uebersicht"; }, true); break;
      case "dlg-abbrechen": E.dialog = null; render(); break;
      case "in-korb": {
        const p = produkt(el.dataset.sku); const f = p.nurFenster ? offeneFenster()[0] : null;
        const k = korb(f ? f.id : null); const da = k.find((x) => x.sku === p.sku && x.empf === "person:" + S.rolle);
        if (da) da.menge += 1; else k.push({ sku: p.sku, menge: 1, empf: "person:" + S.rolle });
        speichern(); toast(`«${p.name}» liegt im Warenkorb${f ? ` (${f.name})` : ""}. Menge und Empfänger passt du dort an.`); render(); break;
      }
      case "korb-weg": { const [, fid] = route(); korb(fid).splice(Number(el.dataset.i), 1); speichern(); render(); break; }
      case "einreichen": {
        const fid = el.dataset.fenster || null; const k = korb(fid);
        const b = einreichen(k, { einheit: document.getElementById("f-einheit").value, kst: document.getElementById("f-kst").value, bemerkung: document.getElementById("f-bemerkung").value.trim() }, fid);
        S.warenkorb[korbSchluessel(fid)] = []; speichern();
        toast(`Bestellung ${b.id} eingereicht – wartet auf ${genehmigende(b, b.schritte[0]).map((x) => person(x).name).join(", ")}.`);
        location.hash = `#/bestellung/${b.id}`; break;
      }
      case "zurueckziehen": frage("Bestellung zurückziehen?", "Die Genehmigung wird abgebrochen und die reservierten Punkte werden freigegeben. Danach kannst du die Bestellung anpassen und erneut einreichen.", "Zurückziehen", () => { const b = bestellung(id); b.status = "draft"; b.schritte.forEach((s) => { if (["open", "waiting"].includes(s.status)) s.status = "skipped"; }); freigeben(b, "Zurückgezogen"); speichern(); }); break;
      case "erneut": { const b = bestellung(id); starten(b); speichern(); toast(`Bestellung ${b.id} erneut eingereicht.`); render(); break; }
      case "stornieren": frage("Bestellung stornieren?", "Die Bestellung wird storniert; reservierte Punkte werden freigegeben. Das lässt sich nicht rückgängig machen.", "Stornieren", () => { const b = bestellung(id); b.status = "cancelled"; freigeben(b, "Storniert"); speichern(); }, true); break;
      case "abschliessen": { const b = bestellung(id); b.status = "completed"; speichern(); toast("Erhalt bestätigt – Bestellung abgeschlossen."); render(); break; }
      case "entscheid": {
        const b = bestellung(id); const wert = el.dataset.wert; const kom = document.getElementById("g-kommentar").value.trim();
        if (wert !== "approved" && !kom) { document.getElementById("g-fehler").textContent = "Bitte begründe den Entscheid."; document.getElementById("g-kommentar").focus(); return; }
        entscheiden(b, wert, kom); speichern();
        const naechste = offenerSchritt(b);
        toast(wert === "approved" ? (naechste ? `Genehmigt – weiter an ${genehmigende(b, naechste).map((x) => person(x).name).join(", ")}.` : `Genehmigt – ${b.id} geht in die Beschaffung.`) : `Entscheid gespeichert: ${ENTSCHEID[wert]}.`);
        location.hash = "#/genehmigungen"; break;
      }
      case "vertretung-neu": {
        const v = { id: uid("d"), von: document.getElementById("v-von").value, an: document.getElementById("v-an").value, ab: document.getElementById("v-ab").value, bis: document.getElementById("v-bis").value, grund: document.getElementById("v-grund").value.trim() };
        const fehler = document.getElementById("v-fehler");
        if (v.von === v.an) { fehler.textContent = "Die Vertretung muss eine andere Person sein."; return; }
        if (!v.ab || !v.bis || v.bis < v.ab) { fehler.textContent = "Bitte einen gültigen Zeitraum angeben."; return; }
        if (S.vertretungen.some((x) => !x.beendet && x.von === v.von && x.ab <= v.bis && x.bis >= v.ab)) { fehler.textContent = "Für diesen Zeitraum ist bereits eine Stellvertretung erfasst."; return; }
        S.vertretungen.push(v); speichern(); toast("Stellvertretung erfasst."); render(); break;
      }
      case "vertretung-ende": { const v = S.vertretungen.find((x) => x.id === id); v.beendet = true; speichern(); render(); break; }
      case "fenster-status": { const f = S.fenster.find((x) => x.id === id); f.status = el.dataset.wert; speichern(); render(); break; }
      case "fenster-neu": dialog("Neues Bestellfenster", `<div class="formzeile"><label class="feld" style="flex:1">Name<input type="text" name="name" required value="Lehrmittel Sommer (Demo)"></label></div>
          <div class="formzeile"><label class="feld">Gilt für<select name="einheit"><option value="">Schulweit</option>${S.einheiten.filter((e) => e.kosten).map((e) => `<option value="${e.code}">${esc(e.name)}</option>`).join("")}</select></label>
          <label class="feld">Öffnet<input type="date" name="oeffnet" required value="2027-05-03"></label><label class="feld">Schliesst<input type="date" name="schliesst" required value="2027-05-28"></label></div>`, "Anlegen", (f) => {
          if (f.schliesst <= f.oeffnet) return "Das Fenster muss nach dem Öffnen schliessen.";
          const ueber = S.fenster.find((x) => (x.einheit || "") === f.einheit && x.oeffnet < f.schliesst && x.schliesst > f.oeffnet);
          if (ueber) return `Überschneidet sich mit «${ueber.name}».`;
          S.fenster.push({ id: uid("f"), name: f.name, einheit: f.einheit || null, schuljahr: schuljahr().id, oeffnet: f.oeffnet, schliesst: f.schliesst, status: "planned" });
        }); break;
      case "buendeln": {
        const l = el.dataset.lieferant; const nr = `L-2026-${String(S.nr.lieferant++).padStart(4, "0")}`;
        const po = { id: nr, lieferant: l, status: "draft", erstellt: jetzt(), positionen: [] };
        S.bestellungen.filter((b) => b.status === "approved").forEach((b) => b.positionen.forEach((p, i) => { if (produkt(p.sku).lieferant === l && !p.inBeschaffung) po.positionen.push({ bestellung: b.id, pos: i, sku: p.sku, menge: p.menge, erhalten: 0 }); }));
        po.positionen.forEach((x) => { bestellung(x.bestellung).positionen[x.pos].inBeschaffung = true; });
        new Set(po.positionen.map((x) => x.bestellung)).forEach((bid) => { const b = bestellung(bid); if (b.positionen.every((x) => x.inBeschaffung)) b.status = "in_procurement"; });
        S.lieferantenbestellungen.push(po); speichern(); location.hash = `#/lieferantenbestellung/${nr}`; break;
      }
      case "export": {
        const x = S.lieferantenbestellungen.find((p) => p.id === id);
        const zeilen = [["Lieferanten-Nr.", "Produkt", "Menge", "Preis CHF", "Bestellung"]].concat(x.positionen.map((p) => ["L-" + p.sku, produkt(p.sku).name, p.menge, produkt(p.sku).preis.toFixed(2), p.bestellung]));
        const csv = "﻿" + zeilen.map((z) => z.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
        const a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a2.download = `${x.id}.csv`; a2.click(); setTimeout(() => URL.revokeObjectURL(a2.href), 1000);
        toast(`Export ${x.id}.csv erstellt (Testdaten).`); break;
      }
      case "po-versandt": { const x = S.lieferantenbestellungen.find((p) => p.id === id); x.status = "sent"; x.versandt = jetzt(); new Set(x.positionen.map((p) => p.bestellung)).forEach((bid) => { bestellung(bid).status = "ordered"; }); speichern(); toast("Als versandt markiert – die Bestellungen stehen auf «Bestellt»."); render(); break; }
      case "po-storno": frage("Lieferantenbestellung stornieren?", "Die Positionen gehen zurück in «Zu bündeln».", "Stornieren", () => { const x = S.lieferantenbestellungen.find((p) => p.id === id); x.status = "cancelled"; x.positionen.forEach((p) => { const b = bestellung(p.bestellung); b.positionen[p.pos].inBeschaffung = false; b.status = "approved"; }); speichern(); }, true); break;
      case "wareneingang": {
        const x = S.lieferantenbestellungen.find((p) => p.id === id);
        dialog(`Wareneingang ${x.id}`, `<p class="small muted">Erhaltene Mengen erfassen. Lizenzprodukte gehen danach in den Lizenzeingang.</p>${x.positionen.map((p, i) => `<div class="feldzeile"><span>${esc(produkt(p.sku).name)}<br><span class="small muted">${esc(p.bestellung)} · bestellt ${p.menge}, erhalten ${p.erhalten || 0}</span></span><span><input type="number" name="m${i}" min="0" max="${p.menge - (p.erhalten || 0)}" value="${p.menge - (p.erhalten || 0)}" aria-label="Jetzt erhalten"></span></div>`).join("")}`, "Eingang buchen", (f) => {
          x.positionen.forEach((p, i) => {
            const neu = Math.max(0, Math.min(p.menge - (p.erhalten || 0), Number(f["m" + i]) || 0)); if (!neu) return;
            p.erhalten = (p.erhalten || 0) + neu; const b = bestellung(p.bestellung); const bp = b.positionen[p.pos]; bp.geliefert = (bp.geliefert || 0) + neu;
            if (produkt(p.sku).lizenz) S.eingang.push({ id: uid("E"), lieferantenbestellung: x.id, bestellung: b.id, sku: p.sku, menge: neu, empf: bp.empf });
          });
          x.status = x.positionen.every((p) => p.erhalten >= p.menge) ? "received" : "partially_received";
          new Set(x.positionen.map((p) => p.bestellung)).forEach((bid) => { const b = bestellung(bid); const voll = b.positionen.every((p) => (p.geliefert || 0) >= p.menge); const teil = b.positionen.some((p) => p.geliefert); if (voll) { b.status = "delivered"; verbrauchen(b); } else if (teil) b.status = "partially_delivered"; });
          toast("Wareneingang gebucht.");
        }); break;
      }
      case "lizenz-bestaetigen": {
        const e = S.eingang.find((x) => x.id === id); const pr = produkt(e.sku); const sj = schuljahr();
        let v = S.vertraege.find((x) => x.lieferant === pr.lieferant && x.schuljahr === sj.id);
        if (!v) { v = { id: `V-2026-${String(S.nr.vertrag++).padStart(2, "0")}`, lieferant: pr.lieferant, schuljahr: sj.id, von: sj.von, bis: sj.bis }; S.vertraege.push(v); }
        const wert = (n) => document.getElementById(`le-${n}-${id}`);
        let p = S.kontingente.find((x) => x.vertrag === v.id && x.sku === e.sku);
        const kap = Number(wert("kap").value) || e.menge;
        if (p) p.kapazitaet += kap; else { p = { id: `K-${String(S.nr.kontingent++).padStart(2, "0")}`, vertrag: v.id, sku: e.sku, metrik: wert("metrik").value, kapazitaet: kap, von: wert("von").value, bis: wert("bis").value, zuweisungen: [], codes: [] }; S.kontingente.push(p); }
        if (wert("zuw").checked) { const [t, b] = e.empf.split(":"); p.zuweisungen.push({ id: uid("z"), typ: t, bezug: b, ab: heute() }); }
        S.eingang = S.eingang.filter((x) => x.id !== id); speichern(); toast(`Lizenz bestätigt – Kontingent ${p.id} im Vertrag ${v.id}.`); location.hash = `#/kontingent/${p.id}`; break;
      }
      case "zuweisen": {
        const p = S.kontingente.find((x) => x.id === id); const wert = document.getElementById("zuw-id").value; const art = E.zuwArt || "class";
        if (!wert) { document.getElementById("zuw-fehler").textContent = "Bitte einen Empfänger wählen."; return; }
        if (p.zuweisungen.some((z) => !z.entzogen && z.typ === art && z.bezug === wert)) { document.getElementById("zuw-fehler").textContent = "Ist bereits zugewiesen."; return; }
        p.zuweisungen.push({ id: uid("z"), typ: art, bezug: wert, ab: heute() }); speichern();
        toast(belegt(p) > p.kapazitaet ? "Zugewiesen – Achtung: Kontingent jetzt überbelegt." : "Zugewiesen."); render(); break;
      }
      case "entziehen": frage("Zuweisung entziehen?", "Die Lizenz steht danach wieder im Kontingent zur Verfügung. Der Verlauf bleibt erhalten.", "Entziehen", () => { const p = S.kontingente.find((x) => x.id === id); p.zuweisungen.find((z) => z.id === el.dataset.z).entzogen = heute(); speichern(); }, true); break;
      case "kapazitaet": { const p = S.kontingente.find((x) => x.id === id); dialog("Kapazität ändern", `<label class="feld">Kapazität des Kontingents<input type="number" name="kap" min="1" value="${p.kapazitaet}"></label><p class="small muted">Aktuell belegt: ${belegt(p)}</p>`, "Speichern", (f) => { const k = Number(f.kap); if (!(k > 0)) return "Bitte eine Zahl grösser als 0."; p.kapazitaet = k; }); break; }
      case "code-neu": { const p = S.kontingente.find((x) => x.id === id); dialog("Code hinterlegen", `<div class="formzeile"><label class="feld">Art<select name="art"><option>Klassencode</option><option>Lizenzschlüssel</option><option>Schullizenz</option></select></label>
          <label class="feld">Für<select name="fuer"><option value="pool">ganzes Kontingent</option>${p.zuweisungen.filter((z) => !z.entzogen).map((z) => `<option value="${z.typ}:${esc(z.bezug)}">${esc(zuweisungText(z))}</option>`).join("")}</select></label></div>
          <label class="feld">Wert<input type="text" name="wert" required autocomplete="off" value="DEMO-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}"></label><p class="small muted">Wird verschlüsselt gespeichert; angezeigt nur auf Klick, jeder Abruf wird protokolliert.</p>`, "Hinterlegen", (f) => { if (!f.wert.trim()) return "Bitte einen Wert eingeben."; p.codes.push({ id: uid("c"), fuer: f.fuer, art: f.art, wert: f.wert.trim(), abrufe: [] }); }); break; }
      case "code-zeigen": { const p = S.kontingente.find((x) => x.id === id); const c = p.codes.find((x) => x.id === el.dataset.c); c.abrufe.push({ wer: S.rolle, zeit: jetzt() }); E.offen[c.id] = true; speichern(); toast("Code angezeigt – der Abruf wurde protokolliert."); render(); break; }
      case "code-kopieren": { try { navigator.clipboard.writeText(el.dataset.wert); toast("Code kopiert."); } catch (e) { toast("Kopieren nicht möglich."); } break; }
      case "reiter": E.reiter = el.dataset.wert; render(); break;
      case "konto-anpassen": { const k = S.konten.find((x) => x.id === id); const st = kontoStand(k); dialog(`Punkte anpassen: ${kontoName(k)}`, `<p class="small muted">Vergeben ${pkt(k.vergeben)}, verfügbar ${pkt(st.frei)}. Die Anpassung wird mit Begründung gebucht.</p><div class="formzeile"><label class="feld">Punkte (+/−)<input type="number" name="punkte" step="1" value="20"></label><label class="feld" style="flex:1">Begründung<input type="text" name="text" required></label></div>`, "Buchen", (f) => { const n = Number(f.punkte); if (!n) return "Bitte eine Zahl ungleich 0."; if (!f.text.trim()) return "Bitte eine Begründung angeben."; S.buchungen.push({ konto: k.id, art: "adjustment", punkte: n, zeit: jetzt(), text: f.text.trim() }); }); break; }
      case "ablauf-aktiv": { const a2 = S.ablaeufe.find((x) => x.id === id); a2.aktiv = !a2.aktiv; speichern(); render(); break; }
      case "ablauf-bearbeiten": { const a2 = S.ablaeufe.find((x) => x.id === id); dialog(`${a2.name} bearbeiten`, `<div class="formzeile"><label class="feld">Betrag ab CHF<input type="number" name="min" step="0.01" value="${a2.min}"></label><label class="feld">bis CHF (leer = ohne Grenze)<input type="number" name="max" step="0.01" value="${a2.max == null ? "" : a2.max}"></label><label class="feld">Erinnerung nach Tagen<input type="number" name="erinnerung" min="1" value="${a2.schritte[0].erinnerung}"></label></div><p class="small muted">Gespeichert wird eine neue Version (${a2.version + 1}). Laufende Bestellungen behalten ihre Version.</p>`, "Neue Version speichern", (f) => { a2.min = Number(f.min) || 0; a2.max = f.max === "" ? null : Number(f.max); a2.schritte.forEach((s) => { s.erinnerung = Number(f.erinnerung) || 3; }); a2.version += 1; }); break; }
      case "einheit-aktiv": { const e = einheit(id); e.inaktiv = !e.inaktiv; speichern(); render(); break; }
      case "produkt-status": { const p = produkt(el.dataset.sku); p.status = p.status === "active" ? "discontinued" : "active"; if (p.status === "active" && p.preis == null) p.preis = 0; speichern(); render(); break; }
      case "produkt-neu": dialog("Neues Produkt", `<div class="formzeile"><label class="feld" style="flex:1">Name<input type="text" name="name" required></label><label class="feld">SKU<input type="text" name="sku" required value="DEMO-NEU-${S.produkte.length + 1}"></label></div>
          <div class="formzeile"><label class="feld">Produkttyp<select name="typ">${Object.entries(D.TYPEN).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></label><label class="feld">Kategorie<select name="kat">${D.KATEGORIEN.map((k) => `<option>${esc(k)}</option>`).join("")}</select></label><label class="feld">Lieferant<select name="lieferant">${D.LIEFERANTEN.map((k) => `<option>${esc(k)}</option>`).join("")}</select></label></div>
          <div class="formzeile"><label class="feld">Preis CHF<input type="number" name="preis" step="0.05" min="0" value="10"></label><label class="feld">Punkte<input type="number" name="punkte" step="0.5" min="0"></label><label class="checkzeile"><input type="checkbox" name="lizenz"> Lizenz verwalten</label></div>`, "Anlegen", (f) => {
          if (!f.name.trim()) return "Bitte einen Namen eingeben."; if (S.produkte.some((p) => p.sku === f.sku)) return "Diese SKU gibt es schon.";
          S.produkte.push({ sku: f.sku.trim(), name: f.name.trim(), typ: f.typ, kat: f.kat, verlag: f.lieferant, lieferant: f.lieferant, preis: Number(f.preis) || 0, punkte: f.punkte === "" ? null : Number(f.punkte), status: "active", bestellbar: true, lizenz: !!f.lizenz, nurFenster: false });
        }); break;
      case "import-uebernehmen": {
        const im = S.import; const delta = { "1b": 0, "2a": 0, "2b": 0, "3a": 0 };
        im.zeilen.forEach((z) => {
          if (z.aenderung === "unverändert" || z.wahl === false || (z.aenderung.startsWith("fehlt") && !z.wahl)) return;
          if (z.art === "Lernende" && z.aenderung === "neu") delta[z.klasse] = (delta[z.klasse] || 0) + 1;
          if (z.art === "Lernende" && z.aenderung.startsWith("Klasse")) { delta[z.klasse] = (delta[z.klasse] || 0) + 1; const alt = (z.aenderung.match(/vorher (\w+)/) || [])[1]; if (alt) delta[alt] = (delta[alt] || 0) - 1; }
          if (z.art === "Lernende" && z.aenderung.startsWith("fehlt")) delta[z.klasse] = (delta[z.klasse] || 0) - 1;
          if (z.art === "Klasse" && z.aenderung === "neu" && !klasse(z.klasse)) S.klassen.push({ id: z.klasse, name: z.klasse, stufe: Number(z.klasse[0]), lernende: 0, klp: "lm" });
        });
        Object.entries(delta).forEach(([k, d]) => { const c = klasse(k); if (c) c.lernende = Math.max(0, c.lernende + d); });
        im.uebernommen = jetzt(); speichern(); toast("Import übernommen – Klassen und Belegung nachgeführt."); render(); break;
      }
    }
  }

  // ---------------------------------------------------------------- Ereignisse
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-aktion]"); if (!el) return;
    ev.preventDefault(); aktion(el.dataset.aktion, el);
  });
  document.addEventListener("submit", (ev) => {
    if (ev.target.id !== "dlg-form") return; ev.preventDefault();
    const f = {}; new FormData(ev.target).forEach((v, k) => { f[k] = v; });
    const fehler = dialogAktion ? dialogAktion(f) : null;
    if (typeof fehler === "string") { document.getElementById("dlg-fehler").textContent = fehler; return; }
    E.dialog = null; dialogAktion = null; speichern(); render();
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target; const feld = el.dataset && el.dataset.feld; if (!feld) return;
    if (feld === "suche") { E.suche = el.value; const pos = el.selectionStart; render(); const neu = document.querySelector('[data-feld="suche"]'); if (neu) { neu.focus(); neu.setSelectionRange(pos, pos); } }
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target; const feld = el.dataset && el.dataset.feld; if (!feld) return;
    const [, fid] = route();
    switch (feld) {
      case "rolle": S.rolle = el.value; E.offen = {}; speichern(); toast(`Angemeldet als ${ich().name}.`); location.hash = "#/uebersicht"; render(); break;
      case "kat": E.kat = el.value; render(); break;
      case "typ": E.typ = el.value; render(); break;
      case "sort": E.sort = el.value; render(); break;
      case "korb-menge": { const n = Math.max(1, Math.round(Number(el.value) || 1)); korb(fid)[Number(el.dataset.i)].menge = n; speichern(); render(); break; }
      case "korb-empf": korb(fid)[Number(el.dataset.i)].empf = el.value; speichern(); render(); break;
      case "rev-menge": { const b = bestellung(el.dataset.id); b.positionen[Number(el.dataset.i)].menge = Math.max(1, Math.round(Number(el.value) || 1)); speichern(); render(); break; }
      case "zuw-art": E.zuwArt = el.value; render(); break;
      case "import-wahl": S.import.zeilen[Number(el.dataset.i)].wahl = el.checked; speichern(); break;
    }
  });

  // ---------------------------------------------------------------- Navigation
  function route() { const h = (location.hash || "#/uebersicht").slice(2).split("/"); return [h[0] || "uebersicht", h[1] ? decodeURIComponent(h[1]) : null]; }
  const SEITEN = {
    uebersicht: [null, seiteUebersicht], katalog: [null, seiteKatalog], warenkorb: ["bestellen", seiteWarenkorb], bestellungen: ["bestellen", seiteBestellungen],
    bestellung: [null, seiteBestellung], lizenzenMeine: ["bestellen", seiteLizenzenMeine], punkteMeine: ["bestellen", seitePunkteMeine],
    genehmigungen: ["genehmigen", seiteGenehmigungen], genehmigung: ["genehmigen", seiteGenehmigung], stellvertretungen: ["vertretungen", seiteVertretungen],
    bestellfenster: ["bestellfenster", seiteFenster], beschaffung: ["beschaffung", seiteBeschaffung], lieferantenbestellung: ["beschaffung", seiteLieferantenbestellung],
    lizenzeingang: ["lizenzen", seiteLizenzeingang], lizenzen: ["lizenzen", seiteLizenzen], kontingent: ["lizenzen", seiteKontingent],
    punktekonten: ["punktekonten", seitePunktekonten], ablaeufe: ["ablaeufe", seiteAblaeufe], organisation: ["organisation", seiteOrganisation], personen: ["personen", seitePersonen],
    personenimport: ["personen", seitePersonen],
  };
  function render() {
    const [s, a] = route();
    let seite = SEITEN[s] ? s : "uebersicht"; let inhalt;
    const [recht, fn] = SEITEN[seite];
    if (recht && !darf(recht)) inhalt = `${kopf("Kein Zugriff", "")}<div class="meldung warnung">⚠ Die Rolle «${esc(ich().funktion)}» hat keinen Zugriff auf diese Seite. Oben rechts eine andere Rolle wählen.</div><a class="btn" href="#/uebersicht">Zur Übersicht</a>`;
    else inhalt = fn(a);
    if (seite === "personenimport") seite = "personen";
    const fokus = document.activeElement && document.activeElement.id;
    document.getElementById("app").innerHTML = rahmen(seite, inhalt);
    document.title = "EduKSX-Licence (Prototyp)";
    const dlg = document.getElementById("dlg");
    if (dlg) { dlg.showModal(); dlg.addEventListener("cancel", (e) => { e.preventDefault(); E.dialog = null; render(); }); const f = dlg.querySelector("input:not([type=checkbox]), select, textarea"); if (f) f.focus(); }
    else if (fokus) { const f = document.getElementById(fokus); if (f) f.focus(); }
  }
  window.addEventListener("hashchange", () => { E.dialog = null; E.zuwArt = null; render(); window.scrollTo(0, 0); const m = document.getElementById("inhalt"); if (m) m.focus({ preventScroll: true }); });
  try { if (localStorage.getItem("eduksx-thema") === "dunkel") document.documentElement.classList.add("dark"); } catch (e) { /* */ }
  render();
})();
