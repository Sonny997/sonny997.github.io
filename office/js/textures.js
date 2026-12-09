// Canvas-drawn textures for the room. Text that lives on 3D objects is drawn here.
import { canvasTex, roundRect, rng, TAU, setFit } from './util.js';

export const FONT = "Manrope, 'Pretendard Variable', 'Segoe UI', Arial, sans-serif";
const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";

export function plankTexture() {
    return canvasTex(1024, 1024, (c, W, H) => {
        const r = rng(5), rows = 12, rh = H / rows;
        for (let i = 0; i < rows; i++) {
            const off = r() * W;
            for (let j = -2; j < 3; j++) {  // the row starts at a random offset, so cover from -W
                const x = off + j * (W / 2);
                const shade = 196 + Math.floor(r() * 20);
                c.fillStyle = `rgb(${shade},${Math.floor(shade * 0.79)},${Math.floor(shade * 0.6)})`;
                c.fillRect(x, i * rh, W / 2, rh);
                c.fillStyle = 'rgba(90,55,30,0.28)';
                c.fillRect(x, i * rh, 2, rh);
            }
            c.fillStyle = 'rgba(90,55,30,0.28)';
            c.fillRect(0, i * rh, W, 2);
            for (let g = 0; g < 9; g++) {
                c.fillStyle = `rgba(120,80,45,${(0.04 + r() * 0.07).toFixed(3)})`;
                c.fillRect(0, i * rh + 6 + r() * (rh - 12), W, 1 + r() * 1.5);
            }
        }
    });
}

// The view out of the window: rolling hills by day, stars and lit windows by night.
export function skyTexture(phase) {
    return canvasTex(512, 420, (c, W, H) => {
        const r = rng(9);
        const G = {
            day:   ['#8fc6f0', '#e6f3fd', '#a9d1b3', '#8fc09c'],
            dawn:  ['#a6b9e6', '#fbd9c4', '#a3b7a0', '#86a08a'],
            dusk:  ['#5a679f', '#f2ad85', '#6f6a86', '#5b5672'],
            night: ['#121b34', '#2b3a63', '#1d2a47', '#17223b'],
        }[phase];
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, G[0]);
        g.addColorStop(1, G[1]);
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        if (phase === 'night') {
            for (let i = 0; i < 80; i++) {
                c.fillStyle = `rgba(255,255,255,${(0.35 + r() * 0.6).toFixed(2)})`;
                c.fillRect(r() * W, r() * H * 0.6, 2, 2);
            }
            c.fillStyle = '#f6efd2';
            c.beginPath(); c.arc(392, 92, 32, 0, TAU); c.fill();
        } else {
            c.fillStyle = phase === 'day' ? '#fff3c4' : '#ffc98f';
            c.beginPath(); c.arc(phase === 'day' ? 400 : 120, phase === 'day' ? 90 : 250, 36, 0, TAU); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.88)';
            for (const [x, y, s] of [[110, 110, 1], [300, 70, 0.75], [210, 190, 0.6]]) {
                for (const [dx, dy, rr] of [[0, 0, 30], [34, -12, 36], [70, 0, 28], [36, 10, 30]]) {
                    c.beginPath(); c.arc(x + dx * s, y + dy * s, rr * s, 0, TAU); c.fill();
                }
            }
        }
        // two rows of hills, the back one lighter
        for (const [row, col] of [[0, G[2]], [1, G[3]]]) {
            c.fillStyle = col;
            for (let i = 0; i < 9; i++) {
                c.beginPath();
                c.arc(i * 72 + (row ? 36 : 0) - 20, H + 40 + row * 30, 120 + ((i * 7 + row * 3) % 4) * 22, 0, TAU);
                c.fill();
            }
        }
        // a few small houses in the valley, lit at night
        for (let i = 0; i < 6; i++) {
            const x = 40 + i * 80 + r() * 20, y = 350 + r() * 25;
            c.fillStyle = phase === 'night' ? '#0f1830' : '#f4efe6';
            c.fillRect(x, y, 26, 20);
            c.fillStyle = phase === 'night' ? '#0b1226' : '#d98e7a';
            c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 13, y - 12); c.lineTo(x + 30, y); c.fill();
            if (phase === 'night' || phase === 'dusk') { c.fillStyle = '#ffd98a'; c.fillRect(x + 9, y + 6, 8, 8); }
        }
    });
}

