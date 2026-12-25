import { defineGameSuite } from '../../scripts/game-suite.js';

const WAYS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const key = ({ r, c }) => `${r},${c}`;

// Every cell a bomb reaches, and whether it breaks a brick or gets an enemy.
const blast = ({ grid, enemies }, { r, c, range }) => {
  const cells = new Set([key({ r, c })]);
  let useful = false;
  for (const [dr, dc] of Object.values(WAYS)) {
    for (let i = 1; i <= range; i++) {
      const at = { r: r + dr * i, c: c + dc * i };
      if (grid[at.r]?.[at.c] === undefined || grid[at.r][at.c] === 1) break;
      cells.add(key(at));
      if (enemies.some(e => key(e) === key(at))) useful = true;
      if (grid[at.r][at.c] === 2) { useful = true; break; }
    }
  }
  return { cells, useful };
};

// The first step of the shortest walk to a cell that `good` accepts: a way, 'here' or null.
const walk = ({ grid, bombs, enemies }, from, good) => {
  const solid = new Set([...bombs, ...enemies].map(key));
  const seen = new Set([key(from)]);
  const queue = [{ ...from, first: 'here' }];
  for (const at of queue) {
    if (good(at)) return at.first;
    for (const [way, [dr, dc]] of Object.entries(WAYS)) {
      const next = { r: at.r + dr, c: at.c + dc, first: at.first === 'here' ? way : at.first };
      if (grid[next.r]?.[next.c] !== 0 || solid.has(key(next)) || seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push(next);
    }
  }
  return null;
};

const press = async (page, mobile, way) => {
  if (mobile) return page.getByTestId(way).tap();
  if (way === 'bomb') return page.keyboard.press('Space');
  await page.keyboard.press(`Arrow${way[0].toUpperCase()}${way.slice(1)}`, { delay: 60 });
};

defineGameSuite({
  id: '2026-05-24',
  // Skilled play: bomb bricks and enemies from cells with a way out, and hide until it is over.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const { phase, arena } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const { me, range, bombs, fire } = arena;
      const danger = new Set(fire.map(key));
      for (const b of bombs) for (const cell of blast(arena, b).cells) danger.add(cell);
      let way = 'here';
      if (danger.size) way = walk(arena, me, at => !danger.has(key(at)));
      else {
        way = walk(arena, me, at => {
          const { cells, useful } = blast(arena, { ...at, range });
          return useful && walk(arena, at, to => !cells.has(key(to)));
        });
        if (way === 'here') way = 'bomb';
      }
      if (way && way !== 'here') await press(page, mobile, way);
      await page.waitForTimeout(mobile ? 60 : 130);
    }
  },
  // Losing: stand on one bomb after another.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, arena } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (!arena.bombs.length && !arena.invincible) await press(page, false, 'bomb');
      await page.waitForTimeout(150);
    }
  },
});
