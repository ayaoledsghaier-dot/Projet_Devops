layout("paiements");

// ==========================================
// 1. CONSTANTES ET OUTILS
// ==========================================

const MONTHS = ["Septembre", "Octobre", "Novembre", "Décembre", "Janvier",
  "Février", "Mars", "Avril", "Mai", "Juin"];

const r2 = n => Math.round(n * 100) / 100;
const dt = n => r2(n) + " DT";
const sum = list => r2(list.reduce((a, p) => a + Number(p.v), 0));

// Date du jour à l'heure locale (AAAA-MM-JJ)
function today() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
    "-" + String(d.getDate()).padStart(2, "0");
}

const student = id => db.st.find(s => s.id === id);
const feeOf = s => Number(s.fee) || 0;
const paidFor = (sid, m) => sum(db.pay.filter(p => p.sid === sid && p.m === m));
const paidTotal = sid => sum(db.pay.filter(p => p.sid === sid));

// Reste de l'année, calculé mois par mois
const leftFor = s =>
  r2(MONTHS.reduce((a, m) => a + Math.max(0, feeOf(s) - paidFor(s.id, m)), 0));

function statusOf(s) {
  if (feeOf(s) <= 0) return { label: "Frais non définis", cls: "warn" };
  if (leftFor(s) === 0) return { label: "Soldé", cls: "ok" };
  if (paidTotal(s.id) === 0) return { label: "Impayé", cls: "bad" };
  return { label: "Partiel", cls: "warn" };
}

function fmtDate(d) {
  if (!d) return "—";
  const p = String(d).split("-");
  return p.length === 3 ? esc(p[2] + "/" + p[1] + "/" + p[0]) : esc(d);
}


// ==========================================
// 2. MESSAGES
// ==========================================

let msgTimer;

function clearMsg() {
  clearTimeout(msgTimer);
  $("msg3").textContent = "";
  $("msg3").className = "msg";
}

function say(text, ok) {
  clearMsg();
  $("msg3").textContent = text;
  $("msg3").className = "msg " + (ok ? "msg-ok" : "msg-bad");
  if (ok) msgTimer = setTimeout(clearMsg, 4000);
}


// ==========================================
// 3. LISTES DÉROULANTES
// ==========================================

const studentOptions = () =>
  db.st.map(s => '<option value="' + esc(s.id) + '">' + esc(s.name) + "</option>").join("");

function fillLists() {
  const selected = $("e3").value;
  const filterStudent = $("fs").value;
  const filterMonth = $("fm").value;

  $("e3").innerHTML = '<option value="" disabled selected>' +
    (db.st.length ? "Sélectionner un élève" : "Ajoutez d’abord un élève") +
    "</option>" + studentOptions();
  if (student(selected)) $("e3").value = selected;

  $("fs").innerHTML = '<option value="">Tous les élèves</option>' + studentOptions();
  if (student(filterStudent)) $("fs").value = filterStudent;

  $("fm").innerHTML = '<option value="">Tous les mois</option>' +
    MONTHS.map(m => "<option>" + m + "</option>").join("");
  $("fm").value = filterMonth;
}

// Propose le reste à payer du mois choisi (modifiable : paiement partiel autorisé)
function suggestAmount() {
  const s = student($("e3").value);
  const m = $("m3").value;
  if (!s || !m) { $("v3").value = ""; return; }
  const left = r2(feeOf(s) - paidFor(s.id, m));
  $("v3").value = left > 0 ? left : "";
}


// ==========================================
// 4. STATISTIQUES
// ==========================================

function renderStats() {
  const expected = r2(db.st.reduce((a, s) => a + feeOf(s) * MONTHS.length, 0));
  const left = r2(db.st.reduce((a, s) => a + leftFor(s), 0));
  const rate = expected > 0 ? Math.floor((expected - left) / expected * 100) : 0;

  $("ps1").textContent = dt(sum(db.pay));
  $("ps2").textContent = dt(expected);
  $("ps3").textContent = dt(left);
  $("ps4").textContent = rate + " %";
}


// ==========================================
// 5. SITUATION PAR ÉLÈVE
// ==========================================

function monthCell(s, m) {
  const paid = paidFor(s.id, m);
  let cls = "m-no";
  let tip = "Non payé";

  if (feeOf(s) > 0 && paid >= feeOf(s)) { cls = "m-ok"; tip = "Payé"; }
  else if (paid > 0) { cls = "m-part"; tip = "Partiel : " + dt(paid) + " / " + dt(feeOf(s)); }

  return '<span class="mc ' + cls + '" title="' + esc(m + " – " + tip) + '">' +
    esc(m.slice(0, 1)) + "</span>";
}