export function screenTexture() {
    return canvasTex(1024, 576, (c, w, h) => {
        c.fillStyle = '#1d2433'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#283043'; c.fillRect(0, 0, w, 64);
        ['#f2a5a0', '#f4d58d', '#a6d5b2'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(36 + i * 30, 32, 9, 0, TAU); c.fill(); });
        c.fillStyle = '#9aa6bf'; c.font = `600 26px ${FONT}`; c.fillText('cv.pdf', 140, 41);
        const cols = ['#7cc6c8', '#d5c3ea', '#f4d58d', '#9aa6bf', '#f2b8b5'];
        const r = rng(3);
        for (let i = 0; i < 9; i++) {
            c.fillStyle = cols[i % cols.length];
            roundRect(c, 48 + (i % 3 === 1 ? 34 : 0), 106 + i * 46, 110 + r() * 260, 14, 7);
            c.fill();
        }
        c.fillStyle = '#eef2fa'; c.font = `800 92px ${FONT}`; c.fillText('My CV', 560, 280);
        c.fillStyle = '#9aa6bf'; c.font = `600 32px ${FONT}`; c.fillText('Click to open the PDF', 564, 336);
    });
}

export function laptopTexture() {
    return canvasTex(640, 400, (c, w, h) => {
        c.fillStyle = '#1d2433'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#283043'; c.fillRect(0, 0, w, 48);
        c.fillStyle = '#9aa6bf'; c.font = `600 22px ${MONO}`; c.fillText('~/Sonny997', 22, 32);
        const cols = ['#7cc6c8', '#d5c3ea', '#f4d58d', '#f2b8b5'];
        const r = rng(8);
        for (let i = 0; i < 6; i++) {
            c.fillStyle = cols[i % cols.length];
            roundRect(c, 26 + (i % 2) * 26, 78 + i * 30, 70 + r() * 150, 11, 5);
            c.fill();
        }
        c.fillStyle = '#eef2fa'; c.font = `800 62px ${FONT}`; c.fillText('Contact', 290, 200);
        c.fillStyle = '#9aa6bf'; c.font = `600 24px ${FONT}`; c.fillText('Email · GitHub · Scholar', 292, 244);
    });
}

export function keyboardTexture() {
    return canvasTex(512, 168, (c, w, h) => {
        c.fillStyle = '#e4e8ef'; c.fillRect(0, 0, w, h);
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 14; col++) {
                const x = 10 + col * 35.5, y = 10 + row * 38;
                const kw = row === 3 && col === 5 ? 140 : 30;
                if (row === 3 && col > 5 && col < 10) continue;
                c.fillStyle = 'rgba(0,0,0,0.12)'; roundRect(c, x, y + 2, kw, 32, 6); c.fill();
                c.fillStyle = '#fbfcfe'; roundRect(c, x, y, kw, 31, 6); c.fill();
            }
        }
    });
}

// Cork board with pinned notes; the first note carries the newest news date once it is known.
export function corkTexture(latest = '') {
    return canvasTex(1024, 700, (c, w, h) => {
        c.fillStyle = '#c99f71'; c.fillRect(0, 0, w, h);
        const r = rng(11);
        for (let i = 0; i < 3600; i++) {
            c.fillStyle = r() > 0.5 ? 'rgba(120,80,40,0.18)' : 'rgba(255,235,200,0.16)';
            c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
        }
        const notes = [
            { x: 70, y: 60, c: '#fff3b8', a: -0.05, t: 'news', s: latest },
            { x: 400, y: 80, c: '#cfe7f5', a: 0.05 },
            { x: 720, y: 60, c: '#f8d3cf', a: -0.04 },
            { x: 170, y: 390, c: '#d7ecd3', a: 0.06 },
            { x: 540, y: 400, c: '#e6dcf5', a: -0.05 },
        ];
        for (const n of notes) {
            c.save();
            c.translate(n.x + 110, n.y + 100);
            c.rotate(n.a);
            c.fillStyle = 'rgba(60,35,15,0.22)'; c.fillRect(-104, -92, 220, 200);
            c.fillStyle = n.c; c.fillRect(-110, -100, 220, 200);
            c.fillStyle = '#6b5d4a';
            if (n.t) {
                c.font = `800 54px ${FONT}`; c.fillText(n.t, -82, -24);
                if (n.s) { c.font = `700 30px ${MONO}`; c.fillText(n.s, -82, 22); }
                c.fillRect(-82, 50, 120, 8);
            } else {
                for (let k = 0; k < 4; k++) c.fillRect(-80, -52 + k * 32, 110 + (k % 2) * 40, 9);
            }
            c.fillStyle = '#d9534f'; c.beginPath(); c.arc(0, -86, 10, 0, TAU); c.fill();
            c.restore();
        }
    });
}

