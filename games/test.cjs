const test = require('node:test');
const assert = require('node:assert/strict');
const arcade = require('./logic.js');

test('Поворот по часовой стрелке, границы поля и взаимное соединение', () => {
  assert.equal(arcade.rotate(9), 3);
  const tiles = Array(25).fill(10);
  assert.deepEqual([...arcade.powered(tiles)].sort(), [10, 11, 12, 13, 14]);
  tiles[11] = 5;
  assert.equal(arcade.powered(tiles).has(11), false);
});

// Solve by matching neighboring edges, independently of the generator.
function solve(tiles) {
  const answer = [];
  function place(index) {
    if (index === 25) return arcade.powered(answer).size === 25;
    let mask = tiles[index];
    do {
      const top = index >= 5 && Boolean(answer[index - 5] & 4);
      const left = index % 5 !== 0 && Boolean(answer[index - 1] & 2);
      if (Boolean(mask & 1) === top && Boolean(mask & 8) === left &&
          !(index >= 20 && mask & 4) && !(index % 5 === 4 && mask & 2)) {
        answer[index] = mask;
        if (place(index + 1)) return true;
      }
      mask = arcade.rotate(mask);
    } while (mask !== tiles[index]);
    return false;
  }
  assert.ok(place(0));
  return answer;
}

test('1000 раскладок решаются в пределах лимита', () => {
  let seed = 17;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1000; i++) {
    const game = arcade.puzzle(random);
    assert.ok(game.connected.size >= 4 && game.connected.size < 25);
    const solution = solve(game.tiles);
    for (const [index, mask] of solution.entries()) {
      while (!game.result && game.tiles[index] !== mask) arcade.turn(game, index);
    }
    assert.equal(game.result, 'win');
    assert.ok(game.moves >= 12);
  }
});

test('Последний ход может принести победу, после поражения ходы блокируются', () => {
  const game = arcade.puzzle(() => 0);
  game.moves = 1;
  arcade.turn(game, 12);
  assert.equal(game.result, 'loss');
  arcade.turn(game, 12);
  assert.equal(game.moves, 0);
  const tiles = Array(25).fill(10);
  for (const index of [2, 7, 12, 17, 22]) tiles[index] = 15;
  const last = { tiles, moves: 1, result: '' };
  tiles[0] = 1;
  arcade.turn(last, 0);
  assert.equal(last.result, 'win');
});

test('Звездопад завершается на 12-й звезде или третьем столкновении', () => {
  for (const win of [true, false]) {
    const game = arcade.flight();
    for (let i = 0; i < 1500 && !game.result; i++) {
      const next = game.objects.find(item => item.star === win && item.y <= 394);
      if (next) game.lane = next.lane;
      arcade.step(game, 1 / 60, () => 0.5);
    }
    assert.equal(game.result, win ? 'win' : 'loss');
    assert.equal(win ? game.score : game.lives, win ? 12 : 0);
    const final = structuredClone(game);
    arcade.step(game, 0.05);
    assert.deepEqual(game, final);
  }
});
