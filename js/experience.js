import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ameliorerVille } from "./ville.js";

// ==========================================
// 1. INITIALISATION
// ==========================================

const container = document.getElementById("scene-container");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#b9ddf2");

const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    300
);

camera.position.set(39, 34, 42);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.minDistance = 8;
controls.maxDistance = 110;
controls.maxPolarAngle = Math.PI / 2.1;
controls.target.set(0, 0, 0);
controls.update();

// ==========================================
// 2. LUMIERE
// ==========================================

scene.add(
    new THREE.HemisphereLight(
        0xffffff,
        0x999580,
        1.65
    )
);

const sun = new THREE.DirectionalLight(
    0xfff0d5,
    2.4
);

sun.position.set(25, 45, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);

sun.shadow.camera.left = -40;
sun.shadow.camera.right = 40;
sun.shadow.camera.top = 40;
sun.shadow.camera.bottom = -40;
sun.shadow.camera.far = 120;
sun.shadow.bias = -0.0005;

scene.add(sun);

// ==========================================
// 3. FONCTIONS 3D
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
        `material:${color}`,
        () => new THREE.MeshStandardMaterial({
            color,
            roughness: 0.8
        })
    );

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}

function sphere(radius, color, x, y, z, parent = scene) {

    const geometry = cached(
        geometries,
        `sphere:${radius}`,
        () => new THREE.SphereGeometry(radius, 16, 12)
    );

    const material = cached(
        materials,
        `material:${color}`,
        () => new THREE.MeshStandardMaterial({
            color,
            roughness: 0.8
        })
    );

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;
}

function cylinder(r1, r2, h, color, x, y, z, parent = scene) {

    const geometry = cached(
        geometries,
        `cylinder:${r1}:${r2}:${h}`,
        () => new THREE.CylinderGeometry(r1, r2, h, 16)
    );

    const material = cached(
        materials,
        `material:${color}`,
        () => new THREE.MeshStandardMaterial({
            color,
            roughness: 0.8
        })
    );

    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    parent.add(mesh);

    return mesh;
}

// ==========================================
// 4. ENSEIGNES 3D
// ==========================================

function label(text, x, y, z, width = 5, color = "#153c34") {

    const canvas = document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 256;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1024, 256);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(text, 512, 128, 950);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: texture,
            depthTest: false
        })
    );

    sprite.position.set(x, y, z);
    sprite.scale.set(width, width / 4, 1);

    scene.add(sprite);

    return sprite;
}

// ==========================================
// 5. BASE DE LA VILLE
// ==========================================

box(60, 1.2, 44, "#a6ad98", 0, -0.6, 0);

box(59.8, 0.2, 43.8, "#e7dcc6", 0, 0.1, 0);

// Routes

box(58, 0.08, 6, "#60696b", 0, 0.24, 0);

box(6, 0.08, 42, "#60696b", 8, 0.24, 0);

// Trottoirs

box(58, 0.25, 1.6, "#c8c5bc", 0, 0.3, 3.8);

box(58, 0.25, 1.6, "#c8c5bc", 0, 0.3, -3.8);

// Marquages routiers

for (let x = -27; x < 28; x += 4) {

    if (Math.abs(x - 8) < 4) continue;

    box(2, 0.03, 0.12, "#ffffff", x, 0.3, 0);
}

for (let z = -19; z < 20; z += 4) {

    if (Math.abs(z) < 4) continue;

    box(0.12, 0.03, 2, "#ffffff", 8, 0.3, z);
}

for (let i = 0; i < 7; i++) {

    box(
        0.35, 0.04, 2.6,
        "#ffffff",
        3.5 + i * 0.55,
        0.31,
        0
    );
}

// ==========================================
// 6. MAISONS TUNISIENNES
// ==========================================

