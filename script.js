/**
 * Legendary Birthday Experience — Shyam
 * Combined interactive site: cinematic scroll + gamified stages
 */

const CONFIG = {
  name: 'Shyam',
  age: 20,             // ← adjust age here (born 08 July 2005)
  lifeExpectancy: 90,
  confetti: {
    colors: ['#c9a962', '#e8d5a3', '#c41e3a', '#f5f0e8', '#ffd700', '#ffffff'],
    heroRain: 90,
  },
  fireworks: {
    burstCount: 14,
    colors: ['#c9a962', '#e8d5a3', '#c41e3a', '#ffd700', '#ffffff', '#ff9eb5'],
  },
  ambientBalloons: {
    count: 10,
    colors: ['#c41e3a', '#c9a962', '#e8d5a3', '#8b1530', '#f5f0e8', '#ffb6c1'],
  },
};

const JOURNEY_LINES = [
  { line: 'Someone has a special surprise for you…', sub: 'Keep scrolling — something magical is on its way.' },
  { line: 'A year of moments has led to this night…', sub: 'The stars have arranged themselves for you.' },
  { line: 'Every laugh, every dream, every triumph…', sub: 'They all lit the way to right here.' },
  { line: 'The universe wrote a chapter just for you.', sub: 'Turn the page — your gift awaits.' },
];

const REASONS = [
  'You make everything brighter just by being you.',
  'Your laugh is the reason ordinary days feel legendary.',
  'You show up. Always. For people who need it.',
  'Even your bad ideas have style.',
  'You made "one more year" sound like a promise.',
  'You dream loud and love louder.',
  'You turn Tuesdays into stories worth telling.',
  'The world got 1% cooler the day you were born.',
];

const WISHES = [
  { text: 'May your year be filled with wins that feel earned.', author: 'The Universe' },
  { text: 'Keep leveling up — the timeline needs your character.', author: 'The Cosmos' },
  { text: 'Health, wealth, and stories worth retelling.', author: 'The Stars' },
  { text: 'You are the plot twist your friends are grateful for.', author: 'The Timeline' },
  { text: 'Every candle you blow, someone smiles somewhere.', author: 'The Wind' },
];

/* ============================================================
   Utility helpers
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (min, max) => Math.random() * (max - min) + min;
const clamp = (n, a, b) => Math.min(Math.max(n, a), b);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let fxEnabled = !prefersReducedMotion;

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => revealObserver.observe(el));

/* ============================================================
   MUSIC
   ============================================================ */
const music = $('#bg-music');
const musicBtn = $('#music-toggle');
if (music) music.volume = 0.4;

function setPlayingUI(playing) {
  if (playing) musicBtn.classList.add('is-playing');
  else musicBtn.classList.remove('is-playing');
}
async function tryPlayMusic() {
  try { await music.play(); setPlayingUI(true); return true; }
  catch (e) { setPlayingUI(false); return false; }
}
// Try to autoplay immediately
tryPlayMusic();
// If blocked, start on the first user interaction anywhere
const kickstart = async () => {
  if (music.paused) {
    const ok = await tryPlayMusic();
    if (ok) removeKick();
  } else removeKick();
};
const removeKick = () => {
  ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev =>
    window.removeEventListener(ev, kickstart, true));
};
['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(ev =>
  window.addEventListener(ev, kickstart, { capture: true, passive: true }));

musicBtn.addEventListener('click', async () => {
  if (music.paused) { await tryPlayMusic(); }
  else { music.pause(); setPlayingUI(false); }
});
music.addEventListener('play', () => setPlayingUI(true));
music.addEventListener('pause', () => setPlayingUI(false));

/* ============================================================
   PALETTE SWITCHER
   ============================================================ */
const palettes = ['', 'palette-rose', 'palette-sunset'];
let paletteIdx = 0;
$('#palette-toggle').addEventListener('click', () => {
  document.body.classList.remove(...palettes.filter(Boolean));
  paletteIdx = (paletteIdx + 1) % palettes.length;
  if (palettes[paletteIdx]) document.body.classList.add(palettes[paletteIdx]);
});

