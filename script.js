/* ============================================================
   script.js — Feliz Cumpleaños Luisa
   Pixel art engine + scene manager + interactions
   ============================================================ */

'use strict';

// ── COLOUR PALETTE ───────────────────────────────────────────
// Single-char keys for compact sprite definitions
const P = {
  _: null,
  k: '#1a1040',  // near-black outline (purple tint)
  w: '#f0f0f0',  // white / rice
  r: '#ff4d6d',  // red-pink / tomato
  f: '#ff6b9d',  // main pink / cake frosting
  m: '#ffb3d1',  // light pink / nose
  y: '#ffd93d',  // yellow-gold / flame / noodles
  g: '#6bcb77',  // medium green / broccoli floret
  v: '#2d7a2d',  // dark green / seaweed / broccoli dark
  b: '#87ceeb',  // sky blue / water
  o: '#ff8c42',  // orange / cat fur
  p: '#c084fc',  // purple
  c: '#c17f24',  // amber / ramen broth
  l: '#fde8c8',  // warm cream / cat face / cake layer
  e: '#ffe8d0',  // lighter cream / otter belly
  t: '#20b2aa',  // teal
  n: '#8b5e3c',  // brown / coffee
  s: '#f08080',  // salmon pink / nigiri
  q: '#d0d0d0',  // light grey
  a: '#d4a257',  // caramel / amber
  j: '#4a7c59',  // muted green / stems
  u: '#4fc3f7',  // sky blue (bright)
  h: '#fffacd',  // cream highlight
  d: '#cc2233',  // dark red / tuna
  z: '#ff8c00',  // deep orange / carrot / flame glow
  x: '#4a3000',  // very dark brown
};

// ── SPRITE PARSER ────────────────────────────────────────────
// Converts a multiline string of space-separated colour keys
// into a 2D array of hex strings (null = transparent).
function sp(str) {
  return str.trim().split('\n')
    .map(row => row.trim())
    .filter(row => row.length > 0)
    .map(row => row.split(/\s+/).map(ch => P[ch] ?? null));
}

// ── SPRITE DEFINITIONS ───────────────────────────────────────

