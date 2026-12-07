// Emberlight — the entry point: start the game, and stage a screenshot scene
// when the page is opened with ?shot=<name> (see shots.js).

import { Game } from './engine.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  // Let one frame run so the canvas is sized, then put the game in its pose.
  requestAnimationFrame(() => stageShot(shot, game));
}
