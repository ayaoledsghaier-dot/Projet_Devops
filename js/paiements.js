 paiement/enregistrement
// ==========================================
// 5. RÉINITIALISATION DU FORMULAIRE
// ==========================================

function reinitialiserFormulaire() {

    // Réinitialiser le formulaire
    $("f3").reset();

    // Vider la sélection de l'élève
    $("e3").value = "";

    // Vider la sélection du mois
    $("m3").value = "";

    // Vider le montant
    $("v3").value = "";

    // Vider la date du paiement
    $("datePaiement").value = "";

    // Désélectionner tous les modes de paiement
    document.querySelectorAll('input[name="modePaiement"]')
        .forEach(option => {
            option.checked = false;
        });

    // Replacer le curseur sur le champ élève
    $("e3").focus();
}
 paiement/calcul-solde


 feature/paiement
layout("paiements");

// ==========================================
// 1. CONSTANTES ET OUTILS
// ==========================================

const MONTHS = ["Septembre", "Octobre", "Novembre", "Décembre", "Janvier",
  "Février", "Mars", "Avril", "Mai", "Juin"];

const r2 = n => Math.round(n * 100) / 100;
const dt = n => r2(n) + " DT";
const today = () => new Date().toISOString().slice(0, 10);

const paidFor = (sid, m) =>
  r2(db.pay.filter(p => p.sid === sid && p.m === m).reduce((a, p) => a + p.v, 0));

const paidTotal = sid =>
  r2(db.pay.filter(p => p.sid === sid).reduce((a, p) => a + p.v, 0));

function student(id) {
  return db.st.find(s => s.id === id);
}

function fmtDate(d) {
  if (!d) return "—";
  const p = d.split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : esc(d);
}


// ==========================================
// 2. MESSAGES
// ==========================================

let msgTimer;

function say(text, ok) {
  const box = $("msg3");
  box.textContent = text;
  box.className = "msg " + (ok ? "msg-ok" : "msg-bad");
  clearTimeout(msgTimer);
  if (ok) msgTimer = setTimeout(() => { box.textContent = ""; box.className = "msg"; }, 3500);
}

function clearMsg() {
  $("msg3").textContent = "";
  $("msg3").className = "msg";
}


// ==========================================
// 3. LISTES DÉROULANTES (formulaire + filtres)
// ==========================================

function fillFilters() {
  const vs = $("fs").value;
  const vm = $("fm").value;

  $("fs").innerHTML = '<option value="">Tous les élèves</option>' +
    db.st.map(s => '<option value="' + s.id + '">' + esc(s.name) + "</option>").join("");

  $("fm").innerHTML = '<option value="">Tous les mois</option>' +
    MONTHS.map(m => "<option>" + m + "</option>").join("");

  if (vs && student(vs)) $("fs").value = vs;
  if (vm) $("fm").value = vm;
}

// Pré-remplit le montant avec le reste à payer du mois choisi
function suggestAmount() {
  const s = student($("e3").value);
  if (!s) { $("v3").value = ""; return; }
  const left = r2(s.fee - paidFor(s.id, $("m3").value));
  $("v3").value = left > 0 ? left : "";
}


// ==========================================
// 4. STATISTIQUES
// ==========================================

function renderStats() {
  const collected = r2(db.pay.reduce((a, p) => a + p.v, 0));
  const expected = r2(db.st.reduce((a, s) => a + s.fee * MONTHS.length, 0));
  const left = Math.max(0, r2(expected - collected));
  const rate = expected > 0 ? Math.min(100, Math.round(collected / expected * 100)) : 0;

  $("ps1").textContent = dt(collected);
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

  if (s.fee > 0 && paid >= s.fee) { cls = "m-ok"; tip = "Payé"; }
  else if (paid > 0) { cls = "m-part"; tip = "Partiel : " + dt(paid) + " / " + dt(s.fee); }

  return '<span class="mc ' + cls + '" title="' + esc(m + " – " + tip) + '">' +
    esc(m.slice(0, 1)) + "</span>";
}