const SPRITES = {

  // 8 × 6 — floating heart decoration
  heart: sp(`
    _ k k _ _ k k _
    k f f k k f f k
    k f f f f f f k
    _ k f f f f k _
    _ _ k f f k _ _
    _ _ _ k k _ _ _
  `),

  // 7 × 7 — twinkling star
  star: sp(`
    _ _ _ y _ _ _
    _ _ y y y _ _
    _ y y y y y _
    y y y y y y y
    _ y y y y y _
    _ _ y y y _ _
    _ _ _ y _ _ _
  `),

  // ── CAT (8 × 10) ──────────────────────────────────────────
  // Body colour `l` and nose `m` will be swapped per-instance
  // to produce orange, grey, and dark cats.
  cat: sp(`
    _ k k _ _ k k _
    k l l k k l l k
    k l k l l k l k
    k l l l l l l k
    k l l m l l l k
    _ k l l l l k _
    _ _ k k k k _ _
    _ k l l _ l k _
    k l l k _ k l k
    k k k _ _ _ k k
  `),

  // ── OTTER (9 × 9) ─────────────────────────────────────────
  otter: sp(`
    _ _ k k k k _ _ _
    _ k l l l l k _ _
    k l l k l k l k _
    k l l l m l l k _
    k l l e e e l k _
    _ k l e e e k _ _
    _ _ k l l l k _ _
    _ k _ k _ k _ k _
    k k _ _ _ _ _ k k
  `),

  // ── RAMEN BOWL (14 × 11) ──────────────────────────────────
  ramen: sp(`
    _ _ _ _ _ _ _ _ _ _ _ _ _ _
    _ _ _ k k k k k k k k _ _ _
    _ _ k c c c c c c c c k _ _
    _ _ k c y y c c y y c k _ _
    _ _ k c y c y c y c y k _ _
    _ _ k c c l y l c g c k _ _
    _ _ k c c c c c c c c k _ _
    _ _ _ k k k k k k k k _ _ _
    _ _ _ _ k n n n n k _ _ _ _
    _ _ _ _ _ k k k k _ _ _ _ _
    _ _ _ _ _ _ _ _ _ _ _ _ _ _
  `),

  // ── COFFEE CUP (10 × 10) ──────────────────────────────────
  cup: sp(`
    _ _ k k k k k k _ _
    _ _ k h h h h k _ k
    _ _ k n n n n k k _
    _ _ k n n n n k _ k
    _ _ k n n n n k k _
    _ _ k n n n n k _ _
    _ _ _ k k k k _ _ _
    _ k k k k k k k k _
    k k k k k k k k k k
    _ _ _ _ _ _ _ _ _ _
  `),

  // ── MAKI ROLL cross-section (8 × 8) ───────────────────────
  maki: sp(`
    _ _ k k k k _ _
    _ k v v v v k _
    k v v w w v v k
    k v w w s w w k
    k v w w s w w k
    k v v w w v v k
    _ k v v v v k _
    _ _ k k k k _ _
  `),

  // ── NIGIRI SALMON (9 × 7) ─────────────────────────────────
  nigiri_s: sp(`
    _ k k k k k k k _
    k s s s s s s s k
    k s s s s s s s k
    _ k k k k k k k _
    k w w w w w w w k
    k w w w w w w w k
    _ k k k k k k k _
  `),

  // ── NIGIRI TUNA (9 × 7) ───────────────────────────────────
  nigiri_t: sp(`
    _ k k k k k k k _
    k d d d d d d d k
    k d d d d d d d k
    _ k k k k k k k _
    k w w w w w w w k
    k w w w w w w w k
    _ k k k k k k k _
  `),

  // ── BROCCOLI (8 × 10) ─────────────────────────────────────
  broccoli: sp(`
    _ _ k k _ k k _
    _ k v v k v v k
    k v g v g v g k
    k v g g g g g k
    _ k k k k k k _
    _ _ _ k j k _ _
    _ _ _ k j k _ _
    _ _ _ k j k _ _
    _ _ k j j j k _
    _ k k k k k k _
  `),

  // ── CARROT (7 × 10) ───────────────────────────────────────
  carrot: sp(`
    _ _ g g g _ _
    _ _ _ g _ _ _
    _ _ k z k _ _
    _ k z z z k _
    k z z z z z k
    k z z z z z k
    _ k z z z k _
    _ _ k z k _ _
    _ _ _ k _ _ _
    _ _ _ _ _ _ _
  `),

  // ── TOMATO (8 × 8) ────────────────────────────────────────
  tomato: sp(`
    _ _ _ j j _ _ _
    _ _ k k k k _ _
    _ k r r r r k _
    k r r r r r r k
    k r r r r r r k
    _ k r r r r k _
    _ _ k k k k _ _
    _ _ _ _ _ _ _ _
  `),

  // ── BIRTHDAY CAKE (14 × 20) ───────────────────────────────
  // Candle flames (row 0, cols 3 & 9) are re-drawn every frame
  // by animateCakeFlames() for a flicker effect.
  cake: sp(`
    _ _ _ y _ _ _ _ _ y _ _ _ _
    _ _ _ k _ _ _ _ _ k _ _ _ _
    _ _ _ f _ _ _ _ _ f _ _ _ _
    _ _ _ f _ _ _ _ _ f _ _ _ _
    _ _ _ k _ _ _ _ _ k _ _ _ _
    k k k k k k k k k k k k k k
    k f f f f f f f f f f f f k
    k f f f f f f f f f f f f k
    k k k k k k k k k k k k k k
    k l l l l l l l l l l l l k
    k l l l l l l l l l l l l k
    k l l l l l l l l l l l l k
    k k k k k k k k k k k k k k
    k f f f f f f f f f f f f k
    k f f f f f f f f f f f f k
    k k k k k k k k k k k k k k
    k l l l l l l l l l l l l k
    k l l l l l l l l l l l l k
    k l l l l l l l l l l l l k
    k k k k k k k k k k k k k k
  `),
};

