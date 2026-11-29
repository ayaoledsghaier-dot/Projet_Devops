layout("eleves");
// ajout date 
function render() {
  const q = $("q1").value.toLowerCase();
  $("tb1").innerHTML = rows(["Nom", "Classe", "Frais/mois", ""],
    db.st.filter(s => s.name.toLowerCase().includes(q)).map(s =>
      "<tr><td>" + esc(s.name) + "</td><td>" + s.cls + "</td><td>" + s.fee + " DT</td>" + delBtn("st", s.id) + "</tr>"),
    "Aucun élève.");
}

$("f1").onsubmit = e => {
  e.preventDefault();
  db.st.push({ id: uid(), name: $("n1").value.trim(), cls: $("c1").value, fee: +$("m1").value });
  e.target.reset(); save(); render();
};
$("q1").oninput = render;
render();