export function diplomaTexture(school) {
    return canvasTex(640, 452, (c, w, h) => {
        c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
        c.strokeStyle = '#c9a55a'; c.lineWidth = 6; c.strokeRect(18, 18, w - 36, h - 36);
        c.lineWidth = 2; c.strokeRect(32, 32, w - 64, h - 64);
        c.fillStyle = '#3a3f4b'; c.textAlign = 'center';
        setFit(c, school, w - 120, 38, 800, FONT);
        c.fillText(school, w / 2, 118);
        c.fillStyle = '#8a8f9b';
        for (let i = 0; i < 4; i++) c.fillRect(w / 2 - 190 + (i % 2) * 30, 170 + i * 36, 380 - (i % 2) * 60, 7);
        c.fillStyle = '#d9b44a'; c.beginPath(); c.arc(w - 120, h - 100, 44, 0, TAU); c.fill();
        c.fillStyle = '#e9cf7b'; c.beginPath(); c.arc(w - 120, h - 100, 30, 0, TAU); c.fill();
        c.textAlign = 'left';
    });
}

function wrap(c, str, maxW, maxLines) {
    const lines = [];
    let line = '';
    for (const word of String(str).split(/\s+/)) {
        const test = line ? `${line} ${word}` : word;
        if (c.measureText(test).width <= maxW) { line = test; continue; }
        if (line) lines.push(line);
        line = word;
        while (c.measureText(line).width > maxW && line.length > 1) {
            let k = line.length - 1;
            while (k > 1 && c.measureText(line.slice(0, k)).width > maxW) k--;
            lines.push(line.slice(0, k));
            line = line.slice(k);
        }
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`; }
    return lines;
}

// The open notebook on the desk shows the newest blog post.
export function notebookTexture(post) {
    return canvasTex(1024, 704, (c, W, H) => {
        c.scale(W / 512, H / 352);
        const w = 512, h = 352, mid = w / 2;
        c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, h);
        const fold = c.createLinearGradient(mid - 34, 0, mid + 34, 0);
        fold.addColorStop(0, 'rgba(120,100,70,0)');
        fold.addColorStop(0.5, 'rgba(120,100,70,0.28)');
        fold.addColorStop(1, 'rgba(120,100,70,0)');
        c.fillStyle = fold; c.fillRect(mid - 34, 0, 68, h);
        c.strokeStyle = 'rgba(124,170,200,0.45)'; c.lineWidth = 2;
        for (let y = 108; y < h - 18; y += 30) {
            c.beginPath(); c.moveTo(22, y); c.lineTo(mid - 22, y); c.stroke();
            c.beginPath(); c.moveTo(mid + 22, y); c.lineTo(w - 22, y); c.stroke();
        }
        const r = rng(13);
        c.fillStyle = '#2c6b70'; c.font = `800 52px ${FONT}`; c.fillText('blog', 30, 74);
        if (post) {
            c.fillStyle = '#8a4a33'; c.font = `700 17px ${FONT}`;
            c.fillText(`${post.kind === 'study' ? 'Study' : 'Paper Review'} · ${post.date}`, 32, 102);
            c.fillStyle = '#1c2333'; c.font = `800 25px ${FONT}`;
            wrap(c, post.title, mid - 56, 6).forEach((line, k) => c.fillText(line, 32, 133 + k * 30));
        } else {
            c.fillStyle = '#5c6474';
            for (let i = 0; i < 7; i++) { roundRect(c, 34, 96 + i * 30, 70 + r() * 120, 7, 3.5); c.fill(); }
        }
        c.fillStyle = '#dcefee'; roundRect(c, mid + 34, 30, mid - 68, 118, 10); c.fill();
        c.strokeStyle = '#2c6b70'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath();
        [[0, 92], [40, 78], [80, 84], [120, 54], [160, 60], [190, 42]].forEach(([px, py], k) => {
            if (k) c.lineTo(mid + 52 + px, py + 14); else c.moveTo(mid + 52 + px, py + 14);
        });
        c.stroke();
        c.fillStyle = '#5c6474';
        for (let j = 0; j < 5; j++) { roundRect(c, mid + 34, 186 + j * 30, 60 + r() * 110, 7, 3.5); c.fill(); }
        c.fillStyle = '#e8a9a3'; c.fillRect(w - 70, 0, 20, 64);
    });
}

// A framed print of a first-person frame: hands around a mug, as a head camera would see them.
export function posterTexture() {
    return canvasTex(600, 800, (c, w, h) => {
        c.fillStyle = '#f7f4ee'; c.fillRect(0, 0, w, h);
        const x0 = 50, y0 = 50, fw = w - 100, fh = 560;
        const g = c.createLinearGradient(0, y0, 0, y0 + fh);
        g.addColorStop(0, '#dfe8f2'); g.addColorStop(1, '#c9d6e4');
        c.fillStyle = g; c.fillRect(x0, y0, fw, fh);
        // table edge and a window in the background
        c.fillStyle = '#d8b48c'; c.fillRect(x0, y0 + 330, fw, fh - 330);
        c.fillStyle = '#bf9b72'; c.fillRect(x0, y0 + 330, fw, 10);
        c.fillStyle = '#f3f8fc'; c.fillRect(x0 + 300, y0 + 60, 150, 170);
        c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(x0 + 300, y0 + 60, 150, 170);
        c.beginPath(); c.moveTo(x0 + 375, y0 + 60); c.lineTo(x0 + 375, y0 + 230); c.stroke();
        // mug
        c.fillStyle = '#f1c3ae'; roundRect(c, x0 + 190, y0 + 300, 130, 150, 16); c.fill();
        c.fillStyle = '#5a3a26'; c.beginPath(); c.ellipse(x0 + 255, y0 + 306, 60, 14, 0, 0, TAU); c.fill();
        // two hands from the bottom edge, the way a head camera sees your own arms
        c.fillStyle = '#e9b99a';
        for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(x0 + 255 + s * 230, y0 + fh);
            c.quadraticCurveTo(x0 + 255 + s * 170, y0 + 470, x0 + 255 + s * 72, y0 + 410);
            c.lineTo(x0 + 255 + s * 60, y0 + 440);
            c.quadraticCurveTo(x0 + 255 + s * 120, y0 + 520, x0 + 255 + s * 120, y0 + fh);
            c.closePath();
            c.fill();
        }
        // viewfinder marks
        c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 5;
        const m = 22, L = 44;
        for (const [cx, cy, dx, dy] of [[x0 + m, y0 + m, 1, 1], [x0 + fw - m, y0 + m, -1, 1], [x0 + m, y0 + fh - m, 1, -1], [x0 + fw - m, y0 + fh - m, -1, -1]]) {
            c.beginPath(); c.moveTo(cx, cy + dy * L); c.lineTo(cx, cy); c.lineTo(cx + dx * L, cy); c.stroke();
        }
        c.fillStyle = '#e0524a'; c.beginPath(); c.arc(x0 + 54, y0 + 56, 9, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.font = `700 24px ${MONO}`; c.fillText('REC 00:12', x0 + 72, y0 + 64);
        // caption
        c.fillStyle = '#1c2333'; c.font = `800 46px ${FONT}`; c.fillText('Through my eyes', x0, 690);
        c.fillStyle = '#5a6476'; c.font = `600 24px ${MONO}`; c.fillText('#C C holds the mug', x0, 734);
    });
}

export function rugTexture() {
    return canvasTex(512, 512, (c, w, h) => {
        const rings = ['#d5c3ea', '#e6dcf5', '#d5c3ea', '#f3eefa'];
        rings.forEach((col, i) => {
            c.fillStyle = col;
            c.beginPath(); c.arc(w / 2, h / 2, w / 2 - i * 52, 0, TAU); c.fill();
        });
    });
}