// ── DRAWING HELPERS ──────────────────────────────────────────

function drawSprite(ctx, sprite, x, y, scale) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const color = sprite[row][col];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.floor(x + col * scale),
          Math.floor(y + row * scale),
          scale, scale
        );
      }
    }
  }
}

// Draw a sprite with specific colours swapped (for cat variants)
function drawSpriteColored(ctx, sprite, x, y, scale, map) {
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      let color = sprite[row][col];
      if (color && map[color]) color = map[color];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.floor(x + col * scale),
          Math.floor(y + row * scale),
          scale, scale
        );
      }
    }
  }
}

// Horizontally-flipped draw (for mirroring the second otter)
function drawSpriteFlipped(ctx, sprite, x, y, scale) {
  const w = sprite[0].length;
  for (let row = 0; row < sprite.length; row++) {
    for (let col = 0; col < sprite[row].length; col++) {
      const color = sprite[row][col];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(
          Math.floor(x + (w - 1 - col) * scale),
          Math.floor(y + row * scale),
          scale, scale
        );
      }
    }
  }
}

// ── WEB AUDIO — 8-BIT SOUND EFFECTS ─────────────────────────

let audioCtx = null;
function getAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch(e) {}
  }
  return audioCtx;
}

function beep(freq, dur, type = 'square', vol = 0.08) {
  const ac = getAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch(e) {}
}

function sfxStart()  { beep(784, 0.08); setTimeout(() => beep(1047, 0.12), 90); }
function sfxNext()   { beep(523, 0.07); setTimeout(() => beep(659, 0.1), 80); }
function sfxClick()  { beep(440, 0.06, 'square', 0.06); }
function sfxReveal() {
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => beep(f, 0.1), i * 80)
  );
}
function sfxLetter() {
  [523, 659, 784, 880, 1047].forEach((f, i) =>
    setTimeout(() => beep(f, 0.12), i * 90)
  );
}

// ── SCENE MANAGER ────────────────────────────────────────────

const activeLoops = {};   // sceneId → animation frame id
const initialised = {};   // sceneId → bool (avoid re-init)

function goToScene(targetId) {
  const current = document.querySelector('.scene.active');
  if (current) current.classList.remove('active');

  const target = document.getElementById(targetId);
  target.classList.add('active');

  const sceneKey = target.dataset.scene;
  if (!initialised[sceneKey]) {
    initialised[sceneKey] = true;
    const initFn = SCENE_INITS[sceneKey];
    if (initFn) initFn();
  }
}

// ── STARS BACKGROUND (welcome + finale share this) ───────────

class StarField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    this.raf = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    for (let i = 0; i < 90; i++) this.addStar();
    this.loop();
  }
  resize() {
    this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
  }
  addStar() {
    this.stars.push({
      x:     Math.random() * this.canvas.width,
      y:     Math.random() * this.canvas.height,
      size:  Math.random() < 0.15 ? 3 : Math.random() < 0.4 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.018 + Math.random() * 0.025,
    });
  }
  loop() {
    const { ctx, canvas, stars } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.phase += s.speed;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(s.phase));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
    }
    ctx.globalAlpha = 1;
    this.raf = requestAnimationFrame(() => this.loop());
  }
}

// ── FIREWORKS ────────────────────────────────────────────────

