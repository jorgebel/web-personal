/* ==========================================================================
   Traductions du site (FR par défaut, ES, EN)

   Fonctionnement :
   - Le texte FRANÇAIS est écrit directement dans le HTML (langue par défaut).
   - Chaque élément traduisible porte un attribut :
       data-i18n="clé"            -> remplace le texte (textContent)
       data-i18n-html="clé"       -> remplace le contenu HTML (uniquement pour
                                     nos propres textes ci-dessous, jamais pour
                                     des données saisies par un utilisateur)
       data-i18n-attr="attribut:clé; attribut2:clé2"
                                  -> traduit des attributs (placeholder, alt,
                                     aria-label, content...)
   - Au chargement, le français d'origine est mémorisé pour pouvoir y revenir.
   - Le choix est enregistré dans localStorage et conservé sur toutes les pages.
   ========================================================================== */
(function () {
    "use strict";

    const LANGUES = ["fr", "es", "en"];
    const LANGUE_DEFAUT = "fr";
    const CLE_STOCKAGE = "langue";

    const TRADUCTIONS = {
        /* Français : uniquement les textes qui n'existent pas dans le HTML
           (messages générés par JavaScript). Le reste est lu dans la page. */
        fr: {
            "form.err.prenom": "Prénom invalide (2 à 50 lettres).",
            "form.err.nom": "Nom invalide (2 à 50 lettres).",
            "form.err.email": "Adresse email invalide.",
            "form.err.tel": "Numéro de téléphone invalide.",
            "form.err.message": "Le message doit contenir entre 10 et 2000 caractères.",
            "form.fix": "Veuillez corriger les champs indiqués.",
            "form.sending": "Envoi en cours...",
            "form.success": "Message envoyé avec succès ✔",
            "form.error": "Erreur lors de l'envoi ✖",
            "form.network": "Connexion impossible au serveur ✖"
        },

        es: {
            /* --- Commun --- */
            "skip": "Ir al contenido",
            "nav.aria": "Navegación principal",
            "nav.toggle": "Abrir el menú",
            "nav.home": "Inicio",
            "nav.about": "Sobre mí",
            "nav.contact": "Contacto",
            "lang.aria": "Elegir idioma",
            "footer.rights": "Todos los derechos reservados.",
            "footer.home": "Inicio",
            "footer.about": "Sobre mí",
            "footer.contact": "Contacto",

            /* --- Accueil --- */
            "index.title": "Jorge Beltran Bravo | Desarrollador Web",
            "index.desc": "Jorge Beltran Bravo, desarrollador web junior: creación de aplicaciones web modernas, eficientes y responsive con HTML, CSS, JavaScript, PHP y MySQL.",
            "hero.photoAlt": "Foto de Jorge Beltran Bravo",
            "hero.status": "Abierto a nuevas oportunidades",
            "hero.roleSr": "Desarrollador web junior",
            "hero.roles": ["Desarrollador web junior", "Desarrollador PHP & MySQL", "Apasionado del frontend", "Creador de experiencias web"],
            "hero.intro": "Transformo ideas en aplicaciones web modernas, eficientes y responsive, con especial atención a la experiencia de usuario y a la calidad del código.",
            "hero.ctaContact": "Contactarme",
            "hero.ctaMore": "Saber más",
            "pres.eyebrow": "Presentación",
            "pres.title": "Crear, aprender y <span class=\"text-gradient\">evolucionar</span>",
            "pres.lead": "Desarrollo de aplicaciones web modernas, eficientes y responsive, con especial atención a la experiencia de usuario y a la calidad del código.",
            "pres.text": "Apasionado por el desarrollo web, me gusta transformar ideas en proyectos concretos a través del código. Curioso, motivado y en constante aprendizaje, desarrollo soluciones modernas en frontend y backend, buscando siempre progresar y afrontar nuevos retos.",
            "stat.front": "Interfaces responsive",
            "stat.langs": "Idiomas",
            "stat.motivation": "Motivación",
            "skills.eyebrow": "Competencias",
            "skills.title": "Mis competencias",
            "skills.intro": "Tecnologías y herramientas que utilizo para desarrollar aplicaciones web modernas y eficaces.",
            "skills.front.text": "Interfaces responsive, accesibles y cuidadas, pensadas para ofrecer la mejor experiencia de usuario.",
            "skills.back.text": "Aplicaciones completas del lado del servidor y bases de datos estructuradas, fiables y fáciles de mantener.",
            "skills.quality.title": "Calidad y rendimiento",
            "skills.quality.text": "Optimización del rendimiento, buenas prácticas de seguridad y código limpio para soluciones rápidas y duraderas.",
            "tag.performance": "Rendimiento",
            "tag.security": "Seguridad",
            "tech.eyebrow": "Tecnologías",
            "tech.title": "Stack técnico del sitio",
            "cta.title": "¿Tienes un proyecto en mente?",
            "cta.text": "Busco nuevas oportunidades para aprender, contribuir a proyectos concretos y seguir creciendo. ¡Hablemos!",
            "cta.button": "Iniciar la conversación",

            /* --- À propos --- */
            "about.title": "Sobre mí | Jorge Beltran Bravo",
            "about.desc": "Sobre Jorge Beltran Bravo: desarrollador web junior en Francia, con una trayectoria atípica y apasionado por crear experiencias web modernas.",
            "about.eyebrow": "Sobre mí",
            "about.h1": "Sobre <span class=\"text-gradient\">mí</span>",
            "about.lead": "Desarrollador web junior con base en Francia, apasionado por crear experiencias web modernas, rápidas e intuitivas.",
            "about.p1": "Me gusta transformar ideas en interfaces concretas combinando diseño, lógica y código limpio.",
            "about.p2": "Mi trayectoria es atípica: tras estudiar administración y finanzas y una primera experiencia en el sector bancario, decidí reorientarme hacia el desarrollo web, un ámbito que encaja mejor con mi forma de pensar y de crear.",
            "about.p3": "Hoy trabajo con HTML, CSS, JavaScript, PHP y MySQL, y desarrollo proyectos personales para progresar cada día. Doy mucha importancia a la sencillez, al rendimiento y a la experiencia de usuario.",
            "about.p4": "En constante evolución, busco incorporarme a un entorno estimulante donde pueda aprender rápidamente, contribuir a proyectos concretos y seguir creciendo como desarrollador.",
            "info.location": "Ubicación",
            "info.locationVal": "Francia",
            "info.tech": "Tecnologías preferidas",
            "info.langs": "Idiomas",
            "info.langsVal": "Español, francés e inglés",
            "info.goal": "Objetivo",
            "info.goalVal": "Diseñar aplicaciones web eficientes, fiables y adaptadas a las necesidades de los usuarios",
            "path.eyebrow": "Trayectoria",
            "path.title": "Una trayectoria <span class=\"text-gradient\">atípica</span>",
            "path.text": "De las finanzas al código: una reconversión elegida que me aporta rigor, capacidad de organización y comprensión de las necesidades del negocio.",
            "tl.1.t": "Estudios de administración y finanzas",
            "tl.1.d": "Una base sólida en gestión, análisis y rigor.",
            "tl.2.t": "Primera experiencia en el sector bancario",
            "tl.2.d": "Descubrimiento del mundo profesional y de las exigencias de fiabilidad.",
            "tl.3.t": "8 años de experiencia en logística",
            "tl.3.d": "Acostumbrado a trabajar bajo presión, gestionar prioridades y tomar decisiones rápidas y eficaces.",
            "tl.4.t": "Reconversión hacia el desarrollo web",
            "tl.4.d": "HTML, CSS, JavaScript, PHP y MySQL: proyectos personales para progresar cada día.",
            "cta2.title": "¿Quieres que trabajemos juntos?",
            "cta2.text": "Estaré encantado de hablar sobre tu proyecto o una oportunidad.",
            "cta2.button": "Contactarme",

            /* --- Contact --- */
            "contact.title": "Contacto | Jorge Beltran Bravo",
            "contact.desc": "Contacta con Jorge Beltran Bravo, desarrollador web junior, para un proyecto o una oportunidad.",
            "contact.eyebrow": "Contacto",
            "contact.h1": "Hablemos de tu <span class=\"text-gradient\">proyecto</span>",
            "contact.intro": "¿Una pregunta, una oportunidad o una idea que quieres hacer realidad? Escríbeme y te responderé lo antes posible.",
            "contact.linkedinSub": "Visita mi perfil",
            "form.hp": "No rellenar",
            "form.prenom": "Nombre",
            "form.prenom.ph": "Tu nombre",
            "form.nom": "Apellido",
            "form.nom.ph": "Tu apellido",
            "form.email": "Email",
            "form.email.ph": "tu@ejemplo.com",
            "form.tel": "Teléfono",
            "form.optional": "(opcional)",
            "form.message": "Mensaje",
            "form.message.ph": "Cuéntame tu proyecto...",
            "form.submit": "Enviar el mensaje",
            "form.note": "Tu mensaje se envía de forma segura a través del servicio Web3Forms. Tus datos solo se utilizan para responderte.",
            "form.err.prenom": "Nombre no válido (de 2 a 50 letras).",
            "form.err.nom": "Apellido no válido (de 2 a 50 letras).",
            "form.err.email": "Dirección de email no válida.",
            "form.err.tel": "Número de teléfono no válido.",
            "form.err.message": "El mensaje debe tener entre 10 y 2000 caracteres.",
            "form.fix": "Por favor, corrige los campos indicados.",
            "form.sending": "Enviando...",
            "form.success": "Mensaje enviado correctamente ✔",
            "form.error": "Error al enviar el mensaje ✖",
            "form.network": "No se ha podido conectar con el servidor ✖"
        },

        en: {
            /* --- Common --- */
            "skip": "Skip to content",
            "nav.aria": "Main navigation",
            "nav.toggle": "Open menu",
            "nav.home": "Home",
            "nav.about": "About me",
            "nav.contact": "Contact",
            "lang.aria": "Choose language",
            "footer.rights": "All rights reserved.",
            "footer.home": "Home",
            "footer.about": "About",
            "footer.contact": "Contact",

            /* --- Home --- */
            "index.title": "Jorge Beltran Bravo | Web Developer",
            "index.desc": "Jorge Beltran Bravo, junior web developer: building modern, high-performance and responsive web applications with HTML, CSS, JavaScript, PHP and MySQL.",
            "hero.photoAlt": "Photo of Jorge Beltran Bravo",
            "hero.status": "Open to new opportunities",
            "hero.roleSr": "Junior web developer",
            "hero.roles": ["Junior web developer", "PHP & MySQL developer", "Frontend enthusiast", "Web experience creator"],
            "hero.intro": "I turn ideas into modern, high-performance and responsive web applications, with a strong focus on user experience and code quality.",
            "hero.ctaContact": "Contact me",
            "hero.ctaMore": "Learn more",
            "pres.eyebrow": "Introduction",
            "pres.title": "Create, learn and <span class=\"text-gradient\">grow</span>",
            "pres.lead": "Building modern, high-performance and responsive web applications, with a strong focus on user experience and code quality.",
            "pres.text": "Passionate about web development, I enjoy turning ideas into real projects through code. Curious, motivated and always learning, I build modern frontend and backend solutions while constantly striving to improve and take on new challenges.",
            "stat.front": "Responsive interfaces",
            "stat.langs": "Languages spoken",
            "stat.motivation": "Motivation",
            "skills.eyebrow": "Skills",
            "skills.title": "My skills",
            "skills.intro": "Technologies and tools I use to build modern and efficient web applications.",
            "skills.front.text": "Responsive, accessible and polished interfaces, designed to deliver the best user experience.",
            "skills.back.text": "Complete server-side applications and well-structured, reliable and maintainable databases.",
            "skills.quality.title": "Quality & performance",
            "skills.quality.text": "Performance optimisation, security best practices and clean code for fast and long-lasting solutions.",
            "tag.performance": "Performance",
            "tag.security": "Security",
            "tech.eyebrow": "Technologies",
            "tech.title": "This site's tech stack",
            "cta.title": "Have a project in mind?",
            "cta.text": "I'm looking for new opportunities to learn, contribute to real projects and keep growing. Let's talk!",
            "cta.button": "Start the conversation",

            /* --- About --- */
            "about.title": "About me | Jorge Beltran Bravo",
            "about.desc": "About Jorge Beltran Bravo: junior web developer based in France, with an unconventional background and a passion for building modern web experiences.",
            "about.eyebrow": "About",
            "about.h1": "About <span class=\"text-gradient\">me</span>",
            "about.lead": "Junior web developer based in France, passionate about creating modern, fast and intuitive web experiences.",
            "about.p1": "I enjoy turning ideas into tangible interfaces by combining design, logic and clean code.",
            "about.p2": "My background is unconventional: after studying business administration and finance and a first job in the banking sector, I chose to move into web development, a field that better matches the way I think and create.",
            "about.p3": "Today I work with HTML, CSS, JavaScript, PHP and MySQL, and I build personal projects to keep improving every day. I place great importance on simplicity, performance and user experience.",
            "about.p4": "Always evolving, I'm looking to join a stimulating environment where I can learn quickly, contribute to real projects and keep growing as a developer.",
            "info.location": "Location",
            "info.locationVal": "France",
            "info.tech": "Favourite technologies",
            "info.langs": "Languages",
            "info.langsVal": "Spanish, French and English",
            "info.goal": "Goal",
            "info.goalVal": "Build high-performance, reliable web applications tailored to users' needs",
            "path.eyebrow": "Background",
            "path.title": "An unconventional <span class=\"text-gradient\">path</span>",
            "path.text": "From finance to code: a deliberate career change that brings me rigour, strong organisational skills and an understanding of business needs.",
            "tl.1.t": "Studies in business administration and finance",
            "tl.1.d": "A solid foundation in management, analysis and rigour.",
            "tl.2.t": "First experience in the banking sector",
            "tl.2.d": "Discovering the professional world and its high standards of reliability.",
            "tl.3.t": "8 years of experience in logistics",
            "tl.3.d": "Used to working under pressure, managing priorities and making quick, effective decisions.",
            "tl.4.t": "Career change into web development",
            "tl.4.d": "HTML, CSS, JavaScript, PHP and MySQL: personal projects to keep improving every day.",
            "cta2.title": "Want to work together?",
            "cta2.text": "I'd be happy to talk about your project or an opportunity.",
            "cta2.button": "Contact me",

            /* --- Contact --- */
            "contact.title": "Contact | Jorge Beltran Bravo",
            "contact.desc": "Get in touch with Jorge Beltran Bravo, junior web developer, about a project or an opportunity.",
            "contact.eyebrow": "Contact",
            "contact.h1": "Let's talk about your <span class=\"text-gradient\">project</span>",
            "contact.intro": "A question, an opportunity or an idea you'd like to bring to life? Write to me and I'll get back to you as soon as possible.",
            "contact.linkedinSub": "View my profile",
            "form.hp": "Do not fill in",
            "form.prenom": "First name",
            "form.prenom.ph": "Your first name",
            "form.nom": "Last name",
            "form.nom.ph": "Your last name",
            "form.email": "Email",
            "form.email.ph": "you@example.com",
            "form.tel": "Phone",
            "form.optional": "(optional)",
            "form.message": "Message",
            "form.message.ph": "Tell me about your project...",
            "form.submit": "Send message",
            "form.note": "Your message is sent securely via the Web3Forms service. Your data is only used to reply to you.",
            "form.err.prenom": "Invalid first name (2 to 50 letters).",
            "form.err.nom": "Invalid last name (2 to 50 letters).",
            "form.err.email": "Invalid email address.",
            "form.err.tel": "Invalid phone number.",
            "form.err.message": "The message must be between 10 and 2000 characters long.",
            "form.fix": "Please correct the highlighted fields.",
            "form.sending": "Sending...",
            "form.success": "Message sent successfully ✔",
            "form.error": "Error while sending ✖",
            "form.network": "Unable to reach the server ✖"
        }
    };

    /* ---------- Mémorisation du français d'origine ---------- */
    const originaux = {}; // clé -> texte/HTML français lu dans la page

    function memoriserOriginaux() {
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const cle = el.dataset.i18n;
            if (!(cle in originaux)) originaux[cle] = el.textContent;
        });
        document.querySelectorAll("[data-i18n-html]").forEach((el) => {
            const cle = el.dataset.i18nHtml;
            if (!(cle in originaux)) originaux[cle] = el.innerHTML;
        });
        document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
            lireAttributs(el).forEach(([attr, cle]) => {
                if (!(cle in originaux)) originaux[cle] = el.getAttribute(attr) || "";
            });
        });
    }

    function lireAttributs(el) {
        return el.dataset.i18nAttr
            .split(";")
            .map((paire) => paire.split(":").map((s) => s.trim()))
            .filter(([attr, cle]) => attr && cle);
    }

    /* ---------- Langue courante ---------- */
    function langueEnregistree() {
        try {
            const l = localStorage.getItem(CLE_STOCKAGE);
            return LANGUES.includes(l) ? l : LANGUE_DEFAUT;
        } catch (e) {
            return LANGUE_DEFAUT; // localStorage indisponible (navigation privée stricte)
        }
    }

    let langueCourante = LANGUE_DEFAUT;

    /* Renvoie la traduction d'une clé dans la langue courante.
       Ordre : langue choisie -> français du dictionnaire -> français de la page -> clé */
    function t(cle) {
        if (langueCourante !== "fr" && TRADUCTIONS[langueCourante][cle] !== undefined) {
            return TRADUCTIONS[langueCourante][cle];
        }
        if (TRADUCTIONS.fr[cle] !== undefined) return TRADUCTIONS.fr[cle];
        if (originaux[cle] !== undefined) return originaux[cle];
        return cle;
    }

    /* ---------- Application d'une langue à la page ---------- */
    function appliquer(langue) {
        if (!LANGUES.includes(langue)) langue = LANGUE_DEFAUT;
        langueCourante = langue;

        document.documentElement.lang = langue;

        document.querySelectorAll("[data-i18n]").forEach((el) => {
            el.textContent = t(el.dataset.i18n);
        });
        document.querySelectorAll("[data-i18n-html]").forEach((el) => {
            // Contenu sûr : provient uniquement du dictionnaire ci-dessus ou du HTML d'origine
            el.innerHTML = t(el.dataset.i18nHtml);
        });
        document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
            lireAttributs(el).forEach(([attr, cle]) => el.setAttribute(attr, t(cle)));
        });

        // État visuel et accessible des boutons de langue
        document.querySelectorAll("[data-lang]").forEach((btn) => {
            const actif = btn.dataset.lang === langue;
            btn.classList.toggle("active", actif);
            btn.setAttribute("aria-pressed", String(actif));
        });

        try {
            localStorage.setItem(CLE_STOCKAGE, langue);
        } catch (e) { /* ignoré */ }

        // Préviens les autres scripts (machine à écrire, formulaire...)
        document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: langue } }));
    }

    /* ---------- Initialisation ---------- */
    memoriserOriginaux();

    document.querySelectorAll("[data-lang]").forEach((btn) => {
        btn.addEventListener("click", () => appliquer(btn.dataset.lang));
    });

    // API accessible aux autres scripts
    window.I18N = {
        t: t,
        langue: () => langueCourante,
        appliquer: appliquer
    };

    appliquer(langueEnregistree());
})();
