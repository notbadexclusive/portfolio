'use strict';

const byId = id => document.getElementById(id);
const sky = byId('sky');
const field = byId('wires');
const pause = byId('pause');
const message = byId('message');
const ctx = sky.getContext('2d');
ctx.scale(1.8, 1.8);
let game;
let stars;
let running;
let paused;
let lastTime;
let frame;

function polygon(c, points, color) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function circle(c, x, y, radius, color) {
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

function drawWire(button, index) {
  const c = button.firstChild.getContext('2d');
  const active = game.connected.has(index);
  const mask = game.tiles[index];
  const source = index === Arcade.source;
  const endpoints = [[50, 0], [100, 50], [50, 100], [0, 50]];
  const names = ['вверх', 'вправо', 'вниз', 'влево'];
  const sides = names.filter((name, side) => mask & Arcade.directions[side]);
  button.classList.toggle('active', active);
  button.setAttribute('aria-label', [
    source ? 'Источник' : 'Клетка ' + (index + 1),
    active ? 'подключена' : 'без сигнала', sides.join(', ')
  ].join('. '));
  c.clearRect(0, 0, 100, 100);
  c.beginPath();
  endpoints.forEach(([x, y], side) => {
    if (mask & Arcade.directions[side]) {
      c.moveTo(50, 50);
      c.lineTo(x, y);
    }
  });
  c.lineCap = 'round';
  c.lineWidth = 24;
  c.strokeStyle = active ? '#217e73' : '#17152b';
  c.stroke();
  c.lineWidth = 13;
  c.strokeStyle = active ? '#52ffcf' : '#7e78af';
  c.shadowColor = '#20ffc8';
  c.shadowBlur = active ? 13 : 0;
  c.stroke();
  c.shadowBlur = 0;
  c.lineWidth = 4;
  c.strokeStyle = active ? '#ddfff3' : '#a7a1d4';
  c.stroke();
  if (source || sides.length === 1) {
    circle(c, 50, 50, source ? 31 : 19, active ? '#52ffcf' : '#7e78af');
    circle(c, 50, 50, source ? 26 : 12, active ? '#173b42' : '#252240');
    if (source) {
      polygon(c, [[55, 28], [35, 54], [48, 54], [44, 73], [66, 45], [52, 45]], '#ffdc61');
    } else {
      circle(c, 50, 50, 6, active ? '#eaffe8' : '#a7a1d4');
    }
  }
}

function drawPuzzle() {
  Array.from(field.children).forEach(drawWire);
  byId('progress').textContent = game.connected.size + ' / 25';
  byId('count').textContent = game.moves;
  if (game.result) message.textContent = game.result === 'win' ? 'Все клетки подключены!' : 'Ходы закончились';
}

for (let index = 0; index < 25; index++) {
  const tile = document.createElement('button');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 100;
  tile.append(canvas);
  tile.onclick = () => {
    Arcade.turn(game, index);
    drawPuzzle();
  };
  tile.onkeydown = event => {
    const direction = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(event.key);
    if (direction < 0) return;
    event.preventDefault();
    const next = index + [-5, 1, 5, -1][direction];
    if (direction % 2 && Math.floor(next / 5) !== Math.floor(index / 5)) return;
    field.children[next]?.focus();
  };
  field.append(tile);
}

const backdrop = document.createElement('canvas');
backdrop.width = backdrop.height = 900;
const space = backdrop.getContext('2d');
space.scale(1.8, 1.8);
const nebula = space.createRadialGradient(290, 270, 0, 290, 270, 340);
nebula.addColorStop(0, '#402979');
nebula.addColorStop(1, '#151130');
space.fillStyle = nebula;
space.fillRect(0, 0, 500, 500);
for (let i = 0; i < 170; i++) {
  circle(space, Math.random() * 500, Math.random() * 500, Math.random() * 1.6, '#d7deff90');
}
for (const x of Arcade.lanes) {
  space.fillStyle = '#ffffff14';
  for (let y = 0; y < 500; y += 16) space.fillRect(x, y, 1, 6);
}

function drawStar() {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI * i / 5;
    const r = i % 2 ? 15 : 30;
    return [r * Math.sin(angle), -r * Math.cos(angle)];
  });
  ctx.shadowColor = '#ffac3d';
  ctx.shadowBlur = 24;
  polygon(ctx, points, '#ffcd42');
  ctx.shadowBlur = 0;
  polygon(ctx, [[0, -30], [0, 0], [-28, -9], [-9, -12]], '#fff89b');
  polygon(ctx, [[0, 0], [28, -9], [14, 5], [17, 24]], '#ff943a');
}