function house(x, z, w, d, h, color) {

    const group = new THREE.Group();

    group.position.set(x, 0.2, z);

    scene.add(group);

    box(w, h, d, color, 0, h / 2, 0, group);

    box(
        w + 0.3, 0.3, d + 0.3,
        "#ffffff",
        0, h + 0.15, 0, group
    );

    box(
        w, 0.45, 0.2,
        "#ffffff",
        0, h + 0.4, d / 2, group
    );

    box(
        w, 0.45, 0.2,
        "#ffffff",
        0, h + 0.4, -d / 2, group
    );

    box(
        1.1, 1.8, 0.12,
        "#1768a4",
        0, 0.9, d / 2 + 0.08, group
    );

    sphere(
        0.06,
        "#d8b25c",
        0.35, 0.9, d / 2 + 0.18, group
    );

    for (let floor = 2.4; floor < h; floor += 2) {

        for (let side of [-1, 1]) {

            box(
                1, 1.05, 0.12,
                "#287eb4",
                side * w / 3,
                floor,
                d / 2 + 0.08,
                group
            );

            box(
                0.06, 1.05, 0.15,
                "#ffffff",
                side * w / 3,
                floor,
                d / 2 + 0.15,
                group
            );

            box(
                1.1, 0.12, 0.3,
                "#e0d8c7",
                side * w / 3,
                floor - 0.55,
                d / 2 + 0.12,
                group
            );
        }
    }

    const blue = "#175b91";

    const arch = new THREE.Shape();

    arch.moveTo(-0.72, 0);
    arch.lineTo(0.72, 0);
    arch.lineTo(0.72, 1.35);

    arch.absarc(
        0, 1.35, 0.72,
        0, Math.PI, false
    );

    arch.lineTo(-0.72, 0);

    const door = new THREE.Mesh(
        new THREE.ShapeGeometry(arch),
        new THREE.MeshStandardMaterial({
            color: blue,
            side: THREE.DoubleSide
        })
    );

    door.position.set(0, 0.03, d / 2 + 0.19);

    group.add(door);

    for (let i = -2; i <= 2; i++) {

        for (let j = 0; j < 5; j++) {

            sphere(
                0.035,
                "#d4ad65",
                i * 0.24,
                0.25 + j * 0.25,
                d / 2 + 0.21,
                group
            );
        }
    }

    for (const side of [-1, 1]) {

        box(
            0.18, 0.45, d,
            "#eee7d9",
            side * w / 2,
            h + 0.4,
            0,
            group
        );

        for (
            let floor = 1.5;
            floor < h - 0.3;
            floor += 2
        ) {

            for (const dz of [-d / 4, d / 4]) {

                box(
                    0.12, 1.15, 1.05,
                    blue,
                    side * (w / 2 + 0.07),
                    floor,
                    dz,
                    group
                );

                box(
                    0.22, 0.12, 1.25,
                    "#e7d9bd",
                    side * (w / 2 + 0.1),
                    floor - 0.6,
                    dz,
                    group
                );

                for (let k = -2; k <= 2; k++) {

                    box(
                        0.04, 1.1, 0.045,
                        "#233f51",
                        side * (w / 2 + 0.15),
                        floor,
                        dz + k * 0.19,
                        group
                    );
                }
            }
        }
    }

    for (let k = 0; k < 4; k++) {

        box(
            w + 0.04, 0.07, 0.04,
            "#c9b89c",
            0,
            0.18 + k * 0.12,
            d / 2 + 0.03,
            group
        );
    }

    const dish = sphere(
        0.48,
        "#dedbd2",
        w / 3,
        h + 0.65,
        -d / 4,
        group
    );

    dish.scale.set(1, 0.22, 1);
    dish.rotation.z = 0.5;

    return group;
}

house(-23, -10, 6, 6, 4, "#fff8eb");
house(-15, -11, 6, 6, 5, "#f3e6cd");
house(-5, -11, 7, 6, 6.5, "#ffffff");
house(17, -11, 6, 6, 5, "#fff9ed");
house(25, -11, 5, 6, 5.8, "#ffffff");

house(-24, 9, 5, 6, 4, "#ffffff");
house(-15, 9, 6, 6, 5, "#f8ead6");

label("MAISON DE SLIM", -23, 5.5, -10, 6);

// ==========================================
// 7. CAFE PARTENAIRE
// ==========================================

house(15, 9, 7, 6, 3.5, "#fff5df");

box(
    7.4, 0.2, 2,
    "#087e70",
    15, 2.8, 13
);

label("CAFÉ WSELNI", 15, 4.5, 9, 6);

for (let x of [12.5, 17.5]) {

    cylinder(
        0.6, 0.6, 0.12,
        "#956b44",
        x, 1.1, 13
    );

    cylinder(
        0.08, 0.12, 0.9,
        "#333333",
        x, 0.6, 13
    );

    cylinder(
        1.2, 1.2, 0.15,
        "#eab34a",
        x, 2.5, 13
    );

    cylinder(
        0.05, 0.05, 2.2,
        "#777777",
        x, 1.3, 13
    );
}

// ==========================================
// 8. FACULTE
// ==========================================

house(25, 9, 7, 7, 5.5, "#e9e4d8");

box(
    2.5, 2.8, 0.15,
    "#416e88",
    25, 1.6, 12.6
);

for (let x of [22, 28]) {

    cylinder(
        0.25, 0.25, 3,
        "#ffffff",
        x, 1.8, 13
    );
}

box(
    7.5, 0.35, 2,
    "#ffffff",
    25, 3.5, 13
);

label("FACULTÉ", 25, 7, 9, 6);

// ==========================================
// 9. PALMIERS
// ==========================================

function palm(x, z) {

    const group = new THREE.Group();

    group.position.set(x, 0.2, z);

    scene.add(group);

    cylinder(
        0.15, 0.24, 3.2,
        "#96704a",
        0, 1.6, 0, group
    );

    for (let i = 0; i < 8; i++) {

        const angle = i * Math.PI / 4;

        const leaf = sphere(
            1,
            "#438447",
            Math.cos(angle),
            3.3,
            Math.sin(angle),
            group
        );

        leaf.scale.set(1.6, 0.12, 0.35);
        leaf.rotation.y = -angle;
    }
}

palm(-28, -5);
palm(-18, -5);
palm(-9, 5);
palm(13, -5);
palm(21, 5);
palm(28, 5);
palm(-27, 14);

// ==========================================
// 10. LAMPADAIRES
// ==========================================

for (let x of [-25, -15, -5, 15, 25]) {

    cylinder(
        0.07, 0.12, 3.5,
        "#52615e",
        x, 2, 4.3
    );

    box(
        0.8, 0.15, 0.3,
        "#f8eac5",
        x, 3.8, 4
    );
}

// ==========================================
// 11. RAILS ET STATIONS
// ==========================================

box(58, 0.12, 3.6, "#aaa9a1", 0, 0.24, 18);

for (let z of [17.2, 18.8]) {

    box(
        58, 0.08, 0.12,
        "#50595c",
        0, 0.36, z
    );
}

for (let x = -28; x < 29; x += 1.3) {

    box(
        0.22, 0.06, 2.2,
        "#786e60",
        x, 0.32, 18
    );
}

