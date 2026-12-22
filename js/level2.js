// Stage 2: Chapter 2 — Misty Orchard: KiKi the Greedy Tabby (迷霧果園：貪吃橘貓老大 KiKi)
window.LEVEL2 = {
  id: 2,
  theme: 'orchard',
  bgKey: 'bg_orchard',
  musicTrack: 'stage2',
  bossTrack: 'boss2',
  bossType: 'kiki',
  width: 5600,
  height: 720,
  groundY: 590,
  spawn: { x: 110, y: 490 },
  checkpoint: { x: 2740, y: 590 },
  bossTriggerX: 4460,
  bossArenaLeft: 4320,
  bossArenaRight: 5540,

  // Orchard ground segments with misty stream gaps
  grounds: [
    { x: 0,    y: 590, w: 1120, h: 160 },
    { x: 1340, y: 590, w: 1180, h: 160 },
    { x: 2660, y: 590, w: 720,  h: 160 },
    { x: 3560, y: 590, w: 620,  h: 160 },
    { x: 4280, y: 590, w: 1340, h: 160 }
  ],

  // Orchard canopy platforms, moving wooden lifts, and Lele's orchard hollow-log secret!
  platforms: [
    // Opening orchard branches
    { x: 380,  y: 480, w: 180, h: 24, kind: 'wood' },
    { x: 640,  y: 390, w: 180, h: 24, kind: 'grass' },
    { x: 890,  y: 455, w: 170, h: 24, kind: 'wood' },

    // Moving wooden platform across first misty stream (horizontal!)
    { x: 1150, y: 525, w: 130, h: 22, kind: 'moving', moving: { axis: 'x', range: 95, speed: 1.8, phase: 0 } },

    // Vertical fruit-picker lift up to high orchard canopy!
    { x: 1510, y: 440, w: 120, h: 22, kind: 'moving', moving: { axis: 'y', range: 110, speed: 1.9, phase: 0.4 } },
    { x: 1720, y: 315, w: 220, h: 24, kind: 'grass' },
    { x: 2020, y: 345, w: 210, h: 24, kind: 'wood' },

    // Lele's narrow orchard hollow-log secret tunnel (52px clearance above ground!)
    { x: 1840, y: 485, w: 340, h: 52, kind: 'log_ceiling', solid: true },

    // Moving bridge to checkpoint
    { x: 2535, y: 535, w: 115, h: 22, kind: 'bridge' },

    // Mid-orchard twin moving platforms & canopy route
    { x: 2940, y: 470, w: 160, h: 24, kind: 'wood' },
    { x: 3180, y: 380, w: 135, h: 22, kind: 'moving', moving: { axis: 'y', range: 95, speed: 2.1, phase: 1.2 } },
    { x: 3390, y: 510, w: 135, h: 22, kind: 'moving', moving: { axis: 'x', range: 85, speed: 2.0, phase: 2.0 } },

    // Pre-boss high orchard fruit grove
    { x: 3680, y: 445, w: 190, h: 24, kind: 'grass' },
    { x: 3940, y: 360, w: 190, h: 24, kind: 'wood' },
    { x: 4195, y: 540, w: 95,  h: 22, kind: 'bridge' },

    // KiKi Boss Arena tactical platforms (great for dodging pounces & leaping over batted fruits!)
    { x: 4520, y: 455, w: 170, h: 22, kind: 'wood' },
    { x: 4880, y: 370, w: 160, h: 22, kind: 'moving', moving: { axis: 'x', range: 70, speed: 1.6, phase: 0.7 } },
    { x: 5200, y: 455, w: 170, h: 22, kind: 'wood' }
  ],

  // Bouncy orchard mushrooms
  mushrooms: [
    { x: 1030, y: 590, power: -780 },
    { x: 2360, y: 590, power: -790 },
    { x: 4070, y: 590, power: -780 }
  ],

  // Warm spring puddles
  springs: [
    { x: 2690, y: 582, w: 145 }
  ],

  // Hint signposts
  signs: [
    { x: 1755, y: 590, i18nKey: 'toast_tunnel_hint' }
  ],

  // Dew drops
  dews: [
    { x: 440, y: 435 }, { x: 495, y: 435 },
    { x: 700, y: 345 }, { x: 755, y: 345 },
    { x: 950, y: 410 }, { x: 1000, y: 410 },
    { x: 1215, y: 460 }, { x: 1265, y: 460 },
    // High canopy
    { x: 1780, y: 270 }, { x: 1840, y: 270 }, { x: 1900, y: 270 },
    { x: 2080, y: 300 }, { x: 2140, y: 300 },
    // Inside Lele's hollow-log secret tunnel
    { x: 1910, y: 562 }, { x: 1970, y: 562 }, { x: 2030, y: 562 }, { x: 2090, y: 562 },
    // Mid orchard
    { x: 2990, y: 425 }, { x: 3050, y: 425 },
    { x: 3240, y: 290 }, { x: 3450, y: 450 },
    // Pre-boss grove
    { x: 3740, y: 400 }, { x: 3800, y: 400 },
    { x: 4000, y: 315 }, { x: 4060, y: 315 }
  ],

  // 4 collectible Amber Jam Crystals + 1 dropped by KiKi = 5 total!
  crystals: [
    { x: 730,  y: 325, id: 1 },
    { x: 2010, y: 558, id: 2 }, // Secret inside Lele's orchard hollow log!
    { x: 2120, y: 280, id: 3 },
    { x: 4035, y: 295, id: 4 }
  ],

  // Orchard Jam Monsters
  enemies: [
    { type: 'hopper', x: 520,  y: 540, minX: 340,  maxX: 780 },
    { type: 'floater',x: 840,  y: 340, minX: 680,  maxX: 1040 },
    { type: 'slime',  x: 1620, y: 540, minX: 1420, maxX: 1790 },
    { type: 'floater',x: 1940, y: 245, minX: 1740, maxX: 2180 },
    { type: 'hopper', x: 2290, y: 540, minX: 2195, maxX: 2470 },
    { type: 'slime',  x: 3020, y: 540, minX: 2860, maxX: 3310 },
    { type: 'floater',x: 3510, y: 340, minX: 3340, maxX: 3700 },
    { type: 'hopper', x: 3820, y: 540, minX: 3620, maxX: 4030 },
    { type: 'slime',  x: 3980, y: 540, minX: 3820, maxX: 4140 }
  ],

  bossSpawn: { x: 5200, y: 465 }
};
