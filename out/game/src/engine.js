// Emberlight — the engine: state, the walk, the talk, and the picture.
// One job: run the game. Scenes describe the world; art paints it; this drives it.

import { VIEW, GROUND_Y, DIALOGUE_Y, INVENTORY_Y, WALK_SPEED, OBJECTIVES } from './config.js';
import { SCENES, TOTAL_PUZZLES } from './scenes.js';
import { Inventory } from './inventory.js';
import { Input } from './input.js';
import { sfx, unlockAudio } from './audio.js';
import {
  paintDuskSky, paintSea, paintCliffGround, paintLighthouse, paintCottageExterior,
  paintCottageInterior, paintLampRoom, drawMara, drawBram,
  drawHotspotGlow, paintVignette,
} from './art.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scene = 'cliff';
    this.flags = {
      metBram: false, keyTaken: false, oilTaken: false, doorUnlocked: false,
      chestOpened: false, lampOiled: false, lensCleaned: false, lampLit: false,
    };
    this.inventory = new Inventory();
    this.input = new Input(canvas, this);
    this.sfx = sfx;
    this.mara = { x: 620, y: GROUND_Y, targetX: null, facing: 1, walking: false, phase: 0 };
    this.pendingHotspot = null;
    this.dialogue = null; // { lines, index, shown } — the typewriter state
    this.time = 0;
    this.startedAt = performance.now();
    this.solved = 0;
    this.ending = null; // { at } once the lamp is lit and the lines are done
    this.title = true; // the opening card, dismissed by the first click
    this.statusEl = document.getElementById('status');
    this.last = performance.now();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    requestAnimationFrame((t) => this.frame(t));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = VIEW.width * dpr;
    this.canvas.height = VIEW.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  currentScene() { return SCENES[this.scene]; }
  dialogueOpen() { return this.dialogue !== null; }

  objective() {
    if (this.flags.lampLit) return OBJECTIVES.lit;
    if (this.flags.lampOiled) return OBJECTIVES.oiled;
    if (this.flags.oilTaken) return OBJECTIVES.oil;
    if (this.flags.keyTaken) return OBJECTIVES.key;
    return OBJECTIVES.start;
  }

  goTo(scene) {
    this.scene = scene;
    this.mara.x = scene === 'cliff' ? 300 : scene === 'cottage' ? 200 : 760;
    this.mara.targetX = null;
    this.mara.walking = false;
    this.pendingHotspot = null;
    this.announce(`${this.currentScene().name}. ${this.objective()}`);
  }

  // Queue lines in the dialogue box; the typewriter reveals them one by one.
  say(lines) {
    this.dialogue = { lines, index: 0, shown: 0 };
    this.mara.walking = false;
    this.mara.targetX = null;
    this.pendingHotspot = null;
  }

  advanceDialogue() {
    const d = this.dialogue;
    const line = d.lines[d.index];
    if (d.shown < line.text.length) { d.shown = line.text.length; return; }
    d.index += 1;
    d.shown = 0;
    if (d.index >= d.lines.length) {
      this.dialogue = null;
      if (this.flags.lampLit && !this.ending) this.beginEnding();
    }
  }

  beginEnding() {
    if (this.ending) return;
    this.ending = { at: this.time };
    sfx.success();
  }

  restart() {
    this.flags = {
      metBram: false, keyTaken: false, oilTaken: false, doorUnlocked: false,
      chestOpened: false, lampOiled: false, lensCleaned: false, lampLit: false,
    };
    this.inventory = new Inventory();
    this.solved = 0;
    this.ending = null;
    this.dialogue = null;
    this.startedAt = performance.now();
    this.goTo('cliff');
  }

  announce(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }

  onPointerDown(x, y) {
    unlockAudio();
    if (this.title) { this.title = false; sfx.click(); this.announce(this.objective()); return; }
    if (this.ending) {
      // The ending card: a click anywhere starts the story over.
      if (this.time - this.ending.at > 1.2) this.restart();
      return;
    }
    if (this.dialogue) { this.advanceDialogue(); return; }
    if (y >= INVENTORY_Y) {
      const picked = this.inventory.clickAt(x, y);
      if (picked) sfx.click();
      return;
    }
    const hotspot = this.input.hotspotAt(x, y);
    if (hotspot) {
      this.pendingHotspot = hotspot;
      this.mara.targetX = hotspot.walkX;
      sfx.click();
      return;
    }
    // Plain ground: just walk there.
    const groundY = this.currentScene().groundY;
    if (y > groundY - 130 && y < INVENTORY_Y) {
      this.pendingHotspot = null;
      this.mara.targetX = Math.max(40, Math.min(VIEW.width - 40, x));
      sfx.step();
    }
  }

  update(dt) {
    this.time += dt;
    // The typewriter.
    if (this.dialogue) {
      const line = this.dialogue.lines[this.dialogue.index];
      if (line && this.dialogue.shown < line.text.length) {
        this.dialogue.shown = Math.min(line.text.length, this.dialogue.shown + dt * 46);
      }
    }
    // Mara's walk: glide to the target, then do what she came for.
    const m = this.mara;
    if (m.targetX !== null) {
      const dx = m.targetX - m.x;
      const step = WALK_SPEED * dt;
      m.walking = true;
      m.phase += dt;
      m.facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) <= step) {
        m.x = m.targetX;
        m.targetX = null;
        m.walking = false;
        const hotspot = this.pendingHotspot;
        this.pendingHotspot = null;
        if (hotspot) hotspot.act(this);
      } else {
        m.x += Math.sign(dx) * step;
      }
    } else {
      m.walking = false;
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.frame(t));
  }

  drawBackground() {
    const ctx = this.ctx;
    const t = this.time;
    if (this.scene === 'cliff') {
      paintDuskSky(ctx, t);
      paintSea(ctx, t);
      paintCliffGround(ctx);
      paintCottageExterior(ctx);
      paintLighthouse(ctx, t, this.flags.lampLit);
      drawBram(ctx, 430, GROUND_Y, t);
    } else if (this.scene === 'cottage') {
      paintCottageInterior(ctx, this.flags);
    } else {
      paintLampRoom(ctx, t, this.flags);
    }
  }

  draw() {
    const ctx = this.ctx;
    const t = this.time;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    this.drawBackground();
    // Hotspot glows, so everything usable can be seen at a glance — even while
    // a dialogue is open, the scene behind it must still read as playable.
    if (!this.title && !this.ending) {
      for (const h of this.currentScene().hotspots) {
        if (!h.when(this.flags)) continue;
        const warm = h.id !== 'window';
        drawHotspotGlow(ctx, h.x, h.y, h.rx, h.ry, t, warm);
      }
    }
    // Mara, walking the ground of the current scene.
    const groundY = this.currentScene().groundY;
    drawMara(ctx, this.mara.x, groundY, this.mara.walking, this.mara.phase, this.mara.facing);
    paintVignette(ctx);
    this.drawChrome();
    if (this.title) this.drawTitle();
    if (this.ending) this.drawEnding();
    this.input.drawTooltip(ctx);
  }

  drawChrome() {
    const ctx = this.ctx;
    const t = this.time;
    // Scene name and the current objective, top left.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(10,8,20,0.72)';
    ctx.beginPath();
    ctx.roundRect(16, 14, 560, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText(this.currentScene().name, 30, 38);
    ctx.fillStyle = '#e8ddc8';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(this.objective(), 30, 60);
    // Puzzles solved, top right.
    ctx.fillStyle = 'rgba(10,8,20,0.72)';
    ctx.beginPath();
    ctx.roundRect(VIEW.width - 176, 14, 160, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#e8ddc8';
    ctx.font = '600 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Puzzles  ${this.solved}/${TOTAL_PUZZLES}`, VIEW.width - 30, 36);
    ctx.textAlign = 'left';
    // The dialogue box, above the inventory strip.
    if (this.dialogue) {
      const d = this.dialogue;
      const line = d.lines[d.index];
      ctx.fillStyle = 'rgba(10,8,20,0.92)';
      ctx.beginPath();
      ctx.roundRect(90, DIALOGUE_Y, 1100, 128, 12);
      ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffd98c';
      ctx.font = '700 16px Georgia, serif';
      ctx.fillText(line.who, 116, DIALOGUE_Y + 30);
      ctx.fillStyle = '#f2e6c8';
      ctx.font = '18px Georgia, serif';
      this.wrapText(line.text.slice(0, Math.floor(d.shown)), 116, DIALOGUE_Y + 62, 1048, 26);
      ctx.fillStyle = 'rgba(232,221,200,0.6)';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(d.shown < line.text.length ? 'click to finish…' : 'click to continue ▸', 1164, DIALOGUE_Y + 112);
      ctx.textAlign = 'left';
    }
    this.inventory.draw(ctx, t, !!this.ending);
  }

  wrapText(text, x, y, maxWidth, lineHeight) {
    const ctx = this.ctx;
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
  }

  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8,6,18,0.78)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText('EMBERLIGHT', 640, 250);
    ctx.fillStyle = '#e8ddc8';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('The Keeper’s Last Night', 640, 296);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#c9c2ae';
    ctx.fillText('The lamp is dark, and a ship is due before dawn.', 640, 360);
    ctx.fillText('Click where Mara should walk. Click glowing things to talk,', 640, 390);
    ctx.fillText('take, and use what you carry. Relight the lighthouse.', 640, 418);
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('— Click to begin —', 640, 500);
    ctx.textAlign = 'left';
  }

  drawEnding() {
    const ctx = this.ctx;
    const elapsed = this.time - this.ending.at;
    const alpha = Math.min(1, elapsed / 1.2);
    ctx.fillStyle = `rgba(8,6,18,${0.72 * alpha})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    if (alpha < 1) return;
    const mins = Math.floor((performance.now() - this.startedAt) / 60000);
    const secs = Math.floor(((performance.now() - this.startedAt) / 1000) % 60);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 52px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT', 640, 280);
    ctx.fillStyle = '#e8ddc8';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(this.flags.lensCleaned
      ? 'The beam cuts clean across the sea — the ship turns toward the light, safe.'
      : 'The beam reaches the ship through the haze — she turns toward the light, safe.', 640, 330);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#c9c2ae';
    ctx.fillText(`Puzzles solved ${this.solved} of ${TOTAL_PUZZLES}  •  Time ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, 640, 390);
    ctx.fillText('Thank you for playing Emberlight.', 640, 424);
    ctx.fillStyle = '#ffd98c';
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('— Click to play again —', 640, 500);
    ctx.textAlign = 'left';
  }
}
