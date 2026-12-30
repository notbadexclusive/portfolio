'use strict';

const Arcade = (() => {
  // Each bit represents one side of a tile, clockwise from the top.
  const directions = [1, 2, 4, 8];
  const source = 12;
  function neighbor(index, side) {
    const next = index + [-5, 1, 5, -1][side];
    if (next < 0 || next >= 25) return -1;
    if (side % 2 && Math.floor(index / 5) !== Math.floor(next / 5)) return -1;
    return next;
  }

  function rotate(mask) {
    return (mask << 1 & 15) | (mask >> 3);
  }

  function powered(tiles) {
    const connected = new Set([source]);
    for (const index of connected) {
      for (const [side, bit] of directions.entries()) {
        if (!(tiles[index] & bit)) continue;
        const next = neighbor(index, side);
        if (tiles[next] & directions[(side + 2) % 4]) connected.add(next);
      }
    }
    return connected;
  }

  function puzzle(random = Math.random) {
    const solution = Array(25).fill(0);
    const stack = [source];
    const hint = new Set(stack);
    while (stack.length) {
      const index = stack.at(-1);
      const choices = directions.map((_, side) => side).filter(side => {
        const next = neighbor(index, side);
        return next >= 0 && !solution[next];
      });
      if (!choices.length) {
        stack.pop();
        continue;
      }
      const side = choices[Math.floor(random() * choices.length)];
      const next = neighbor(index, side);
      solution[index] |= directions[side];
      solution[next] = directions[(side + 2) % 4];
      stack.push(next);
      if (hint.size < 4) hint.add(next);
    }
    // Keep a short live path from the source as a visual hint.
    const tiles = solution.map((mask, index) => {
      if (hint.has(index)) return mask;
      const turns = Math.floor(random() * 4);
      for (let i = 0; i < turns; i++) mask = rotate(mask);
      return mask;
    });
    let connected = powered(tiles);
    if (connected.size === 25) {
      tiles[0] = rotate(tiles[0]);
      connected = powered(tiles);
    }
    let moves = 12;
    for (const [index, tile] of tiles.entries()) {
      let mask = tile;
      while (mask !== solution[index]) {
        mask = rotate(mask);
        moves++;
      }
    }
    return { tiles, connected, moves, result: '' };
  }

  function turn(game, index) {
    if (game.result) return;
    game.tiles[index] = rotate(game.tiles[index]);
    game.moves--;
    game.connected = powered(game.tiles);
    if (game.connected.size === 25) game.result = 'win';
    else if (!game.moves) game.result = 'loss';
  }

  const lanes = [50, 150, 250, 350, 450];
  const target = 12;
  function flight() {
    return {
      lane: 2, lives: 3, score: 0, result: '', elapsed: 0, nextWave: 0.8,
      objects: [
        { lane: 1, y: 125, star: true },
        { lane: 3, y: 125, star: false },
        { lane: 4, y: -65, star: true },
        { lane: 0, y: -65, star: false }
      ]
    };
  }

  function step(game, seconds, random = Math.random) {
    if (game.result) return;
    const speed = 225 + game.score * 10;
    game.elapsed += seconds;
    if (game.elapsed >= game.nextWave) {
      const lane = Math.floor(random() * 5);
      const hazard = (lane + 1 + Math.floor(random() * 4)) % 5;
      game.objects.push({ lane, y: -65, star: true }, { lane: hazard, y: -65, star: false });
      game.nextWave += 190 / speed;
    }
    game.objects = game.objects.filter(object => {
      object.y += seconds * speed;
      if (object.lane !== game.lane || object.y < 394 || object.y > 459) return object.y < 530;
      if (object.star) game.score++;
      else game.lives--;
      if (game.score === target) game.result = 'win';
      if (!game.lives) game.result = 'loss';
      return false;
    });
  }

  return { directions, source, lanes, target, puzzle, turn, powered, rotate, flight, step };
})();

if (typeof module !== 'undefined') module.exports = Arcade;
