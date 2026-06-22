const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const keys = {};

const state = {
  score: 0,
  lives: 3,
  gameOver: false,
  gameWon: false,
};

const hero = {
  x: 50,
  y: 210,
  width: 36,
  height: 36,
  speed: 220,
  color: '#6fcf97',
};

const coin = {
  x: 520,
  y: 220,
  radius: 12,
  collected: false,
};

const enemies = [
  { x: 180, y: 80, radius: 18, speed: 100, dir: 1, color: '#ff7f7f' },
  { x: 320, y: 340, radius: 18, speed: 120, dir: -1, color: '#ffb66a' },
];

const platform = {
  x: 130,
  y: 260,
  width: 100,
  height: 14,
  color: '#7c90ff',
};

let lastTime = 0;

function resetGame() {
  state.score = 0;
  state.lives = 3;
  state.gameOver = false;
  state.gameWon = false;
  hero.x = 50;
  hero.y = 210;
  coin.x = 520;
  coin.y = 220;
  coin.collected = false;
  enemies[0].x = 180;
  enemies[0].y = 80;
  enemies[0].dir = 1;
  enemies[1].x = 320;
  enemies[1].y = 340;
  enemies[1].dir = -1;
  updateUI();
}

function updateUI() {
  scoreEl.textContent = state.score;
  livesEl.textContent = state.lives;
}

function handleInput(delta) {
  if (state.gameOver || state.gameWon) return;
  const moveDistance = hero.speed * delta;
  if (keys.ArrowLeft || keys.a) hero.x -= moveDistance;
  if (keys.ArrowRight || keys.d) hero.x += moveDistance;
  if (keys.ArrowUp || keys.w) hero.y -= moveDistance;
  if (keys.ArrowDown || keys.s) hero.y += moveDistance;
  hero.x = Math.max(0, Math.min(canvas.width - hero.width, hero.x));
  hero.y = Math.max(0, Math.min(canvas.height - hero.height, hero.y));
}

function updateEnemies(delta) {
  enemies.forEach(enemy => {
    enemy.y += enemy.speed * delta * enemy.dir;
    if (enemy.y <= 40 || enemy.y >= canvas.height - 40) {
      enemy.dir *= -1;
    }
  });
}

function rectCircleCollision(rect, circle) {
  const dx = Math.abs(circle.x - (rect.x + rect.width / 2));
  const dy = Math.abs(circle.y - (rect.y + rect.height / 2));
  if (dx > rect.width / 2 + circle.radius) return false;
  if (dy > rect.height / 2 + circle.radius) return false;
  if (dx <= rect.width / 2) return true;
  if (dy <= rect.height / 2) return true;
  const cornerDist = (dx - rect.width / 2) ** 2 + (dy - rect.height / 2) ** 2;
  return cornerDist <= circle.radius ** 2;
}

function updateGame(delta) {
  if (state.gameOver || state.gameWon) return;
  handleInput(delta);
  updateEnemies(delta);
  if (!coin.collected) {
    const heroRect = { x: hero.x, y: hero.y, width: hero.width, height: hero.height };
    const coinCircle = { x: coin.x, y: coin.y, radius: coin.radius };
    if (rectCircleCollision(heroRect, coinCircle)) {
      coin.collected = true;
      state.score += 100;
      state.gameWon = true;
      updateUI();
    }
  }
  enemies.forEach(enemy => {
    if (rectCircleCollision(hero, enemy)) {
      state.lives -= 1;
      if (state.lives <= 0) {
        state.lives = 0;
        state.gameOver = true;
      } else {
        hero.x = 50;
        hero.y = 210;
      }
      updateUI();
    }
  });
}

function drawScene() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#14213d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = platform.color;
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
  ctx.fillStyle = hero.color;
  ctx.fillRect(hero.x, hero.y, hero.width, hero.height);
  if (!coin.collected) {
    ctx.fillStyle = '#ffdd57';
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  enemies.forEach(enemy => {
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px Arial';
  ctx.fillText('Collect the gold coin!', 14, 28);
  if (state.gameOver || state.gameWon) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = state.gameWon ? '#7af17b' : '#ff6b6b';
    ctx.font = '36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(state.gameWon ? 'You Win!' : 'Game Over', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '18px Arial';
    ctx.fillText('Press R to restart', canvas.width / 2, canvas.height / 2 + 28);
    ctx.textAlign = 'start';
  }
}

function gameLoop(timestamp) {
  const delta = Math.min((timestamp - lastTime) / 1000, 1 / 30);
  lastTime = timestamp;
  updateGame(delta);
  drawScene();
  requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (event) => {
  keys[event.key] = true;
  if (event.key.toLowerCase() === 'r') {
    resetGame();
  }
});

window.addEventListener('keyup', (event) => {
  keys[event.key] = false;
});

resetGame();
requestAnimationFrame((time) => {
  lastTime = time;
  gameLoop(time);
});
