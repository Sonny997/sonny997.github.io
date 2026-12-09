// The room and everything in it: the desk from the main page, grown into a whole office.
import { THREE } from './three.js';
import { ROOM, ROADMAP, byId } from './config.js';
import { std, rbox, add, rod, rng, TAU } from './util.js';
import {
    plankTexture, skyTexture, screenTexture, laptopTexture, keyboardTexture, corkTexture,
    diplomaTexture, notebookTexture, posterTexture, rugTexture, whiteboardTexture, calendarTexture,
} from './textures.js';

const C = {
    wall: 0xe1e7f0, side: 0xd7dfea, trim: 0xf5f7fa, ceiling: 0xeef2f8,
    desk: 0xbc8a60, deskDark: 0x8b6142, metal: 0x3c4352, frame: 0x252a35,
    shelf: 0xece5d8, shelfBack: 0xdcd3c3, pot: 0xe9b9a4, leaf: 0x8fc09c,
    mug: 0xf1c3ae, gold: 0xe3b54b, white: 0xf2f4f8, teal: 0x2c6b70, chair: 0x4f7f84,
};
const BOOKS = [0xf2b8b5, 0xb6d4e8, 0xc5e1c0, 0xf4dd9c, 0xd5c3ea, 0xf6c9a8, 0xa9c7c9, 0xe8a9a3, 0xc9d3e6];
const TOP = 0.785;  // desk surface