class Fireworks {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.rockets = [];
    this.raf = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.loop();
  }
  resize() {
    this.canvas.width  = this.canvas.offsetWidth  || window.innerWidth;
    this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
  }
  launch() {
    const colors = ['#ff6b9d','#ffd93d','#6bcb77','#c084fc','#4fc3f7','#ff8c42'];
    this.rockets.push({
      x:       40 + Math.random() * (this.canvas.width - 80),
      y:       this.canvas.height,
      targetY: this.canvas.height * 0.15 + Math.random() * this.canvas.height * 0.35,
      color:   colors[Math.floor(Math.random() * colors.length)],
      speed:   5 + Math.random() * 3,
    });
  }
  explode(x, y, color) {
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        alpha: 1,
        size: 3 + Math.random() * 2,
      });
    }
  }
  loop() {
    const { ctx, canvas } = this;
    // Fade trail
    ctx.fillStyle = 'rgba(13,8,32,0.18)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.025) this.launch();

    // Rockets
    this.rockets = this.rockets.filter(r => {
      r.y -= r.speed;
      ctx.fillStyle = r.color;
      ctx.fillRect(Math.floor(r.x), Math.floor(r.y), 3, 3);
      if (r.y <= r.targetY) { this.explode(r.x, r.y, r.color); return false; }
      return true;
    });

    // Particles
    this.particles = this.particles.filter(p => {
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.04;
      p.alpha -= 0.014;
      p.size  *= 0.98;
      if (p.alpha <= 0.02) return false;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(p.size), Math.ceil(p.size));
      return true;
    });
    ctx.globalAlpha = 1;
    this.raf = requestAnimationFrame(() => this.loop());
  }
}

// ── STEAM PARTICLE SYSTEM ────────────────────────────────────

class Steam {
  constructor(ctx, sources) {
    // sources: [{x, y}]
    this.ctx = ctx;
    this.sources = sources;
    this.particles = [];
  }
  update() {
    for (const src of this.sources) {
      if (Math.random() < 0.28) {
        this.particles.push({
          x:     src.x + (Math.random() - 0.5) * 6,
          y:     src.y,
          vx:    (Math.random() - 0.5) * 0.3,
          vy:    -(0.4 + Math.random() * 0.5),
          alpha: 0.75,
          size:  4,
        });
      }
    }
    this.particles = this.particles.filter(p => p.alpha > 0.04);
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy;
      p.alpha -= 0.012;
    }
  }
  draw() {
    for (const p of this.particles) {
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = '#cccccc';
      this.ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    this.ctx.globalAlpha = 1;
  }
}

// ── SPARKLE BURST (on sprite click) ──────────────────────────

function createSparkles(cx, cy) {
  const sparks = [];
  const colors = ['#ffd93d','#ff6b9d','#6bcb77','#c084fc','#4fc3f7'];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const spd = 2 + Math.random() * 2;
    sparks.push({
      x: cx, y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      color: colors[i % colors.length],
      alpha: 1, size: 4,
    });
  }
  return sparks;
}

function updateSparkles(sparks) {
  return sparks.filter(s => {
    s.x += s.vx; s.y += s.vy;
    s.alpha -= 0.045;
    return s.alpha > 0.05;
  });
}