function station(x, name) {

    box(
        9, 0.4, 2.5,
        "#d1d0c5",
        x, 0.4, 15
    );

    for (let dx of [-4, 4]) {

        for (let z of [14, 16]) {

            box(
                0.15, 2.5, 0.15,
                "#4f6665",
                x + dx, 1.85, z
            );
        }
    }

    box(
        9, 0.2, 2.6,
        "#087e70",
        x, 3.2, 15
    );

    box(
        3, 0.15, 0.5,
        "#a27e52",
        x, 1.1, 14.3
    );

    label(name, x, 4.2, 15, 6);
}

station(-5, "STATION BARDO");
station(23, "STATION FACULTÉ");

// ==========================================
// 12. METRO
// ==========================================

const tram = new THREE.Group();

scene.add(tram);

tram.position.set(-25, 0.5, 18);

for (let offset of [-2.5, 2.5]) {

    box(
        4.8, 1.8, 2.2,
        "#14864a",
        offset, 1.15, 0, tram
    );

    box(
        4.8, 0.18, 2.2,
        "#eeeeee",
        offset, 2.15, 0, tram
    );

    box(
        4.8, 0.2, 2.24,
        "#f2d54b",
        offset, 0.75, 0, tram
    );

    for (let dx of [-1.5, 0, 1.5]) {

        for (let side of [-1, 1]) {

            box(
                1, 0.65, 0.06,
                "#9cc5d4",
                offset + dx,
                1.5,
                side * 1.13,
                tram
            );
        }
    }
}

box(
    0.2, 1.5, 1.8,
    "#424d4c",
    0, 1.15, 0, tram
);

box(
    0.08, 0.8, 1.7,
    "#8eb5c5",
    4.95, 1.5, 0, tram
);

// ==========================================
// 13. TAXI ET BUS
// ==========================================

function wheel(x, z, parent) {

    const mesh = cylinder(
        0.3, 0.3, 0.2,
        "#252525",
        x, 0.32, z, parent
    );

    mesh.rotation.x = Math.PI / 2;
}

const taxi = new THREE.Group();

scene.add(taxi);

taxi.position.set(25, 0.3, -1.5);

box(
    3, 0.65, 1.5,
    "#f5bf24",
    0, 0.65, 0, taxi
);

box(
    1.6, 0.6, 1.35,
    "#526d78",
    0, 1.2, 0, taxi
);

box(
    1.6, 0.12, 1.35,
    "#f5bf24",
    0, 1.55, 0, taxi
);

box(
    0.65, 0.2, 0.35,
    "#ffffff",
    0, 1.72, 0, taxi
);

for (let x of [-0.95, 0.95]) {

    for (let z of [-0.75, 0.75]) {

        wheel(x, z, taxi);
    }
}

const bus = new THREE.Group();

scene.add(bus);

bus.position.set(-25, 0.3, 1.5);

box(
    5, 1.8, 2,
    "#efca36",
    0, 1.15, 0, bus
);

box(
    5, 0.3, 2.05,
    "#16864a",
    0, 0.6, 0, bus
);

for (let x of [-1.7, -0.6, 0.6, 1.7]) {

    for (let z of [-1.02, 1.02]) {

        box(
            0.85, 0.65, 0.08,
            "#789ba9",
            x, 1.5, z, bus
        );
    }
}

for (let x of [-1.6, 1.6]) {

    for (let z of [-1, 1]) {

        wheel(x, z, bus);
    }
}

// ==========================================
// 14. PERSONNAGES
// ==========================================

function person(x, z, shirt, backpack = false) {

    const group = new THREE.Group();

    scene.add(group);

    group.position.set(x, 0.45, z);

    box(
        0.65, 0.85, 0.4,
        shirt,
        0, 1.15, 0, group
    );

    sphere(
        0.3,
        "#c58e65",
        0, 1.9, 0, group
    );

    const hair = sphere(
        0.31,
        "#29231f",
        0, 2.03, -0.03, group
    );

    hair.scale.set(1, 0.55, 1);

    for (const dx of [-0.1, 0.1]) {

        box(
            0.045, 0.045, 0.025,
            "#29231f",
            dx, 1.94, 0.28,
            group
        );
    }

    const leftArm = new THREE.Group();
    const rightArm = new THREE.Group();

    leftArm.position.set(-0.42, 1.5, 0);
    rightArm.position.set(0.42, 1.5, 0);

    group.add(leftArm, rightArm);

    box(
        0.18, 0.6, 0.2,
        "#c58e65",
        0, -0.25, 0, leftArm
    );

    box(
        0.18, 0.6, 0.2,
        "#c58e65",
        0, -0.25, 0, rightArm
    );

    const leftLeg = new THREE.Group();
    const rightLeg = new THREE.Group();

    leftLeg.position.set(-0.17, 0.75, 0);
    rightLeg.position.set(0.17, 0.75, 0);

    group.add(leftLeg, rightLeg);

    for (let leg of [leftLeg, rightLeg]) {

        box(
            0.24, 0.65, 0.25,
            "#263b50",
            0, -0.3, 0, leg
        );

        box(
            0.26, 0.15, 0.4,
            "#ffffff",
            0, -0.65, 0.08, leg
        );
    }

    if (backpack) {

        box(
            0.55, 0.65, 0.28,
            "#eab34a",
            0, 1.15, -0.32, group
        );
    }

    return {
        group,
        leftLeg,
        rightLeg,
        leftArm,
        rightArm
    };
}

