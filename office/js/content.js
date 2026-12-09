// Fills the office panels from the main page (../index.html) and the blog's post list, so there is
// one place to edit: change the main page and the office follows. If the main page can't be read
// (for example when this folder is opened as a file), each panel points to the main page instead.
import { SOURCES, ROADMAP } from './config.js';
import { refreshPanel } from './ui.js';

const homeUrl = new URL(SOURCES.homeUrl, location.href);
const tpl = (id) => document.getElementById(`tpl-${id}`).content;
const fill = (id, key) => tpl(id).querySelector(`[data-fill="${key}"]`);
const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
const h = (tag, cls, txt) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (txt !== undefined) el.textContent = txt;
    return el;
};

// Links and images copied from the main page are relative to it; point them there.
function rebase(root) {
    root.querySelectorAll('a[href]').forEach((a) => {
        const href = a.getAttribute('href');
        if (!href || href.startsWith('mailto:')) return;
        const url = new URL(href, homeUrl);
        a.href = url.href;
        if (url.host !== location.host || url.pathname.endsWith('.pdf')) { a.target = '_blank'; a.rel = 'noopener'; }
    });
    root.querySelectorAll('img[src]').forEach((img) => { img.src = new URL(img.getAttribute('src'), homeUrl).href; });
    root.querySelectorAll('[onerror]').forEach((el) => el.removeAttribute('onerror'));
    return root;
}
const copy = (el) => rebase(el.cloneNode(true));