function drawSparkles(ctx, sparks) {
  for (const s of sparks) {
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = s.color;
    ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

// ── SCENE INITIALISERS ───────────────────────────────────────

const SCENE_INITS = {

  // ── WELCOME ─────────────────────────────────────────────
  welcome() {
    const canvas = document.getElementById('stars-canvas');
    new StarField(canvas);

    // Floating hearts on the small welcome canvas
    const wc = document.getElementById('welcome-canvas');
    const ctx = wc.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const heartPositions = [
      { x: 10,  y: 20, scale: 3, phase: 0,    speed: 0.025 },
      { x: 60,  y: 8,  scale: 4, phase: 1.2,  speed: 0.022 },
      { x: 120, y: 22, scale: 3, phase: 2.5,  speed: 0.028 },
      { x: 180, y: 6,  scale: 4, phase: 0.8,  speed: 0.02  },
      { x: 230, y: 18, scale: 3, phase: 3.1,  speed: 0.024 },
    ];
    const starPositions = [
      { x: 40,  y: 30, scale: 2, phase: 0.5,  speed: 0.03  },
      { x: 150, y: 38, scale: 2, phase: 1.8,  speed: 0.027 },
      { x: 255, y: 32, scale: 2, phase: 3.3,  speed: 0.032 },
    ];

    function loopWelcome() {
      ctx.clearRect(0, 0, wc.width, wc.height);
      for (const h of heartPositions) {
        h.phase += h.speed;
        const yOff = Math.sin(h.phase) * 5;
        drawSprite(ctx, SPRITES.heart, h.x, h.y + yOff, h.scale);
      }
      for (const s of starPositions) {
        s.phase += s.speed;
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(s.phase));
        ctx.globalAlpha = alpha;
        drawSprite(ctx, SPRITES.star, s.x, s.y, s.scale);
        ctx.globalAlpha = 1;
      }
      activeLoops.welcome = requestAnimationFrame(loopWelcome);
    }
    loopWelcome();
  },

  // ── RAMEN ───────────────────────────────────────────────
  ramen() {
    const canvas = document.getElementById('ramen-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 5;
    const sw = SPRITES.ramen[0].length * SCALE;
    const sh = SPRITES.ramen.length * SCALE;
    const bx = Math.floor((W - sw) / 2);
    const by = Math.floor((H - sh) / 2) + 10;
    const steam = new Steam(ctx, [
      { x: bx + sw * 0.3, y: by },
      { x: bx + sw * 0.6, y: by },
    ]);
    let sparks = [];
    let tick = 0;

    // Chopsticks (pixel lines above bowl)
    function drawChopsticks() {
      ctx.fillStyle = P.x;
      // Left chopstick
      ctx.fillRect(bx + 14, by - 36, 4, 34);
      ctx.fillRect(bx + 24, by - 32, 4, 30);
      // Resting tips
      ctx.fillStyle = P.l;
      ctx.fillRect(bx + 14, by - 2, 4, 4);
      ctx.fillRect(bx + 24, by - 2, 4, 4);
    }

    function loopRamen() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      // Gentle bowl bob
      const bob = Math.sin(tick * 0.02) * 2;
      steam.update();
      steam.draw();

      drawChopsticks();
      drawSprite(ctx, SPRITES.ramen, bx, by + bob, SCALE);

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.ramen = requestAnimationFrame(loopRamen);
    }
    loopRamen();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('ramen');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (t.clientX - r.left) * (W / r.width),
        (t.clientY - r.top)  * (H / r.height)
      ));
      sfxClick();
      revealMessage('ramen');
    }, { passive: false });
  },

  // ── CAFÉ ────────────────────────────────────────────────
  cafe() {
    const canvas = document.getElementById('cafe-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 7;
    const sw = SPRITES.cup[0].length * SCALE;
    const sh = SPRITES.cup.length * SCALE;
    const bx = Math.floor((W - sw) / 2);
    const by = Math.floor((H - sh) / 2) + 8;
    const steam = new Steam(ctx, [
      { x: bx + sw * 0.25, y: by },
      { x: bx + sw * 0.55, y: by },
    ]);
    let sparks = [];
    let tick = 0;

    // Small decorative coffee beans
    const beans = [
      { x: bx - 28, y: by + 20, r: 0.3 },
      { x: bx + sw + 14, y: by + 30, r: -0.4 },
      { x: bx - 20, y: by + 60, r: 0.6 },
    ];

    function drawBean(beanX, beanY, rot) {
      ctx.save();
      ctx.translate(beanX, beanY);
      ctx.rotate(rot);
      ctx.fillStyle = P.x;
      ctx.fillRect(-6, -4, 12, 8);
      ctx.fillStyle = P.n;
      ctx.fillRect(-4, -3, 8, 6);
      ctx.fillStyle = P.x;
      ctx.fillRect(-1, -3, 2, 6);
      ctx.restore();
    }

    function loopCafe() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      const bob = Math.sin(tick * 0.022) * 2;
      steam.update();
      steam.draw();

      for (const b of beans) drawBean(b.x, b.y + bob * 0.5, b.r);
      drawSprite(ctx, SPRITES.cup, bx, by + bob, SCALE);

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.cafe = requestAnimationFrame(loopCafe);
    }
    loopCafe();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('cafe');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      sfxClick();
      revealMessage('cafe');
    }, { passive: false });
  },

  // ── SUSHI ───────────────────────────────────────────────
  sushi() {
    const canvas = document.getElementById('sushi-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 6;

    // wasabi blob helper (simple pixel shape)
    function drawWasabi(wx, wy) {
      ctx.fillStyle = P.g;
      ctx.fillRect(wx, wy, 12, 8);
      ctx.fillRect(wx + 2, wy - 4, 8, 4);
    }

    // Soy sauce drops
    function drawSoy(sx, sy) {
      ctx.fillStyle = P.x;
      ctx.fillRect(sx, sy, 14, 10);
      ctx.fillStyle = '#6a2200';
      ctx.fillRect(sx + 2, sy + 2, 10, 6);
    }

    const pieces = [
      { sprite: SPRITES.maki,    x: 18,  y: 65, phase: 0   },
      { sprite: SPRITES.nigiri_s,x: 104, y: 72, phase: 1.5 },
      { sprite: SPRITES.nigiri_t,x: 200, y: 72, phase: 3.0 },
    ];
    let sparks = [];
    let tick = 0;

    function loopSushi() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      // Decorative mat (bamboo lines)
      ctx.fillStyle = '#1a1200';
      ctx.fillRect(8, 55, W - 16, SPRITES.maki.length * SCALE + 30);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#2a1e00' : '#1a1200';
        ctx.fillRect(8, 55 + i * 14, W - 16, 14);
      }

      drawWasabi(W - 44, 90);
      drawSoy(8, 115);

      for (const p of pieces) {
        p.phase += 0.018;
        const bob = Math.sin(p.phase) * 3;
        drawSprite(ctx, p.sprite, p.x, p.y + bob, SCALE);
      }

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.sushi = requestAnimationFrame(loopSushi);
    }
    loopSushi();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('sushi');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      sfxClick();
      revealMessage('sushi');
    }, { passive: false });
  },

  // ── VEGGIES ─────────────────────────────────────────────
  veggies() {
    const canvas = document.getElementById('veggies-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 5;

    const items = [
      { sprite: SPRITES.broccoli, x: 20,  y: 50, phase: 0    },
      { sprite: SPRITES.carrot,   x: 122, y: 48, phase: 2.1  },
      { sprite: SPRITES.tomato,   x: 215, y: 60, phase: 1.0  },
    ];
    let sparks = [];
    let tick = 0;

    // Ground strip
    function drawGround() {
      ctx.fillStyle = '#002800';
      ctx.fillRect(0, H - 28, W, 28);
      for (let i = 0; i < W; i += 16) {
        ctx.fillStyle = '#004400';
        ctx.fillRect(i, H - 28, 8, 6);
      }
    }

    function loopVeggies() {
      tick++;
      ctx.clearRect(0, 0, W, H);
      drawGround();

      for (const it of items) {
        it.phase += 0.016;
        const bob = Math.sin(it.phase) * 3;
        drawSprite(ctx, it.sprite, it.x, it.y + bob, SCALE);
      }

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.veggies = requestAnimationFrame(loopVeggies);
    }
    loopVeggies();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('veggies');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      sfxClick();
      revealMessage('veggies');
    }, { passive: false });
  },

  // ── OTTERS ──────────────────────────────────────────────
  otters() {
    const canvas = document.getElementById('otters-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 6;
    const ow = SPRITES.otter[0].length * SCALE;
    const oh = SPRITES.otter.length * SCALE;

    // Left otter at x=18, right otter mirrored near x=190
    const lx = 18, rx = W - 18 - ow;
    const baseY = Math.floor(H / 2) - Math.floor(oh / 2);

    let sparks = [];
    let tick = 0;

    // Simple wave drawing
    function drawWater(t) {
      const waterY = baseY + oh + 8;
      for (let wx = 0; wx < W; wx += 4) {
        const waveH = Math.sin(wx * 0.06 + t * 0.04) * 3 + 1;
        ctx.fillStyle = '#004488';
        ctx.fillRect(wx, waterY, 4, Math.ceil(waveH));
        ctx.fillStyle = '#003366';
        ctx.fillRect(wx, waterY + Math.ceil(waveH), 4, H);
      }
    }

    // Paw connector between the two otters — bob offsets passed in
    function drawConnectedPaws(lBob, rBob) {
      const lPawY = baseY + lBob + oh - SCALE * 1.5;
      const rPawY = baseY + rBob + oh - SCALE * 1.5;
      ctx.fillStyle = P.l;
      // Left paw extended right
      ctx.fillRect(lx + ow,      lPawY, 18, SCALE);
      // Right paw extended left
      ctx.fillRect(rx - 18, rPawY, 18, SCALE);
      // Heart between paws at midpoint height
      const midY = Math.floor((lPawY + rPawY) / 2) - SCALE * 2;
      const hx   = Math.floor(W / 2) - 8;
      drawSprite(ctx, SPRITES.heart, hx, midY, 2);
    }

    function loopOtters() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      drawWater(tick);

      const lBob = Math.sin(tick * 0.025) * 4;
      const rBob = Math.sin(tick * 0.025 + 0.8) * 4;
      drawSprite(ctx, SPRITES.otter, lx, baseY + lBob, SCALE);
      drawSpriteFlipped(ctx, SPRITES.otter, rx, baseY + rBob, SCALE);
      drawConnectedPaws(lBob, rBob);

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.otters = requestAnimationFrame(loopOtters);
    }
    loopOtters();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('otters');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      sfxClick();
      revealMessage('otters');
    }, { passive: false });
  },

  // ── CATS ────────────────────────────────────────────────
  cats() {
    const canvas = document.getElementById('cats-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 5;
    const cw = SPRITES.cat[0].length * SCALE;
    const ch = SPRITES.cat.length * SCALE;

    // Three cats with different colour schemes
    const catDefs = [
      {
        x: 20, phase: 0, speed: 0.022,
        // Orange tabby
        map: { [P.l]: '#ff8c42', [P.m]: '#ff4d6d' },
      },
      {
        x: Math.floor((W - cw) / 2), phase: 1.6, speed: 0.018,
        // White/grey cat (no remap — cream is already close to white)
        map: { [P.l]: '#e8e8e8', [P.m]: '#ffaacc' },
      },
      {
        x: W - 20 - cw, phase: 3.2, speed: 0.02,
        // Dark cat
        map: { [P.l]: '#555588', [P.m]: '#ff88aa' },
      },
    ];

    const baseY = Math.floor(H / 2) - Math.floor(ch / 2) + 8;
    let sparks = [];
    let tick = 0;

    function drawFloor() {
      ctx.fillStyle = '#1a0030';
      ctx.fillRect(0, baseY + ch + 4, W, H);
      for (let i = 0; i < W; i += 20) {
        ctx.fillStyle = '#2a0044';
        ctx.fillRect(i, baseY + ch + 4, 10, 6);
      }
    }

    // Small heart floats above each cat
    function drawCatHearts(t) {
      for (const c of catDefs) {
        const rise = ((t * 0.5 + c.phase * 20) % 50) / 50;
        const heartAlpha = rise < 0.8 ? 1 - rise / 0.8 : 0;
        if (heartAlpha > 0) {
          ctx.globalAlpha = heartAlpha;
          drawSprite(ctx, SPRITES.heart, c.x + cw / 2 - 8, baseY - 30 - rise * 30, 2);
          ctx.globalAlpha = 1;
        }
      }
    }

    function loopCats() {
      tick++;
      ctx.clearRect(0, 0, W, H);
      drawFloor();
      drawCatHearts(tick);

      for (const c of catDefs) {
        c.phase += c.speed;
        const bob = Math.sin(c.phase) * 3;
        drawSpriteColored(ctx, SPRITES.cat, c.x, baseY + bob, SCALE, c.map);
      }

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.cats = requestAnimationFrame(loopCats);
    }
    loopCats();

    canvas.addEventListener('click', e => {
      sfxClick();
      const r = canvas.getBoundingClientRect();
      sparks = sparks.concat(createSparkles(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      ));
      revealMessage('cats');
    });
    canvas.addEventListener('touchend', e => {
      e.preventDefault();
      sfxClick();
      revealMessage('cats');
    }, { passive: false });
  },

  // ── FINALE ──────────────────────────────────────────────
  finale() {
    // Fireworks on bg canvas
    const fwCanvas = document.getElementById('fireworks-canvas');
    new Fireworks(fwCanvas);

    const canvas = document.getElementById('cake-canvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;
    const SCALE = 6;
    const cw = SPRITES.cake[0].length * SCALE;
    const ch = SPRITES.cake.length * SCALE;
    const bx = Math.floor((W - cw) / 2);
    const by = Math.floor((H - ch) / 2) + 6;

    // Candle flame positions in canvas coords
    const flame1 = { x: bx + 3 * SCALE, y: by + 0 * SCALE };
    const flame2 = { x: bx + 9 * SCALE, y: by + 0 * SCALE };

    let sparks = [];
    let tick = 0;
    let revealed = false;

    function drawFlame(fx, fy, t) {
      // Flicker between yellow and orange
      const on = Math.sin(t * 0.35 + fx) > 0;
      ctx.fillStyle = on ? P.y : P.z;
      ctx.fillRect(fx, fy, SCALE, SCALE);
      // Glow halo
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = P.y;
      ctx.fillRect(fx - 2, fy - 2, SCALE + 4, SCALE + 4);
      ctx.globalAlpha = 1;
    }

    function loopCake() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      const bob = revealed ? 0 : Math.sin(tick * 0.025) * 3;
      drawSprite(ctx, SPRITES.cake, bx, by + bob, SCALE);

      // Redraw flames over the static flame pixels
      drawFlame(flame1.x, by + bob, tick);
      drawFlame(flame2.x, by + bob, tick + 8);

      sparks = updateSparkles(sparks);
      drawSparkles(ctx, sparks);

      activeLoops.finale = requestAnimationFrame(loopCake);
    }
    loopCake();

    const cakeCanvas = document.getElementById('cake-canvas');
    function handleCakeClick(cx, cy) {
      sfxLetter();
      sparks = sparks.concat(createSparkles(cx, cy));
      if (!revealed) {
        revealed = true;
        document.getElementById('cake-hint').classList.add('hidden');
        const lw = document.getElementById('letter-wrap');
        lw.classList.remove('hidden');
        // Scroll letter into view smoothly
        setTimeout(() => lw.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
      }
    }

    cakeCanvas.addEventListener('click', e => {
      const r = cakeCanvas.getBoundingClientRect();
      handleCakeClick(
        (e.clientX - r.left) * (W / r.width),
        (e.clientY - r.top)  * (H / r.height)
      );
    });
    cakeCanvas.addEventListener('touchend', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const r = cakeCanvas.getBoundingClientRect();
      handleCakeClick(
        (t.clientX - r.left) * (W / r.width),
        (t.clientY - r.top)  * (H / r.height)
      );
    }, { passive: false });
  },
};

// ── REVEAL MESSAGE HELPER ────────────────────────────────────

function revealMessage(key) {
  const msg = document.getElementById('msg-' + key);
  if (!msg) return;
  if (msg.classList.contains('hidden')) {
    msg.classList.remove('hidden');
    sfxReveal();
  }
}

// ── NAVIGATION ───────────────────────────────────────────────

function wireNavigation() {
  document.getElementById('start-btn').addEventListener('click', () => {
    sfxStart();
    goToScene('scene-ramen');
  });

  document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfxNext();
      goToScene(btn.dataset.next);
    });
  });
}

// ── INIT ─────────────────────────────────────────────────────

function init() {
  wireNavigation();
  // Boot the welcome scene immediately
  SCENE_INITS.welcome();
  initialised.welcome = true;
}

document.addEventListener('DOMContentLoaded', init);
