// Main Game Loop, State Machine, Dialogue Controller, HUD & Input
(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // DOM refs
  const elHud = document.getElementById('hud');
  const elBossBar = document.getElementById('boss-bar');
  const elTitle = document.getElementById('screen-title');
  const elControls = document.getElementById('modal-controls');
  const elMap = document.getElementById('screen-map');
  const elDialogue = document.getElementById('dialogue-box');
  const elPause = document.getElementById('screen-pause');
  const elVictory = document.getElementById('screen-victory');
  const elGameOver = document.getElementById('screen-gameover');
  const elBtnPause = document.getElementById('btn-pause');
  const elTouch = document.getElementById('touch-controls');

  let state = 'TITLE'; // TITLE, MAP_INTRO, DIALOGUE, PLAYING, PAUSED, VICTORY, GAMEOVER
  let currentStage = 1; // 1: Greengrass Slope, 2: Misty Orchard (KiKi)
  let selectedMapStage = 1;
  let world = new window.GameEntities.WorldState(window.LEVEL1);

  // Dialogue state
  let dlgSceneKey = null;
  let dlgQueue = [];
  let dlgIndex = 0;
  let dlgOnComplete = null;
  let dlgCharShown = 0;
  let dlgTypeTimer = 0;

  // Input state
  const keys = {};
  let jumpJustPressed = false;

  function clearInputs() {
    for (const k in keys) keys[k] = false;
    jumpJustPressed = false;
  }

  // Detect touch device to show virtual buttons
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  function setScreenVisibility() {
    elTitle.classList.toggle('hidden', state !== 'TITLE');
    elMap.classList.toggle('hidden', state !== 'MAP_INTRO');
    elPause.classList.toggle('hidden', state !== 'PAUSED');
    elVictory.classList.toggle('hidden', state !== 'VICTORY');
    elGameOver.classList.toggle('hidden', state !== 'GAMEOVER');
    elDialogue.classList.toggle('hidden', state !== 'DIALOGUE');

    const inGame = (state === 'PLAYING' || state === 'DIALOGUE' || state === 'PAUSED');
    elHud.classList.toggle('hidden', !inGame);
    elBtnPause.classList.toggle('hidden', state !== 'PLAYING' && state !== 'PAUSED');
    elBossBar.classList.toggle('hidden', !(inGame && world.bossStarted && world.boss.alive));
    elTouch.classList.toggle('hidden', !(isTouchDevice && state === 'PLAYING'));
  }

  function startDialogue(sceneKey, onComplete) {
    clearInputs();
    dlgSceneKey = sceneKey;
    const lang = window.I18N.lang;
    dlgQueue = (window.I18N.dialogues[sceneKey] && window.I18N.dialogues[sceneKey][lang]) || [];
    if (!dlgQueue.length) {
      if (onComplete) onComplete();
      return;
    }
    dlgIndex = 0;
    dlgOnComplete = onComplete;
    state = 'DIALOGUE';
    showCurrentLine();
    setScreenVisibility();
  }

  function showCurrentLine() {
    const line = dlgQueue[dlgIndex];
    if (!line) return;
    document.getElementById('dlg-speaker').textContent = line.speaker;
    document.getElementById('dlg-portrait').src = line.portrait;
    document.getElementById('dlg-text').textContent = '';
    dlgCharShown = 0;
    dlgTypeTimer = 0;
  }

  function advanceDialogue() {
    const line = dlgQueue[dlgIndex];
    if (!line) return;
    if (dlgCharShown < line.text.length) {
      dlgCharShown = line.text.length;
      document.getElementById('dlg-text').textContent = line.text;
      return;
    }
    dlgIndex++;
    if (dlgIndex < dlgQueue.length) {
      showCurrentLine();
    } else {
      const cb = dlgOnComplete;
      dlgOnComplete = null;
      if (cb) cb();
    }
  }

  function selectMapStage(stageNum) {
    selectedMapStage = stageNum;
    const pin1 = document.getElementById('map-pin-slope');
    const pin2 = document.getElementById('map-pin-orchard');
    const pin3 = document.getElementById('map-pin-port');
    const pin4 = document.getElementById('map-pin-starship');
    if (pin1) pin1.classList.toggle('selected', stageNum === 1);
    if (pin2) pin2.classList.toggle('selected', stageNum === 2);
    if (pin3) pin3.classList.toggle('selected', stageNum === 3);
    if (pin4) pin4.classList.toggle('selected', stageNum === 4);

    const titleEl = document.getElementById('map-intro-title');
    const descEl = document.getElementById('map-intro-desc');
    const btnEl = document.getElementById('btn-enter-stage');
    const tKey = stageNum === 4 ? 'map4_intro_title' : (stageNum === 3 ? 'map3_intro_title' : (stageNum === 2 ? 'map2_intro_title' : 'map_intro_title'));
    const dKey = stageNum === 4 ? 'map4_intro_desc' : (stageNum === 3 ? 'map3_intro_desc' : (stageNum === 2 ? 'map2_intro_desc' : 'map_intro_desc'));
    const bKey = stageNum === 4 ? 'btn_enter_stage4' : (stageNum === 3 ? 'btn_enter_stage3' : (stageNum === 2 ? 'btn_enter_stage2' : 'btn_enter_stage'));
    if (titleEl) titleEl.textContent = window.I18N.t(tKey);
    if (descEl) descEl.textContent = window.I18N.t(dKey);
    if (btnEl) btnEl.textContent = window.I18N.t(bKey);
  }

  function startStage(stageNum) {
    currentStage = stageNum;
    const levelData = stageNum === 4 ? window.LEVEL4 : (stageNum === 3 ? window.LEVEL3 : (stageNum === 2 ? window.LEVEL2 : window.LEVEL1));
    world.setLevel(levelData);
    window.AudioEngine.playMusic(levelData.musicTrack || 'stage1');

    const stageBanner = document.getElementById('hud-stage-name');
    if (stageBanner) {
      stageBanner.textContent = window.I18N.t(stageNum === 4 ? 'stage4_short' : (stageNum === 3 ? 'stage3_short' : (stageNum === 2 ? 'stage2_short' : 'stage1_short')));
    }
    const bossNameEl = document.getElementById('boss-name');
    if (bossNameEl) {
      bossNameEl.textContent = window.I18N.t(stageNum === 4 ? 'boss4_name' : (stageNum === 3 ? 'boss3_name' : (stageNum === 2 ? 'boss2_name' : 'boss_name')));
    }

    const introKey = stageNum === 4 ? 'intro4' : (stageNum === 3 ? 'intro3' : (stageNum === 2 ? 'intro2' : 'intro'));
    startDialogue(introKey, () => {
      state = 'PLAYING';
      setScreenVisibility();
    });
  }

  function beginStage1() {
    startStage(currentStage);
  }

  function updateHUD() {
    // Party active cards
    for (let i = 0; i < 3; i++) {
      const card = document.getElementById(`card-${i}`);
      if (card) card.classList.toggle('active', world.activeIdx === i);
    }

    // HP & Bond bars
    const hpPct = Math.max(0, Math.min(100, (world.hp / world.maxHp) * 100));
    document.getElementById('hp-fill').style.width = `${hpPct}%`;
    document.getElementById('hp-text').textContent = `${Math.ceil(world.hp)}/${world.maxHp}`;
    document.getElementById('bond-fill').style.width = `${Math.min(100, world.bond)}%`;

    // Counters
    document.getElementById('stat-dew').textContent = world.dewCount;
    document.getElementById('stat-crystal').textContent = world.crystalCount;
    document.getElementById('stat-purified').textContent = world.purifiedCount;

    // Assist Cooldown overlays
    const qPct = (world.assistQiuqiuCd / world.assistQiuqiuMaxCd) * 100;
    const lPct = (world.assistLeleCd / world.assistLeleMaxCd) * 100;
    document.getElementById('cd-qiuqiu').style.height = `${qPct}%`;
    document.getElementById('cd-lele').style.height = `${lPct}%`;

    // Stage 4 Saitama "Serious Punch" button visibility & remaining count (3 uses max)
    const saitamaBtn = document.getElementById('hud-assist-saitama');
    const touchSaitama = document.getElementById('touch-saitama');
    const saitamaCount = document.getElementById('saitama-count');
    const hasSaitama = currentStage === 4;
    if (saitamaBtn) {
      saitamaBtn.classList.toggle('hidden', !hasSaitama);
      saitamaBtn.disabled = world.saitamaUsesLeft <= 0 || world.saitamaAnim.active;
    }
    if (touchSaitama) {
      touchSaitama.classList.toggle('hidden', !hasSaitama || world.saitamaUsesLeft <= 0);
    }
    if (saitamaCount) {
      saitamaCount.textContent = `${world.saitamaUsesLeft}/3`;
    }

    // Boss HP bar
    if (world.bossStarted && world.boss.alive) {
      elBossBar.classList.remove('hidden');
      const bPct = Math.max(0, (world.boss.hp / world.boss.maxHp) * 100);
      document.getElementById('boss-fill').style.width = `${bPct}%`;
    }
  }

  function showVictoryScreen() {
    state = 'VICTORY';
    window.AudioEngine.playMusic('victory');
    const mins = String(Math.floor(world.elapsed / 60)).padStart(2, '0');
    const secs = String(Math.floor(world.elapsed % 60)).padStart(2, '0');
    document.getElementById('v-dew').textContent = world.dewCount;
    document.getElementById('v-crystal').textContent = `${world.crystalCount}/5`;
    document.getElementById('v-purified').textContent = world.purifiedCount;
    document.getElementById('v-time').textContent = `${mins}:${secs}`;

    const isStage4 = currentStage === 4;
    const isStage3 = currentStage === 3;
    const isStage2 = currentStage === 2;
    const badgeEl = document.getElementById('victory-badge');
    if (badgeEl) badgeEl.textContent = isStage4 ? '⭐' : (isStage3 ? '🍃' : (isStage2 ? '🐱' : '🐾'));
    const pillEl = document.getElementById('victory-pill');
    if (pillEl) pillEl.textContent = window.I18N.t(isStage4 ? 'victory4_pill' : (isStage3 ? 'victory3_pill' : (isStage2 ? 'victory2_pill' : 'victory_pill')));
    const titleEl = document.getElementById('victory-title');
    if (titleEl) titleEl.textContent = window.I18N.t(isStage4 ? 'victory4_title' : (isStage3 ? 'victory3_title' : (isStage2 ? 'victory2_title' : 'victory_title')));
    const storyEl = document.getElementById('victory-story');
    if (storyEl) storyEl.textContent = window.I18N.t(isStage4 ? 'victory4_story' : (isStage3 ? 'victory3_story' : (isStage2 ? 'victory2_story' : 'victory_story')));
    const nextBtn = document.getElementById('btn-next-stage');
    if (nextBtn) {
      nextBtn.classList.toggle('hidden', isStage4);
      nextBtn.textContent = window.I18N.t(isStage3 ? 'btn_next_stage4' : (isStage2 ? 'btn_next_stage3' : 'btn_next_stage'));
    }

    const score = world.crystalCount * 20 + world.purifiedCount * 8 + world.dewCount;
    const rank = score >= 130 ? 'S' : (score >= 95 ? 'A' : 'B');
    document.getElementById('v-rank').textContent = rank;
    setScreenVisibility();
  }

  // Normalize keyboard events across e.code, e.key, and e.keyCode (works even with Chinese IME active!)
  const KEYCODE_MAP = {
    32: 'Space', 13: 'Enter', 27: 'Escape',
    37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown',
    49: 'Digit1', 50: 'Digit2', 51: 'Digit3',
    65: 'KeyA', 67: 'KeyC', 68: 'KeyD', 74: 'KeyJ', 75: 'KeyK',
    76: 'KeyL', 80: 'KeyP', 81: 'KeyQ', 85: 'KeyU', 87: 'KeyW', 88: 'KeyX', 90: 'KeyZ'
  };
  const KEYCHAR_MAP = {
    ' ': 'Space', 'enter': 'Enter', 'escape': 'Escape',
    'arrowleft': 'ArrowLeft', 'arrowup': 'ArrowUp', 'arrowright': 'ArrowRight', 'arrowdown': 'ArrowDown',
    '1': 'Digit1', '2': 'Digit2', '3': 'Digit3',
    'a': 'KeyA', 'c': 'KeyC', 'd': 'KeyD', 'j': 'KeyJ', 'k': 'KeyK',
    'l': 'KeyL', 'p': 'KeyP', 'q': 'KeyQ', 'u': 'KeyU', 'w': 'KeyW', 'x': 'KeyX', 'z': 'KeyZ'
  };
  const GAME_KEYS = new Set([
    'Space', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown',
    'KeyA', 'KeyD', 'KeyW', 'KeyJ', 'KeyK', 'KeyL', 'KeyQ', 'KeyU', 'KeyZ', 'KeyX', 'KeyC',
    'Digit1', 'Digit2', 'Digit3'
  ]);

  function normalizeKey(e) {
    if (e.code && GAME_KEYS.has(e.code)) return e.code;
    if (e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyP') return e.code;
    const k = (e.key || '').toLowerCase();
    if (KEYCHAR_MAP[k]) return KEYCHAR_MAP[k];
    if (KEYCODE_MAP[e.keyCode]) return KEYCODE_MAP[e.keyCode];
    return e.code || e.key || '';
  }

  function blurActiveButton() {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
      document.activeElement.blur();
    }
  }

  // Release focus after any button click so Space/Enter/letters never re-trigger buttons
  document.addEventListener('click', e => {
    if (e.target && e.target.closest && e.target.closest('button')) {
      setTimeout(blurActiveButton, 0);
    }
  });

  // Keyboard Listeners (document capture phase for maximum reliability)
  document.addEventListener('keydown', e => {
    window.AudioEngine.unlock();
    const code = normalizeKey(e);

    if (GAME_KEYS.has(code) && (state === 'PLAYING' || state === 'DIALOGUE')) {
      e.preventDefault();
    }

    if (state === 'DIALOGUE') {
      if (code === 'Space' || code === 'Enter' || code === 'KeyJ') {
        advanceDialogue();
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (state === 'PLAYING') {
        clearInputs();
        state = 'PAUSED';
        setScreenVisibility();
      } else if (state === 'PAUSED') {
        state = 'PLAYING';
        setScreenVisibility();
      }
      return;
    }

    if (state !== 'PLAYING') return;

    if (!keys[code]) {
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
        jumpJustPressed = true;
      }
      if (code === 'Digit1') world.switchLeader(0);
      if (code === 'Digit2') world.switchLeader(1);
      if (code === 'Digit3') world.switchLeader(2);
      if (code === 'KeyQ') world.switchLeader((world.activeIdx + 1) % 3);
      if (code === 'KeyJ' || code === 'KeyZ') world.triggerPrimaryAction();
      if (code === 'KeyK' || code === 'KeyX') world.triggerAssistQiuqiu();
      if (code === 'KeyL' || code === 'KeyC') world.triggerAssistLele();
      if (code === 'KeyU' && currentStage === 4) world.triggerSaitamaUltimate();
    }
    keys[code] = true;
  });

  document.addEventListener('keyup', e => {
    const code = normalizeKey(e);
    keys[code] = false;
  }, true);

  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInputs();
  });

  // Fullscreen floating pill button (middle-right)
  const elBtnFs = document.getElementById('btn-fullscreen');
  const elFsIcon = document.getElementById('fs-icon');
  const elFsText = document.getElementById('fs-text');
  const elModalIosFs = document.getElementById('modal-ios-fs');

  function isFullscreenActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function isStandalonePWA() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function refreshFullscreenBtn() {
    if (!elBtnFs) return;
    if (isStandalonePWA()) {
      elBtnFs.classList.add('hidden');
      return;
    }
    const active = isFullscreenActive();
    elFsIcon.textContent = active ? '✕' : '⛶';
    elFsText.textContent = window.I18N.t(active ? 'btn_exit_fs' : 'btn_fullscreen');
  }

  if (elBtnFs) {
    elBtnFs.addEventListener('click', () => {
      window.AudioEngine.unlock();
      const docEl = document.documentElement;
      const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      const exitFs = document.exitFullscreen || document.webkitExitFullscreen;

      if (isFullscreenActive()) {
        if (exitFs) {
          Promise.resolve(exitFs.call(document)).catch(() => {});
        }
      } else if (reqFs) {
        Promise.resolve(reqFs.call(docEl))
          .then(() => {
            if (screen.orientation && screen.orientation.lock) {
              screen.orientation.lock('landscape').catch(() => {});
            }
          })
          .catch(() => {});
      }
    });
  }

  const elCloseIosFs = document.getElementById('btn-close-ios-fs');
  if (elCloseIosFs && elModalIosFs) {
    elCloseIosFs.addEventListener('click', () => elModalIosFs.classList.add('hidden'));
  }

  document.addEventListener('fullscreenchange', refreshFullscreenBtn);
  document.addEventListener('webkitfullscreenchange', refreshFullscreenBtn);

  // Clear inputs if device rotates to portrait
  window.addEventListener('orientationchange', clearInputs);

  // UI Button Bindings
  document.getElementById('btn-lang').addEventListener('click', () => {
    window.I18N.toggle();
    refreshAudioIcon();
    refreshFullscreenBtn();
    selectMapStage(selectedMapStage);
    const bossNameEl = document.getElementById('boss-name');
    if (bossNameEl) bossNameEl.textContent = window.I18N.t(currentStage === 4 ? 'boss4_name' : (currentStage === 3 ? 'boss3_name' : (currentStage === 2 ? 'boss2_name' : 'boss_name')));
    if (state === 'DIALOGUE' && dlgSceneKey) {
      const lang = window.I18N.lang;
      const newQueue = (window.I18N.dialogues[dlgSceneKey] && window.I18N.dialogues[dlgSceneKey][lang]) || [];
      if (newQueue.length) {
        dlgQueue = newQueue;
        const line = dlgQueue[Math.min(dlgIndex, dlgQueue.length - 1)];
        if (line) {
          document.getElementById('dlg-speaker').textContent = line.speaker;
          document.getElementById('dlg-portrait').src = line.portrait;
          dlgCharShown = line.text.length;
          document.getElementById('dlg-text').textContent = line.text;
        }
      }
    }
  });

  let justUnlockedAudio = false;
  document.getElementById('btn-audio').addEventListener('click', () => {
    if (justUnlockedAudio) {
      justUnlockedAudio = false;
      refreshAudioIcon();
      return;
    }
    window.AudioEngine.unlock();
    const muted = window.AudioEngine.toggleMute();
    document.getElementById('btn-audio').textContent = muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    window.AudioEngine.unlock();
    window.AudioEngine.playMusic('title');
    selectMapStage(selectedMapStage);
    state = 'MAP_INTRO';
    setScreenVisibility();
  });

  document.getElementById('map-pin-slope').addEventListener('click', () => selectMapStage(1));
  document.getElementById('map-pin-orchard').addEventListener('click', () => selectMapStage(2));
  document.getElementById('map-pin-port').addEventListener('click', () => selectMapStage(3));
  document.getElementById('map-pin-starship').addEventListener('click', () => selectMapStage(4));

  document.getElementById('btn-controls').addEventListener('click', () => {
    elControls.classList.remove('hidden');
  });
  document.getElementById('btn-close-controls').addEventListener('click', () => {
    elControls.classList.add('hidden');
  });

  document.getElementById('btn-enter-stage').addEventListener('click', () => {
    startStage(selectedMapStage);
  });

  document.getElementById('btn-next-stage').addEventListener('click', () => {
    const nextStage = Math.min(4, currentStage + 1);
    selectedMapStage = nextStage;
    startStage(nextStage);
  });

  elDialogue.addEventListener('click', () => advanceDialogue());
  document.getElementById('btn-dlg-skip').addEventListener('click', e => {
    e.stopPropagation();
    const cb = dlgOnComplete;
    dlgOnComplete = null;
    if (cb) cb();
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    state = (state === 'PLAYING') ? 'PAUSED' : 'PLAYING';
    setScreenVisibility();
  });
  document.getElementById('btn-resume').addEventListener('click', () => {
    state = 'PLAYING';
    setScreenVisibility();
  });
  document.getElementById('btn-restart-pause').addEventListener('click', () => beginStage1());
  document.getElementById('btn-to-title').addEventListener('click', () => {
    state = 'TITLE';
    window.AudioEngine.playMusic('title');
    setScreenVisibility();
  });

  document.getElementById('btn-play-again').addEventListener('click', () => beginStage1());
  document.getElementById('btn-victory-title').addEventListener('click', () => {
    state = 'TITLE';
    window.AudioEngine.playMusic('title');
    setScreenVisibility();
  });

  document.getElementById('btn-retry-cp').addEventListener('click', () => {
    world.reset(true);
    state = 'PLAYING';
    window.AudioEngine.playMusic(world.level.musicTrack || 'stage1');
    setScreenVisibility();
  });
  document.getElementById('btn-restart-full').addEventListener('click', () => beginStage1());

  // Clickable HUD character cards & assist buttons
  [0, 1, 2].forEach(i => {
    document.getElementById(`card-${i}`).addEventListener('click', () => {
      if (state === 'PLAYING') world.switchLeader(i);
    });
  });
  document.getElementById('hud-assist-qiuqiu').addEventListener('click', () => {
    if (state === 'PLAYING') world.triggerAssistQiuqiu();
  });
  document.getElementById('hud-assist-lele').addEventListener('click', () => {
    if (state === 'PLAYING') world.triggerAssistLele();
  });
  const elSaitamaHud = document.getElementById('hud-assist-saitama');
  if (elSaitamaHud) {
    elSaitamaHud.addEventListener('click', () => {
      if (state === 'PLAYING' && currentStage === 4) world.triggerSaitamaUltimate();
    });
  }

  // Touch Virtual Controls
  document.querySelectorAll('#touch-controls .t-btn').forEach(btn => {
    const code = btn.getAttribute('data-key');
    const down = e => {
      e.preventDefault();
      window.AudioEngine.unlock();
      if (state !== 'PLAYING') return;
      if (code === 'Space') jumpJustPressed = true;
      else if (code === 'KeyQ') world.switchLeader((world.activeIdx + 1) % 3);
      else if (code === 'KeyJ') world.triggerPrimaryAction();
      else if (code === 'KeyK') world.triggerAssistQiuqiu();
      else if (code === 'KeyL') world.triggerAssistLele();
      else if (code === 'KeyU' && currentStage === 4) world.triggerSaitamaUltimate();
      else keys[code] = true;
    };
    const up = e => {
      e.preventDefault();
      keys[code] = false;
    };
    btn.addEventListener('touchstart', down, { passive: false });
    btn.addEventListener('touchend', up, { passive: false });
    btn.addEventListener('mousedown', down);
    btn.addEventListener('mouseup', up);
    btn.addEventListener('mouseleave', up);
  });

  // Main Animation Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    const tSec = now / 1000;

    if (state === 'DIALOGUE') {
      const line = dlgQueue[dlgIndex];
      if (line && dlgCharShown < line.text.length) {
        dlgTypeTimer += dt;
        if (dlgTypeTimer >= 0.028) {
          dlgTypeTimer = 0;
          dlgCharShown++;
          document.getElementById('dlg-text').textContent = line.text.slice(0, dlgCharShown);
          if (dlgCharShown % 3 === 0) window.AudioEngine.sfx.dialogueBlip();
        }
      }
    }

    if (state === 'PLAYING') {
      const input = {
        left: !!(keys['ArrowLeft'] || keys['KeyA']),
        right: !!(keys['ArrowRight'] || keys['KeyD']),
        jumpPressed: jumpJustPressed
      };
      jumpJustPressed = false;

      world.update(dt, input, {
        onBossTrigger: () => {
          window.AudioEngine.playMusic(world.level.bossTrack || 'boss');
          const bDlg = currentStage === 4 ? 'boss4_intro' : (currentStage === 3 ? 'boss3_intro' : (currentStage === 2 ? 'boss2_intro' : 'boss_intro'));
          startDialogue(bDlg, () => {
            state = 'PLAYING';
            setScreenVisibility();
          });
        },
        onBossDefeated: () => {
          const vDlg = currentStage === 4 ? 'victory4' : (currentStage === 3 ? 'victory3' : (currentStage === 2 ? 'victory2' : 'victory'));
          startDialogue(vDlg, () => {
            showVictoryScreen();
          });
        },
        onGameOver: () => {
          clearInputs();
          state = 'GAMEOVER';
          setScreenVisibility();
        }
      });

      updateHUD();
    }

    window.GameRenderer.render(ctx, world, tSec);
    requestAnimationFrame(loop);
  }

  // Initialize
  window.I18N.applyDOM();
  setScreenVisibility();

  // Start title music immediately & unlock seamlessly on first user gesture if browser blocks autoplay
  function refreshAudioIcon() {
    const btn = document.getElementById('btn-audio');
    if (!btn) return;
    if (window.AudioEngine.isMuted()) {
      btn.textContent = '🔇';
    } else if (window.AudioEngine.isSuspended()) {
      btn.textContent = window.I18N.lang === 'zh' ? '🎵 點擊開音樂' : '🎵 Click for BGM';
    } else {
      btn.textContent = '🔊';
    }
  }

  window.AudioEngine.playMusic('title');
  refreshAudioIcon();
  refreshFullscreenBtn();

  function unlockFirstGesture(e) {
    const wasSuspended = window.AudioEngine.isSuspended();
    if (wasSuspended && e && e.target && e.target.id === 'btn-audio') {
      justUnlockedAudio = true;
    }
    window.AudioEngine.unlock();
    if (state === 'TITLE' && !window.AudioEngine.isMuted()) {
      window.AudioEngine.playMusic('title');
    }
    setTimeout(refreshAudioIcon, 80);
    if (!window.AudioEngine.isSuspended()) {
      window.removeEventListener('pointerdown', unlockFirstGesture);
      window.removeEventListener('keydown', unlockFirstGesture);
      window.removeEventListener('touchstart', unlockFirstGesture);
    }
  }
  window.addEventListener('pointerdown', unlockFirstGesture, { passive: true });
  window.addEventListener('keydown', unlockFirstGesture, { passive: true });
  window.addEventListener('touchstart', unlockFirstGesture, { passive: true });

  // Start render loop immediately while assets preload in background (avoids blank canvas on slow connections)
  window.GameRenderer.loadAssets();
  requestAnimationFrame(loop);
})();