function fromHome(doc) {
    /* ---------- About ---------- */
    const photo = doc.querySelector('.hero .avatar img');
    if (photo) fill('about', 'photo').src = new URL(photo.getAttribute('src'), homeUrl).href;
    const who = doc.querySelector('.hero .who p');
    if (who) fill('about', 'affil').replaceChildren(...copy(who).childNodes);
    const intro = fill('about', 'intro');
    intro.replaceChildren(...[...doc.querySelectorAll('.hero .intro')].map((p) => { const c = copy(p); c.className = ''; return c; }));
    const interests = [...doc.querySelectorAll('.hero .chips li')].map(text);
    fill('about', 'interests').replaceChildren(...interests.map((t) => h('li', '', t)));
    fill('research', 'interests').replaceChildren(...interests.map((t) => h('li', '', t)));
    const kw = document.getElementById('lobby-keywords');
    if (kw && interests.length) kw.textContent = interests.map((t) => t.replace(/\b(?!LLM)[A-Z][a-z]/g, (m) => m.toLowerCase())).join(', ');
    fill('about', 'education').replaceChildren(...[...doc.querySelectorAll('#experience .timeline.edu li')].map((li) => {
        const item = h('li');
        item.append(h('b', '', text(li.querySelector('h4'))), h('span', '', `${text(li.querySelector('.when'))} · ${text(li.querySelector('.role'))}`));
        for (const note of li.querySelectorAll('.note, .gpa')) item.append(h('span', 'muted', text(note)));
        return item;
    }));

    /* ---------- Publications ---------- */
    fill('publications', 'pubs').replaceChildren(...[...doc.querySelectorAll('#publications article.pub')].map((pub) => {
        const item = h('article', 'pub');
        const venue = pub.querySelector('.venue');
        if (venue) item.append(h('span', `chip ${venue.classList.contains('review') ? 'chip-review' : 'chip-venue'}`, text(venue)));
        const title = pub.querySelector('h3');
        if (title) item.append(Object.assign(copy(title), { className: '' }));
        for (const sel of ['.authors', '.where', '.summary']) {
            const p = pub.querySelector(sel);
            if (p) { const c = copy(p); c.className = `pub-${sel.slice(1)}`; item.append(c); }
        }
        const links = pub.querySelector('.pub-links');
        if (links) {
            const row = h('p', 'pub-links');
            links.querySelectorAll('a').forEach((a) => row.append(copy(a)));
            if (row.children.length) item.append(row);
        }
        return item;
    }));

    /* ---------- News ---------- */
    const news = [...doc.querySelectorAll('#news .news li')].map((li) => ({
        date: text(li.querySelector('time')),
        text: text(li.querySelector('p')),
        node: li.querySelector('p'),
    }));
    fill('news', 'news').replaceChildren(...news.map((n, i) => {
        const item = h('div', i === 0 ? 'news latest' : 'news');
        item.append(h('p', 'news-date', n.date));
        const p = copy(n.node);
        p.className = '';
        item.append(p);
        return item;
    }));

    /* ---------- Experience ---------- */
    const exp = fill('experience', 'experience');
    exp.replaceChildren();
    for (const label of doc.querySelectorAll('#experience h3.label')) {
        const list = label.nextElementSibling;
        if (!list || list.classList.contains('edu')) continue;
        exp.append(h('h3', 'p-sub', text(label)));
        if (list.classList.contains('timeline')) {
            const ul = h('ul', 'timeline');
            for (const li of list.querySelectorAll('li')) {
                const item = h('li');
                const head = li.querySelector('h4');
                const name = head ? text(head).replace(/\s*↗\s*$/, '') : '';
                const link = head?.querySelector('a');
                const b = h('b');
                if (link) { const a = copy(link); a.textContent = name; b.append(a); } else b.textContent = name;
                item.append(b, h('span', '', `${text(li.querySelector('.when'))} · ${text(li.querySelector('.role'))}`));
                const p = li.querySelector('p:not(.role)');
                if (p) item.append(h('span', 'muted', text(p)));
                ul.append(item);
            }
            exp.append(ul);
        } else {
            const ul = h('ul', 'plain-list');
            for (const li of list.querySelectorAll('li')) {
                const item = h('li');
                item.append(h('b', '', text(li.querySelector('.what'))), h('span', '', text(li.querySelector('.when'))));
                ul.append(item);
            }
            exp.append(ul);
        }
    }

    /* ---------- Awards and skills ---------- */
    fill('awards', 'awards').replaceChildren(...[...doc.querySelectorAll('#awards .award-list li')].map((li) => {
        const item = h('li');
        const what = li.querySelector('.what');
        item.append(h('span', 'recog-year', [...li.querySelectorAll('.yr span')].map(text).join(', ') || text(li.querySelector('.yr'))));
        const body = h('div');
        body.append(h('b', '', text(what?.querySelector('strong'))));
        const ctx = text(what?.querySelector('.ctx'));
        if (ctx) body.append(h('span', 'recog-ctx', ctx.replace(/^,\s*/, '')));
        const sub = what?.querySelector('.sub');
        if (sub) { const c = copy(sub); c.className = 'recog-sub'; body.append(c); }
        item.append(body);
        return item;
    }));
    fill('awards', 'skills').replaceChildren(...[...doc.querySelectorAll('#awards .skill-group')].map((g) => {
        const box = h('div', 'skill-group');
        box.append(h('p', 'skill-name', text(g.querySelector('h4'))));
        const ul = h('ul', 'tag-list');
        g.querySelectorAll('li').forEach((li) => ul.append(h('li', '', text(li))));
        box.append(ul);
        return box;
    }));

    /* ---------- Travel ---------- */
    const travelIntro = doc.querySelector('#travel .travel-intro');
    if (travelIntro) fill('travel', 'intro').textContent = text(travelIntro);
    fill('travel', 'places').replaceChildren(...[...doc.querySelectorAll('#travel .place[data-slug]')].map((btn) => {
        const slug = btn.dataset.slug;
        const a = h('a', `place${btn.classList.contains('next') ? ' next' : ''}`);
        a.href = new URL('#travel', homeUrl).href;
        const img = new Image();
        img.loading = 'lazy';
        img.alt = '';
        img.src = new URL(`assets/img/travel/${slug}/1.jpg`, homeUrl).href;
        img.onerror = () => img.remove();
        a.append(img, h('span', 'place-name', text(btn.querySelector('.place-name'))));
        const tag = btn.querySelector('.place-tag');
        if (tag) a.append(h('span', 'place-tag', text(tag)));
        return a;
    }));

    /* ---------- Contact ---------- */
    const contact = fill('contact', 'contact');
    contact.replaceChildren();
    for (const a of doc.querySelectorAll('.hero .email-menu a')) {
        const li = h('li');
        const label = text(a.querySelector('small')) || 'Email';
        const link = h('a', '', a.childNodes[0]?.textContent.trim() || a.getAttribute('href').replace('mailto:', ''));
        link.href = a.getAttribute('href');
        li.append(h('span', '', label), link);
        contact.append(li);
    }
    for (const a of doc.querySelectorAll('.hero .links a.icon-link[href]')) {
        const li = h('li');
        const link = copy(a);
        const name = a.getAttribute('aria-label') || text(a);
        link.className = '';
        link.textContent = new URL(link.href).host.replace(/^www\./, '') + new URL(link.href).pathname.replace(/\/$/, '');
        if (link.href.includes('scholar.google')) link.textContent = 'Google Scholar profile';
        li.append(h('span', '', name), link);
        contact.append(li);
    }
    return news;
}

