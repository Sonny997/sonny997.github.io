// What is in the office and how the camera frames it. Edit this file to add, move or rename sections.
// The objects are the same ones as on the main page's 3D desk, grown into a room.
import { THREE } from './three.js';

// Tour order. anchor = marker position; target / dir / size = camera framing when focused.
// `object` is how the head-cam narration names the thing ("#C C looks at the bookshelf").
export const HOTSPOTS = [
    { id: 'about',       label: 'About',       object: 'the head camera',
      anchor: [-1.0, 1.06, -2.3],   target: [-0.98, 0.86, -2.32], dir: [0.35, 0.62, 1],   size: 0.42 },
    { id: 'research',    label: 'Research',    object: 'the whiteboard',
      anchor: [0.15, 2.52, -2.95],  target: [0.15, 2.04, -2.98],  dir: [0.1, 0.04, 1],   size: 0.74 },
    { id: 'publications', label: 'Publications', object: 'the bookshelf',
      anchor: [-2.62, 1.62, -1.3],  target: [-2.85, 1.0, -1.3],   dir: [1, 0.12, 0.28],   size: 1.18 },
    { id: 'news',        label: 'News',        object: 'the cork board and calendar',
      anchor: [1.7, 2.3, -2.9],     target: [2.0, 1.86, -2.97],   dir: [-0.12, 0.04, 1],  size: 0.86 },
    { id: 'blog',        label: 'Blog',        object: 'the notebook',
      anchor: [1.0, 0.98, -2.22],   target: [1.0, 0.8, -2.24],    dir: [0.04, 1.25, 0.75], size: 0.34 },
    { id: 'experience',  label: 'Experience',  object: 'the diploma',
      anchor: [2.88, 2.12, -1.65],  target: [2.97, 1.7, -1.65],   dir: [-1, 0.04, 0.12],  size: 0.6 },
    { id: 'awards',      label: 'Awards',      object: 'the trophy',
      anchor: [-2.72, 2.42, -0.92], target: [-2.75, 2.06, -0.92], dir: [1, 0.22, 0.55],   size: 0.42 },
    { id: 'travel',      label: 'Travel',      object: 'the globe',
      anchor: [-2.72, 2.44, -1.72], target: [-2.75, 2.12, -1.72], dir: [1, 0.2, 0.35],    size: 0.42 },
    { id: 'contact',     label: 'Contact',     object: 'the laptop',
      anchor: [-0.5, 1.2, -2.48],   target: [-0.5, 0.95, -2.52],  dir: [0.22, 0.5, 1],    size: 0.5 },
];
// side = where the always-on label sits next to its dot; desc = hover summary.
const LABELS = {
    about:        { side: 'top',   desc: 'Who I am · the view I study' },
    research:     { side: 'top',   desc: 'Where my research is heading' },
    publications: { side: 'right', desc: 'Papers on the shelf' },
    news:         { side: 'top',   desc: "Today's date and pinned notes" },
    blog:         { side: 'right', desc: 'Paper reviews & study notes' },
    experience:   { side: 'top',   desc: 'Labs and schools' },
    awards:       { side: 'top',   desc: 'Awards & honors' },
    travel:       { side: 'top',   desc: "Places I've been" },
    contact:      { side: 'top',   desc: 'Email, GitHub & links' },
};
HOTSPOTS.forEach((h, i) => { h.index = i; h.kind = 'panel'; Object.assign(h, LABELS[h.id]); });

// Objects that open a link instead of a panel.
export const LINKS = [
    { id: 'cv', label: 'CV', object: 'the CV on the monitor', kind: 'link', url: '../assets/cv.pdf', side: 'right',
      desc: 'Opens my CV (PDF)', anchor: [0.7, 1.48, -2.74] },
];
export const byId = Object.fromEntries([...HOTSPOTS, ...LINKS].map((h) => [h.id, h]));

// Interior: walls at x = ±3, back wall at z = back. It runs far toward +z (behind the camera),
// so there is always floor, wall and ceiling at the edges of the screen.
export const ROOM = { height: 2.9, back: -3, front: 7, depth: 10, half: 3 };

// The overview camera stands near the front-right of the room, looking at the back-left corner.
export const OVERVIEW = {
    fov: 46,
    wide:   { target: new THREE.Vector3(-0.3, 1.25, -2.0), theta: 0.5, phi: 1.43 },
    // Portrait screens face the desk; the rest is a drag away. `look` turns the head on the spot.
    narrow: { target: new THREE.Vector3(0.15, 1.15, -2.5), theta: 0.16, phi: 1.44, look: true },
};
// How far the camera may wander; keeps it inside the walls.
export const CAMERA_BOUNDS = { min: new THREE.Vector3(-2.7, 0.5, -2.2), max: new THREE.Vector3(2.75, 2.6, 6.5) };
// Points the overview keeps in frame: the objects, not the walls.
export const KEEP_IN_VIEW = {
    narrow: [
        [-1.25, 0.7, -2.3], [1.25, 0.7, -2.3],   // desk
        [-1.55, 2.35, -3.0], [1.75, 2.2, -3.0],  // window, cork board
        [0.15, 2.5, -3.0],                       // whiteboard
    ].map((p) => new THREE.Vector3(...p)),
    wide: [
        [-3.0, 2.35, -0.55], [-3.0, 0.1, -0.55], // bookshelf
        [-2.72, 2.85, -0.92], [-2.72, 2.85, -1.72], // room above the trophy and globe for their labels
        [-1.55, 2.4, -3.0],                      // window
        [0.15, 2.62, -3.0],                      // whiteboard (its label sits above)
        [2.62, 2.1, -3.0],                       // calendar
        [2.95, 2.0, -1.3], [2.95, 0.1, -1.0],    // diploma, right wall
        [0.2, 0.02, -0.7],                       // rug in front of the desk
    ].map((p) => new THREE.Vector3(...p)),
};

// The whiteboard (and the Research panel). Edit the steps here; `now` marks where I am today.
export const ROADMAP = {
    title: 'Research roadmap',
    steps: [
        { title: 'Video Understanding', notes: ['video + language models', 'when does the answer happen?'] },
        { title: 'Egocentric Video Question Answering', notes: ["video from the wearer's eyes", 'questions about what I did and saw'], now: true },
    ],
    question: 'Can a model understand how people see and act?',
};

// Where the content comes from: the main page and the blog's post list (one place to edit).
export const SOURCES = { home: '../index.html', posts: '../blog/posts.json', homeUrl: '../' };

export const params = new URLSearchParams(location.search);
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canHover = matchMedia('(hover: hover)').matches;
