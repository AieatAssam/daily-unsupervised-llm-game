import { defineGameSuite } from '../../scripts/game-suite.js';

const moves = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const keys = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };

// The shortest safe route, as a list of directions.
const route = ({ size, start, goal, hazards }) => {
  const seen = new Set([`${start.x},${start.y}`, ...hazards]);
  const queue = [{ ...start, path: [] }];
  for (const at of queue) {
    if (at.x === goal.x && at.y === goal.y) return at.path;
    for (const [name, [dx, dy]] of Object.entries(moves)) {
      const x = at.x + dx, y = at.y + dy;
      if (x < 0 || y < 0 || x >= size || y >= size || seen.has(`${x},${y}`)) continue;
      seen.add(`${x},${y}`);
      queue.push({ x, y, path: [...at.path, name] });
    }
  }
  return [];
};
const ready = page => page.waitForFunction(() => window.__game.ready || window.__game.phase === 'over', null, { timeout: 15000 });

defineGameSuite({
  id: '2026-06-28',
  // Skilled play: program the shortest route, twice.
  play: async (page, { mobile }) => {
    for (let round = 0; round < 2; round++) {
      await ready(page);
      const { board, level } = await page.evaluate(() => window.__game);
      const path = route(board);
      for (const [i, move] of path.entries()) {
        await (mobile ? page.locator(`.dpad-btn.${move}`).tap() : page.keyboard.press(keys[move]));
        await page.waitForFunction(n => window.__game.queued === n, i + 1, { timeout: 5000 });
      }
      await (mobile ? page.locator('.dpad-btn.run').tap() : page.keyboard.press('Enter'));
      await page.waitForFunction(l => window.__game.level > l, level, { timeout: 15000 });
    }
  },
  // Losing: run a program that is one step long, three times.
  lose: async page => {
    for (let i = 0; i < 3; i++) {
      await ready(page);
      await page.keyboard.press('ArrowUp');
      await page.waitForFunction(() => window.__game.queued === 1, null, { timeout: 5000 });
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !window.__game.ready, null, { timeout: 5000 });
    }
  },
});
