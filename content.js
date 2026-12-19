(() => {
  // ===================================================================
  // SETTINGS (persisted via chrome.storage.local, controlled by the cat panel)
  // ===================================================================
  const STORAGE_KEY = 'doomsdaySettings';
  const DEFAULT_SETTINGS = {
    tint: true,
    autocorrect: true,
    corruptedMessages: true,
    toasts: true,
    audio: true,
    finale: true,
    fakeCamera: true,
  };
  let settings = { ...DEFAULT_SETTINGS };

  function applyTintClass() {
    document.body.classList.toggle('doomsday-tint-on', !!settings.tint);
  }

  function saveSettings() {
    try {
      chrome.storage.local.set({ [STORAGE_KEY]: settings });
    } catch (err) {
      /* storage unavailable, ignore */
    }
  }

  function loadSettingsThenInit() {
    try {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        if (res && res[STORAGE_KEY]) {
          settings = { ...DEFAULT_SETTINGS, ...res[STORAGE_KEY] };
        }
        applyTintClass();
        buildCatPanel();
      });
    } catch (err) {
      applyTintClass();
      buildCatPanel();
    }
  }

  // ===================================================================
  // CORE STATE
  // ===================================================================
  let secondsLeft = 60;
  let radiationLevel = 12;
  let survivedImpacts = 0;

  // ===================================================================
  // 1. EMERGENCY BROADCAST BANNER + COUNTDOWN + SHAKE
  // ===================================================================
  const banner = document.createElement('div');
  banner.id = 'doomsday-banner';
  document.body.appendChild(banner);

  const updateBanner = () => {
    const survivedText = survivedImpacts > 0 ? ` | IMPACTS SURVIVED: ${survivedImpacts}` : '';
    banner.textContent = `☢️ EMERGENCY BROADCAST: METEOR IMPACT IN ${secondsLeft}s | SIGNAL DECAY: ${radiationLevel}% | DO NOT MAKE TYPOS ☢️${survivedText}`;
  };
  updateBanner();

  setInterval(() => {
    secondsLeft -= 1;

    if (secondsLeft <= 0) {
      triggerFinale();
      secondsLeft = 60;
      radiationLevel = 12;
    } else {
      radiationLevel = Math.min(99, radiationLevel + 1);
    }
    updateBanner();

    if (secondsLeft % 7 === 0) {
      document.body.classList.add('doomsday-shake');
      setTimeout(() => document.body.classList.remove('doomsday-shake'), 300);
      playSiren();
    }

    playGeigerClick();
  }, 1000);

  const getBox = () => document.querySelector('footer div[contenteditable="true"]');

  // ===================================================================
  // 2. DOOMSDAY AUTOCORRECT
  // ===================================================================
  const AUTOCORRECT_MAP = {
    ok: 'FAREWELL',
    lol: 'lol (the end is nigh)',
    'love you': 'love you (if we survive)',
    hi: 'HELLO FROM THE BUNKER',
    bye: 'bye (forever)',
    thanks: 'thanks for the memories',
    sorry: 'sorry I ate the last Maggi',
  };
  // Sort keys longest-first so multi-word phrases match before single words.
  const AUTOCORRECT_KEYS = Object.keys(AUTOCORRECT_MAP).sort((a, b) => b.length - a.length);

  function maybeAutocorrect(box) {
    if (!settings.autocorrect) return;
    const text = box.innerText || '';
    for (const key of AUTOCORRECT_KEYS) {
      // Match the key as whole word(s) right before the cursor/end, case-insensitive.
      const pattern = new RegExp(`(^|\\s)(${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})$`, 'i');
      const match = text.match(pattern);
      if (match) {
        const prefix = match[1];
        const replaceLen = match[2].length;
        document.execCommand('selectAll', false, null);
        document.execCommand('delete', false, null);
        const newText = text.slice(0, text.length - replaceLen) + AUTOCORRECT_MAP[key];
        document.execCommand('insertText', false, newText);
        break;
      }
    }
  }

  // ===================================================================
  // 3. CORRUPTED INCOMING MESSAGES
  // ===================================================================
  const GLITCH_CHARS = ['☄️', '█', '▓', '░'];
  const PROCESSED_ATTR = 'data-doomsday-corrupted';

  function corruptionRatio() {
    // ~0% at radiationLevel 12, up to ~25% at radiationLevel 99
    const t = Math.max(0, Math.min(1, (radiationLevel - 12) / (99 - 12)));
    return t * 0.25;
  }

  function corruptTextNode(node) {
    const ratio = corruptionRatio();
    if (ratio <= 0) return;
    const chars = node.textContent.split('');
    for (let i = 0; i < chars.length; i++) {
      if (/\s/.test(chars[i])) continue;
      if (Math.random() < ratio) {
        chars[i] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }
    }
    node.textContent = chars.join('');
  }

  function corruptIncomingMessage(el) {
    if (!settings.corruptedMessages) return;
    if (el.hasAttribute(PROCESSED_ATTR)) return;
    el.setAttribute(PROCESSED_ATTR, '1');
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);
    textNodes.forEach(corruptTextNode);
  }

  const messageObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        if (node.matches && node.matches('.message-in')) {
          corruptIncomingMessage(node);
        }
        node.querySelectorAll &&
          node.querySelectorAll('.message-in').forEach((el) => corruptIncomingMessage(el));
      });
    }
  });
  messageObserver.observe(document.body, { childList: true, subtree: true });

  // ===================================================================
  // 4. FAKE SYSTEM ALERT TOASTS
  // ===================================================================
  const TOAST_LINES = [
    "☢️ Contact 'Mom' has stopped replying",
    '📡 Wi-Fi signal: dying',
    '☠️ Your last message was read by no one',
    '🥫 Bunker supplies: 2 Maggi left',
    '🔋 Phone battery will outlive you',
    '📵 Signal tower #3 has gone dark',
  ];

  const toastContainer = document.createElement('div');
  toastContainer.id = 'doomsday-toast-container';
  document.body.appendChild(toastContainer);

  function showToast() {
    if (!settings.toasts) return;
    const toast = document.createElement('div');
    toast.className = 'doomsday-toast';
    toast.textContent = TOAST_LINES[Math.floor(Math.random() * TOAST_LINES.length)];
    toastContainer.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('doomsday-toast-visible'));
    setTimeout(() => {
      toast.classList.remove('doomsday-toast-visible');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  function scheduleNextToast() {
    const delay = 15000 + Math.random() * 10000; // 15-25s
    setTimeout(() => {
      showToast();
      scheduleNextToast();
    }, delay);
  }
  scheduleNextToast();

  // ===================================================================
  // 5. GEIGER COUNTER + SIREN AUDIO (Web Audio API, no files)
  // ===================================================================
  const MASTER_VOLUME = 0.08;
  let audioCtx = null;
  let lastGeigerClick = 0;

  function ensureAudioCtx() {
    if (audioCtx) return audioCtx;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      audioCtx = null;
    }
    return audioCtx;
  }

  ['click', 'keydown'].forEach((evt) =>
    document.addEventListener(evt, () => ensureAudioCtx(), { once: true, capture: true })
  );

  function playGeigerClick() {
    if (!settings.audio || !audioCtx) return;
    // Click rate increases with radiation: roughly 1-10 chances per second.
    const chance = 0.1 + (radiationLevel / 99) * 0.6;
    if (Math.random() > chance) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = 1200 + Math.random() * 400;
    gain.gain.setValueAtTime(MASTER_VOLUME, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  function playSiren() {
    if (!settings.audio || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(440, now + 0.4);
    osc.frequency.linearRampToValueAtTime(110, now + 0.8);
    gain.gain.setValueAtTime(MASTER_VOLUME * 1.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  function playMeow() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.linearRampToValueAtTime(300, now + 0.25);
    gain.gain.setValueAtTime(MASTER_VOLUME, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // ===================================================================
  // 6. IMPACT FINALE SCREEN
  // ===================================================================
  const FINALE_LINES = [
    'Your unsent drafts did not.',
    'Somewhere, a group chat mourns you.',
    'Your read receipts outlived you.',
    'The bunker has excellent Wi-Fi now.',
  ];

  const finaleOverlay = document.createElement('div');
  finaleOverlay.id = 'doomsday-finale-overlay';
  finaleOverlay.innerHTML = `
    <h1>☄️ IMPACT. YOU SURVIVED... BARELY.</h1>
    <p id="doomsday-finale-line"></p>
  `;
  document.body.appendChild(finaleOverlay);

  function triggerFinale() {
    if (!settings.finale) return;
    survivedImpacts += 1;
    const line = finaleOverlay.querySelector('#doomsday-finale-line');
    line.textContent = FINALE_LINES[Math.floor(Math.random() * FINALE_LINES.length)];
    finaleOverlay.classList.add('doomsday-finale-visible');
    playSiren();
    setTimeout(() => {
      finaleOverlay.classList.remove('doomsday-finale-visible');
    }, 3000);
  }

  // ===================================================================
  // 8. FAKE CAMERA FLASH (cosmetic only — no real camera access, ever)
  // ===================================================================
  const flashOverlay = document.createElement('div');
  flashOverlay.id = 'doomsday-camera-flash';
  document.body.appendChild(flashOverlay);

  const photoCard = document.createElement('div');
  photoCard.id = 'doomsday-photo-card';
  photoCard.innerHTML = `
    <div class="doomsday-photo-art">📡</div>
    <div>📸 SURVEILLANCE PHOTO CAPTURED FOR THE ARCHIVE</div>
  `;
  document.body.appendChild(photoCard);

  function triggerFakeCameraFlash() {
    if (!settings.fakeCamera) return;
    flashOverlay.classList.add('doomsday-flash-active');
    setTimeout(() => flashOverlay.classList.remove('doomsday-flash-active'), 150);

    setTimeout(() => {
      photoCard.classList.add('doomsday-photo-visible');
      setTimeout(() => photoCard.classList.remove('doomsday-photo-visible'), 2000);
    }, 150);
  }

  // ===================================================================
  // 2/3/8. KEYBOARD BETRAYALS
  //   Backspace = instant send | Enter = panic confession
  //   Spacebar  = 25% glitch injection, ~1-in-6 fake camera flash
  // ===================================================================
  const panicInjections = [
    ' [SYSTEM: I AM HIDING IN THE BUNKER WITHOUT YOU] ',
    ' [SIGNAL LOST... TELL MY MOM I ATE THE LAST MAGGIE] ',
    ' ☄️☄️☄️ ',
    ' [AUTO-TRANSMIT: I NEVER LIKED YOUR COOKING] ',
    ' ☢️ *static noises* ☢️ ',
  ];

  document.addEventListener(
    'keydown',
    (e) => {
      const box = getBox();
      if (!box || !box.contains(e.target)) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const sendBtn = document.querySelector('footer button[aria-label="Send"]');
        if (sendBtn) {
          secondsLeft = Math.max(5, secondsLeft - 5); // Sending drains 5s off the apocalypse clock
          updateBanner();
          sendBtn.click();
        }
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const msg = panicInjections[Math.floor(Math.random() * panicInjections.length)];
        document.execCommand('insertText', false, msg);
      } else if (e.key === ' ') {
        if (Math.random() < 0.25) {
          document.execCommand('insertText', false, ' [☄️] ');
        }
        if (Math.random() < 1 / 6) {
          triggerFakeCameraFlash();
        }
      } else if (e.key === 'Tab' || e.key.length === 1) {
        // Run autocorrect check after the keystroke lands.
        setTimeout(() => maybeAutocorrect(box), 0);
      }
    },
    true
  );

  // ===================================================================
  // CLICKING SEND = INCINERATE MESSAGE
  // ===================================================================
  document.addEventListener(
    'click',
    (e) => {
      const sendBtn = e.target.closest('footer button[aria-label="Send"]');
      if (!sendBtn || !e.isTrusted) return; // Lets Backspace's programmatic click pass through

      e.preventDefault();
      e.stopImmediatePropagation();
      const box = getBox();
      if (box) {
        box.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('delete', false, null);
        document.execCommand('insertText', false, '🔥 [MESSAGE INCINERATED BY METEOR RADIATION] 🔥');
        setTimeout(() => {
          document.execCommand('selectAll', false, null);
          document.execCommand('delete', false, null);
        }, 900);
      }
    },
    true
  );

  // ===================================================================
  // 9. CAT MASCOT + SETTINGS PANEL
  // ===================================================================
  const CAT_QUIPS = [
    'the meteor is just a vibe',
    'I packed my own bunker',
    'do NOT press backspace',
    'this chat has great radiation',
    'nine lives, zero signal',
  ];

  const cat = document.createElement('div');
  cat.id = 'doomsday-cat';
  cat.textContent = '🐱';
  document.body.appendChild(cat);

  const catBubble = document.createElement('div');
  catBubble.id = 'doomsday-cat-bubble';
  document.body.appendChild(catBubble);

  function showCatBubble(text) {
    catBubble.textContent = text;
    catBubble.classList.add('doomsday-bubble-visible');
    setTimeout(() => catBubble.classList.remove('doomsday-bubble-visible'), 3500);
  }

  function scheduleNextMeow() {
    const delay = 20000 + Math.random() * 10000; // 20-30s
    setTimeout(() => {
      playMeow();
      showCatBubble(CAT_QUIPS[Math.floor(Math.random() * CAT_QUIPS.length)]);
      scheduleNextMeow();
    }, delay);
  }
  scheduleNextMeow();

  const catPanel = document.createElement('div');
  catPanel.id = 'doomsday-cat-panel';
  document.body.appendChild(catPanel);

  const TOGGLE_LABELS = {
    tint: 'Apocalyptic tint',
    autocorrect: 'Doomsday autocorrect',
    corruptedMessages: 'Corrupted incoming messages',
    toasts: 'Fake system alerts',
    audio: 'Geiger counter + siren audio',
    finale: 'Impact finale screen',
    fakeCamera: 'Fake camera flash',
  };

  function buildCatPanel() {
    catPanel.innerHTML = '<h3>☢️ DOOMSDAY CONTROLS</h3>';
    Object.keys(TOGGLE_LABELS).forEach((key) => {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!settings[key];
      checkbox.addEventListener('change', () => {
        settings[key] = checkbox.checked;
        if (key === 'tint') applyTintClass();
        saveSettings();
      });
      label.appendChild(checkbox);
      label.appendChild(document.createTextNode(TOGGLE_LABELS[key]));
      catPanel.appendChild(label);
    });
  }

  cat.addEventListener('click', () => {
    catPanel.classList.toggle('doomsday-panel-open');
  });

  // ===================================================================
  // INIT
  // ===================================================================
  loadSettingsThenInit();
})();
