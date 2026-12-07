// Emberlight — every line anyone says, and what Bram remembers.
// One job: pick the right words for the moment. The engine shows them.

export function bramLines(flags) {
  if (flags.lampLit) {
    return [
      { who: 'Bram', text: 'There she burns! Look at her go — the ship will see us ten miles out.' },
      { who: 'Mara', text: 'We did it, Bram. The light is home again.' },
      { who: 'Bram', text: 'Your grandmother would be proud, keeper. Now — hot tea, before the cold sets in.' },
    ];
  }
  if (flags.lampOiled) {
    return [
      { who: 'Bram', text: 'The lamp is oiled? Then all she wants is a flame, Mara. Strike a match and be quick — that ship is close.' },
      { who: 'Mara', text: 'If the lens is still hazed, the beam will be weak. I should clean it first.' },
    ];
  }
  if (flags.keyTaken) {
    return [
      { who: 'Bram', text: 'You found the key, eh? Good hands, those. The chest in the cottage holds your grandmother’s matches.' },
      { who: 'Mara', text: 'And the oil can by the crate — the lamp’s reservoir has been dry for days.' },
      { who: 'Bram', text: 'Aye. Oil her, then light her. The ship won’t wait for the tide.' },
    ];
  }
  if (flags.metBram) {
    return [
      { who: 'Bram', text: 'Still here? The key is under the lighthouse doormat, Mara. Your grandmother always hid it there.' },
      { who: 'Mara', text: 'Under the doormat. Of course. I’ll fetch it now.' },
    ];
  }
  return [
    { who: 'Bram', text: 'Mara! Thank the tide you’re here. The lamp went dark an hour ago, and there’s a ship due before dawn.' },
    { who: 'Mara', text: 'Dark? Grandmother kept that lamp burning forty years. What happened?' },
    { who: 'Bram', text: 'The wick ran dry, the oil’s gone, and the door’s locked — key’s under the doormat, where it always was.' },
    { who: 'Mara', text: 'Then I’ll find the key, oil the lamp, and light it. Hold the shore for me, Bram.' },
  ];
}

export const LINES = {
  keyFound: [
    { who: 'Mara', text: 'A brass key, cold as the sea air. This opens the lighthouse door — and the old chest, I’d wager.' },
  ],
  oilFound: [
    { who: 'Mara', text: 'The oil can — still half full. Grandmother never let the lamp run dry… until tonight.' },
  ],
  doorLocked: [
    { who: 'Mara', text: 'Locked. The keyhole is old brass, shaped like a lighthouse. I need the key.' },
  ],
  doorUnlocked: [
    { who: 'Mara', text: 'The key turns with a sound like a sigh. The lamp room waits above.' },
  ],
  chestLocked: [
    { who: 'Mara', text: 'Locked tight. The same brass key should fit — grandmother used one key for everything.' },
  ],
  chestOpened: [
    { who: 'Mara', text: 'Matches — and grandmother’s lens cloth, soft as ever. She always said: a hazy lens is a dim light.' },
  ],
  portrait: [
    { who: 'Mara', text: 'Grandmother, keeper before me. “A lighthouse is a promise,” she used to say. “Keep it, even on the darkest night.”' },
  ],
  stove: [
    { who: 'Mara', text: 'The stove is cold. Tea can wait — the ship cannot.' },
  ],
  cottageWindow: [
    { who: 'Mara', text: 'Through the glass: the ship’s lights, closer than an hour ago. Hurry, Mara.' },
  ],
  lampDry: [
    { who: 'Mara', text: 'The reservoir is dry as bone. It needs lamp oil — the can by the crate, outside.' },
  ],
  lampOiled: [
    { who: 'Mara', text: 'Oil glugs into the reservoir. The wick drinks it in. Now — a flame.' },
  ],
  lampNeedsFlame: [
    { who: 'Mara', text: 'The wick is oiled and ready. It needs a flame — matches, from the chest.' },
  ],
  lensHazed: [
    { who: 'Mara', text: 'Salt haze clouds the lens. The beam would be weak. Grandmother’s cloth would clear it.' },
  ],
  lensCleaned: [
    { who: 'Mara', text: 'The cloth sweeps the haze away. The lens shines like a second moon.' },
  ],
  lampWindow: [
    { who: 'Mara', text: 'The ship is close now — I can see her lanterns. Light the lamp, Mara. Light it now.' },
  ],
  wrongItem: [
    { who: 'Mara', text: 'That won’t help here.' },
  ],
  needKeyFirst: [
    { who: 'Mara', text: 'I should find the key first — Bram said it’s under the doormat.' },
  ],
  lit: [
    { who: 'Mara', text: 'The match catches — the wick blooms — and the great lens wakes.' },
    { who: 'Mara', text: 'Light pours over the sea. Out there, the ship turns toward us, safe.' },
    { who: 'Mara', text: 'Grandmother’s promise, kept. The light is home.' },
  ],
};