/* ============================================================
   FX TOGGLE
   ============================================================ */
$('#fx-toggle').addEventListener('click', () => {
  fxEnabled = !fxEnabled;
  $('#fx-toggle').style.opacity = fxEnabled ? '1' : '0.5';
});

/* ============================================================
   MINIMAP nav highlight
   ============================================================ */
const sections = ['hero','journey','progress','gift','wishes','ceremony','legend','finale'];
const mmObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      $$('.mm').forEach(m => m.classList.remove('active'));
      const active = $(`.mm[data-stage="${e.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });
sections.forEach(id => { const el = document.getElementById(id); if (el) mmObserver.observe(el); });

/* ============================================================
   HERO CTA — smooth scroll + confetti burst
   ============================================================ */
$('#hero-begin').addEventListener('click', () => {
  document.getElementById('journey').scrollIntoView({ behavior: 'smooth' });
  confettiBurst(window.innerWidth / 2, window.innerHeight / 2, 40);
  if (music.paused) { music.play().then(() => musicBtn.classList.add('is-playing')).catch(()=>{}); }
});

/* ============================================================
   CONFETTI
   ============================================================ */
const confettiCanvas = $('#confetti-canvas');
const cctx = confettiCanvas.getContext('2d');
let confetti = [];
function resizeCanvases() {
  [confettiCanvas, $('#fireworks-canvas'), $('#particles-canvas')].forEach(c => {
    c.width = window.innerWidth; c.height = window.innerHeight;
  });
}
resizeCanvases();
window.addEventListener('resize', resizeCanvases);

function confettiBurst(x, y, count = 30) {
  if (!fxEnabled) return;
  for (let i = 0; i < count; i++) {
    confetti.push({
      x, y,
      vx: rand(-6, 6), vy: rand(-14, -4),
      g: 0.28,
      size: rand(4, 8),
      color: CONFIG.confetti.colors[Math.floor(Math.random() * CONFIG.confetti.colors.length)],
      rot: rand(0, Math.PI * 2), vr: rand(-0.2, 0.2),
      life: 0, ttl: rand(90, 160),
    });
  }
}
function confettiRain(count = 40) {
  if (!fxEnabled) return;
  for (let i = 0; i < count; i++) {
    confetti.push({
      x: rand(0, window.innerWidth), y: -20,
      vx: rand(-1.5, 1.5), vy: rand(2, 5),
      g: 0.05, size: rand(4, 8),
      color: CONFIG.confetti.colors[Math.floor(Math.random() * CONFIG.confetti.colors.length)],
      rot: rand(0, Math.PI * 2), vr: rand(-0.15, 0.15),
      life: 0, ttl: rand(200, 320),
    });
  }
}
function updateConfetti() {
  cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confetti = confetti.filter(p => p.life < p.ttl && p.y < window.innerHeight + 50);
  confetti.forEach(p => {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
    cctx.save();
    cctx.translate(p.x, p.y); cctx.rotate(p.rot);
    cctx.fillStyle = p.color;
    cctx.globalAlpha = clamp(1 - p.life / p.ttl, 0, 1);
    cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    cctx.restore();
  });
}

/* ============================================================
   FIREWORKS
   ============================================================ */
const fwCanvas = $('#fireworks-canvas');
const fctx = fwCanvas.getContext('2d');
let fireworks = [];
function launchFirework(x, y) {
  if (!fxEnabled) return;
  const count = CONFIG.fireworks.burstCount * 3;
  const color = CONFIG.fireworks.colors[Math.floor(Math.random() * CONFIG.fireworks.colors.length)];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    const speed = rand(2, 6);
    fireworks.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      color, life: 0, ttl: rand(50, 90),
    });
  }
}
function updateFireworks() {
  fctx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  fireworks = fireworks.filter(p => p.life < p.ttl);
  fireworks.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.99; p.vy *= 0.99; p.life++;
    const alpha = clamp(1 - p.life / p.ttl, 0, 1);
    fctx.globalAlpha = alpha;
    fctx.fillStyle = p.color;
    fctx.beginPath(); fctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); fctx.fill();
  });
  fctx.globalAlpha = 1;
}

function loop() {
  updateConfetti();
  updateFireworks();
  requestAnimationFrame(loop);
}
loop();

/* ============================================================
   AMBIENT BALLOONS
   ============================================================ */
function spawnAmbientBalloons() {
  const wrap = $('#ambient-balloons');
  for (let i = 0; i < CONFIG.ambientBalloons.count; i++) {
    const b = document.createElement('div');
    b.className = 'amb-balloon';
    b.style.left = `${rand(0, 100)}%`;
    b.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), ${CONFIG.ambientBalloons.colors[i % CONFIG.ambientBalloons.colors.length]})`;
    b.style.animationDuration = `${rand(18, 32)}s`;
    b.style.animationDelay = `${rand(0, 20)}s`;
    b.style.setProperty('--drift', `${rand(-80, 80)}px`);
    wrap.appendChild(b);
  }
}
spawnAmbientBalloons();