export function buildRoom({ world, register }) {
    const lights = {};
    const group = (def, pos = [0, 0, 0], rotY = 0) => {
        const g = new THREE.Group();
        g.position.set(...pos);
        g.rotation.y = rotY;
        if (def) register(byId[def], g); else world.add(g);
        return g;
    };

    /* ---------- shell: floor, walls, ceiling ---------- */
    const zMid = (ROOM.back + ROOM.front) / 2;
    const floorTex = plankTexture();
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(3, 5);
    const floor = add(world, new THREE.PlaneGeometry(ROOM.half * 2, ROOM.depth), std(0xffffff, { map: floorTex, roughness: 0.7 }),
        [0, 0, zMid], { cast: false });
    floor.rotation.x = -Math.PI / 2;
    add(world, new THREE.PlaneGeometry(ROOM.half * 2, ROOM.height), std(C.wall), [0, ROOM.height / 2, ROOM.back], { cast: false });
    for (const s of [-1, 1]) {
        const wall = add(world, new THREE.PlaneGeometry(ROOM.depth, ROOM.height), std(C.side), [s * ROOM.half, ROOM.height / 2, zMid], { cast: false });
        wall.rotation.y = -s * Math.PI / 2;
        add(world, new THREE.BoxGeometry(0.02, 0.09, ROOM.depth), std(C.trim), [s * (ROOM.half - 0.01), 0.045, zMid], { cast: false });
    }
    add(world, new THREE.BoxGeometry(ROOM.half * 2, 0.09, 0.02), std(C.trim), [0, 0.045, ROOM.back + 0.01], { cast: false });
    lights.ceiling = new THREE.MeshBasicMaterial({ color: C.ceiling });
    const ceiling = add(world, new THREE.PlaneGeometry(ROOM.half * 2, ROOM.depth), lights.ceiling, [0, ROOM.height, zMid], { cast: false, receive: false });
    ceiling.rotation.x = Math.PI / 2;
    lights.panel = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const disc = add(world, new THREE.CircleGeometry(0.34, 40), lights.panel, [0.2, ROOM.height - 0.005, -1.3], { cast: false, receive: false });
    disc.rotation.x = Math.PI / 2;

    /* ---------- window (sky follows Seoul time) ---------- */
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture('day'), toneMapped: false });
    add(world, new THREE.PlaneGeometry(1.25, 1.0), skyMat, [-1.55, 1.85, ROOM.back + 0.004], { cast: false, receive: false });
    const wf = std(C.white, { roughness: 0.6 });
    for (const [w, h, x, y] of [[1.37, 0.06, -1.55, 2.37], [1.37, 0.06, -1.55, 1.33], [0.06, 1.1, -2.21, 1.85], [0.06, 1.1, -0.89, 1.85], [0.035, 1.0, -1.55, 1.85], [1.25, 0.035, -1.55, 1.85]]) {
        add(world, new THREE.BoxGeometry(w, h, 0.05), wf, [x, y, ROOM.back + 0.03]);
    }
    add(world, new THREE.BoxGeometry(1.5, 0.04, 0.16), wf, [-1.55, 1.28, ROOM.back + 0.08]);

    /* ---------- desk ---------- */
    const deskMat = std(C.desk, { roughness: 0.55 });
    add(world, rbox(2.3, 0.05, 0.85, 0.012), deskMat, [0, TOP - 0.025, -2.55]);
    const legMat = std(C.deskDark);
    for (const [x, z] of [[-1.08, -2.18], [1.08, -2.18], [-1.08, -2.92], [1.08, -2.92]]) {
        add(world, new THREE.BoxGeometry(0.05, TOP - 0.05, 0.05), legMat, [x, (TOP - 0.05) / 2, z]);
    }
    // drawer unit under the right end
    add(world, rbox(0.42, 0.55, 0.62, 0.012), std(0xf2f4f8), [0.78, 0.3, -2.6]);
    for (const y of [0.42, 0.22]) add(world, new THREE.BoxGeometry(0.16, 0.018, 0.01), std(C.metal), [0.78, y, -2.285]);

    /* ---------- monitor (CV) ---------- */
    const monitor = group('cv');
    const metal = std(C.metal, { roughness: 0.45, metalness: 0.3 });
    add(monitor, new THREE.BoxGeometry(0.3, 0.015, 0.2), metal, [0.25, TOP + 0.008, -2.78]);
    add(monitor, new THREE.BoxGeometry(0.05, 0.36, 0.035), metal, [0.25, TOP + 0.19, -2.84]);
    add(monitor, rbox(1.0, 0.6, 0.04, 0.01), std(C.frame, { roughness: 0.4 }), [0.25, 1.24, -2.8]);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTexture(), emissiveIntensity: 0.95, roughness: 0.35 });
    add(monitor, new THREE.PlaneGeometry(0.94, 0.54), screenMat, [0.25, 1.24, -2.779], { cast: false });

    // keyboard, mouse and pen
    const keys = std(0xffffff, { map: keyboardTexture(), roughness: 0.6 });
    add(world, new THREE.BoxGeometry(0.55, 0.02, 0.18), [std(0xe4e8ef), std(0xe4e8ef), keys, std(0xe4e8ef), std(0xe4e8ef), std(0xe4e8ef)], [0.25, TOP + 0.01, -2.36]);
    add(world, rbox(0.065, 0.025, 0.11, 0.012), std(0xeef0f4, { roughness: 0.5 }), [0.74, TOP + 0.013, -2.36]);
    const pen = add(world, new THREE.CylinderGeometry(0.006, 0.006, 0.15, 10), std(C.teal), [-0.08, TOP + 0.006, -2.2]);
    pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5;

    /* ---------- laptop (Contact) ---------- */
    const laptop = group('contact', [-0.5, TOP, -2.5], 0.25);
    const lapMat = std(0xc9ced8, { roughness: 0.4, metalness: 0.25 });
    add(laptop, rbox(0.36, 0.015, 0.25, 0.006), lapMat, [0, 0.008, 0]);
    add(laptop, new THREE.BoxGeometry(0.32, 0.002, 0.12), std(0x2b303b, { roughness: 0.6 }), [0, 0.016, -0.04]);
    const lid = new THREE.Group();
    lid.position.set(0, 0.015, -0.122);
    lid.rotation.x = -0.32;
    laptop.add(lid);
    add(lid, rbox(0.36, 0.235, 0.01, 0.006), lapMat, [0, 0.117, 0]);
    const lapScreen = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: laptopTexture(), emissiveIntensity: 0.9, roughness: 0.35 });
    add(lid, new THREE.PlaneGeometry(0.33, 0.205), lapScreen, [0, 0.12, 0.0056], { cast: false });

    /* ---------- head camera (About) ---------- */
    const ego = group('about', [-1.0, TOP, -2.3], 0.55);
    ego.scale.setScalar(1.3);
    const band = add(ego, new THREE.TorusGeometry(0.085, 0.012, 12, 44), std(0x3a3f4b, { roughness: 0.9 }));
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.012, 0.05);
    add(ego, rbox(0.088, 0.066, 0.05, 0.008), std(0x2e3440, { roughness: 0.5 }), [0, 0.056, -0.04]);
    const lens = add(ego, new THREE.CylinderGeometry(0.023, 0.023, 0.022, 28), std(0x12161d, { roughness: 0.25, metalness: 0.4 }), [0, 0.058, -0.074]);
    lens.rotation.x = Math.PI / 2;
    const glass = add(ego, new THREE.CylinderGeometry(0.016, 0.016, 0.004, 28), std(0x5b7fa6, { roughness: 0.08, metalness: 0.6 }), [0, 0.058, -0.086]);
    glass.rotation.x = Math.PI / 2;
    lights.tally = new THREE.MeshStandardMaterial({ color: 0xff4d4d, emissive: 0xff2a2a, emissiveIntensity: 1.4 });
    add(ego, new THREE.SphereGeometry(0.006, 12, 12), lights.tally, [0.03, 0.08, -0.066], { cast: false });

    /* ---------- ring box, left open between the head camera and the laptop (decoration only) ---------- */
    const ringBox = group(null, [-0.74, TOP, -2.2], 0.45);
    ringBox.scale.setScalar(1.4);
    const velvet = std(0x7d2342, { roughness: 0.95 });
    const satin = std(0xf4ecdd, { roughness: 0.55 });
    const RB = { w: 0.085, h: 0.042, d: 0.075 };
    add(ringBox, rbox(RB.w, RB.h, RB.d, 0.01), velvet, [0, RB.h / 2, 0]);
    for (const s of [-1, 1]) {  // two satin rolls; the ring stands in the slit between them
        const roll = add(ringBox, new THREE.CylinderGeometry(0.017, 0.017, RB.w - 0.014, 20), satin, [0, RB.h - 0.007, s * 0.0175], { cast: false });
        roll.rotation.z = Math.PI / 2;
    }
    const ringLid = new THREE.Group();  // hinged at the back edge, opened past upright
    ringLid.position.set(0, RB.h, -RB.d / 2);
    ringLid.rotation.x = -1.85;
    ringBox.add(ringLid);
    add(ringLid, rbox(RB.w, 0.022, RB.d, 0.01), velvet, [0, 0.011, RB.d / 2]);
    add(ringLid, new THREE.BoxGeometry(RB.w - 0.014, 0.002, RB.d - 0.014), satin, [0, -0.001, RB.d / 2], { cast: false });
    const ringGold = std(0xe8c35c, { roughness: 0.25, metalness: 0.45, emissive: 0x3a2a08, emissiveIntensity: 0.4 });
    const ringY = RB.h + 0.004;
    add(ringBox, new THREE.TorusGeometry(0.016, 0.0032, 12, 40), ringGold, [0, ringY, 0]);
    add(ringBox, new THREE.CylinderGeometry(0.0055, 0.004, 0.006, 12), ringGold, [0, ringY + 0.0185, 0]);
    const gem = add(ringBox, new THREE.OctahedronGeometry(0.0075, 0),
        new THREE.MeshStandardMaterial({ color: 0xeef8ff, emissive: 0xa8dcff, emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.2, flatShading: true }),
        [0, ringY + 0.027, 0], { cast: false });
    gem.scale.y = 1.25;

    /* ---------- lamp ---------- */
    const lampMat = std(C.teal, { roughness: 0.5 });
    add(world, new THREE.CylinderGeometry(0.075, 0.085, 0.02, 28), lampMat, [-1.0, TOP + 0.01, -2.82]);
    rod(world, new THREE.Vector3(-1.0, TOP + 0.02, -2.82), new THREE.Vector3(-0.98, TOP + 0.42, -2.9), 0.012, lampMat);
    rod(world, new THREE.Vector3(-0.98, TOP + 0.42, -2.9), new THREE.Vector3(-0.92, TOP + 0.56, -2.62), 0.012, lampMat);
    const shade = add(world, new THREE.ConeGeometry(0.1, 0.14, 28, 1, true), new THREE.MeshStandardMaterial({ color: C.teal, roughness: 0.5, side: THREE.DoubleSide }), [-0.91, TOP + 0.53, -2.58]);
    shade.rotation.x = 0.55;
    const bulb = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc977, emissiveIntensity: 0.2 });
    add(world, new THREE.SphereGeometry(0.032, 16, 16), bulb, [-0.91, TOP + 0.49, -2.56], { cast: false });
    const lampLight = new THREE.PointLight(0xffc27a, 0, 3.5, 2);
    lampLight.position.set(-0.9, TOP + 0.44, -2.52);
    world.add(lampLight);
    lights.lamp = { light: lampLight, bulb };

    /* ---------- mug, plant ---------- */
    add(world, new THREE.CylinderGeometry(0.042, 0.038, 0.1, 28), std(C.mug), [1.0, TOP + 0.05, -2.62]);
    add(world, new THREE.CylinderGeometry(0.038, 0.038, 0.004, 28), std(0x5a3a26, { roughness: 0.3 }), [1.0, TOP + 0.092, -2.62], { cast: false });
    const handle = add(world, new THREE.TorusGeometry(0.028, 0.008, 10, 24), std(C.mug), [1.044, TOP + 0.052, -2.62]);
    handle.rotation.y = 0;
    add(world, new THREE.CylinderGeometry(0.075, 0.058, 0.13, 28), std(C.pot), [1.0, TOP + 0.065, -2.88]);
    const leafMat = std(C.leaf, { roughness: 0.7 });
    const lr = rng(21);
    for (let i = 0; i < 10; i++) {
        const leaf = add(world, new THREE.SphereGeometry(1, 10, 8), leafMat);
        const a = (i / 10) * TAU;
        leaf.scale.set(0.03, 0.11 + lr() * 0.05, 0.017);
        leaf.position.set(1.0 + Math.cos(a) * 0.045, TOP + 0.21 + lr() * 0.05, -2.88 + Math.sin(a) * 0.045);
        leaf.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
    }

    /* ---------- notebook (Blog): shows the newest post ---------- */
    const note = group('blog', [1.0, TOP, -2.24], -0.3);
    note.scale.setScalar(1.25);
    add(note, rbox(0.275, 0.006, 0.19, 0.003), std(0xa9c7c9, { roughness: 0.7 }), [0, 0.003, 0]);
    add(note, new THREE.BoxGeometry(0.262, 0.008, 0.178), std(0xf4efe4, { roughness: 0.9 }), [0, 0.01, 0]);
    const pagesMat = std(0xffffff, { map: notebookTexture(null), roughness: 0.9 });
    const pages = add(note, new THREE.PlaneGeometry(0.262, 0.178), pagesMat, [0, 0.0145, 0], { cast: false });
    pages.rotation.x = -Math.PI / 2;
    const spine = add(note, new THREE.CylinderGeometry(0.004, 0.004, 0.18, 10), std(C.metal), [0, 0.016, 0]);
    spine.rotation.x = Math.PI / 2;

    /* ---------- cork board and wall calendar (News) ---------- */
    const board = group('news');
    add(board, rbox(1.12, 0.78, 0.035, 0.008), std(0x9e7f60, { roughness: 0.7 }), [1.7, 1.82, ROOM.back + 0.02]);
    const corkMat = std(0xffffff, { map: corkTexture(), roughness: 0.9 });
    add(board, new THREE.PlaneGeometry(1.05, 0.71), corkMat, [1.7, 1.82, ROOM.back + 0.0385], { cast: false });
    // the calendar hangs on a nail to the right; scene.js redraws it with today's date and the latest news
    add(board, rbox(0.42, 0.59, 0.012, 0.004), std(0xe9e6de, { roughness: 0.8 }), [2.6, 1.9, ROOM.back + 0.008]);
    const calMat = std(0xffffff, { map: calendarTexture(null, null), roughness: 0.75 });
    add(board, new THREE.PlaneGeometry(0.4, 0.5625), calMat, [2.6, 1.9, ROOM.back + 0.0145], { cast: false });
    add(board, new THREE.CylinderGeometry(0.008, 0.008, 0.03, 10), std(C.metal), [2.6, 2.2, ROOM.back + 0.015]).rotation.x = Math.PI / 2;

    /* ---------- whiteboard above the monitor (Research) ---------- */
    const wb = group('research', [0.15, 2.04, ROOM.back]);
    add(wb, rbox(1.46, 0.86, 0.03, 0.01), std(0xc5ccd6, { roughness: 0.4, metalness: 0.3 }), [0, 0, 0.016]);
    add(wb, new THREE.PlaneGeometry(1.4, 0.8), std(0xffffff, { map: whiteboardTexture(ROADMAP), roughness: 0.3 }), [0, 0, 0.0325], { cast: false });
    add(wb, rbox(0.9, 0.025, 0.06, 0.006), std(0xc5ccd6, { roughness: 0.4, metalness: 0.3 }), [0, -0.44, 0.045]);
    [[-0.3, C.teal], [-0.18, 0xd6453a], [-0.06, 0x2a4f86]].forEach(([x, col]) => {
        const pen = add(wb, new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10), std(col, { roughness: 0.5 }), [x, -0.418, 0.05]);
        pen.rotation.z = Math.PI / 2;
    });
    add(wb, rbox(0.1, 0.03, 0.045, 0.006), std(0x3c4352, { roughness: 0.8 }), [0.2, -0.413, 0.047]);  // eraser

    /* ---------- bookshelf (Publications) on the left wall ---------- */
    const shelf = group('publications', [-2.83, 0, -1.3], Math.PI / 2);
    const sm = std(C.shelf, { roughness: 0.7 });
    const SW = 1.2, SH = 1.85, SD = 0.34;
    add(shelf, new THREE.BoxGeometry(0.03, SH, SD), sm, [-SW / 2, SH / 2, 0]);
    add(shelf, new THREE.BoxGeometry(0.03, SH, SD), sm, [SW / 2, SH / 2, 0]);
    add(shelf, new THREE.BoxGeometry(SW + 0.03, 0.03, SD), sm, [0, SH, 0]);
    add(shelf, new THREE.BoxGeometry(SW, 0.03, SD), sm, [0, 0.05, 0]);
    add(shelf, new THREE.BoxGeometry(SW, SH, 0.015), std(C.shelfBack), [0, SH / 2, -SD / 2 + 0.008]);
    const br = rng(42);
    for (const [i, y] of [0.065, 0.52, 0.98, 1.44].entries()) {
        if (i > 0) add(shelf, new THREE.BoxGeometry(SW, 0.025, SD), sm, [0, y, 0]);
        let x = -SW / 2 + 0.03;
        const end = SW / 2 - 0.03;
        while (x < end - 0.05) {
            if (br() < 0.08) { x += 0.06 + br() * 0.08; continue; }
            const bw = 0.028 + br() * 0.034, bh = 0.24 + br() * 0.14, bd = 0.2 + br() * 0.07;
            if (x + bw > end) break;
            add(shelf, new THREE.BoxGeometry(bw, bh, bd), std(BOOKS[Math.floor(br() * BOOKS.length)], { roughness: 0.75 }), [x + bw / 2, y + 0.0125 + bh / 2, 0.02]);
            x += bw + 0.003;
        }
    }

    /* ---------- trophy (Awards) and globe (Travel) on top of the shelf ---------- */
    const trophy = group('awards', [-2.8, SH + 0.015, -0.92]);
    const goldMat = std(C.gold, { roughness: 0.3, metalness: 0.45 });
    add(trophy, new THREE.BoxGeometry(0.14, 0.05, 0.14), std(C.metal, { roughness: 0.5 }), [0, 0.025, 0]);
    add(trophy, new THREE.CylinderGeometry(0.013, 0.024, 0.1, 20), goldMat, [0, 0.1, 0]);
    add(trophy, new THREE.CylinderGeometry(0.07, 0.033, 0.12, 28), goldMat, [0, 0.21, 0]);
    for (const s of [-1, 1]) {
        const ring = add(trophy, new THREE.TorusGeometry(0.028, 0.007, 10, 24), goldMat, [0, 0.22, s * 0.073]);
        ring.rotation.y = Math.PI / 2;
    }
    const globeTex = (() => {
        const r = rng(77);
        const cv = document.createElement('canvas');
        cv.width = 512; cv.height = 256;
        const c = cv.getContext('2d');
        c.fillStyle = '#a9cfe8'; c.fillRect(0, 0, 512, 256);
        c.fillStyle = '#bfe0b4';
        for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(r() * 512, 34 + r() * 188, 14 + r() * 46, 8 + r() * 26, r() * Math.PI, 0, TAU); c.fill(); }
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.5;
        for (let y = 1; y < 6; y++) { c.beginPath(); c.moveTo(0, y * 256 / 6); c.lineTo(512, y * 256 / 6); c.stroke(); }
        for (let x = 0; x < 12; x++) { c.beginPath(); c.moveTo(x * 512 / 12, 0); c.lineTo(x * 512 / 12, 256); c.stroke(); }
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    })();
    const globe = group('travel', [-2.8, SH + 0.015, -1.72]);
    const standMat = std(C.metal, { roughness: 0.5 });
    add(globe, new THREE.CylinderGeometry(0.065, 0.075, 0.02, 28), standMat, [0, 0.01, 0]);
    add(globe, new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10), standMat, [0, 0.06, 0]);
    const ball = add(globe, new THREE.SphereGeometry(0.11, 36, 24), std(0xffffff, { map: globeTex, roughness: 0.6 }), [0, 0.22, 0]);
    ball.rotation.z = 0.41;
    const gring = add(globe, new THREE.TorusGeometry(0.126, 0.005, 8, 48), standMat, [0, 0.22, 0]);
    gring.rotation.y = Math.PI / 2;

    /* ---------- right wall: diploma (Experience) and a first-person print ---------- */
    const diploma = group('experience', [ROOM.half - 0.015, 1.7, -1.65], -Math.PI / 2);
    add(diploma, rbox(0.72, 0.53, 0.03, 0.006), std(0x2f3442, { roughness: 0.5 }), [0, 0, 0]);
    add(diploma, new THREE.PlaneGeometry(0.64, 0.45), std(0xffffff, { map: diplomaTexture('Kyung Hee University'), roughness: 0.9 }), [0, 0, 0.0165], { cast: false });
    const print = group(null, [ROOM.half - 0.015, 1.6, -0.25], -Math.PI / 2);
    add(print, rbox(0.66, 0.86, 0.03, 0.006), std(0xf5f7fa, { roughness: 0.6 }), [0, 0, 0]);
    add(print, new THREE.PlaneGeometry(0.6, 0.8), std(0xffffff, { map: posterTexture(), roughness: 0.85 }), [0, 0, 0.0165], { cast: false });

    /* ---------- chair and rug ---------- */
    const rug = add(world, new THREE.CylinderGeometry(1.05, 1.05, 0.008, 64), std(0xffffff, { map: rugTexture(), roughness: 0.95 }), [0.25, 0.004, -1.45], { cast: false });
    rug.rotation.y = 0.3;
    const chairMat = std(C.chair, { roughness: 0.6 });
    const chair = group(null, [0.22, 0, -1.78], 0.12);
    add(chair, rbox(0.5, 0.07, 0.48, 0.03), chairMat, [0, 0.48, 0]);
    add(chair, rbox(0.48, 0.52, 0.06, 0.03), chairMat, [0, 0.8, 0.22]);
    add(chair, new THREE.CylinderGeometry(0.025, 0.025, 0.34, 12), std(C.metal), [0, 0.27, 0]);
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        const leg = add(chair, new THREE.BoxGeometry(0.3, 0.025, 0.04), std(C.metal), [Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15]);
        leg.rotation.y = -a;
        add(chair, new THREE.SphereGeometry(0.025, 10, 8), std(0x1e2430), [Math.cos(a) * 0.29, 0.025, Math.sin(a) * 0.29]);
    }

    /* ---------- a small tripod camera in the corner: the room is a video lab after all ---------- */
    const tripod = group(null, [2.45, 0, -2.55], -0.6);
    for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU;
        rod(tripod, new THREE.Vector3(Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28), new THREE.Vector3(0, 1.15, 0), 0.012, std(C.metal));
    }
    add(tripod, rbox(0.2, 0.13, 0.12, 0.015), std(0x2e3440, { roughness: 0.5 }), [0, 1.24, 0]);
    const tLens = add(tripod, new THREE.CylinderGeometry(0.045, 0.05, 0.08, 28), std(0x12161d, { roughness: 0.25, metalness: 0.4 }), [0, 1.24, 0.09]);
    tLens.rotation.x = Math.PI / 2;
    add(tripod, new THREE.SphereGeometry(0.009, 10, 10), lights.tally, [0.07, 1.29, 0.061], { cast: false });

    return { skyMat, pagesMat, corkMat, calMat, ball, lights };
}

export { skyTexture, notebookTexture, corkTexture, calendarTexture };
