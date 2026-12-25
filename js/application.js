
// ==========================================
// WSELNI - APPLICATION INTERACTIVE
// ==========================================

const transports = {
    metro: {
        station: "Station Bardo",
        location: "Bardo",
        time: 6,
        icon: "🚊"
    },

    bus: {
        station: "Arrêt Bab Saadoun",
        location: "Bab Saadoun",
        time: 12,
        icon: "🚌"
    },

    train: {
        station: "Gare de Tunis",
        location: "Tunis",
        time: 18,
        icon: "🚆"
    }
};

let currentTransport = "metro";
let points = 90;
let waitingTime = 6;
let reported = false;
let gpsShared = false;
let rewardUsed = false;

const transportButtons =
    document.querySelectorAll(".transport button");

const station = document.getElementById("station");
const time = document.getElementById("time");
const pointsDisplay = document.getElementById("points");
const vehicle = document.querySelector(".vehicle");
const mapStation = document.querySelector(".station");
const reportButton = document.getElementById("report");
const search = document.querySelector(".search");
const navigation = document.querySelectorAll(".bottom-nav button");
const live = document.querySelector(".live");

// ==========================================
// FENETRE INTERACTIVE
// ==========================================

const modal = document.createElement("div");

modal.style.cssText = `
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(15, 40, 35, 0.65);
    z-index: 1000;
    align-items: center;
    justify-content: center;
    padding: 20px;
`;

modal.innerHTML = `
    <div style="
        background: white;
        width: 100%;
        max-width: 360px;
        max-height: 85vh;
        overflow: auto;
        padding: 25px;
        border-radius: 22px;
        color: #153c34;
        box-shadow: 0 20px 50px #0003;
    ">
        <div id="modal-content"></div>

        <button id="close-modal" style="
            width: 100%;
            margin-top: 15px;
            padding: 12px;
            border: none;
            border-radius: 10px;
            background: #e6eeea;
            color: #153c34;
            cursor: pointer;
            font-weight: bold;
        ">Fermer</button>
    </div>
`;

document.body.appendChild(modal);

function showModal(content) {
    document.getElementById("modal-content").innerHTML =
        content;

    modal.style.display = "flex";
}

function closeModal() {
    modal.style.display = "none";
}

document.getElementById("close-modal")
    .addEventListener("click", closeModal);

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }
});

function actionButton(label, action) {
    return `
        <button onclick="${action}" style="
            display: block;
            width: 100%;
            padding: 14px;
            margin-top: 12px;
            border: none;
            border-radius: 10px;
            background: #087e70;
            color: white;
            font-weight: bold;
            cursor: pointer;
        ">${label}</button>
    `;
}

// ==========================================
// CHOIX DU TRANSPORT
// ==========================================

function updateTransport(type) {
    currentTransport = type;

    const data = transports[type];

    waitingTime = data.time;

    station.textContent = data.station;
    mapStation.textContent = "📍 " + data.location;
    vehicle.textContent = data.icon;
    time.textContent = waitingTime + " min";

    live.textContent =
        "● Estimation communautaire simulée";
}

