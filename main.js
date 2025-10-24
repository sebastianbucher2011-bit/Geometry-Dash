// Mini Geometry Dash - Einfacher Prototyp
// Keine externen Assets, alles in Canvas
// Controls: Klick oder Leertaste für Sprung

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const W = canvas.width;
const H = canvas.height;

let running = false;
let gameOver = false;
let score = 0;
let speed = 3; // Weltgeschwindigkeit

const gravity = 0.9;
const jumpForce = -12;

// Spieler als Quadrat
const player = {
  x: 80,
  y: H - 60,
  w: 36,
  h: 36,
  vy: 0,
  onGround: true,
  color: '#ffcc00'
};

// Hindernisse (Spikes/Blöcke)
let obstacles = [];

// einfache Level-Definition (Abstände)
let levelTimer = 0;

// UI Elemente
const scoreEl = document.getElementById('score');
const msgEl = document.getElementById('message');
const restartBtn = document.getElementById('restart');

function reset() {
  running = false;
  gameOver = false;
  score = 0;
  speed = 3;
  player.y = H - 60;
  player.vy = 0;
  player.onGround = true;
  obstacles = [];
  levelTimer = 0;
  msgEl.textContent = 'Klicke oder drücke Leertaste zum Starten';
  restartBtn.style.display = 'none';
  updateUI();
}

function start() {
  if (!running) {
    running = true;
    msgEl.textContent = 'Viel Spaß!';
    requestAnimationFrame(loop);
  }
}

function addObstacle(type = 'block') {
  // zufällige Höhe/Größe
  const h = type === 'spike' ? 30 : (30 + Math.random()*30);
  const w = type === 'spike' ? 24 : (24 + Math.random()*30);
  obstacles.push({
    x: W + 20,
    y: H - h - 20,
    w, h,
    type,
    color: '#e11d48'
  });
}

function updateUI() {
  scoreEl.textContent = `Score: ${Math.floor(score)}`;
}

function collide(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y;
}

function loop() {
  // Game tick
  ctx.clearRect(0,0,W,H);
  // Boden
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, H - 20, W, 20);

  if (running && !gameOver) {
    // Hintergrund simple parallax (Streifen)
    for (let i=0;i<6;i++){
      ctx.fillStyle = `rgba(255,255,255,${0.02 + i*0.01})`;
      ctx.fillRect((i*120 - (score*0.4) % 120), 40 + i*20, 120, 2);
    }

    // Player physics
    player.vy += gravity * 0.6; // weiches Gravity
    player.y += player.vy;
    if (player.y + player.h >= H - 20) {
      player.y = H - 20 - player.h;
      player.vy = 0;
      player.onGround = true;
    } else {
      player.onGround = false;
    }

    // Spawn obstacles
    levelTimer += 1;
    if (levelTimer > 80 + Math.random()*80) {
      levelTimer = 0;
      // Mischt Typen
      addObstacle(Math.random() > 0.75 ? 'spike' : 'block');
    }

    // Move obstacles and check collision
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed;
      // draw
      if (ob.type === 'spike') {
        // Dreieck (Spike)
        ctx.fillStyle = ob.color;
        ctx.beginPath();
        ctx.moveTo(ob.x, ob.y + ob.h);
        ctx.lineTo(ob.x + ob.w/2, ob.y);
        ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = ob.color;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      }

      if (collide(player, ob)) {
        gameOver = true;
        running = false;
        msgEl.textContent = 'Game Over — Neustarten!';
        restartBtn.style.display = 'inline-block';
      }

      if (ob.x + ob.w < -50) obstacles.splice(i,1);
    }

    // Increase difficulty slowly
    speed += 0.0008;
    score += 0.1 + speed*0.02;
    updateUI();
  }

  // draw player
  ctx.fillStyle = player.color;
  // simple rotation while jumping
  ctx.save();
  ctx.translate(player.x + player.w/2, player.y + player.h/2);
  if (!player.onGround) ctx.rotate(Math.sin(score*0.05) * 0.12);
  ctx.fillRect(-player.w/2, -player.h/2, player.w, player.h);
  ctx.restore();

  // HUD / outline
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.strokeRect(0.5,0.5,W-1,H-1);

  if (!gameOver && !running) {
    // Pulsing prompt
    ctx.fillStyle = `rgba(255,255,255,${0.06 + 0.04*Math.sin(Date.now()/300)})`;
    ctx.fillRect(60, 40, 140, 30);
  }

  if (!gameOver && running) {
    requestAnimationFrame(loop);
  }
}

// Input
function jump() {
  if (gameOver) return;
  if (!running) {
    start();
  }
  if (player.onGround) {
    player.vy = jumpForce;
    player.onGround = false;
  } else {
    // optional: double jump?
  }
}

window.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    jump();
  }
  if (e.code === 'KeyR') {
    reset();
  }
});

window.addEventListener('pointerdown', e => {
  jump();
});

// restart button
restartBtn.addEventListener('click', () => {
  reset();
});

reset(); // initial state
