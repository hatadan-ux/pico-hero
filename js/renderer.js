// Multi-layer Ghibli Watercolor Renderer & Animated Sprites
window.GameRenderer = (function () {
  const images = {};
  const assetList = {
    bg: 'assets/bg_greengrass_panorama.jpg',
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
    // Boss Giant Bubble Slime King 4 action frames (0:idle, 1:jump, 2:spit, 3:sneeze)
    boss_0: 'assets/sprites/boss_0.png',
    boss_1: 'assets/sprites/boss_1.png',
    boss_2: 'assets/sprites/boss_2.png',
    boss_3: 'assets/sprites/boss_3.png'
  };

  function loadAssets(onReady) {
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

    // 1. Parallax Watercolor Background
    drawParallaxBackground(ctx, world.cameraX, W, H, time);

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
      drawPlatform(ctx, plat);
    }

    // 6. Bouncy Mushrooms, Hint Signs & Checkpoint
    for (const m of world.level.mushrooms) drawMushroom(ctx, m, time);
    for (const s of world.level.signs) drawSignpost(ctx, s);
    drawCheckpoint(ctx, world.level.checkpoint, world.checkpointReached, time);

    // 7. Collectibles (Dew Drops & Blue Jam Crystals)
    for (const d of world.dews) {
      if (!d.collected) drawDew(ctx, d, time);
    }
    for (const c of world.crystals) {
      if (!c.collected) drawCrystal(ctx, c, time);
    }

    // 8. Purified Forest Critters
    for (const c of world.critters) drawCritter(ctx, c);

    // 9. Jam Monsters
    for (const e of world.enemies) {
      if (e.alive) drawEnemy(ctx, e, time);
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

    ctx.restore();
  }

  function drawParallaxBackground(ctx, camX, W, H, time) {
    const bg = images.bg;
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

  function drawPlatform(ctx, plat) {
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

  function drawCrystal(ctx, c, time) {
    const y = c.y + Math.sin(c.bob) * 6;
    ctx.save();
    ctx.translate(c.x, y);
    ctx.rotate(Math.sin(time * 2 + c.id) * 0.12);
    ctx.fillStyle = 'rgba(98, 212, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#47c8ff';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(13, -4);
    ctx.lineTo(9, 16);
    ctx.lineTo(-9, 16);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8fbff';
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

  function drawEnemy(ctx, e, time) {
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

  function drawBoss(ctx, b, time) {
    // Select real hand-drawn Boss frame (0:idle, 1:jump, 2:water spit, 3:sneeze ACHOO!)
    let frameIdx = 0;
    if (b.stunTimer > 0) frameIdx = 3;
    else if (b.spitTimer > 0) frameIdx = 2;
    else if (b.y + b.h < 584) frameIdx = 1;

    const img = images[`boss_${frameIdx}`];
    ctx.save();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h;

    // Ground shadow
    ctx.fillStyle = 'rgba(30, 56, 40, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, b.w * 0.56, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    const shakeX = b.stunTimer > 0 ? Math.sin(time * 48) * 6 : 0;
    ctx.translate(shakeX, 0);

    // Boss sprite faces LEFT naturally; flip if facing right
    const flipX = b.facing > 0 ? -1 : 1;
    const breath = 1 + Math.sin(b.anim) * 0.035;
    ctx.scale(flipX * breath, 2 - breath);

    if (b.hurtFlash > 0) {
      ctx.filter = 'brightness(1.85)';
    }

    if (img && img.complete && img.naturalWidth > 0) {
      const targetH = frameIdx === 1 ? 132 : 122;
      const targetW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -targetW / 2, -targetH + 6, targetW, targetH);
    } else {
      ctx.fillStyle = '#4db8ff';
      ctx.beginPath();
      ctx.arc(0, -b.h / 2, b.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCritter(ctx, c) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = c.kind === 'bunny' ? '#e8f7ff' : (c.kind === 'chick' ? '#ffe878' : '#e6b88a');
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

  function drawWaterBall(ctx, s, time) {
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