function renderSituation() {
  $("sit").innerHTML = rows(
    ["Élève", "Classe", "Frais/mois", "Payé", "Reste", "Mois", "Statut"],
    db.st.map(s => {
      const st = statusOf(s);
      return "<tr><td>" + esc(s.name) + "</td><td>" + esc(s.cls || "—") +
        "</td><td>" + dt(feeOf(s)) + "</td><td>" + dt(paidTotal(s.id)) +
        "</td><td>" + dt(leftFor(s)) +
        '</td><td><span class="mgrid">' + MONTHS.map(m => monthCell(s, m)).join("") +
        '</span></td><td class="' + st.cls + '">' + st.label + "</td></tr>";
    }),
    "Aucun élève. Ajoutez d’abord des élèves.");
}


// ==========================================
// 6. HISTORIQUE
// ==========================================

function filteredPayments() {
  const fs = $("fs").value;
  const fm = $("fm").value;

  return db.pay
    .filter(p => (!fs || p.sid === fs) && (!fm || p.m === fm))
    .sort((a, b) => (b.d || "").localeCompare(a.d || ""));
}

function renderHistory() {
  $("tb3").innerHTML = rows(
    ["Élève", "Mois", "Montant", "Date", "Mode", "Actions"],
    filteredPayments().map(p =>
      "<tr><td>" + nm(p.sid) + "</td><td>" + esc(p.m) + "</td><td>" + dt(Number(p.v)) +
      "</td><td>" + fmtDate(p.d) + "</td><td>" + esc(p.mode || "—") +
      '</td><td><button type="button" class="icon-btn" data-act="receipt" data-id="' + esc(p.id) +
      '" title="Imprimer le reçu" aria-label="Imprimer le reçu">🧾</button>' +
      '<button type="button" class="del" data-act="delete" data-id="' + esc(p.id) +
      '" title="Supprimer" aria-label="Supprimer le paiement">🗑</button></td></tr>'),
    "Aucun paiement.");
}


// ==========================================
// 7. SOLDES RESTANTS, ALERTES ET RAPPELS
// ==========================================

function renderBalances() {
  const list = db.st.filter(s => leftFor(s) > 0);

  $("impayes").innerHTML = rows(
    ["Élève", "Total annuel", "Payé", "Reste", "Statut", "Action"],
    list.map(s => {
      const st = statusOf(s);
      return "<tr><td>" + esc(s.name) + "</td><td>" + dt(feeOf(s) * MONTHS.length) +
        "</td><td>" + dt(paidTotal(s.id)) + "</td><td>" + dt(leftFor(s)) +
        '</td><td class="' + st.cls + '">' + st.label +
        '</td><td><button type="button" data-rappel="' + esc(s.id) + '">Rappel</button></td></tr>';
    }),
    "Aucun solde restant.");

  $("alertes").innerHTML = list.length
    ? list.map(s =>
      '<div class="box"><strong>⚠️ ' + esc(s.name) + "</strong><p>Reste à payer : " +
      dt(leftFor(s)) + "</p><span>Statut : " + statusOf(s).label + "</span></div>").join("")
    : "<p>✓ Aucun solde restant.</p>";
}

// Ouvre WhatsApp avec un message préparé (le contact est choisi dans WhatsApp)
function rappel(id) {
  const s = student(id);
  if (!s) return;

  const message = "Bonjour, nous vous rappelons que les frais de scolarité de " + s.name +
    " présentent un solde restant de " + dt(leftFor(s)) +
    " pour l'année scolaire. Cordialement, l'Administration.";

  window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank");
}


// ==========================================
// 8. RENDU GLOBAL
// ==========================================

// Appelée aussi par rm() de data.js
function render() {
  fillLists();
  renderStats();
  renderSituation();
  renderHistory();
  renderBalances();
}


// ==========================================
// 9. AJOUT D'UN PAIEMENT
// ==========================================

function resetForm() {
  $("f3").reset();
  $("e3").value = "";
  $("m3").value = "";
  $("datePaiement").value = today();
}

$("f3").onsubmit = e => {
  e.preventDefault();

  const s = student($("e3").value);
  const m = $("m3").value;
  const v = r2(Number($("v3").value));
  const d = $("datePaiement").value;
  const mode = document.querySelector('input[name="modePaiement"]:checked');

  if (!s) { say("Veuillez sélectionner un élève.", false); return; }
  if (!MONTHS.includes(m)) { say("Veuillez sélectionner un mois.", false); return; }
  if (!Number.isFinite(v) || v <= 0) { say("Veuillez saisir un montant supérieur à 0.", false); return; }
  if (!d) { say("Veuillez saisir la date du paiement.", false); return; }
  if (!mode) { say("Veuillez choisir un mode de paiement.", false); return; }
  if (feeOf(s) <= 0) { say("Les frais mensuels de cet élève ne sont pas définis.", false); return; }

  const left = r2(feeOf(s) - paidFor(s.id, m));

  if (left <= 0) {
    say("Le mois de " + m + " est déjà entièrement payé pour cet élève.", false);
    return;
  }
  if (v > left) {
    say("Montant trop élevé : il reste seulement " + dt(left) + " à payer pour " + m + ".", false);
    return;
  }

  db.pay.push({ id: uid(), sid: s.id, m: m, v: v, d: d, mode: mode.value });
  save();
  resetForm();
  render();
  say("Paiement de " + dt(v) + " enregistré pour " + s.name + " (" + m + ").", true);
};