const slim = person(-23, -6.5, "#087e70", true);

// Details du personnage principal
const slimHead = new THREE.Group();
slimHead.position.y = 1.9;
slim.group.add(slimHead);
slim.group.updateMatrixWorld(true);
for (const part of [...slim.group.children]) {
    if (part.isMesh && part.position.y >= 1.85) slimHead.attach(part);
}
const mouth = sphere(0.055, "#713d35", 0, -0.11, 0.28, slimHead);
mouth.scale.set(1.2, 0.22, 0.5);
sphere(0.045, "#c58e65", 0, -0.015, 0.3, slimHead);
for (const side of [-1, 1]) {
    sphere(0.065, "#c58e65", side * 0.29, 0, 0, slimHead);
    box(0.085, 0.025, 0.035, "#29231f", side * 0.1, 0.11, 0.28, slimHead);
    box(0.065, 0.65, 0.055, "#dba33b", side * 0.21, 1.19, 0.225, slim.group);
}
for (const arm of [slim.leftArm, slim.rightArm]) {
    box(0.23, 0.24, 0.25, "#087e70", 0, -0.08, 0, arm);
}
box(0.38, 0.28, 0.09, "#d29a32", 0, 1.02, -0.49, slim.group);
function animateSlimSpeech(now) {
    const active = playing && slim.group.visible && window.wselniSlimSpeaking === true;
    const t = now / 1000;
    mouth.scale.y = active ? 0.22 + Math.abs(Math.sin(t * 17)) * 0.95 : 0.22;
    slimHead.rotation.set(active ? Math.sin(t * 3) * 0.045 : 0, active ? Math.sin(t * 2) * 0.08 : 0, 0);
    slim.leftArm.rotation.z = active ? Math.sin(t * 4) * 0.12 : 0;
}
// Details des vehicules
for (const [vehicle, length, width, height] of [[taxi,3,1.5,1.2],[bus,5,2,1.8],[tram,9.8,2.2,1.5]]) {
    for (const side of [-1,1]) {
        box(0.07,0.17,0.28,"#fff1c7",length/2+0.035,0.8,side*width*0.35,vehicle);
        box(0.07,0.15,0.23,"#c73535",-length/2-0.035,0.8,side*width*0.35,vehicle);
        if (vehicle !== tram) box(0.22,0.14,0.23,"#34434a",length/2-0.5,height,side*(width/2+0.1),vehicle);
    }
}
for (const offset of [-2.5,2.5]) {
    box(1.2,0.16,1.1,"#687475",offset,2.32,0,tram);
    for (const side of [-1,1]) {
        for (const dx of [-0.45,0.45]) {
            box(0.035,1.35,0.035,"#344e51",offset+dx,1.15,side*1.14,tram);
        }
        for (const dx of [-1.5,1.5]) {
            const w = cylinder(0.26,0.26,0.14,"#343a3b",offset+dx,0.05,side*0.8,tram);
            w.rotation.x = Math.PI/2;
        }
    }
}


person(-7, 15, "#b66a4c");
person(-3, 15, "#456eac");
person(17, 13, "#884f71");
person(24, 14, "#dc9a36");

const slimLabel = label(
    "SLIM",
    -23, 3.2, -6.5,
    2.8,
    "#087e70"
);

// Telephone de Slim

const slimPhone = box(
    0.19, 0.32, 0.045,
    "#253b38",
    0, -0.53, 0.13,
    slim.rightArm
);

slimPhone.visible = false;

// ==========================================
// 15. VILLE TUNISIENNE V7
// ==========================================

ameliorerVille(scene);

// ==========================================
// 16. INTERFACE WSELNI
// ==========================================

if (getComputedStyle(container).position === "static") {
    container.style.position = "relative";
}

const phone = document.createElement("div");

phone.style.cssText = `
    position:absolute;
    right:15px;
    bottom:15px;
    width:205px;
    max-width:44%;
    padding:16px;
    background:white;
    color:#153c34;
    border:4px solid #153c34;
    border-radius:20px;
    z-index:5;
    box-shadow:0 10px 25px #0003;
    display:none;
    font-size:12px;
    box-sizing:border-box;
`;

container.appendChild(phone);

function showPhone(title, value, message) {

    phone.style.display = "block";

    phone.innerHTML = `
        <strong style="
            color:#087e70;
            font-size:22px;
        ">wselni.</strong>

        <p style="margin-top:15px;">
            ${title}
        </p>

        <h2 style="
            color:#087e70;
            margin:12px 0;
            font-size:26px;
        ">${value}</h2>

        <div style="
            background:#e0f0e7;
            padding:10px;
            border-radius:8px;
            line-height:1.5;
        ">${message}</div>

        <small style="
            display:block;
            margin-top:10px;
            color:#60756d;
        ">Données simulées</small>
    `;
}

// ==========================================
// 17. STORYTELLING - SEPT SCENES
// ==========================================

