// Entities, Trio Physics, Partner Assists, Jam Monsters, Boss & Particles
window.GameEntities = (function () {
  const GRAVITY = 1520;

  const HERO_SPECS = [
    {
      id: 'jonathan',
      w: 34, h: 78,
      speed: 290, jump: -600, maxJumps: 1,
      dmgScale: 1.0,
      spriteKey: 'jonathan',
      drawW: 48, drawH: 84
    },
    {
      id: 'qiuqiu',
      w: 44, h: 66,
      speed: 225, jump: -525, maxJumps: 1,
      dmgScale: 0.5, // Sturdy capybara defense
      spriteKey: 'qiuqiu',
      drawW: 54, drawH: 72
    },
    {
      id: 'lele',
      w: 30, h: 42, // Fits cleanly under the 52px hollow log!
      speed: 355, jump: -585, maxJumps: 2, // Double jump!
      dmgScale: 1.0,
      spriteKey: 'lele',
      drawW: 40, drawH: 48
    }
  ];

  function rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  class WorldState {
    constructor(levelData) {
      this.setLevel(levelData);
    }

    setLevel(levelData) {
      this.level = levelData;
      // Preserve base positions for moving platforms
      for (const plat of this.level.platforms) {
        if (plat.baseX === undefined) plat.baseX = plat.x;
        if (plat.baseY === undefined) plat.baseY = plat.y;
        plat.x = plat.baseX;
        plat.y = plat.baseY;
        plat.dx = 0;
        plat.dy = 0;
      }
      this.reset(false);
    }

    reset(fromCheckpoint = false) {
      if (this.bossVictoryTimer) {
        clearTimeout(this.bossVictoryTimer);
        this.bossVictoryTimer = null;
      }
      const startPos = fromCheckpoint && this.checkpointReached
        ? { x: this.level.checkpoint.x, y: this.level.checkpoint.y - 90 }
        : { x: this.level.spawn.x, y: this.level.spawn.y };

      this.activeIdx = 0; // 0: Jonathan, 1: Qiuqiu, 2: Lele
      const spec = HERO_SPECS[0];
      this.player = {
        x: startPos.x,
        y: startPos.y,
        w: spec.w,
        h: spec.h,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        jumpsLeft: spec.maxJumps,
        invulnTimer: 0,
        actionTimer: 0,
        actionCooldown: 0,
        dashTimer: 0,
        spinLaunchTimer: 0,
        shieldTimer: 0,
        shieldPoseTimer: 0,
        slingshotPoseTimer: 0,
        animState: 'idle',
        animTime: 0,
        idleTimer: 0,
        spinAngle: 0,
        doubleJumpSpin: 0,
        stepDustTimer: 0,
        squashX: 1,
        squashY: 1
      };
      this.afterimages = [];

      this.hp = 500;
      this.maxHp = 500;
      this.bond = fromCheckpoint ? this.bond : 0;
      this.dewCount = fromCheckpoint ? this.dewCount : 0;
      this.crystalCount = fromCheckpoint ? this.crystalCount : 0;
      this.purifiedCount = fromCheckpoint ? this.purifiedCount : 0;
      this.elapsed = fromCheckpoint ? this.elapsed : 0;

      // Partner assist cooldowns
      this.assistQiuqiuCd = 0;
      this.assistLeleCd = 0;
      this.assistQiuqiuMaxCd = 4.0;
      this.assistLeleMaxCd = 3.2;

      // Stage 4 Saitama "Serious Punch" Ultimate (strictly 3 uses per run!)
      if (window.SaitamaVideo) window.SaitamaVideo.stop();
      if (window.AudioEngine && window.AudioEngine.setMusicIntensity) window.AudioEngine.setMusicIntensity(0);
      this.shipMusicSwitched = false;
      if (!fromCheckpoint) {
        this.saitamaUsesLeft = this.level.saitamaUses || 0;
      }
      this.saitamaAnim = {
        active: false,
        timer: 0,
        duration: 5.05,
        impacted: false,
        pendingBossVictory: false,
        callbacks: null
      };

      // Companion visual followers
      this.companions = [
        { charIdx: 1, x: startPos.x - 52, y: startPos.y + 12, facing: 1, bob: 0, activeFX: 0 },
        { charIdx: 2, x: startPos.x - 94, y: startPos.y + 34, facing: 1, bob: 1.5, activeFX: 0 }
      ];

      this.projectiles = []; // Player slingshot shots & chili clouds
      this.enemyShots = [];  // Water spheres from slimes / boss
      this.particles = [];
      this.floatingTexts = [];
      this.critters = [];    // Cute purified animals hopping away

      if (!fromCheckpoint) {
        this.checkpointReached = false;
        this.dews = this.level.dews.map(d => ({ x: d.x, y: d.y, collected: false, bob: Math.random() * 6 }));
        this.crystals = this.level.crystals.map(c => ({ x: c.x, y: c.y, id: c.id, collected: false, bob: Math.random() * 6 }));
      }

      this.enemies = this.level.enemies.map((e, i) => ({
        id: i,
        type: e.type,
        x: e.x,
        y: e.y,
        baseY: e.y,
        w: e.type === 'gorilla' ? 58 : (e.type === 'crablante' ? 54 : (e.type === 'kombu' ? 48 : (e.type === 'slime' ? 46 : 40))),
        h: e.type === 'gorilla' ? 60 : (e.type === 'kombu' ? 54 : (e.type === 'crablante' ? 50 : (e.type === 'slime' ? 40 : 38))),
        vx: e.type === 'crablante' ? 115 : (e.type === 'hopper' ? 90 : (e.type === 'gorilla' ? 75 : 70)),
        vy: 0,
        minX: e.minX,
        maxX: e.maxX,
        hp: e.type === 'gorilla' ? 64 : (e.type === 'crablante' ? 44 : (e.type === 'kombu' ? 42 : (e.type === 'slime' ? 36 : 24))),
        maxHp: e.type === 'gorilla' ? 64 : (e.type === 'crablante' ? 44 : (e.type === 'kombu' ? 42 : (e.type === 'slime' ? 36 : 24))),
        shootTimer: 1.6 + Math.random() * 1.5,
        hopTimer: 0.8 + Math.random() * 1.0,
        attackTimer: 0,
        slamTimer: 0,
        stunTimer: 0,
        hurtFlash: 0,
        alive: true,
        anim: Math.random() * 6
      }));

      // Boss state
      const isKiki = this.level.bossType === 'kiki';
      const isSpinKing = this.level.bossType === 'spinking';
      const isBoros = this.level.bossType === 'boros';
      this.bossStarted = false;
      this.bossDefeated = false;
      this.boss = {
        type: isBoros ? 'boros' : (isSpinKing ? 'spinking' : (isKiki ? 'kiki' : 'slime')),
        x: this.level.bossSpawn.x,
        y: this.level.bossSpawn.y,
        w: isBoros ? 124 : (isSpinKing ? 118 : (isKiki ? 116 : 112)),
        h: isBoros ? 136 : (isSpinKing ? 106 : (isKiki ? 104 : 98)),
        vx: isBoros ? -140 : (isSpinKing ? -135 : (isKiki ? -125 : -95)),
        vy: 0,
        hp: isBoros ? 480 : (isSpinKing ? 340 : (isKiki ? 300 : 260)),
        maxHp: isBoros ? 480 : (isSpinKing ? 340 : (isKiki ? 300 : 260)),
        spinGauge: isSpinKing ? 100 : 0,
        maxSpin: 100,
        spinDashTimer: 0,
        wobbleTimer: 0,
        // Boros 3-phase fields
        armorBroken: false,
        meteorBurst: false,
        armorShatterTimer: 0,
        armorShards: [],
        borosAfterimages: [],
        beamChargeTimer: 0,
        beamFireTimer: 0,
        meteorDashTimer: 0,
        state: 'idle',
        timer: 1.2,
        spitTimer: 0,
        stunTimer: 0,
        hurtFlash: 0,
        facing: -1,
        anim: 0,
        alive: true
      };

      this.cameraX = Math.max(0, startPos.x - 320);
      this.shakeTimer = 0;
      this.springHealCooldown = 0;
      this.toastText = '';
      this.toastTimer = 0;
      this.shownSigns = {};
    }

    showToast(text, duration = 2.6) {
      this.toastText = text;
      this.toastTimer = duration;
    }

    addFloatText(x, y, text, color = '#fff5cc') {
      this.floatingTexts.push({ x, y, text, color, vy: -55, life: 1.05, maxLife: 1.05 });
    }

    spawnParticles(x, y, count, color, speed = 150, size = 5, gravity = 280) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.7) * speed;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: size * (0.6 + Math.random() * 0.7),
          color,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          gravity
        });
      }
    }

    // Check if switching to a taller character would collide with a solid ceiling (like the hollow log)
    canFitHeight(newH) {
      const p = this.player;
      const testBox = { x: p.x, y: p.y + p.h - newH, w: p.w, h: newH };
      for (const plat of this.level.platforms) {
        if (plat.solid && rectOverlap(testBox, plat)) return false;
      }
      return true;
    }

    switchLeader(targetIdx) {
      if (targetIdx === this.activeIdx) return false;
      const newSpec = HERO_SPECS[targetIdx];
      if (!this.canFitHeight(newSpec.h)) {
        this.showToast(window.I18N.lang === 'zh'
          ? '樹洞太窄了，出去之後再切換角色吧！'
          : 'Too narrow inside the hollow log! Exit first to switch!', 1.8);
        return false;
      }
      const p = this.player;
      const oldBottom = p.y + p.h;
      const oldCenterX = p.x + p.w / 2;
      this.activeIdx = targetIdx;
      p.w = newSpec.w;
      p.h = newSpec.h;
      p.x = oldCenterX - p.w / 2;
      p.y = oldBottom - p.h;
      p.jumpsLeft = p.onGround ? newSpec.maxJumps : Math.min(p.jumpsLeft, newSpec.maxJumps);
      p.squashX = 1.25;
      p.squashY = 0.78;

      // Update companion indices
      const others = [0, 1, 2].filter(i => i !== targetIdx);
      this.companions[0].charIdx = others[0];
      this.companions[1].charIdx = others[1];

      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, '#ffe48a', 140, 5, 60);
      window.AudioEngine.sfx.switchChar();
      return true;
    }

    triggerPrimaryAction() {
      const p = this.player;
      if (p.actionCooldown > 0) return;

      if (this.activeIdx === 0) {
        // Jonathan: Rapid Slingshot
        p.actionCooldown = 0.26;
        p.actionTimer = 0.26;
        p.slingshotPoseTimer = 0.34;
        p.squashX = 1.22; p.squashY = 0.85;
        this.projectiles.push({
          kind: 'pebble',
          x: p.x + (p.facing > 0 ? p.w + 8 : -14),
          y: p.y + p.h * 0.42,
          vx: p.facing * 640,
          vy: -55,
          r: 7,
          dmg: 14,
          life: 1.0
        });
        this.spawnParticles(p.x + p.w / 2 + p.facing * 22, p.y + p.h * 0.42, 7, '#ffd87a', 110, 4, 80);
        window.AudioEngine.sfx.slingshot();
      } else if (this.activeIdx === 1) {
        // Qiuqiu: Hot Spring Barrier (不動如山 + 溫泉結界)
        p.actionCooldown = 2.6;
        p.shieldTimer = 2.3;
        p.shieldPoseTimer = 1.35;
        p.squashX = 1.35; p.squashY = 0.68;
        this.healParty(35);
        this.calmNearbyEnemies(p.x + p.w / 2, p.y + p.h / 2, 150);
        this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 22, '#d6f8ff', 150, 7, -70);
        window.AudioEngine.sfx.hotspring();
      } else if (this.activeIdx === 2) {
        // Lele: Gale Chili-Powder Dash (迴旋疾風衝 + 噴嚏辣椒粉)
        p.actionCooldown = 1.15;
        p.dashTimer = 0.34;
        p.vx = p.facing * 680;
        p.vy = Math.min(p.vy, -75);
        p.squashX = 1.38; p.squashY = 0.72;
        this.spawnChiliCloud(p.x + p.w / 2 + p.facing * 26, p.y + p.h * 0.45, p.facing);
        window.AudioEngine.sfx.chiliDash();
      }
    }

    triggerAssistQiuqiu() {
      if (this.assistQiuqiuCd > 0) return;
      this.assistQiuqiuCd = this.assistQiuqiuMaxCd;
      const p = this.player;
      p.shieldTimer = Math.max(p.shieldTimer, 2.4);
      if (this.activeIdx === 1) {
        p.shieldPoseTimer = 1.35;
      }
      this.healParty(30);
      this.calmNearbyEnemies(p.x + p.w / 2, p.y + p.h / 2, 165);
      // Visual pop on Qiuqiu companion
      const qComp = this.companions.find(c => c.charIdx === 1);
      if (qComp) {
        qComp.x = p.x - p.facing * 24;
        qComp.y = p.y + p.h - 68;
        qComp.activeFX = 1.6;
      }
      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 24, '#c7f5ff', 160, 7, -80);
      this.addFloatText(p.x + p.w / 2, p.y - 16, window.I18N.lang === 'zh' ? '♨️ 溫泉結界！' : '♨️ Hot Spring!', '#a8f0ff');
      window.AudioEngine.sfx.hotspring();
    }

    triggerAssistLele() {
      if (this.assistLeleCd > 0) return;
      this.assistLeleCd = this.assistLeleMaxCd;
      const p = this.player;
      if (this.activeIdx === 2) {
        p.dashTimer = Math.max(p.dashTimer, 0.3);
        p.vx = p.facing * 640;
      }
      const lComp = this.companions.find(c => c.charIdx === 2);
      if (lComp) {
        lComp.x = p.x + p.facing * 42;
        lComp.y = p.y + p.h - 46;
        lComp.activeFX = 1.0;
      }
      this.spawnChiliCloud(p.x + p.w / 2 + p.facing * 38, p.y + p.h * 0.45, p.facing);
      this.addFloatText(p.x + p.w / 2 + p.facing * 24, p.y - 16, window.I18N.lang === 'zh' ? '🌶️ 噴嚏辣椒粉！' : '🌶️ Chili Powder!', '#ff8b6b');
      window.AudioEngine.sfx.chiliDash();
    }

    // Stage 4 Ultimate: Summon Saitama for "Serious Punch" (5.0s MP4 green-screen video overlay, 3 uses total!)
    triggerSaitamaUltimate(callbacks) {
      if (this.saitamaUsesLeft <= 0 || this.saitamaAnim.active) return false;
      this.saitamaUsesLeft--;
      this.saitamaAnim = {
        active: true,
        timer: 0,
        duration: 5.05,
        impacted: false,
        pendingBossVictory: false,
        callbacks: callbacks || null
      };
      this.enemyShots = [];
      if (window.SaitamaVideo) window.SaitamaVideo.start();
      return true;
    }

    executeSaitamaImpact() {
      this.shakeTimer = 0.85;
      this.enemyShots = [];

      // 1. Instantly clear ALL living regular monsters on screen!
      let cleared = 0;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (e.x + e.w >= this.cameraX - 120 && e.x <= this.cameraX + 1400) {
          this.purifyEnemy(e);
          cleared++;
        }
      }

      // 2. If Boss is active, ONE SINGLE SERIOUS PUNCH EMPTIES ITS ENTIRE HP BAR!
      if (this.bossStarted && this.boss.alive) {
        this.boss.hp = 0;
        this.boss.beamChargeTimer = 0;
        this.boss.beamFireTimer = 0;
        this.boss.hurtFlash = 0.6;
        this.spawnParticles(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h / 2, 70, '#ffffff', 380, 10, 40);
        this.spawnParticles(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h / 2, 50, '#ff5947', 340, 8, 60);
        // Defer victory dialogue until the 5s Serious Punch shockwave finishes cleanly!
        this.saitamaAnim.pendingBossVictory = true;
      } else if (cleared > 0) {
        this.showToast(window.I18N.t('toast_saitama_clear'), 2.4);
      }
    }

    spawnChiliCloud(x, y, dir) {
      this.projectiles.push({
        kind: 'chili',
        x, y,
        vx: dir * 320,
        vy: -15,
        r: 44,
        dmg: 26,
        bossBonusDmg: 38,
        life: 0.65,
        hitIds: {}
      });
      this.spawnParticles(x, y, 22, '#ff6448', 175, 8, -30);
      this.spawnParticles(x, y, 10, '#ffb85c', 120, 6, -20);
    }

    calmNearbyEnemies(cx, cy, radius) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = (e.x + e.w / 2) - cx;
        const dy = (e.y + e.h / 2) - cy;
        if (Math.hypot(dx, dy) < radius) {
          e.stunTimer = Math.max(e.stunTimer, 1.4);
          e.vx = (dx >= 0 ? 1 : -1) * 80;
        }
      }
    }

    healParty(amount) {
      const before = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + amount);
      const healed = Math.round(this.hp - before);
      if (healed > 0) {
        this.addFloatText(this.player.x + this.player.w / 2, this.player.y - 24, `+${healed} HP`, '#94f7a8');
      }
    }

    damageParty(rawDmg, knockDir) {
      const p = this.player;
      if (p.invulnTimer > 0 || p.dashTimer > 0 || p.spinLaunchTimer > 0) return;

      // Shield completely blocks projectiles & halves melee!
      if (p.shieldTimer > 0) {
        this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, '#b8f4ff', 130, 5, -40);
        this.addFloatText(p.x + p.w / 2, p.y - 12, window.I18N.lang === 'zh' ? '格擋！' : 'Blocked!', '#b8f4ff');
        p.invulnTimer = 0.35;
        return;
      }

      const spec = HERO_SPECS[this.activeIdx];
      const dmg = Math.max(4, Math.round(rawDmg * spec.dmgScale));
      this.hp = Math.max(0, this.hp - dmg);
      p.invulnTimer = 1.15;
      p.vx = knockDir * 240;
      p.vy = -290;
      this.shakeTimer = 0.22;
      this.addFloatText(p.x + p.w / 2, p.y - 12, `-${dmg}`, '#ff7878');
      this.spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 12, '#ff8e8e', 140, 5, 220);
      window.AudioEngine.sfx.hurt();
    }

    purifyEnemy(e) {
      e.alive = false;
      this.purifiedCount++;
      this.bond = Math.min(100, this.bond + 12);
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;
      this.spawnParticles(cx, cy, 24, '#7ee8ff', 210, 6, 120);
      this.spawnParticles(cx, cy, 12, '#fff099', 150, 5, -60);
      const purifyMsg = e.type === 'gorilla'
        ? (window.I18N.lang === 'zh' ? '我去賣章魚燒…' : 'Off to sell takoyaki...')
        : window.I18N.t('toast_purified');
      this.addFloatText(cx, cy - 20, purifyMsg, '#a8ffcf');
      window.AudioEngine.sfx.purify();

      // Transform into a happy forest critter hopping away!
      const kinds = ['bunny', 'chick', 'squirrel'];
      this.critters.push({
        kind: kinds[this.purifiedCount % kinds.length],
        x: cx,
        y: cy,
        vx: (Math.random() > 0.5 ? 1 : -1) * 115,
        vy: -260,
        life: 2.8,
        anim: 0
      });
    }

    update(dt, input, callbacks) {
      // Freeze world dramatically during Full-Screen Saitama "Serious Punch" 5.0s MP4 Video Overlay!
      if (this.saitamaAnim && this.saitamaAnim.active) {
        if (callbacks) this.saitamaAnim.callbacks = callbacks;
        this.saitamaAnim.timer += dt;
        const vidTime = window.SaitamaVideo ? window.SaitamaVideo.getCurrentTime() : -1;
        const effTime = vidTime > 0 ? Math.max(this.saitamaAnim.timer, vidTime) : this.saitamaAnim.timer;
        if (this.shakeTimer > 0) this.shakeTimer -= dt;

        // Trigger massive Serious Punch impact at 3.00s (exact moment the blazing shockwave erupts!)
        if (!this.saitamaAnim.impacted && effTime >= 3.0) {
          this.saitamaAnim.impacted = true;
          window.AudioEngine.sfx.seriousPunch();
          this.executeSaitamaImpact();
        }

        const vidEnded = window.SaitamaVideo && window.SaitamaVideo.isEnded();
        if (vidEnded || this.saitamaAnim.timer >= this.saitamaAnim.duration) {
          if (window.SaitamaVideo) window.SaitamaVideo.stop();
          const shouldWinBoss = this.saitamaAnim.pendingBossVictory;
          const savedCallbacks = this.saitamaAnim.callbacks;
          this.saitamaAnim.active = false;
          if (shouldWinBoss && this.boss.alive) {
            this.onBossDefeated(savedCallbacks);
          }
        }
        return;
      }

      this.elapsed += dt;
      const p = this.player;
      const spec = HERO_SPECS[this.activeIdx];

      // Cooldowns & timers
      if (p.invulnTimer > 0) p.invulnTimer -= dt;
      if (p.actionTimer > 0) p.actionTimer -= dt;
      if (p.actionCooldown > 0) p.actionCooldown -= dt;
      if (p.slingshotPoseTimer > 0) p.slingshotPoseTimer -= dt;
      if (p.shieldPoseTimer > 0) p.shieldPoseTimer -= dt;
      if (p.spinLaunchTimer > 0) {
        p.spinLaunchTimer -= dt;
        p.spinAngle += p.facing * dt * 28;
        if (Math.random() < 0.6) {
          this.particles.push({
            x: p.x + p.w / 2,
            y: p.y + p.h / 2,
            vx: (Math.random() - 0.5) * 80,
            vy: (Math.random() - 0.5) * 80,
            size: 5 + Math.random() * 4,
            color: Math.random() > 0.4 ? '#52e89d' : '#ffe478',
            life: 0.3,
            maxLife: 0.3,
            gravity: 0
          });
        }
      }
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.spinAngle += p.facing * dt * 26;
        this.afterimages.push({
          charIdx: this.activeIdx,
          x: p.x, y: p.y, w: p.w, h: p.h,
          facing: p.facing,
          spinAngle: p.spinAngle,
          life: 0.22,
          maxLife: 0.22
        });
      }
      if (p.doubleJumpSpin > 0) {
        p.doubleJumpSpin = Math.max(0, p.doubleJumpSpin - dt);
        p.spinAngle += p.facing * dt * 18;
      } else if (p.dashTimer <= 0 && p.spinLaunchTimer <= 0) {
        p.spinAngle = 0;
      }
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }
      if (p.shieldTimer > 0) {
        p.shieldTimer -= dt;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: p.x + Math.random() * p.w,
            y: p.y + p.h - 6,
            vx: (Math.random() - 0.5) * 30,
            vy: -55 - Math.random() * 45,
            size: 5 + Math.random() * 4,
            color: 'rgba(220,250,255,0.85)',
            life: 0.55,
            maxLife: 0.55,
            gravity: -20
          });
        }
      }
      if (this.assistQiuqiuCd > 0) this.assistQiuqiuCd = Math.max(0, this.assistQiuqiuCd - dt);
      if (this.assistLeleCd > 0) this.assistLeleCd = Math.max(0, this.assistLeleCd - dt);
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.toastTimer > 0) this.toastTimer -= dt;
      if (this.springHealCooldown > 0) this.springHealCooldown -= dt;

      // Recover squash & stretch
      p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
      p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

      // Horizontal movement
      if (p.dashTimer <= 0 && p.spinLaunchTimer <= 0) {
        let moveDir = 0;
        if (input.left) moveDir -= 1;
        if (input.right) moveDir += 1;

        if (moveDir !== 0) {
          p.facing = moveDir;
          p.vx += (moveDir * spec.speed - p.vx) * Math.min(1, dt * 18);
          p.animTime += dt * (spec.speed / 24);
          p.idleTimer = 0;
          if (p.onGround) {
            p.stepDustTimer -= dt;
            if (p.stepDustTimer <= 0) {
              p.stepDustTimer = this.activeIdx === 2 ? 0.14 : 0.22;
              this.particles.push({
                x: p.x + p.w / 2 - p.facing * 12,
                y: p.y + p.h - 3,
                vx: -p.facing * (35 + Math.random() * 40),
                vy: -25 - Math.random() * 25,
                size: 4 + Math.random() * 3,
                color: 'rgba(235, 224, 195, 0.78)',
                life: 0.32,
                maxLife: 0.32,
                gravity: 60
              });
            }
          }
        } else {
          p.vx *= Math.pow(0.001, dt);
          if (Math.abs(p.vx) < 4) p.vx = 0;
          if (p.onGround) p.idleTimer += dt;
        }
      }

      // Jump / Double Jump
      if (input.jumpPressed && p.jumpsLeft > 0) {
        const isDouble = !p.onGround && p.jumpsLeft < spec.maxJumps;
        p.vy = isDouble ? spec.jump * 0.92 : spec.jump;
        p.onGround = false;
        p.jumpsLeft--;
        p.squashX = 0.76;
        p.squashY = 1.28;
        if (isDouble) {
          p.doubleJumpSpin = 0.36;
          this.spawnParticles(p.x + p.w / 2, p.y + p.h * 0.7, 12, '#ffe885', 140, 5, 60);
        } else {
          this.spawnParticles(p.x + p.w / 2, p.y + p.h, 8, '#e6f5d0', 100, 4, 140);
        }
        window.AudioEngine.sfx.jump(isDouble);
      }

      // Update Moving Platforms before player collision
      for (const plat of this.level.platforms) {
        if (plat.moving) {
          const oldX = plat.x;
          const oldY = plat.y;
          const wave = Math.sin(this.elapsed * plat.moving.speed + (plat.moving.phase || 0));
          if (plat.moving.axis === 'x') {
            plat.x = plat.baseX + wave * plat.moving.range;
          } else {
            plat.y = plat.baseY + wave * plat.moving.range;
          }
          plat.dx = plat.x - oldX;
          plat.dy = plat.y - oldY;
        }
      }

      // Gravity
      p.vy += GRAVITY * dt;
      if (p.vy > 860) p.vy = 860;

      // Move X & resolve solid wall collisions (hollow log sides)
      p.x += p.vx * dt;
      const minBound = this.bossStarted ? this.level.bossArenaLeft : 12;
      const maxBound = this.bossStarted ? this.level.bossArenaRight - p.w : this.level.width - p.w - 20;
      if (p.x < minBound) { p.x = minBound; p.vx = 0; }
      if (p.x > maxBound) { p.x = maxBound; p.vx = 0; }

      for (const plat of this.level.platforms) {
        if (plat.solid && rectOverlap(p, plat)) {
          if (p.vx > 0) p.x = plat.x - p.w;
          else if (p.vx < 0) p.x = plat.x + plat.w;
          p.vx = 0;
        }
      }

      // Move Y & resolve ground / one-way platform collisions
      const prevBottom = p.y + p.h;
      const prevTop = p.y;
      p.y += p.vy * dt;
      const wasOnGround = p.onGround;
      p.onGround = false;

      // Grounds
      for (const g of this.level.grounds) {
        if (p.x + p.w > g.x && p.x < g.x + g.w) {
          if (p.vy >= 0 && prevBottom <= g.y + 16 && p.y + p.h >= g.y) {
            p.y = g.y - p.h;
            p.vy = 0;
            p.onGround = true;
          }
        }
      }

      // Platforms (including moving platforms & rotating brass gear platforms!)
      for (const plat of this.level.platforms) {
        if (p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4) {
          if (p.vy >= 0 && prevBottom <= plat.y + 22 && p.y + p.h >= plat.y - Math.max(0, -plat.dy)) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.onGround = true;
            if (plat.moving) {
              p.x += plat.dx;
            } else if (plat.kind === 'gear' && plat.gearDir) {
              p.x += plat.gearDir * 44 * dt;
            }
          } else if (plat.solid && p.vy < 0 && prevTop >= plat.y + plat.h - 14 && p.y <= plat.y + plat.h) {
            p.y = plat.y + plat.h;
            p.vy = 0;
          }
        }
      }

      if (p.onGround) {
        p.jumpsLeft = spec.maxJumps;
        if (!wasOnGround) {
          p.squashX = 1.26;
          p.squashY = 0.76;
          this.spawnParticles(p.x + p.w / 2, p.y + p.h - 2, 6, '#e5dbb8', 95, 4, 120);
        }
      }

      // Compute explicit animation state for renderer
      if (p.spinLaunchTimer > 0) p.animState = 'doublejump';
      else if (p.dashTimer > 0) p.animState = 'dash';
      else if (p.shieldPoseTimer > 0 && this.activeIdx === 1) p.animState = 'shield';
      else if (p.slingshotPoseTimer > 0 && this.activeIdx === 0) p.animState = 'attack';
      else if (!p.onGround && p.doubleJumpSpin > 0) p.animState = 'doublejump';
      else if (!p.onGround && p.vy < -40) p.animState = 'jump';
      else if (!p.onGround) p.animState = 'fall';
      else if (Math.abs(p.vx) > 22) p.animState = 'walk';
      else p.animState = 'idle';

      // Stream / Pit rescue (kid-friendly: bounce back up with small HP penalty instead of instant death!)
      if (p.y > this.level.height + 30) {
        p.y = this.level.groundY - p.h - 40;
        p.x = Math.max(60, p.x - 110);
        p.vy = -520;
        this.damageParty(12, -1);
      }

      // Bouncy Mushrooms
      for (const m of this.level.mushrooms) {
        const box = { x: m.x - 28, y: m.y - 34, w: 56, h: 34 };
        if (p.vy >= 0 && rectOverlap(p, box)) {
          p.vy = m.power;
          p.onGround = false;
          p.jumpsLeft = spec.maxJumps;
          p.squashX = 0.76; p.squashY = 1.3;
          this.spawnParticles(m.x, m.y - 24, 14, '#ff98b5', 160, 5, 160);
          window.AudioEngine.sfx.bounce();
        }
      }

      // Stage 3 Beyblade Spin Launchers!
      if (this.level.launchers) {
        for (const l of this.level.launchers) {
          const box = { x: l.x - 32, y: l.y - 30, w: 64, h: 30 };
          if (p.spinLaunchTimer <= 0 && rectOverlap(p, box)) {
            p.vx = l.vx;
            p.vy = l.vy;
            p.facing = l.vx >= 0 ? 1 : -1;
            p.onGround = false;
            p.jumpsLeft = spec.maxJumps;
            p.spinLaunchTimer = 0.65;
            this.spawnParticles(l.x, l.y - 16, 22, '#5ef2a8', 220, 6, 80);
            this.addFloatText(l.x, l.y - 42, window.I18N.t('toast_go_shoot'), '#ffe478');
            window.AudioEngine.sfx.spinLaunch();
          }
        }
      }

      // Stage 4 Anti-Gravity Tractor Beams!
      if (this.level.gravityBeams) {
        for (const gb of this.level.gravityBeams) {
          if (rectOverlap(p, gb)) {
            p.vy = Math.max(-440, p.vy - 2550 * dt);
            p.onGround = false;
            p.jumpsLeft = spec.maxJumps;
            if (Math.random() < 0.35) {
              this.particles.push({
                x: p.x + Math.random() * p.w,
                y: p.y + p.h,
                vx: (Math.random() - 0.5) * 30,
                vy: -120 - Math.random() * 80,
                size: 4 + Math.random() * 3,
                color: 'rgba(195, 130, 255, 0.85)',
                life: 0.4,
                maxLife: 0.4,
                gravity: -40
              });
            }
          }
        }
      }

      // Warm Spring Puddle healing
      for (const s of this.level.springs) {
        if (p.x + p.w > s.x && p.x < s.x + s.w && Math.abs((p.y + p.h) - this.level.groundY) < 18) {
          if (this.springHealCooldown <= 0 && this.hp < this.maxHp) {
            this.healParty(this.activeIdx === 1 ? 65 : 40);
            this.springHealCooldown = 1.2;
            this.showToast(window.I18N.t('toast_spring_heal'), 2.2);
            window.AudioEngine.sfx.hotspring();
          }
        }
      }

      // Hint Signs
      for (const sign of this.level.signs) {
        if (!this.shownSigns[sign.i18nKey] && Math.abs(p.x - sign.x) < 65) {
          this.shownSigns[sign.i18nKey] = true;
          this.showToast(window.I18N.t(sign.i18nKey), 3.4);
        }
      }

      // Checkpoint
      if (!this.checkpointReached && p.x >= this.level.checkpoint.x - 20) {
        this.checkpointReached = true;
        this.healParty(120);
        this.showToast(window.I18N.t('toast_checkpoint'), 2.8);
        this.spawnParticles(this.level.checkpoint.x, this.level.checkpoint.y - 50, 26, '#ffe57f', 200, 6, 90);
        window.AudioEngine.sfx.checkpoint();
      }

      // Update Companions (follow smoothly behind leader)
      for (let i = 0; i < this.companions.length; i++) {
        const comp = this.companions[i];
        const cSpec = HERO_SPECS[comp.charIdx];
        const targetX = p.x - p.facing * (54 + i * 46);
        const targetY = p.y + p.h - cSpec.h;
        const dx = targetX - comp.x;
        const dy = targetY - comp.y;
        comp.x += dx * Math.min(1, dt * (6 - i));
        comp.y += dy * Math.min(1, dt * 8);
        comp.isMoving = Math.abs(dx) > 6;
        comp.inAir = !p.onGround && Math.abs(dy) > 10;
        if (comp.isMoving) {
          comp.facing = dx > 0 ? 1 : -1;
          comp.bob += dt * 11;
        }
        if (comp.activeFX > 0) comp.activeFX -= dt;
      }

      // Collect Dew Drops
      for (const d of this.dews) {
        if (d.collected) continue;
        d.bob += dt * 4;
        const box = { x: d.x - 14, y: d.y - 14, w: 28, h: 28 };
        if (rectOverlap(p, box)) {
          d.collected = true;
          this.dewCount++;
          this.bond = Math.min(100, this.bond + 2);
          this.spawnParticles(d.x, d.y, 8, '#8be8ff', 110, 4, 40);
          window.AudioEngine.sfx.dew();
        }
      }

      // Collect Jam Crystals
      for (const c of this.crystals) {
        if (c.collected) continue;
        c.bob += dt * 3.5;
        const box = { x: c.x - 18, y: c.y - 18, w: 36, h: 36 };
        if (rectOverlap(p, box)) {
          c.collected = true;
          this.crystalCount++;
          this.bond = Math.min(100, this.bond + 15);
          this.spawnParticles(c.x, c.y, 20, '#62d4ff', 180, 6, 40);
          this.addFloatText(c.x, c.y - 20, window.I18N.t('toast_crystal'), '#8eeaff');
          window.AudioEngine.sfx.crystal();
        }
      }

      // Update Player Projectiles (Slingshot pebbles & Chili clouds)
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.kind === 'pebble') pr.vy += 260 * dt;
        if (pr.kind === 'chili') {
          pr.vx *= Math.pow(0.15, dt);
          if (Math.random() < 0.65) {
            this.particles.push({
              x: pr.x + (Math.random() - 0.5) * 44,
              y: pr.y + (Math.random() - 0.5) * 34,
              vx: (Math.random() - 0.5) * 60,
              vy: -30 - Math.random() * 40,
              size: 7 + Math.random() * 6,
              color: Math.random() > 0.35 ? 'rgba(255,95,70,0.75)' : 'rgba(255,190,90,0.75)',
              life: 0.35,
              maxLife: 0.35,
              gravity: -15
            });
          }
        }

        let remove = pr.life <= 0;
        const prBox = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };

        // Hit regular enemies
        for (const e of this.enemies) {
          if (!e.alive) continue;
          if (pr.kind === 'chili' && pr.hitIds['e' + e.id]) continue;
          if (rectOverlap(prBox, e)) {
            if (pr.kind === 'chili') pr.hitIds['e' + e.id] = true;
            e.hp -= pr.dmg;
            e.hurtFlash = 0.2;
            if (pr.kind === 'chili') {
              e.stunTimer = 1.6;
              this.addFloatText(e.x + e.w / 2, e.y - 16, window.I18N.t('toast_achoo'), '#ffb469');
              window.AudioEngine.sfx.sneeze();
            } else {
              window.AudioEngine.sfx.hit();
              remove = true;
            }
            this.spawnParticles(pr.x, pr.y, 8, '#7ad6ff', 120, 4, 140);
            if (e.hp <= 0) this.purifyEnemy(e);
            if (remove) break;
          }
        }

        // Hit Boss
        if (!remove && this.bossStarted && this.boss.alive) {
          if (!(pr.kind === 'chili' && pr.hitIds['boss']) && rectOverlap(prBox, this.boss)) {
            let dmg = pr.kind === 'chili' ? pr.bossBonusDmg : pr.dmg;

            // Stage 3 Spin-King Spin Gauge & BURST FINISH mechanic!
            if (this.boss.type === 'spinking') {
              if (this.boss.wobbleTimer > 0) {
                // BURST FINISH bonus when axis is wobbling!
                dmg = pr.kind === 'chili' ? 58 : Math.round(dmg * 1.5);
                if (pr.kind === 'chili') {
                  pr.hitIds['boss'] = true;
                  this.boss.stunTimer = 1.8;
                  this.shakeTimer = 0.35;
                  this.spawnParticles(this.boss.x + this.boss.w / 2, this.boss.y + this.boss.h / 2, 26, '#ffe066', 240, 7, 110);
                  this.addFloatText(this.boss.x + this.boss.w / 2, this.boss.y - 30, window.I18N.t('toast_burst'), '#ffe066');
                  window.AudioEngine.sfx.burstFinish();
                } else {
                  window.AudioEngine.sfx.hit();
                  remove = true;
                }
              } else {
                // High spin speed reduces damage slightly, but chili & slingshot still chip spin gauge!
                const spinDrain = pr.kind === 'chili' ? 35 : 10;
                this.boss.spinGauge = Math.max(0, this.boss.spinGauge - spinDrain);
                dmg = Math.round(dmg * 0.75);
                if (pr.kind === 'chili') {
                  pr.hitIds['boss'] = true;
                  this.boss.stunTimer = 1.1;
                  this.addFloatText(this.boss.x + this.boss.w / 2, this.boss.y - 24, window.I18N.t('toast_achoo'), '#5ef2a8');
                  window.AudioEngine.sfx.sneeze();
                } else {
                  window.AudioEngine.sfx.gearClang();
                  remove = true;
                }
                if (this.boss.spinGauge <= 0) {
                  this.boss.wobbleTimer = 3.4;
                  this.boss.spinDashTimer = 0;
                  this.addFloatText(this.boss.x + this.boss.w / 2, this.boss.y - 48, window.I18N.t('toast_wobble'), '#ffe066');
                }
              }
            } else {
              if (pr.kind === 'chili') {
                pr.hitIds['boss'] = true;
                this.boss.stunTimer = 1.75;
                this.shakeTimer = 0.25;
                const sneezeKey = this.boss.type === 'kiki' ? 'toast_meow_choo' : 'toast_achoo';
                this.addFloatText(this.boss.x + this.boss.w / 2, this.boss.y - 24, window.I18N.t(sneezeKey), '#ffcf66');
                window.AudioEngine.sfx.sneeze();
              } else {
                window.AudioEngine.sfx.hit();
                remove = true;
              }
            }
            this.boss.hp = Math.max(0, this.boss.hp - dmg);
            this.boss.hurtFlash = 0.22;
            this.spawnParticles(pr.x, pr.y, 12, this.boss.type === 'spinking' ? '#5ef2a8' : '#78ddff', 160, 5, 120);
            if (this.boss.hp <= 0) {
              this.onBossDefeated(callbacks);
            }
          }
        }

        if (remove) this.projectiles.splice(i, 1);
      }

      // Update Enemies
      for (const e of this.enemies) {
        if (!e.alive) continue;
        e.anim += dt * 6;
        if (e.hurtFlash > 0) e.hurtFlash -= dt;
        if (e.attackTimer > 0) e.attackTimer -= dt;
        if (e.slamTimer > 0) e.slamTimer -= dt;
        if (e.stunTimer > 0) {
          e.stunTimer -= dt;
          continue;
        }

        if (e.type === 'slime') {
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }

          // Periodically shoot a water ball if player is nearby
          e.shootTimer -= dt;
          if (e.shootTimer <= 0 && Math.abs(p.x - e.x) < 480) {
            e.shootTimer = 2.4 + Math.random() * 0.9;
            const dir = p.x < e.x ? -1 : 1;
            this.enemyShots.push({
              x: e.x + e.w / 2,
              y: e.y + 12,
              vx: dir * 250,
              vy: -95,
              r: 10,
              life: 2.2
            });
          }
        } else if (e.type === 'hopper') {
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
          e.hopTimer -= dt;
          if (e.hopTimer <= 0 && e.y >= e.baseY) {
            e.vy = -340;
            e.hopTimer = 1.0 + Math.random() * 0.6;
          }
          e.vy += 1050 * dt;
          e.y += e.vy * dt;
          if (e.y > e.baseY) { e.y = e.baseY; e.vy = 0; }
        } else if (e.type === 'floater') {
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
          e.y = e.baseY + Math.sin(e.anim * 0.6) * 28;
        } else if (e.type === 'top') {
          // Fast spinning Mini Top-Slime!
          e.x += e.vx * 1.9 * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        } else if (e.type === 'crablante') {
          // Tiger-level Crablante: fast aggressive sideways scuttle + giant claw lunge snap!
          const distP = Math.abs(p.x - e.x);
          if (e.attackTimer <= 0 && distP < 230) {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0) {
              e.attackTimer = 0.55;
              e.shootTimer = 1.65;
              e.vx = (p.x < e.x ? -1 : 1) * 145;
              this.spawnParticles(e.x + e.w / 2, e.y + 18, 6, '#ff6b57', 110, 4, 40);
            }
          }
          const lungeBoost = e.attackTimer > 0 ? 1.85 : 1.35;
          e.x += e.vx * lungeBoost * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        } else if (e.type === 'kombu') {
          // Tiger-level Kombu Infinity: patrols & lashes articulated kelp whips!
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
          e.shootTimer -= dt;
          if (e.shootTimer <= 0 && Math.abs(p.x - e.x) < 520) {
            e.shootTimer = 2.1 + Math.random() * 0.7;
            e.attackTimer = 0.55;
            const dir = p.x < e.x ? -1 : 1;
            this.enemyShots.push({
              kind: 'kelp',
              x: e.x + e.w / 2 + dir * 20,
              y: e.y + 18,
              vx: dir * 330,
              vy: -30,
              r: 12,
              life: 2.0
            });
          }
        } else if (e.type === 'gorilla') {
          // Tiger-level Armored Gorilla: jetpack leap, heavy ground slam, & forearm plasma cannon!
          e.x += e.vx * dt;
          if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x + e.w > e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
          e.hopTimer -= dt;
          if (e.hopTimer <= 0 && e.y >= e.baseY) {
            e.vy = -435;
            e.hopTimer = 1.85 + Math.random() * 0.65;
            if (Math.abs(p.x - e.x) < 540) {
              e.attackTimer = 0.48;
              const dir = p.x < e.x ? -1 : 1;
              this.enemyShots.push({
                kind: 'plasma',
                x: e.x + e.w / 2 + dir * 24,
                y: e.y + 22,
                vx: dir * 290,
                vy: -75,
                r: 12,
                life: 2.2
              });
            }
          }
          const wasAirborne = e.y < e.baseY - 4;
          e.vy += 1100 * dt;
          e.y += e.vy * dt;
          if (e.y > e.baseY) {
            e.y = e.baseY;
            e.vy = 0;
            if (wasAirborne) {
              e.slamTimer = 0.42;
              this.spawnParticles(e.x + e.w / 2, e.y + e.h, 10, '#a8b8cc', 140, 5, 160);
            }
          }
        }

        // Player vs Enemy collision
        if (rectOverlap(p, e)) {
          // Qiuqiu Hot Spring Shield deflects & stuns Mini Top-Slimes!
          if (e.type === 'top' && p.shieldTimer > 0) {
            e.stunTimer = 2.2;
            e.vx = -e.vx;
            this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, 12, '#ffe478', 150, 5, 100);
            window.AudioEngine.sfx.gearClang();
          } else if ((p.vy > 0 && prevBottom <= e.y + 22) || p.dashTimer > 0 || p.spinLaunchTimer > 0) {
            p.vy = -440;
            e.hp -= 18;
            e.hurtFlash = 0.2;
            window.AudioEngine.sfx.bounce();
            if (e.hp <= 0) this.purifyEnemy(e);
          } else {
            this.damageParty(14, p.x < e.x ? -1 : 1);
          }
        }
      }

      // Stage 4 Dynamic Zone Music: Whispering Woods -> Dark Matter Starship Sci-Fi Electro!
      if (this.level.theme === 'starship' && !this.bossStarted && !this.shipMusicSwitched && p.x >= 2480) {
        this.shipMusicSwitched = true;
        if (window.AudioEngine && window.AudioEngine.playMusic) {
          window.AudioEngine.playMusic('stage4_ship');
        }
      }

      // Boss Trigger
      if (!this.bossStarted && !this.bossDefeated && p.x >= this.level.bossTriggerX) {
        this.bossStarted = true;
        if (window.AudioEngine && window.AudioEngine.setMusicIntensity) window.AudioEngine.setMusicIntensity(0);
        if (callbacks && callbacks.onBossTrigger) callbacks.onBossTrigger();
      }

      // Update Boss
      if (this.bossStarted && this.boss.alive) {
        this.updateBoss(dt, p, prevBottom, callbacks);
      }

      // Update Enemy Water Shots
      for (let i = this.enemyShots.length - 1; i >= 0; i--) {
        const s = this.enemyShots[i];
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;

        let remove = s.life <= 0 || s.y > this.level.groundY + 10;
        const sBox = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };

        if (!remove && rectOverlap(p, sBox)) {
          if (p.shieldTimer > 0) {
            // Qiuqiu absorbs the water ball into soothing mist!
            this.healParty(4);
            this.spawnParticles(s.x, s.y, 12, '#c8f8ff', 140, 5, -50);
            this.addFloatText(s.x, s.y - 14, window.I18N.lang === 'zh' ? '水球吸收！' : 'Absorbed!', '#9ef2ff');
            window.AudioEngine.sfx.hotspring();
          } else {
            this.damageParty(16, s.vx >= 0 ? 1 : -1);
          }
          remove = true;
        }
        if (remove) this.enemyShots.splice(i, 1);
      }

      // Update Critters (purified animals)
      for (let i = this.critters.length - 1; i >= 0; i--) {
        const c = this.critters[i];
        c.life -= dt;
        c.anim += dt * 10;
        c.x += c.vx * dt;
        c.vy += 900 * dt;
        c.y += c.vy * dt;
        if (c.y > this.level.groundY - 14) {
          c.y = this.level.groundY - 14;
          c.vy = -220;
        }
        if (c.life <= 0) this.critters.splice(i, 1);
      }

      // Update Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Update Floating Texts
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y += ft.vy * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Smooth Camera Follow
      const targetCam = this.bossStarted
        ? Math.min(this.level.width - 1280, this.level.bossArenaLeft - 40)
        : Math.max(0, Math.min(this.level.width - 1280, p.x - 420));
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 6.5);

      // Check defeat
      if (this.hp <= 0 && callbacks && callbacks.onGameOver) {
        callbacks.onGameOver();
      }
    }

    updateBoss(dt, p, prevBottom, callbacks) {
      const b = this.boss;
      b.anim += dt * 5;
      if (b.hurtFlash > 0) b.hurtFlash -= dt;
      if (b.spitTimer > 0) b.spitTimer -= dt;
      if (b.spinDashTimer > 0) b.spinDashTimer -= dt;
      if (b.meteorDashTimer > 0) b.meteorDashTimer -= dt;

      // Boros 3-Phase transitions, armor shards, dash afterimages & Collapsing Star Roaring Cannon!
      if (b.type === 'boros') {
        if (b.armorShatterTimer > 0) b.armorShatterTimer -= dt;

        // Update flying shattered white-gold armor shards!
        for (let i = b.armorShards.length - 1; i >= 0; i--) {
          const sh = b.armorShards[i];
          sh.life -= dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          sh.vy += 760 * dt;
          sh.rot += sh.vrot * dt;
          if (sh.life <= 0) b.armorShards.splice(i, 1);
        }

        // Update Boros Meteoric Burst afterimages!
        for (let i = b.borosAfterimages.length - 1; i >= 0; i--) {
          b.borosAfterimages[i].life -= dt;
          if (b.borosAfterimages[i].life <= 0) b.borosAfterimages.splice(i, 1);
        }
        if (b.meteorDashTimer > 0 && Math.random() < 0.65) {
          b.borosAfterimages.push({
            x: b.x, y: b.y, facing: b.facing,
            meteorBurst: b.meteorBurst, armorBroken: b.armorBroken,
            life: 0.28, maxLife: 0.28
          });
        }

        if (!b.armorBroken && b.hp <= b.maxHp * 0.7) {
          b.armorBroken = true;
          b.armorShatterTimer = 0.9;
          b.stunTimer = 0.85;
          this.shakeTimer = 0.55;
          // Explode 16 spinning white & gold Energy-Sealing Armor plates outward!
          for (let k = 0; k < 16; k++) {
            const ang = (k / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
            const spd = 210 + Math.random() * 260;
            b.armorShards.push({
              x: b.x + b.w / 2 + (Math.random() - 0.5) * 34,
              y: b.y + b.h * 0.45 + (Math.random() - 0.5) * 44,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 190,
              w: 14 + Math.random() * 14,
              h: 9 + Math.random() * 10,
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 16,
              gold: k % 3 === 0,
              life: 1.4,
              maxLife: 1.4
            });
          }
          this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 34, '#eef6ff', 300, 8, 200);
          this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 26, '#6be0ff', 260, 6, 40);
          this.addFloatText(b.x + b.w / 2, b.y - 42, window.I18N.t('toast_armor_break'), '#9ef2ff');
          window.AudioEngine.sfx.armorBreak();
        }
        if (!b.meteorBurst && b.hp <= b.maxHp * 0.5) {
          b.meteorBurst = true;
          this.shakeTimer = 0.5;
          this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 42, '#ff6be0', 290, 8, -40);
          this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 24, '#ffffff', 250, 6, -60);
          this.addFloatText(b.x + b.w / 2, b.y - 42, window.I18N.t('toast_meteor_burst'), '#ff9ef5');
          window.AudioEngine.sfx.beamCharge();
        }

        // Collapsing Star Roaring Cannon Charge -> Fire!
        if (b.beamChargeTimer > 0) {
          b.beamChargeTimer -= dt;
          b.facing = p.x < b.x ? -1 : 1;
          // Pull converging cosmic energy sparks into Boros's chest core!
          if (Math.random() < 0.75) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 110 + Math.random() * 80;
            const tx = b.x + b.w / 2 + b.facing * 26;
            const ty = b.y + b.h * 0.45;
            this.particles.push({
              x: tx + Math.cos(ang) * dist,
              y: ty + Math.sin(ang) * dist,
              vx: -Math.cos(ang) * 320,
              vy: -Math.sin(ang) * 320,
              size: 4 + Math.random() * 4,
              color: Math.random() > 0.45 ? '#ff5ee6' : '#7ef2ff',
              life: 0.32,
              maxLife: 0.32,
              gravity: 0
            });
          }
          if (b.beamChargeTimer <= 0) {
            b.beamFireTimer = 1.15;
            this.shakeTimer = 0.65;
            window.AudioEngine.sfx.armorBreak();
          }
          return;
        }
        if (b.beamFireTimer > 0) {
          b.beamFireTimer -= dt;
          // Beam hitbox sweeps across the lower half of the bridge!
          const beamBox = {
            x: b.facing < 0 ? this.level.bossArenaLeft : b.x + b.w,
            y: b.y + 24,
            w: 1300,
            h: 82
          };
          if (rectOverlap(p, beamBox)) {
            this.damageParty(26, b.facing);
          }
          return;
        }
      }

      if (b.wobbleTimer > 0) {
        b.wobbleTimer -= dt;
        b.vy += 1200 * dt;
        b.y += b.vy * dt;
        if (b.y + b.h > this.level.groundY) { b.y = this.level.groundY - b.h; b.vy = 0; }
        if (b.wobbleTimer <= 0 && b.type === 'spinking') {
          b.spinGauge = b.maxSpin;
        }
        return;
      }

      if (b.stunTimer > 0) {
        b.stunTimer -= dt;
        // Gravity while stunned
        b.vy += 1200 * dt;
        b.y += b.vy * dt;
        if (b.y + b.h > this.level.groundY) { b.y = this.level.groundY - b.h; b.vy = 0; }
        return;
      }

      const phase2 = b.hp < b.maxHp * 0.5;
      // Dynamic Boss Phase 2 Music Intensity Boost (faster tempo, extra drums / double-kick & octave harmony!)
      if ((phase2 || (b.type === 'boros' && b.armorBroken)) && window.AudioEngine && window.AudioEngine.setMusicIntensity) {
        window.AudioEngine.setMusicIntensity(1);
      }
      b.facing = p.x < b.x ? -1 : 1;
      b.timer -= dt;

      // Patrol / Hop / Spin Dash / Meteoric Burst Dash
      const moveSpeedScale = (b.type === 'spinking' && b.spinDashTimer > 0)
        ? 2.4
        : ((b.type === 'boros' && b.meteorDashTimer > 0) ? 2.6 : 1.0);
      b.x += b.vx * moveSpeedScale * dt;
      if (b.x < this.level.bossArenaLeft + 30) { b.x = this.level.bossArenaLeft + 30; b.vx = Math.abs(b.vx); }
      if (b.x + b.w > this.level.bossArenaRight - 30) { b.x = this.level.bossArenaRight - 30 - b.w; b.vx = -Math.abs(b.vx); }

      b.vy += 1150 * dt;
      b.y += b.vy * dt;
      if (b.y + b.h >= this.level.groundY) {
        b.y = this.level.groundY - b.h;
        b.vy = 0;
      }

      if (b.timer <= 0) {
        const roll = Math.random();
        if (b.type === 'boros') {
          if (b.hp <= b.maxHp * 0.38 && roll < 0.38) {
            // Phase 3 Ultimate: Collapsing Star Roaring Cannon!
            b.beamChargeTimer = 1.5;
            this.addFloatText(b.x + b.w / 2, b.y - 36, window.I18N.t('toast_roaring_cannon'), '#ff85f2');
            window.AudioEngine.sfx.beamCharge();
            b.timer = 2.6;
          } else if (roll < 0.65) {
            // Energy Blast / Plasma Barrage
            b.spitTimer = 0.55;
            const count = b.meteorBurst ? 3 : 2;
            for (let k = 0; k < count; k++) {
              this.enemyShots.push({
                kind: 'plasma',
                x: b.x + (b.facing < 0 ? 10 : b.w - 10),
                y: b.y + 44,
                vx: b.facing * (310 + k * 95),
                vy: -140 - k * 45,
                r: 15,
                life: 2.6
              });
            }
            window.AudioEngine.sfx.beamCharge();
            b.timer = b.meteorBurst ? 1.4 : 1.9;
          } else {
            // High-speed Meteoric Burst Dash!
            b.meteorDashTimer = 0.95;
            b.vx = b.facing * (b.meteorBurst ? 210 : 165);
            b.vy = -340;
            this.spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 18, b.meteorBurst ? '#ff6be0' : '#6be0ff', 220, 6, 40);
            window.AudioEngine.sfx.spinLaunch();
            b.timer = b.meteorBurst ? 1.35 : 1.85;
          }
        } else if (b.type === 'spinking') {
          if (roll < 0.55) {
            // High-speed Battling Top Spin Dash!
            b.spinDashTimer = 1.25;
            b.vx = b.facing * (phase2 ? 210 : 170);
            b.vy = -240;
            this.spawnParticles(b.x + b.w / 2, b.y + b.h - 10, 14, '#5ef2a8', 180, 5, 80);
            window.AudioEngine.sfx.spinLaunch();
            b.timer = phase2 ? 1.5 : 2.0;
          } else {
            // Fling glowing brass gears!
            b.spitTimer = 0.6;
            const count = phase2 ? 3 : 2;
            for (let k = 0; k < count; k++) {
              this.enemyShots.push({
                kind: 'gear',
                x: b.x + (b.facing < 0 ? 12 : b.w - 12),
                y: b.y + 42,
                vx: b.facing * (280 + k * 90),
                vy: -200 - k * 45,
                r: 14,
                life: 2.8
              });
            }
            window.AudioEngine.sfx.gearClang();
            b.timer = phase2 ? 1.45 : 1.95;
          }
        } else if (b.type === 'kiki') {
          if (roll < 0.5) {
            // KiKi bats glowing golden orchard fruits!
            b.spitTimer = 0.6;
            const count = phase2 ? 3 : 2;
            for (let k = 0; k < count; k++) {
              this.enemyShots.push({
                kind: 'fruit',
                x: b.x + (b.facing < 0 ? 12 : b.w - 12),
                y: b.y + 38,
                vx: b.facing * (270 + k * 95),
                vy: -220 - k * 40,
                r: 14,
                life: 2.8
              });
            }
            this.spawnParticles(b.x + b.w / 2, b.y + 35, 12, '#ffcf66', 140, 5, 100);
            window.AudioEngine.sfx.meow();
            b.timer = phase2 ? 1.45 : 1.95;
          } else {
            // KiKi agile orange-cat pounce!
            b.vx = b.facing * (phase2 ? 295 : 230);
            b.vy = phase2 ? -590 : -520;
            window.AudioEngine.sfx.meow();
            b.timer = phase2 ? 1.25 : 1.7;
          }
        } else {
          if (roll < 0.55) {
            // Water Sphere Barrage
            b.spitTimer = 0.55;
            const count = phase2 ? 3 : 2;
            for (let k = 0; k < count; k++) {
              this.enemyShots.push({
                kind: 'water',
                x: b.x + b.w / 2,
                y: b.y + 24,
                vx: b.facing * (240 + k * 90),
                vy: -170 - k * 45,
                r: 14,
                life: 2.6
              });
            }
            this.spawnParticles(b.x + b.w / 2, b.y + 20, 10, '#72dcff', 130, 5, 100);
            b.timer = phase2 ? 1.55 : 2.1;
          } else {
            // Giant Slime Hop toward player
            b.vx = b.facing * (phase2 ? 230 : 170);
            b.vy = phase2 ? -580 : -500;
            window.AudioEngine.sfx.bounce();
            b.timer = phase2 ? 1.4 : 1.9;
          }
        }
      }

      // Boss contact with player
      if (rectOverlap(p, b)) {
        if (b.type === 'spinking' && p.shieldTimer > 0 && b.wobbleTimer <= 0) {
          // Qiuqiu Hot Spring Shield absorbs Spin-King's momentum & drains massive Spin Gauge!
          b.spinGauge = Math.max(0, b.spinGauge - 45);
          b.vx = (p.x < b.x ? 1 : -1) * 180;
          b.spinDashTimer = 0;
          p.invulnTimer = 0.55;
          this.shakeTimer = 0.25;
          this.spawnParticles((p.x + b.x) / 2, b.y + b.h / 2, 20, '#9ef7ff', 180, 6, 80);
          window.AudioEngine.sfx.gearClang();
          if (b.spinGauge <= 0) {
            b.wobbleTimer = 3.6;
            this.addFloatText(b.x + b.w / 2, b.y - 44, window.I18N.t('toast_wobble'), '#ffe066');
          } else {
            this.addFloatText(b.x + b.w / 2, b.y - 26, window.I18N.t('toast_spin_down'), '#9ef7ff');
          }
        } else if ((p.vy > 0 && prevBottom <= b.y + 28) || p.dashTimer > 0 || p.spinLaunchTimer > 0) {
          p.vy = -500;
          b.hp = Math.max(0, b.hp - 16);
          b.hurtFlash = 0.2;
          window.AudioEngine.sfx.bounce();
          if (b.hp <= 0) this.onBossDefeated(callbacks);
        } else {
          this.damageParty(18, p.x < b.x ? -1 : 1);
        }
      }
    }

    onBossDefeated(callbacks) {
      if (window.AudioEngine && window.AudioEngine.setMusicIntensity) window.AudioEngine.setMusicIntensity(0);
      const b = this.boss;
      b.alive = false;
      this.bossDefeated = true;
      this.purifiedCount++;
      this.crystalCount = Math.min(5, this.crystalCount + 1);
      this.bond = 100;
      this.enemyShots = [];

      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      const isKiki = b.type === 'kiki';
      const isSpinKing = b.type === 'spinking';
      const isBoros = b.type === 'boros';
      this.spawnParticles(cx, cy, 48, isBoros ? '#c87aff' : (isSpinKing ? '#5ef2a8' : (isKiki ? '#ffbe55' : '#62dcff')), 280, 8, 90);
      this.spawnParticles(cx, cy, 32, '#ffe97f', 220, 7, -40);
      this.addFloatText(cx, cy - 30, window.I18N.t(isBoros ? 'toast_boros_defeat' : (isSpinKing ? 'toast_burst' : (isKiki ? 'toast_meow_choo' : 'toast_achoo'))), '#ffe57f');
      if (isSpinKing || isBoros) window.AudioEngine.sfx.burstFinish();
      else window.AudioEngine.sfx.sneeze();
      setTimeout(() => window.AudioEngine.sfx.crystal(), 260);

      // Cute purified critter emerges!
      this.critters.push({
        kind: isSpinKing ? 'pangolin' : (isKiki ? 'kitten' : 'bunny'),
        x: cx,
        y: cy,
        vx: 70,
        vy: -300,
        life: 6.0,
        anim: 0
      });

      if (callbacks && callbacks.onBossDefeated) {
        this.bossVictoryTimer = setTimeout(() => {
          this.bossVictoryTimer = null;
          callbacks.onBossDefeated();
        }, 1100);
      }
    }
  }

  return {
    HERO_SPECS,
    WorldState
  };
})();