export const kindLabel = (k) => ({ study: 'Study', tools: 'Tools' })[k] || 'Paper Review';

function fromPosts(posts) {
    const list = fill('blog', 'posts');
    list.replaceChildren(...posts.slice(0, 6).map((p) => {
        const a = h('a', 'post');
        a.href = p.url;
        const top = h('span', 'post-top');
        top.append(h('span', `chip chip-${p.kind === 'review' ? 'venue' : p.kind}`, kindLabel(p.kind)));
        if (p.venue) top.append(h('span', 'post-venue', p.venue));
        top.append(h('time', '', p.date));
        a.append(top, h('b', '', p.title));
        if (p.summary) a.append(h('span', 'post-summary', p.summary));
        return a;
    }));
    if (!posts.length) list.replaceChildren(h('p', 'p-note', 'No posts yet. The first one is on its way.'));
}

// The Research panel comes from the roadmap in config.js (the whiteboard draws the same steps).
function fromRoadmap() {
    fill('research', 'roadmap').replaceChildren(...ROADMAP.steps.map((s, i) => {
        const li = h('li', s.now ? 'now' : '');
        li.append(h('span', 'rm-num', String(i + 1).padStart(2, '0')), h('b', '', s.title));
        if (s.now) li.append(h('span', 'rm-now', 'now'));
        const ul = h('ul');
        (s.notes || []).forEach((n) => ul.append(h('li', '', n)));
        li.append(ul);
        return li;
    }));
    fill('research', 'question').textContent = ROADMAP.question;
}
fromRoadmap();

function fallback() {
    for (const t of document.querySelectorAll('template[id^="tpl-"]')) {
        for (const slot of t.content.querySelectorAll('[data-fill]:not([data-fill="photo"]):not([data-local])')) {
            if (slot.dataset.fill !== 'posts') slot.replaceChildren(Object.assign(h('p', 'p-note'),
                { innerHTML: 'This part is read from the <a href="../">main page</a>, which could not be loaded here.' }));
        }
    }
}

export const content = { news: [], posts: [], loaded: false };

async function load() {
    const [home, posts] = await Promise.allSettled([
        fetch(SOURCES.home, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status)))),
        fetch(SOURCES.posts, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])),
    ]);
    if (home.status === 'fulfilled') {
        content.news = fromHome(new DOMParser().parseFromString(home.value, 'text/html'));
    } else {
        fallback();
    }
    content.posts = posts.status === 'fulfilled' && Array.isArray(posts.value) ? posts.value : [];
    fromPosts(content.posts);
    refreshPanel();
    content.loaded = true;
    document.dispatchEvent(new CustomEvent('content-ready', { detail: content }));
}

load().catch((err) => { console.warn('[office] content', err); fallback(); refreshPanel(); });
