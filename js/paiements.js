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
render();
