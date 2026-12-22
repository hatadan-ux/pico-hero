// Stage 4: Chapter 4 — Whispering Woods & Dark Matter Starship: Boros + Saitama Serious Punch!
window.LEVEL4 = {
  id: 4,
  theme: 'starship',
  bgKey: 'bg_starship',
  musicTrack: 'stage4',
  bossTrack: 'boss4',
  bossType: 'boros',
  saitamaUses: 3, // Limited to 3 Serious Punch summons per run!
  width: 6000,
  height: 720,
  groundY: 590,
  spawn: { x: 110, y: 490 },
  checkpoint: { x: 3020, y: 590 }, // Starship boarding deck!
  bossTriggerX: 4780,
  bossArenaLeft: 4640,
  bossArenaRight: 5920,

  // First half: Whispering Woods mossy ground; Second half (x >= 2920): Dark Matter Starship metal deck!
  grounds: [
    { x: 0,    y: 590, w: 1160, h: 160 },
    { x: 1420, y: 590, w: 1220, h: 160 },
    { x: 2920, y: 590, w: 860,  h: 160 },
    { x: 4040, y: 590, w: 500,  h: 160 },
    { x: 4600, y: 590, w: 1420, h: 160 }
  ],

  // Whispering Woods giant branches + Starship energy platforms + Lele secret ventilation duct!
  platforms: [
    // Whispering Woods opening
    { x: 380,  y: 480, w: 180, h: 24, kind: 'grass' },
    { x: 660,  y: 395, w: 180, h: 24, kind: 'wood' },
    { x: 940,  y: 455, w: 170, h: 24, kind: 'grass' },

    // High glowing mushroom canopy over first chasm (reached with Anti-Gravity Beam!)
    { x: 1210, y: 370, w: 160, h: 24, kind: 'wood' },

    // Mid-forest hollow giant root for Lele (52px clearance!)
    { x: 1820, y: 485, w: 340, h: 52, kind: 'log_ceiling', solid: true },
    { x: 1640, y: 405, w: 130, h: 22, kind: 'moving', moving: { axis: 'y', range: 95, speed: 2.0, phase: 0 } },
    { x: 1860, y: 305, w: 220, h: 24, kind: 'grass' },
    { x: 2200, y: 380, w: 190, h: 24, kind: 'wood' },

    // Boarding Dark Matter Starship (x >= 2920): alien alloy & moving plasma lifts!
    { x: 2700, y: 450, w: 140, h: 22, kind: 'moving', moving: { axis: 'x', range: 90, speed: 2.1, phase: 0.5 } },
    { x: 3200, y: 465, w: 180, h: 22, kind: 'alien' },
    { x: 3480, y: 375, w: 180, h: 22, kind: 'alien' },
    { x: 3820, y: 430, w: 145, h: 22, kind: 'moving', moving: { axis: 'y', range: 90, speed: 2.2, phase: 1.0 } },
    { x: 4160, y: 455, w: 180, h: 22, kind: 'alien' },
    { x: 4410, y: 385, w: 140, h: 22, kind: 'alien' },

    // Boros Starship Bridge Arena tactical platforms (great for jumping above Collapsing Star Roaring Cannon!)
    { x: 4780, y: 430, w: 175, h: 22, kind: 'alien' },
    { x: 5180, y: 340, w: 175, h: 22, kind: 'moving', moving: { axis: 'x', range: 90, speed: 1.8, phase: 0.4 } },
    { x: 5580, y: 430, w: 175, h: 22, kind: 'alien' }
  ],

  // Anti-Gravity Tractor Beams! (Standing inside lifts you smoothly upward!)
  gravityBeams: [
    { x: 1180, y: 240, w: 110, h: 360 },
    { x: 2660, y: 220, w: 115, h: 380 },
    { x: 3810, y: 220, w: 115, h: 380 }
  ],

  // Bouncy glowing forest mushrooms
  mushrooms: [
    { x: 1510, y: 590, power: -790 },
    { x: 2480, y: 590, power: -790 }
  ],

  // Warm spring puddle right at the Starship boarding checkpoint!
  springs: [
    { x: 2960, y: 582, w: 145 }
  ],

  // Hint signposts
  signs: [
    { x: 240,  y: 590, i18nKey: 'toast_saitama_hint' },
    { x: 1730, y: 590, i18nKey: 'toast_tunnel_hint' }
  ],

  // Dew drops
  dews: [
    { x: 440, y: 435 }, { x: 500, y: 435 },
    { x: 720, y: 350 }, { x: 780, y: 350 },
    { x: 1235, y: 325 }, { x: 1295, y: 325 },
    // Inside Lele's secret root tunnel
    { x: 1890, y: 562 }, { x: 1950, y: 562 }, { x: 2010, y: 562 }, { x: 2070, y: 562 },
    // High canopy
    { x: 1920, y: 260 }, { x: 1985, y: 260 },
    // Starship deck
    { x: 3260, y: 420 }, { x: 3320, y: 420 },
    { x: 3540, y: 330 }, { x: 3600, y: 330 },
    { x: 4220, y: 410 }, { x: 4280, y: 410 }
  ],

  // 4 collectible Starlight Amethyst Jam Crystals + 1 gifted by Boros = 5 total!
  crystals: [
    { x: 1285, y: 295, id: 1 },
    { x: 1990, y: 558, id: 2 }, // Secret inside Lele's narrow tunnel!
    { x: 1965, y: 245, id: 3 },
    { x: 3570, y: 310, id: 4 }
  ],

  // Three iconic One-Punch Man Tiger-level Monsters (虎級怪人)!
  enemies: [
    { type: 'crablante', x: 540,  y: 536, minX: 340,  maxX: 860 },
    { type: 'kombu',     x: 980,  y: 536, minX: 840,  maxX: 1120 },
    { type: 'gorilla',   x: 1620, y: 530, minX: 1450, maxX: 1790 },
    { type: 'kombu',     x: 1950, y: 255, minX: 1865, maxX: 2060 },
    { type: 'crablante', x: 2260, y: 536, minX: 2170, maxX: 2560 },
    { type: 'gorilla',   x: 3280, y: 530, minX: 3120, maxX: 3660 },
    { type: 'kombu',     x: 3520, y: 325, minX: 3485, maxX: 3640 },
    { type: 'crablante', x: 4160, y: 536, minX: 4060, maxX: 4480 },
    { type: 'gorilla',   x: 4320, y: 530, minX: 4080, maxX: 4510 }
  ],

  bossSpawn: { x: 5560, y: 450 }
};
