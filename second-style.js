// second-style.js - paddle & ball demo: same lively momentum but slower overall
const canvas = document.getElementById('extraCanvas');
const ctx = canvas.getContext('2d');
const hitsEl = document.getElementById('hits');
const backBtn = document.getElementById('backBtn');

let width = canvas.width;
let height = canvas.height;

let paddle = { w:100, h:12, x: (width-100)/2, y: height-24, speed:8 };

// Keep baseSpeed similar to prior lively version; apply a slowFactor to reduce overall speed
let baseSpeed = 4;
const slowFactor = 0.62; // lower = slower; ~0.6 keeps bouncy feel but slower
let ball = { x: width/2, y: height/2, r:10, dx:0, dy:0, speed: baseSpeed * slowFactor };

let hits = 0;
let left = false, right = false;
let ready = true;
let autoStartTimer = null;

function resetBall(pause = true) {
  ball.x = width / 2;
  ball.y = height / 2;
  ball.dx = 0;
  ball.dy = 0;
  hits = 0;
  hitsEl.textContent = hits;
  ready = pause;
  if (autoStartTimer) { clearTimeout(autoStartTimer); autoStartTimer = null; }
  if (pause) {
    autoStartTimer = setTimeout(() => { launchBall(); autoStartTimer = null; }, 1200);
  } else {
    launchBall();
  }
}

function launchBall() {
  const dir = Math.random() > 0.5 ? 1 : -1;
  // use same momentum-style distribution as before but scaled down by slowFactor
  ball.speed = baseSpeed * slowFactor;
  ball.dx = dir * (ball.speed + Math.random() * 1.2);
  ball.dy = ball.speed * (0.9 + Math.random() * 0.4); // lively vertical component, scaled
  ready = false;
}

function draw() {
  ctx.clearRect(0,0,width,height);
  let g = ctx.createLinearGradient(0,0,0,height);
  g.addColorStop(0,'#fff7ed'); g.addColorStop(1,'#e9f5ff');
  ctx.fillStyle = g; ctx.fillRect(0,0,width,height);

  ctx.fillStyle = '#264653';
  ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);

  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2); ctx.fillStyle = '#ff6b6b'; ctx.fill();

  ctx.fillStyle = '#012a4a'; ctx.font = '14px system-ui, Arial';
  ctx.fillText('Hits: ' + hits, 12, 22);
  if (ready) {
    ctx.fillStyle = 'rgba(1,42,74,0.9)';
    ctx.font = '16px system-ui, Arial';
    ctx.fillText('Ready - press Space or wait', width/2 - 80, height/2 - 20);
  }
}

function update() {
  // move paddle
  if (left) paddle.x -= paddle.speed;
  if (right) paddle.x += paddle.speed;
  paddle.x = Math.max(0, Math.min(width - paddle.w, paddle.x));

  if (!ready) {
    // move ball using momentum-only approach (no added gravity), but clamp speeds
    ball.x += ball.dx;
    ball.y += ball.dy;

    // clamp maximum vertical speed so falls don't get too fast
    const maxDy = Math.max(6 * slowFactor, baseSpeed * 3 * slowFactor);
    if (ball.dy > maxDy) ball.dy = maxDy;
    if (ball.dy < -maxDy) ball.dy = -maxDy;

    // wall collisions (reflect)
    if (ball.x < ball.r) { ball.x = ball.r; ball.dx *= -1; }
    if (ball.x > width - ball.r) { ball.x = width - ball.r; ball.dx *= -1; }
    if (ball.y < ball.r) { ball.y = ball.r; ball.dy *= -1; }

    // paddle collision detection and response (preserve lively bounce but scaled)
    if (ball.y + ball.r >= paddle.y && ball.x >= paddle.x && ball.x <= paddle.x + paddle.w && ball.dy > 0) {
      // reverse vertical velocity and damp slightly to simulate energy loss (keeps bounce)
      ball.dy *= -0.92; // keep jumpy bounce feel (close to -0.9), adjust if desired
      // horizontal deflection based on hit position
      let hitPos = (ball.x - (paddle.x + paddle.w/2)) / (paddle.w/2);
      ball.dx += hitPos * 1.6;
      // clamp horizontal velocity so it doesn't explode
      const maxDx = 7 * slowFactor;
      if (ball.dx > maxDx) ball.dx = maxDx;
      if (ball.dx < -maxDx) ball.dx = -maxDx;
      hits++;
      hitsEl.textContent = hits;
    }

    // bottom: lose and reset ball (pause at center)
    if (ball.y - ball.r > height) {
      resetBall(true);
    }
  } else {
    // keep ball centered while ready
    ball.x = width / 2;
    ball.y = height / 2;
  }

  draw();
  requestAnimationFrame(update);
}

// keyboard controls
window.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') left = true;
  if (e.key === 'ArrowRight' || e.key === 'd') right = true;
  if (e.key === ' ' || e.key === 'Spacebar') {
    if (ready) {
      if (autoStartTimer) { clearTimeout(autoStartTimer); autoStartTimer = null; }
      launchBall();
    }
  }
});
window.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a') left = false;
  if (e.key === 'ArrowRight' || e.key === 'd') right = false;
});

// touch support: tap when ready launches immediately; otherwise control paddle halves
canvas.addEventListener('touchstart', (ev) => {
  ev.preventDefault();
  const x = ev.touches[0].clientX - canvas.getBoundingClientRect().left;
  if (ready) {
    if (autoStartTimer) { clearTimeout(autoStartTimer); autoStartTimer = null; }
    launchBall();
    return;
  }
  if (x < canvas.clientWidth / 2) left = true; else right = true;
});
canvas.addEventListener('touchend', (ev) => { left = false; right = false; });

// return button
backBtn.addEventListener('click', () => { window.location.href = 'index.html'; });

// handle high DPI scaling and resizing
function resize() {
  const ratio = window.devicePixelRatio || 1;
  const styleW = canvas.parentElement.clientWidth;
  const targetW = Math.min(styleW, 640);
  const aspect = canvas.width / canvas.height;
  const targetH = Math.round(targetW / aspect);
  canvas.style.width = targetW + 'px';
  canvas.style.height = targetH + 'px';
  canvas.width = Math.round(targetW * ratio);
  canvas.height = Math.round(targetH * ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  width = canvas.width / ratio;
  height = canvas.height / ratio;
  paddle.y = height - 24;
  if (ready) { ball.x = width/2; ball.y = height/2; }
}
window.addEventListener('resize', resize);
resize();

// start paused at center with scaled speeds
resetBall(true);
requestAnimationFrame(update);
