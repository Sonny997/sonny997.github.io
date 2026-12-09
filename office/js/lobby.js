// The entrance: a profile card, a camera on standby whose viewfinder looks into the room, and a
// "Today" board. Pressing REC starts the head-cam and zooms through the viewfinder into the office.
import { HOTSPOTS, reduceMotion, canHover } from './config.js';
import { state, body, openPanel, closePanel } from './ui.js';
import { startRecording, stopRecording, say } from './hud.js';

const lobby = document.getElementById('lobby');
const viewfinder = lobby.querySelector('.viewfinder');
const recBtn = document.getElementById('rec-btn');
const ENTER_MS = 1250;  // matches the transitions in office.css

const directory = document.getElementById('lobby-directory');
for (const h of HOTSPOTS) {
    const b = document.createElement('button');
    b.dataset.enter = h.id;
    b.innerHTML = `<span class="num">${h.index + 1}</span>${h.label}`;
    directory.append(b);
}

if (!canHover) document.getElementById('hint').textContent = 'Tap a numbered object · drag to look around';

let timer;

// Walk in. `id` opens that section once inside; `instant` skips the animation (deep links).
export function enterOffice(id, { instant = false } = {}) {
    if (state.inside) {
        if (id) openPanel(id);
        return;
    }
    state.inside = true;
    const r = viewfinder.getBoundingClientRect();
    lobby.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    lobby.classList.toggle('no-anim', instant);
    lobby.inert = true;
    document.activeElement?.blur();
    body.classList.add('inside');
    if (!instant) {
        body.classList.remove('flash');
        void body.offsetWidth;  // restart the shutter flash
        body.classList.add('flash');
    }
    startRecording();
    say('#C C puts on the camera');
    if (!id) history.replaceState(null, '', '#office');
    clearTimeout(timer);
    timer = setTimeout(() => {
        body.classList.add('labels-in');
        say('');
        if (id) openPanel(id);
    }, instant || reduceMotion ? 0 : ENTER_MS);
}

export function exitOffice() {
    if (!state.inside) return;
    clearTimeout(timer);
    closePanel();
    state.inside = false;
    stopRecording();
    lobby.classList.remove('no-anim');
    lobby.inert = false;
    body.classList.remove('inside', 'labels-in', 'flash');
    history.replaceState(null, '', location.pathname + location.search);
    recBtn.focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action="enter"], [data-action="exit"], [data-enter]');
    if (!el) return;
    if (el.dataset.action === 'exit') exitOffice();
    else enterOffice(el.dataset.enter);
});

// The lobby's "Today" board lists the newest news and blog post once content.js has them.
document.addEventListener('content-ready', (e) => {
    const { news, posts } = e.detail;
    const newsList = document.getElementById('lobby-news');
    newsList.replaceChildren();
    for (const item of news.slice(0, 3)) {
        const li = document.createElement('li');
        li.innerHTML = '<button data-enter="news"><time></time><span></span></button>';
        li.querySelector('time').textContent = item.date;
        li.querySelector('span').textContent = item.text;
        newsList.append(li);
    }
    const post = posts[0];
    const box = document.getElementById('lobby-post');
    if (post) {
        box.hidden = false;
        box.querySelector('a').href = post.url;
        box.querySelector('.lp-kind').textContent = { study: 'Study', tools: 'Tools' }[post.kind] || 'Paper Review';
        box.querySelector('.lp-date').textContent = post.date;
        box.querySelector('.lp-title').textContent = post.title;
    }
});
