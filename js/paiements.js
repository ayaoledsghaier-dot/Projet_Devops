
// ==========================================
// 1. INITIALISATION DE LA PAGE
// ==========================================

layout("paiements");


// ==========================================
// 2. PRÉPARATION DE LA LISTE DES ÉLÈVES
// ==========================================

function preparerListeEleves() {

    // Récupérer les élèves enregistrés
    fillStudents("e3");

    // Récupérer la liste déroulante
    const listeEleves = $("e3");

    // Supprimer les anciennes options indicatives
    Array.from(listeEleves.options).forEach(option => {

        if (option.value === "") {
            option.remove();
        }

    });

    // Créer le texte indicatif
    const option = document.createElement("option");

    option.value = "";
    option.textContent = "Sélectionner un élève";

    // Empêcher la sélection comme valeur valide
    option.disabled = true;
    option.defaultSelected = true;

    // Ajouter le texte au début de la liste
    listeEleves.prepend(option);

    // Afficher le texte indicatif
    listeEleves.value = "";
}


// ==========================================
// 3. INITIALISATION DE LA DATE DU PAIEMENT
// ==========================================

function initialiserDatePaiement() {

    // Récupérer la date actuelle
    const aujourdHui = new Date();

    // Récupérer l'année
    const annee = aujourdHui.getFullYear();

    // Récupérer le mois
    const mois = String(
        aujourdHui.getMonth() + 1
    ).padStart(2, "0");

    // Récupérer le jour
    const jour = String(
        aujourdHui.getDate()
    ).padStart(2, "0");

    // Afficher automatiquement la date du jour
    $("datePaiement").value = `${annee}-${mois}-${jour}`;

}


// ==========================================
// 4. AFFICHAGE DES DONNÉES
// ==========================================

function render() {

    // Préparer la liste des élèves
    preparerListeEleves();

    // Afficher la situation par élève
    $("sit").innerHTML = rows(

        ["Élève", "Frais/mois", "Total payé", "Mois payés"],

        db.st.map(s => {

            const p = db.pay.filter(x => x.sid === s.id);

            return "<tr><td>" + esc(s.name) +
                "</td><td>" + s.fee + " DT" +
                "</td><td>" +
                p.reduce((a, x) => a + x.v, 0) + " DT" +
                "</td><td>" + p.length +
                "</td></tr>";

        }),

        "Aucun élève."
    );


    // Afficher l'historique des paiements
    $("tb3").innerHTML = rows(

        ["Élève", "Mois", "Montant", ""],

        db.pay.map(p =>

            "<tr><td>" + nm(p.sid) +
            "</td><td>" + p.m +
            "</td><td>" + p.v + " DT" +
            "</td>" + delBtn("pay", p.id) +
            "</tr>"

        ),

        "Aucun paiement."
    );
}


// ==========================================
// 5. RÉINITIALISATION DU FORMULAIRE
// ==========================================

function reinitialiserFormulaire() {

    // Réinitialiser le formulaire
    $("f3").reset();

    // Réafficher "Sélectionner un élève"
    $("e3").value = "";

    // Réafficher "Sélectionner un mois"
    $("m3").value = "";

    // Réafficher "Saisir le montant"
    $("v3").value = "";

    // Réinitialiser la date à la date du jour
    initialiserDatePaiement();

    // Désélectionner tous les modes de paiement
    document.querySelectorAll('input[name="modePaiement"]')
        .forEach(option => {
            option.checked = false;
        });

    // Replacer le curseur sur le champ élève
    $("e3").focus();
}


// ==========================================
// 6. MESSAGE DE CONFIRMATION
// ==========================================

// Variable permettant de gérer la durée du message
let minuterieConfirmation;

// Fonction d'affichage du message
function afficherConfirmation() {

    // Récupérer le message de confirmation
    const message = $("messagePaiement");

    // Annuler l'ancienne minuterie si nécessaire
    clearTimeout(minuterieConfirmation);

    // Afficher le message de réussite
    message.hidden = false;

    // Masquer automatiquement le message après 5 secondes
    minuterieConfirmation = setTimeout(() => {

        message.hidden = true;

    }, 5000);

}


// ==========================================
// 7. ENREGISTREMENT D'UN PAIEMENT
// ==========================================

$("f3").onsubmit = e => {

    // Empêcher le rechargement de la page
    e.preventDefault();

    // Vérifier la sélection de l'élève
    if (!$("e3").value) return;

    // Vérifier la sélection du mois
    if (!$("m3").value) return;

    // Vérifier que la date est renseignée
    if (!$("datePaiement").value) return;

    // Récupérer le mode de paiement sélectionné
    const modePaiement = document.querySelector(
        'input[name="modePaiement"]:checked'
    );

    // Vérifier qu'un mode de paiement est sélectionné
    if (!modePaiement) return;


    // Ajouter le nouveau paiement
    db.pay.push({

        // Identifiant du paiement
        id: uid(),

        // Identifiant de l'élève
        sid: $("e3").value,

        // Mois du paiement
        m: $("m3").value,

        // Montant du paiement
        v: +$("v3").value,

        // Date réelle du paiement
        date: $("datePaiement").value,

        // Mode de paiement sélectionné
        mode: modePaiement.value

    });


    // Sauvegarder le paiement
    save();

    // Actualiser les tableaux
    render();

    // Réinitialiser tous les champs
    reinitialiserFormulaire();

    // Afficher le message de confirmation
    afficherConfirmation();

};


// ==========================================
// 8. AFFICHAGE INITIAL
// ==========================================

// Afficher les données
render();

// Afficher automatiquement la date du jour
initialiserDatePaiement();
