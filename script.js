// Simple Stick Hero-lite adapted for assignment (corrected stick math)
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let cw = canvas.width;
let ch = canvas.height;

let scoreEl = document.getElementById('score');
let restartBtn = document.getElementById('restartBtn');

let game = null;

function resetGame() {
  game = {
    platforms: [{x:40, width:80}, {x:220, width:70}],
    heroX: 40 + 80 - 14,
    heroY: ch - 40,
    stick: {x:0, length:0, angle:0, growing:false},
    mode: 'idle', // idle, growing, rotating, walking, falling
    speed: 6,
    score: 0
  };
  scoreEl.textContent = game.score;
  draw();
}

function drawBase() {
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(0, ch-40, cw, 40);
}

function drawPlatforms() {
  for (let p of game.platforms) {
    ctx.fillStyle = '#264653';
    ctx.fillRect(p.x, ch-40-p.width*0.1, p.width, 40 + p.width*0.1);
  }
}

function drawHero() {
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(game.heroX-10, game.heroY-28, 14, 28);
  ctx.beginPath();
  ctx.arc(game.heroX-3, game.heroY-34, 8, 0, Math.PI*2);
  ctx.fillStyle = '#f77f00';
  ctx.fill();
}

function drawStick() {
  if (game.stick.length <= 0 && game.mode === 'idle') return;
  ctx.save();
  ctx.translate(game.stick.x, game.heroY-28);
  ctx.rotate(game.stick.angle);
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, 4, -game.stick.length);
  ctx.restore();
}

function legibleText() {
  ctx.fillStyle = '#012a4a';
  ctx.font = 'bold 16px system-ui, Arial';
  ctx.fillText('Score: ' + game.score, 12, 24);
}

function draw() {
  // clear
  ctx.clearRect(0,0,cw,ch);
  // background sky
  let grad = ctx.createLinearGradient(0,0,0,ch);
  grad.addColorStop(0,'#bde0fe');
  grad.addColorStop(1,'#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,cw,ch);

  drawBase();
  drawPlatforms();
  drawHero();
  drawStick();
  legibleText();
}

function update() {
  if (!game) return;
  // stick growing
  if (game.stick.growing) {
    game.stick.length += 4;
  } else if (game.mode === 'rotating') {
    if (game.stick.angle < Math.PI/2) {
      game.stick.angle += 0.09;
    } else {
      // compute stick end X using sin (horizontal projection after rotation)
      let endX = game.stick.x + Math.sin(game.stick.angle) * game.stick.length;
      let landed = false;
      for (let p of game.platforms.slice(1)) {
        if (endX >= p.x && endX <= p.x + p.width) landed = true;
      }
      if (landed) {
        game.mode = 'walking';
      } else {
        game.mode = 'falling';
      }
    }
  } else if (game.mode === 'walking') {
    // target uses sin as well
    let target = game.stick.x + Math.sin(game.stick.angle) * game.stick.length;
    if (game.heroX < target - 6) {
      game.heroX += 4;
    } else {
      // reached, score and shift scene
      game.score += 1;
      scoreEl.textContent = game.score;
      // shift platforms left a bit to simulate progression
      let shift = Math.min(140, Math.max(60, Math.floor(Math.random()*100)));
      for (let p of game.platforms) p.x -= shift / 3;
      // add a new platform
      let last = game.platforms[game.platforms.length-1];
      let gap = 80 + Math.floor(Math.random()*120);
      let width = 60 + Math.floor(Math.random()*80);
      game.platforms.push({x:last.x + gap, width:width});
      // reset hero to base platform
      game.heroX = game.platforms[0].x + game.platforms[0].width - 14;
      // reset stick
      game.stick = {x:0,length:0,angle:0,growing:false};
      game.mode = 'idle';
      while (game.platforms.length > 4) game.platforms.shift();
    }
  } else if (game.mode === 'falling') {
    game.heroY += 10;
    if (game.heroY > ch + 50) {
      setTimeout(resetGame, 700);
    }
  }
  draw();
  requestAnimationFrame(update);
}

// events
canvas.addEventListener('pointerdown', (e) => {
  if (!game || game.mode !== 'idle') return;
  game.stick.growing = true;
  game.stick.x = game.heroX + 7; // stick starts near hero's right side
  game.mode = 'growing';
});

canvas.addEventListener('pointerup', (e) => {
  if (!game) return;
  if (game.stick.growing) {
    game.stick.growing = false;
    game.mode = 'rotating';
  }
});

restartBtn.addEventListener('click', (e) => {
  resetGame();
});

// responsiveness: adjust canvas internal size using devicePixelRatio
function resizeCanvas() {
  const container = canvas.parentElement;
  const styleW = container.clientWidth;
  const targetW = Math.min(styleW, 640);
  const aspect = 600/360;
  const targetH = Math.round(targetW / aspect);
  canvas.style.width = targetW + 'px';
  canvas.style.height = targetH + 'px';

  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(targetW * ratio);
  canvas.height = Math.round(targetH * ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  cw = canvas.width/ratio;
  ch = canvas.height/ratio;
  // update heroY to reflect new canvas height baseline
  if (game) game.heroY = ch - 40;
  draw();
}

window.addEventListener('resize', resizeCanvas);

// init
resetGame();
resizeCanvas();
requestAnimationFrame(update);
