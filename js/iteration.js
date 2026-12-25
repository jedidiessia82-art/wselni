(() => {
    "use strict";

    const $ = selector => document.querySelector(selector);
    const app = $(".app");
    const arrival = $(".arrival");
    const time = $("#time");
    const station = $("#station");
    const search = $(".search");

    if (!app || !arrival || !time || !station) return;

    const get = (key, fallback = null) => {
        try {
            return JSON.parse(localStorage.getItem("wselni-" + key))
                ?? fallback;
        } catch {
            return fallback;
        }
    };

    const save = (key, value) => {
        try {
            localStorage.setItem(
                "wselni-" + key, JSON.stringify(value)
            );
            return true;
        } catch {
            return false;
        }
    };

    const escapeHTML = value => String(value).replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

    const dialog = document.createElement("dialog");
    dialog.className = "iteration-dialog";
    dialog.setAttribute("aria-label", "Wselni");
    document.body.appendChild(dialog);

    function openPanel(title, content) {
        dialog.innerHTML = `
            <h2>${title}</h2>
            ${content}
            <button class="iteration-button secondary"
                data-action="close">Fermer</button>
        `;
        if (!dialog.open) dialog.showModal();
    }

    const panel = document.createElement("div");
    panel.className = "iteration-panel";

    panel.innerHTML = `
        <strong id="iteration-range"></strong>
        <small id="iteration-source"></small>
        <small>Estimation illustrative, non garantie.</small>

        <button class="iteration-button"
            data-action="alternatives">
            Voir les alternatives
        </button>

        <button class="iteration-button secondary"
            data-action="confidence">
            Comprendre cette estimation
        </button>

        <button class="iteration-button secondary"
            data-action="schedule">
            Dernier départ
        </button>
    `;

    arrival.insertBefore(panel, $("#v2-status"));

    const tools = document.createElement("div");
    tools.className = "iteration-panel";

    tools.innerHTML = `
        <strong>Mes préférences</strong>

        <button class="iteration-button secondary"
            data-action="accessibility">
            Agrandir / réduire le texte
        </button>

        <button class="iteration-button secondary"
            data-action="privacy">
            Confidentialité et GPS
        </button>

        <button class="iteration-button secondary"
            data-action="favorite">
            Enregistrer cette station
        </button>

        <button class="iteration-button secondary"
            data-action="saved">
            Mes trajets et stations enregistrés
        </button>

        <button class="iteration-button secondary"
            data-action="alerts">
            Mes préférences d'alertes
        </button>
    `;

    arrival.after(tools);

    function refresh() {
        const match = time.textContent.match(/\d+/);
        const minutes = match ? Number(match[0]) : null;

        $("#iteration-range").textContent =
            minutes === null
                ? "Passage à confirmer"
                : `${Math.max(0, minutes - 2)}–${minutes + 2} min`;

        $("#iteration-source").textContent =
            "Source : simulation · Fiabilité réelle non évaluée";
    }

    new MutationObserver(refresh).observe(time, {
        childList: true,
        subtree: true,
        characterData: true
    });

    refresh();

    const options = [
        {
            name: "Métro",
            icon: "🚊",
            duration: 20,
            price: 0.8,
            walk: 350,
            steps: [
                "Rejoindre la station de départ.",
                "Vérifier le sens de circulation.",
                "Descendre à la station de destination."
            ]
        },
        {
            name: "Bus",
            icon: "🚌",
            duration: 28,
            price: 0.5,
            walk: 200,
            steps: [
                "Rejoindre l'arrêt de départ.",
                "Vérifier la destination du bus.",
                "Descendre à l'arrêt prévu."
            ]
        },
        {
            name: "Taxi",
            icon: "🚕",
            duration: 12,
            price: 5,
            walk: 50,
            steps: [
                "Choisir un point de prise en charge.",
                "Confirmer la destination.",
                "Vérifier le prix avant le départ."
            ]
        }
    ];

    let selectedDestination = "";
    let selectedSort = "duration";
    let selectedOption = null;

    function alternatives(sort = selectedSort) {
        selectedSort = sort;
        selectedDestination =
            search.value.trim() || "Destination de démonstration";

        const sorted = [...options].sort(
            (a, b) => a[sort] - b[sort]
        );

        openPanel("Comparer les alternatives", `
            <p>${escapeHTML(selectedDestination)}</p>

            <p class="iteration-note">
                Scénario fictif : aucun itinéraire réel calculé.
            </p>

            <button class="iteration-button secondary"
                data-action="sort-time">Le plus rapide</button>

            <button class="iteration-button secondary"
                data-action="sort-price">Le moins cher</button>

            <button class="iteration-button secondary"
                data-action="sort-walk">Le moins de marche</button>

            ${sorted.map(option => `
                <div class="iteration-option">
                    <strong>${option.icon} ${option.name}</strong>
                    <br>Durée totale : ${option.duration} min
                    <br>Coût total : ${option.price.toFixed(2)} DT
                    <br>Marche : ${option.walk} m
                    <button class="iteration-button"
                        data-action="route"
                        data-value="${option.name}">
                        Voir les étapes
                    </button>
                </div>
            `).join("")}

            <p class="iteration-note">
                Durées, distances et tarifs fictifs.
                La sécurité d'un trajet n'est pas évaluée.
            </p>
        `);
    }

    function showRoute(name) {
        selectedOption = options.find(o => o.name === name);
        if (!selectedOption) return;

        openPanel("Votre trajet — démonstration", `
            <p><strong>
                ${escapeHTML(selectedDestination)}
            </strong></p>

            <div class="iteration-option">
                ${selectedOption.icon} ${selectedOption.name}
                <br>${selectedOption.duration} min
                · ${selectedOption.price.toFixed(2)} DT
                · ${selectedOption.walk} m à pied
            </div>

            <ol style="padding-left:22px;line-height:1.9">
                ${selectedOption.steps.map(
                    step => `<li>${step}</li>`
                ).join("")}
            </ol>

            <p class="iteration-note">
                Guidage conceptuel : stations intermédiaires,
                correspondances et sens exact non calculés.
            </p>

            <button class="iteration-button"
                data-action="save-route">
                Enregistrer ce trajet
            </button>

            <button class="iteration-button secondary"
                data-action="download-route">
                Télécharger la fiche du trajet
            </button>
        `);
    }

    function showSaved() {
        const saved = get("routes", []);
        const favorites = get("favorites", []);

        openPanel("Mes trajets enregistrés", `
            <h3>Stations favorites</h3>
            ${favorites.length
                ? favorites.map(name => `
                    <div class="iteration-option">
                        ${escapeHTML(name)}
                    </div>
                `).join("")
                : "<p>Aucune station enregistrée.</p>"
            }

            <h3>Trajets</h3>
            ${saved.length
                ? saved.map(route => `
                    <div class="iteration-option">
                        <strong>
                            ${escapeHTML(route.destination)}
                        </strong>
                        <br>${escapeHTML(route.name)}
                        <br>${route.duration} min
                        · ${route.price} DT
                    </div>
                `).join("")
                : "<p>Aucun trajet enregistré.</p>"
            }

            <p class="iteration-note">
                Enregistrement local sur cet appareil.
                Téléchargez une fiche pour la consulter hors ligne.
            </p>

            <button class="iteration-button secondary"
                data-action="clear-saved">
                Effacer les éléments enregistrés
            </button>
        `);
    }

    function privacy() {
        const enabled = get("gps-preference", false);

        openPanel("GPS et confidentialité", `
            <div class="iteration-option">
                Préférence GPS :
                <strong>${enabled ? "Autorisée" : "Désactivée"}</strong>
            </div>

            <p>
                Vous pouvez utiliser Wselni sans partager
                votre position.
            </p>

            <p>
                Cette démonstration ne collecte aucune
                coordonnée GPS réelle.
            </p>

            <button class="iteration-button"
                data-action="gps-on">
                Autoriser la simulation GPS
            </button>

            <button class="iteration-button secondary"
                data-action="gps-off">
                Désactiver le partage
            </button>
        `);
    }

    function confidence() {
        openPanel("Comprendre la fiabilité", `
            <p>
                Le temps affiché est une estimation,
                et non une heure d'arrivée garantie.
            </p>

            <div class="iteration-option">
                <strong>Exemple : fiabilité élevée</strong>
                Plusieurs contributions concordantes
                et récentes.
            </div>

            <div class="iteration-option">
                <strong>Exemple : fiabilité moyenne</strong>
                Peu de contributions disponibles.
            </div>

            <div class="iteration-option">
                <strong>Fiabilité faible ou inconnue</strong>
                Données anciennes, absentes ou contradictoires.
            </div>

            <p class="iteration-note">
                Aucun signalement réel vérifié dans ce prototype.
            </p>
        `);
    }

    function alerts() {
        const active = get("alerts", false);

        openPanel("Alertes personnalisées", `
            <p>${escapeHTML(station.textContent.trim())}</p>

            <p>Préférence locale :
                ${active ? "activée" : "désactivée"}
            </p>

            <button class="iteration-button"
                data-action="toggle-alert">
                ${active ? "Désactiver" : "Activer"} les alertes
            </button>

            <p class="iteration-note">
                Les notifications réelles nécessitent
                un serveur et des données actualisées.
            </p>
        `);
    }

    function reportQuality() {
        openPanel("Contribuer à Wselni", `
            <p>
                Signalez un événement en un seul geste.
                Le GPS reste facultatif.
            </p>

            <button class="iteration-button"
                data-action="report-demo">
                🚊 Transport arrivé
            </button>

            <button class="iteration-button"
                data-action="report-demo">
                ⏳ Retard constaté
            </button>

            <button class="iteration-button"
                data-action="report-demo">
                ⚠️ Incident constaté
            </button>

            <p class="iteration-note">
                Les points sont attribués uniquement après
                validation dans le système envisagé.
            </p>
        `);
    }

    function rewards() {
        openPanel("Récompenses communautaires", `
            <div class="iteration-option">
                <strong>Contributions de qualité</strong>
                Les points récompensent les informations
                confirmées, pas leur quantité.
            </div>

            <div class="iteration-option">
                Ticket de transport : 150 points
                <br>Réduction étudiante : 200 points
            </div>

            <p class="iteration-note">
                Catalogue fictif. Aucun partenariat confirmé.
                Les points du profil Slim sont des données
                de démonstration.
            </p>
        `);
    }

    if (get("large-text", false)) {
        app.classList.add("large-text");
    }

    function replaceClick(selector, handler) {
        const element = $(selector);
        if (!element) return;

        element.addEventListener("click", event => {
            event.preventDefault();
            event.stopImmediatePropagation();
            handler();
        }, true);
    }

    replaceClick("#report", reportQuality);
    replaceClick("#privacy", privacy);
    replaceClick("#alerts", alerts);
    replaceClick(".rewards", rewards);

    replaceClick(
        ".bottom-nav button:nth-child(2)",
        () => alternatives()
    );

    replaceClick(
        ".bottom-nav button:nth-child(3)",
        rewards
    );

    if (search) {
        search.addEventListener("keydown", event => {
            if (event.key === "Enter" && search.value.trim()) {
                event.preventDefault();
                event.stopImmediatePropagation();
                alternatives();
            }
        }, true);
    }

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const action = button.dataset.action;

        switch (action) {
            case "close":
                dialog.close();
                break;

            case "alternatives":
                alternatives();
                break;

            case "sort-time":
                alternatives("duration");
                break;

            case "sort-price":
                alternatives("price");
                break;

            case "sort-walk":
                alternatives("walk");
                break;

            case "route":
                showRoute(button.dataset.value);
                break;

            case "confidence":
                confidence();
                break;

            case "schedule":
                openPanel("Dernier départ", `
                    <div class="iteration-option">
                        <strong>Horaire réel indisponible</strong>
                        Consultez les informations officielles
                        du transporteur.
                    </div>
                    <p>
                        Cette fonctionnalité nécessite
                        des horaires fiables et actualisés.
                    </p>
                `);
                break;

            case "accessibility":
                app.classList.toggle("large-text");
                save(
                    "large-text",
                    app.classList.contains("large-text")
                );
                break;

            case "privacy":
                privacy();
                break;

            case "gps-on":
                save("gps-preference", true);
                privacy();
                break;

            case "gps-off":
                save("gps-preference", false);
                privacy();
                break;

            case "favorite": {
                const favorites = get("favorites", []);
                const name = station.textContent.trim();

                if (!favorites.includes(name)) {
                    favorites.push(name);
                }

                const ok = save("favorites", favorites);

                openPanel("Station favorite", `
                    <p>${escapeHTML(name)}</p>
                    <p>${ok
                        ? "Station enregistrée."
                        : "Enregistrement indisponible."
                    }</p>
                `);
                break;
            }

            case "saved":
                showSaved();
                break;

            case "clear-saved":
                save("routes", []);
                save("favorites", []);
                showSaved();
                break;

            case "alerts":
                alerts();
                break;

            case "toggle-alert":
                save("alerts", !get("alerts", false));
                alerts();
                break;

            case "save-route": {
                if (!selectedOption) break;

                const routes = get("routes", []);

                const route = {
                    ...selectedOption,
                    destination: selectedDestination
                };

                if (!routes.some(r =>
                    r.name === route.name &&
                    r.destination === route.destination
                )) {
                    routes.push(route);
                }

                if (save("routes", routes)) {
                    showSaved();
                } else {
                    openPanel("Enregistrement", `
                        <p>Stockage local indisponible.</p>
                    `);
                }
                break;
            }

            case "download-route": {
                if (!selectedOption) break;

                const text = [
                    "WSELNI — TRAJET DE DEMONSTRATION",
                    selectedDestination,
                    selectedOption.name,
                    `${selectedOption.duration} min`,
                    `${selectedOption.price} DT`,
                    `${selectedOption.walk} m a pied`,
                    ...selectedOption.steps,
                    "Donnees fictives, trajet non verifie."
                ].join("\n");

                const url = URL.createObjectURL(
                    new Blob([text], {type: "text/plain"})
                );

                const link = document.createElement("a");
                link.href = url;
                link.download = "wselni-trajet.txt";
                link.click();

                setTimeout(() => URL.revokeObjectURL(url), 1000);
                break;
            }

            case "report-demo":
                openPanel("Contribution simulée", `
                    <div class="iteration-option">
                        <strong>En attente de validation</strong>
                        Signalement non transmis à un serveur.
                    </div>
                    <p>
                        Aucun point attribué avant confirmation.
                        Aucun horaire réel modifié.
                    </p>
                `);
                break;
        }
    });

    console.log("Wselni V2 : iteration utilisateur chargee.");
})();
