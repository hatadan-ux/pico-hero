// Stage 3: Chapter 3 — Steamvale Town & Clockwork Port: Spin-King Pangolin (發條港：鐵甲旋風王)
window.LEVEL3 = {
  id: 3,
  theme: 'port',
  bgKey: 'bg_port',
  musicTrack: 'stage3',
  bossTrack: 'boss3',
  bossType: 'spinking',
  width: 5800,
  height: 720,
  groundY: 590,
  spawn: { x: 110, y: 490 },
  checkpoint: { x: 2860, y: 590 },
  bossTriggerX: 4620,
  bossArenaLeft: 4480,
  bossArenaRight: 5720,

  // Harbor pier segments with wide sea-channel gaps crossed by Spin Launchers & rotating gears!
  grounds: [
    { x: 0,    y: 590, w: 1080, h: 160 },
    { x: 1420, y: 590, w: 1020, h: 160 },
    { x: 2740, y: 590, w: 840,  h: 160 },
    { x: 3860, y: 590, w: 540,  h: 160 },
    { x: 4440, y: 590, w: 1360, h: 160 }
  ],

  // Clockwork Port wooden docks, rotating gear platforms, moving lifts, and Lele's gear-pipe shortcut!
  platforms: [
    // Opening pier & rotating brass gear platforms
    { x: 380,  y: 480, w: 170, h: 24, kind: 'wood' },
    { x: 630,  y: 400, w: 160, h: 24, kind: 'gear', gearDir: 1 },
    { x: 860,  y: 465, w: 160, h: 24, kind: 'wood' },

    // High bonus gear over the first Spin-Launcher harbor channel!
    { x: 1180, y: 385, w: 145, h: 24, kind: 'gear', gearDir: -1 },

    // Mid-port clockwork tower & Lele's narrow dock-crate secret tunnel (52px clearance above ground!)
    { x: 1760, y: 485, w: 340, h: 52, kind: 'log_ceiling', solid: true },
    { x: 1620, y: 410, w: 130, h: 22, kind: 'moving', moving: { axis: 'y', range: 95, speed: 2.0, phase: 0.2 } },
    { x: 1820, y: 315, w: 220, h: 24, kind: 'gear', gearDir: 1 },
    { x: 2130, y: 365, w: 180, h: 24, kind: 'wood' },

    // Second harbor channel: moving gear ferry
    { x: 2515, y: 505, w: 135, h: 22, kind: 'moving', moving: { axis: 'x', range: 95, speed: 2.0, phase: 0.8 } },

    // Post-checkpoint clockwork stadium approach
    { x: 3040, y: 465, w: 165, h: 24, kind: 'gear', gearDir: -1 },
    { x: 3290, y: 380, w: 170, h: 24, kind: 'wood' },

    // Over third sea channel (Spin Launcher leap!)
    { x: 3640, y: 410, w: 140, h: 24, kind: 'gear', gearDir: 1 },
    { x: 3960, y: 455, w: 175, h: 24, kind: 'wood' },
    { x: 4210, y: 385, w: 140, h: 24, kind: 'gear', gearDir: -1 },

    // Gear Stadium Boss Arena tactical ledges (bowl rim vantage points!)
    { x: 4600, y: 450, w: 165, h: 24, kind: 'gear', gearDir: 1 },
    { x: 5020, y: 365, w: 160, h: 22, kind: 'moving', moving: { axis: 'x', range: 85, speed: 1.7, phase: 0.5 } },
    { x: 5420, y: 450, w: 165, h: 24, kind: 'gear', gearDir: -1 }
  ],

  // Brand-new Stage 3 Beyblade Spin Launchers! (Launches hero in spinning-top mode across wide gaps!)
  launchers: [
    { x: 1005, y: 590, vx: 650, vy: -610 },
    { x: 3505, y: 590, vx: 660, vy: -620 }
  ],

  // Bouncy port springs / mushrooms
  mushrooms: [
    { x: 1510, y: 590, power: -780 },
    { x: 2340, y: 590, power: -780 },
    { x: 4320, y: 590, power: -780 }
  ],

  // Warm steam-spring healing puddle
  springs: [
    { x: 2800, y: 582, w: 145 }
  ],

  // Hint signposts
  signs: [
    { x: 920,  y: 590, i18nKey: 'toast_launcher_hint' },
    { x: 1680, y: 590, i18nKey: 'toast_tunnel_hint' }
  ],

  // Dew drops
  dews: [
    { x: 430, y: 435 }, { x: 490, y: 435 },
    { x: 685, y: 355 }, { x: 740, y: 355 },
    // Spin Launcher flight arc 1
    { x: 1130, y: 430 }, { x: 1210, y: 335 }, { x: 1295, y: 335 }, { x: 1370, y: 430 },
    // Inside Lele's secret tunnel
    { x: 1830, y: 562 }, { x: 1890, y: 562 }, { x: 1950, y: 562 }, { x: 2010, y: 562 },
    // High gears
    { x: 1885, y: 270 }, { x: 1950, y: 270 },
    { x: 2180, y: 320 }, { x: 2240, y: 320 },
    // Mid-port
    { x: 3095, y: 420 }, { x: 3155, y: 420 },
    { x: 3345, y: 335 }, { x: 3405, y: 335 },
    // Spin Launcher flight arc 2
    { x: 3630, y: 360 }, { x: 3710, y: 360 }, { x: 3790, y: 430 },
    { x: 4020, y: 410 }, { x: 4080, y: 410 }
  ],

  // 4 collectible Emerald Jam Crystals + 1 dropped by Spin-King = 5 total!
  crystals: [
    { x: 1250, y: 320, id: 1 }, // Reward on high gear during Spin Launcher flight!
    { x: 1930, y: 558, id: 2 }, // Secret inside Lele's narrow tunnel!
    { x: 1930, y: 250, id: 3 },
    { x: 4280, y: 325, id: 4 }
  ],

  // Clockwork Port enemies (including new spinning Mini Top-Slimes!)
  enemies: [
    { type: 'top',     x: 520,  y: 540, minX: 330,  maxX: 820 },
    { type: 'floater', x: 760,  y: 330, minX: 600,  maxX: 980 },
    { type: 'top',     x: 1580, y: 540, minX: 1450, maxX: 1730 },
    { type: 'slime',   x: 2180, y: 540, minX: 2110, maxX: 2390 },
    { type: 'floater', x: 2020, y: 250, minX: 1820, maxX: 2240 },
    { type: 'top',     x: 3120, y: 540, minX: 2960, maxX: 3420 },
    { type: 'hopper',  x: 3350, y: 335, minX: 3295, maxX: 3440 },
    { type: 'top',     x: 4040, y: 540, minX: 3890, maxX: 4340 }
  ],

  bossSpawn: { x: 5360, y: 465 }
};