const stories = [

    {
        title: "Le départ de Slim",
        time: "07:30",
        description:
            "Slim quitte sa maison au Bardo pour rejoindre sa faculté.",
        objective:
            "Arriver avant 08:30.",
        duration: 12
    },

    {
        title: "L'attente et l'incertitude",
        time: "07:40",
        description:
            "Slim arrive à la station. Il ne sait pas quand le métro va passer.",
        objective:
            "Réduire le stress lié à l'attente.",
        duration: 14
    },

    {
        title: "Slim découvre Wselni",
        time: "07:45",
        description:
            "Il consulte l'application et découvre une première estimation du prochain passage.",
        objective:
            "Accéder à une information utile.",
        duration: 12
    },

    {
        title: "La communauté intervient",
        time: "07:46",
        description:
            "Un passager partage volontairement sa position. Wselni actualise son estimation.",
        objective:
            "Améliorer l'information collaborative.",
        duration: 12
    },

    {
        title: "Slim prend le métro",
        time: "07:52",
        description:
            "Le métro arrive. Slim monte et poursuit son trajet vers la faculté.",
        objective:
            "Choisir le transport adapté.",
        duration: 16
    },

    {
        title: "Une contribution récompensée",
        time: "08:10",
        description:
            "Slim peut signaler un passage et gagner 10 points après validation.",
        objective:
            "Participer à la communauté Wselni.",
        duration: 14
    },

    {
        title: "Une arrivée réussie",
        time: "08:20",
        description:
            "Slim arrive à la faculté avant son cours, avec moins de stress.",
        objective:
            "Une mobilité plus prévisible et collaborative.",
        duration: 10
    }
];

// ==========================================
// 18. VARIABLES DE SIMULATION
// ==========================================

const panel = document.querySelector(".story-panel");

const stepText = document.querySelector(".step");

const storyTitle = document.querySelector(".story-panel h2");

const storyClock = document.querySelector(".clock");

const storyDescription = document.querySelector(".story-panel > p");

const objective = document.querySelector(".objective p");

let currentStep = 0;
let elapsed = 0;
let playing = false;
let finished = false;

let simulationTime = 0;

let points = 90;
let contributed = false;
let contributionDecision = null;
let choicePending = false;
let rewardShown = false;

let autoCamera = true;

const totalDuration = stories.reduce(
    (sum, item) => sum + item.duration,
    0
);

// ==========================================
// 19. BARRE DE PROGRESSION
// ==========================================

const progress = document.createElement("div");

progress.style.cssText = `
    height:8px;
    background:#dce7df;
    border-radius:20px;
    overflow:hidden;
    margin:15px 0;
`;

const progressFill = document.createElement("div");

progressFill.style.cssText = `
    height:100%;
    width:0%;
    background:#087e70;
    transition:width .15s linear;
`;

progress.appendChild(progressFill);

const controlsElement = document.querySelector(".controls");

if (controlsElement && controlsElement.parentNode === panel) {

    panel.insertBefore(progress, controlsElement);

} else {

    panel.appendChild(progress);
}

// ==========================================
// 20. TABLEAU DE BORD WSELNI
// ==========================================

const dashboard = document.createElement("div");

dashboard.style.cssText = `
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:8px;
    margin:12px 0;
`;

dashboard.innerHTML = `
    <div style="
        background:#e7f3ed;
        padding:12px;
        border-radius:10px;
        color:#153c34;
    ">
        <small>Mes points</small>

        <strong id="wselni-points" style="
            display:block;
            font-size:24px;
            color:#087e70;
        ">90</strong>
    </div>

    <div style="
        background:#f4f0e4;
        padding:12px;
        border-radius:10px;
        color:#153c34;
    ">
        <small>Contributions</small>

        <strong id="wselni-contributions" style="
            display:block;
            font-size:24px;
            color:#087e70;
        ">0</strong>
    </div>
`;

panel.appendChild(dashboard);

function updateDashboard() {

    document.getElementById(
        "wselni-points"
    ).textContent = points;

    document.getElementById(
        "wselni-contributions"
    ).textContent = contributed ? "1" : "0";
}

// ==========================================
// 21. NAVIGATION ET CHOIX INTERACTIFS
// ==========================================

const navigation = document.createElement("div");

navigation.style.cssText = `
    display:flex;
    flex-wrap:wrap;
    gap:8px;
    margin:10px 0;
`;

const choicePanel = document.createElement("div");

choicePanel.style.cssText = `
    display:grid;
    gap:8px;
    margin:10px 0;
`;

panel.append(navigation, choicePanel);

function makeButton(parent, text, action, primary = false) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = text;

    button.style.cssText = `
        padding:10px 12px;
        border:1px solid #087e70;
        border-radius:8px;
        background:${primary ? "#087e70" : "#ffffff"};
        color:${primary ? "#ffffff" : "#087e70"};
        cursor:pointer;
        font-size:12px;
        font-weight:600;
    `;

    button.addEventListener("click", action);

    parent.appendChild(button);

    return button;
}

function addChoice(text, action, primary = false) {

    return makeButton(
        choicePanel,
        text,
        () => {

            if (!choicePending) return;

            choicePending = false;

            action();

            choicePanel.replaceChildren();

            playing = true;

            updateButtons();
        },
        primary
    );
}

// ==========================================
// 22. CONTRIBUTION COMMUNAUTAIRE
// ==========================================

function showContributionChoice() {

    if (contributionDecision !== null) return;

    playing = false;
    choicePending = true;

    choicePanel.replaceChildren();

    const question = document.createElement("p");

    question.textContent =
        "Souhaitez-vous signaler le passage du métro à la communauté ?";

    question.style.cssText = `
        color:#153c34;
        font-size:14px;
        font-weight:600;
    `;

    choicePanel.appendChild(question);

    showPhone(
        "Participer à Wselni",
        "+10 pts",
        "Partagez une information utile avec les voyageurs."
    );

    addChoice(
        "Signaler le passage",
        () => {

            contributionDecision = true;

            if (!contributed) {

                points += 10;

                contributed = true;
            }

            updateDashboard();

            showPhone(
                "Contribution validée",
                `${points} pts`,
                "+10 points. Réduction café disponible."
            );
        },
        true
    );

    addChoice(
        "Continuer sans contribuer",
        () => {

            contributionDecision = false;

            updateDashboard();

            showPhone(
                "Trajet en cours",
                `${points} pts`,
                "Vous pouvez continuer sans partager votre position."
            );
        }
    );

    updateButtons();
}

