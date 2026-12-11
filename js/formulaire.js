/* Formulaire de contact : validation côté client, jeton CSRF et envoi en AJAX */
(function () {
    "use strict";

    const form = document.getElementById("contactForm");
    if (!form) return;

    const toast = document.getElementById("toast");
    const button = form.querySelector("button[type='submit']");
    const buttonLabel = button.querySelector(".button-label");
    const csrfInput = document.getElementById("csrf_token");
    const message = document.getElementById("message");
    const counter = document.getElementById("message-counter");
    const MAX_MESSAGE = 2000;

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
    const langue = () => (window.I18N ? window.I18N.langue() : "fr");

    let toastTimer = null;

    function showToast(texte, type) {
        clearTimeout(toastTimer);
        toast.textContent = texte; // textContent : jamais d'HTML injecté
        toast.className = "toast-notif " + (type === "success" ? "success" : "error") + " show";
        toastTimer = setTimeout(() => toast.classList.remove("show"), 5000);
    }

    // ---- Jeton CSRF ----
    async function chargerJeton() {
        try {
            const response = await fetch("contact.php?action=token", {
                method: "GET",
                credentials: "same-origin",
                headers: { "Accept": "application/json" }
            });
            const data = await response.json();
            if (data && typeof data.token === "string") {
                csrfInput.value = data.token;
            }
        } catch (e) {
            // Le serveur refusera l'envoi sans jeton ; l'erreur sera affichée à ce moment-là
        }
    }
    chargerJeton();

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

    // ---- Envoi ----
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const champsInvalides = Object.keys(regles).filter((nomChamp) => !validerChamp(nomChamp));
        if (champsInvalides.length > 0) {
            form.elements[champsInvalides[0]].focus();
            showToast(t("form.fix"), "error");
            return;
        }

        if (!csrfInput.value) {
            await chargerJeton();
        }

        setLoading(true);

        const donnees = new FormData(form);
        donnees.append("lang", langue()); // le serveur répond dans la langue choisie

        try {
            const response = await fetch("contact.php", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Accept": "application/json", "X-Requested-With": "XMLHttpRequest" },
                body: donnees
            });

            const contentType = response.headers.get("Content-Type") || "";
            const data = contentType.includes("application/json") ? await response.json() : null;

            if (response.ok && data && data.success) {
                showToast(data.message || t("form.success"), "success");
                form.reset();
                majCompteur();
                Object.keys(regles).forEach((n) => {
                    form.elements[n].classList.remove("is-invalid");
                    form.elements[n].removeAttribute("aria-invalid");
                });
            } else {
                showToast((data && data.message) || t("form.error"), "error");
            }

            // Nouveau jeton après chaque tentative (le jeton est à usage unique)
            if (data && typeof data.token === "string") {
                csrfInput.value = data.token;
            } else {
                chargerJeton();
            }
        } catch (error) {
            showToast(t("form.network"), "error");
        } finally {
            setLoading(false);
        }
    });
})();
