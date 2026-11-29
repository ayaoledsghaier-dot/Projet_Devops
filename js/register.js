// ==========================================
// 1. REDIRECTION SI DÉJÀ CONNECTÉ
// ==========================================

if (session()) {
  location.href = "dashboard.html";
}


// ==========================================
// 2. ÉLÉMENTS DU DOM
// ==========================================

const form = document.getElementById("rf");
const uField = document.getElementById("u");
const pField = document.getElementById("p");
const p2Field = document.getElementById("p2");
const errBox = document.getElementById("err");
const btn = document.getElementById("btn");
const strengthBox = document.getElementById("strength");
const strengthLabel = document.getElementById("strengthLabel");
const matchHelp = document.getElementById("matchHelp");

const REDIRECT_DELAY = 1500;


// ==========================================
// 3. GESTION DES ERREURS
// ==========================================

function showError(message, fields) {
  errBox.className = "err show-error";
  errBox.textContent = message;

  (fields || []).forEach(function (f) {
    f.classList.add("input-error");
    f.setAttribute("aria-invalid", "true");
  });

  if (fields && fields[0]) fields[0].focus();
}

function showSuccess(message) {
  errBox.className = "err show-success";
  errBox.textContent = message;
}

function clearError() {
  errBox.className = "err";
  errBox.textContent = "";

  [uField, pField, p2Field].forEach(function (f) {
    f.classList.remove("input-error");
    f.removeAttribute("aria-invalid");
  });
}


// ==========================================
// 4. FORCE DU MOT DE PASSE
// ==========================================

function passwordScore(p) {
  let score = 0;
  if (p.length >= 6) score++;
  if (p.length >= 10) score++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
  return p.length === 0 ? 0 : Math.max(1, score);
}

function updateStrength() {
  const score = passwordScore(pField.value);
  const labels = ["Force du mot de passe", "Faible", "Moyen", "Bon", "Excellent"];

  strengthBox.setAttribute("data-level", String(score));
  strengthLabel.textContent = labels[score];
}


// ==========================================
// 5. CORRESPONDANCE DES MOTS DE PASSE
// ==========================================

function updateMatch() {
  if (p2Field.value === "") {
    matchHelp.textContent = "";
    matchHelp.className = "field-help";
    return;
  }

  const same = pField.value === p2Field.value;

  matchHelp.textContent = same
    ? "✓ Les mots de passe correspondent."
    : "✗ Les mots de passe ne correspondent pas.";
  matchHelp.className = "field-help " + (same ? "help-ok" : "help-bad");
}


// ==========================================
// 6. ÉVÉNEMENTS DE SAISIE
// ==========================================

[uField, pField, p2Field].forEach(function (f) {
  f.addEventListener("input", clearError);
});

pField.addEventListener("input", function () {
  updateStrength();
  updateMatch();
});

p2Field.addEventListener("input", updateMatch);


// ==========================================
// 7. AFFICHER / MASQUER LES MOTS DE PASSE
// ==========================================

document.querySelectorAll(".toggle-password").forEach(function (button) {
  button.addEventListener("click", function () {
    const input = document.getElementById(button.dataset.target);
    const slash = button.querySelector(".eye-slash");
    const hidden = input.type === "password";

    input.type = hidden ? "text" : "password";
    slash.style.display = hidden ? "block" : "none";

    button.setAttribute(
      "aria-label",
      hidden ? "Masquer le mot de passe" : "Afficher le mot de passe"
    );
    button.setAttribute("aria-pressed", String(hidden));
  });
});


// ==========================================
// 8. VALIDATION ET INSCRIPTION
// ==========================================

form.addEventListener("submit", function (e) {
  e.preventDefault();
  clearError();

  const username = uField.value.trim();
  const password = pField.value;
  const confirm = p2Field.value;

  // Champs vides
  if (username === "" && password === "" && confirm === "") {
    showError("Veuillez remplir tous les champs.", [uField, pField, p2Field]);
    return;
  }

  if (username === "") {
    showError("Veuillez saisir un nom d’utilisateur.", [uField]);
    return;
  }

  if (password === "") {
    showError("Veuillez saisir un mot de passe.", [pField]);
    return;
  }

  if (confirm === "") {
    showError("Veuillez confirmer votre mot de passe.", [p2Field]);
    return;
  }

  // Règles métier (auth.js)
  const result = register(username, password, confirm);

  if (!result.ok) {
    let target = [uField];

    if (result.msg.indexOf("mot de passe") !== -1 &&
        result.msg.indexOf("correspondent") === -1) {
      target = [pField];
    } else if (result.msg.indexOf("correspondent") !== -1) {
      target = [p2Field];
    }

    showError(result.msg, target);
    return;
  }

  // Succès
  btn.disabled = true;
  btn.textContent = "Compte créé ✓";
  showSuccess("Compte créé avec succès ! Redirection vers la connexion…");

  setTimeout(function () {
    location.href = "index.html";
  }, REDIRECT_DELAY);
});