/* Scripts communs à toutes les pages */
(function () {
    "use strict";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Animations au défilement (AOS) — désactivées si l'utilisateur préfère moins d'animations
    if (window.AOS && !reduceMotion) {
        AOS.init({
            duration: 600,
            easing: "ease-out",
            once: true,
            offset: 40
        });
    } else {
        // Sans AOS (bibliothèque bloquée, ou animations réduites) : le contenu reste toujours visible
        document.querySelectorAll("[data-aos]").forEach((el) => el.removeAttribute("data-aos"));
    }

    // Navbar : fond plus opaque après défilement
    const navbar = document.querySelector(".navbar-glass");
    if (navbar) {
        const onScroll = () => navbar.classList.toggle("is-scrolled", window.scrollY > 20);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Fermer le menu mobile après un clic sur un lien
    const collapseEl = document.getElementById("navbarSupportedContent");
    if (collapseEl && window.bootstrap) {
        collapseEl.querySelectorAll(".nav-link").forEach((link) => {
            link.addEventListener("click", () => {
                const instance = bootstrap.Collapse.getInstance(collapseEl);
                if (instance) instance.hide();
            });
        });
    }

    // Année courante dans le pied de page
    document.querySelectorAll(".js-year").forEach((el) => {
        el.textContent = String(new Date().getFullYear());
    });
})();
