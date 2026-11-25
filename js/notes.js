layout("notes");

function render() {
  fillStudents("e2");
  $("avg").innerHTML = rows(["Élève", "Moyenne", "Résultat"],
    db.st.map(s => {
      const a = avgOf(s.id);
      if (a === null) return "<tr><td>" + esc(s.name) + "</td><td>—</td><td>—</td></tr>";
      return "<tr><td>" + esc(s.name) + "</td><td>" + a.toFixed(2) + "/20</td><td class='" + (a >= 10 ? "ok'>Admis" : "bad'>Non admis") + "</td></tr>";
    }), "Aucun élève.");
  $("tb2").innerHTML = rows(["Élève", "Matière", "Note", "Coef", ""],
    db.gr.map(g => "<tr><td>" + nm(g.sid) + "</td><td>" + g.m + "</td><td>" + g.v + "</td><td>" + g.k + "</td>" + delBtn("gr", g.id) + "</tr>"),
    "Aucune note.");
}

$("f2").onsubmit = e => {
  e.preventDefault();
  if (!$("e2").value) return;
  db.gr.push({ id: uid(), sid: $("e2").value, m: $("m2").value, v: +$("v2").value, k: +$("k2").value || 1 });
  $("v2").value = ""; save(); render();
};
render();
