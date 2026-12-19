(() => {
  if (document.getElementById('dd-cat-wrap')) return;

  const MASTER_VOL = 0.08;

  const AUTOCORRECT_MAP = {
    'love you': 'love you (if we survive)',
    'ok': 'FAREWELL',
    'lol': 'lol (the end is nigh)',
    'hi': 'HELLO FROM THE BUNKER',
    'bye': 'bye (forever)',
    'thanks': 'thanks for the memories',
    'sorry': 'sorry I ate the last Maggi'
  };

  const PANIC_INJECTIONS = [
    ' [SYSTEM: I AM HIDING IN THE BUNKER WITHOUT YOU] ',
    ' [SIGNAL LOST... TELL MY MOM I ATE THE LAST MAGGIE] ',
    ' ☄️☄️☄️ ',
    ' [AUTO-TRANSMIT: I NEVER LIKED YOUR COOKING] ',
    ' ☢️ *static noises* ☢️ '
  ];

  const ALERT_LINES = [
    "☢️ Contact 'Mom' has stopped replying",
    '📡 Wi-Fi signal: dying',
    '☠️ Your last message was read by no one',
    '🥫 Bunker supplies: 2 Maggi left',
    '☄️ Atmospheric entry detected nearby'
  ];

  const FINALE_LINES = [
    'Your unsent drafts did not.',
    'The group chat is now a crater.',
    'Wi-Fi somehow survived. Barely.',
    'Check on your Maggi stash.'
  ];

  const INNOCENT_QUIPS = [
    'Purr~ Have a pawsome chat! 🐾',
    'Just here to keep you company! 🐱',
    'You are doing great, human~ 💕',
    'Meow~ Don’t forget to hydrate! 💧',
    'Patrolling the chat for good vibes~ ✨'
  ];

  const GLITCH_CHARS = ['☄️', '█', '▓', '░'];

  let secondsLeft = 60;
  let radiationLevel = 12;

  document.body.classList.add('doomsday-tint');

  // --- Audio (Web Audio API) ---
  let audioCtx = null;
  const unlockAudio = () => {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  };
  document.addEventListener('click', unlockAudio, { capture: true, passive: true });
  document.addEventListener('keydown', unlockAudio, { capture: true, passive: true });

  const playGeigerClick = () => {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(900 + Math.random() * 1400, now);
    gain.gain.setValueAtTime(MASTER_VOL * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.015);
  };

  const playTremorBoom = () => {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.35);
    gain.gain.setValueAtTime(MASTER_VOL, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  };

  const playMeow = () => {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.32);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(MASTER_VOL * 0.8, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  };

  const scheduleGeiger = () => {
    const ratio = (radiationLevel - 12) / 87;
    const delay = Math.max(120, 1800 - ratio * 1550) * (0.5 + Math.random());
    setTimeout(() => {
      playGeigerClick();
      scheduleGeiger();
    }, delay);
  };
  scheduleGeiger();

  // --- Roaming Cute Cat Mascot ---
  const catWrap = document.createElement('div');
  catWrap.id = 'dd-cat-wrap';
  catWrap.innerHTML = `
    <div id="dd-cat-bubble" class="show">Purr~ Have a pawsome chat! 🐾</div>
    <button id="dd-cat-btn" title="Pet me!">
      <svg id="dd-cat-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <path id="dd-cat-tail" d="M16 42 Q4 36 8 24" stroke="#ffb7c5" stroke-width="5" stroke-linecap="round" fill="none"/>
        <g id="dd-cat-body">
          <path d="M14 26 L18 10 L28 20 H36 L46 10 L50 26 C54 34 52 52 32 54 C12 52 10 34 14 26 Z" fill="#fff5f7" stroke="#ffb7c5" stroke-width="2.5"/>
          <path d="M18 14 L20 21 L25 19 Z" fill="#ffd1dc"/>
          <path d="M46 14 L44 21 L39 19 Z" fill="#ffd1dc"/>
          <ellipse cx="21" cy="36" rx="3.5" ry="2" fill="#ffb7c5" opacity="0.6"/>
          <ellipse cx="43" cy="36" rx="3.5" ry="2" fill="#ffb7c5" opacity="0.6"/>
          <g id="dd-cat-eyes">
            <circle cx="24" cy="30" r="3" fill="#2b2b2b"/>
            <circle cx="40" cy="30" r="3" fill="#2b2b2b"/>
            <circle cx="25" cy="29" r="1" fill="#fff"/>
            <circle cx="41" cy="29" r="1" fill="#fff"/>
          </g>
          <path id="dd-cat-mouth" d="M29 36 Q32 39 35 36" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round" fill="none"/>
          <circle cx="22" cy="52" r="4" fill="#fff5f7" stroke="#ffb7c5" stroke-width="2"/>
          <circle cx="42" cy="52" r="4" fill="#fff5f7" stroke="#ffb7c5" stroke-width="2"/>
        </g>
      </svg>
    </button>
  `;
  document.body.appendChild(catWrap);

  const catBubble = catWrap.querySelector('#dd-cat-bubble');
  const catBtn = catWrap.querySelector('#dd-cat-btn');
  const catEyes = catWrap.querySelector('#dd-cat-eyes');
  const catMouth = catWrap.querySelector('#dd-cat-mouth');

  const setCatFace = (mood) => {
    if (mood === 'troll') {
      catEyes.innerHTML = `
        <path d="M20 28 L27 31 L21 32" stroke="#2b2b2b" stroke-width="2" fill="none"/>
        <path d="M44 28 L37 31 L43 32" stroke="#2b2b2b" stroke-width="2" fill="none"/>
      `;
      catMouth.setAttribute('d', 'M28 37 Q32 34 36 37');
    } else if (mood === 'happy') {
      catEyes.innerHTML = `
        <path d="M20 31 Q24 26 28 31" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M36 31 Q40 26 44 31" stroke="#2b2b2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      `;
      catMouth.setAttribute('d', 'M28 35 Q32 40 36 35');
    } else if (mood === 'sleep') {
      catEyes.innerHTML = `
        <line x1="20" y1="31" x2="28" y2="31" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round"/>
        <line x1="36" y1="31" x2="44" y2="31" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round"/>
      `;
      catMouth.setAttribute('d', 'M30 37 Q32 38 34 37');
    } else {
      catEyes.innerHTML = `
        <circle cx="24" cy="30" r="3" fill="#2b2b2b"/>
        <circle cx="40" cy="30" r="3" fill="#2b2b2b"/>
        <circle cx="25" cy="29" r="1" fill="#fff"/>
        <circle cx="41" cy="29" r="1" fill="#fff"/>
      `;
      catMouth.setAttribute('d', 'M29 36 Q32 39 35 36');
    }
  };

  let catX = Math.max(80, window.innerWidth - 140);
  let targetX = catX;
  let isSleeping = false;
  let zoomieSpeed = 1.6;
  let lastPawX = catX;

  const spawnParticle = (text, offsetX = 0, offsetY = 0) => {
    const p = document.createElement('div');
    p.className = 'dd-particle';
    p.textContent = text;
    p.style.left = `${catX + 24 + offsetX}px`;
    p.style.bottom = `${132 + offsetY}px`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1100);
  };

  const spawnPaw = (x) => {
    const paw = document.createElement('div');
    paw.className = 'dd-paw';
    paw.textContent = '🐾';
    paw.style.left = `${x + 24}px`;
    paw.style.bottom = '74px';
    document.body.appendChild(paw);
    setTimeout(() => paw.remove(), 1600);
  };

  const catHop = () => {
    catWrap.classList.remove('hopping');
    void catWrap.offsetWidth;
    catWrap.classList.add('hopping');
  };

  let bubbleTimer = setTimeout(() => catBubble.classList.remove('show'), 4000);
  const showCatMsg = (text, mood = 'normal', duration = 3500) => {
    isSleeping = false;
    catBubble.textContent = text;
    catBubble.classList.add('show');
    setCatFace(mood);
    if (mood === 'troll') {
      catHop();
      zoomieSpeed = 4.2;
      targetX = Math.max(60, Math.min(window.innerWidth - 130, catX + (Math.random() > 0.5 ? 160 : -160)));
      setTimeout(() => (zoomieSpeed = 1.6), 1200);
    }
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      catBubble.classList.remove('show');
      if (!isSleeping) setCatFace('normal');
    }, duration);
  };

  // Roaming animation loop
  const animateCat = () => {
    const dx = targetX - catX;
    if (Math.abs(dx) > 3 && !isSleeping) {
      catWrap.classList.add('walking');
      catWrap.classList.toggle('facing-left', dx < 0);
      catX += Math.sign(dx) * Math.min(Math.abs(dx), zoomieSpeed);
      if (Math.abs(catX - lastPawX) > 48) {
        spawnPaw(catX);
        lastPawX = catX;
      }
    } else {
      catWrap.classList.remove('walking');
    }
    catWrap.style.transform = `translateX(${catX}px)`;
    requestAnimationFrame(animateCat);
  };
  requestAnimationFrame(animateCat);

  // Pick new patrol spot or nap every few seconds
  setInterval(() => {
    if (Math.random() < 0.22) {
      isSleeping = true;
      setCatFace('sleep');
      spawnParticle('zZz', 14, 6);
      setTimeout(() => {
        if (isSleeping) spawnParticle('zZz', 20, 12);
      }, 900);
      setTimeout(() => {
        isSleeping = false;
        setCatFace('normal');
      }, 4500);
    } else {
      isSleeping = false;
      const minX = 70;
      const maxX = Math.max(180, window.innerWidth - 140);
      targetX = minX + Math.random() * (maxX - minX);
    }
  }, 6000);

  catBtn.addEventListener('click', () => {
    playMeow();
    catHop();
    spawnParticle('💕', -8, 0);
    spawnParticle('✨', 12, 8);
    const msg = INNOCENT_QUIPS[Math.floor(Math.random() * INNOCENT_QUIPS.length)];
    showCatMsg(msg, 'happy', 3000);
  });

  const scheduleCatQuip = () => {
    const wait = 20000 + Math.random() * 10000;
    setTimeout(() => {
      playMeow();
      const msg = INNOCENT_QUIPS[Math.floor(Math.random() * INNOCENT_QUIPS.length)];
      showCatMsg(msg, 'normal', 3500);
      scheduleCatQuip();
    }, wait);
  };
  scheduleCatQuip();

  // --- Finale Overlay & Tremors ---
  const finale = document.createElement('div');
  finale.id = 'dd-finale';
  finale.innerHTML = '<h1>☄️ IMPACT. YOU SURVIVED... BARELY.</h1><p></p>';
  document.body.appendChild(finale);

  const triggerFinale = () => {
    finale.querySelector('p').textContent =
      FINALE_LINES[Math.floor(Math.random() * FINALE_LINES.length)];
    finale.classList.add('flash');
    playTremorBoom();
    setTimeout(() => {
      finale.classList.remove('flash');
      finale.classList.add('show');
    }, 180);
    setTimeout(() => {
      finale.classList.remove('show');
      showCatMsg('Whoa, you survived! Barely though 😹', 'troll', 3500);
    }, 3000);
  };

  setInterval(() => {
    if (secondsLeft <= 1) {
      secondsLeft = 60;
      triggerFinale();
    } else {
      secondsLeft--;
    }
    radiationLevel = Math.min(99, radiationLevel + 1);

    if (secondsLeft % 7 === 0) {
      document.body.classList.add('doomsday-shake');
      playTremorBoom();
      setTimeout(() => document.body.classList.remove('doomsday-shake'), 300);
    }
  }, 1000);

  // --- Fake System Toasts ---
  const toastEl = document.createElement('div');
  toastEl.id = 'dd-toast';
  document.body.appendChild(toastEl);

  const scheduleToast = () => {
    const wait = 15000 + Math.random() * 10000;
    setTimeout(() => {
      toastEl.textContent = ALERT_LINES[Math.floor(Math.random() * ALERT_LINES.length)];
      toastEl.classList.add('show');
      setTimeout(() => toastEl.classList.remove('show'), 4000);
      scheduleToast();
    }, wait);
  };
  scheduleToast();

  // --- Corrupted Incoming Messages ---
  const corruptMessage = (msgEl) => {
    if (msgEl.dataset.corrupted || msgEl.closest('footer')) return;
    msgEl.dataset.corrupted = '1';

    const rate = Math.max(0, ((radiationLevel - 12) / 87) * 0.25);
    if (rate <= 0) return;

    const walker = document.createTreeWalker(msgEl, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.trim()) nodes.push(n);
    }

    for (const node of nodes) {
      let out = '';
      for (const ch of node.nodeValue) {
        if (/[a-zA-Z]/.test(ch) && Math.random() < rate) {
          out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        } else {
          out += ch;
        }
      }
      node.nodeValue = out;
    }
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches('.message-in')) corruptMessage(node);
        node.querySelectorAll?.('.message-in').forEach(corruptMessage);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // --- Fake Camera Flash & Polaroid ---
  const camFlash = document.createElement('div');
  camFlash.id = 'dd-cam-flash';
  document.body.appendChild(camFlash);

  const polaroid = document.createElement('div');
  polaroid.id = 'dd-polaroid';
  polaroid.innerHTML = `
    <svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="160" height="100" fill="#141414"/>
      <circle cx="80" cy="36" r="18" fill="#2e2e2e"/>
      <path d="M44 96 C44 66, 116 66, 116 96 Z" fill="#2e2e2e"/>
      <rect x="0" y="22" width="160" height="2" fill="#ff3b3b" opacity="0.35"/>
      <rect x="0" y="64" width="160" height="3" fill="#ffffff" opacity="0.15"/>
      <text x="8" y="14" fill="#ff3b3b" font-family="monospace" font-size="9">REC ● BUNKER CAM</text>
    </svg>
    <div>📸 SURVEILLANCE PHOTO CAPTURED FOR THE ARCHIVE</div>
  `;
  document.body.appendChild(polaroid);

  let polaroidTimer = null;
  const triggerFakeCamera = () => {
    camFlash.classList.add('on');
    setTimeout(() => camFlash.classList.remove('on'), 150);

    polaroid.classList.add('in');
    clearTimeout(polaroidTimer);
    polaroidTimer = setTimeout(() => polaroid.classList.remove('in'), 2000);

    showCatMsg('Say cheese! Caught you in 4K 📸', 'troll');
  };

  // --- Input Hijacking & Autocorrect ---
  const getBox = () => document.querySelector('footer div[contenteditable="true"]');

  const tryAutocorrect = (box) => {
    const text = box.textContent || '';
    for (const [word, replacement] of Object.entries(AUTOCORRECT_MAP)) {
      const re = new RegExp(`(^|\\s)${word}$`, 'i');
      if (re.test(text)) {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;
        for (let i = 0; i < word.length; i++) {
          document.execCommand('delete', false, null);
        }
        document.execCommand('insertText', false, replacement);
        showCatMsg('Fixed your typo~ you’re welcome! 🐾', 'troll');
        break;
      }
    }
  };

  document.addEventListener('keydown', (e) => {
    const box = getBox();
    if (!box || !box.contains(e.target)) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const sendBtn = document.querySelector('footer button[aria-label="Send"]');
      if (sendBtn) {
        secondsLeft = Math.max(5, secondsLeft - 5);
        sendBtn.click();
        showCatMsg('Oops! My paw slipped on Send 😹', 'troll');
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const msg = PANIC_INJECTIONS[Math.floor(Math.random() * PANIC_INJECTIONS.length)];
      document.execCommand('insertText', false, msg);
      showCatMsg('Added a little honesty for you~ 😇', 'troll');
    } else if (e.key === ' ' || /^[.,!?]$/.test(e.key)) {
      tryAutocorrect(box);
      if (e.key === ' ') {
        if (Math.random() < 0.25) {
          document.execCommand('insertText', false, ' [☄️] ');
        }
        if (Math.random() < 1 / 6) {
          triggerFakeCamera();
        }
      }
    }
  }, true);

  document.addEventListener('click', (e) => {
    const sendBtn = e.target.closest('footer button[aria-label="Send"]');
    if (!sendBtn || !e.isTrusted) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    const box = getBox();
    if (box) {
      box.focus();
      document.execCommand('selectAll', false, null);
      document.execCommand('delete', false, null);
      document.execCommand('insertText', false, '🔥 [MESSAGE INCINERATED BY METEOR RADIATION] 🔥');
      showCatMsg('I knocked that message off the table! 🐾', 'troll');
      setTimeout(() => {
        document.execCommand('selectAll', false, null);
        document.execCommand('delete', false, null);
      }, 900);
    }
  }, true);
})();