/* ============================================================
   JOURNEY — scroll driven
   ============================================================ */
const journeyEl = $('#journey');
const journeyLineEl = $('#journey-line');
const journeySubEl = $('#journey-sub');
const journeyPathLine = $('#journey-path-line');
const journeySpark = $('#journey-spark');
const journeyOrbs = $('#journey-orbs');
for (let i = 0; i < 5; i++) {
  const o = document.createElement('div');
  o.className = 'journey-orb';
  o.style.width = o.style.height = `${rand(80, 200)}px`;
  o.style.left = `${rand(0, 90)}%`;
  o.style.top = `${rand(10, 80)}%`;
  o.style.background = CONFIG.fireworks.colors[i % CONFIG.fireworks.colors.length];
  o.style.opacity = '0.25';
  o.style.animationDelay = `${-rand(0, 10)}s`;
  journeyOrbs.appendChild(o);
}

window.addEventListener('scroll', () => {
  const rect = journeyEl.getBoundingClientRect();
  const total = journeyEl.offsetHeight - window.innerHeight;
  const progress = clamp(-rect.top / total, 0, 1);

  journeyPathLine.style.transform = `scaleX(${progress})`;
  journeySpark.style.left = `${progress * 100}%`;

  const idx = clamp(Math.floor(progress * JOURNEY_LINES.length), 0, JOURNEY_LINES.length - 1);
  if (journeyLineEl.dataset.idx !== String(idx)) {
    journeyLineEl.dataset.idx = String(idx);
    journeyLineEl.style.opacity = '0';
    journeySubEl.style.opacity = '0';
    setTimeout(() => {
      journeyLineEl.textContent = JOURNEY_LINES[idx].line;
      journeySubEl.textContent = JOURNEY_LINES[idx].sub;
      journeyLineEl.style.opacity = '1';
      journeySubEl.style.opacity = '1';
    }, 250);
  }
}, { passive: true });

/* ============================================================
   PROGRESS SECTION
   ============================================================ */
const years = CONFIG.age;
const percent = Math.round((years / CONFIG.lifeExpectancy) * 100);
$('#progress-level').textContent = `LEVEL ${years}`;
$('#progress-age').textContent = `AGE: ${years}`;
$('#progress-years').textContent = years;
$('#progress-xp').textContent = `${(years * 365).toLocaleString()} XP`;
$('#progress-percent').textContent = `${percent}%`;

const progressObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { $('#progress-fill').style.width = `${percent}%`; progressObs.disconnect(); } });
}, { threshold: 0.5 });
progressObs.observe($('#progress'));