$("btnReinitialiser").onclick = () => { resetForm(); clearMsg(); $("e3").focus(); };
$("e3").onchange = () => { clearMsg(); suggestAmount(); };
$("m3").onchange = () => { clearMsg(); suggestAmount(); };
$("v3").oninput = clearMsg;


// ==========================================
// 10. SUPPRESSION, REÇU ET RAPPEL
// ==========================================

$("tb3").addEventListener("click", e => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;

  const p = db.pay.find(x => x.id === btn.dataset.id);
  if (!p) return;

  if (btn.dataset.act === "receipt") { printReceipt(p); return; }

  const s = student(p.sid);
  if (!confirm("Supprimer le paiement de " + dt(Number(p.v)) + " (" + p.m + ") de " +
    (s ? s.name : "cet élève") + " ?")) return;

  db.pay = db.pay.filter(x => x.id !== p.id);
  save();
  render();
  suggestAmount();
  say("Paiement supprimé.", true);
});

$("impayes").addEventListener("click", e => {
  const btn = e.target.closest("[data-rappel]");
  if (btn) rappel(btn.dataset.rappel);
});


// ==========================================
// 11. REÇU IMPRIMABLE
// ==========================================

function printReceipt(p) {
  const s = student(p.sid);
  if (!s) return;

  const w = window.open("", "_blank", "width=520,height=680");
  if (!w) { say("Le navigateur a bloqué la fenêtre du reçu. Autorisez les pop-ups.", false); return; }

  const num = esc("R-" + String(p.id).slice(-6).toUpperCase());
  const line = (label, value) => "<tr><td>" + label + "</td><td>" + value + "</td></tr>";

  w.document.write(
    '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Reçu ' + num + "</title>" +
    "<style>body{font-family:system-ui,Arial,sans-serif;margin:0;padding:32px;color:#1b2030}" +
    ".r{max-width:420px;margin:auto;border:2px solid #172e53;border-radius:14px;padding:24px}" +
    "h1{margin:0;font-size:22px;color:#172e53;text-align:center}" +
    ".s{text-align:center;color:#667085;font-size:13px;margin:4px 0 18px}" +
    "table{width:100%;border-collapse:collapse;font-size:14px}" +
    "td{padding:8px 0;border-bottom:1px solid #e1e4ee}td:last-child{text-align:right;font-weight:600}" +
    ".t{margin-top:16px;text-align:center;font-size:22px;font-weight:700;color:#172e53}" +
    ".sig{margin-top:36px;font-size:12px;color:#667085;text-align:right}" +
    '@media print{body{padding:0}}</style></head><body><div class="r">' +
    '<h1>🏫 École Privée</h1><div class="s">Reçu de paiement n° ' + num + "</div><table>" +
    line("Élève", esc(s.name)) +
    line("Classe", esc(s.cls || "—")) +
    line("Mois", esc(p.m)) +
    line("Date", fmtDate(p.d)) +
    line("Mode", esc(p.mode || "—")) +
    line("Frais mensuels", dt(feeOf(s))) +
    '</table><div class="t">' + dt(Number(p.v)) + "</div>" +
    '<div class="sig">Signature et cachet</div></div>' +
    "<script>window.onload=function(){window.print();}<\/script></body></html>"
  );
  w.document.close();
}


// ==========================================
// 12. EXPORT CSV (compatible Excel)
// ==========================================

function csvCell(v) {
  let t = String(v == null ? "" : v);
  if (/^[=+\-@]/.test(t)) t = "'" + t; // évite l'injection de formules
  return '"' + t.replace(/"/g, '""') + '"';
}

$("exp").onclick = () => {
  const list = filteredPayments();
  if (!list.length) { say("Aucun paiement à exporter.", false); return; }

  const lines = [["Élève", "Classe", "Mois", "Montant (DT)", "Date", "Mode"]];
  list.forEach(p => {
    const s = student(p.sid);
    lines.push([s ? s.name : "?", s ? s.cls : "", p.m, p.v, p.d, p.mode]);
  });

  const csv = lines.map(l => l.map(csvCell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "paiements_" + today() + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};


// ==========================================
// 13. FILTRES ET DÉMARRAGE
// ==========================================

$("fs").onchange = renderHistory;
$("fm").onchange = renderHistory;

render();
resetForm();
