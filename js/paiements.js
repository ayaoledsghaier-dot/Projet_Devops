layout("paiements");

function render() {
  fillStudents("e3");
  $("sit").innerHTML = rows(["Élève", "Frais/mois", "Total payé", "Mois payés"],
    db.st.map(s => {
      const p = db.pay.filter(x => x.sid === s.id);
      return "<tr><td>" + esc(s.name) + "</td><td>" + s.fee + " DT</td><td>" + p.reduce((a, x) => a + x.v, 0) + " DT</td><td>" + p.length + "</td></tr>";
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

render();
