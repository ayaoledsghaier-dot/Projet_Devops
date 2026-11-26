
// ==========================================
// 1. COMPTES UTILISATEURS
// ==========================================

// Authentification simple pour un projet pédagogique

const USERS = [
  {
    u: "admin",
    p: "admin123",
    role: "Directeur"
  },
  {
    u: "secretaire",
    p: "sec123",
    role: "Secrétaire"
  }
];


// ==========================================
// 2. CONFIGURATION DE LA SESSION
// ==========================================

const SKEY = "ecole_session";

const ROOT = location.pathname.includes("/pages/")
  ? "../"
  : "";


// ==========================================
// 3. CONNEXION DE L'UTILISATEUR
// ==========================================

function login(u, p) {

  // Rechercher un utilisateur correspondant
  const x = USERS.find(
    a => a.u === u && a.p === p
  );

  // Identifiants incorrects
  if (!x) {
    return false;
  }

  // Enregistrer la session
  sessionStorage.setItem(
    SKEY,
    JSON.stringify({
      u: x.u,
      role: x.role
    })
  );

  // Connexion réussie
  return true;

}


// ==========================================
// 4. RÉCUPÉRATION DE LA SESSION
// ==========================================

function session() {

  try {

    return JSON.parse(
      sessionStorage.getItem(SKEY)
    );

  } catch (e) {

    return null;

  }

}


// ==========================================
// 5. DÉCONNEXION
// ==========================================

function logout() {

  // Supprimer la session
  sessionStorage.removeItem(SKEY);

  // Rediriger vers la page de connexion
  location.href = ROOT + "index.html";

}


// ==========================================
// 6. PROTECTION DES PAGES
// ==========================================

function guard() {

  // Vérifier si l'utilisateur est connecté
  if (!session()) {

    location.href = ROOT + "index.html";

  }

}
