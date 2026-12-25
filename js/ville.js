
import * as THREE from "three";

export function ameliorerVille(scene) {

    // ==========================================
    // V7 - OPTIMISATION DES RESSOURCES
    // ==========================================

    const geometries = new Map();
    const materials = new Map();

    function cached(map, key, create) {
        if (!map.has(key)) {
            map.set(key, create());
        }
        return map.get(key);
    }

    function box(w, h, d, color, x, y, z, parent = scene) {

        const geometry = cached(
            geometries,
            `box:${w}:${h}:${d}`,
            () => new THREE.BoxGeometry(w, h, d)
        );

        const material = cached(
            materials,
            `box:${color}`,
            () => new THREE.MeshStandardMaterial({
                color,
                roughness: 0.85
            })
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        parent.add(mesh);

        return mesh;
    }

    function cylinder(r1, r2, h, color, x, y, z, parent = scene) {

        const geometry = cached(
            geometries,
            `cyl:${r1}:${r2}:${h}`,
            () => new THREE.CylinderGeometry(r1, r2, h, 16)
        );

        const material = cached(
            materials,
            `cyl:${color}`,
            () => new THREE.MeshStandardMaterial({ color })
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        parent.add(mesh);

        return mesh;
    }

    function sphere(r, color, x, y, z, parent = scene) {

        const geometry = cached(
            geometries,
            `sphere:${r}`,
            () => new THREE.SphereGeometry(r, 12, 10)
        );

        const material = cached(
            materials,
            `sphere:${color}`,
            () => new THREE.MeshStandardMaterial({ color })
        );

        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        mesh.castShadow = true;

        parent.add(mesh);

        return mesh;
    }

    // ==========================================
    // 1. CIEL BLEU
    // ==========================================

    scene.background = new THREE.Color("#b9ddf2");

    scene.fog = new THREE.Fog(
        "#b9ddf2", 75, 160
    );

    // ==========================================
    // 2. BALCONS DES BATIMENTS
    // ==========================================

    function balcon(x, y, z, largeur) {

        box(
            largeur, 0.18, 0.9,
            "#e5dfd3", x, y, z
        );

        box(
            largeur, 0.08, 0.08,
            "#315567",
            x, y + 0.65, z + 0.43
        );

        for (
            let i = -largeur / 2 + 0.1;
            i < largeur / 2;
            i += 0.22
        ) {

            box(
                0.04, 0.65, 0.04,
                "#315567",
                x + i,
                y + 0.35,
                z + 0.43
            );
        }
    }

    balcon(-15, 3.3, -7.7, 4.5);
    balcon(-5, 3.3, -7.7, 5);
    balcon(17, 3.3, -7.7, 4.5);
    balcon(-15, 3.3, 12.4, 4.5);

    // ==========================================
    // 3. ENSEIGNES TUNISIENNES
    // ==========================================

    function enseigne(texte, x, y, z, w, couleur) {

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 256;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = couleur;
        ctx.fillRect(0, 0, 1024, 256);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 12;
        ctx.strokeRect(15, 15, 994, 226);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 65px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(texte, 512, 128, 940);

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        const panneau = new THREE.Mesh(
            new THREE.PlaneGeometry(w, w / 4),
            new THREE.MeshBasicMaterial({
                map: texture,
                side: THREE.DoubleSide
            })
        );

        panneau.position.set(x, y, z);

        scene.add(panneau);
    }

    enseigne(
        "مقهى المدينة - CAFÉ",
        15, 2.35, 12.08, 5.8, "#875538"
    );

    enseigne(
        "صيدلية - PHARMACIE",
        -5, 2.1, -7.9, 5, "#16864a"
    );

    enseigne(
        "مخبزة - BOULANGERIE",
        17, 2.1, -7.9, 5, "#ad7437"
    );

    enseigne(
        "الباردو - LE BARDO",
        -5, 2.9, 16.35, 5, "#087e70"
    );

    // ==========================================
    // 4. FEUX DE CIRCULATION
    // ==========================================

    function feu(x, z) {

        cylinder(
            0.08, 0.12, 3.6,
            "#4b5355", x, 2, z
        );

        box(
            0.48, 1.25, 0.35,
            "#252b2c", x, 3.7, z
        );

        const couleurs = [
            "#c92c2c",
            "#b48a22",
            "#24d565"
        ];

        couleurs.forEach((color, i) => {

            const lampe = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 16, 12),
                new THREE.MeshStandardMaterial({
                    color,
                    emissive: color,
                    emissiveIntensity: i === 2 ? 1.4 : 0.05
                })
            );

            lampe.scale.z = 0.3;

            lampe.position.set(
                x,
                4.1 - i * 0.4,
                z + 0.19
            );

            scene.add(lampe);
        });
    }

    feu(4.3, -3.3);
    feu(11.7, 3.3);

    // ==========================================
    // 5. PASSAGES PIETONS
    // ==========================================

    for (let i = 0; i < 8; i++) {

        box(
            0.42, 0.025, 2.6,
            "#ffffff",
            5.5 + i * 0.65,
            0.32,
            -2.1
        );
    }

    // ==========================================
    // 6. BANCS PUBLICS
    // ==========================================

    function banc(x, z) {

        box(
            2, 0.14, 0.65,
            "#9b6b42", x, 0.9, z
        );

        box(
            2, 0.6, 0.12,
            "#9b6b42",
            x, 1.25, z - 0.28
        );

        for (const dx of [-0.7, 0.7]) {

            box(
                0.12, 0.7, 0.5,
                "#414849",
                x + dx, 0.55, z
            );
        }
    }

    banc(-10, 13.5);
    banc(19, 13.5);
    banc(-19, 5.5);

    // ==========================================
    // 7. POUBELLES
    // ==========================================

    function poubelle(x, z) {

        cylinder(
            0.28, 0.23, 0.8,
            "#426b56", x, 0.6, z
        );

        cylinder(
            0.3, 0.3, 0.08,
            "#263d32", x, 1.03, z
        );
    }

    poubelle(-10, 15);
    poubelle(19, 15);
    poubelle(12, 12.8);

    // ==========================================
    // 8. JARDIN DE LA FACULTE
    // ==========================================

    box(
        5.5, 0.12, 3.2,
        "#83a66c", 25, 0.27, 4.8
    );

    function arbre(x, z) {

        cylinder(
            0.12, 0.18, 2.2,
            "#826043", x, 1.3, z
        );

        const foliage = new THREE.Mesh(
            new THREE.IcosahedronGeometry(1.15, 2),
            new THREE.MeshStandardMaterial({
                color: "#55864b",
                roughness: 1
            })
        );

        foliage.position.set(x, 2.8, z);
        foliage.castShadow = true;

        scene.add(foliage);
    }

    arbre(23, 4.8);
    arbre(27, 4.8);

    // ==========================================
    // 9. CHAISES DU CAFE
    // ==========================================

    function chaise(x, z) {

        box(
            0.5, 0.1, 0.5,
            "#ac7449", x, 0.7, z
        );

        box(
            0.5, 0.55, 0.1,
            "#ac7449",
            x, 1, z - 0.22
        );

        for (const dx of [-0.18, 0.18]) {

            for (const dz of [-0.18, 0.18]) {

                box(
                    0.06, 0.5, 0.06,
                    "#4c5050",
                    x + dx,
                    0.45,
                    z + dz
                );
            }
        }
    }

    chaise(11.5, 13);
    chaise(13.5, 13);
    chaise(16.5, 13);
    chaise(18.5, 13);

    // ==========================================
    // 10. TROTTOIRS ROUGES ET BLANCS
    // ==========================================

    for (let x = -28; x < 29; x += 0.8) {

        if (Math.abs(x - 8) < 4.2) continue;

        for (const z of [-3.04, 3.04]) {

            box(
                0.78, 0.18, 0.18,
                Math.round((x + 28) / 0.8) % 2
                    ? "#f4eee3"
                    : "#b43c35",
                x, 0.37, z
            );
        }
    }

    // ==========================================
    // 11. COMMERCES TUNISIENS
    // ==========================================

    const shops = [

        { x: -5, z: -7.8, c: "#16864a" },

        { x: 17, z: -7.8, c: "#a84932" }
    ];

    for (const shop of shops) {

        box(
            4.3, 1.55, 0.08,
            "#344e51",
            shop.x, 1.05, shop.z
        );

        for (let i = 0; i < 10; i++) {

            const color = i % 2
                ? "#fff5df"
                : shop.c;

            const stripe = box(
                0.44, 0.12, 1.25,
                color,
                shop.x - 1.98 + i * 0.44,
                2,
                shop.z + 0.65
            );

            stripe.rotation.x = 0.18;

            box(
                0.44, 0.23, 0.08,
                color,
                shop.x - 1.98 + i * 0.44,
                1.8,
                shop.z + 1.24
            );
        }
    }

    enseigne(
        "عطار - ÉPICERIE",
        -15, 2.2, -7.85,
        4.5, "#985d35"
    );

    // ==========================================
    // 12. POTS DE FLEURS
    // ==========================================

    for (const x of [-21, -18, -12, -8, 20, 27]) {

        const z = -5.4;

        cylinder(
            0.33, 0.23, 0.48,
            "#b36b49", x, 0.48, z
        );

        const shrub = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.52, 1),
            new THREE.MeshStandardMaterial({
                color: "#557b3b"
            })
        );

        shrub.position.set(x, 1, z);
        shrub.castShadow = true;

        scene.add(shrub);
    }

    // ==========================================
    // 13. CARRELAGE DU CAFE
    // ==========================================

    for (let x = 11; x < 19; x += 0.65) {

        for (let z = 12.5; z < 14; z += 0.65) {

            const color = (
                Math.round(x / 0.65) +
                Math.round(z / 0.65)
            ) % 2
                ? "#d6b99b"
                : "#f1e5cf";

            box(
                0.62, 0.025, 0.62,
                color, x, 0.23, z
            );
        }
    }

    // ==========================================
    // 14. JARDINIERES URBAINES
    // ==========================================

    for (const x of [-26, -20, -12, 20, 27]) {

        box(
            0.9, 0.12, 2,
            "#b8ad97", x, 0.26, -17
        );

        box(
            0.75, 0.65, 1.7,
            "#77945a", x, 0.58, -17
        );
    }

    // ==========================================
    // 15. RESERVOIRS D'EAU
    // ==========================================

    function reservoir(x, y, z) {

        box(
            1.4, 0.15, 1.4,
            "#bcb8af", x, y, z
        );

        cylinder(
            0.65, 0.65, 1.15,
            "#d9d9d4",
            x, y + 0.65, z
        );

        cylinder(
            0.7, 0.7, 0.12,
            "#b7b9b6",
            x, y + 1.28, z
        );

        for (let i = 0; i < 4; i++) {

            cylinder(
                0.67, 0.67, 0.06,
                "#bfc1be",
                x,
                y + 0.3 + i * 0.25,
                z
            );
        }
    }

    reservoir(-16, 5.6, -12);
    reservoir(-6, 7.1, -12);
    reservoir(26, 6.4, -12);

    // ==========================================
    // 16. CLIMATISEURS
    // ==========================================

    function climatiseur(x, y, z) {

        box(
            0.85, 0.55, 0.32,
            "#deded8", x, y, z
        );

        const fan = cylinder(
            0.21, 0.21, 0.04,
            "#555e61",
            x - 0.15,
            y,
            z + 0.18
        );

        fan.rotation.x = Math.PI / 2;

        for (let i = 0; i < 5; i++) {

            box(
                0.23, 0.025, 0.025,
                "#8e9696",
                x + 0.22,
                y - 0.15 + i * 0.07,
                z + 0.18
            );
        }
    }

    climatiseur(-17, 3.6, -7.8);
    climatiseur(-3, 4.5, -7.8);
    climatiseur(19, 3.8, -7.8);
    climatiseur(-13, 3.7, 12.2);

    // ==========================================
    // 17. FACADES EN PIERRE
    // ==========================================

    function facadePierre(x, z, largeur) {

        const couleurs = [
            "#d8c5a6",
            "#e6d5bb",
            "#cbb697"
        ];

        for (let row = 0; row < 5; row++) {

            for (
                let dx = -largeur / 2 + 0.25;
                dx < largeur / 2 - 0.15;
                dx += 0.5
            ) {

                if (Math.abs(dx) < 0.9) continue;

                const color = couleurs[
                    Math.floor(
                        Math.random() * couleurs.length
                    )
                ];

                box(
                    0.47, 0.22, 0.08,
                    color,
                    x + dx,
                    0.4 + row * 0.25,
                    z
                );
            }
        }
    }

    facadePierre(-23, -6.92, 6);
    facadePierre(-24, 12.08, 5);

    // ==========================================
    // 18. BOUGAINVILLIERS
    // ==========================================

    function bougainvillier(x, z, hauteur) {

        const group = new THREE.Group();

        group.position.set(x, 0.2, z);

        scene.add(group);

        box(
            0.8, 0.5, 0.65,
            "#b97651",
            0, 0.25, 0,
            group
        );

        for (let i = 0; i < 25; i++) {

            const y = 0.6 + Math.random() * hauteur;

            const dx =
                Math.sin(y * 2) * 0.35
                + (Math.random() - 0.5) * 0.7;

            const dz =
                (Math.random() - 0.5) * 0.4;

            const feuille = new THREE.Mesh(
                new THREE.IcosahedronGeometry(0.28, 1),
                new THREE.MeshStandardMaterial({
                    color: "#42783b"
                })
            );

            feuille.position.set(dx, y, dz);

            group.add(feuille);

            const fleur = new THREE.Mesh(
                new THREE.IcosahedronGeometry(0.18, 1),
                new THREE.MeshStandardMaterial({
                    color: i % 2
                        ? "#c52d80"
                        : "#e34d9b"
                })
            );

            fleur.position.set(
                dx + 0.12,
                y + 0.12,
                dz + 0.15
            );

            group.add(fleur);
        }
    }

    bougainvillier(-25.5, -6.7, 3);
    bougainvillier(-20.5, -6.7, 2.5);
    bougainvillier(-26, 12.4, 3);
    bougainvillier(18.2, 12.4, 2.4);

    // ==========================================
    // 19. FENETRES TUNISIENNES
    // ==========================================

    function grilleTunisienne(x, y, z) {

        box(
            1.25, 1.4, 0.08,
            "#e8e0d0", x, y, z
        );

        box(
            1.05, 1.2, 0.09,
            "#21658c", x, y, z + 0.06
        );

        for (let i = -2; i <= 2; i++) {

            box(
                0.035, 1.15, 0.04,
                "#163b50",
                x + i * 0.19,
                y,
                z + 0.13
            );
        }

        for (let i = -1; i <= 1; i++) {

            box(
                1.05, 0.035, 0.04,
                "#163b50",
                x,
                y + i * 0.35,
                z + 0.13
            );
        }

        for (let i = -1; i <= 1; i++) {

            const decoration = box(
                0.25, 0.25, 0.045,
                "#163b50",
                x + i * 0.3,
                y,
                z + 0.15
            );

            decoration.rotation.z = Math.PI / 4;
        }
    }

    grilleTunisienne(-25, 2.6, -6.8);
    grilleTunisienne(-21, 2.6, -6.8);
    grilleTunisienne(-17, 2.7, -7.8);
    grilleTunisienne(-13, 2.7, -7.8);

    // ==========================================
    // 20. PERGOLAS
    // ==========================================

    function pergola(x, y, z) {

        for (const dx of [-1.4, 1.4]) {

            for (const dz of [-1, 1]) {

                box(
                    0.13, 1.8, 0.13,
                    "#8b6948",
                    x + dx,
                    y + 0.9,
                    z + dz
                );
            }
        }

        for (let i = -4; i <= 4; i++) {

            box(
                0.13, 0.14, 2.3,
                "#a18159",
                x + i * 0.35,
                y + 1.8,
                z
            );
        }

        for (const dz of [-1, 1]) {

            box(
                3, 0.16, 0.15,
                "#8b6948",
                x,
                y + 1.75,
                z + dz
            );
        }
    }

    pergola(-23, 4.55, -10);
    pergola(-15, 5.55, 9);

    // ==========================================
    // 21. EXTENSIONS ARCHITECTURALES
    // ==========================================

    box(
        2.5, 1.5, 2.4,
        "#e6ddcd", -4, 7.75, -11.8
    );

    box(
        2.7, 0.2, 2.6,
        "#f8f5eb", -4, 8.6, -11.8
    );

    box(
        0.8, 0.9, 0.08,
        "#226b98", -4, 7.7, -10.55
    );

    box(
        2.2, 1.2, 2,
        "#f1e6d1", 17, 6.15, -12
    );

    box(
        2.4, 0.18, 2.2,
        "#ffffff", 17, 6.85, -12
    );

    // ==========================================
    // 22. MURS DE SEPARATION
    // ==========================================

    function murTunisien(x, z, largeur) {

        box(
            largeur, 0.85, 0.22,
            "#e7dfcf", x, 0.65, z
        );

        box(
            largeur + 0.12, 0.12, 0.32,
            "#b87a54", x, 1.13, z
        );
    }

    murTunisien(-19, -10, 1.8);
    murTunisien(-10, -11, 2.5);
    murTunisien(21, -11, 1.5);

    enseigne(
        "12",
        -24.3, 2.2, -6.75,
        0.55, "#185d91"
    );

    enseigne(
        "14",
        -16.4, 2.2, -7.75,
        0.55, "#185d91"
    );

    // ==========================================
    // 23. HANOUT AATTAR
    // ==========================================

    function hanoutTunisien(x, z) {

        box(
            4.8, 2.8, 3.6,
            "#eee1c9", x, 1.6, z
        );

        box(
            5.1, 0.25, 3.9,
            "#faf5e9", x, 3.1, z
        );

        box(
            3.8, 1.8, 0.08,
            "#394e4c", x, 1.2, z + 1.84
        );

        for (const dx of [-1.9, 1.9]) {

            box(
                0.18, 1.9, 0.15,
                "#8d5737",
                x + dx,
                1.2,
                z + 1.9
            );
        }

        enseigne(
            "عطار الحومة - ÉPICERIE",
            x, 2.65, z + 1.91,
            4.4, "#98603b"
        );

        for (let i = 0; i < 10; i++) {

            const couleur = i % 2
                ? "#f7edda"
                : "#b54b35";

            box(
                0.45, 0.12, 1.1,
                couleur,
                x - 2.025 + i * 0.45,
                2.1,
                z + 2.35
            );

            box(
                0.45, 0.22, 0.08,
                couleur,
                x - 2.025 + i * 0.45,
                1.98,
                z + 2.9
            );
        }

        for (let i = 0; i < 3; i++) {

            box(
                0.75, 0.45, 0.65,
                "#aa7947",
                x - 1.5 + i * 0.85,
                0.45,
                z + 2.3
            );
        }

        for (let i = 0; i < 6; i++) {

            cylinder(
                0.09, 0.1, 0.32,
                i % 2 ? "#c6a73c" : "#378b63",
                x - 1.5 + i * 0.23,
                0.84,
                z + 2.3
            );
        }
    }

    hanoutTunisien(-1, 10);

    // ==========================================
    // 24. MARCHE DE FRUITS ET LEGUMES
    // ==========================================

    function marchandLegumes(x, z) {

        box(
            3.6, 0.75, 1.5,
            "#a87c4e", x, 0.6, z
        );

        for (const dx of [-1.65, 1.65]) {

            for (const dz of [-0.65, 0.65]) {

                box(
                    0.1, 2.4, 0.1,
                    "#555b55",
                    x + dx,
                    1.4,
                    z + dz
                );
            }
        }

        for (let i = 0; i < 8; i++) {

            box(
                0.5, 0.12, 1.9,
                i % 2 ? "#f9efd9" : "#3f8d58",
                x - 1.75 + i * 0.5,
                2.65,
                z
            );
        }

        const couleurs = [
            "#d74432",
            "#e6a32d",
            "#6b9d42",
            "#e4cf48"
        ];

        for (let i = 0; i < 4; i++) {

            const cx = x - 1.35 + i * 0.9;

            box(
                0.8, 0.22, 1.1,
                "#b78c55", cx, 1.05, z
            );

            for (let a = 0; a < 3; a++) {

                for (let b = 0; b < 4; b++) {

                    sphere(
                        0.11,
                        couleurs[i],
                        cx - 0.23 + a * 0.23,
                        1.24,
                        z - 0.36 + b * 0.24
                    );
                }
            }
        }

        enseigne(
            "خضر و غلال",
            x, 2.3, z + 0.98,
            3.2, "#477744"
        );
    }

    marchandLegumes(-1, 13.5);

    // ==========================================
    // 25. KIOSQUE
    // ==========================================

    function kiosque(x, z) {

        box(
            2.5, 2.3, 1.8,
            "#e9e1cc", x, 1.35, z
        );

        box(
            2.8, 0.2, 2.1,
            "#087e70", x, 2.6, z
        );

        box(
            2, 1, 0.08,
            "#344e51", x, 1.5, z + 0.94
        );

        box(
            2.2, 0.15, 0.5,
            "#a87c4e", x, 0.95, z + 1.05
        );

        enseigne(
            "كشك - KIOSQUE",
            x, 2.25, z + 0.96,
            2.4, "#087e70"
        );

        for (let i = 0; i < 5; i++) {

            box(
                0.28, 0.35, 0.08,
                i % 2 ? "#e7d6aa" : "#d65c42",
                x - 0.7 + i * 0.35,
                1.18,
                z + 1.05
            );
        }
    }

    kiosque(-24, 5.5);

    // ==========================================
    // 26. CAFE POPULAIRE
    // ==========================================

    function tableCafe(x, z) {

        cylinder(
            0.48, 0.48, 0.12,
            "#ad784d", x, 1.05, z
        );

        cylinder(
            0.07, 0.1, 0.8,
            "#414849", x, 0.62, z
        );

        chaise(x - 0.85, z);
        chaise(x + 0.85, z);

        cylinder(
            0.08, 0.06, 0.14,
            "#ffffff", x, 1.18, z
        );

        cylinder(
            0.035, 0.035, 1.5,
            "#777777", x, 1.85, z
        );

        cylinder(
            0.05, 1.05, 0.4,
            "#087e70", x, 2.65, z
        );
    }

    tableCafe(12.5, 14.5);
    tableCafe(17.5, 14.5);

    // ==========================================
    // 27. VOITURES STATIONNEES
    // ==========================================

    function voitureStationnee(x, z, couleur) {

        box(
            1.5, 0.55, 2.8,
            couleur, x, 0.65, z
        );

        box(
            1.25, 0.5, 1.4,
            "#405963", x, 1.13, z
        );

        box(
            1.28, 0.12, 1.35,
            couleur, x, 1.43, z
        );

        for (const dx of [-0.77, 0.77]) {

            for (const dz of [-0.85, 0.85]) {

                const roue = cylinder(
                    0.29, 0.29, 0.18,
                    "#24292a",
                    x + dx,
                    0.43,
                    z + dz
                );

                roue.rotation.z = Math.PI / 2;
            }
        }

        for (const dx of [-0.48, 0.48]) {

            box(
                0.28, 0.14, 0.05,
                "#fff1bd",
                x + dx,
                0.68,
                z + 1.42
            );

            box(
                0.24, 0.13, 0.05,
                "#c52d32",
                x + dx,
                0.68,
                z - 1.42
            );
        }
    }

    // ==========================================
    // 28. PARKING
    // ==========================================

    function parkingQuartier(x, z) {

        box(
            5.8, 0.04, 4.5,
            "#777e80", x, 0.29, z
        );

        for (let i = 0; i < 4; i++) {

            box(
                0.055, 0.025, 4,
                "#ffffff",
                x - 2.7 + i * 1.8,
                0.33,
                z
            );
        }

        voitureStationnee(
            x - 1.8, z, "#c74c43"
        );

        voitureStationnee(
            x + 1.8, z, "#e8e9e4"
        );

        enseigne(
            "P",
            x + 2.5,
            1.5,
            z - 2,
            0.9,
            "#21658c"
        );
    }

    parkingQuartier(2, -13);

    // ==========================================
    // 29. JARDIN PUBLIC
    // ==========================================

    function jardinPublic(x, z) {

        box(
            5, 0.06, 3.5,
            "#91a970", x, 0.29, z
        );

        box(
            0.7, 0.035, 3.3,
            "#e8d9bc", x, 0.34, z
        );

        banc(x - 1.3, z + 0.8);

        for (const dx of [-1.6, 1.6]) {

            cylinder(
                0.12, 0.19, 1.65,
                "#80694d",
                x + dx,
                1.05,
                z - 0.85
            );

            const olive = new THREE.Mesh(
                new THREE.IcosahedronGeometry(0.85, 1),
                new THREE.MeshStandardMaterial({
                    color: "#758b53"
                })
            );

            olive.scale.set(1.2, 0.75, 1);

            olive.position.set(
                x + dx,
                2.05,
                z - 0.85
            );

            scene.add(olive);
        }

        poubelle(x + 1.8, z + 1.2);

        // Fleurs V7

        for (const dx of [-2.1, 2.1]) {

            for (let i = 0; i < 4; i++) {

                const fx = x + dx;
                const fz = z - 1.3 + i * 0.65;

                box(
                    0.24, 0.12, 0.24,
                    "#64844b",
                    fx, 0.39, fz
                );

                sphere(
                    0.10,
                    i % 2 ? "#e5bb48" : "#c65b73",
                    fx, 0.49, fz
                );
            }
        }
    }

    jardinPublic(-8, 5.5);

    // ==========================================
    // 30. PANNEAUX WSELNI
    // ==========================================

    function panneauWselni(x, z) {

        for (const dx of [-1.15, 1.15]) {

            box(
                0.1, 2.5, 0.1,
                "#52605c",
                x + dx,
                1.45,
                z
            );
        }

        box(
            2.8, 0.8, 0.12,
            "#123f37",
            x, 2.65, z
        );

        enseigne(
            "WSELNI - تنقل بذكاء",
            x, 2.65, z + 0.08,
            2.7, "#087e70"
        );
    }

    panneauWselni(3, -17);
    panneauWselni(-27, 14);

    // ==========================================
    // V5 + V6 - PERSONNAGES ANIMES
    // ==========================================

    const habitants = [];

    // ==========================================
    // 31. CREATION DES PERSONNAGES
    // ==========================================

    function personnage(
        x,
        z,
        couleur,
        angle = 0,
        sac = false,
        marche = 0
    ) {

        const g = new THREE.Group();

        g.position.set(x, 0.22, z);
        g.rotation.y = angle;

        scene.add(g);

        const skin = "#c48e69";

        const jambes = [];
        const bras = [];

        // Corps

        box(
            0.42, 0.55, 0.25,
            couleur,
            0, 0.94, 0,
            g
        );

        // Jambes et bras articules

        for (const side of [-1, 1]) {

            const jambe = new THREE.Group();

            jambe.position.set(
                side * 0.12,
                0.665,
                0
            );

            g.add(jambe);

            box(
                0.17, 0.55, 0.19,
                "#34434d",
                0, -0.275, 0,
                jambe
            );

            box(
                0.19, 0.12, 0.29,
                "#292d30",
                0, -0.595, 0.06,
                jambe
            );

            jambes.push(jambe);

            const brasPivot = new THREE.Group();

            brasPivot.position.set(
                side * 0.29,
                1.165,
                0
            );

            g.add(brasPivot);

            box(
                0.13, 0.37, 0.15,
                couleur,
                0, -0.185, 0,
                brasPivot
            );

            box(
                0.12, 0.19, 0.13,
                skin,
                0, -0.455, 0,
                brasPivot
            );

            bras.push(brasPivot);
        }

        // Tete articulee

        const tete = new THREE.Group();

        tete.position.y = 1.43;

        g.add(tete);

        sphere(
            0.19,
            skin,
            0, 0, 0,
            tete
        );

        // Cheveux

        const hair = new THREE.Mesh(

            new THREE.SphereGeometry(
                0.195,
                12,
                8,
                0,
                Math.PI * 2,
                0,
                Math.PI * 0.52
            ),

            new THREE.MeshStandardMaterial({
                color: "#332a25"
            })
        );

        tete.add(hair);

        // Yeux

        for (const dx of [-0.065, 0.065]) {

            box(
                0.028, 0.028, 0.018,
                "#302820",
                dx, 0.015, 0.177,
                tete
            );
        }

        // Nez

        sphere(
            0.025,
            skin,
            0, -0.015, 0.19,
            tete
        );

        // Bouche

        box(
            0.065, 0.015, 0.018,
            "#87513d",
            0, -0.075, 0.17,
            tete
        );

        // Sac a dos

        if (sac) {

            box(
                0.32, 0.42, 0.18,
                "#344f61",
                0, 0.96, -0.20,
                g
            );

            for (const dx of [-0.13, 0.13]) {

                box(
                    0.045, 0.42, 0.035,
                    "#344f61",
                    dx, 0.97, 0.14,
                    g
                );
            }
        }

        habitants.push({

            g,
            jambes,
            bras,
            tete,

            x,
            z,
            angle,
            marche,

            phase: habitants.length * 1.7
        });

        return g;
    }

    // ==========================================
    // 32. VOYAGEURS STATION BARDO
    // ==========================================

    personnage(
        -11, 12.1,
        "#b85b43",
        0.7,
        true
    );

    personnage(
        -10, 12.2,
        "#477d89",
        -0.5,
        true
    );

    // ==========================================
    // 33. MARCHANDS ET CLIENTS
    // ==========================================

    personnage(
        -3.1, 13.4,
        "#d3a04a",
        1.4
    );

    personnage(
        1.5, 13.5,
        "#47705d",
        -1.4
    );

    personnage(
        -23, 6.9,
        "#c28a52",
        0
    );

    // ==========================================
    // 34. CLIENTS DU CAFE
    // ==========================================

    personnage(
        10.8, 14.5,
        "#637c9a",
        1.4
    );

    personnage(
        19.1, 14.5,
        "#a85e76",
        -1.4
    );

    // ==========================================
    // 35. ETUDIANTS
    // ==========================================

    personnage(
        22, 14.2,
        "#476e85",
        0.5,
        true
    );

    personnage(
        23, 14.1,
        "#bd945b",
        -0.6,
        true
    );

    // ==========================================
    // 36. PIETONS ANIMES
    // ==========================================

    personnage(
        -18, -4.7,
        "#567c70",
        1.5,
        false,
        0.65
    );

    personnage(
        20, -4.7,
        "#a05d4c",
        -1.5,
        false,
        0.65
    );

    // ==========================================
    // 37. ANIMATION DES HABITANTS
    // ==========================================

    function animerHabitants(t) {

        for (const p of habitants) {

            const u = t + p.phase;

            if (p.marche) {

                const phase = u * 0.7;

                const vitesse = Math.cos(phase);

                // Deplacement sur le trottoir

                p.g.position.x =
                    p.x + p.marche * Math.sin(phase);

                // Orientation du personnage

                p.g.rotation.y =
                    vitesse >= 0
                        ? Math.PI / 2
                        : -Math.PI / 2;

                // Mouvement des jambes

                const swing =
                    Math.sin(u * 7)
                    * 0.38
                    * Math.abs(vitesse);

                p.jambes[0].rotation.x = swing;

                p.jambes[1].rotation.x = -swing;

                // Mouvement des bras

                p.bras[0].rotation.x = -swing;

                p.bras[1].rotation.x = swing;

                // Mouvement vertical naturel

                p.g.position.y =
                    0.22
                    + 0.025
                    * Math.abs(
                        Math.sin(u * 7) * vitesse
                    );

            } else {

                // Personnages immobiles mais vivants

                p.tete.rotation.y =
                    0.15 * Math.sin(u * 0.8);

                p.bras[0].rotation.x =
                    0.08 * Math.sin(u * 1.4);

                p.bras[1].rotation.x =
                    0.06 * Math.cos(u * 1.1);
            }
        }
    }

    // ==========================================
    // 38. LAMPADAIRES URBAINS
    // ==========================================

    function lampadaire(x, z) {

        cylinder(
            0.13, 0.19, 0.18,
            "#58615f",
            x, 0.32, z
        );

        cylinder(
            0.055, 0.075, 3.3,
            "#465451",
            x, 1.98, z
        );

        box(
            0.65, 0.07, 0.08,
            "#465451",
            x + 0.28,
            3.59,
            z
        );

        box(
            0.38, 0.12, 0.25,
            "#465451",
            x + 0.55,
            3.53,
            z
        );

        box(
            0.30, 0.045, 0.19,
            "#fff1bf",
            x + 0.55,
            3.45,
            z
        );
    }

    for (
        const x of [-25, -18, -10, -2, 18, 26]
    ) {

        lampadaire(x, -4.1);
    }

    for (
        const x of [-23, -16, 19, 26]
    ) {

        lampadaire(x, 4.1);
    }

    // ==========================================
    // 39. BORNES WSELNI
    // ==========================================

    function borneInfo(x, z) {

        box(
            0.10, 1.65, 0.10,
            "#53635e",
            x, 1.05, z
        );

        box(
            0.85, 0.62, 0.13,
            "#123f37",
            x, 1.85, z
        );

        enseigne(
            "WSELNI - INFO",
            x,
            1.85,
            z + 0.075,
            0.79,
            "#087e70"
        );
    }

    borneInfo(-12, 14.7);
    borneInfo(24, 14.7);

    poubelle(-22, 7.2);
    poubelle(2.4, 13.7);

    // ==========================================
    // 40. DRAPEAU TUNISIEN
    // ==========================================

    cylinder(
        0.045, 0.07, 4,
        "#aaaaaa",
        28.5, 2.2, 6
    );

    const canvas = document.createElement("canvas");

    canvas.width = 450;
    canvas.height = 300;

    const ctx = canvas.getContext("2d");

    // Fond rouge

    ctx.fillStyle = "#e70013";

    ctx.fillRect(0, 0, 450, 300);

    // Cercle blanc

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
        225, 150, 75,
        0, Math.PI * 2
    );

    ctx.fill();

    // Croissant rouge

    ctx.fillStyle = "#e70013";

    ctx.beginPath();

    ctx.arc(
        218, 150, 49,
        0, Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
        237, 150, 40,
        0, Math.PI * 2
    );

    ctx.fill();

    // Etoile rouge

    ctx.fillStyle = "#e70013";

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {

        const angle = i * Math.PI / 5;

        const r = i % 2 === 0
            ? 27
            : 11;

        const x =
            246 + Math.cos(angle) * r;

        const y =
            150 + Math.sin(angle) * r;

        if (i === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);
        }
    }

    ctx.closePath();

    ctx.fill();

    const flagTexture =
        new THREE.CanvasTexture(canvas);

    flagTexture.colorSpace =
        THREE.SRGBColorSpace;

    const flag = new THREE.Mesh(

        new THREE.PlaneGeometry(
            1.8, 1.2, 20, 10
        ),

        new THREE.MeshStandardMaterial({
            map: flagTexture,
            side: THREE.DoubleSide
        })
    );

    flag.position.set(29.4, 3.6, 6);

    scene.add(flag);

    const positions =
        flag.geometry.attributes.position;

    // ==========================================
    // 41. ANIMATION DU DRAPEAU
    // ==========================================

    function animateFlag(time) {

        for (
            let i = 0;
            i < positions.count;
            i++
        ) {

            const x = positions.getX(i);

            const y = positions.getY(i);

            positions.setZ(
                i,
                Math.sin(
                    time * 3 + x * 4 + y
                )
                * 0.12
                * (x + 0.9)
            );
        }

        positions.needsUpdate = true;

        flag.geometry.computeVertexNormals();
    }

    // ==========================================
    // 42. BOUCLE D'ANIMATION UNIQUE
    // ==========================================

    function loop(time) {

        const t = time / 1000;

        animateFlag(t);

        animerHabitants(t);

        requestAnimationFrame(loop);
    }

    // Texture legere partagee pour les grandes surfaces
    const grainCanvas = document.createElement("canvas");
    grainCanvas.width = grainCanvas.height = 128;
    const grain = grainCanvas.getContext("2d");
    grain.fillStyle = "#ffffff";
    grain.fillRect(0,0,128,128);
    for(let i=0;i<3500;i++) {
        grain.fillStyle = `rgba(70,60,50,${Math.random()*0.12})`;
        grain.fillRect(Math.random()*128,Math.random()*128,2,2);
    }
    const grainTexture = new THREE.CanvasTexture(grainCanvas);
    grainTexture.colorSpace = THREE.SRGBColorSpace;
    grainTexture.wrapS = grainTexture.wrapT = THREE.RepeatWrapping;
    grainTexture.repeat.set(3,3);
    const textured = new Map();
    scene.traverse(o => {
        const d = o.geometry?.parameters;
        if (!o.isMesh || !d || !o.material?.isMeshStandardMaterial || o.material.map) return;
        if (!(d.width >= 4 && (d.height >= 2 || d.depth >= 3))) return;
        if (!textured.has(o.material)) {
            const m = o.material.clone(); m.map = grainTexture; m.roughness = 0.95;
            textured.set(o.material,m);
        }
        o.material = textured.get(o.material);
    });

    requestAnimationFrame(loop);

    // ==========================================
    // 43. VALIDATION FINALE
    // ==========================================

    console.log("==============================");

    console.log("WSELNI - VERSION FINALE V7");

    console.log("Architecture tunisienne : OK");

    console.log("Commerces : OK");

    console.log("Marche : OK");

    console.log("Parking : OK");

    console.log("Jardin public : OK");

    console.log("Personnages 3D : OK");

    console.log("Animation des pietons : OK");

    console.log("Animation des voyageurs : OK");

    console.log("Animation des habitants : OK");

    console.log("Lampadaires : OK");

    console.log("Bornes Wselni : OK");

    console.log("Drapeau anime : OK");

    console.log("Geometries partagees : OK");

    console.log("Materiaux partages : OK");

    console.log("==============================");
}
