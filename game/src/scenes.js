// Emberlight — the three places, their hotspots, and what each one does.
// One job: the world as data. The engine walks Mara there and runs the action.

import { bramLines, LINES } from './dialogue.js';

// A hotspot: where it glows, what the cursor says, where Mara stands to use it,
// and the action it runs once she arrives. `when` hides it when it no longer applies.
export const SCENES = {
  cliff: {
    name: 'The Cliff',
    groundY: 480,
    hotspots: [
      {
        id: 'bram', x: 430, y: 430, rx: 46, ry: 100, walkX: 500,
        label: 'Talk to Bram', when: () => true,
        act(g) { g.say(bramLines(g.flags)); g.flags.metBram = true; g.sfx.talk(); },
      },
      {
        id: 'doormat', x: 1031, y: 528, rx: 52, ry: 16, walkX: 960,
        label: 'Look under the doormat', when: (f) => !f.keyTaken,
        act(g) {
          g.flags.keyTaken = true;
          g.inventory.add('brass-key');
          g.sfx.pickup();
          g.say(LINES.keyFound);
          g.solved += 1;
        },
      },
      {
        id: 'oilcan', x: 323, y: 500, rx: 40, ry: 34, walkX: 380,
        label: 'Take the oil can', when: (f) => !f.oilTaken,
        act(g) {
          g.flags.oilTaken = true;
          g.inventory.add('oil-can');
          g.sfx.pickup();
          g.say(LINES.oilFound);
          g.solved += 1;
        },
      },
      {
        id: 'lighthouse-door', x: 1033, y: 486, rx: 34, ry: 40, walkX: 960,
        label: 'Enter the lighthouse', when: () => true,
        act(g) {
          if (!g.flags.keyTaken) { g.say(LINES.needKeyFirst); g.sfx.denied(); return; }
          if (!g.flags.doorUnlocked) {
            g.flags.doorUnlocked = true;
            g.sfx.unlock();
            g.say(LINES.doorUnlocked);
            g.solved += 1;
            return;
          }
          g.goTo('lamp');
        },
      },
      {
        id: 'cottage-door', x: 165, y: 486, rx: 40, ry: 40, walkX: 250,
        label: 'Enter the cottage', when: () => true,
        act(g) { g.sfx.click(); g.goTo('cottage'); },
      },
    ],
  },

  cottage: {
    name: "The Keeper's Cottage",
    groundY: 480,
    hotspots: [
      {
        id: 'chest', x: 715, y: 470, rx: 85, ry: 40, walkX: 640,
        label: 'Open the sea chest', when: () => true,
        act(g) {
          if (!g.flags.chestOpened) {
            if (!g.flags.keyTaken) { g.say(LINES.chestLocked); g.sfx.denied(); return; }
            g.flags.chestOpened = true;
            g.inventory.add('matches');
            g.inventory.add('lens-cloth');
            g.sfx.unlock();
            g.say(LINES.chestOpened);
            g.solved += 1;
            return;
          }
          g.say([{ who: 'Mara', text: 'The chest stands open — empty now, but for the smell of salt and beeswax.' }]);
        },
      },
      {
        id: 'portrait', x: 235, y: 210, rx: 60, ry: 75, walkX: 300,
        label: 'Look at the portrait', when: () => true,
        act(g) { g.say(LINES.portrait); },
      },
      {
        id: 'stove', x: 505, y: 450, rx: 95, ry: 70, walkX: 430,
        label: 'Warm hands at the stove', when: () => true,
        act(g) { g.say(LINES.stove); },
      },
      {
        id: 'window', x: 1010, y: 225, rx: 135, ry: 100, walkX: 950,
        label: 'Look out the window', when: () => true,
        act(g) { g.say(LINES.cottageWindow); },
      },
      {
        id: 'door', x: 95, y: 450, rx: 45, ry: 75, walkX: 170,
        label: 'Go back outside', when: () => true,
        act(g) { g.sfx.click(); g.goTo('cliff'); },
      },
    ],
  },

  lamp: {
    name: 'The Lamp Room',
    groundY: 480,
    hotspots: [
      {
        id: 'mechanism', x: 640, y: 480, rx: 95, ry: 60, walkX: 560,
        label: 'Work the lamp', when: () => true,
        act(g) {
          if (g.flags.lampLit) { g.say([{ who: 'Mara', text: 'The lamp burns bright and steady. The promise is kept.' }]); return; }
          if (!g.flags.lampOiled) {
            if (g.inventory.selected === 'oil-can' || g.inventory.has('oil-can')) {
              g.flags.lampOiled = true;
              g.inventory.remove('oil-can');
              g.sfx.pour();
              g.say(LINES.lampOiled);
              g.solved += 1;
              return;
            }
            g.say(LINES.lampDry);
            g.sfx.denied();
            return;
          }
          if (g.inventory.selected === 'matches' || g.inventory.has('matches')) {
            g.flags.lampLit = true;
            g.inventory.remove('matches');
            g.sfx.light();
            g.say(LINES.lit);
            g.solved += 1;
            g.beginEnding();
            return;
          }
          g.say(LINES.lampNeedsFlame);
          g.sfx.denied();
        },
      },
      {
        id: 'lens', x: 640, y: 340, rx: 110, ry: 105, walkX: 560,
        label: 'Clean the lens', when: (f) => !f.lampLit,
        act(g) {
          if (g.flags.lensCleaned) { g.say([{ who: 'Mara', text: 'The lens is clear as a second moon. The beam will carry for miles.' }]); return; }
          if (g.inventory.selected === 'lens-cloth' || g.inventory.has('lens-cloth')) {
            g.flags.lensCleaned = true;
            g.inventory.remove('lens-cloth');
            g.sfx.pickup();
            g.say(LINES.lensCleaned);
            g.solved += 1;
            return;
          }
          g.say(LINES.lensHazed);
        },
      },
      {
        id: 'window', x: 180, y: 225, rx: 95, ry: 110, walkX: 300,
        label: 'Look at the ship', when: () => true,
        act(g) { g.say(LINES.lampWindow); },
      },
      {
        id: 'stairs', x: 1240, y: 600, rx: 55, ry: 55, walkX: 1160,
        label: 'Climb back down', when: () => true,
        act(g) { g.sfx.click(); g.goTo('cliff'); },
      },
    ],
  },
};

export const TOTAL_PUZZLES = 7; // key, oil, door, chest, oiling, lighting — and cleaning the lens
