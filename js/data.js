// Données et fonctions partagées par toutes les pages
const K = "ecole_privee_v1";
let db = { st: [], gr: [], pay: [], ab: [] };
try { const s = localStorage.getItem(K); if (s) db = JSON.parse(s); } catch (e) {}
const save = () => { try { localStorage.setItem(K, JSON.stringify(db)); } catch (e) {} };
const $ = id => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nm = id => { const s = db.st.find(x => x.id === id); return s ? esc(s.name) : "?"; };
const rows = (head, body, empty) => body.length
  ? "<tr>" + head.map(h => "<th>" + h + "</th>").join("") + "</tr>" + body.join("")
  : '<tr><td class="empty">' + empty + "</td></tr>";
const delBtn = (k, id) => '<td><button class="del" onclick="rm(\'' + k + "','" + id + '\')">🗑</button></td>';

function avgOf(id) {
  const g = db.gr.filter(x => x.sid === id);
  const c = g.reduce((a, x) => a + x.k, 0);
  return c ? g.reduce((a, x) => a + x.v * x.k, 0) / c : null;
}

// Supprime un élément puis réaffiche la page (render() est défini dans chaque page)
function rm(k, id) {
  if (k === "st") {
    db.st = db.st.filter(x => x.id !== id);
    ["gr", "pay", "ab"].forEach(t => db[t] = db[t].filter(x => x.sid !== id));
  } else db[k] = db[k].filter(x => x.id !== id);
  save(); render();
}

// Liste déroulante des élèves
function fillStudents(selectId) {
  const v = $(selectId).value;
  $(selectId).innerHTML = db.st.map(s => '<option value="' + s.id + '">' + esc(s.name) + "</option>").join("")
    || "<option value=''>— ajoutez d’abord un élève —</option>";
  if (v) $(selectId).value = v;
}

// En-tête + menu (identiques sur toutes les pages)
function layout(active) {
  guard();
  const s = session();
  $("top").innerHTML = '<div><h1>🏫 École Privée</h1><div class="sub">Gestion de l’école</div></div>' +
    '<div class="user"><span>' + esc(s.u) + " (" + esc(s.role) + ')</span><button class="out" onclick="logout()">Déconnexion</button></div>';
  const L = [
    ["dashboard", "🏠 Accueil", "dashboard.html"],
    ["eleves", "👨‍🎓 Élèves", "pages/eleves.html"],
    ["notes", "📝 Notes", "pages/notes.html"],
    ["paiements", "💳 Paiements", "pages/paiements.html"],
    ["absences", "📅 Absences", "pages/absences.html"]
  ];
  $("nav").innerHTML = L.map(l => '<a href="' + ROOT + l[2] + '"' + (l[0] === active ? ' class="on"' : "") + ">" + l[1] + "</a>").join("");
}
