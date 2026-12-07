// test automatique 1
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
// 2. CONFIGURATION
// ==========================================

const SKEY = "ecole_session";
const UKEY = "ecole_users";
const DEFAULT_ROLE = "Secrétaire";

const ROOT = location.pathname.includes("/pages/")
  ? "../"
  : "";


// ==========================================
// 3. GESTION DES COMPTES INSCRITS
// ==========================================

// Récupérer les comptes créés via l'inscription
function customUsers() {

  try {

    const users = JSON.parse(localStorage.getItem(UKEY));

    return Array.isArray(users) ? users : [];

  } catch (e) {

    return [];

  }

}


// Combiner les comptes prédéfinis et les comptes inscrits
function allUsers() {

  return USERS.concat(customUsers());

}


// ==========================================
// 4. CONNEXION DE L'UTILISATEUR
// ==========================================

function login(u, p) {

  // Rechercher un utilisateur correspondant
  const x = allUsers().find(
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

  return true;

}


// ==========================================
// 5. INSCRIPTION D'UN UTILISATEUR
// ==========================================

// Retourne { ok: true } ou { ok: false, msg: "..." }

function register(u, p, p2) {

  u = (u || "").trim();

  // Vérifier le nom d'utilisateur
  if (u.length < 3) {

    return {
      ok: false,
      msg: "Le nom d’utilisateur doit contenir au moins 3 caractères."
    };

  }

  // Vérifier les caractères autorisés
  if (!/^[A-Za-z0-9_.-]+$/.test(u)) {

    return {
      ok: false,
      msg: "Nom d’utilisateur : lettres, chiffres, point, tiret et underscore uniquement."
    };

  }

  // Vérifier la longueur du mot de passe
  if (!p || p.length < 6) {

    return {
      ok: false,
      msg: "Le mot de passe doit contenir au moins 6 caractères."
    };

  }

  // Vérifier la confirmation du mot de passe
  if (p !== p2) {

    return {
      ok: false,
      msg: "Les mots de passe ne correspondent pas."
    };

  }

  // Vérifier si le nom d'utilisateur existe déjà
  if (
    allUsers().some(
      a => a.u.toLowerCase() === u.toLowerCase()
    )
  ) {

    return {
      ok: false,
      msg: "Ce nom d’utilisateur existe déjà."
    };

  }

  // Récupérer les comptes personnalisés
  const list = customUsers();

  // Ajouter le nouveau compte
  list.push({
    u: u,
    p: p,
    role: DEFAULT_ROLE
  });

  // Enregistrer les comptes dans le navigateur
  try {

    localStorage.setItem(
      UKEY,
      JSON.stringify(list)
    );

  } catch (e) {

    return {
      ok: false,
      msg: "Impossible d’enregistrer le compte sur ce navigateur."
    };

  }

  return {
    ok: true
  };

}


// ==========================================
// 6. VALIDATION DE LA SESSION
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
    const user = allUsers().find(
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
// 7. DÉCONNEXION
// ==========================================

function logout() {

  // Supprimer la session
  sessionStorage.removeItem(SKEY);

  // Rediriger vers la page de connexion
  location.href = ROOT + "index.html";

}


// ==========================================
// 8. PROTECTION DES PAGES
// ==========================================

function guard() {

  // Vérifier si la session est valide
  if (!session()) {

    location.href = ROOT + "index.html";

  }

}
