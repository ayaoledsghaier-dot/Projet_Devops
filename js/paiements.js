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
render();
