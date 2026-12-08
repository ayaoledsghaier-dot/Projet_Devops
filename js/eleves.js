//test
layout("eleves");
 eleve/ajouter-date
// ajout date 

const formModal = $("formModal");
const detailModal = $("detailModal");

 eleve/ajouter-eleve
function render() {
  const q = $("q1").value.toLowerCase();
  const cls = $("filterClass").value;

  const students = db.st.filter(s =>
    s.name.toLowerCase().includes(q) &&
    (!cls || s.cls === cls)
  );

  $("tb1").innerHTML = rows(
    ["Nom et prénom", "Classe", "Téléphone", "Frais/mois", "Actions"],

    students.map(s =>
      "<tr>" +
      "<td>" + esc(s.name) + "</td>" +
      "<td>" + esc(s.cls) + "</td>" +
      "<td>" + esc(s.phone || "-") + "</td>" +
      "<td>" + s.fee + " DT</td>" +
      "<td><button type='button' onclick='showDetails(\"" +
      s.id + "\")'>Voir détails</button></td>" +
      delBtn("st", s.id) +
      "</tr>"
    ),

    "Aucun élève trouvé."
  );
}

// Ouvrir formulaire
$("openForm").onclick = () => {
  formModal.classList.add("show");
};

// Fermer formulaire
function closeForm() {
  formModal.classList.remove("show");
}

$("closeForm").onclick = closeForm;
$("cancelForm").onclick = closeForm;

// Ajouter élève
$("f1").onsubmit = e => {
  e.preventDefault();

  db.st.push({
    id: uid(),
    name: $("n1").value.trim(),
    birth: $("d1").value,
    gender: $("g1").value,
    address: $("a1").value.trim(),
    parent: $("p1").value.trim(),
    phone: $("t1").value.trim(),
    email: $("e1").value.trim(),
    cls: $("c1").value,
    schoolYear: $("y1").value.trim(),
    fee: Number($("m1").value)
  });

  save();
  e.target.reset();
  closeForm();
  render();

  alert("Élève ajouté avec succès !");
};

// Afficher détails
window.showDetails = function(id) {
  const s = db.st.find(x => String(x.id) === String(id));

  if (!s) return;

  $("detailContent").innerHTML = `
    <div class="detail-section">
      <h3>Informations personnelles</h3>
      <p><b>Nom :</b> ${esc(s.name)}</p>
      <p><b>Date de naissance :</b> ${esc(s.birth || "-")}</p>
      <p><b>Sexe :</b> ${esc(s.gender || "-")}</p>
      <p><b>Adresse :</b> ${esc(s.address || "-")}</p>
    </div>

    <div class="detail-section">
      <h3>Parent / Tuteur</h3>
      <p><b>Nom :</b> ${esc(s.parent || "-")}</p>
      <p><b>Téléphone :</b> ${esc(s.phone || "-")}</p>
      <p><b>Email :</b> ${esc(s.email || "-")}</p>
    </div>

    <div class="detail-section">
      <h3>Informations scolaires</h3>
      <p><b>Classe :</b> ${esc(s.cls)}</p>
      <p><b>Année scolaire :</b> ${esc(s.schoolYear || "-")}</p>
      <p><b>Frais mensuels :</b> ${s.fee} DT</p>
    </div>
  `;

  detailModal.classList.add("show");
};

$("closeDetails").onclick = () => {
  detailModal.classList.remove("show");
};

$("q1").oninput = render;
$("filterClass").onchange = render;

render();