transportButtons.forEach(function (button, index) {

    button.addEventListener("click", function () {

        transportButtons.forEach(function (item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        const types = ["metro", "bus", "train"];

        updateTransport(types[index]);
    });
});

// ==========================================
// SYSTEME DE POINTS
// ==========================================

function addPoints(amount) {
    points += amount;
    pointsDisplay.textContent = points + " points";
}

// ==========================================
// SIGNALEMENT COMMUNAUTAIRE
// ==========================================

reportButton.addEventListener("click", function () {

    showModal(`
        <h2>Signaler un événement</h2>

        <p style="margin: 12px 0;">
            Aidez les autres voyageurs en partageant
            une information.
        </p>

        ${actionButton(
            "🚊 Transport arrivé",
            "sendReport('arrival')"
        )}

        ${actionButton(
            "⏳ Retard constaté",
            "sendReport('delay')"
        )}

        ${actionButton(
            "⚠️ Signaler un incident",
            "sendReport('incident')"
        )}

        ${actionButton(
            "📍 Partager ma position",
            "showGPS()"
        )}
    `);
});

function sendReport(type) {

    let message = "";

    if (type === "arrival") {
        waitingTime = 0;
        message = "Le transport est arrivé à la station.";
    }

    if (type === "delay") {
        waitingTime += 15;
        message = "Un retard a été signalé.";
    }

    if (type === "incident") {
        waitingTime += 10;
        message = "Un incident a été signalé.";
    }

    time.textContent = waitingTime === 0
        ? "Arrivé"
        : waitingTime + " min";

    live.textContent =
        "● Signalement simulé — non vérifié";

    let bonus = "";

    if (!reported) {
        addPoints(10);
        reported = true;
        bonus = "<p>Bonus de démonstration : +10 points. Signalement non vérifié.</p>";
    } else {
        bonus = "<p>Bonus déjà attribué pour cette démonstration.</p>";
    }

    showModal(`
        <h2>Signalement enregistré</h2>

        <p style="margin: 15px 0;">${message}</p>

        ${bonus}

        <p style="margin-top: 15px; color: #087e70;">
            Votre solde : ${points} points.
        </p>

        ${waitingTime >= 15
            ? actionButton("🚕 Voir une alternative taxi", "showTaxi()")
            : ""}
    `);
}

// ==========================================
// PARTAGE GPS SIMULE
// ==========================================

function showGPS() {

    showModal(`
        <h2>Partage de position</h2>

        <p style="margin: 15px 0; line-height: 1.6;">
            Autorisez-vous Wselni à utiliser votre position
            pendant votre trajet pour améliorer les
            estimations communautaires ?
        </p>

        <p style="font-size: 12px; color: #60756d;">
            GPS facultatif. Les signalements restent accessibles sans GPS. Mode démonstration : aucune position réelle
            n'est collectée.
        </p>

        ${actionButton("Autoriser la simulation GPS", "activateGPS()")}
        ${actionButton("Refuser / continuer sans GPS", "closeModal()")}
    `);
}

function activateGPS() {

    if (gpsShared) return;
    gpsShared = true;

    waitingTime = Math.max(0, waitingTime - 2);

    time.textContent = waitingTime === 0
        ? "Arrivé"
        : waitingTime + " min";

    live.textContent =
        "● Estimation GPS simulée";

    showModal(`
        <h2>Position partagée</h2>

        <p style="margin: 15px 0;">
            L'estimation communautaire a été actualisée
            dans notre simulation.
        </p>

        <p>Votre solde : ${points} points.</p>

        ${actionButton("Arrêter le partage", "stopGPS()")}
    `);
}

function stopGPS() {
    gpsShared = false;
    live.textContent =
        "● Partage GPS arrêté";

    showModal(`
        <h2>Partage désactivé</h2>
        <p style="margin-top: 15px;">
            Votre position n'est plus partagée.
        </p>
    `);
}

// ==========================================
// ALTERNATIVE TAXI
// ==========================================

function showTaxi() {

    showModal(`
        <h2>🚕 Alternative taxi</h2>

        <p style="margin: 15px 0;">
            Votre transport est estimé à
            ${waitingTime} minutes.
        </p>

        <div style="
            background: #fff2d5;
            padding: 18px;
            border-radius: 12px;
            line-height: 1.8;
        ">
            <strong>Taxi partenaire fictif</strong>
            <br>Arrivée estimée : 3 min
            <br>Prix indicatif : 5 DT
        </div>

        ${actionButton("Simuler une réservation", "bookTaxi()")}
    `);
}

function bookTaxi() {

    showModal(`
        <h2>Réservation simulée</h2>

        <p style="margin: 15px 0;">
            Votre taxi fictif est en route.
        </p>

        <p style="font-size: 12px; color: #60756d;">
            Aucune réservation réelle ni aucun
            paiement n'a été effectué.
        </p>
    `);
}

// ==========================================
// RECOMPENSES
// ==========================================

function showRewards() {

    showModal(`
        <h2>⭐ Mes récompenses</h2>

        <div style="
            background: #fff2d5;
            padding: 20px;
            border-radius: 12px;
            margin: 15px 0;
            text-align: center;
        ">
            <h1>${points} points</h1>
            <p>Votre solde disponible</p>
        </div>

        <h3>Catalogue de démonstration</h3>
        <p>Ticket transport : 150 points (offre envisagée, non disponible).<br>Réduction étudiante : 200 points (offre envisagée, non disponible).</p>
        <p>Les offres et les points sont fictifs. Aucun partenaire confirmé.</p>

        <p style="margin: 12px 0;">
            Café partenaire fictif :
            10 % de réduction contre 100 points.
        </p>

        ${rewardUsed
            ? "<p>Offre déjà utilisée.</p>"
            : points >= 100
                ? actionButton(
                    "Utiliser 100 points",
                    "useReward()"
                )
                : `<p>Il vous manque ${100 - points} points.</p>`
        }
    `);
}

function useReward() {

    if (points >= 100 && !rewardUsed) {

        points -= 100;
        rewardUsed = true;

        pointsDisplay.textContent = points + " points";

        showModal(`
            <h2>Récompense débloquée !</h2>

            <p style="margin: 15px 0;">
                Présentez ce code de démonstration
                chez notre café partenaire fictif.
            </p>

            <div style="
                background: #e0f0e7;
                padding: 20px;
                text-align: center;
                border-radius: 12px;
                font-size: 25px;
                font-weight: bold;
            ">
                WSELNI10
            </div>

            <p style="margin-top: 15px;">
                Nouveau solde : ${points} points.
            </p>
        `);
    }
}

document.querySelector(".rewards")
    .addEventListener("click", showRewards);

document.querySelector(".rewards").style.cursor =
    "pointer";

// ==========================================
// RECHERCHE DE DESTINATION
// ==========================================

search.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        const destination = search.value.trim();

        if (destination === "") {
            return;
        }

        showModal(`
            <h2>Votre destination</h2>

            <p id="destination-name"
               style="margin: 15px 0;"></p>

            <p>Options de transport simulées :</p>

            <p style="margin-top: 15px;">
                🚊 Métro : 6 min d'attente
            </p>

            <p style="margin-top: 10px;">
                🚌 Bus : 12 min d'attente
            </p>

            <p style="margin-top: 10px;">
                🚆 Train : 18 min d'attente
            </p>

            ${actionButton("Voir une alternative taxi", "showTaxi()")}
        `);

        document.getElementById("destination-name")
            .textContent = destination;
    }
});

