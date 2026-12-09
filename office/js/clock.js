// Seoul clock. It drives the clock badge, the page theme (day / night) and, in 3D, the window sky
// and the lamp. Preview another time with ?hour=22. Clicking the badge flips day and night and is
// remembered with the same setting the main page uses, so both pages stay in the same mode.
import { params } from './config.js';

export function seoulNow() {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
        }).formatToParts(new Date()).map((x) => [x.type, x.value])
    );
    const hour = params.has('hour') ? Number(params.get('hour')) : Number(p.hour) + Number(p.minute) / 60;
    const pad = (n) => String(n).padStart(2, '0');
    return {
        year: +p.year, month: +p.month, day: +p.day, hour,
        label: `${p.hour}:${p.minute}`,
        stamp: `${p.year}-${pad(p.month)}-${pad(p.day)} ${p.hour}:${p.minute}:${p.second}`,
    };
}

export function skyPhase(h) {
    if (h >= 7 && h < 17) return 'day';
    if (h >= 17 && h < 19.5) return 'dusk';
    if (h >= 5.5 && h < 7) return 'dawn';
    return 'night';
}

function savedTheme() {
    try {
        const t = localStorage.getItem('theme');
        return t === 'dark' ? 'night' : t === 'light' ? 'day' : null;
    } catch { return null; }
}

const badge = document.getElementById('clock');
const listeners = [];
let last = '';

function read() {
    const now = seoulNow();
    const sky = skyPhase(now.hour);
    const override = params.has('hour') ? null : savedTheme();
    // A saved choice sets the room's mood; the sky outside the window still follows Seoul.
    const theme = override ?? (sky === 'night' ? 'night' : 'day');
    const phase = override === 'night' ? 'night' : override === 'day' && sky === 'night' ? 'day' : sky;
    return { now, phase, theme };
}

function tick() {
    const state = read();
    document.body.dataset.theme = state.theme;
    document.documentElement.dataset.theme = state.theme === 'night' ? 'dark' : 'light';
    badge.querySelector('.clock-time').textContent = `${state.now.label} KST`;
    badge.setAttribute('aria-label',
        `It is ${state.now.label} in Seoul. Switch to ${state.theme === 'night' ? 'day' : 'night'} mode`);
    const key = `${state.phase}/${state.now.day}`;
    if (key === last) return;
    last = key;
    for (const fn of listeners) fn(state);
}

// Calls `fn({ now, phase, theme })` now and whenever the phase (or the date) changes.
export function onDaylight(fn) {
    listeners.push(fn);
    fn(read());
}

badge.addEventListener('click', () => {
    const next = document.body.dataset.theme === 'night' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
    tick();
});

tick();
setInterval(tick, 20_000);
