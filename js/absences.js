layout("absences");

function render() {
  fillStudents("e4");
  $("tb4").innerHTML = rows(["Élève", "Date", "Statut", ""],
    db.ab.slice().sort((a, b) => b.d.localeCompare(a.d)).map(a =>
      "<tr><td>" + nm(a.sid) + "</td><td>" + a.d + "</td><td class='" + (a.j ? "ok'>Justifiée" : "bad'>Non justifiée") + "</td>" + delBtn("ab", a.id) + "</tr>"),
    "Aucune absence.");
}

$("f4").onsubmit = e => {
  e.preventDefault();
  if (!$("e4").value) return;
  db.ab.push({ id: uid(), sid: $("e4").value, d: $("d4").value, j: $("j4").value === "1" });
  save(); render();
};
render();
