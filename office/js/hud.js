// Head-cam layer: what you see is "recorded" by the camera on my head. A REC timer, the Seoul
// timestamp, a gaze dot that trails the pointer like an eye tracker, and narration lines written
// the way Ego4D narrates first-person video ("#C C looks at the bookshelf").
import { canHover, reduceMotion } from './config.js';
import { seoulNow } from './clock.js';

const hud = document.getElementById('hud');
const timerEl = hud.querySelector('.hud-timer');
const stampEl = hud.querySelector('.hud-stamp');
const gaze = document.getElementById('gaze');
const narration = document.getElementById('narration');

let startedAt = 0;
let timerId = 0;

const pad = (n) => String(n).padStart(2, '0');
function tickTimer() {
    const s = Math.floor((Date.now() - startedAt) / 1000);
    timerEl.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    stampEl.textContent = `${seoulNow().stamp} KST`;
}

export function startRecording() {
    startedAt = Date.now();
    tickTimer();
    clearInterval(timerId);
    timerId = setInterval(tickTimer, 1000);
}

export function stopRecording() {
    clearInterval(timerId);
    timerEl.textContent = '00:00:00';
    say('');
}

/* ---------- narration ---------- */
let lookText = '';
let holdUntil = 0;
let holdTimer = 0;

function show(text) {
    narration.textContent = text;
    narration.classList.toggle('show', !!text);
}

// The pointer (or a label) rests on an object.
export function look(def) {
    lookText = def ? `#C C looks at ${def.object}` : '';
    if (Date.now() > holdUntil) show(lookText);
}

// The camera wearer does something with an object; the line stays up for a moment.
export function act(def, verb = 'opens') {
    if (!def) return;
    show(`#C C ${verb} ${def.object}`);
    holdUntil = Date.now() + 2600;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => show(lookText), 2650);
}

export function say(text) {
    holdUntil = 0;
    lookText = '';
    show(text);
}

/* ---------- gaze dot ---------- */
export function gazeHot(on) { gaze.classList.toggle('hot', !!on); }

if (canHover) {
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener('pointermove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        gaze.classList.toggle('on', e.pointerType === 'mouse' && e.target.id === 'scene');
    });
    document.addEventListener('pointerleave', () => gaze.classList.remove('on'));
    const loop = () => {
        // a fixation lags slightly behind the hand, like an eye tracker's overlay
        const k = reduceMotion ? 1 : 0.2;
        gx += (tx - gx) * k;
        gy += (ty - gy) * k;
        gaze.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px)`;
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}
