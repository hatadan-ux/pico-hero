// Multi-layer Ghibli Watercolor Renderer & Animated Sprites
window.GameRenderer = (function () {
  const images = {};
  const assetList = {
    bg: 'assets/bg_greengrass_panorama.jpg',
    bg_orchard: 'assets/bg_misty_orchard.jpg',
    bg_port: 'assets/bg_clockwork_port.jpg',
    // Jonathan 6 action frames (0:idle, 1:walk1, 2:walk2, 3:jump, 4:fall, 5:slingshot)
    jonathan_0: 'assets/sprites/jonathan_0.png',
    jonathan_1: 'assets/sprites/jonathan_1.png',
    jonathan_2: 'assets/sprites/jonathan_2.png',
    jonathan_3: 'assets/sprites/jonathan_3.png',
    jonathan_4: 'assets/sprites/jonathan_4.png',
    jonathan_5: 'assets/sprites/jonathan_5.png',
    // Qiuqiu 6 action frames (0:idle, 1:walk1, 2:walk2, 3:jump, 4:fall, 5:hotspring loaf)
    qiuqiu_0: 'assets/sprites/qiuqiu_0.png',
    qiuqiu_1: 'assets/sprites/qiuqiu_1.png',
    qiuqiu_2: 'assets/sprites/qiuqiu_2.png',
    qiuqiu_3: 'assets/sprites/qiuqiu_3.png',
    qiuqiu_4: 'assets/sprites/qiuqiu_4.png',
    qiuqiu_5: 'assets/sprites/qiuqiu_5.png',
    // Lele 6 action frames (0:idle, 1:run1, 2:run2, 3:jump, 4:furball spin, 5:chili puff)
    lele_0: 'assets/sprites/lele_0.png',
    lele_1: 'assets/sprites/lele_1.png',
    lele_2: 'assets/sprites/lele_2.png',
    lele_3: 'assets/sprites/lele_3.png',
    lele_4: 'assets/sprites/lele_4.png',
    lele_5: 'assets/sprites/lele_5.png',
    // Stage 1 Boss: Giant Bubble Slime King 4 frames
    boss_0: 'assets/sprites/boss_0.png',
    boss_1: 'assets/sprites/boss_1.png',
    boss_2: 'assets/sprites/boss_2.png',
    boss_3: 'assets/sprites/boss_3.png',
    // Stage 2 Boss: KiKi Orange Tabby Cat 4 frames (0:idle, 1:pounce, 2:fruit bat, 3:sneeze)
    kiki_0: 'assets/sprites/kiki_0.png',
    kiki_1: 'assets/sprites/kiki_1.png',
    kiki_2: 'assets/sprites/kiki_2.png',
    kiki_3: 'assets/sprites/kiki_3.png',
    // Stage 3 Boss: Spin-King Pangolin 4 frames (0:idle, 1:top spin, 2:gear toss, 3:burst dizzy)
    spinking_0: 'assets/sprites/spinking_0.png',
    spinking_1: 'assets/sprites/spinking_1.png',
    spinking_2: 'assets/sprites/spinking_2.png',
    spinking_3: 'assets/sprites/spinking_3.png',
    // Stage 3 Beyblade-style enemy tops (4 color variants)
    bey_0: 'assets/sprites/bey_0.png',
    bey_1: 'assets/sprites/bey_1.png',
    bey_2: 'assets/sprites/bey_2.png',
    bey_3: 'assets/sprites/bey_3.png'
  };

  function loadAssets(onReady) {
    if (window.SaitamaVideo) window.SaitamaVideo.preload();
    const keys = Object.keys(assetList);
    let loaded = 0;
    keys.forEach(k => {
      const img = new Image();
      img.onload = img.onerror = () => {
        loaded++;
        if (loaded === keys.length && onReady) onReady();
      };
      img.src = assetList[k];
      images[k] = img;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function render(ctx, world, time) {
    const W = 1280;
    const H = 720;
    ctx.save();

    // Subtle screen shake
    if (world.shakeTimer > 0) {
      const mag = world.shakeTimer * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Parallax Watercolor Background (Stage 1 Greengrass Slope or Stage 2 Misty Orchard)
    drawParallaxBackground(ctx, world.cameraX, W, H, time, world.level);

    // Camera transform
    ctx.save();
    ctx.translate(-Math.floor(world.cameraX), 0);

    // 2. Streams in ground gaps
    drawStreams(ctx, world.level, time);

    // 3. Grounds & Grass Blades
    for (const g of world.level.grounds) {
      drawGroundBlock(ctx, g);
    }

    // 4. Warm Spring Puddle
    for (const s of world.level.springs) {
      drawWarmSpring(ctx, s, world.level.groundY, time);
    }

    // 5. Platforms & Hollow Log Secret Tunnel
    for (const plat of world.level.platforms) {
      drawPlatform(ctx, plat, time);
    }

    // 5b. Stage 4 Anti-Gravity Tractor Beams
    if (world.level.gravityBeams) {
      for (const gb of world.level.gravityBeams) drawGravityBeam(ctx, gb, time);
    }

    // 6. Bouncy Mushrooms, Spin Launchers, Hint Signs & Checkpoint
    for (const m of world.level.mushrooms) drawMushroom(ctx, m, time);
    if (world.level.launchers) {
      for (const l of world.level.launchers) drawSpinLauncher(ctx, l, time);
    }
    for (const s of world.level.signs) drawSignpost(ctx, s);
    drawCheckpoint(ctx, world.level.checkpoint, world.checkpointReached, time);

    // 7. Collectibles (Dew Drops & Jam Crystals)
    for (const d of world.dews) {
      if (!d.collected) drawDew(ctx, d, time);
    }
    for (const c of world.crystals) {
      if (!c.collected) drawCrystal(ctx, c, time, world.level.theme);
    }

    // 8. Purified Forest Critters
    for (const c of world.critters) drawCritter(ctx, c);

    // 9. Jam Monsters (Stage 2 = cute yellow chicks, Stage 3 = Beyblade-style battling tops!)
    for (const e of world.enemies) {
      if (e.alive) drawEnemy(ctx, e, time, world.level.theme);
    }

    // 10. Boss (Giant Bubble Slime King)
    if (world.boss.alive && world.cameraX + W > world.level.bossArenaLeft - 200) {
      drawBoss(ctx, world.boss, time);
    }

    // 11. Companions (behind leader)
    for (const comp of world.companions) {
      drawCompanion(ctx, comp, time);
    }

    // 12. Active Player Hero
    drawPlayer(ctx, world, time);

    // 13. Projectiles & Enemy Water Balls
    for (const pr of world.projectiles) drawProjectile(ctx, pr);
    for (const es of world.enemyShots) drawWaterBall(ctx, es, time);

    // 14. Particles & Floating Text
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 36px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    for (const ft of world.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(59, 39, 24, 0.9)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore(); // end camera transform

    // 15. On-screen Toast Notification
    if (world.toastTimer > 0 && world.toastText) {
      drawToast(ctx, W, world.toastText, Math.min(1, world.toastTimer * 2));
    }

    // 16. FULL-SCREEN SAITAMA "SERIOUS PUNCH" ANIME CUT-IN OVERLAY!
    if (world.saitamaAnim && world.saitamaAnim.active) {
      drawSaitamaUltimate(ctx, W, H, world.saitamaAnim.timer, world.saitamaAnim.duration);
    }

    ctx.restore();
  }

  function drawParallaxBackground(ctx, camX, W, H, time, level) {
    if (level && level.theme === 'starship') {
      drawStarshipBackground(ctx, camX, W, H, time);
      return;
    }
    const bgKey = (level && level.bgKey) || 'bg';
    const bg = images[bgKey] || images.bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const parallax = 0.24;
      // Scale panorama height to match viewport height cleanly, preserving natural aspect ratio (non-mirrored seamless wrap!)
      const tileW = Math.round(H * (bg.naturalWidth / bg.naturalHeight));
      const scroll = (camX * parallax) % tileW;
      let startX = -Math.floor(scroll);
      if (startX > 0) startX -= tileW;

      for (let x = startX; x < W + tileW; x += tileW) {
        ctx.drawImage(bg, x, 0, tileW + 1, H);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#87ceeb');
      grad.addColorStop(1, '#d8f3c5');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Drifting whimsical orchard mist wisps in Stage 2
    if (level && level.theme === 'orchard') {
      ctx.save();
      for (let m = 0; m < 5; m++) {
        const mx = ((m * 340 - camX * 0.35 + time * (14 + m * 3)) % (W + 420) + (W + 420)) % (W + 420) - 210;
        const my = 430 + Math.sin(time * 0.7 + m * 1.4) * 35 + (m % 2) * 55;
        const grad = ctx.createRadialGradient(mx, my, 20, mx, my, 180);
        grad.addColorStop(0, 'rgba(255, 253, 245, 0.36)');
        grad.addColorStop(1, 'rgba(255, 253, 245, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(mx, my, 190, 52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft midground drifting dandelion / pollen sparkles
    ctx.fillStyle = 'rgba(255, 252, 224, 0.65)';
    for (let i = 0; i < 18; i++) {
      const px = ((i * 197 + time * 18 - camX * 0.45) % (W + 80) + (W + 80)) % (W + 80) - 40;
      const py = 120 + Math.sin(time * 0.9 + i * 1.7) * 50 + (i % 4) * 95;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStarshipBackground(ctx, camX, W, H, time) {
    // Seamless blend from Whispering Woods (camX < 2500) into Dark Matter Starship (camX >= 2500)
    const shipBlend = Math.max(0, Math.min(1, (camX - 2100) / 800));

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (shipBlend < 0.5) {
      sky.addColorStop(0, '#161b3a');
      sky.addColorStop(0.55, '#2b395c');
      sky.addColorStop(1, '#223d34');
    } else {
      sky.addColorStop(0, '#0d0c22');
      sky.addColorStop(0.55, '#211842');
      sky.addColorStop(1, '#1a1a2e');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Starry cosmos
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 173 - camX * 0.08) % W + W) % W;
      const sy = (i * 89) % 360;
      const tw = 0.4 + 0.6 * Math.sin(time * 3 + i);
      ctx.fillStyle = `rgba(235, 240, 255, ${tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Colossal Dark Matter Starship hovering ominously in the upper sky!
    ctx.save();
    const shipX = W * 0.62 - (camX * 0.05) + Math.sin(time * 0.8) * 10;
    const shipY = 128 + Math.sin(time * 1.1) * 6;
    ctx.fillStyle = '#25213d';
    ctx.strokeStyle = '#7e63b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(shipX - 360, shipY + 12);
    ctx.lineTo(shipX - 240, shipY - 54);
    ctx.lineTo(shipX + 260, shipY - 48);
    ctx.lineTo(shipX + 380, shipY + 18);
    ctx.lineTo(shipX + 200, shipY + 58);
    ctx.lineTo(shipX - 220, shipY + 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing alien plasma vents on the starship hull
    for (let v = -220; v <= 220; v += 88) {
      ctx.fillStyle = (Math.floor(time * 4 + v) % 2 === 0) ? '#73e8ff' : '#d073ff';
      ctx.beginPath();
      ctx.ellipse(shipX + v, shipY + 12, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Whispering Woods giant silhouette trees (fades out once inside Starship)
    if (shipBlend < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - shipBlend;
      for (let i = 0; i < 8; i++) {
        const tx = ((i * 230 - camX * 0.25) % (W + 260) + (W + 260)) % (W + 260) - 130;
        ctx.fillStyle = '#1d362c';
        ctx.fillRect(tx - 24, 240, 48, 380);
        ctx.fillStyle = '#284f3d';
        ctx.beginPath();
        ctx.arc(tx, 235, 92, 0, Math.PI * 2);
        ctx.fill();
        // Glowing forest mushrooms at roots
        ctx.fillStyle = '#78e8ff';
        ctx.beginPath();
        ctx.arc(tx + 34, 560, 12, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Starship interior ribs & glowing energy conduits (fades in once inside Starship)
    if (shipBlend > 0.02) {
      ctx.save();
      ctx.globalAlpha = shipBlend;
      for (let i = 0; i < 7; i++) {
        const rx = ((i * 240 - camX * 0.3) % (W + 240) + (W + 240)) % (W + 240) - 120;
        ctx.fillStyle = '#2d2647';
        ctx.fillRect(rx, 0, 36, H);
        ctx.fillStyle = 'rgba(130, 224, 255, 0.28)';
        ctx.fillRect(rx + 14, 0, 8, H);
      }
      // Horizontal glowing conduit
      ctx.fillStyle = 'rgba(196, 108, 255, 0.25)';
      ctx.fillRect(0, 310, W, 14);
      ctx.restore();
    }
  }

  function drawGravityBeam(ctx, gb, time) {
    ctx.save();
    const grad = ctx.createLinearGradient(gb.x, gb.y + gb.h, gb.x, gb.y);
    grad.addColorStop(0, 'rgba(180, 105, 255, 0.42)');
    grad.addColorStop(1, 'rgba(110, 225, 255, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(gb.x, gb.y, gb.w, gb.h);

    // Rising anti-gravity chevrons
    ctx.strokeStyle = 'rgba(220, 195, 255, 0.72)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const cy = gb.y + gb.h - ((time * 120 + i * 72) % gb.h);
      ctx.beginPath();
      ctx.moveTo(gb.x + 20, cy + 12);
      ctx.lineTo(gb.x + gb.w / 2, cy);
      ctx.lineTo(gb.x + gb.w - 20, cy + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStreams(ctx, level, time) {
    // Draw sparkling blue water in ground gaps
    for (let i = 0; i < level.grounds.length - 1; i++) {
      const a = level.grounds[i];
      const b = level.grounds[i + 1];
      const x = a.x + a.w - 10;
      const w = b.x - x + 10;
      const y = level.groundY + 28;
      const grad = ctx.createLinearGradient(0, y, 0, 720);
      grad.addColorStop(0, 'rgba(98, 198, 232, 0.85)');
      grad.addColorStop(1, 'rgba(46, 134, 171, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, 720 - y);

      // Animated water ripples
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.5;
      for (let r = 0; r < 3; r++) {
        const ry = y + 14 + r * 24;
        const rx = x + 14 + Math.sin(time * 2.5 + r) * 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + w * 0.45, ry);
        ctx.stroke();
      }
    }
  }

  function drawGroundBlock(ctx, g) {
    // Earth soil base
    const soilGrad = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
    soilGrad.addColorStop(0, '#9a714c');
    soilGrad.addColorStop(0.35, '#7a5436');
    soilGrad.addColorStop(1, '#583b24');
    ctx.fillStyle = soilGrad;
    drawRoundedRect(ctx, g.x, g.y + 8, g.w, g.h, 14);
    ctx.fill();

    // Lush sunlit grass cap
    const grassGrad = ctx.createLinearGradient(0, g.y - 4, 0, g.y + 26);
    grassGrad.addColorStop(0, '#8ad158');
    grassGrad.addColorStop(1, '#4f9a3e');
    ctx.fillStyle = grassGrad;
    drawRoundedRect(ctx, g.x - 2, g.y - 2, g.w + 4, 24, 10);
    ctx.fill();

    // Watercolor outline & wildflower dots
    ctx.strokeStyle = '#3b6d2e';
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let fx = g.x + 28; fx < g.x + g.w - 24; fx += 78) {
      ctx.fillStyle = (fx % 156 === 28) ? '#fff6a9' : '#ffd1dc';
      ctx.beginPath();
      ctx.arc(fx, g.y + 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPlatform(ctx, plat, time = 0) {
    if (plat.kind === 'alien') {
      // Dark Matter Starship glowing alloy platform!
      ctx.fillStyle = '#3c345c';
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#9c7eff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#73e8ff';
      ctx.fillRect(plat.x + 14, plat.y + plat.h / 2 - 2, plat.w - 28, 4);
      return;
    }

    if (plat.kind === 'gear') {
      // Clockwork rotating brass gear platform!
      const cx1 = plat.x + 26;
      const cx2 = plat.x + plat.w - 26;
      const cy = plat.y + plat.h / 2;
      [cx1, cx2].forEach(cx => {
        ctx.save();
        ctx.translate(cx, cy + 4);
        ctx.rotate(time * 2.8 * (plat.gearDir || 1));
        ctx.fillStyle = '#d99a38';
        ctx.strokeStyle = '#5a3a1e';
        ctx.lineWidth = 2;
        for (let t = 0; t < 8; t++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-4, -18, 8, 7);
        }
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5a3a1e';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.fillStyle = '#c98e40';
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#5a3a1e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Conveyor direction chevrons
      ctx.fillStyle = '#fff0b3';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(plat.gearDir > 0 ? '»  »  »' : '«  «  «', plat.x + plat.w / 2, plat.y + 18);
      return;
    }

    if (plat.kind === 'log_ceiling') {
      // Hollow log exterior (warm mossy bark)
      const logGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
      logGrad.addColorStop(0, '#8b623f');
      logGrad.addColorStop(0.5, '#6d482a');
      logGrad.addColorStop(1, '#4e321c');
      ctx.fillStyle = logGrad;
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 16);
      ctx.fill();
      ctx.strokeStyle = '#3c2514';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Moss strip on top of log
      ctx.fillStyle = '#6db34a';
      drawRoundedRect(ctx, plat.x + 10, plat.y - 3, plat.w - 20, 12, 6);
      ctx.fill();

      // Subtle arrow indicator for Lele tunnel (2x text)
      ctx.fillStyle = 'rgba(255, 244, 190, 0.95)';
      ctx.strokeStyle = 'rgba(59, 39, 24, 0.9)';
      ctx.lineWidth = 5;
      ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      const label = window.I18N.lang === 'zh' ? '🐹 樂樂通道' : '🐹 Lele Tunnel';
      ctx.strokeText(label, plat.x + plat.w / 2, plat.y + 38);
      ctx.fillText(label, plat.x + plat.w / 2, plat.y + 38);
      return;
    }

    if (plat.kind === 'moving') {
      // Moving orchard wooden lift platform with warm brass end-caps
      ctx.fillStyle = '#c48a47';
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#5a3a1e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Brass gear rivets on both ends
      ctx.fillStyle = '#ffd05c';
      ctx.beginPath();
      ctx.arc(plat.x + 12, plat.y + plat.h / 2, 5, 0, Math.PI * 2);
      ctx.arc(plat.x + plat.w - 12, plat.y + plat.h / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6d4414';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      return;
    }

    if (plat.kind === 'wood' || plat.kind === 'bridge') {
      ctx.fillStyle = plat.kind === 'bridge' ? '#b8834d' : '#a77442';
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 7);
      ctx.fill();
      ctx.strokeStyle = '#5a3a1e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Wood grain planks
      ctx.strokeStyle = 'rgba(90, 58, 30, 0.4)';
      for (let px = plat.x + 28; px < plat.x + plat.w - 10; px += 28) {
        ctx.beginPath();
        ctx.moveTo(px, plat.y + 2);
        ctx.lineTo(px, plat.y + plat.h - 2);
        ctx.stroke();
      }
    } else {
      // Grassy floating ledge
      ctx.fillStyle = '#7e5938';
      drawRoundedRect(ctx, plat.x + 4, plat.y + 8, plat.w - 8, plat.h - 4, 8);
      ctx.fill();
      ctx.fillStyle = '#7bc950';
      drawRoundedRect(ctx, plat.x, plat.y, plat.w, 14, 7);
      ctx.fill();
      ctx.strokeStyle = '#3c6e2d';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawWarmSpring(ctx, s, groundY, time) {
    ctx.fillStyle = 'rgba(135, 232, 245, 0.82)';
    ctx.beginPath();
    ctx.ellipse(s.x + s.w / 2, groundY + 4, s.w / 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d6faff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rising gentle steam wisps
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const sx = s.x + 24 + i * 30;
      const offset = (time * 24 + i * 16) % 36;
      ctx.globalAlpha = 1 - offset / 36;
      ctx.beginPath();
      ctx.moveTo(sx, groundY - offset);
      ctx.quadraticCurveTo(sx + 8, groundY - offset - 10, sx - 3, groundY - offset - 20);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawMushroom(ctx, m, time) {
    const bounce = Math.sin(time * 4 + m.x) * 1.5;
    // Stem
    ctx.fillStyle = '#f5e8cc';
    drawRoundedRect(ctx, m.x - 10, m.y - 22, 20, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#6c5238';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cap
    ctx.fillStyle = '#e8687a';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y - 22 + bounce, 28, 15, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Polka dots
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath();
    ctx.arc(m.x - 12, m.y - 28 + bounce, 4, 0, Math.PI * 2);
    ctx.arc(m.x + 2, m.y - 31 + bounce, 4.5, 0, Math.PI * 2);
    ctx.arc(m.x + 14, m.y - 26 + bounce, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpinLauncher(ctx, l, time) {
    ctx.save();
    ctx.translate(l.x, l.y);
    // Brass stadium launcher pad
    ctx.fillStyle = '#b87a2e';
    drawRoundedRect(ctx, -32, -16, 64, 16, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a2e14';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Glowing emerald spinning disc on top
    ctx.fillStyle = '#4de89b';
    ctx.beginPath();
    ctx.ellipse(0, -18, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rising swirl arrow
    const pulse = Math.sin(time * 7) * 5;
    ctx.strokeStyle = '#ffe57f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -28 + pulse);
    ctx.lineTo(0, -40 + pulse);
    ctx.lineTo(10, -28 + pulse);
    ctx.stroke();
    ctx.restore();
  }

  function drawSignpost(ctx, s) {
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(s.x - 5, s.y - 48, 10, 48);
    ctx.fillStyle = '#d4a36a';
    drawRoundedRect(ctx, s.x - 26, s.y - 72, 52, 34, 7);
    ctx.fill();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#4e3118';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', s.x, s.y - 47);
  }

  function drawCheckpoint(ctx, cp, reached, time) {
    ctx.fillStyle = '#734b28';
    ctx.fillRect(cp.x - 4, cp.y - 82, 8, 82);
    const wave = Math.sin(time * 5) * 4;
    ctx.fillStyle = reached ? '#ffbe42' : '#9fb8a0';
    ctx.beginPath();
    ctx.moveTo(cp.x + 4, cp.y - 80);
    ctx.lineTo(cp.x + 54, cp.y - 68 + wave);
    ctx.lineTo(cp.x + 4, cp.y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4f3319';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawDew(ctx, d, time) {
    const y = d.y + Math.sin(d.bob) * 5;
    ctx.save();
    ctx.translate(d.x, y);
    // Glow
    ctx.fillStyle = 'rgba(130, 232, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI * 2);
    ctx.fill();
    // Teardrop
    ctx.fillStyle = '#72e3ff';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(10, 2, 0, 11);
    ctx.quadraticCurveTo(-10, 2, 0, -12);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Specular shine
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-3, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrystal(ctx, c, time, theme = 'slope') {
    const y = c.y + Math.sin(c.bob) * 6;
    const isAmber = theme === 'orchard' || theme === true;
    const isEmerald = theme === 'port';
    const isStarship = theme === 'starship';
    ctx.save();
    ctx.translate(c.x, y);
    ctx.rotate(Math.sin(time * 2 + c.id) * 0.12);
    ctx.fillStyle = isStarship ? 'rgba(202, 118, 255, 0.42)' : (isEmerald ? 'rgba(82, 235, 160, 0.38)' : (isAmber ? 'rgba(255, 198, 72, 0.38)' : 'rgba(98, 212, 255, 0.35)'));
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isStarship ? '#c46bff' : (isEmerald ? '#3ad98b' : (isAmber ? '#ffae38' : '#47c8ff'));
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(13, -4);
    ctx.lineTo(9, 16);
    ctx.lineTo(-9, 16);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isEmerald ? '#e8fff3' : (isAmber ? '#fff6d6' : '#e8fbff');
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(6, -3);
    ctx.lineTo(0, 4);
    ctx.lineTo(-5, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawEnemy(ctx, e, time, theme = 'slope') {
    // Stage 4: Three classic One-Punch Man Tiger-level Monsters (虎級怪人)!
    if (e.type === 'crablante' || e.type === 'kombu' || e.type === 'gorilla') {
      drawTigerMonster(ctx, e, time);
      return;
    }
    if (theme === 'orchard' || theme === true) {
      // Adorable fluffy yellow orchard chick enemy!
      ctx.save();
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h;
      ctx.translate(cx, cy);
      const facing = e.vx >= 0 ? 1 : -1;
      const sq = 1 + Math.sin(e.anim * 1.1) * 0.07;
      const shakeX = e.stunTimer > 0 ? Math.sin(time * 45) * 4 : 0;
      ctx.translate(shakeX, 0);
      ctx.scale(facing * sq, 2 - sq);

      // Cute little orange feet
      const step = Math.sin(e.anim * 1.4) * 3;
      ctx.strokeStyle = '#d96b1c';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -4); ctx.lineTo(-9 + step, 1);
      ctx.moveTo(7, -4);  ctx.lineTo(9 - step, 1);
      ctx.stroke();

      // Fluffy round yellow body
      const bodyGrad = ctx.createRadialGradient(-5, -e.h * 0.62, 4, 0, -e.h * 0.48, e.w * 0.6);
      if (e.hurtFlash > 0) {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(1, '#fff6b8');
      } else {
        bodyGrad.addColorStop(0, '#fff27a');
        bodyGrad.addColorStop(0.65, '#ffd83b');
        bodyGrad.addColorStop(1, '#f0a822');
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, -e.h * 0.48, e.w * 0.48, e.h * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6e4719';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Fluffy head feather tuft
      ctx.fillStyle = '#ffe047';
      ctx.beginPath();
      ctx.moveTo(-4, -e.h * 0.9);
      ctx.quadraticCurveTo(-2, -e.h * 1.12, 4, -e.h * 0.95);
      ctx.quadraticCurveTo(8, -e.h * 1.08, 9, -e.h * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flapping wing (flaps faster for flying chicks!)
      const wingFlap = e.type === 'floater'
        ? Math.sin(time * 22 + e.id) * 0.65
        : Math.sin(e.anim * 1.5) * 0.22;
      ctx.save();
      ctx.translate(-4, -e.h * 0.46);
      ctx.rotate(wingFlap);
      ctx.fillStyle = '#ffcb2e';
      ctx.beginPath();
      ctx.ellipse(-4, 2, 11, 7, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Little orange beak facing forward
      ctx.fillStyle = '#ff7d26';
      ctx.beginPath();
      ctx.moveTo(e.w * 0.42, -e.h * 0.56);
      ctx.lineTo(e.w * 0.64, -e.h * 0.48);
      ctx.lineTo(e.w * 0.42, -e.h * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7a3b10';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rosy cheek
      ctx.fillStyle = 'rgba(255, 118, 102, 0.55)';
      ctx.beginPath();
      ctx.ellipse(e.w * 0.2, -e.h * 0.42, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Expressive eyes
      ctx.fillStyle = '#2d1c12';
      if (e.stunTimer > 0) {
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('><', e.w * 0.18, -e.h * 0.52);
      } else {
        ctx.beginPath();
        ctx.arc(e.w * 0.22, -e.h * 0.58, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(e.w * 0.24, -e.h * 0.61, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (theme === 'port' || e.type === 'top') {
      // Beyblade-style metallic battling top enemy (4 distinct color variants!)
      const variant = e.id % 4;
      const img = images[`bey_${variant}`];
      const auraColors = [
        'rgba(78, 198, 255, 0.85)',  // Cobalt Blue
        'rgba(255, 112, 67, 0.85)',  // Fiery Red-Orange
        'rgba(255, 224, 72, 0.88)',  // Electric Yellow
        'rgba(82, 240, 178, 0.85)'   // Emerald-Purple
      ];
      ctx.save();
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;

      // Ground shadow
      ctx.fillStyle = 'rgba(30, 42, 34, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, e.y + e.h + 2, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);

      if (e.stunTimer > 0) {
        // Dizzy tipped-over wobble when stunned!
        ctx.rotate(Math.sin(time * 22) * 0.42);
      } else {
        // High-speed spinning energy vortex ring & fast precession wobble!
        ctx.strokeStyle = auraColors[variant];
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(0, 6, 32, 10, 0, time * 18, time * 18 + Math.PI * 1.45);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 28, 8, 0, -time * 22, -time * 22 + Math.PI * 1.15);
        ctx.stroke();

        ctx.rotate(Math.sin(time * 26 + e.id) * 0.14);
        // Subtle horizontal spin shimmer
        const spinSquash = 0.94 + Math.abs(Math.sin(time * 24 + e.id)) * 0.12;
        ctx.scale(spinSquash, 1);
      }

      if (e.hurtFlash > 0) {
        ctx.filter = 'brightness(1.85)';
      }

      if (img && img.complete && img.naturalWidth > 0) {
        const targetH = 52;
        const targetW = targetH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -targetW / 2, -targetH / 2 + 2, targetW, targetH);
      } else {
        ctx.fillStyle = '#3ad98b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h;
    ctx.translate(cx, cy);
    const sq = 1 + Math.sin(e.anim) * 0.08;
    const shakeX = e.stunTimer > 0 ? Math.sin(time * 45) * 4 : 0;
    ctx.translate(shakeX, 0);
    ctx.scale(sq, 2 - sq);

    // Translucent jelly body
    let bodyColor = 'rgba(72, 184, 245, 0.85)';
    let rimColor = '#2176b5';
    if (e.type === 'hopper') { bodyColor = 'rgba(155, 114, 232, 0.85)'; rimColor = '#5b399e'; }
    if (e.type === 'floater') { bodyColor = 'rgba(255, 138, 178, 0.85)'; rimColor = '#b8426e'; }
    if (e.hurtFlash > 0) bodyColor = '#ffffff';

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-e.w / 2, 0);
    ctx.quadraticCurveTo(-e.w / 2 - 4, -e.h, 0, -e.h);
    ctx.quadraticCurveTo(e.w / 2 + 4, -e.h, e.w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Jelly highlight
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-e.w * 0.2, -e.h * 0.68, 7, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Cute grumpy/sneezy eyes
    ctx.fillStyle = '#2d1c12';
    if (e.stunTimer > 0) {
      // Dizzy X eyes (2x)
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('> <', 0, -e.h * 0.36);
    } else {
      ctx.beginPath();
      ctx.arc(-8, -e.h * 0.45, 3.5, 0, Math.PI * 2);
      ctx.arc(8, -e.h * 0.45, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTigerMonster(ctx, e, time) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h;

    // Ground shadow
    ctx.fillStyle = 'rgba(18, 12, 32, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, e.w * 0.65, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    const facing = e.vx >= 0 ? 1 : -1;
    const shakeX = e.stunTimer > 0 ? Math.sin(time * 45) * 5 : 0;
    ctx.translate(shakeX, 0);
    ctx.scale(facing, 1);

    if (e.hurtFlash > 0) ctx.filter = 'brightness(1.85)';

    if (e.type === 'crablante') {
      // === CRABLANTE (蟹爪蘭蒂) — Murata Tall Humanoid Crab Monster ===
      const walk = Math.sin(e.anim * 1.9);
      const attacking = e.attackTimer > 0;
      const lungeLean = attacking ? 0.18 : Math.sin(e.anim * 0.9) * 0.05;
      ctx.rotate(lungeLean);

      // Articulated lanky crab-human legs
      const legStride = walk * 11;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // Back leg
      ctx.strokeStyle = '#6b1914'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-14 - legStride * 0.7, -18); ctx.lineTo(-10 - legStride, -2); ctx.stroke();
      ctx.strokeStyle = '#d43a2e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-14 - legStride * 0.7, -18); ctx.lineTo(-10 - legStride, -2); ctx.stroke();
      // Front leg
      ctx.strokeStyle = '#6b1914'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(14 + legStride * 0.7, -18); ctx.lineTo(12 + legStride, -2); ctx.stroke();
      ctx.strokeStyle = '#eb4b3d'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(14 + legStride * 0.7, -18); ctx.lineTo(12 + legStride, -2); ctx.stroke();

      // Iconic red trunks / briefs
      ctx.fillStyle = '#c92a2a'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-18, -42); ctx.lineTo(18, -42); ctx.lineTo(13, -27); ctx.lineTo(0, -23); ctx.lineTo(-13, -27);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // White waistband trim
      ctx.fillStyle = '#ffe5e0';
      ctx.fillRect(-17, -43, 34, 4);

      // Spiky dorsal crab carapace ridge behind shoulders
      ctx.fillStyle = '#9e1c14'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -64); ctx.lineTo(-36, -78); ctx.lineTo(-18, -74);
      ctx.lineTo(-22, -88); ctx.lineTo(-6, -79); ctx.lineTo(6, -86);
      ctx.lineTo(16, -76); ctx.lineTo(28, -68); ctx.lineTo(20, -44); ctx.lineTo(-20, -44);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Muscular chitin torso with cel-shaded shell plates
      const torsoG = ctx.createLinearGradient(-22, -78, 22, -40);
      torsoG.addColorStop(0, '#ff634f');
      torsoG.addColorStop(0.55, '#dc3427');
      torsoG.addColorStop(1, '#8c1a12');
      ctx.fillStyle = torsoG;
      ctx.beginPath();
      ctx.moveTo(-22, -68); ctx.quadraticCurveTo(0, -80, 23, -68);
      ctx.lineTo(16, -42); ctx.lineTo(-16, -42);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Shell abdominal segments & pectoral line
      ctx.strokeStyle = '#5c120d'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -61); ctx.quadraticCurveTo(0, -56, 16, -61);
      ctx.moveTo(-12, -52); ctx.lineTo(12, -52);
      ctx.moveTo(0, -72); ctx.lineTo(0, -44);
      ctx.stroke();

      // Back claw (smaller snapping pincer)
      ctx.save();
      ctx.translate(-22, -64);
      ctx.rotate(-0.35 + Math.sin(time * 9 + e.id) * 0.14);
      ctx.fillStyle = '#b8251a'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2.5;
      ctx.fillRect(-16, -5, 16, 10); ctx.strokeRect(-16, -5, 16, 10);
      ctx.beginPath();
      ctx.arc(-22, 0, 12, 0.45, Math.PI * 1.65); ctx.lineTo(-22, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // Menacing crab head, jagged grin & tall curved eye stalks
      ctx.fillStyle = '#e63d30'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(2, -74, 16, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Jagged grinning mouth
      ctx.fillStyle = '#240808';
      ctx.beginPath();
      ctx.moveTo(-6, -69); ctx.lineTo(14, -70); ctx.lineTo(11, -64); ctx.lineTo(-4, -65); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(-2, -69, 4, 3); ctx.fillRect(5, -69, 4, 3);

      // Tall eye stalks
      const stalkSway = e.stunTimer > 0 ? Math.sin(time * 28) * 6 : Math.sin(time * 6) * 2;
      ctx.strokeStyle = '#8c1a12'; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-6, -82); ctx.quadraticCurveTo(-12 + stalkSway, -95, -10 + stalkSway, -101);
      ctx.moveTo(9, -82);  ctx.quadraticCurveTo(15 + stalkSway, -95, 13 + stalkSway, -101);
      ctx.stroke();
      // Bulging fierce eyes
      for (const ex of [-10 + stalkSway, 13 + stalkSway]) {
        ctx.fillStyle = '#fffbe8'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ex, -102, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#140808';
        ctx.beginPath(); ctx.arc(ex + 2, -102, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // GIANT FRONT SERRATED PINCER (articulated upper + lower jaws!)
      const snapOpen = attacking
        ? Math.max(0.05, Math.sin(e.attackTimer * 18) * 0.55)
        : 0.22 + Math.abs(Math.sin(time * 8 + e.id)) * 0.28;
      ctx.save();
      ctx.translate(18, -62);
      ctx.rotate(attacking ? -0.35 + (0.55 - e.attackTimer) * 1.4 : 0.15 + Math.sin(e.anim) * 0.12);
      // Forearm segment
      ctx.fillStyle = '#e0392b'; ctx.strokeStyle = '#3d0c0a'; ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, -2, -7, 22, 14, 5); ctx.fill(); ctx.stroke();
      ctx.translate(20, 0);
      // Upper giant pincer blade
      ctx.save();
      ctx.rotate(-snapOpen);
      ctx.fillStyle = '#ff5242';
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.quadraticCurveTo(22, -24, 34, -4);
      ctx.lineTo(24, -2); ctx.lineTo(18, -6); ctx.lineTo(12, -2); ctx.lineTo(0, -1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Specular highlight
      ctx.fillStyle = 'rgba(255,220,200,0.45)';
      ctx.beginPath(); ctx.ellipse(14, -12, 8, 3, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Lower giant pincer jaw
      ctx.save();
      ctx.rotate(snapOpen * 0.85);
      ctx.fillStyle = '#c92a1e';
      ctx.beginPath();
      ctx.moveTo(0, 8); ctx.quadraticCurveTo(20, 20, 31, 4);
      ctx.lineTo(20, 2); ctx.lineTo(13, 5); ctx.lineTo(0, 1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Red slash arc during lunge attack!
      if (attacking) {
        ctx.strokeStyle = 'rgba(255, 220, 120, 0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(16, 0, 34, -0.9, 0.8); ctx.stroke();
      }
      ctx.restore();

    } else if (e.type === 'kombu') {
      // === KOMBU INFINITY (無限昆布) — Tall Eerie Kelp-Tendril Monster ===
      const hover = Math.sin(time * 5 + e.id) * 4;
      const lashing = e.attackTimer > 0;
      ctx.translate(0, hover);

      // 6 Multi-segment articulated waving razor-kelp tentacles!
      for (let k = 0; k < 6; k++) {
        const side = k % 2 === 0 ? 1 : -1;
        const idx = Math.floor(k / 2);
        const phase = time * (lashing ? 18 : 7.5) + k * 1.15;
        const reach = lashing && side > 0 ? 54 : 34 + idx * 8;
        const baseY = -66 + idx * 14;
        const midX = side * (reach * 0.55) + Math.sin(phase) * 11;
        const midY = baseY - 18 + Math.cos(phase) * 10;
        const tipX = side * reach + Math.cos(phase * 1.2) * 14;
        const tipY = baseY - (lashing && side > 0 ? 2 : 10) + Math.sin(phase * 1.3) * 14;

        // Dark kelp outline
        ctx.strokeStyle = '#0d2b18'; ctx.lineWidth = 10 - idx; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(side * 8, baseY); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
        // Glossy emerald inner kelp
        ctx.strokeStyle = lashing && side > 0 ? '#5ef295' : '#216e3f'; ctx.lineWidth = 5.5 - idx * 0.6;
        ctx.beginPath(); ctx.moveTo(side * 8, baseY); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
        // Specular leaf ridge
        ctx.strokeStyle = 'rgba(170, 255, 200, 0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(side * 10, baseY - 2); ctx.quadraticCurveTo(midX, midY - 2, tipX, tipY - 1); ctx.stroke();
      }

      // Layered tall dark-kelp cloak body
      const cloakG = ctx.createLinearGradient(-20, -84, 20, 0);
      cloakG.addColorStop(0, '#183d27');
      cloakG.addColorStop(0.5, '#12291c');
      cloakG.addColorStop(1, '#08140d');
      ctx.fillStyle = cloakG; ctx.strokeStyle = '#36b566'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, -84); ctx.lineTo(14, -84);
      ctx.quadraticCurveTo(24, -46, 20, -4);
      ctx.lineTo(10, -10); ctx.lineTo(0, -2); ctx.lineTo(-10, -10); ctx.lineTo(-20, -4);
      ctx.quadraticCurveTo(-24, -46, -14, -84);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Eerie kelp hair crown & pale angular face
      ctx.fillStyle = '#c8d6cc'; ctx.strokeStyle = '#0f2418'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -82); ctx.lineTo(12, -82); ctx.lineTo(10, -60); ctx.lineTo(0, -54); ctx.lineTo(-10, -60);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Sharp manga shadow across forehead
      ctx.fillStyle = 'rgba(10, 28, 18, 0.55)';
      ctx.fillRect(-11, -82, 22, 10);

      // Glowing yellow sinister slit eyes
      ctx.fillStyle = '#ffe84a';
      ctx.beginPath();
      ctx.moveTo(-8, -71); ctx.lineTo(-1, -69); ctx.lineTo(-6, -66); ctx.closePath();
      ctx.moveTo(10, -71); ctx.lineTo(3, -69); ctx.lineTo(8, -66); ctx.closePath();
      ctx.fill();
      // Wide jagged predator grin
      ctx.strokeStyle = '#14291d'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -60); ctx.lineTo(-3, -58); ctx.lineTo(1, -60); ctx.lineTo(5, -58); ctx.lineTo(8, -60);
      ctx.stroke();

      // Flowing emerald kelp-hair crown
      ctx.fillStyle = '#1b5732'; ctx.strokeStyle = '#091f12'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -80); ctx.lineTo(-22, -98); ctx.lineTo(-8, -90);
      ctx.lineTo(0, -104); ctx.lineTo(10, -90); ctx.lineTo(22, -97); ctx.lineTo(16, -80);
      ctx.closePath(); ctx.fill(); ctx.stroke();

    } else if (e.type === 'gorilla') {
      // === ARMORED GORILLA (盔甲大猩猩 — House of Evolution Cyborg #3) ===
      const airborne = e.y < e.baseY - 4;
      const slamming = e.slamTimer > 0;
      const shooting = e.attackTimer > 0;
      const stomp = airborne ? 0 : Math.sin(e.anim * 1.3);

      // Ground slam shockwave ring!
      if (slamming) {
        const sProg = 1 - e.slamTimer / 0.42;
        ctx.strokeStyle = `rgba(140, 225, 255, ${1 - sProg})`;
        ctx.lineWidth = 5 * (1 - sProg);
        ctx.beginPath();
        ctx.ellipse(0, 0, 26 + sProg * 52, 8 + sProg * 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rear jetpack thrusters & fiery exhaust when airborne!
      ctx.fillStyle = '#475266'; ctx.strokeStyle = '#1e2430'; ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, -34, -76, 14, 34, 4); ctx.fill(); ctx.stroke();
      if (airborne) {
        const flameH = 22 + Math.sin(time * 40) * 8;
        const fg = ctx.createLinearGradient(-27, -42, -27, -42 + flameH);
        fg.addColorStop(0, '#ffffff');
        fg.addColorStop(0.4, '#ffae38');
        fg.addColorStop(1, 'rgba(255, 68, 38, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(-33, -42); ctx.lineTo(-27, -42 + flameH); ctx.lineTo(-21, -42);
        ctx.closePath(); ctx.fill();
      }

      // Heavy hydraulic mecha legs
      ctx.fillStyle = '#5c687d'; ctx.strokeStyle = '#1e2430'; ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, -22, -28 + stomp * 4, 17, 28 - stomp * 4, 5); ctx.fill(); ctx.stroke();
      drawRoundedRect(ctx, 5, -28 - stomp * 4, 17, 28 + stomp * 4, 5); ctx.fill(); ctx.stroke();
      // Knee armor rivets
      ctx.fillStyle = '#9aa8bd';
      ctx.fillRect(-19, -18 + stomp * 4, 11, 6);
      ctx.fillRect(8, -18 - stomp * 4, 11, 6);

      // Massive broad angular titanium chest torso
      const bodyG = ctx.createLinearGradient(-30, -86, 30, -24);
      bodyG.addColorStop(0, '#c2cee0');
      bodyG.addColorStop(0.45, '#8694ab');
      bodyG.addColorStop(1, '#4c5669');
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(-30, -80); ctx.lineTo(30, -80);
      ctx.lineTo(24, -26); ctx.lineTo(-24, -26);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Chest armor plates & glowing cyan core vent
      ctx.strokeStyle = '#262e3d'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -54); ctx.lineTo(26, -54);
      ctx.moveTo(0, -80); ctx.lineTo(0, -54);
      ctx.stroke();
      ctx.fillStyle = '#5ee8ff';
      ctx.fillRect(-8, -68, 16, 7);

      // Heavy angled shoulder pauldrons
      ctx.fillStyle = '#9eacc2'; ctx.strokeStyle = '#1e2430'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-36, -84); ctx.lineTo(-14, -88); ctx.lineTo(-18, -66); ctx.lineTo(-38, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(36, -84); ctx.lineTo(14, -88); ctx.lineTo(18, -66); ctx.lineTo(38, -70); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Front articulated mecha arm + giant hydraulic fist (aims plasma or slams ground!)
      ctx.save();
      ctx.translate(24, -68);
      const armRot = slamming ? 0.55 : (shooting ? -0.35 : Math.sin(e.anim) * 0.14);
      ctx.rotate(armRot);
      // Piston upper arm
      ctx.fillStyle = '#626f85';
      drawRoundedRect(ctx, -6, 0, 14, 24, 4); ctx.fill(); ctx.stroke();
      // Giant armored gauntlet fist
      ctx.fillStyle = '#9aa8bd';
      drawRoundedRect(ctx, -10, 20, 24, 28, 7); ctx.fill(); ctx.stroke();
      // Glowing plasma muzzle when shooting!
      if (shooting) {
        ctx.fillStyle = '#ff6be0';
        ctx.beginPath(); ctx.arc(14, 34, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(14, 34, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Sculpted Cyborg Gorilla Helmet + Glowing Red Optic Visor!
      ctx.fillStyle = '#aebcd1'; ctx.strokeStyle = '#1e2430'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-18, -96); ctx.lineTo(18, -96); ctx.lineTo(22, -78); ctx.lineTo(14, -70); ctx.lineTo(-14, -70); ctx.lineTo(-22, -78);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Armored gorilla jaw guard
      ctx.fillStyle = '#6b778c';
      ctx.fillRect(-10, -78, 22, 8); ctx.strokeRect(-10, -78, 22, 8);
      // Menacing crimson optic visor with scanning glint!
      ctx.fillStyle = '#24080a';
      ctx.fillRect(-10, -90, 26, 9);
      ctx.fillStyle = e.stunTimer > 0 && Math.floor(time * 20) % 2 === 0 ? '#ffe066' : '#ff2e38';
      ctx.fillRect(-8, -88, 22, 5);
      // Moving scanner glint
      const scanX = -6 + ((time * 28) % 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(scanX, -88, 4, 5);
    }
    ctx.restore();
  }

  function drawBoss(ctx, b, time) {
    if (b.type === 'boros') {
      drawBoros(ctx, b, time);
      return;
    }
    // Select real hand-drawn Boss frame (0:idle, 1:jump/pounce/spin, 2:spit/bat/gear, 3:sneeze/burst!)
    let frameIdx = 0;
    if (b.stunTimer > 0 || b.wobbleTimer > 0) frameIdx = 3;
    else if (b.type === 'spinking' && b.spinDashTimer > 0) frameIdx = 1;
    else if (b.spitTimer > 0) frameIdx = 2;
    else if (b.y + b.h < 584) frameIdx = 1;

    const prefix = b.type === 'spinking' ? 'spinking' : (b.type === 'kiki' ? 'kiki' : 'boss');
    const img = images[`${prefix}_${frameIdx}`];
    ctx.save();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h;

    // Ground shadow
    ctx.fillStyle = 'rgba(30, 56, 40, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, b.w * 0.58, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    const shakeX = (b.stunTimer > 0 || b.wobbleTimer > 0) ? Math.sin(time * 42) * 7 : 0;
    ctx.translate(shakeX, 0);

    // Boss sprite faces LEFT naturally; flip if facing right
    const flipX = b.facing > 0 ? -1 : 1;
    const breath = 1 + Math.sin(b.anim) * 0.03;
    ctx.scale(flipX * breath, 2 - breath);

    if (b.hurtFlash > 0) {
      ctx.filter = 'brightness(1.85)';
    }

    if (img && img.complete && img.naturalWidth > 0) {
      const targetH = b.type === 'spinking'
        ? (frameIdx === 1 ? 136 : 134)
        : (b.type === 'kiki' ? (frameIdx === 1 ? 116 : 132) : (frameIdx === 1 ? 132 : 122));
      const targetW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -targetW / 2, -targetH + 6, targetW, targetH);
    } else {
      ctx.fillStyle = b.type === 'spinking' ? '#3ad98b' : (b.type === 'kiki' ? '#f59d3d' : '#4db8ff');
      ctx.beginPath();
      ctx.arc(0, -b.h / 2, b.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Overhead Spin Gauge Bar for Spin-King Pangolin!
    if (b.type === 'spinking') {
      ctx.save();
      const barW = 128;
      const barH = 12;
      const bx = cx - barW / 2;
      const by = b.y - 30;
      ctx.fillStyle = 'rgba(42, 28, 16, 0.85)';
      drawRoundedRect(ctx, bx - 3, by - 3, barW + 6, barH + 6, 9);
      ctx.fill();
      if (b.wobbleTimer > 0) {
        ctx.fillStyle = Math.floor(time * 12) % 2 === 0 ? '#ffe066' : '#ff8c42';
        drawRoundedRect(ctx, bx, by, barW * (b.wobbleTimer / 3.6), barH, 6);
        ctx.fill();
        ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#3b2718'; ctx.lineWidth = 4;
        const lbl = window.I18N.lang === 'zh' ? '⚡ 軸心不穩！快爆裂攻擊！' : '⚡ WOBBLING! BURST NOW!';
        ctx.strokeText(lbl, cx, by - 10);
        ctx.fillStyle = '#ffe57f';
        ctx.fillText(lbl, cx, by - 10);
      } else {
        const pct = Math.max(0, b.spinGauge / b.maxSpin);
        ctx.fillStyle = '#4de89b';
        drawRoundedRect(ctx, bx, by, barW * pct, barH, 6);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawCritter(ctx, c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = c.kind === 'kitten'
      ? '#f5a649'
      : (c.kind === 'bunny' ? '#e8f7ff' : (c.kind === 'chick' ? '#ffe878' : '#e6b88a'));
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a3e28';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Little ears
    if (c.kind === 'bunny') {
      ctx.beginPath();
      ctx.ellipse(-4, -14, 3, 7, -0.2, 0, Math.PI * 2);
      ctx.ellipse(4, -14, 3, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.kind === 'kitten') {
      ctx.beginPath();
      ctx.moveTo(-10, -6); ctx.lineTo(-7, -17); ctx.lineTo(-1, -10);
      ctx.moveTo(10, -6);  ctx.lineTo(7, -17);  ctx.lineTo(1, -10);
      ctx.fill();
      ctx.stroke();
    }
    // Happy eyes
    ctx.fillStyle = '#3b2718';
    ctx.beginPath();
    ctx.arc(-4, -1, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function getHeroFrameIndex(charIdx, animState, animTime) {
    // 0: idle, 1: walk/run A, 2: walk/run B, 3: jump, 4: fall / furball spin, 5: signature skill
    if (animState === 'attack' || animState === 'shield' || animState === 'dash') return 5;
    if (animState === 'doublejump') return 4;
    if (animState === 'jump') return 3;
    if (animState === 'fall') return 4;
    if (animState === 'walk') {
      // Alternate cleanly between idle/walkA/walkB for lively 3-step stride feel
      const cycle = Math.floor(animTime * 0.9) % 4;
      if (charIdx === 2) return cycle % 2 === 0 ? 1 : 2; // Lele fast 4-legged scamper!
      return cycle === 0 ? 1 : (cycle === 2 ? 2 : 0);
    }
    return 0;
  }

  function drawHeroSprite(ctx, charIdx, frameIdx, x, y, w, h, facing, squashX, squashY, bobOffset, alpha = 1, tilt = 0, spinAngle = 0) {
    const spec = window.GameEntities.HERO_SPECS[charIdx];
    const img = images[`${spec.spriteKey}_${frameIdx}`] || images[`${spec.spriteKey}_0`];
    ctx.save();
    ctx.globalAlpha = alpha;

    // Soft ground shadow
    ctx.fillStyle = 'rgba(42, 60, 32, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, w * 0.62, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Compute natural aspect-ratio draw dimensions per pose so no pose ever looks squished!
    let drawH = spec.drawH;
    if (charIdx === 1 && frameIdx === 5) drawH = spec.drawH * 0.72; // Qiuqiu lying down in loaf pose
    if (charIdx === 2 && (frameIdx === 1 || frameIdx === 2)) drawH = spec.drawH * 0.76; // Lele low horizontal scamper
    if (charIdx === 2 && frameIdx === 5) drawH = spec.drawH * 0.96; // Lele chili puff

    const aspect = (img && img.naturalWidth && img.naturalHeight)
      ? (img.naturalWidth / img.naturalHeight)
      : (spec.drawW / spec.drawH);
    const drawW = drawH * aspect;

    if (spinAngle !== 0) {
      ctx.translate(x + w / 2, y + h / 2 + bobOffset);
      ctx.rotate(spinAngle);
      ctx.scale(facing * squashX, squashY);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    } else {
      ctx.translate(x + w / 2, y + h);
      ctx.rotate(tilt);
      ctx.scale(facing * squashX, squashY);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -drawW / 2, -drawH + bobOffset + 2, drawW, drawH);
      } else {
        ctx.fillStyle = '#f2a93b';
        ctx.fillRect(-w / 2, -h, w, h);
      }
    }
    ctx.restore();
  }

  function drawCompanion(ctx, comp, time) {
    const spec = window.GameEntities.HERO_SPECS[comp.charIdx];
    let cState = 'idle';
    if (comp.activeFX > 0) cState = comp.charIdx === 1 ? 'shield' : 'dash';
    else if (comp.inAir) cState = 'jump';
    else if (comp.isMoving) cState = 'walk';

    const frameIdx = getHeroFrameIndex(comp.charIdx, cState, comp.bob);
    const bob = cState === 'walk' ? -Math.abs(Math.sin(comp.bob)) * 4 : 0;
    const scale = comp.activeFX > 0 ? 1.08 : 0.92;
    drawHeroSprite(ctx, comp.charIdx, frameIdx, comp.x, comp.y, spec.w, spec.h, comp.facing, scale, scale, bob, 0.94, 0, 0);
  }

  function drawPlayer(ctx, world, time) {
    const p = world.player;
    const blink = p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0;
    const state = p.animState || 'idle';
    const frameIdx = getHeroFrameIndex(world.activeIdx, state, p.animTime);

    // 1. Afterimage trail for Lele dash / double jump
    for (const ai of world.afterimages) {
      const a = (ai.life / ai.maxLife) * 0.42;
      const aiFrame = ai.spinAngle !== 0 ? 4 : 5;
      drawHeroSprite(ctx, ai.charIdx, aiFrame, ai.x, ai.y, ai.w, ai.h, ai.facing, 1, 1, 0, a, 0, ai.spinAngle);
    }

    // 2. Subtle natural polish (real pose comes from the hand-drawn sprite frame!)
    let sx = p.squashX;
    let sy = p.squashY;
    let bob = 0;

    if (state === 'idle') {
      const breath = Math.sin(time * 3.5);
      sy *= 1 + breath * 0.02;
    } else if (state === 'walk') {
      bob = -Math.abs(Math.sin(p.animTime * 1.1)) * 4;
    }

    // 3. Hot Spring Shield Dome & Ripples
    if (p.shieldTimer > 0) {
      ctx.save();
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      const r = Math.max(p.w, p.h) * 0.85 + Math.sin(time * 8) * 3;
      const g = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r);
      g.addColorStop(0, 'rgba(215, 252, 255, 0.16)');
      g.addColorStop(1, 'rgba(120, 230, 255, 0.55)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 236, 168, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, p.y + p.h - 2, r * 0.85, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Lele Gale Dash Vortex Ring
    if (state === 'dash') {
      ctx.save();
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      ctx.strokeStyle = 'rgba(255, 108, 68, 0.8)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 30, time * 18, time * 18 + Math.PI * 1.35);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Draw real action sprite frame!
    // Only spin during Lele double-jump somersault (frame 4), keep chili puff upright (frame 5)!
    const spin = (world.activeIdx === 2 && state === 'doublejump') ? p.spinAngle : 0;
    drawHeroSprite(ctx, world.activeIdx, frameIdx, p.x, p.y, p.w, p.h, p.facing, sx, sy, bob, blink ? 0.45 : 1, 0, spin);

    // 6. Qiuqiu sleepy idle Zzz! (2x)
    if (world.activeIdx === 1 && state === 'idle' && p.idleTimer > 1.4) {
      ctx.save();
      const zFloat = (time * 18) % 34;
      ctx.globalAlpha = 1 - zFloat / 34;
      ctx.fillStyle = '#fff8dc';
      ctx.strokeStyle = '#5a3e28';
      ctx.lineWidth = 5;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('Zzz', p.x + p.w / 2 + 20, p.y - 10 - zFloat);
      ctx.fillText('Zzz', p.x + p.w / 2 + 20, p.y - 10 - zFloat);
      ctx.restore();
    }

    // Subtle leader crown/pointer above active character
    ctx.fillStyle = '#ffd559';
    ctx.strokeStyle = '#5a3e28';
    ctx.lineWidth = 1.5;
    const arrowY = p.y - 14 + Math.sin(time * 6) * 3;
    ctx.beginPath();
    ctx.moveTo(p.x + p.w / 2, arrowY + 7);
    ctx.lineTo(p.x + p.w / 2 - 6, arrowY);
    ctx.lineTo(p.x + p.w / 2 + 6, arrowY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawProjectile(ctx, pr) {
    if (pr.kind === 'pebble') {
      ctx.fillStyle = '#ffcf54';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#734212';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (pr.kind === 'chili') {
      ctx.fillStyle = 'rgba(255, 92, 62, 0.35)';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBoros(ctx, b, time) {
    ctx.save();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h;

    // 1. Meteoric Burst / Unleashed High-Speed Dash Afterimages!
    if (b.borosAfterimages && b.borosAfterimages.length) {
      for (const ai of b.borosAfterimages) {
        const a = (ai.life / ai.maxLife) * 0.48;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(ai.x + b.w / 2, ai.y + b.h);
        ctx.scale(ai.facing > 0 ? -1 : 1, 1);
        ctx.fillStyle = ai.meteorBurst ? '#ff66ec' : '#55e0ff';
        ctx.beginPath();
        ctx.moveTo(-26, -152); ctx.lineTo(28, -152); ctx.lineTo(34, -82);
        ctx.lineTo(20, 0); ctx.lineTo(-22, 0); ctx.lineTo(-36, -82);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Collapsing Star Roaring Cannon FULL-WIDTH SPIRAL PLASMA BEAM!
    if (b.beamFireTimer > 0) {
      ctx.save();
      const beamDir = b.facing < 0 ? -1 : 1;
      const startX = cx + beamDir * 36;
      const beamLen = 1380;
      const bx = beamDir < 0 ? startX - beamLen : startX;
      const by = b.y + 18;
      const bh = 96 + Math.sin(time * 48) * 14;

      // Outer crimson-magenta shockwave halo
      const g = ctx.createLinearGradient(0, by - 20, 0, by + bh + 20);
      g.addColorStop(0, 'rgba(255, 45, 160, 0)');
      g.addColorStop(0.18, 'rgba(255, 70, 210, 0.78)');
      g.addColorStop(0.42, 'rgba(255, 225, 255, 0.98)');
      g.addColorStop(0.5, '#ffffff');
      g.addColorStop(0.62, 'rgba(130, 240, 255, 0.96)');
      g.addColorStop(0.84, 'rgba(95, 120, 255, 0.72)');
      g.addColorStop(1, 'rgba(95, 120, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx, by - 20, beamLen, bh + 40);

      // Blazing core flare at Boros's chest/palms
      const coreG = ctx.createRadialGradient(startX, by + bh / 2, 10, startX, by + bh / 2, 92);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.45, 'rgba(255, 110, 240, 0.9)');
      coreG.addColorStop(1, 'rgba(110, 235, 255, 0)');
      ctx.fillStyle = coreG;
      ctx.beginPath(); ctx.arc(startX, by + bh / 2, 92, 0, Math.PI * 2); ctx.fill();

      // Traveling plasma compression rings along the beam!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 4;
      for (let r = 0; r < 6; r++) {
        const offset = ((time * 1600 + r * 220) % beamLen) * beamDir;
        ctx.beginPath();
        ctx.ellipse(startX + offset, by + bh / 2, 16, bh * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Flying Shattered White & Gold Energy-Sealing Armor Shards!
    if (b.armorShards && b.armorShards.length) {
      for (const sh of b.armorShards) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sh.life / sh.maxLife);
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.fillStyle = sh.gold ? '#ffd55e' : '#edf4ff';
        ctx.strokeStyle = '#363d54';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-sh.w / 2, -sh.h / 2);
        ctx.lineTo(sh.w / 2, -sh.h * 0.2);
        ctx.lineTo(sh.w * 0.3, sh.h / 2);
        ctx.lineTo(-sh.w * 0.4, sh.h * 0.35);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(18, 8, 38, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, b.w * 0.62, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    const shakeX = (b.stunTimer > 0 || b.beamChargeTimer > 0 || b.armorShatterTimer > 0) ? Math.sin(time * 48) * 5.5 : 0;
    ctx.translate(shakeX, 0);
    // Natural facing is LEFT; flip when facing right
    const flipX = b.facing > 0 ? -1 : 1;
    ctx.scale(flipX, 1);

    // Dynamic posture lean (dashing forward, leaning back while charging, hovering breath)
    const isDashing = b.meteorDashTimer > 0;
    const isCharging = b.beamChargeTimer > 0;
    const isFiring = b.beamFireTimer > 0;
    const isShattering = b.armorShatterTimer > 0;
    const hoverY = Math.sin(time * 4.5) * 4;
    const bodyTilt = isDashing ? -0.26 : (isCharging ? 0.14 : (isFiring ? -0.1 : 0));
    ctx.translate(0, hoverY);
    ctx.rotate(bodyTilt);

    // 4. Phase 2 / Phase 3 Blazing Cosmic Aura & Orbiting Lightning Arcs!
    if (b.meteorBurst || b.armorBroken) {
      const auraR = (b.meteorBurst ? 112 : 94) + Math.sin(time * 16) * 10;
      const aura = ctx.createRadialGradient(0, -88, 18, 0, -88, auraR);
      if (b.meteorBurst) {
        aura.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        aura.addColorStop(0.38, 'rgba(255, 95, 235, 0.65)');
        aura.addColorStop(0.75, 'rgba(100, 225, 255, 0.32)');
        aura.addColorStop(1, 'rgba(120, 60, 255, 0)');
      } else {
        aura.addColorStop(0, 'rgba(115, 240, 255, 0.62)');
        aura.addColorStop(0.55, 'rgba(148, 82, 255, 0.35)');
        aura.addColorStop(1, 'rgba(120, 60, 255, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, -88, auraR, 0, Math.PI * 2); ctx.fill();

      // Jagged cosmic lightning arcs snapping around Boros!
      ctx.strokeStyle = b.meteorBurst ? '#fff0ff' : '#7ef2ff';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const ang = time * 5.5 + i * 1.57;
        const r1 = 52 + (i % 2) * 14;
        const x1 = Math.cos(ang) * r1;
        const y1 = -88 + Math.sin(ang) * (r1 * 1.15);
        const x2 = x1 + Math.cos(ang + 0.6) * 26;
        const y2 = y1 + Math.sin(ang + 0.6) * 26;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) / 2 + Math.sin(time * 40 + i) * 10, (y1 + y2) / 2 + Math.cos(time * 40 + i) * 10);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    if (b.hurtFlash > 0) ctx.filter = 'brightness(1.85)';

    // 5. Phase 1 Billowing Tattered Cosmic Cape (only while armored!)
    if (!b.armorBroken) {
      const capeWave = Math.sin(time * 8) * 14;
      ctx.fillStyle = '#2d1c4d';
      ctx.strokeStyle = '#140a26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -126);
      ctx.quadraticCurveTo(56, -112 + capeWave * 0.4, 72 + capeWave * 0.5, -24);
      ctx.lineTo(54, -12); ctx.lineTo(42, -26); ctx.lineTo(28, -8); ctx.lineTo(10, -24);
      ctx.lineTo(-4, -118);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // 6. Heroic Articulated Legs & Armored Greaves / Alien Boots
    const stride = isDashing ? 18 : Math.sin(b.anim * 1.1) * 9;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (!b.armorBroken) {
      // Phase 1: Ivory-white & gold armored greaves
      ctx.fillStyle = '#cfd8ea'; ctx.strokeStyle = '#333b52'; ctx.lineWidth = 3;
      // Back leg
      ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(26 + stride * 0.5, -26); ctx.lineTo(22 + stride, -2); ctx.lineTo(8 + stride, -2); ctx.lineTo(6, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Front leg
      ctx.fillStyle = '#e8effa';
      ctx.beginPath(); ctx.moveTo(-14, -56); ctx.lineTo(-24 - stride * 0.5, -26); ctx.lineTo(-22 - stride, -2); ctx.lineTo(-8 - stride, -2); ctx.lineTo(-4, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Gold knee spikes
      ctx.fillStyle = '#ffd55e';
      ctx.beginPath(); ctx.moveTo(-25 - stride * 0.5, -30); ctx.lineTo(-34 - stride * 0.5, -24); ctx.lineTo(-18 - stride * 0.5, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Phase 2 & 3: Baggy white alien warrior trousers + dark energy sashes!
      ctx.fillStyle = b.meteorBurst ? '#ffe3ff' : '#d8dce8';
      ctx.strokeStyle = b.meteorBurst ? '#ff6be0' : '#262047';
      ctx.lineWidth = 3;
      // Back leg
      ctx.beginPath(); ctx.moveTo(6, -58); ctx.lineTo(30 + stride * 0.4, -26); ctx.lineTo(22 + stride, -4); ctx.lineTo(8 + stride, -4); ctx.lineTo(2, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Front leg (extended knee strike during dash!)
      ctx.beginPath();
      if (isDashing) {
        ctx.moveTo(-8, -58); ctx.lineTo(-44, -44); ctx.lineTo(-24, -14); ctx.lineTo(-10, -18); ctx.lineTo(-24, -38); ctx.lineTo(-2, -52);
      } else {
        ctx.moveTo(-12, -58); ctx.lineTo(-28 - stride * 0.4, -26); ctx.lineTo(-22 - stride, -4); ctx.lineTo(-8 - stride, -4); ctx.lineTo(-2, -52);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Alien boots
      ctx.fillStyle = '#241c42';
      ctx.fillRect(-25 - (isDashing ? 0 : stride), -12, 18, 12);
      ctx.fillRect(6 + stride, -12, 18, 12);
    }

    // 7. Towering Muscular Torso / Ornate Phase 1 Sealing Armor
    if (!b.armorBroken) {
      // Ornate White & Gold Energy-Sealing Chestplate!
      const armG = ctx.createLinearGradient(-34, -126, 34, -56);
      armG.addColorStop(0, '#ffffff');
      armG.addColorStop(0.55, '#dce5f5');
      armG.addColorStop(1, '#9ba8c4');
      ctx.fillStyle = armG; ctx.strokeStyle = '#31394f'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, -122); ctx.lineTo(34, -122);
      ctx.lineTo(24, -66); ctx.lineTo(0, -54); ctx.lineTo(-24, -66);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Gold chest trim & glowing cyan energy seal gem
      ctx.strokeStyle = '#e8b339'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-28, -116); ctx.lineTo(0, -96); ctx.lineTo(28, -116);
      ctx.moveTo(-20, -76); ctx.lineTo(0, -64); ctx.lineTo(20, -76);
      ctx.stroke();
      ctx.fillStyle = '#6cf0ff'; ctx.strokeStyle = '#243c66'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -94, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Iconic Huge Curved Spiky Shoulder Pauldrons!
      ctx.fillStyle = '#eef4ff'; ctx.strokeStyle = '#31394f'; ctx.lineWidth = 3;
      // Front pauldron
      ctx.beginPath();
      ctx.moveTo(-26, -122); ctx.lineTo(-62, -138); ctx.lineTo(-50, -108); ctx.lineTo(-64, -98); ctx.lineTo(-32, -92);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Back pauldron
      ctx.beginPath();
      ctx.moveTo(26, -122); ctx.lineTo(62, -138); ctx.lineTo(50, -108); ctx.lineTo(64, -98); ctx.lineTo(32, -92);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Gold pauldron stripes
      ctx.fillStyle = '#ffd55e';
      ctx.beginPath(); ctx.moveTo(-34, -118); ctx.lineTo(-54, -128); ctx.lineTo(-46, -112); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34, -118); ctx.lineTo(54, -128); ctx.lineTo(46, -112); ctx.closePath(); ctx.fill();
    } else {
      // PHASE 2 (Unleashed Blue-Violet Muscular Alien) & PHASE 3 (Meteoric Burst Radiant Pink-White)!
      const skinG = ctx.createLinearGradient(-32, -128, 32, -56);
      if (b.meteorBurst) {
        skinG.addColorStop(0, '#ffffff');
        skinG.addColorStop(0.45, '#ff9bf5');
        skinG.addColorStop(1, '#d938c7');
      } else {
        skinG.addColorStop(0, '#6a78d1');
        skinG.addColorStop(0.55, '#3a3b82');
        skinG.addColorStop(1, '#1e1b4d');
      }
      ctx.fillStyle = skinG;
      ctx.strokeStyle = b.meteorBurst ? '#ffffff' : '#141136';
      ctx.lineWidth = 3;
      // Sculpted V-taper heroic muscular torso
      ctx.beginPath();
      ctx.moveTo(-34, -124); ctx.quadraticCurveTo(0, -132, 34, -124);
      ctx.lineTo(24, -76); ctx.lineTo(18, -56); ctx.lineTo(-18, -56); ctx.lineTo(-24, -76);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Glowing Murata-style jagged alien energy veins across pecs & abs!
      ctx.strokeStyle = b.meteorBurst ? '#ffffff' : '#6be8ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-26, -114); ctx.lineTo(-12, -102); ctx.lineTo(-18, -86); ctx.lineTo(-8, -68);
      ctx.moveTo(26, -114);  ctx.lineTo(12, -102);  ctx.lineTo(18, -86);  ctx.lineTo(8, -68);
      ctx.stroke();

      // Iconic Chest Eye / Blazing Energy Core!
      ctx.fillStyle = b.meteorBurst ? '#ffffff' : '#6cf0ff';
      ctx.strokeStyle = b.meteorBurst ? '#ff66ec' : '#16204d';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(-2, -98, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.meteorBurst ? '#ff42d6' : '#0e1738';
      ctx.beginPath(); ctx.arc(-3, -98, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // 8. Wild Towering Spiky Cosmic Hair (Flaring Upward Like Super Saiyan / Murata Boros!)
    const hairWave = Math.sin(time * (b.meteorBurst ? 18 : 9)) * 6;
    const hairG = ctx.createLinearGradient(0, -210, 0, -135);
    if (b.meteorBurst) {
      hairG.addColorStop(0, '#ffffff');
      hairG.addColorStop(0.6, '#ffe0ff');
      hairG.addColorStop(1, '#ff78e8');
    } else if (b.armorBroken) {
      hairG.addColorStop(0, '#ff8ef0');
      hairG.addColorStop(0.55, '#e83ec4');
      hairG.addColorStop(1, '#6e197a');
    } else {
      hairG.addColorStop(0, '#ffe899');
      hairG.addColorStop(0.6, '#ff99cc');
      hairG.addColorStop(1, '#a83e88');
    }
    ctx.fillStyle = hairG;
    ctx.strokeStyle = b.meteorBurst ? '#b82ea8' : '#2a0e3d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-22, -140);
    ctx.lineTo(-48, -172 + hairWave); ctx.lineTo(-22, -162);
    ctx.lineTo(-34, -198 - hairWave); ctx.lineTo(-8, -174);
    ctx.lineTo(4, -212 + hairWave);   ctx.lineTo(18, -174);
    ctx.lineTo(44, -196 - hairWave);  ctx.lineTo(28, -162);
    ctx.lineTo(54, -168 + hairWave);  ctx.lineTo(24, -138);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 9. Head, Fierce Single Cyclops Eye & Jagged Teeth!
    ctx.fillStyle = b.meteorBurst ? '#ffe8ff' : (b.armorBroken ? '#4c57ad' : '#3a468c');
    ctx.strokeStyle = '#181136'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, -148); ctx.lineTo(18, -148); ctx.lineTo(20, -126); ctx.lineTo(0, -116); ctx.lineTo(-20, -126);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Phase 1 open gold-white crown brow guard
    if (!b.armorBroken) {
      ctx.fillStyle = '#eef4ff'; ctx.strokeStyle = '#31394f'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-22, -148); ctx.lineTo(22, -148); ctx.lineTo(20, -138); ctx.lineTo(-20, -138);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Iconic Single Glowing Cyclops Eye (with concentric iris + fierce angled brow!)
    ctx.fillStyle = b.meteorBurst ? '#ffffff' : '#7ef4ff';
    ctx.strokeStyle = '#12183d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-5, -134, 11.5, 7.5, -0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.meteorBurst ? '#ff38cf' : '#1c63c9';
    ctx.beginPath(); ctx.arc(-7, -134, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090e26';
    ctx.beginPath(); ctx.arc(-7.5, -134, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-4.5, -136.5, 1.8, 0, Math.PI * 2); ctx.fill();

    // Sharp jagged battle grin
    ctx.fillStyle = '#1f0d2b';
    ctx.beginPath();
    ctx.moveTo(-12, -123); ctx.lineTo(6, -123); ctx.lineTo(2, -118); ctx.lineTo(-9, -119);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-10, -123, 4, 2.5); ctx.fillRect(-3, -123, 4, 2.5);

    // 10. Front Articulated Arm & Blazing Fist (dynamically posed by attack state!)
    ctx.save();
    ctx.translate(-26, -112);
    let armAngle = Math.sin(time * 4) * 0.12;
    if (isDashing) armAngle = 0.85;            // Lunging power punch!
    else if (isFiring) armAngle = 1.25;        // Palms thrust forward firing Roaring Cannon!
    else if (isCharging) armAngle = -0.65;     // Arms pulled back gathering cosmic vortex!
    else if (isShattering) armAngle = -1.2;    // Arms flung wide roaring as armor shatters!
    else if (b.spitTimer > 0) armAngle = 1.05; // Extending arm firing plasma barrage!
    ctx.rotate(armAngle);

    ctx.fillStyle = !b.armorBroken ? '#dce5f5' : (b.meteorBurst ? '#ffb3f7' : '#4a54a8');
    ctx.strokeStyle = '#181136'; ctx.lineWidth = 3;
    drawRoundedRect(ctx, -10, 0, 20, 48, 8); ctx.fill(); ctx.stroke();
    // Gauntlet / Blazing fist
    ctx.fillStyle = !b.armorBroken ? '#ffd55e' : (b.meteorBurst ? '#ffffff' : '#6cf0ff');
    drawRoundedRect(ctx, -12, 38, 24, 22, 7); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 11. Collapsing Star Roaring Cannon Charge Vortex (Crimson-Black + Cyan Swirl!)
    if (isCharging) {
      const chargeProg = Math.min(1, (1.5 - b.beamChargeTimer) / 1.5);
      const chargeR = 22 + chargeProg * 44;
      ctx.save();
      ctx.translate(-48, -94);
      // Outer red-black imploding ring
      const cg = ctx.createRadialGradient(0, 0, 5, 0, 0, chargeR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.35, '#ff4ce0');
      cg.addColorStop(0.7, 'rgba(220, 25, 95, 0.85)');
      cg.addColorStop(1, 'rgba(30, 5, 50, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, 0, chargeR, 0, Math.PI * 2); ctx.fill();

      // Rotating energy convergence arcs
      ctx.strokeStyle = '#9ef4ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, chargeR * 0.85, time * 14, time * 14 + Math.PI * 1.1); ctx.stroke();
      ctx.strokeStyle = '#ff73f0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, chargeR * 0.65, -time * 18, -time * 18 + Math.PI * 1.1); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // FULL-SCREEN 1280x720 SAITAMA "SERIOUS PUNCH" — REAL MP4 GREEN-SCREEN VIDEO OVERLAY (with procedural fallback)!
  function drawSaitamaUltimate(ctx, W, H, timer, duration) {
    if (window.SaitamaVideo && window.SaitamaVideo.draw(ctx, W, H)) {
      // Subtle impact flash right at t = 3.0s when the blazing shockwave erupts!
      if (timer >= 2.96 && timer <= 3.38) {
        const fT = (timer - 2.96) / 0.42;
        const alpha = fT < 0.2 ? (fT / 0.2) * 0.55 : (1 - fT) * 0.65;
        ctx.save();
        ctx.fillStyle = `rgba(255, 252, 235, ${Math.max(0, alpha)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      return;
    }

    ctx.save();
    const isZh = window.I18N.lang === 'zh';

    // === BEAT 1 (0.00s -> 0.55s): Billowing Cape & Iconic Deadpan "OK" Face Cut-In ===
    if (timer < 0.55) {
      const b1 = timer / 0.55;
      // Dramatic cosmic twilight sky behind Saitama
      const skyG = ctx.createLinearGradient(0, 0, 0, H);
      skyG.addColorStop(0, '#0f1029');
      skyG.addColorStop(0.55, '#3b1c4a');
      skyG.addColorStop(1, '#8c2d3b');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, W, H);

      // Horizontal high-altitude wind streaks
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.32)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        const wy = (i * 43 + 20) % H;
        const wx = W - ((timer * 1800 + i * 190) % (W + 300));
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 220, wy - 6); ctx.stroke();
      }

      ctx.save();
      const slideX = (1 - Math.min(1, b1 * 2.2)) * 120;
      ctx.translate(W * 0.54 + slideX, H * 0.62);

      // Huge cel-shaded white hero cape whipping violently to the left!
      const cw1 = Math.sin(timer * 26) * 28;
      const cw2 = Math.cos(timer * 22) * 24;
      ctx.fillStyle = '#f2f5fa'; ctx.strokeStyle = '#1d1824'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -155);
      ctx.bezierCurveTo(-240, -190 + cw1, -460, -120 - cw2, -680, -155 + cw1);
      ctx.lineTo(-640, 145 + cw2);
      ctx.bezierCurveTo(-410, 110 - cw1, -210, 175 + cw2, -20, 130);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Cel-shaded shadow fold inside cape
      ctx.fillStyle = 'rgba(130, 145, 178, 0.45)';
      ctx.beginPath();
      ctx.moveTo(-40, -130);
      ctx.bezierCurveTo(-260, -80 + cw1, -440, -20 - cw2, -650, -30 + cw1);
      ctx.lineTo(-640, 145 + cw2);
      ctx.bezierCurveTo(-410, 110 - cw1, -210, 175 + cw2, -20, 130);
      ctx.closePath(); ctx.fill();

      // Yellow Hero Jumpsuit Torso + White Collar + Black Belt
      ctx.fillStyle = '#ffd426'; ctx.strokeStyle = '#1d1824'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-66, -155); ctx.lineTo(66, -155);
      ctx.lineTo(54, 145); ctx.lineTo(-54, 145);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // White zipped collar
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-18, -155, 36, 64); ctx.strokeRect(-18, -155, 36, 64);
      // Black belt & gold buckle
      ctx.fillStyle = '#1f1e26';
      ctx.fillRect(-57, 40, 114, 24);
      ctx.fillStyle = '#f2c138';
      ctx.fillRect(-20, 38, 40, 28); ctx.strokeRect(-20, 38, 40, 28);
      // Red gloves resting casually at sides
      ctx.fillStyle = '#de2c26';
      drawRoundedRect(ctx, -92, -30, 34, 88, 14); ctx.fill(); ctx.stroke();
      drawRoundedRect(ctx, 58, -30, 34, 88, 14); ctx.fill(); ctx.stroke();
      // Cape shoulder clasps
      ctx.fillStyle = '#292933';
      ctx.beginPath(); ctx.arc(-44, -132, 11, 0, Math.PI * 2); ctx.arc(44, -132, 11, 0, Math.PI * 2); ctx.fill();

      // Iconic Deadpan "OK" Oval Bald Head!
      ctx.fillStyle = '#f7d2ae'; ctx.strokeStyle = '#1d1824'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, -225, 58, 72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Gleaming bald dome shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath(); ctx.ellipse(-20, -266, 16, 8, -0.45, 0, Math.PI * 2); ctx.fill();
      // Deadpan dot eyes & flat bored expression
      ctx.fillStyle = '#1a1414';
      ctx.beginPath(); ctx.arc(-20, -222, 4, 0, Math.PI * 2); ctx.arc(20, -222, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1a1414'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -234); ctx.lineTo(-12, -234);
      ctx.moveTo(12, -234);  ctx.lineTo(28, -234);
      ctx.moveTo(-12, -196); ctx.lineTo(12, -196);
      ctx.stroke();
      ctx.restore();

      // Anime cinematic letterbox bars + deadpan subtitle
      ctx.fillStyle = '#08060c';
      ctx.fillRect(0, 0, W, 62);
      ctx.fillRect(0, H - 92, W, 92);
      ctx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5d6';
      ctx.fillText(isZh ? '「……真麻煩，該認真一下了。」' : '"...Guess I\'ll get serious."', W / 2, H - 36);
      ctx.restore();
      return;
    }

    // === BEAT 2 (0.55s -> 1.25s): MURATA-STYLE SERIOUS FACE CLOSE-UP & SHADOW HATCHING! ===
    if (timer < 1.25) {
      const b2 = (timer - 0.55) / 0.70;
      const zoom = 1.0 + b2 * 0.14;
      const shake = (b2 < 0.25 ? Math.sin(timer * 90) * 8 : Math.sin(timer * 50) * 2.5);

      // Blazing crimson-black manga background
      const bg2 = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.72);
      bg2.addColorStop(0, '#c41818');
      bg2.addColorStop(0.55, '#4a0709');
      bg2.addColorStop(1, '#0d0204');
      ctx.fillStyle = bg2;
      ctx.fillRect(0, 0, W, H);

      // High-contrast white & black manga speedlines radiating from center!
      for (let i = 0; i < 64; i++) {
        const ang = (i / 64) * Math.PI * 2 + timer * 0.6;
        const rIn = 180 + (i % 4) * 38;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 240, 210, 0.42)' : 'rgba(10, 2, 4, 0.65)';
        ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + Math.cos(ang) * rIn, H * 0.5 + Math.sin(ang) * rIn);
        ctx.lineTo(W * 0.5 + Math.cos(ang) * 900, H * 0.5 + Math.sin(ang) * 900);
        ctx.stroke();
      }

      // Extreme Close-Up of Murata Serious Mode Saitama!
      ctx.save();
      ctx.translate(W * 0.5 + shake, H * 0.54 + shake * 0.5);
      ctx.scale(zoom, zoom);

      // Powerful muscular neck & white collar
      ctx.fillStyle = '#d49d76'; ctx.strokeStyle = '#140808'; ctx.lineWidth = 6;
      ctx.fillRect(-88, 120, 176, 170); ctx.strokeRect(-88, 120, 176, 170);
      // Neck sternocleidomastoid shadow lines
      ctx.strokeStyle = '#6b3622'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-54, 150); ctx.lineTo(-22, 260);
      ctx.moveTo(54, 150);  ctx.lineTo(22, 260);
      ctx.stroke();

      // Yellow shoulders & billowing cape collar at bottom
      ctx.fillStyle = '#ffd426'; ctx.strokeStyle = '#140808'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-340, 260); ctx.lineTo(-100, 190); ctx.lineTo(100, 190); ctx.lineTo(340, 260); ctx.lineTo(340, 350); ctx.lineTo(-340, 350); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Chiseled Murata Head Silhouette (angular jaw & strong cheekbones!)
      const faceG = ctx.createLinearGradient(-140, -240, 140, 170);
      faceG.addColorStop(0, '#fae0c3');
      faceG.addColorStop(0.55, '#f0be95');
      faceG.addColorStop(1, '#c98862');
      ctx.fillStyle = faceG; ctx.strokeStyle = '#140808'; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-148, -110);
      ctx.bezierCurveTo(-152, -260, 152, -260, 148, -110);
      ctx.lineTo(138, 34);
      ctx.lineTo(86, 132);
      ctx.lineTo(0, 172);
      ctx.lineTo(-86, 132);
      ctx.lineTo(-138, 34);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Intense Murata Dramatic Brow & Cheekbone Shadow!
      ctx.fillStyle = 'rgba(28, 10, 10, 0.56)';
      ctx.beginPath();
      ctx.moveTo(-148, -112); ctx.quadraticCurveTo(0, -148, 148, -112);
      ctx.lineTo(142, -16); ctx.lineTo(68, 8); ctx.lineTo(0, -18); ctx.lineTo(-68, 8); ctx.lineTo(-142, -16);
      ctx.closePath(); ctx.fill();

      // Fine manga crosshatching lines across the brow shadow!
      ctx.strokeStyle = 'rgba(18, 6, 8, 0.55)'; ctx.lineWidth = 2.2;
      for (let h = -126; h <= 126; h += 10) {
        ctx.beginPath(); ctx.moveTo(h, -115); ctx.lineTo(h - 14, -22); ctx.stroke();
      }

      // Gleaming Bald Forehead Highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath(); ctx.ellipse(-52, -196, 36, 16, -0.35, 0, Math.PI * 2); ctx.fill();

      // Piercing Hyper-Detailed Serious Eyes & Thick Furrowed Brows!
      ctx.strokeStyle = '#0f0505'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-106, -54); ctx.lineTo(-24, -34);
      ctx.moveTo(106, -54);  ctx.lineTo(24, -34);
      ctx.stroke();

      // Sclera & fierce narrowed irises with crisp white catchlights
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f0505'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(s * 96, -38); ctx.lineTo(s * 28, -24); ctx.lineTo(s * 34, -8); ctx.lineTo(s * 90, -14);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Piercing dark iris
        ctx.fillStyle = '#1c1414';
        ctx.beginPath(); ctx.arc(s * 60, -22, 9.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s * 57, -25, 3.2, 0, Math.PI * 2); ctx.fill();
      }

      // Chiseled nose bridge shadow & firm serious clenched mouth
      ctx.strokeStyle = '#140808'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(8, 36); ctx.lineTo(-10, 46);
      ctx.moveTo(-48, 92); ctx.quadraticCurveTo(0, 82, 48, 92);
      ctx.moveTo(-18, 114); ctx.lineTo(18, 114);
      ctx.stroke();
      ctx.restore();

      // Dramatic Calligraphy Slam Banner: 「必殺・認真系列」
      const slamScale = 1 + Math.max(0, 0.25 - b2) * 2.2;
      ctx.save();
      ctx.translate(W / 2, 108);
      ctx.scale(slamScale, slamScale);
      ctx.font = '900 68px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      const t2 = isZh ? '必殺・認真系列' : 'KILLER MOVE: SERIOUS SERIES';
      ctx.lineWidth = 14; ctx.strokeStyle = '#140202'; ctx.strokeText(t2, 0, 0);
      ctx.fillStyle = '#ffe966'; ctx.fillText(t2, 0, 0);
      ctx.restore();

      ctx.restore();
      return;
    }

    // === BEAT 3 (1.25s -> 1.76s): EXTREME FORESHORTENING RED-GLOVE SERIOUS PUNCH! ===
    if (timer < 1.76) {
      const b3 = (timer - 1.25) / 0.51;
      const windUp = Math.min(1, b3 / 0.42);
      const thrust = Math.max(0, (b3 - 0.42) / 0.58);
      const easeThrust = 1 - Math.pow(1 - thrust, 3);

      // Fiery crimson-orange wind-tunnel backdrop
      const bg3 = ctx.createRadialGradient(W * 0.62, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.85);
      bg3.addColorStop(0, '#ff6a33');
      bg3.addColorStop(0.45, '#b81414');
      bg3.addColorStop(1, '#170204');
      ctx.fillStyle = bg3;
      ctx.fillRect(0, 0, W, H);

      // Explosive radial manga speedlines centered on the fist!
      const fxCenter = W * (0.42 + easeThrust * 0.24);
      for (let i = 0; i < 56; i++) {
        const ang = (i / 56) * Math.PI * 2 + timer * 2.2;
        const r1 = 110 + (i % 3) * 45;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 240, 170, 0.55)' : 'rgba(255, 90, 40, 0.45)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fxCenter + Math.cos(ang) * r1, H * 0.52 + Math.sin(ang) * r1);
        ctx.lineTo(fxCenter + Math.cos(ang) * 980, H * 0.52 + Math.sin(ang) * 980);
        ctx.stroke();
      }

      // Saitama Power-Punch Torso & Fluttering Cape behind the giant fist
      ctx.save();
      ctx.translate(W * 0.28 - easeThrust * 45, H * 0.56);
      // White cape blasting backward
      ctx.fillStyle = '#f5f8fc'; ctx.strokeStyle = '#1a0a0a'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-40, -135); ctx.quadraticCurveTo(-310, -210, -480, -90);
      ctx.lineTo(-460, 260); ctx.quadraticCurveTo(-220, 190, -20, 230);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Twisted yellow torso
      ctx.fillStyle = '#ffd426';
      drawRoundedRect(ctx, -95, -110, 190, 310, 42); ctx.fill(); ctx.stroke();
      // Intense serious head leaning forward into the punch
      ctx.fillStyle = '#f2c29b';
      ctx.beginPath(); ctx.ellipse(26, -185, 68, 82, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(28, 10, 10, 0.45)';
      ctx.beginPath(); ctx.ellipse(26, -200, 64, 24, 0.12, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#120505'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(8, -190); ctx.lineTo(44, -182); ctx.moveTo(52, -182); ctx.lineTo(78, -190); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(14, -180, 24, 9); ctx.fillRect(52, -180, 22, 9);
      ctx.fillStyle = '#120505'; ctx.beginPath(); ctx.arc(28, -175, 4, 0, Math.PI * 2); ctx.arc(62, -175, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // GIANT FORESHORTENED RED GLOVED FIST + SONIC SHOCK CONES!
      const fistX = W * (0.34 - windUp * 0.08 + easeThrust * 0.36);
      const fistScale = 0.85 + easeThrust * 1.45;
      ctx.save();
      ctx.translate(fistX, H * 0.54);
      ctx.scale(fistScale, fistScale);

      // Compressed air sonic cones peeling off the fist!
      if (thrust > 0.05) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(15, 0, 56, 148, 0, -Math.PI * 0.65, Math.PI * 0.65); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 228, 120, 0.72)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(-36, 0, 42, 118, 0, -Math.PI * 0.6, Math.PI * 0.6); ctx.stroke();
      }

      // Forearm yellow sleeve + glove cuff
      ctx.fillStyle = '#ffd426'; ctx.strokeStyle = '#1a0606'; ctx.lineWidth = 6;
      ctx.fillRect(-210, -34, 150, 68); ctx.strokeRect(-210, -34, 150, 68);
      ctx.fillStyle = '#c41d18';
      drawRoundedRect(ctx, -84, -48, 52, 96, 12); ctx.fill(); ctx.stroke();

      // Massive sculpted red hero fist with knuckles, thumb & cel-shaded highlight!
      const gloveG = ctx.createLinearGradient(-40, -76, 110, 76);
      gloveG.addColorStop(0, '#ff5947');
      gloveG.addColorStop(0.5, '#e0231b');
      gloveG.addColorStop(1, '#7a0d0a');
      ctx.fillStyle = gloveG; ctx.strokeStyle = '#1a0505'; ctx.lineWidth = 7;
      drawRoundedRect(ctx, -40, -68, 156, 136, 30); ctx.fill(); ctx.stroke();

      // Detailed knuckle grooves & curled thumb
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(46, -66); ctx.lineTo(46, 66);
      ctx.moveTo(46, -24); ctx.lineTo(114, -24);
      ctx.moveTo(46, 18);  ctx.lineTo(114, 18);
      ctx.stroke();
      // Curled thumb pressing across bottom knuckles
      ctx.fillStyle = '#c91e18';
      drawRoundedRect(ctx, -10, 28, 76, 36, 14); ctx.fill(); ctx.stroke();
      // Specular glove shine
      ctx.fillStyle = 'rgba(255, 220, 200, 0.45)';
      ctx.beginPath(); ctx.ellipse(16, -42, 34, 12, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Blazing Calligraphy Title: 「認真一拳！！」
      ctx.save();
      ctx.font = '900 84px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.lineJoin = 'round';
      const t3 = isZh ? '認真一拳！！' : 'SERIOUS PUNCH!!';
      ctx.lineWidth = 16; ctx.strokeStyle = '#170202'; ctx.strokeText(t3, W / 2, H - 62);
      ctx.fillStyle = '#fff066'; ctx.fillText(t3, W / 2, H - 62);
      ctx.restore();

      ctx.restore();
      return;
    }

    // === BEAT 4 (1.76s -> 2.60s): CLOUD-SPLITTING SHOCKWAVE & BLINDING FLASH! ===
    const impT = Math.min(1, (timer - 1.76) / Math.max(0.01, duration - 1.76));
    const fadeOut = impT > 0.65 ? Math.max(0, 1 - (impT - 0.65) / 0.35) : 1;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Dark atmospheric sky torn open by the Serious Punch!
    const sky4 = ctx.createLinearGradient(0, 0, 0, H);
    sky4.addColorStop(0, '#0a122e');
    sky4.addColorStop(0.5, '#2b132b');
    sky4.addColorStop(1, '#0a122e');
    ctx.fillStyle = sky4;
    ctx.fillRect(0, 0, W, H);

    // Parted Storm Clouds blowing apart above & below the shockwave corridor (OPM Ep. 12 tribute!)
    const splitGap = 110 + impT * 260;
    ctx.fillStyle = 'rgba(235, 240, 255, 0.85)';
    for (let c = 0; c < 11; c++) {
      const cxCloud = c * 140 + (c % 2) * 35;
      const rCloud = 85 + (c % 3) * 30;
      ctx.beginPath(); ctx.arc(cxCloud, H / 2 - splitGap - rCloud * 0.35, rCloud, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cxCloud, H / 2 + splitGap + rCloud * 0.35, rCloud, 0, Math.PI * 2); ctx.fill();
    }

    // Massive horizontal crimson-gold-white shockwave beam tearing across the sky!
    const beamH = 220 + Math.sin(impT * Math.PI) * 360;
    const shock = ctx.createLinearGradient(0, H / 2 - beamH / 2, 0, H / 2 + beamH / 2);
    shock.addColorStop(0, 'rgba(255, 60, 40, 0)');
    shock.addColorStop(0.18, 'rgba(255, 95, 50, 0.92)');
    shock.addColorStop(0.35, 'rgba(255, 236, 120, 0.98)');
    shock.addColorStop(0.5, '#ffffff');
    shock.addColorStop(0.65, 'rgba(255, 236, 120, 0.98)');
    shock.addColorStop(0.82, 'rgba(255, 95, 50, 0.92)');
    shock.addColorStop(1, 'rgba(255, 60, 40, 0)');
    ctx.fillStyle = shock;
    ctx.fillRect(0, H / 2 - beamH / 2, W, beamH);

    // High-speed debris & plasma streaks flying across the horizon
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 4;
    for (let d = 0; d < 16; d++) {
      const dx = ((impT * 2400 + d * 170) % (W + 300)) - 150;
      const dy = H / 2 + Math.sin(d * 2.7) * (beamH * 0.42);
      ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 140, dy); ctx.stroke();
    }

    // Peak white-out flash that fades cleanly back into gameplay
    const flashAlpha = impT < 0.22 ? (impT / 0.22) * 0.95 : Math.max(0, (1 - impT) * 1.15);
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
    ctx.restore();
  }

  function drawWaterBall(ctx, s, time) {
    if (s.kind === 'kelp') {
      // Razor kelp whip shot by Kombu Infinity!
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(time * 10);
      ctx.fillStyle = '#2fa85a';
      ctx.strokeStyle = '#124222';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      return;
    }
    if (s.kind === 'plasma') {
      // Alien plasma energy orb from Armored Gorilla / Boros!
      ctx.save();
      ctx.translate(s.x, s.y);
      const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, s.r + 4);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.5, '#ff73f0');
      pg.addColorStop(1, 'rgba(110, 230, 255, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0, 0, s.r + 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    if (s.kind === 'gear') {
      // Spinning golden-brass clockwork gear flung by Spin-King!
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(time * 12);
      ctx.fillStyle = '#f2b83b';
      ctx.strokeStyle = '#6b4212';
      ctx.lineWidth = 2;
      for (let t = 0; t < 6; t++) {
        ctx.rotate(Math.PI / 3);
        ctx.fillRect(-3.5, -s.r - 4, 7, 6);
      }
      ctx.beginPath();
      ctx.arc(0, 0, s.r - 1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (s.kind === 'fruit') {
      // Glowing golden-amber orchard fruit batted by KiKi!
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(time * 8);
      ctx.fillStyle = '#ffae38';
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8c4912';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Little green leaf on top
      ctx.fillStyle = '#62b846';
      ctx.beginPath();
      ctx.ellipse(4, -s.r, 6, 3.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(-s.r * 0.3, -s.r * 0.3, s.r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = 'rgba(92, 206, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawToast(ctx, W, text, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 32px "Noto Sans TC", sans-serif';
    const maxW = W - 64;
    const rawW = ctx.measureText(text).width + 56;
    const tw = Math.min(maxW, rawW);
    const x = (W - tw) / 2;
    const y = 132;
    ctx.fillStyle = 'rgba(59, 39, 24, 0.92)';
    drawRoundedRect(ctx, x, y, tw, 60, 30);
    ctx.fill();
    ctx.strokeStyle = '#ffd57e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    ctx.textAlign = 'center';
    ctx.fillText(text, W / 2, y + 41, maxW - 32);
    ctx.restore();
  }

  return {
    loadAssets,
    render
  };
})();
