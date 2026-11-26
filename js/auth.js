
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
// 4. VALIDATION DE LA SESSION
// ==========================================

function session() {

  try {

    // Récupérer la session enregistrée
    const data = JSON.parse(
      sessionStorage.getItem(SKEY)
    );

    // Vérifier si une session existe
    if (!data) {
      return null;
    }

    // Vérifier la validité des informations
    if (
      typeof data.u !== "string" ||
      typeof data.role !== "string"
    ) {

      sessionStorage.removeItem(SKEY);
      return null;

    }

    // Vérifier que le compte et le rôle existent
    const user = USERS.find(
      a => a.u === data.u && a.role === data.role
    );

    if (!user) {

      sessionStorage.removeItem(SKEY);
      return null;

    }

    // Retourner la session valide
    return data;

  } catch (e) {

    // Supprimer une session corrompue
    sessionStorage.removeItem(SKEY);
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

  // Vérifier si la session est valide
  if (!session()) {

    location.href = ROOT + "index.html";

  }

}
