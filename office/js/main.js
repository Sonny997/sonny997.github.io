// Boot: the 2D layer comes up first, then the 3D room plugs into it.
import { byId } from './config.js';
import { showSceneError } from './ui.js';
import { enterOffice } from './lobby.js';
import { initScene } from './scene.js';
import './content.js';

// Deep links (#office, #publications, …) skip the lobby and start recording right away.
const initial = location.hash.slice(1);
if (initial === 'office') enterOffice(null, { instant: true });

try {
    await initScene();
} catch (err) {
    showSceneError(err);
}

if (byId[initial] && byId[initial].kind === 'panel') enterOffice(initial, { instant: true });
