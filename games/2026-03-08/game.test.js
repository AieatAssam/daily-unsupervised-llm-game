import { defineGameSuite } from '../../scripts/game-suite.js';

const WALL = { up: 1, down: 2, right: 4, left: 8 };
const DIRS = [['up', 0, -1], ['down', 0, 1], ['right', 1, 0], ['left', -1, 0]];

// BFS over the maze to the nearest orb, treating cells next to hunters as blocked.
function nextMove(g) {
  const { maze, cols, rows, player, orbs, enemies } = g;
  const danger = new Set();
  for (const e of enemies) {
    danger.add(`${e.col},${e.row}`);
    for (const [, dc, dr] of DIRS) danger.add(`${e.col + dc},${e.row + dr}`);
  }
  const orbSet = new Set(orbs.map(o => `${o.col},${o.row}`));
  for (const avoid of [true, false]) {
    const seen = new Set([`${player.col},${player.row}`]);
    const q = [{ c: player.col, r: player.row, first: null }];
    while (q.length) {
      const { c, r, first } = q.shift();
      if (first && orbSet.has(`${c},${r}`)) return first;
      for (const [d, dc, dr] of DIRS) {
        if (maze[r][c] & WALL[d]) continue;
        const nc = c + dc, nr = r + dr, k = `${nc},${nr}`;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows || seen.has(k)) continue;
        if (avoid && danger.has(k)) continue;
        seen.add(k);
        q.push({ c: nc, r: nr, first: first || d });
      }
    }
  }
  return null;
}

defineGameSuite({
  id: '2026-03-08',
  // Skilled play: path to the nearest orb through the maze, steering clear of hunters.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const d = g.player.moving ? null : nextMove(g);
      if (!d) { await page.waitForTimeout(30); continue; }
      if (mobile) {
        const dx = d === 'left' ? -40 : d === 'right' ? 40 : 0, dy = d === 'up' ? -40 : d === 'down' ? 40 : 0;
        await page.mouse.move(180, 330);
        await page.mouse.down();
        await page.mouse.move(180 + dx, 330 + dy, { steps: 2 });
        await page.mouse.up();
      } else {
        await page.keyboard.press({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[d]);
      }
      await page.waitForTimeout(90);
    }
  },
  // Losing needs no input: hunters close in on an idle player.
});