// ==========================================
// PROFIL UTILISATEUR
// ==========================================

function showProfile() {

    showModal(`
        <h2>👤 Mon profil</h2>

        <div style="
            text-align: center;
            padding: 25px 0;
        ">
            <div style="
                background: #dcefe5;
                color: #087e70;
                border-radius: 50%;
                width: 70px;
                height: 70px;
                margin: 0 auto 15px;
                display: grid;
                place-items: center;
                font-size: 30px;
                font-weight: bold;
            ">S</div>

            <h2>Slim</h2>
            <p>Étudiant · Tunis</p>
        </div>

        <p>⭐ Solde : ${points} points</p>

        <p style="margin-top: 12px;">
            Membre de la communauté Wselni
        </p>

        ${actionButton("Gérer le partage GPS", "showGPS()")}

        ${actionButton("Réinitialiser la démonstration", "resetDemo()")}
    `);
}

function resetDemo() {
    location.reload();
}

document.querySelector(".avatar")
    .addEventListener("click", showProfile);

document.querySelector(".avatar").style.cursor =
    "pointer";

// ==========================================
// MENU DE NAVIGATION
// ==========================================

navigation[0].addEventListener("click", function () {

    closeModal();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

navigation[1].addEventListener("click", function () {

    showModal(`
        <h2>📍 Mes trajets</h2>

        <p style="margin: 15px 0;">
            Trajet de démonstration de Slim
        </p>

        <div style="
            background: #e0f0e7;
            padding: 18px;
            border-radius: 12px;
            line-height: 1.8;
        ">
            <strong>Maison → Faculté</strong>
            <br>Départ : Bardo
            <br>Destination : Faculté
            <br>Transport : ${transports[currentTransport].icon}
            <br>Attente estimée : ${waitingTime} min
        </div>

        ${actionButton("Voir une alternative taxi", "showTaxi()")}
    `);
});

navigation[2].addEventListener("click", showRewards);

navigation[3].addEventListener("click", showProfile);

console.log("Wselni App : prototype chargé.");
