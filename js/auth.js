// Authentification simple (côté navigateur, pour projet pédagogique)
const USERS = [
  { u: "admin", p: "admin123", role: "Directeur" },
  { u: "secretaire", p: "sec123", role: "Secrétaire" }
];
const SKEY = "ecole_session";
const ROOT = location.pathname.includes("/pages/") ? "../" : "";

function login(u, p) {
  const x = USERS.find(a => a.u === u && a.p === p);
  if (!x) return false;
  sessionStorage.setItem(SKEY, JSON.stringify({ u: x.u, role: x.role }));
  return true;
}
function session() {
  try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { return null; }
}
function logout() {
  sessionStorage.removeItem(SKEY);
  location.href = ROOT + "index.html";
}
function guard() {
  if (!session()) location.href = ROOT + "index.html";
}
