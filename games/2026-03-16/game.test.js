import { defineGameSuite } from '../../scripts/game-suite.js';

// One row sliding left, as the game does it.
function slide(row) {
  const vals = row.filter(Boolean), out = [];
  let merged = 0;
  for (let i = 0; i < vals.length; i++) {
    if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); merged += vals[i] * 2; i++; } else out.push(vals[i]);
  }
  while (out.length < 4) out.push(0);
  return { out, merged };
}

// The swipe that merges the most and leaves the most room.
function bestMove(grid) {
  const flip = g => g.map(r => [...r].reverse());
  const turn = g => g[0].map((_, c) => g.map(r => r[c]));
  const views = {
    down: [g => flip(turn(g)), g => turn(flip(g))],
    left: [g => g, g => g],
    right: [flip, flip],
    up: [turn, turn],
  };
  let best = null;
  for (const [dir, [to, from]] of Object.entries(views)) {
    const rows = to(grid).map(slide);
    const next = from(rows.map(r => r.out));
    if (JSON.stringify(next) === JSON.stringify(grid)) continue;
    const value = rows.reduce((n, r) => n + r.merged, 0) + 4 * next.flat().filter(v => !v).length;
    if (!best || value > best.value) best = { dir, value };
  }
  return best?.dir;
}

const KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
const SWIPES = { left: [-90, 0], right: [90, 0], up: [0, -90], down: [0, 90] };

defineGameSuite({
  id: '2026-03-16',
  // Arrow keys on desktop, swipes on a phone.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const { phase, grid } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const dir = bestMove(grid);
      if (!dir) break;
      if (mobile) {
        await page.mouse.move(width / 2, height / 2);
        await page.mouse.down();
        await page.mouse.move(width / 2 + SWIPES[dir][0], height / 2 + SWIPES[dir][1]);
        await page.mouse.up();
      } else {
        await page.keyboard.press(KEYS[dir]);
      }
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: the countdown runs out.
});
