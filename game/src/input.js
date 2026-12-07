// Emberlight — the mouse: hover glow, cursor words, and click-to-walk.
// One job: turn pointer events into game coordinates and intents.

import { VIEW } from './config.js';

export class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.mouse = { x: -1, y: -1, inside: false };
    this.hover = null; // the hotspot under the cursor, or null
    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerdown', (e) => this.onDown(e));
    canvas.addEventListener('pointerleave', () => {
      this.mouse.inside = false;
      this.hover = null;
    });
  }

  // The canvas fills the window; map the event back to the 1280x720 world.
  toWorld(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const ox = (rect.width - VIEW.width * scale) / 2;
    const oy = (rect.height - VIEW.height * scale) / 2;
    return {
      x: (e.clientX - rect.left - ox) / scale,
      y: (e.clientY - rect.top - oy) / scale,
    };
  }

  hotspotAt(x, y) {
    const scene = this.game.currentScene();
    for (const h of scene.hotspots) {
      if (!h.when(this.game.flags)) continue;
      const dx = (x - h.x) / h.rx;
      const dy = (y - h.y) / h.ry;
      if (dx * dx + dy * dy <= 1) return h;
    }
    return null;
  }

  onMove(e) {
    const p = this.toWorld(e);
    this.mouse = { x: p.x, y: p.y, inside: true };
    this.hover = this.game.dialogueOpen() ? null : this.hotspotAt(p.x, p.y);
    this.canvas.style.cursor = this.hover ? 'pointer' : 'default';
  }

  onDown(e) {
    const p = this.toWorld(e);
    this.game.onPointerDown(p.x, p.y);
  }

  // The little label that follows the cursor over a hotspot.
  drawTooltip(ctx) {
    if (!this.hover || !this.mouse.inside) return;
    const text = this.hover.label;
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(text).width + 22;
    let x = Math.min(this.mouse.x + 16, VIEW.width - w - 8);
    let y = Math.max(this.mouse.y - 34, 8);
    ctx.fillStyle = 'rgba(10,8,20,0.92)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 28, 7);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe6a0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 11, y + 15);
  }
}
