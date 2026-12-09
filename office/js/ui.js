// 2D layer: chips, markers and the detail panel. Works even without WebGL.
// (Structure adapted from walk-in-homepage by Jongseo Lee, MIT; see ../LICENSE.)
import { THREE } from './three.js';
import { HOTSPOTS, LINKS, byId } from './config.js';
import { act } from './hud.js';

const $ = (s) => document.querySelector(s);

export const body = document.body;
export const canvas = $('#scene');
const chips = $('#chips');
export const panel = $('#panel');
const panelBody = $('#panel-body');
const panelTitle = $('#panel-title');
const panelEyebrow = $('#panel-eyebrow');
const footPrev = $('#foot-prev');
const footNext = $('#foot-next');
const footCount = $('#foot-count');
export const markerLayer = $('#markers');

// `inside` is false while the visitor is still in the lobby (camera on standby).
// `current` is the hotspot whose panel is open (null in the overview).
export const state = { inside: false, current: null };

// The 3D view plugs into these once it's ready.
export const view = { focus() {}, hover() {} };

for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.className = 'chip-btn';
    b.dataset.id = h.id;
    b.innerHTML = `<span class="num">${h.index + 1}</span>${h.label}`;
    b.addEventListener('click', () => (state.current?.id === h.id ? closePanel() : openPanel(h.id)));
    b.addEventListener('pointerenter', () => view.hover(h.id));
    b.addEventListener('pointerleave', () => view.hover(null));
    chips.append(b);
}

export const markers = [...HOTSPOTS, ...LINKS].map((h, i) => {
    const el = document.createElement('button');
    el.className = 'marker is-hidden';
    el.dataset.kind = h.kind;
    el.dataset.side = h.side;
    el.style.setProperty('--i', i);
    el.setAttribute('aria-label', h.kind === 'link' ? `${h.label}: ${h.desc}` : `Open ${h.label}: ${h.desc}`);
    const num = h.kind === 'panel' ? `<span class="num">${h.index + 1}</span>` : '';
    const name = h.kind === 'link' ? `${h.label} ↗` : h.label;
    el.innerHTML = `<span class="marker-dot"></span><span class="marker-label">${num}${name}<span class="marker-desc">${h.desc}</span></span>`;
    el.addEventListener('click', () => (h.kind === 'link' ? openLink(h) : openPanel(h.id)));
    el.addEventListener('pointerenter', () => view.hover(h.id));
    el.addEventListener('pointerleave', () => view.hover(null));
    el.addEventListener('focus', () => view.hover(h.id));
    el.addEventListener('blur', () => view.hover(null));
    markerLayer.append(el);
    return { def: h, el, label: el.querySelector('.marker-label'), side: h.side, anchor: new THREE.Vector3(...h.anchor),
             x: 0, y: 0, lx: 0, ly: 0, lw: 0, lh: 0, placed: false };
});
// Thin leader lines keep a label tied to its dot when it has to move away from it.
const SVG_NS = 'http://www.w3.org/2000/svg';
const leaders = document.createElementNS(SVG_NS, 'svg');
leaders.id = 'leaders';
markerLayer.prepend(leaders);
for (const m of markers) {
    m.line = document.createElementNS(SVG_NS, 'line');
    leaders.append(m.line);
}
export function measureLabels() {
    for (const m of markers) { m.lw = m.label.offsetWidth; m.lh = m.label.offsetHeight; }
}

function fillPanel(def) {
    panelBody.replaceChildren(document.getElementById(`tpl-${def.id}`).content.cloneNode(true));
}

export function openLink(def) {
    window.open(def.url, '_blank', 'noopener');
    act(def, 'opens');
}

export function openPanel(id) {
    const def = byId[id];
    if (!def) return;
    if (def.kind === 'link') { openLink(def); return; }
    const already = state.current?.id === id;
    state.current = def;
    panelEyebrow.textContent = def.object.replace(/^the /, '');
    panelTitle.textContent = def.label;
    fillPanel(def);
    panelBody.scrollTop = 0;

    const n = HOTSPOTS.length;
    const prev = HOTSPOTS[(def.index + n - 1) % n];
    const next = HOTSPOTS[(def.index + 1) % n];
    footPrev.textContent = `← ${prev.label}`;
    footPrev.dataset.target = prev.id;
    footNext.textContent = `${next.label} →`;
    footNext.dataset.target = next.id;
    footCount.textContent = `${def.index + 1} / ${n}`;

    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    body.classList.add('is-focused');
    chips.querySelectorAll('[data-id]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === id)));
    history.replaceState(null, '', `#${id}`);
    panelTitle.focus({ preventScroll: true });
    if (!already) act(def, 'opens');
    view.focus(def);
}

// Content arrives from the main page after the first paint; redraw the open panel when it does.
export function refreshPanel() {
    if (state.current) fillPanel(state.current);
}

export function closePanel() {
    if (!state.current) return;
    state.current = null;
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    body.classList.remove('is-focused');
    chips.querySelectorAll('[data-id]').forEach((b) => b.setAttribute('aria-current', 'false'));
    history.replaceState(null, '', '#office');
    view.focus(null);
}

document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'tour') openPanel(HOTSPOTS[0].id);
    else if (action === 'close') closePanel();
    else if (action === 'prev' || action === 'next') openPanel(el.dataset.target);
    else if (action === 'home') { e.preventDefault(); closePanel(); }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanel();
    if (!state.current || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') footNext.click();
    if (e.key === 'ArrowLeft') footPrev.click();
});

export function showSceneError(err) {
    console.error('[office] 3D scene unavailable:', err);
    body.classList.add('no-webgl');
    markerLayer.remove();
    canvas.classList.remove('ready');
    const el = $('#scene-error');
    el.innerHTML = 'The 3D office isn’t available on this device. Use the sections below, or visit the ' +
        '<a href="../">main page</a>.<small></small>';
    el.querySelector('small').textContent = String(err?.message || err);
    el.hidden = false;
}
