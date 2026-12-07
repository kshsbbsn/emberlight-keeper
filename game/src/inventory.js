// Emberlight — the inventory strip: what Mara carries, and its little icons.
// One job: hold the items, draw them at the bottom of the screen, pick one up.

import { ITEMS, INVENTORY_Y } from './config.js';

const SLOT = 64;
const SLOT_GAP = 10;
const STRIP_X = 96; // the PACK label sits left of the slots, inside the strip

export class Inventory {
  constructor() {
    this.items = [];
    this.selected = null; // id of the item picked up, or null
  }

  has(id) { return this.items.includes(id); }
  add(id) { if (!this.has(id)) this.items.push(id); }
  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }

  slotRect(index) {
    return { x: STRIP_X + index * (SLOT + SLOT_GAP), y: INVENTORY_Y + 4, w: SLOT, h: SLOT };
  }

  slotAt(px, py) {
    for (let i = 0; i < 6; i += 1) {
      const r = this.slotRect(i);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
    }
    return -1;
  }

  clickAt(px, py) {
    const slot = this.slotAt(px, py);
    if (slot < 0 || slot >= this.items.length) return null;
    const id = this.items[slot];
    this.selected = this.selected === id ? null : id;
    return id;
  }

  draw(ctx, t, hideHint = false) {
    // Strip background.
    ctx.fillStyle = 'rgba(10,8,20,0.88)';
    ctx.fillRect(0, INVENTORY_Y, 1280, 72);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(0, INVENTORY_Y, 1280, 2);
    ctx.fillStyle = '#e8ddc8';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('PACK', 24, INVENTORY_Y + 36);
    for (let i = 0; i < 6; i += 1) {
      const r = this.slotRect(i);
      const id = this.items[i];
      ctx.fillStyle = id === this.selected ? 'rgba(255,216,140,0.35)' : 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = id === this.selected ? '#ffd98c' : 'rgba(232,221,200,0.4)';
      ctx.lineWidth = id === this.selected ? 3 : 1.5;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.stroke();
      if (id) drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, t);
    }
    // Hint about the selected item.
    if (hideHint) return;
    if (this.selected) {
      ctx.fillStyle = '#ffd98c';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText(`${ITEMS[this.selected].name} — ${ITEMS[this.selected].blurb}  (click a hotspot to use it)`, 580, INVENTORY_Y + 36);
    } else if (this.items.length === 0) {
      ctx.fillStyle = 'rgba(232,221,200,0.55)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText('Empty — click glowing things to pick them up.', 580, INVENTORY_Y + 36);
    }
  }
}

// Each icon is drawn, not loaded: a few shapes read at a glance.
export function drawItemIcon(ctx, id, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'brass-key') {
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -6, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(16, 12);
    ctx.moveTo(10, 5);
    ctx.lineTo(14, 1);
    ctx.moveTo(14, 9);
    ctx.lineTo(18, 5);
    ctx.stroke();
  } else if (id === 'oil-can') {
    ctx.fillStyle = '#7a8a9a';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(-14, -4);
    ctx.quadraticCurveTo(-14, -12, -6, -12);
    ctx.lineTo(8, -12);
    ctx.lineTo(14, -2);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a5566';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -12);
    ctx.lineTo(18, -18);
    ctx.stroke();
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath();
    ctx.arc(18, -18, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a63a3a';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(-14, -10, 28, 6);
    ctx.strokeStyle = '#f2e6c8';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 8 - 2, 2);
      ctx.lineTo(i * 8 + 2, 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8865a';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 8, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'lens-cloth') {
    ctx.fillStyle = '#dfe8f2';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.quadraticCurveTo(0, -16, 14, -8);
    ctx.quadraticCurveTo(18, 4, 10, 12);
    ctx.quadraticCurveTo(0, 16, -10, 12);
    ctx.quadraticCurveTo(-18, 4, -14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9fb4cc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.quadraticCurveTo(0, 4, 8, -2);
    ctx.stroke();
  }
  ctx.restore();
}
