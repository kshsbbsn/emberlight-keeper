// Emberlight — shared constants and the item catalogue.
// One job: the numbers and names every other module agrees on.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 480; // where Mara's feet walk — high enough that she stays visible above the dialogue box
export const INVENTORY_Y = 648; // top of the inventory strip
export const DIALOGUE_Y = 508; // top of the dialogue box
export const WALK_SPEED = 300; // px per second

// The four things Mara can carry. Each has a canvas-drawn icon (see inventory.js).
export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Cold, heavy, and shaped like a lighthouse keyhole.' },
  'oil-can': { name: 'Oil Can', blurb: 'Lamp oil, sloshing. Enough for one long night.' },
  matches: { name: 'Matches', blurb: 'A box of matches, dry as tinder.' },
  'lens-cloth': { name: 'Lens Cloth', blurb: "Grandmother's soft cloth, smelling faintly of beeswax." },
};

// Objective lines, shown at the top of the screen as the story moves on.
export const OBJECTIVES = {
  start: 'The lamp is dark. Find a way to light it before the ship reaches the rocks.',
  key: 'You have the brass key. The lighthouse door — and the old chest — are locked.',
  oil: 'Oil in hand. The lamp still needs a flame.',
  oiled: 'The lamp is oiled. Light the wick — and mind the salt-hazed lens.',
  lit: 'The light is lit. The ship is safe.',
};
