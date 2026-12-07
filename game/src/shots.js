// Emberlight — the screenshot scenes behind ?shot=cliff|cottage|lamp|ending.
// One job: put the game into a real, playable state for the camera.
// Each preset is a state the player reaches by playing: the items were picked up,
// the flags were earned, the dialogue is a line the game really says. Nothing here
// is drawn for the screenshot alone — it is the same game, fast-forwarded.

import { LINES, bramLines } from './dialogue.js';

function finishTyping(game) {
  if (game.dialogue) {
    const d = game.dialogue;
    d.shown = d.lines[d.index].text.length;
  }
}

export function stageShot(name, game) {
  game.title = false;
  game.ending = null;
  game.dialogue = null;
  game.inventory.selected = null;
  const g = game;

  if (name === 'cottage') {
    g.scene = 'cottage';
    g.flags.keyTaken = true;
    g.flags.chestOpened = true;
    g.inventory.add('brass-key');
    g.inventory.add('matches');
    g.inventory.add('lens-cloth');
    g.solved = 3;
    g.mara.x = 620;
    g.mara.facing = 1;
    g.say(LINES.chestOpened);
    finishTyping(g);
    return;
  }
  if (name === 'lamp') {
    g.scene = 'lamp';
    g.flags.keyTaken = true;
    g.flags.oilTaken = true;
    g.flags.doorUnlocked = true;
    g.flags.chestOpened = true;
    g.flags.lampOiled = true;
    g.inventory.add('oil-can');
    g.inventory.add('matches');
    g.solved = 5;
    g.mara.x = 470;
    g.mara.facing = 1;
    g.say(LINES.lampNeedsFlame);
    finishTyping(g);
    return;
  }
  if (name === 'ending') {
    g.scene = 'cliff';
    g.flags.keyTaken = true;
    g.flags.oilTaken = true;
    g.flags.doorUnlocked = true;
    g.flags.chestOpened = true;
    g.flags.lampOiled = true;
    g.flags.lensCleaned = true;
    g.flags.lampLit = true;
    g.solved = 7; // every puzzle done: key, oil, door, chest, oiling, lens, lighting
    g.mara.x = 760;
    g.mara.facing = 1;
    g.ending = { at: -10 }; // long enough ago that the card is fully visible
    g.startedAt = performance.now() - (4 * 60 + 12) * 1000; // a 04:12 playthrough
    return;
  }
  // The cover: the cliff at dusk, Bram talking, key and oil already in the pack.
  g.scene = 'cliff';
  g.flags.metBram = true;
  g.flags.keyTaken = true;
  g.flags.oilTaken = true;
  g.inventory.add('brass-key');
  g.inventory.add('oil-can');
  g.solved = 2;
  g.mara.x = 520;
  g.mara.facing = -1;
  g.say(bramLines(g.flags));
  finishTyping(g);
}
