// ==========================================
// 5. RÉINITIALISATION DU FORMULAIRE
// ==========================================

function reinitialiserFormulaire() {

    // Réinitialiser le formulaire
    $("f3").reset();

    // Vider la sélection de l'élève
    $("e3").value = "";

    // Vider la sélection du mois
    $("m3").value = "";

    // Vider le montant
    $("v3").value = "";

    // Vider la date du paiement
    $("datePaiement").value = "";

    // Désélectionner tous les modes de paiement
    document.querySelectorAll('input[name="modePaiement"]')
        .forEach(option => {
            option.checked = false;
        });

    // Replacer le curseur sur le champ élève
    $("e3").focus();
}