import { defineGameSuite } from '../../scripts/game-suite.js';

const WALL = 1, GEM = 2, SPIKE = 3, EXIT = 4, CELL = 40;
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

// First move of the shortest chain of wall-to-wall rolls that reaches a gem (or the open portal).
function plan(grid, start) {
  const open = !grid.flat().includes(GEM);
  const seen = new Set([`${start}`]);
  const queue = [{ at: start, first: null }];
  for (const { at, first } of queue) {
    for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
      let [c, r] = at, spiked = false, found = false;
      while (grid[r + dy][c + dx] !== WALL) {
        c += dx; r += dy;
        if (grid[r][c] === SPIKE) { spiked = true; break; }
        if (grid[r][c] === (open ? EXIT : GEM)) found = true;
        if (open && found) break;
      }
      if (spiked) continue;
      if (found) return first ?? dir;
      if (!seen.has(`${[c, r]}`)) {
        seen.add(`${[c, r]}`);
        queue.push({ at: [c, r], first: first ?? dir });
      }
    }
  }
  return null;
}

const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
const SWIPES = { left: [-90, 0], right: [90, 0], up: [0, -90], down: [0, 90] };

defineGameSuite({
  id: '2026-03-19',
  // Arrow keys on desktop, swipes on a phone; each move waits for the ball to come to rest.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const read = () => page.evaluate(() => ({ phase: window.__game.phase, ball: window.__game.ball, grid: window.__game.grid }));
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const before = await read();
      await page.waitForTimeout(80);
      const s = await read();
      if (s.phase !== 'playing') break;
      if (!s.ball || !before.ball || Math.hypot(s.ball.x - before.ball.x, s.ball.y - before.ball.y) > 0.5) continue;
      const dir = plan(s.grid, [Math.floor(s.ball.x / CELL), Math.floor(s.ball.y / CELL)]);
      if (!dir) continue;
      if (mobile) {
        await page.mouse.move(width / 2, height / 2);
        await page.mouse.down();
        await page.mouse.move(width / 2 + SWIPES[dir][0], height / 2 + SWIPES[dir][1]);
        await page.mouse.up();
      } else {
        await page.keyboard.press(KEYS[dir]);
      }
      await page.waitForTimeout(120);
    }
  },
  // Losing needs no input: the clock runs out.
});