// ==========================================
// 23. BILAN FINAL
// ==========================================

function showFinalSummary() {

    choicePanel.replaceChildren();

    const summary = document.createElement("div");

    summary.style.cssText = `
        padding:16px;
        background:#edf5ef;
        border:1px solid #d4e5da;
        border-radius:12px;
        color:#153c34;
        line-height:1.7;
    `;

    summary.innerHTML = `
        <strong style="
            display:block;
            font-size:18px;
            color:#087e70;
            margin-bottom:10px;
        ">Trajet terminé !</strong>

        Départ : <b>07:30</b><br>
        Arrivée : <b>08:20</b><br>
        Durée simulée : <b>50 min</b><br>
        Avance sur le cours : <b>10 min</b><br>
        Contribution : <b>${contributed ? "1" : "0"}</b><br>
        Points gagnés : <b>${contributed ? "10" : "0"}</b><br>
        Solde final : <b>${points} pts</b><br>

        Récompense :
        <b>${points >= 100
            ? "Réduction café disponible"
            : "Non débloquée"}</b>

        <p style="
            margin-top:12px;
            font-size:12px;
        ">
            Wselni rend la mobilité plus prévisible,
            collaborative et accessible.
        </p>
    `;

    choicePanel.appendChild(summary);

    showPhone(
        "Bienvenue à la faculté",
        "08:20",
        contributed
            ? "Trajet terminé. 10 points gagnés !"
            : "Trajet terminé avec succès."
    );

    makeButton(
        choicePanel,
        "Revivre l'expérience",
        () => {

            resetExperience();

            playing = true;

            updateButtons();
        },
        true
    );
}

// ==========================================
// 24. CHANGEMENT DES SCENES
// ==========================================

function updateStory(index) {

    const story = stories[index];

    stepText.textContent =
        `SCÈNE 0${index + 1} / 07`;

    storyTitle.textContent = story.title;

    storyClock.textContent = story.time;

    storyDescription.textContent = story.description;

    objective.textContent = story.objective;

    phone.style.display = "none";

    choicePanel.replaceChildren();

    choicePending = false;

    slimPhone.visible = false;

    if (index === 0) {

        showPhone(
            "Bonjour Slim",
            "07:30",
            "Préparez votre trajet vers la faculté."
        );
    }

    if (index === 1) {

        showPhone(
            "Station Bardo",
            "...",
            "Horaire du prochain métro inconnu."
        );
    }

    if (index === 2) {

        showPhone(
            "Station Bardo",
            "9 min",
            "Estimation communautaire."
        );

        slimPhone.visible = true;
    }

    if (index === 3) {

        showPhone(
            "Position actualisée",
            "6 min",
            "Partage GPS volontaire simulé."
        );

        slimPhone.visible = true;
    }

    if (index === 4) {

        showPhone(
            "Métro",
            "En approche",
            "Préparez-vous à monter dans le métro."
        );
    }

    if (index === 5) {

        rewardShown = false;

        if (contributionDecision === null) {

            showContributionChoice();

        } else {

            showPhone(
                contributed
                    ? "Contribution validée"
                    : "Trajet en cours",
                `${points} pts`,
                contributed
                    ? "Réduction café disponible."
                    : "Aucune contribution enregistrée."
            );
        }
    }

    if (index === 6) {

        showPhone(
            "Destination",
            "Faculté",
            "Dernière étape du trajet."
        );
    }

    updateDashboard();
    updateButtons();
}

// ==========================================
// 25. DEPLACEMENT DES PERSONNAGES
// ==========================================

function movePerson(character, x, z, time, walking) {

    const dx = x - character.group.position.x;

    const dz = z - character.group.position.z;

    if (Math.abs(dx) + Math.abs(dz) > 0.001) {

        character.group.rotation.y =
            Math.atan2(dx, dz);
    }

    character.group.position.x = x;

    character.group.position.z = z;

    const movement = walking
        ? Math.sin(time * 9) * 0.55
        : 0;

    character.leftLeg.rotation.x = movement;

    character.rightLeg.rotation.x = -movement;

    character.leftArm.rotation.x = -movement;

    character.rightArm.rotation.x = movement;

    character.group.position.y = walking
        ? 0.45 + Math.abs(Math.sin(time * 9)) * 0.035
        : 0.45;
}

function lerp(a, b, t) {

    return a + (b - a) * t;
}

// Deplacement avec vitesse uniforme

