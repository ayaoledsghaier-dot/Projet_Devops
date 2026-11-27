
// ==========================================
// 1. INITIALISATION DE LA PAGE
// ==========================================

layout("paiements");


// ==========================================
// 2. AFFICHAGE DES DONNÉES
// ==========================================

function render() {

    // Remplir la liste des élèves
    fillStudents("e3");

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
// 3. RÉINITIALISATION DU FORMULAIRE
// ==========================================

function reinitialiserFormulaire() {

    // Réinitialiser le formulaire
    $("f3").reset();

    // Désélectionner l'élève
    $("e3").selectedIndex = -1;

    // Désélectionner le mois
    $("m3").selectedIndex = -1;

    // Vider le montant
    $("v3").value = "";

    // Désélectionner tous les modes de paiement
    document.querySelectorAll('input[name="modePaiement"]')
        .forEach(option => {
            option.checked = false;
        });

    // Replacer le curseur sur le champ élève
    $("e3").focus();
}


// ==========================================
// 4. ENREGISTREMENT D'UN PAIEMENT
// ==========================================

$("f3").onsubmit = e => {

    // Empêcher le rechargement de la page
    e.preventDefault();

    // Vérifier la sélection de l'élève
    if (!$("e3").value) return;

    // Vérifier la sélection du mois
    if (!$("m3").value) return;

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

        // Mode de paiement sélectionné
        mode: modePaiement.value

    });


    // Sauvegarder le paiement
    save();

    // Actualiser les tableaux
    render();

    // Vider tous les champs après l'enregistrement
    reinitialiserFormulaire();

};


// ==========================================
// 5. AFFICHAGE INITIAL
// ==========================================

render();
