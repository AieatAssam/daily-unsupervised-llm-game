import { defineGameSuite } from '../../scripts/game-suite.js';

const MOVE = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const TURN = {
  '/': { right: 'up', left: 'down', up: 'right', down: 'left' },
  '\\': { right: 'down', left: 'up', up: 'left', down: 'right' },
};

// The fewest mirrors that send the beam through every target: { 'x,y': '/' or '\\' }.
const solve = ({ source, targets, blocks }, size) => {
  const blocked = new Set(blocks);
  const fixed = new Set([`${source.x},${source.y}`, ...targets.map(t => `${t.x},${t.y}`)]);
  const follow = (x, y, dir, mirrors, passed, hit, left) => {
    for (let n = 0; n < 60; n++) {
      const key = `${x},${y}`;
      if (x < 0 || y < 0 || x >= size || y >= size || blocked.has(key)) return null;
      if (targets.some(t => t.x === x && t.y === y)) hit = new Set(hit).add(key);
      if (hit.size === targets.length) return mirrors;
      if (mirrors[key]) dir = TURN[mirrors[key]][dir];
      else if (left > 0 && !fixed.has(key) && !passed.has(key)) {
        for (const m of ['/', '\\']) {
          const d = TURN[m][dir];
          const found = follow(x + MOVE[d][0], y + MOVE[d][1], d, { ...mirrors, [key]: m }, new Set(passed).add(key), hit, left - 1);
          if (found) return found;
        }
      }
      passed = new Set(passed).add(key);
      x += MOVE[dir][0]; y += MOVE[dir][1];
    }
    return null;
  };
  for (let count = 0; count <= 5; count++) {
    const found = follow(source.x, source.y, source.dir, {}, new Set(), new Set(), count);
    if (found) return found;
  }
  return {};
};

defineGameSuite({
  id: '2026-05-28',
  // Skilled play: work out the mirrors for a board, then place them.
  play: async (page, { mobile }) => {
    const { board, cell, size } = await page.evaluate(() => window.__game);
    const box = await page.getByTestId('board').boundingBox();
    for (const [key, mirror] of Object.entries(solve(board, size))) {
      const [x, y] = key.split(',').map(n => (Number(n) + 0.5) * cell);
      for (let i = 0; i < (mirror === '/' ? 1 : 2); i++) {
        await (mobile ? page.touchscreen.tap(box.x + x, box.y + y) : page.mouse.click(box.x + x, box.y + y));
        await page.waitForTimeout(150);
      }
    }
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 5000 });
    await page.waitForTimeout(1700);
  },
  // Losing needs no input: the clock runs out.
});