function walkPath(points, progressValue, time) {

    const t = THREE.MathUtils.clamp(
        progressValue,
        0,
        1
    );

    const lengths = [];

    let totalLength = 0;

    for (let i = 0; i < points.length - 1; i++) {

        const length = Math.hypot(
            points[i + 1][0] - points[i][0],
            points[i + 1][1] - points[i][1]
        );

        lengths.push(length);

        totalLength += length;
    }

    let distance = t * totalLength;

    let index = 0;

    while (
        index < lengths.length - 1 &&
        distance > lengths[index]
    ) {

        distance -= lengths[index];

        index++;
    }

    const local = lengths[index] > 0
        ? distance / lengths[index]
        : 0;

    const start = points[index];

    const end = points[index + 1];

    movePerson(
        slim,
        lerp(start[0], end[0], local),
        lerp(start[1], end[1], local),
        time,
        t > 0 && t < 1
    );

    if (t < 1) {

        slim.group.rotation.y = Math.atan2(
            end[0] - start[0],
            end[1] - start[1]
        );
    }
}

// ==========================================
// 26. ANIMATION DES SEPT SCENES
// ==========================================

function animateStory(index, p, time) {

    slim.group.visible = true;

    slimLabel.visible = true;

    slimPhone.visible = false;

    switch (index) {

        // SCENE 1 : DEPART

        case 0:

            walkPath(
                [
                    [-23, -6.5],
                    [-23, -4.5],
                    [-11, -4.5]
                ],
                p,
                time
            );

            tram.position.x = -25;

            break;

        // SCENE 2 : ATTENTE

        case 1:

            walkPath(
                [
                    [-11, -4.5],
                    [-11, 4.5],
                    [-11, 14],
                    [-5, 14]
                ],
                Math.min(p * 2, 1),
                time
            );

            tram.position.x = -25;

            break;

        // SCENE 3 : APPLICATION WSELNI

        case 2:

            movePerson(
                slim,
                -5, 14,
                time,
                false
            );

            tram.position.x = -25;

            slim.rightArm.rotation.x = -0.9;

            slimPhone.visible = true;

            break;

        // SCENE 4 : COMMUNAUTE

        case 3:

            movePerson(
                slim,
                -5, 14,
                time,
                false
            );

            tram.position.x = lerp(
                -25,
                -12,
                p
            );

            slim.rightArm.rotation.x = -0.9;

            slimPhone.visible = true;

            break;

        // SCENE 5 : METRO

        case 4:

            if (p < 0.25) {

                tram.position.x = lerp(
                    -12,
                    -5,
                    p / 0.25
                );

                movePerson(
                    slim,
                    -5, 14,
                    time,
                    false
                );

            } else if (p < 0.4) {

                tram.position.x = -5;

                walkPath(
                    [
                        [-5, 14],
                        [-5, 18]
                    ],
                    (p - 0.25) / 0.15,
                    time
                );

            } else if (p < 0.85) {

                slim.group.visible = false;

                slimLabel.visible = false;

                tram.position.x = lerp(
                    -5,
                    23,
                    (p - 0.4) / 0.45
                );

            } else {

                tram.position.x = 23;

                walkPath(
                    [
                        [23, 18],
                        [23, 14]
                    ],
                    (p - 0.85) / 0.15,
                    time
                );
            }

            break;

        // SCENE 6 : CONTRIBUTION ET RECOMPENSE

        case 5:

            tram.position.x = lerp(
                23,
                38,
                p
            );

            walkPath(
                [
                    [23, 14],
                    [20, 14],
                    [15, 14]
                ],
                Math.min(p * 2, 1),
                time
            );

            if (p > 0.5) {

                slim.rightArm.rotation.x = -0.8;

                slimPhone.visible = true;
            }

            if (
                p > 0.65 &&
                !rewardShown &&
                contributed
            ) {

                rewardShown = true;

                showPhone(
                    "Récompense Wselni",
                    `${points} pts`,
                    "Contribution validée. Réduction disponible au café partenaire."
                );
            }

            break;

        // SCENE 7 : ARRIVEE

        case 6:

            walkPath(
                [
                    [15, 14],
                    [20, 14],
                    [25, 14],
                    [25, 13]
                ],
                p,
                time
            );

            tram.position.x = 38;

            break;
    }

    slimLabel.position.set(
        slim.group.position.x,
        slim.group.position.y + 2.75,
        slim.group.position.z
    );
}

// ==========================================
// 27. CIRCULATION URBAINE
// ==========================================

function animateTraffic(time) {

    taxi.position.x =
        30 - ((time * 3) % 60);

    taxi.position.z = -1.5;

    taxi.rotation.y = Math.PI;

    bus.position.x =
        -30 + ((time * 2) % 60);

    bus.position.z = 1.5;
}

// ==========================================
// 28. CAMERA AUTOMATIQUE
// ==========================================

const followTarget = new THREE.Vector3();

const desiredCamera = new THREE.Vector3();

const cameraOffset = new THREE.Vector3(
    14, 12, 16
);

function followSlim(delta) {

    if (!autoCamera || !playing) return;

    const subject = slim.group.visible
        ? slim.group
        : tram;

    followTarget.copy(subject.position);

    followTarget.y = 1;

    const factor = 1 - Math.exp(-2 * delta);

    controls.target.lerp(
        followTarget,
        factor
    );

    desiredCamera.copy(
        followTarget
    ).add(cameraOffset);

    camera.position.lerp(
        desiredCamera,
        factor
    );
}

// ==========================================
// 29. BOUTONS DE CONTROLE
// ==========================================

const playButton =
    document.getElementById("play");

const pauseButton =
    document.getElementById("pause");

const restartButton =
    document.getElementById("restart");

function updateButtons() {

    playButton.disabled =
        playing || choicePending;

    pauseButton.disabled =
        !playing;

    previousButton.disabled =
        currentStep === 0;

    nextButton.disabled =
        currentStep === stories.length - 1;
}