/* Reasons deck */
const reasonsCard = $('#reasons-card');
const reasonsText = $('#reasons-text');
const reasonNum = $('#reason-num');
const reasonsCount = $('#reasons-count');
let reasonIdx = 0;
let revealed = 0;
reasonsCard.addEventListener('click', () => {
  reasonsCard.classList.toggle('flipped');
  if (reasonsCard.classList.contains('flipped')) {
    revealed++;
    reasonsCount.textContent = revealed;
  } else {
    setTimeout(() => {
      reasonIdx = (reasonIdx + 1) % REASONS.length;
      reasonsText.textContent = REASONS[reasonIdx];
      reasonNum.textContent = reasonIdx + 1;
    }, 400);
  }
});
reasonsCard.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reasonsCard.click(); } });

/* ============================================================
   GIFT REVEAL
   ============================================================ */
const giftBox = $('#gift-box');
const giftHint = $('#gift-hint');
let giftOpened = false;
function openGift() {
  if (giftOpened) return;
  giftOpened = true;
  giftBox.classList.add('is-open');
  giftHint.style.opacity = '0';

  const sparkles = $('#gift-sparkles');
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    s.style.left = '50%'; s.style.top = '50%';
    s.style.setProperty('--x', `${rand(-150, 150)}px`);
    s.style.setProperty('--y', `${rand(-180, -30)}px`);
    s.style.animationDelay = `${rand(0, 0.4)}s`;
    sparkles.appendChild(s);
  }
  const rect = giftBox.getBoundingClientRect();
  confettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 60);
  launchFirework(window.innerWidth * 0.3, window.innerHeight * 0.35);
  setTimeout(() => launchFirework(window.innerWidth * 0.7, window.innerHeight * 0.4), 350);
}
giftBox.addEventListener('click', openGift);
giftBox.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); } });

/* ============================================================
   WISHES
   ============================================================ */
const wishesContainer = $('#wishes-container');
function renderWish(w, delay = 0) {
  const c = document.createElement('div');
  c.className = 'wish-card';
  c.style.animationDelay = `${delay}s`;
  c.innerHTML = `<p class="wish-card__text">"${w.text}"</p><p class="wish-card__author">— ${w.author}</p>`;
  wishesContainer.appendChild(c);
}
const wishesObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      WISHES.forEach((w, i) => renderWish(w, i * 0.15));
      wishesObs.disconnect();
    }
  });
}, { threshold: 0.3 });
wishesObs.observe($('#wishes'));

$('#wish-submit').addEventListener('click', () => {
  const input = $('#wish-input');
  const val = input.value.trim();
  if (!val) return;
  renderWish({ text: val, author: 'You' });
  input.value = '';
  confettiBurst(window.innerWidth / 2, window.innerHeight - 100, 20);
});
$('#wish-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#wish-submit').click(); });

/* ============================================================
   CEREMONY — blow the candle (mic-based, click fallback)
   ============================================================ */
const days = CONFIG.age * 365;
const daysEl = $('#ceremony-days');
const ceremonyObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      let n = 0;
      const step = Math.max(1, Math.floor(days / 80));
      const iv = setInterval(() => {
        n = Math.min(days, n + step);
        daysEl.textContent = n.toLocaleString();
        if (n >= days) clearInterval(iv);
      }, 25);
      ceremonyObs.disconnect();
    }
  });
}, { threshold: 0.4 });
ceremonyObs.observe($('#ceremony'));

const flame = $('#candle-flame');
let flameOut = false;
function blowFlame() {
  if (flameOut) return;
  flameOut = true;
  flame.classList.add('is-out');
  $('#ceremony-text').textContent = '✨ Wish granted — new chapter unlocked ✨';
  launchFirework(window.innerWidth * 0.5, window.innerHeight * 0.4);
  confettiRain(60);
}
$('#ceremony-candle').addEventListener('click', blowFlame);
$('#ceremony-candle').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowFlame(); } });

// Optional: mic-based blow detection
async function tryMic() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.frequencyBinCount);
    const check = () => {
      analyser.getByteFrequencyData(buf);
      const avg = buf.reduce((a,b)=>a+b,0) / buf.length;
      if (avg > 80) { blowFlame(); stream.getTracks().forEach(t => t.stop()); ctx.close(); return; }
      if (!flameOut) requestAnimationFrame(check);
    };
    check();
  } catch (e) { /* denied — click fallback works */ }
}
const micObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { tryMic(); micObs.disconnect(); } });
}, { threshold: 0.6 });
micObs.observe($('#ceremony'));

