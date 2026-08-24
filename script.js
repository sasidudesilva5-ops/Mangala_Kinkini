const CONFIG = {
  date: '2026-12-12T09:00:00',
  whatsapp: '94725672086',
  tiktok: 'chutte30'
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

function initLinks() {
  $('#waLink').href = `https://wa.me/${CONFIG.whatsapp}`;
  $('#ttLink').href = `https://www.tiktok.com/@${CONFIG.tiktok}/live`;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function setupCountdown() {
  const target = new Date(CONFIG.date).getTime();
  const dEl = $('#cd-d'), hEl = $('#cd-h'), mEl = $('#cd-m'), sEl = $('#cd-s');
  const head = $('#cdHeading');

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      dEl.textContent = '00';
      hEl.textContent = '00';
      mEl.textContent = '00';
      sEl.textContent = '00';
      head.textContent = 'මංගල දිනය පැමිණ ඇත!';
      clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    dEl.textContent = String(Math.floor(s / 86400));
    hEl.textContent = pad(Math.floor((s % 86400) / 3600));
    mEl.textContent = pad(Math.floor((s % 3600) / 60));
    sEl.textContent = pad(s % 60);
  }

  const timer = setInterval(tick, 1000);
  tick();
}

const canvas = $('#fx');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1;
const particles = [];
const PETAL_COLORS = ['rgba(255,215,230,', 'rgba(255,233,199,', 'rgba(249,198,208,', 'rgba(252,227,176,'];
const CONFETTI_COLORS = ['#f6d47c', '#ff8fb2', '#5ce1e6', '#fff7e0', '#c9962e'];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function spawnPetal() {
  particles.push({
    type: 'petal',
    x: rand(-40, W + 40),
    y: -30,
    s: rand(6, 14),
    angle: rand(0, Math.PI * 2),
    spin: rand(-0.03, 0.03),
    vy: rand(0.5, 1.4),
    vx: rand(-0.3, 0.3),
    sway: rand(0.6, 1.6),
    phase: rand(0, Math.PI * 2),
    color: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0],
    alpha: rand(0.35, 0.8)
  });
}

function spawnSpark() {
  particles.push({
    type: 'spark',
    x: rand(0, W),
    y: H + 10,
    s: rand(0.8, 2.2),
    vy: rand(-0.9, -0.3),
    vx: rand(-0.2, 0.2),
    phase: rand(0, Math.PI * 2),
    twinkle: rand(0.02, 0.06),
    color: Math.random() < 0.7 ? '246,212,124' : '255,143,178',
    alpha: rand(0.4, 0.9)
  });
}

function burst(n) {
  const cx = W / 2, cy = H * 0.62;
  for (let i = 0; i < n; i++) {
    const ang = rand(-Math.PI * 0.9, -Math.PI * 0.1);
    const speed = rand(4, 13);
    particles.push({
      type: 'confetti',
      x: cx + rand(-60, 60),
      y: cy,
      s: rand(5, 10),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.25, 0.25),
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      g: rand(0.12, 0.22),
      life: rand(70, 130),
      age: 0,
      color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0]
    });
  }
}

function drawPetal(p) {
  p.phase += 0.012;
  p.angle += p.spin;
  p.x += p.vx + Math.sin(p.phase) * p.sway * 0.4;
  p.y += p.vy;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.scale(1, 0.55 + Math.abs(Math.sin(p.phase)) * 0.45);
  ctx.fillStyle = p.color + p.alpha + ')';
  ctx.beginPath();
  ctx.moveTo(0, -p.s);
  ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.5, p.s * 0.7, p.s * 0.8, 0, p.s);
  ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.8, -p.s * 0.9, -p.s * 0.5, 0, -p.s);
  ctx.fill();
  ctx.restore();
}

function drawSpark(p) {
  p.phase += p.twinkle;
  p.x += p.vx;
  p.y += p.vy;
  const a = p.alpha * (0.4 + Math.abs(Math.sin(p.phase)) * 0.6);
  ctx.save();
  ctx.shadowBlur = 8;
  ctx.shadowColor = `rgba(${p.color},${a})`;
  ctx.fillStyle = `rgba(${p.color},${a})`;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawConfetti(p) {
  p.age++;
  p.x += p.vx;
  p.y += p.vy;
  p.vy += p.g;
  p.vx *= 0.985;
  p.angle += p.spin;
  const fade = Math.max(0, 1 - p.age / p.life);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.globalAlpha = fade;
  ctx.fillStyle = p.color;
  ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
  ctx.restore();
}

let last = performance.now();
function loop(now) {
  const t = (now - last) / 16.67;
  last = now;
  ctx.clearRect(0, 0, W, H);

  if (particles.filter(p => p.type === 'petal').length < 24 && Math.random() < 0.08) spawnPetal();
  if (particles.filter(p => p.type === 'spark').length < 40 && Math.random() < 0.15) spawnSpark();

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type === 'petal') { drawPetal(p); if (p.y > H + 40) particles.splice(i, 1); }
    else if (p.type === 'spark') { drawSpark(p); if (p.y < -20) particles.splice(i, 1); }
    else { drawConfetti(p); if (p.age >= p.life || p.y > H + 40) particles.splice(i, 1); }
  }
  requestAnimationFrame(loop);
}

function setupCanvas() {
  resize();
  window.addEventListener('resize', resize);
  if (!reducedMotion) requestAnimationFrame(loop);
}

function setupTilt() {
  if (reducedMotion || !window.matchMedia('(pointer:fine)').matches) return;
  const card = $('#card');
  const stage = $('.stage');

  stage.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const rx = Math.max(-8, Math.min(8, -dy * 6));
    const ry = Math.max(-8, Math.min(8, dx * 6));
    card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  });

  stage.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

let audioCtx = null;
function playChime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const master = audioCtx.createGain();
    master.gain.value = 0.22;
    master.connect(audioCtx.destination);
    [1318.51, 987.77].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t0 = audioCtx.currentTime + i * 0.06;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(1, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + 1.7);
    });
  } catch (e) {}
}

function setupBell() {
  const bell = $('#bellBtn');
  bell.addEventListener('click', () => {
    playChime();
    bell.classList.remove('swing');
    void bell.offsetWidth;
    bell.classList.add('swing');
    burst(60);
  });
}

function setupParallax() {
  if (reducedMotion || !window.matchMedia('(pointer:fine)').matches) return;
  const g1 = $('.g1'), g2 = $('.g2'), g3 = $('.g3');
  window.addEventListener('mousemove', e => {
    const nx = e.clientX / W - 0.5;
    const ny = e.clientY / H - 0.5;
    g1.style.translate = `${nx * 34}px ${ny * 26}px`;
    g2.style.translate = `${nx * -28}px ${ny * -20}px`;
    g3.style.translate = `${nx * 18}px ${ny * -14}px`;
  });
}

function hidePreloader() {
  const pre = $('#preloader');
  if (pre.classList.contains('done')) return;
  pre.classList.add('done');
  document.body.classList.add('ready');
  if (!reducedMotion) setTimeout(() => burst(150), 500);
  setTimeout(() => pre.remove(), 800);
}

initLinks();
setupCountdown();
setupCanvas();
setupTilt();
setupBell();
setupParallax();

window.addEventListener('load', () => setTimeout(hidePreloader, 700));
setTimeout(hidePreloader, 2800);
