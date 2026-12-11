/* Effet "machine à écrire" sur le métier, avec plusieurs intitulés en boucle.
   Les intitulés changent avec la langue choisie (voir js/i18n.js). */
(function () {
    "use strict";

    const element = document.getElementById("metier");
    if (!element) return;

    // Intitulés français : lus dans l'attribut data-roles du HTML
    let rolesFr;
    try {
        rolesFr = JSON.parse(element.dataset.roles || "[]");
    } catch (e) {
        rolesFr = [];
    }
    if (!Array.isArray(rolesFr) || rolesFr.length === 0) {
        rolesFr = [element.textContent];
    }

    function rolesPourLangue() {
        if (window.I18N && window.I18N.langue() !== "fr") {
            const traduits = window.I18N.t("hero.roles");
            if (Array.isArray(traduits) && traduits.length > 0) return traduits;
        }
        return rolesFr;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const VITESSE_ECRITURE = 80;
    const VITESSE_EFFACEMENT = 40;
    const PAUSE = 1800;

    let roles = rolesPourLangue();
    let roleIndex = 0;
    let i = 0;
    let efface = false;
    let minuteur = null;

    function ecrire() {
        const texte = roles[roleIndex];

        if (!efface) {
            i++;
            element.textContent = texte.slice(0, i); // textContent : aucun risque d'injection HTML
            if (i >= texte.length) {
                efface = true;
                minuteur = setTimeout(ecrire, PAUSE);
                return;
            }
            minuteur = setTimeout(ecrire, VITESSE_ECRITURE);
        } else {
            i--;
            element.textContent = texte.slice(0, i);
            if (i <= 0) {
                efface = false;
                roleIndex = (roleIndex + 1) % roles.length;
            }
            minuteur = setTimeout(ecrire, VITESSE_EFFACEMENT);
        }
    }

    function demarrer(delai) {
        clearTimeout(minuteur);
        roles = rolesPourLangue();
        roleIndex = 0;
        i = 0;
        efface = false;

        // Animations réduites : on affiche simplement le premier intitulé
        if (reduceMotion) {
            element.textContent = roles[0];
            return;
        }
        element.textContent = "";
        minuteur = setTimeout(ecrire, delai);
    }

    // Changement de langue : on recommence avec les nouveaux intitulés
    document.addEventListener("langchange", () => demarrer(150));

    // Démarre après l'apparition du nom
    demarrer(900);
})();
