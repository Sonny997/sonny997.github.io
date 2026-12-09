// Renderer, lights, pointer interaction, camera and the frame loop.
// (Camera framing and marker layout adapted from walk-in-homepage by Jongseo Lee, MIT; see ../LICENSE.)
import { THREE } from './three.js';
import { OVERVIEW, KEEP_IN_VIEW, CAMERA_BOUNDS, reduceMotion, canHover } from './config.js';
import { UP, setMaxAnisotropy } from './util.js';
import { onDaylight } from './clock.js';
import { buildRoom, skyTexture, notebookTexture, corkTexture, calendarTexture } from './room.js';
import { state, view, markers, measureLabels, openPanel, openLink, closePanel, canvas, panel } from './ui.js';
import { look, gazeHot } from './hud.js';
import { content } from './content.js';

async function fontsReady() {
    if (!document.fonts) return;
    const loads = ['800 64px Manrope', '700 28px Manrope', '600 28px Manrope', '700 64px Caveat', '500 44px Caveat'].map((f) => document.fonts.load(f));
    await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]);
}

export async function initScene() {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

    await fontsReady();

    const scene = new THREE.Scene();
    const world = new THREE.Group();
    scene.add(world);
    const camera = new THREE.PerspectiveCamera(OVERVIEW.fov, innerWidth / innerHeight, 0.1, 100);

    /* ---------- lights ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd9ccb6, 2.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-3.5, 7, 5);
    sun.target.position.set(0, 0.6, -1.8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 4;
    scene.add(sun, sun.target);

    /* ---------- registry of interactive objects ---------- */
    const entries = new Map();
    function register(def, group) {
        const entry = { def, group };
        group.userData.entry = entry;
        entries.set(def.id, entry);
        world.add(group);
        return entry;
    }

    const room = buildRoom({ world, register });
    const { skyMat, pagesMat, corkMat, calMat, ball, lights } = room;

    /* ---------- content on objects: newest post on the notebook, newest news on the board and calendar ---------- */
    const cal = { now: null, latest: null };
    const drawCalendar = () => { calMat.map?.dispose(); calMat.map = calendarTexture(cal.now, cal.latest); calMat.needsUpdate = true; };
    // content.js may finish before the room is built, so apply what is already loaded and listen for more
    const applyContent = ({ posts, news }) => {
        if (posts[0]) { pagesMat.map?.dispose(); pagesMat.map = notebookTexture(posts[0]); pagesMat.needsUpdate = true; }
        if (news[0]) {
            corkMat.map?.dispose(); corkMat.map = corkTexture(news[0].date); corkMat.needsUpdate = true;
            cal.latest = news[0];
            drawCalendar();
        }
    };
    document.addEventListener('content-ready', (e) => applyContent(e.detail));
    if (content.loaded) applyContent(content);

    /* ---------- time of day ---------- */
    // Night is a late study session: the room goes dim and cool and the desk lamp takes over.
    const LIGHTING = {
        day:   { hemi: 2.0,  sky: 0xffffff, ground: 0xd9ccb6, sun: 2.3,  tint: 0xffffff, lamp: 0,    ceiling: 0xeef2f8, panel: 0xffffff },
        dawn:  { hemi: 1.8,  sky: 0xffffff, ground: 0xd9ccb6, sun: 2.0,  tint: 0xffe6d2, lamp: 0.35, ceiling: 0xebe8ea, panel: 0xfff3e2 },
        dusk:  { hemi: 1.7,  sky: 0xffffff, ground: 0xd9ccb6, sun: 1.9,  tint: 0xffdcc0, lamp: 0.7,  ceiling: 0xe6e0e2, panel: 0xffecd6 },
        night: { hemi: 1.05, sky: 0xa9b9ee, ground: 0x4a4460, sun: 0.3,  tint: 0xb9c8ff, lamp: 2.8,  ceiling: 0x2b3450, panel: 0x46507a },
    };
    onDaylight(({ phase, now }) => {
        if (cal.now?.day !== now.day) { cal.now = now; drawCalendar(); }  // a new day in Seoul
        skyMat.map?.dispose();
        skyMat.map = skyTexture(phase);
        skyMat.needsUpdate = true;
        const L = LIGHTING[phase];
        hemi.intensity = L.hemi;
        hemi.color.set(L.sky);
        hemi.groundColor.set(L.ground);
        sun.intensity = L.sun;
        sun.color.set(L.tint);
        lights.lamp.light.intensity = L.lamp;
        lights.lamp.bulb.emissiveIntensity = L.lamp > 0 ? 2.5 : 0.15;
        lights.ceiling.color.set(L.ceiling);
        lights.panel.color.set(L.panel);
    });

    /* =====================================================
       Interaction
       ===================================================== */

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointer = { nx: 0, ny: 0, sx: 0, sy: 0, cx: 0, cy: 0, over: false };
    let drag = null;
    let hover3D = null, hoverUI = null, glowing = null;
    let needsPick = false;

    function pickAt(x, y) {
        ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObject(world, true)[0];
        let o = hit?.object;
        while (o && !o.userData.entry) o = o.parent;
        return o ? o.userData.entry : null;
    }

    function setGlow(entry, on) {
        if (!entry) return;
        entry.group.traverse((o) => {
            if (!o.isMesh) return;
            for (const m of [].concat(o.material)) {
                if (!m.emissive) continue;
                if (m.userData.e0 === undefined) { m.userData.e0 = m.emissive.getHex(); m.userData.i0 = m.emissiveIntensity; }
                if (m.emissiveMap) { m.emissiveIntensity = on ? m.userData.i0 * 1.3 : m.userData.i0; continue; }
                if (on) { m.emissive.setHex(0x2c6b70); m.emissiveIntensity = 0.42; }
                else { m.emissive.setHex(m.userData.e0); m.emissiveIntensity = m.userData.i0; }
            }
        });
    }

    function refreshHover() {
        let entry = hoverUI ? entries.get(hoverUI) : hover3D;
        if (entry && entry.def.id === state.current?.id) entry = null;  // already in focus
        if (entry !== glowing) {
            setGlow(glowing, false);
            setGlow(entry, true);
            glowing = entry;
            markers.forEach((m) => m.el.classList.toggle('is-hover', entry?.def.id === m.def.id));
            if (state.inside) look(entry?.def || null);
        }
        canvas.classList.toggle('hovering', !!hover3D && hover3D.def.id !== state.current?.id);
        gazeHot(!!hover3D);
    }

    view.hover = (id) => { hoverUI = id; refreshHover(); };

    addEventListener('pointermove', (e) => {
        pointer.nx = (e.clientX / innerWidth) * 2 - 1;
        pointer.ny = -(e.clientY / innerHeight) * 2 + 1;
        pointer.cx = e.clientX;
        pointer.cy = e.clientY;
        pointer.over = e.target === canvas;
        needsPick = true;
        if (drag) {
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (Math.hypot(dx, dy) > 5) drag.moved = true;
            if (drag.moved && !state.current) {
                const [lo, hi] = cam.fit.look ? [-1.3, 0.6] : [-0.6, 0.6];
                cam.yawGoal = THREE.MathUtils.clamp(drag.yaw - dx * 0.004, lo, hi);
                cam.pitchGoal = THREE.MathUtils.clamp(drag.pitch - dy * 0.003, -0.2, 0.14);
                canvas.classList.add('dragging');
            }
        }
    });
    canvas.addEventListener('pointerdown', (e) => {
        dragged = false;
        drag = { x: e.clientX, y: e.clientY, yaw: cam.yawGoal, pitch: cam.pitchGoal, moved: false };
    });
    let dragged = false;
    const endDrag = () => {
        if (!drag) return;
        dragged = drag.moved;
        drag = null;
        canvas.classList.remove('dragging');
    };
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);
    // Taps are handled on `click`, so a follow-up click after a touch can't land on new UI.
    canvas.addEventListener('click', (e) => {
        if (dragged) { dragged = false; return; }
        if (!state.inside) return;
        const entry = pickAt(e.clientX, e.clientY);
        const kind = entry?.def.kind;
        if (kind === 'panel') {
            if (state.current?.id === entry.def.id) return;
            openPanel(entry.def.id);
        } else if (kind === 'link') {
            openLink(entry.def);
        } else if (!kind && state.current) {
            closePanel();
        }
    });
    canvas.addEventListener('pointerleave', () => { pointer.over = false; hover3D = null; refreshHover(); });

    /* ---------- camera ---------- */

    const cam = {
        pos: new THREE.Vector3(), target: new THREE.Vector3(),
        goalPos: new THREE.Vector3(), goalTarget: new THREE.Vector3(),
        ox: 0, oy: 0, goalOx: 0, goalOy: 0,
        yaw: 0, pitch: 0, yawGoal: 0, pitchGoal: 0,
        region: null, fit: null,
    };

    function remeasure() {
        cam.region = measureRegion();
        if (!state.current) cam.fit = fitOverview(cam.region);
        measureViewfinder();
    }

    // In the lobby the room is seen through the camera's screen, so centre the shot on it
    // (on phones the screen sits near the top of a scrolling column).
    const viewfinder = document.querySelector('#lobby .viewfinder');
    let vf = null;
    function measureViewfinder() {
        const r = viewfinder?.getBoundingClientRect();
        vf = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    }

    function measureRegion() {
        const W = innerWidth, H = innerHeight;
        if (W <= 820) return { left: 0, right: W, top: 52, bottom: H - (state.current ? panel.offsetHeight : 62) };
        return { left: 0, right: W - (state.current ? panel.offsetWidth + 12 : 0), top: 64, bottom: H - 72 };
    }

    const fitCam = new THREE.PerspectiveCamera();
    function fitOverview(R) {
        fitCam.fov = camera.fov;
        fitCam.aspect = camera.aspect;
        fitCam.updateProjectionMatrix();
        const shape = camera.aspect < 0.9 ? 'narrow' : 'wide';
        const O = OVERVIEW[shape];
        const dir = new THREE.Vector3().setFromSpherical(new THREE.Spherical(1, O.phi, O.theta));
        const dMax = Math.min((CAMERA_BOUNDS.max.x - O.target.x) / dir.x, (CAMERA_BOUNDS.max.z - O.target.z) / dir.z);
        const fw = (R.right - R.left) / innerWidth, fh = (R.bottom - R.top) / innerHeight;
        const p = new THREE.Vector3();
        let d = dMax, box;
        for (let i = 0; i < 8; i++) {
            fitCam.position.copy(O.target).addScaledVector(dir, d);
            fitCam.lookAt(O.target);
            fitCam.updateMatrixWorld();
            box = [Infinity, -Infinity, Infinity, -Infinity];
            for (const c of KEEP_IN_VIEW[shape]) {
                p.copy(c).project(fitCam);
                box = [Math.min(box[0], p.x), Math.max(box[1], p.x), Math.min(box[2], p.y), Math.max(box[3], p.y)];
            }
            if (i < 7) d = Math.min(dMax, d * Math.max((box[1] - box[0]) / (2 * fw), (box[3] - box[2]) / (2 * fh)) / 0.97);
        }
        const px = (innerWidth / 2) * (1 + (box[0] + box[1]) / 2);
        const py = (innerHeight / 2) * (1 - (box[2] + box[3]) / 2);
        return { ...O, dist: d, ox: px - (R.left + R.right) / 2, oy: py - (R.top + R.bottom) / 2 };
    }

    function fitDistance(size, R) {
        const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const fh = Math.max(0.2, (R.bottom - R.top) / innerHeight);
        const fw = Math.max(0.2, (R.right - R.left) / innerWidth);
        return size / (t * Math.min(fh, fw * camera.aspect));
    }

    const tmpV = new THREE.Vector3(), camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
    function updateGoal(t) {
        const R = cam.region;
        if (state.current) {
            cam.goalOx = innerWidth / 2 - (R.left + R.right) / 2;
            cam.goalOy = innerHeight / 2 - (R.top + R.bottom) / 2;
            const target = new THREE.Vector3(...state.current.target);
            const dist = fitDistance(state.current.size, R);
            cam.goalTarget.copy(target);
            cam.goalPos.copy(target).addScaledVector(tmpV.set(...state.current.dir).normalize(), dist);
        } else {
            cam.goalOx = cam.fit.ox;
            cam.goalOy = cam.fit.oy;
            if (!state.inside && vf) {
                cam.goalOx += (R.left + R.right) / 2 - vf.x;
                cam.goalOy += (R.top + R.bottom) / 2 - vf.y;
            }
            // On standby in the lobby the camera waits a few steps back, so pressing REC reads as walking in.
            const lookMode = cam.fit.look;
            const s = new THREE.Spherical(cam.fit.dist + (state.inside ? 0 : 2.4),
                cam.fit.phi + (lookMode ? 0 : cam.pitch), cam.fit.theta + (lookMode ? 0 : cam.yaw));
            cam.goalTarget.copy(cam.fit.target);
            cam.goalPos.copy(cam.fit.target).add(tmpV.setFromSpherical(s));
            if (lookMode) {
                tmpV.subVectors(cam.goalTarget, cam.goalPos);
                const reach = tmpV.length();
                tmpV.applyAxisAngle(UP, -cam.yaw);
                tmpV.y -= cam.pitch * reach;
                cam.goalTarget.copy(cam.goalPos).add(tmpV);
            }
            // a head-mounted camera is never perfectly still: a slow breath and a small sway
            if (state.inside && !reduceMotion) {
                cam.goalTarget.x += Math.sin(t * 0.55) * 0.018;
                cam.goalTarget.y += Math.sin(t * 1.25) * 0.012;
            }
        }
        const amp = cam.goalPos.distanceTo(cam.goalTarget) * (state.current ? 0.006 : 0.014);
        camRight.setFromMatrixColumn(camera.matrixWorld, 0);
        camUp.setFromMatrixColumn(camera.matrixWorld, 1);
        cam.goalPos.addScaledVector(camRight, pointer.sx * amp).addScaledVector(camUp, pointer.sy * amp * 0.6);
        cam.goalPos.clamp(CAMERA_BOUNDS.min, CAMERA_BOUNDS.max);
    }

    function relayout() {
        renderer.setSize(innerWidth, innerHeight);
        measureLabels();
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        remeasure();
    }
    addEventListener('resize', relayout);
    relayout();

    view.focus = (def) => {
        remeasure();
        if (!def) { cam.yawGoal = 0; cam.pitchGoal = 0; }
    };

    updateGoal(0);
    cam.pos.copy(cam.goalPos);
    cam.target.copy(cam.goalTarget);
    cam.ox = cam.goalOx;
    cam.oy = cam.goalOy;

    /* ---------- per-frame ---------- */

    const projected = new THREE.Vector3();

    function updateMarkers() {
        const W = innerWidth, H = innerHeight;
        const visible = [];
        for (const m of markers) {
            projected.copy(m.anchor).project(camera);
            m.x = (projected.x + 1) / 2 * W;
            m.y = (1 - projected.y) / 2 * H;
            const off = projected.z > 1 || m.x < 8 || m.x > W - 8 || m.y < 56 || m.y > H - 64;
            m.el.style.transform = `translate(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px)`;
            m.el.classList.toggle('is-hidden', off);
            if (!off) visible.push(m);
        }
        if (state.current) return;

        // Put each label on its preferred side, then push it down past any dot or label it would cover.
        const taken = visible.map((m) => ({ owner: m, x: m.x - 12, y: m.y - 12, w: 24, h: 24 }));
        const gap = 14;
        for (const m of markers) if (!visible.includes(m)) m.line.setAttribute('visibility', 'hidden');
        for (const m of [...visible].sort((a, b) => a.y - b.y)) {
            const { lw: w, lh: h } = m;
            const minX = cam.region.left + 4, maxX = W - w - 8;
            let x = m.side === 'right' ? m.x + gap : m.side === 'left' ? m.x - gap - w : m.x - w / 2;
            let y = m.side === 'top' ? m.y - gap - h : m.y - h / 2;
            if (m.side === 'left' && x < minX) x = m.x + gap;
            if (m.side === 'right' && x > maxX) x = m.x - gap - w;
            x = THREE.MathUtils.clamp(x, minX, maxX);
            for (let n = 0; n < 12; n++) {
                const hit = taken.find((b) => b.owner !== m && x < b.x + b.w && b.x < x + w && y < b.y + b.h + 3 && b.y < y + h + 3);
                if (!hit) break;
                y = hit.y + hit.h + 4;
            }
            taken.push({ x, y, w, h });
            const k = m.placed ? 0.3 : 1;
            m.lx += (x - m.x - m.lx) * k;
            m.ly += (y - m.y - m.ly) * k;
            m.placed = true;
            m.label.style.transform = `translate(${m.lx.toFixed(1)}px, ${m.ly.toFixed(1)}px)`;

            const lx = m.x + m.lx, ly = m.y + m.ly;
            const px = THREE.MathUtils.clamp(m.x, lx, lx + w), py = THREE.MathUtils.clamp(m.y, ly, ly + h);
            const dist = Math.hypot(px - m.x, py - m.y);
            if (dist > 20) {
                const ux = (px - m.x) / dist, uy = (py - m.y) / dist;
                m.line.setAttribute('x1', (m.x + ux * 10).toFixed(1));
                m.line.setAttribute('y1', (m.y + uy * 10).toFixed(1));
                m.line.setAttribute('x2', px.toFixed(1));
                m.line.setAttribute('y2', py.toFixed(1));
                m.line.setAttribute('visibility', 'visible');
            } else {
                m.line.setAttribute('visibility', 'hidden');
            }
        }
    }

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
        try { frame(); } catch (err) {
            renderer.setAnimationLoop(null);
            throw err;
        }
    });

    function frame() {
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        if (document.hidden) return;

        const kp = 1 - Math.exp(-dt * 4);
        pointer.sx += ((canHover ? pointer.nx : 0) - pointer.sx) * kp;
        pointer.sy += ((canHover ? pointer.ny : 0) - pointer.sy) * kp;
        cam.yaw += (cam.yawGoal - cam.yaw) * kp;
        cam.pitch += (cam.pitchGoal - cam.pitch) * kp;

        if (!state.inside) measureViewfinder();  // follows lobby scrolling and the exit animation
        updateGoal(t);
        const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3.2);
        cam.pos.lerp(cam.goalPos, k);
        cam.target.lerp(cam.goalTarget, k);
        cam.ox += (cam.goalOx - cam.ox) * k;
        cam.oy += (cam.goalOy - cam.oy) * k;
        camera.position.copy(cam.pos);
        camera.lookAt(cam.target);
        camera.setViewOffset(innerWidth, innerHeight, cam.ox, cam.oy, innerWidth, innerHeight);
        camera.updateMatrixWorld();

        if (state.inside && !drag && (needsPick || (pointer.over && renderer.info.render.frame % 6 === 0))) {
            needsPick = false;
            hover3D = canHover && pointer.over ? pickAt(pointer.cx, pointer.cy) : null;
            refreshHover();
        }

        // the head camera's tally light blinks while recording; the globe turns slowly
        lights.tally.emissiveIntensity = state.inside && Math.sin(t * 4) > 0 ? 2.2 : 0.35;
        if (!reduceMotion) ball.rotation.y += 0.003;

        if (state.inside) updateMarkers();
        renderer.render(scene, camera);
    }

    canvas.classList.add('ready');
}