function renderSituation() {
  $("sit").innerHTML = rows(
    ["Élève", "Classe", "Frais/mois", "Payé", "Reste", "Mois", "Statut"],
    db.st.map(s => {
      const annual = r2(s.fee * MONTHS.length);
      const paid = paidTotal(s.id);
      const left = Math.max(0, r2(annual - paid));

      let label = "Partiel";
      let cls = "warn";
      if (paid === 0) { label = "Impayé"; cls = "bad"; }
      else if (annual > 0 && paid >= annual) { label = "Soldé"; cls = "ok"; }

      return "<tr><td>" + esc(s.name) + "</td><td>" + esc(s.cls) + "</td><td>" + dt(s.fee) +
        "</td><td>" + dt(paid) + "</td><td>" + dt(left) +
        '</td><td><span class="mgrid">' + MONTHS.map(m => monthCell(s, m)).join("") +
        '</span></td><td class="' + cls + '">' + label + "</td></tr>";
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
    .slice()
    .sort((a, b) => (b.d || "").localeCompare(a.d || ""));
}

function renderHistory() {
  $("tb3").innerHTML = rows(
    ["Élève", "Mois", "Montant", "Date", "Mode", ""],
    filteredPayments().map(p =>
      "<tr><td>" + nm(p.sid) + "</td><td>" + esc(p.m) + "</td><td>" + dt(p.v) +
      "</td><td>" + fmtDate(p.d) + "</td><td>" + esc(p.mode || "—") +
      '</td><td><button class="icon-btn" data-act="receipt" data-id="' + esc(p.id) +
      '" title="Imprimer le reçu" aria-label="Imprimer le reçu">🧾</button>' +
      '<button class="del" data-act="delete" data-id="' + esc(p.id) +
      '" title="Supprimer" aria-label="Supprimer le paiement">🗑</button></td></tr>'),
    "Aucun paiement.");
}


// ==========================================
// 7. RENDU GLOBAL
// ==========================================

// Appelée aussi par rm() de data.js (suppression d'un élève ailleurs)
function render() {
  fillStudents("e3");
  fillFilters();
  renderStats();
  renderSituation();
  renderHistory();
}


// ==========================================
// 8. AJOUT D'UN PAIEMENT
// ==========================================

$("f3").onsubmit = e => {
  e.preventDefault();

  const sid = $("e3").value;
  const m = $("m3").value;
  const v = r2(+$("v3").value);
  const d = $("d3").value || today();
  const mode = $("md3").value;
  const s = student(sid);

  if (!s) { say("Ajoutez d’abord un élève dans la page Élèves.", false); return; }
  if (!(v > 0)) { say("Veuillez saisir un montant supérieur à 0.", false); $("v3").focus(); return; }
  if (!MONTHS.includes(m)) { say("Mois invalide.", false); return; }

  const left = r2(s.fee - paidFor(sid, m));

  if (s.fee > 0 && left <= 0) {
    say("Le mois de " + m + " est déjà entièrement payé pour cet élève.", false);
    return;
  }
  if (s.fee > 0 && v > left) {
    say("Montant trop élevé : il reste seulement " + dt(left) + " à payer pour " + m + ".", false);
    $("v3").focus();
    return;
  }

  db.pay.push({ id: uid(), sid: sid, m: m, v: v, d: d, mode: mode });
  save();
  render();
  suggestAmount();
  say("Paiement de " + dt(v) + " enregistré pour " + s.name + " (" + m + ").", true);
};

$("e3").onchange = () => { clearMsg(); suggestAmount(); };
$("m3").onchange = () => { clearMsg(); suggestAmount(); };
$("v3").oninput = clearMsg;


// ==========================================
// 9. SUPPRESSION ET REÇU (délégation d'événements)
// ==========================================

$("tb3").addEventListener("click", e => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;

  const p = db.pay.find(x => x.id === btn.dataset.id);
  if (!p) return;

  if (btn.dataset.act === "delete") {
    const s = student(p.sid);
    const ok = confirm("Supprimer le paiement de " + dt(p.v) + " (" + p.m + ") de " +
      (s ? s.name : "cet élève") + " ?");
    if (!ok) return;
    db.pay = db.pay.filter(x => x.id !== p.id);
    save();
    render();
    suggestAmount();
    say("Paiement supprimé.", true);
  }

  if (btn.dataset.act === "receipt") printReceipt(p);
});


// ==========================================
// 10. REÇU IMPRIMABLE
// ==========================================

function printReceipt(p) {
  const s = student(p.sid);
  if (!s) return;

  const w = window.open("", "_blank", "width=520,height=680");
  if (!w) { say("Le navigateur a bloqué la fenêtre du reçu. Autorisez les pop-ups.", false); return; }

  const num = "R-" + String(p.id).slice(-6).toUpperCase();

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
    "@media print{body{padding:0}}</style></head><body><div class=\"r\">" +
    "<h1>🏫 École Privée</h1><div class=\"s\">Reçu de paiement n° " + num + "</div>" +
    "<table>" +
    "<tr><td>Élève</td><td>" + esc(s.name) + "</td></tr>" +
    "<tr><td>Classe</td><td>" + esc(s.cls) + "</td></tr>" +
    "<tr><td>Mois</td><td>" + esc(p.m) + "</td></tr>" +
    "<tr><td>Date</td><td>" + fmtDate(p.d) + "</td></tr>" +
    "<tr><td>Mode</td><td>" + esc(p.mode || "—") + "</td></tr>" +
    "<tr><td>Frais mensuels</td><td>" + dt(s.fee) + "</td></tr>" +
    "</table>" +
    '<div class="t">' + dt(p.v) + "</div>" +
    '<div class="sig">Signature et cachet</div></div>' +
    "<script>window.onload=function(){window.print();}<\/script></body></html>"
  );
  w.document.close();
}


// ==========================================
// 11. EXPORT CSV (compatible Excel)
// ==========================================

function csvCell(v) {
  let t = String(v == null ? "" : v);
  if (/^[=+\-@]/.test(t)) t = "'" + t;   // évite l'injection de formules
  return '"' + t.replace(/"/g, '""') + '"';
}

$("exp").onclick = () => {
  const list = filteredPayments();
  if (!list.length) { say("Aucun paiement à exporter.", false); return; }

  const lines = [["Élève", "Classe", "Mois", "Montant (DT)", "Date", "Mode"].map(csvCell).join(";")];

  list.forEach(p => {
    const s = student(p.sid);
    lines.push([s ? s.name : "?", s ? s.cls : "", p.m, p.v, p.d || "", p.mode || ""]
      .map(csvCell).join(";"));
  });

  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "paiements_" + today() + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
paiement/calcul-solde
layout("paiements");

function render() {
  fillStudents("e3");
  
  // --- NOUVEAU : Calcul du Solde ---
  $("sit").innerHTML = rows(["Élève", "Frais/mois", "Total payé", "Mois payés", "Total Année", "Solde"],
    db.st.map(s => {
      const p = db.pay.filter(x => x.sid === s.id);
      const totalPaye = p.reduce((a, x) => a + x.v, 0);
      const totalAnnee = s.fee * 10; // 10 mois : Septembre à Juin
      const solde = totalAnnee - totalPaye;
      
      // Couleur : vert si tout payé, rouge si il reste à payer
      const soldeStyle = solde === 0 
        ? "style='color:green; font-weight:bold'" 
        : "style='color:red; font-weight:bold'";

      return "<tr><td>" + esc(s.name) + "</td><td>" + s.fee + " DT</td><td>" + totalPaye + " DT</td><td>" + p.length + "</td><td>" + totalAnnee + " DT</td><td " + soldeStyle + ">" + solde + " DT</td></tr>";
    }), "Aucun élève.");

  $("tb3").innerHTML = rows(["Élève", "Mois", "Montant", ""],
    db.pay.map(p => "<tr><td>" + nm(p.sid) + "</td><td>" + p.m + "</td><td>" + p.v + " DT</td>" + delBtn("pay", p.id) + "</tr>"),
    "Aucun paiement.");
}

$("f3").onsubmit = e => {
  e.preventDefault();
  if (!$("e3").value) return;
  db.pay.push({ id: uid(), sid: $("e3").value, m: $("m3").value, v: +$("v3").value });
  $("v3").value = ""; save(); render();
};


alert
layout("paiements");

function render() {
  fillStudents("e3");

  // SITUATION PAR ELEVE
  $("sit").innerHTML = rows(
    ["Élève", "Frais/mois", "Total payé", "Mois payés"],
    db.st.map(s => {
      const p = db.pay.filter(x => x.sid === s.id);
      return "<tr><td>" + esc(s.name) +
        "</td><td>" + s.fee + " DT</td><td>" +
        p.reduce((a, x) => a + Number(x.v), 0) +
        " DT</td><td>" + p.length + "</td></tr>";
    }),
    "Aucun élève."
  );

  // HISTORIQUE
  $("tb3").innerHTML = rows(
    ["Élève", "Mois", "Montant", ""],
    db.pay.map(p =>
      "<tr><td>" + nm(p.sid) +
      "</td><td>" + esc(p.m) +
      "</td><td>" + p.v +
      " DT</td>" + delBtn("pay", p.id) + "</tr>"
    ),
    "Aucun paiement."
  );

  // SUIVI DES IMPAYES
  let impayes = [];
  let alertes = [];

  db.st.forEach(s => {
    const paiements = db.pay.filter(p => p.sid === s.id);

    const totalPaye = paiements.reduce(
      (a, p) => a + Number(p.v), 0
    );

    // 10 mois de scolarité
    const totalAnnuel = Number(s.fee) * 10;

    const reste = Math.max(0, totalAnnuel - totalPaye);

    let statut = "Payé";
    let couleur = "green";

    if (reste > 0 && totalPaye > 0) {
      statut = "Partiel";
      couleur = "orange";
    }

    if (totalPaye === 0 && reste > 0) {
      statut = "Impayé";
      couleur = "red";
    }

    if (reste > 0) {
      impayes.push(
        "<tr><td>" + esc(s.name) +
        "</td><td>" + totalAnnuel + " DT</td>" +
        "<td>" + totalPaye + " DT</td>" +
        "<td>" + reste + " DT</td>" +
        "<td style='color:" + couleur +
        ";font-weight:bold'>" + statut +
        "</td><td><button type='button' onclick='rappel(\"" +
        String(s.id).replace(/\\/g, "\\\\").replace(/"/g, '\\"') +
        "\")'>Rappel</button></td></tr>"
      );

      alertes.push(
        "<div class='box' style='border-left:4px solid red;margin:10px 0'>" +
        "<strong>⚠️ " + esc(s.name) +
        "</strong><p>Reste à payer : " +
        reste + " DT</p>" +
        "<span>Statut : " + statut + "</span></div>"
      );
    }
  });

  $("impayes").innerHTML = rows(
    ["Élève", "Total annuel", "Payé", "Reste", "Statut", "Action"],
    impayes,
    "Aucun impayé. Tous les élèves sont à jour."
  );

  $("alertes").innerHTML = alertes.length
    ? alertes.join("")
    : "<p style='color:green'>✓ Aucun retard de paiement.</p>";
}

// RAPPEL AUX PARENTS
function rappel(id) {
  const s = db.st.find(x => String(x.id) === String(id));

  if (!s) return;

  const paye = db.pay
    .filter(p => p.sid === s.id)
    .reduce((a, p) => a + Number(p.v), 0);

  const reste = Math.max(0, Number(s.fee) * 10 - paye);

  const message =
    "Bonjour, nous vous rappelons que les frais de scolarité de " +
    s.name + " présentent un solde restant de " +
    reste + " DT. Merci de régulariser votre situation. Cordialement, Administration.";

  // Ouvrir WhatsApp avec le message préparé
  window.open(
    "https://wa.me/?text=" + encodeURIComponent(message),
    "_blank"
  );
}

$("f3").onsubmit = e => {
  e.preventDefault();

  if (!$("e3").value) return;

  const sid = $("e3").value;
  const mois = $("m3").value;

  // Eviter deux paiements pour le même mois
  const existe = db.pay.some(
    p => String(p.sid) === String(sid) && p.m === mois
  );

  if (existe) {
    alert("Un paiement existe déjà pour cet élève et ce mois.");
    return;
  }

  const montant = Number($("v3").value);

  if (montant <= 0) {
    alert("Montant invalide.");
    return;
  }

  db.pay.push({
    id: uid(),
    sid: sid,
    m: mois,
    v: montant
  });

  $("v3").value = "";

  save();
  render();

  alert("Paiement enregistré avec succès !");
};



// ==========================================
// 12. FILTRES ET DÉMARRAGE
// ==========================================

$("fs").onchange = renderHistory;
$("fm").onchange = renderHistory;

$("d3").value = today();
 paiement/calcul-solde
feature/paiement

 feature/paiement
 feature/paiement
render();
suggestAmount();
feature/paiement
