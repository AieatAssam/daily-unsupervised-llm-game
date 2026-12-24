import { defineGameSuite } from '../../scripts/game-suite.js';

// The first step of the shortest way to any of the targets: n, s, e, w or null.
const stepTowards = (page, kind) => page.evaluate(kind => {
  const { cells, player, orbs, exit, hunters } = window.__game;
  const goals = kind === 'hunter' ? hunters : orbs.length ? orbs : [exit];
  const seen = new Set([player.x + ',' + player.y]);
  const queue = [{ ...player, first: null }];
  const steps = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  while (queue.length) {
    const at = queue.shift();
    if (at.first && goals.some(g => g.x === at.x && g.y === at.y)) return at.first;
    for (const [dir, [dx, dy]] of Object.entries(steps)) {
      const x = at.x + dx, y = at.y + dy;
      if (cells[at.y][at.x][dir] || seen.has(x + ',' + y)) continue;
      seen.add(x + ',' + y);
      queue.push({ x, y, first: at.first || dir });
    }
  }
  return null;
}, kind);
const KEYS = { n: 'ArrowUp', s: 'ArrowDown', e: 'ArrowRight', w: 'ArrowLeft' };
const BUTTONS = { n: 'up-btn', s: 'down-btn', e: 'right-btn', w: 'left-btn' };

const walk = async (page, kind, ms, mobile) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await page.evaluate(() => window.__game.phase !== 'playing')) return;
    const dir = await stepTowards(page, kind);
    if (dir && mobile) await page.getByTestId(BUTTONS[dir]).tap();
    else if (dir) await page.keyboard.press(KEYS[dir]);
    await page.waitForTimeout(110);
  }
};

defineGameSuite({
  id: '2026-09-30',
  // Skilled play: collect the nearest orb, then head for the exit.
  play: (page, { mobile }) => walk(page, 'orb', 10000, mobile),
  // Losing: walk into the hunters until every life is gone.
  lose: page => walk(page, 'hunter', 80000),
});
