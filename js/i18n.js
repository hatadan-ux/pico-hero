// Bilingual localization & Chapter 1 story dialogues
window.I18N = {
  lang: 'zh',

  strings: {
    zh: {
      game_title: '皮可小英雄',
      game_subtitle: 'Pico Hero: 會噴辣椒粉的毛球',
      orientation_title: '請旋轉裝置',
      orientation_message: '本遊戲固定以 16:9 橫向顯示。請將手機轉為橫向以繼續。',
      title_chapter: '第一章試玩版 · 露珠大陸',
      title_tagline: '小小身軀，大大勇氣！與 Jonathan、球球、樂樂一起在青草坡淨化果醬魔物吧！',
      btn_start: '開始冒險',
      btn_controls: '操作說明',
      btn_got_it: '知道了！',
      btn_enter_stage: '前往青草坡 →',
      btn_skip: '略過對白',
      btn_resume: '繼續冒險',
      btn_restart: '重新開始第一關',
      btn_title: '返回標題畫面',
      btn_play_again: '再玩一次',
      btn_retry: '從紀錄點繼續',
      btn_fullscreen: '全螢幕',
      btn_exit_fs: '退出',
      ios_fs_title: 'iPhone 滿版遊玩方式',
      ios_fs_desc: 'Safari 瀏覽器不支援直接隱藏網址列。請點選瀏覽器底部的「分享 ↑」按鈕，選擇「加入主畫面」，再從桌面圖示開啟即可享有完全無網址列的滿版遊戲體驗！',
      rotate_title: '請將手機橫放',
      rotate_desc: '橫向螢幕能提供最完整的青草坡視野與最順手的觸控操作！轉為橫向後將自動開始遊戲。',

      char_jonathan: 'Jonathan',
      char_qiuqiu: '球球',
      char_lele: '樂樂',
      role_jonathan: '連發彈弓',
      role_qiuqiu: '溫泉護盾',
      role_lele: '二段跳·辣椒',

      hud_bond: '默契',
      stage1_short: '第一章：青草坡',
      skill_qiuqiu: '溫泉結界',
      skill_lele: '辣椒粉衝',

      boss_name: '巨大泡泡史萊姆王',
      boss_hint: '提示：按 K 或切換球球擋下水球並回血，按 L 或切換樂樂噴辣椒粉讓牠打噴嚏！',

      map_intro_title: '露珠大陸 · 青草坡',
      map_intro_desc: '清晨的靈露在葉片上閃閃發亮。青禾鎮的見習冒險者 Jonathan 與靈露水豚「球球」、疾風倉鼠「樂樂」，正準備在青草坡展開第一次實戰任務……',
      pin_slope: '★ 第一章：青草坡',

      dlg_continue: '按空白鍵 / Enter 或點擊繼續 ▼',
      pause_title: '冒險暫停中',
      pause_sub: '球球趁機頂著小橘子打了個哈欠……',

      victory_pill: '第一章通關！《冒險手帳》進階',
      victory_title: '銅爪徽章閃耀著金光！',
      victory_story: '巨大泡泡史萊姆王在「阿啾！」一聲中散去濁氣，變回溫馴可愛的小動物，並留下閃閃發亮的藍色果醬結晶！下一站：前往青禾鎮冒險者公會登錄吧！',
      v_dew: '收集靈露',
      v_crystal: '果醬結晶',
      v_purified: '淨化魔物',
      v_time: '通關時間',
      v_rank: '默契評價',

      gameover_title: '稍微累壞了！',
      gameover_desc: '球球展開溫暖的溫泉水氣讓大家休息片刻，準備好再出發吧！',

      controls_title: '操作與鐵三角技巧',
      controls_html: `
        <div class="ctrl-item"><strong>移動 / 跳躍</strong>A / D 或 ← / → 移動；W / ↑ / 空白鍵 跳躍（樂樂可二段跳！）</div>
        <div class="ctrl-item"><strong>自由切換主角（1 / 2 / 3 或 Q）</strong>Jonathan 射彈弓、球球高防＋溫泉回血、樂樂高速＋可鑽狹窄樹洞捷徑！</div>
        <div class="ctrl-item"><strong>主角技能（J 或 Z）</strong>Jonathan：連發彈弓<br>球球：不動如山溫泉結界<br>樂樂：迴旋疾風辣椒衝</div>
        <div class="ctrl-item"><strong>一鍵呼叫夥伴支援（K / L）</strong>不切換也能發動！<br>K：呼叫球球展開溫泉護盾<br>L：呼叫樂樂噴射辣椒粉衝刺</div>
      `,
      toast_checkpoint: '✓ 已抵達青草坡紀錄點！體力恢復！',
      toast_tunnel_hint: '這裡好窄！按 3 切換成「樂樂」鑽進去看看！',
      toast_spring_heal: '♨️ 暖陽水洼：球球感到超舒服，體力快速恢復！',
      toast_purified: '淨化成功！',
      toast_achoo: '阿啾！！',
      toast_crystal: '獲得藍色果醬結晶！',
    },

    en: {
      game_title: 'Pico Hero',
      game_subtitle: 'Chapter 1: The Chili-Puffing Furball',
      orientation_title: 'Rotate Your Device',
      orientation_message: 'This game is fixed in landscape 16:9. Turn your phone sideways to continue.',
      title_chapter: 'Chapter 1 Demo · Dewdrop Continent',
      title_tagline: 'Tiny paws, huge courage! Join Jonathan, Qiuqiu & Lele to purify the Jam Monsters of Greengrass Slope!',
      btn_start: 'Start Adventure',
      btn_controls: 'Controls',
      btn_got_it: 'Got It!',
      btn_enter_stage: 'Enter Greengrass Slope →',
      btn_skip: 'Skip',
      btn_resume: 'Resume',
      btn_restart: 'Restart Stage 1',
      btn_title: 'Back to Title',
      btn_play_again: 'Play Again',
      btn_retry: 'Retry from Checkpoint',
      btn_fullscreen: 'Full',
      btn_exit_fs: 'Exit',
      ios_fs_title: 'iPhone Fullscreen Tip',
      ios_fs_desc: 'iOS Safari does not allow web pages to hide the address bar directly. Tap the Share button (↑) at the bottom and choose "Add to Home Screen", then launch from your Home Screen for true fullscreen!',
      rotate_title: 'Please Rotate Your Device',
      rotate_desc: 'Landscape mode gives you the best view of Greengrass Slope and comfortable touch controls! Rotate sideways to continue.',

      char_jonathan: 'Jonathan',
      char_qiuqiu: 'Qiuqiu',
      char_lele: 'Lele',
      role_jonathan: 'Slingshot',
      role_qiuqiu: 'Spring Shield',
      role_lele: '2x Jump · Chili',

      hud_bond: 'Bond',
      stage1_short: 'Ch.1: Greengrass Slope',
      skill_qiuqiu: 'Hot Spring',
      skill_lele: 'Chili Dash',

      boss_name: 'Giant Bubble Slime King',
      boss_hint: 'Tip: Press K (or Qiuqiu) to block water balls & heal, press L (or Lele) for Chili Powder sneeze stun!',

      map_intro_title: 'Dewdrop Continent · Greengrass Slope',
      map_intro_desc: 'Morning Dew sparkles across the hillside. Apprentice adventurer Jonathan, Dew Capybara Qiuqiu, and Gale Hamster Lele set out on their very first mission outside Greenwheat Town...',
      pin_slope: '★ Ch.1: Greengrass Slope',

      dlg_continue: 'Press Space / Enter or Click to continue ▼',
      pause_title: 'Adventure Paused',
      pause_sub: 'Qiuqiu takes the opportunity for a tiny yawn...',

      victory_pill: 'Stage 1 Clear! Adventure Journal Upgraded',
      victory_title: 'The Copper Paw Badge Glows Gold!',
      victory_story: 'With a mighty "ACHOO!", the Giant Bubble Slime King bursts into sparkling Blue Jam Crystals and returns to a gentle little critter! Next stop: Greenwheat Town Adventurer Guild!',
      v_dew: 'Dew Collected',
      v_crystal: 'Jam Crystals',
      v_purified: 'Purified',
      v_time: 'Clear Time',
      v_rank: 'Bond Rank',

      gameover_title: 'Time for a Quick Rest!',
      gameover_desc: 'Qiuqiu conjures warm hot-spring mist to soothe the team. Ready to try again?',

      controls_title: 'Controls & Iron-Triangle Tips',
      controls_html: `
        <div class="ctrl-item"><strong>Move & Jump</strong>A / D or ← / → to move; W / ↑ / Space to jump (Lele has Double Jump!)</div>
        <div class="ctrl-item"><strong>Switch Leader (1 / 2 / 3 or Q)</strong>Jonathan: Slingshot<br>Qiuqiu: Tough Shield & Heal<br>Lele: Fast & fits narrow log tunnels!</div>
        <div class="ctrl-item"><strong>Active Action (J or Z)</strong>Jonathan: Rapid Slingshot<br>Qiuqiu: Hot Spring Barrier<br>Lele: Gale Chili Dash</div>
        <div class="ctrl-item"><strong>Instant Partner Assists (K / L)</strong>Call partners anytime!<br>K: Qiuqiu Hot Spring Shield<br>L: Lele Chili-Powder Dash</div>
      `,
      toast_checkpoint: '✓ Checkpoint reached! HP restored!',
      toast_tunnel_hint: 'Tight hollow log! Press 3 to switch to Lele and squeeze inside!',
      toast_spring_heal: '♨️ Warm Puddle: Qiuqiu feels cozy — HP restored!',
      toast_purified: 'Purified!',
      toast_achoo: 'ACHOO!!',
      toast_crystal: 'Found a Blue Jam Crystal!',
    }
  },

  dialogues: {
    intro: {
      zh: [
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: '風吹過青草坡了……大家聽好！前面有好多偷吃藍莓的果醬魔物，今天就是我們《冒險手帳》的第一場實戰！' },
        { speaker: '球球', portrait: 'assets/portrait_qiuqiu.png', text: '哈啊……（頭頂的小橘子微微晃動）只要大家別受傷，我可以隨時展開〈溫泉結界〉幫你們擋水球跟回血喔。' },
        { speaker: '樂樂', portrait: 'assets/portrait_lele.png', text: '吱吱！本「森林第一大盜」早就把噴嚏辣椒粉塞滿頰囊啦！看到狹窄的樹洞記得按 3 換我鑽進去尋寶！' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: '好！隨時可以按 1、2、3 切換帶隊，或者直接按 K 呼叫球球、按 L 呼叫樂樂支援。出發囉！' }
      ],
      en: [
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: 'The breeze is blowing across Greengrass Slope... Listen up! Mischievous Jam Monsters are sneaking blueberries ahead. Time for our first real mission!' },
        { speaker: 'Qiuqiu', portrait: 'assets/portrait_qiuqiu.png', text: 'Yaaawn... (the little orange on his head wobbles gently) Just press K or switch to me whenever you need my Hot Spring Shield to block water balls and heal.' },
        { speaker: 'Lele', portrait: 'assets/portrait_lele.png', text: 'Squeak! The Great Forest Bandit has stuffed both cheeks with Sneeze Chili Powder! And if you spot any tight hollow logs, press 3 so I can dash inside!' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: 'Alright! Switch leaders anytime with 1/2/3, or press K and L for instant partner assists. Let’s go purify them!' }
      ]
    },
    boss_intro: {
      zh: [
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: '噓——「左邊三步，風向偏東……」球球，準備掩護；樂樂，等我喊三就從側面——' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: '喂！球球你怎麼又四腳朝天睡著了！樂樂你別在埋伏的時候抱著比頭還大的榛果啃啊！' },
        { speaker: '球球', portrait: 'assets/portrait_qiuqiu.png', text: '咕嚕嚕……（小橘子依然穩穩停在額頭正中央）沒關係，水球砸過來我用背擋住就好……' },
        { speaker: '樂樂', portrait: 'assets/portrait_lele.png', text: '唔唔（腮幫子鼓得像湯圓）！那隻超大的「泡泡史萊姆王」發現我們啦！讓我用噴嚏辣椒粉給牠來個痛快！' }
      ],
      en: [
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: 'Shhh... "Three steps left, wind blowing east..." Qiuqiu, ready to cover; Lele, flank on three—' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: 'HEY! Qiuqiu, this is NOT nap time! And Lele, stop hugging a hazelnut bigger than your head during an ambush!' },
        { speaker: 'Qiuqiu', portrait: 'assets/portrait_qiuqiu.png', text: 'Zzz... (orange still perfectly balanced) Don’t worry, I’ll just roll over and block the water spheres with my back...' },
        { speaker: 'Lele', portrait: 'assets/portrait_lele.png', text: '*Munch munch!* Uh-oh, the Giant Bubble Slime King spotted us! Stand back—time for my Sneeze Chili Powder!' }
      ]
    },
    victory: {
      zh: [
        { speaker: '樂樂', portrait: 'assets/portrait_lele.png', text: '噗——！正中紅心！史萊姆王打了好大一個噴嚏，炸出滿地閃亮亮的藍色果醬結晶啦！' },
        { speaker: '球球', portrait: 'assets/portrait_qiuqiu.png', text: '太好了……濁氣散去後，牠變回一隻愛吃藍莓的小藍兔囉。大家都很棒呢（微笑瞇眼）。' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: '哇！口袋裡的《冒險手帳》在發燙……原本黯淡的「銅爪徽章」亮起金光了！我們帶著果醬結晶回青禾鎮公會登錄吧！' }
      ],
      en: [
        { speaker: 'Lele', portrait: 'assets/portrait_lele.png', text: 'POOF!! Direct hit! The Slime King let out a giant sneeze and burst into sparkling Blue Jam Crystals!' },
        { speaker: 'Qiuqiu', portrait: 'assets/portrait_qiuqiu.png', text: 'Wonderful... Once the murky Dew cleared, it turned back into a peaceful little blueberry bunny. Great teamwork everyone.' },
        { speaker: 'Jonathan', portrait: 'assets/portrait_jonathan.png', text: 'Whoa! My Adventure Journal is glowing warm... the Copper Paw Badge is shining gold! Let’s head back to Greenwheat Town Guild!' }
      ]
    }
  },

  t(key) {
    return (this.strings[this.lang] && this.strings[this.lang][key]) || key;
  },

  applyDOM() {
    document.documentElement.lang = this.lang === 'zh' ? 'zh-Hant' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
    const ctrlBody = document.getElementById('controls-body');
    if (ctrlBody) ctrlBody.innerHTML = this.t('controls_html');

    const mapUrl = this.lang === 'zh' ? 'assets/map_tw.jpeg?v=4' : 'assets/map_en.jpeg?v=4';
    const titleBg = document.getElementById('title-map-bg');
    if (titleBg) titleBg.style.backgroundImage = `url("${mapUrl}")`;
    const introMap = document.getElementById('intro-map-img');
    if (introMap) introMap.src = mapUrl;

    const langBtn = document.getElementById('btn-lang');
    if (langBtn) langBtn.textContent = this.lang === 'zh' ? 'EN' : '中文';
  },

  toggle() {
    this.lang = this.lang === 'zh' ? 'en' : 'zh';
    this.applyDOM();
  }
};