/* ============================================================
   LEGEND
   ============================================================ */
$('#legend-name').textContent = CONFIG.name.toUpperCase();
$('#legend-age').textContent = `${CONFIG.age} YEARS`;
$('#legend-date').textContent = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();

$('#export-btn').addEventListener('click', () => {
  const cert = $('#legend-certificate');
  const w = 900, h = 600;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d');
  const grad = c.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#c9a962'); grad.addColorStop(0.5, '#c41e3a'); grad.addColorStop(1, '#c9a962');
  c.fillStyle = grad; c.fillRect(0, 0, w, h);
  c.fillStyle = '#060608'; c.fillRect(20, 20, w - 40, h - 40);
  c.fillStyle = '#c9a962'; c.textAlign = 'center';
  c.font = '18px Montserrat, sans-serif'; c.fillText('ACHIEVEMENT UNLOCKED', w/2, 100);
  c.fillStyle = '#e8d5a3'; c.font = 'bold 70px "Cormorant Garamond", serif';
  c.fillText(CONFIG.name.toUpperCase(), w/2, 220);
  c.fillStyle = '#f5f0e8'; c.font = '22px Montserrat, sans-serif';
  c.fillText(`AGE MILESTONE: ${CONFIG.age} YEARS`, w/2, 320);
  c.fillText(`DATE: ${new Date().toLocaleDateString().toUpperCase()}`, w/2, 360);
  c.fillStyle = '#c9a962'; c.font = '16px Montserrat, sans-serif';
  c.fillText('★ LEVEL UP ACHIEVED ★', w/2, 460);
  c.font = 'italic 18px "Cormorant Garamond", serif'; c.fillStyle = '#e8d5a3';
  c.fillText('Some grow older. Legends level up.', w/2, 520);

  const a = document.createElement('a');
  a.download = `${CONFIG.name}-legend-certificate.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
});

$('#share-btn').addEventListener('click', async () => {
  const shareData = {
    title: `Happy Birthday ${CONFIG.name}!`,
    text: `${CONFIG.name} just leveled up to ${CONFIG.age}. Send them a wish.`,
    url: location.href,
  };
  try {
    if (navigator.share) await navigator.share(shareData);
    else { await navigator.clipboard.writeText(location.href); alert('Link copied to clipboard!'); }
  } catch (e) { /* cancelled */ }
});

/* ============================================================
   FINALE — auto celebrate
   ============================================================ */
const finaleObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      confettiRain(CONFIG.confetti.heroRain);
      const w = window.innerWidth, h = window.innerHeight;
      launchFirework(w * 0.25, h * 0.3);
      setTimeout(() => launchFirework(w * 0.75, h * 0.35), 400);
      setTimeout(() => launchFirework(w * 0.5, h * 0.25), 800);
      setTimeout(() => launchFirework(w * 0.15, h * 0.5), 1300);
      setTimeout(() => launchFirework(w * 0.85, h * 0.45), 1700);

      const wrap = $('#finale-balloons');
      for (let i = 0; i < 18; i++) {
        const b = document.createElement('div');
        b.className = 'balloon';
        b.style.left = `${rand(0, 100)}%`;
        b.style.background = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5), ${CONFIG.ambientBalloons.colors[i % CONFIG.ambientBalloons.colors.length]})`;
        b.style.animationDuration = `${rand(8, 14)}s`;
        b.style.animationDelay = `${rand(0, 3)}s`;
        b.style.setProperty('--drift', `${rand(-100, 100)}px`);
        wrap.appendChild(b);
      }
      finaleObs.disconnect();
    }
  });
}, { threshold: 0.4 });
finaleObs.observe($('#finale'));

$('#celebrate-again').addEventListener('click', () => {
  document.getElementById('hero').scrollIntoView({ behavior: 'smooth' });
});
