import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// The shortest list of cells to tap that puts the tiles in order.
const solve = tiles => {
  const from = new Map([[tiles.join(''), null]]);
  const queue = [tiles.join('')];
  for (let state = queue.shift(); state && state !== '123456780'; state = queue.shift()) {
    const gap = state.indexOf('0');
    for (const cell of [gap - 3, gap + 3, gap % 3 ? gap - 1 : -1, gap % 3 < 2 ? gap + 1 : -1]) {
      if (cell < 0 || cell > 8) continue;
      const next = [...state];
      [next[gap], next[cell]] = [next[cell], '0'];
      const key = next.join('');
      if (!from.has(key)) { from.set(key, { state, cell }); queue.push(key); }
    }
  }
  const taps = [];
  for (let step = from.get('123456780'); step; step = from.get(step.state)) taps.unshift(step.cell);
  return taps;
};

defineGameSuite({
  id: '2026-04-22',
  // Skilled play: solve the first puzzle in the fewest moves.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const { tiles, board } = await page.evaluate(() => window.__game);
    for (const cell of solve(tiles)) {
      const x = box.x + board.x + (cell % 3 + 0.5) * board.tile, y = box.y + board.y + (Math.floor(cell / 3) + 0.5) * board.tile;
      await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: the clock runs out.
});