function drawRock() {
  ctx.rotate(game.elapsed * 0.7);
  polygon(ctx, [[-27, -14], [-9, -30], [16, -24], [30, -3], [23, 20], [0, 30], [-24, 19]], '#f76485');
  polygon(ctx, [[-27, -14], [-9, -30], [16, -24], [1, -14]], '#ffb595');
  polygon(ctx, [[30, -3], [23, 20], [0, 30], [-24, 19], [10, 14]], '#a03967');
  circle(ctx, -11, 1, 8, '#9b345a');
  circle(ctx, 11, -7, 5, '#9b345a');
  circle(ctx, 6, 11, 4, '#ff9f99');
}

function drawShip() {
  ctx.translate(Arcade.lanes[game.lane], 425);
  const flame = 51 + Math.sin(game.elapsed * 28) * 6;
  polygon(ctx, [[-13, 17], [0, flame], [13, 17]], '#ff805b');
  polygon(ctx, [[-7, 17], [0, flame - 12], [7, 17]], '#ffea7c');
  polygon(ctx, [[0, -17], [-34, 13], [-32, 28], [0, 14], [32, 28], [34, 13]], '#48f7dc');
  polygon(ctx, [[0, -38], [-15, -4], [-12, 19], [12, 19], [15, -4]], '#f7f6ff');
  polygon(ctx, [[0, -38], [15, -4], [12, 19], [0, 19]], '#c9bfff');
  circle(ctx, 0, -5, 10, '#35246a');
  circle(ctx, -2, -7, 6, '#34b6ef');
  circle(ctx, -4, -9, 2, '#efffff');
}

function drawFlight() {
  ctx.drawImage(backdrop, 0, 0, 500, 500);
  for (const item of game.objects) {
    ctx.save();
    ctx.translate(Arcade.lanes[item.lane], item.y);
    if (item.star) drawStar();
    else drawRock();
    ctx.restore();
  }
  ctx.save();
  drawShip();
  ctx.restore();
  byId('progress').textContent = game.score + ' / ' + Arcade.target;
  byId('count').textContent = game.lives;
  if (game.result) {
    message.textContent = game.result === 'win' ? 'Все звёзды собраны!' : 'Корабль разбит';
    pause.disabled = true;
  }
}

function tick(time) {
  const seconds = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  Arcade.step(game, seconds);
  drawFlight();
  if (!game.result) frame = requestAnimationFrame(tick);
}

function steer(lane) {
  if (paused || game.result) return;
  game.lane = Math.max(0, Math.min(4, lane));
  drawFlight();
  if (!running) {
    running = true;
    pause.disabled = false;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

sky.onpointerdown = event => {
  sky.setPointerCapture(event.pointerId);
  sky.focus({ preventScroll: true });
  sky.onpointermove(event);
};
sky.onpointermove = event => {
  if (!sky.hasPointerCapture(event.pointerId)) return;
  const rect = sky.getBoundingClientRect();
  steer(Math.floor((event.clientX - rect.left) * 5 / rect.width));
};
document.addEventListener('keydown', event => {
  if (!stars || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    steer(game.lane + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

pause.onclick = () => {
  if (!running || game.result) return;
  paused = !paused;
  pause.textContent = paused ? 'Продолжить' : 'Пауза';
  message.textContent = paused ? 'Пауза' : '';
  cancelAnimationFrame(frame);
  if (!paused) {
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && stars && running && !paused && !game.result) pause.click();
});

function reset() {
  cancelAnimationFrame(frame);
  stars = location.hash === '#stars';
  document.body.classList.toggle('stars', stars);
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === (stars ? '#stars' : '#spark')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  running = paused = false;
  pause.disabled = true;
  pause.textContent = 'Пауза';
  message.textContent = '';
  byId('title').textContent = stars ? 'Звездопад' : 'Искра';
  byId('goal').textContent = stars ? 'Соберите 12 звёзд и берегитесь астероидов.' : 'Подключите все клетки к источнику в центре.';
  byId('label').textContent = stars ? 'Звёзды' : 'Подключено';
  byId('remaining').textContent = stars ? 'Жизни' : 'Ходы';
  byId('rules').textContent = stars
    ? 'Нажмите на поле или стрелку ← →, чтобы начать. Ведите корабль пальцем, мышью или стрелками. Каждый астероид отнимает одну жизнь.'
    : 'Нажмите на клетку, чтобы повернуть провод по часовой стрелке. Зелёные провода проводят ток. На клавиатуре выбирайте клетку стрелками и поворачивайте пробелом.';
  game = stars ? Arcade.flight() : Arcade.puzzle();
  if (stars) drawFlight();
  else drawPuzzle();
}

byId('restart').onclick = reset;
window.addEventListener('hashchange', reset);
reset();
