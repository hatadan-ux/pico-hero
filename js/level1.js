// Stage 1: Chapter 1 — Greengrass Slope (青草坡)
window.LEVEL1 = {
  width: 5200,
  height: 720,
  groundY: 590,
  spawn: { x: 110, y: 490 },
  checkpoint: { x: 2560, y: 590 },
  bossTriggerX: 4160,
  bossArenaLeft: 4040,
  bossArenaRight: 5160,

  // Ground segments (gaps are shallow streams/ditches with safe bounce or jump)
  grounds: [
    { x: 0,    y: 590, w: 1280, h: 160 },
    { x: 1410, y: 590, w: 1380, h: 160 },
    { x: 2920, y: 590, w: 980,  h: 160 },
    { x: 4000, y: 590, w: 1220, h: 160 }
  ],

  // Elevated platforms, wooden bridges, and the hollow-log ceiling (only Lele can fit beneath!)
  platforms: [
    // Intro tutorial hops
    { x: 420,  y: 485, w: 180, h: 24, kind: 'wood' },
    { x: 670,  y: 415, w: 170, h: 24, kind: 'wood' },
    { x: 930,  y: 465, w: 200, h: 24, kind: 'grass' },

    // Bridge over first stream
    { x: 1295, y: 550, w: 105, h: 22, kind: 'bridge' },

    // Mid-slope hillside & Lele's Hollow-Log Secret Tunnel!
    // Ceiling sits at y=495..538 leaving a 52px gap above ground (y=590) -> Lele (44px tall) fits right through!
    { x: 1720, y: 485, w: 340, h: 52, kind: 'log_ceiling', solid: true },
    { x: 1740, y: 380, w: 180, h: 24, kind: 'wood' },
    { x: 2060, y: 340, w: 190, h: 24, kind: 'grass' },

    // Climbing platforms before checkpoint
    { x: 2330, y: 460, w: 160, h: 24, kind: 'wood' },

    // Second stream stepping stones
    { x: 2795, y: 540, w: 115, h: 22, kind: 'bridge' },

    // High blueberry meadow section
    { x: 3060, y: 475, w: 190, h: 24, kind: 'grass' },
    { x: 3320, y: 390, w: 200, h: 24, kind: 'wood' },
    { x: 3590, y: 465, w: 180, h: 24, kind: 'grass' },

    // Bridge to Boss Arena
    { x: 3895, y: 555, w: 100, h: 22, kind: 'bridge' },

    // Boss Arena tactical platforms (for dodging & jumping)
    { x: 4240, y: 465, w: 160, h: 22, kind: 'wood' },
    { x: 4820, y: 465, w: 160, h: 22, kind: 'wood' }
  ],

  // Bouncy mushrooms
  mushrooms: [
    { x: 1160, y: 590, power: -760 },
    { x: 2260, y: 590, power: -780 },
    { x: 3770, y: 590, power: -760 }
  ],

  // Warm spring puddle (heals team, especially Qiuqiu!)
  springs: [
    { x: 2460, y: 582, w: 140 }
  ],

  // Hint signposts
  signs: [
    { x: 1640, y: 590, i18nKey: 'toast_tunnel_hint' }
  ],

  // Dew drops (collectibles)
  dews: [
    // Opening arc
    { x: 340, y: 540 }, { x: 470, y: 440 }, { x: 520, y: 440 }, { x: 570, y: 440 },
    { x: 720, y: 370 }, { x: 770, y: 370 },
    { x: 990, y: 420 }, { x: 1040, y: 420 }, { x: 1090, y: 420 },
    // Over first stream
    { x: 1325, y: 485 }, { x: 1370, y: 485 },
    // Inside Lele's hollow-log tunnel
    { x: 1790, y: 562 }, { x: 1850, y: 562 }, { x: 1910, y: 562 }, { x: 1970, y: 562 },
    // Above the log
    { x: 1800, y: 335 }, { x: 1860, y: 335 },
    { x: 2110, y: 295 }, { x: 2165, y: 295 }, { x: 2220, y: 295 },
    // Mid-stage
    { x: 2380, y: 415 }, { x: 2430, y: 415 },
    { x: 2825, y: 480 }, { x: 2875, y: 480 },
    // Blueberry meadow
    { x: 3120, y: 430 }, { x: 3180, y: 430 },
    { x: 3380, y: 345 }, { x: 3440, y: 345 },
    { x: 3650, y: 420 }, { x: 3710, y: 420 },
    { x: 3920, y: 495 }, { x: 3965, y: 495 }
  ],

  // 5 Collectible Jam Crystals (4 hidden/reward in stage + 1 dropped by Boss!)
  crystals: [
    { x: 755,  y: 350, id: 1 },
    { x: 1890, y: 558, id: 2 }, // Secret inside Lele's narrow hollow-log tunnel!
    { x: 2160, y: 275, id: 3 },
    { x: 3420, y: 325, id: 4 }
  ],

  // Jam Monsters patrolling Greengrass Slope
  enemies: [
    { type: 'slime',  x: 610,  y: 540, minX: 460,  maxX: 820 },
    { type: 'hopper', x: 1020, y: 420, minX: 935,  maxX: 1110 },
    { type: 'slime',  x: 1560, y: 540, minX: 1440, maxX: 1690 },
    { type: 'floater',x: 1960, y: 360, minX: 1820, maxX: 2140 },
    { type: 'hopper', x: 2200, y: 540, minX: 2080, maxX: 2360 },
    { type: 'slime',  x: 3090, y: 540, minX: 2950, maxX: 3320 },
    { type: 'floater',x: 3420, y: 310, minX: 3280, maxX: 3600 },
    { type: 'slime',  x: 3620, y: 540, minX: 3460, maxX: 3830 }
  ],

  bossSpawn: { x: 4860, y: 470 }
};