playButton.addEventListener("click", () => {

    if (choicePending) return;

    if (finished) {

        resetExperience();
    }

    playing = true;

    updateButtons();
});

pauseButton.addEventListener("click", () => {

    playing = false;

    updateButtons();
});

restartButton.addEventListener("click", () => {

    resetExperience();

    playing = true;

    updateButtons();
});

// ==========================================
// 30. NAVIGATION ENTRE LES SCENES
// ==========================================

function goToStep(index) {

    if (
        index < 0 ||
        index >= stories.length
    ) return;

    playing = false;

    finished = false;

    currentStep = index;

    elapsed = 0;

    rewardShown = false;

    choicePending = false;

    simulationTime = stories
        .slice(0, index)
        .reduce(
            (sum, story) => sum + story.duration,
            0
        );

    updateStory(index);

    animateStory(
        index,
        0,
        simulationTime
    );

    animateTraffic(simulationTime);

    progressFill.style.width =
        (simulationTime / totalDuration * 100) + "%";

    updateButtons();
}

const previousButton = makeButton(
    navigation,
    "← Précédente",
    () => goToStep(currentStep - 1)
);

const nextButton = makeButton(
    navigation,
    "Suivante →",
    () => goToStep(currentStep + 1)
);

const cameraButton = makeButton(
    navigation,
    "Caméra : auto",
    () => {

        autoCamera = !autoCamera;

        cameraButton.textContent =
            autoCamera
                ? "Caméra : auto"
                : "Caméra : libre";
    }
);

makeButton(
    navigation,
    "Vue générale",
    () => {

        autoCamera = false;

        cameraButton.textContent =
            "Caméra : libre";

        camera.position.set(
            39, 34, 42
        );

        controls.target.set(
            0, 0, 0
        );

        controls.update();
    }
);

controls.addEventListener("start", () => {

    autoCamera = false;

    cameraButton.textContent =
        "Caméra : libre";
});

// ==========================================
// 31. REINITIALISATION
// ==========================================

function resetExperience() {

    currentStep = 0;

    elapsed = 0;

    simulationTime = 0;

    points = 90;

    contributed = false;

    contributionDecision = null;

    choicePending = false;

    playing = false;

    finished = false;

    rewardShown = false;

    autoCamera = true;

    cameraButton.textContent =
        "Caméra : auto";

    slim.group.visible = true;

    slimLabel.visible = true;

    slimPhone.visible = false;

    movePerson(
        slim,
        -23,
        -6.5,
        0,
        false
    );

    slim.group.rotation.y = 0;

    tram.position.set(
        -25, 0.5, 18
    );

    taxi.position.set(
        25, 0.3, -1.5
    );

    bus.position.set(
        -25, 0.3, 1.5
    );

    camera.position.set(
        39, 34, 42
    );

    controls.target.set(
        0, 0, 0
    );

    controls.update();

    progressFill.style.width = "0%";

    choicePanel.replaceChildren();

    updateStory(0);

    animateStory(0, 0, 0);

    updateDashboard();

    updateButtons();
}

// ==========================================
// 32. REDIMENSIONNEMENT
// ==========================================

function resizeScene() {

    const width = container.clientWidth;

    const height = container.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.addEventListener(
    "resize",
    resizeScene
);

if (typeof ResizeObserver !== "undefined") {

    const resizeObserver = new ResizeObserver(
        resizeScene
    );

    resizeObserver.observe(container);
}

// ==========================================
// 33. BOUCLE PRINCIPALE
// ==========================================

let previousTime = performance.now();

function animate(now) {

    requestAnimationFrame(animate);

    const delta = Math.min(
        Math.max(
            (now - previousTime) / 1000,
            0
        ),
        0.1
    );

    previousTime = now;

    if (
        playing &&
        !finished &&
        !choicePending
    ) {

        simulationTime += delta;

        elapsed += delta;

        const duration =
            stories[currentStep].duration;

        const progressValue = Math.min(
            elapsed / duration,
            1
        );

        animateStory(
            currentStep,
            progressValue,
            simulationTime
        );

        animateTraffic(simulationTime);

        let completedDuration = 0;

        for (let i = 0; i < currentStep; i++) {

            completedDuration +=
                stories[i].duration;
        }

        const percentage = Math.min(
            (
                (completedDuration + elapsed)
                / totalDuration
            ) * 100,
            100
        );

        progressFill.style.width =
            percentage + "%";

        if (elapsed >= duration) {

            if (
                currentStep < stories.length - 1
            ) {

                currentStep++;

                elapsed = 0;

                updateStory(currentStep);

                animateStory(
                    currentStep,
                    0,
                    simulationTime
                );

            } else {

                finished = true;

                playing = false;

                progressFill.style.width = "100%";

                showFinalSummary();

                updateButtons();
            }
        }
    }

    animateSlimSpeech(now);
    followSlim(delta);

    controls.update();

    renderer.render(
        scene,
        camera
    );
}

// ==========================================
// 34. LANCEMENT DE L'EXPERIENCE
// ==========================================

resetExperience();

resizeScene();

requestAnimationFrame(animate);

console.log("==============================");

console.log("WSELNI - EXPERIENCE INTERACTIVE");

console.log("Ville tunisienne V7 chargee");

console.log("Sept scenes disponibles");

console.log("Camera automatique disponible");

console.log("Navigation interactive disponible");

console.log("Systeme de points disponible");

console.log("Contribution communautaire disponible");

console.log("Bilan final disponible");

console.log("==============================");