/* Formulaire de contact : validation côté client et envoi en AJAX via Web3Forms.
   GitHub Pages n'exécute pas de PHP : le message est transmis à Web3Forms, qui
   l'envoie par e-mail. La clé d'accès se trouve dans contact.html (champ caché
   "access_key") ; elle est publique par conception. */
(function () {
    "use strict";

    const form = document.getElementById("contactForm");
    if (!form) return;

    const ENDPOINT = "https://api.web3forms.com/submit";
    const CLE_EXEMPLE = "TU_CLAVE_DE_WEB3FORMS";
    const MIN_SECONDES_AVANT_ENVOI = 3; // un humain met plus de 3 s à remplir le formulaire

    const toast = document.getElementById("toast");
    const button = form.querySelector("button[type='submit']");
    const buttonLabel = button.querySelector(".button-label");
    const message = document.getElementById("message");
    const counter = document.getElementById("message-counter");
    const MAX_MESSAGE = 2000;
    const ouverture = Date.now();

    // Traduction d'un message (js/i18n.js). Sans i18n.js, on garde le français.
    const FR = {
        "form.err.prenom": "Prénom invalide (2 à 50 lettres).",
        "form.err.nom": "Nom invalide (2 à 50 lettres).",
        "form.err.email": "Adresse email invalide.",
        "form.err.tel": "Numéro de téléphone invalide.",
        "form.err.message": "Le message doit contenir entre 10 et 2000 caractères.",
        "form.fix": "Veuillez corriger les champs indiqués.",
        "form.sending": "Envoi en cours...",
        "form.submit": "Envoyer le message",
        "form.success": "Message envoyé avec succès ✔",
        "form.error": "Erreur lors de l'envoi ✖",
        "form.network": "Connexion impossible au serveur ✖"
    };
    const t = (cle) => (window.I18N ? window.I18N.t(cle) : FR[cle] || cle);

    let toastTimer = null;

    function showToast(texte, type) {
        clearTimeout(toastTimer);
        toast.textContent = texte; // textContent : jamais d'HTML injecté
        toast.className = "toast-notif " + (type === "success" ? "success" : "error") + " show";
        toastTimer = setTimeout(() => toast.classList.remove("show"), 5000);
    }

    // ---- Compteur de caractères ----
    function majCompteur() {
        const longueur = message.value.length;
        counter.textContent = longueur + " / " + MAX_MESSAGE;
        counter.classList.toggle("limit", longueur >= MAX_MESSAGE * 0.9);
    }
    message.addEventListener("input", majCompteur);
    majCompteur();

    // ---- Validation ----
    const regles = {
        prenom: (v) => /^[\p{L}' -]{2,50}$/u.test(v) || t("form.err.prenom"),
        nom: (v) => /^[\p{L}' -]{2,50}$/u.test(v) || t("form.err.nom"),
        email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254) || t("form.err.email"),
        telephone: (v) => v === "" || /^[0-9+\s().-]{6,20}$/.test(v) || t("form.err.tel"),
        message: (v) => (v.length >= 10 && v.length <= MAX_MESSAGE) || t("form.err.message")
    };

    function validerChamp(nomChamp) {
        const champ = form.elements[nomChamp];
        const erreur = document.getElementById(nomChamp + "-error");
        const resultat = regles[nomChamp](champ.value.trim());
        const valide = resultat === true;

        champ.classList.toggle("is-invalid", !valide);
        champ.setAttribute("aria-invalid", String(!valide));
        if (erreur) erreur.textContent = valide ? "" : resultat;
        return valide;
    }

    Object.keys(regles).forEach((nomChamp) => {
        const champ = form.elements[nomChamp];
        champ.addEventListener("blur", () => {
            if (champ.value.trim() !== "") validerChamp(nomChamp);
        });
        champ.addEventListener("input", () => {
            if (champ.classList.contains("is-invalid")) validerChamp(nomChamp);
        });
    });

    // Changement de langue : on retraduit les erreurs déjà affichées
    document.addEventListener("langchange", () => {
        Object.keys(regles).forEach((nomChamp) => {
            if (form.elements[nomChamp].classList.contains("is-invalid")) validerChamp(nomChamp);
        });
    });

    function setLoading(etat) {
        button.disabled = etat;
        button.classList.toggle("loading", etat);
        buttonLabel.textContent = etat ? t("form.sending") : t("form.submit");
    }

    function reinitialiser() {
        form.reset();
        majCompteur();
        Object.keys(regles).forEach((n) => {
            form.elements[n].classList.remove("is-invalid");
            form.elements[n].removeAttribute("aria-invalid");
        });
    }

    const valeur = (nomChamp) => form.elements[nomChamp].value.trim();

    // ---- Envoi ----
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const champsInvalides = Object.keys(regles).filter((nomChamp) => !validerChamp(nomChamp));
        if (champsInvalides.length > 0) {
            form.elements[champsInvalides[0]].focus();
            showToast(t("form.fix"), "error");
            return;
        }

        // Anti-spam : champ piège rempli ou envoi trop rapide.
        // On affiche un faux succès pour ne pas renseigner les robots, et rien n'est envoyé.
        if (valeur("botcheck") !== "" || Date.now() - ouverture < MIN_SECONDES_AVANT_ENVOI * 1000) {
            showToast(t("form.success"), "success");
            reinitialiser();
            return;
        }

        const cleAcces = valeur("access_key");
        if (cleAcces === "" || cleAcces === CLE_EXEMPLE) {
            console.error("Formulaire : ajoutez votre clé Web3Forms dans contact.html (champ access_key).");
            showToast(t("form.error"), "error");
            return;
        }

        setLoading(true);

        // Supprime tout retour à la ligne (protection contre l'injection d'en-têtes)
        const nomComplet = (valeur("prenom") + " " + valeur("nom")).replace(/[\r\n]/g, "");

        const donnees = {
            access_key: cleAcces,
            subject: valeur("subject") + " - " + nomComplet,
            from_name: valeur("from_name"),
            name: nomComplet,
            email: valeur("email"),          // Web3Forms l'utilise comme adresse de réponse
            phone: valeur("telephone") || "-",
            message: valeur("message")
        };

        try {
            const response = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(donnees)
            });
            const data = await response.json().catch(() => null);

            if (response.ok && data && data.success) {
                showToast(t("form.success"), "success");
                reinitialiser();
            } else {
                showToast(t("form.error"), "error");
            }
        } catch (error) {
            showToast(t("form.network"), "error");
        } finally {
            setLoading(false);
        }
    });
})();
