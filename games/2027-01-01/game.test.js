import { defineGameSuite } from '../../scripts/game-suite.js';

const W = 7, H = 7;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

// Bot: for every empty cell beside its colony, count how many rival cells
// it would absorb (cut-off colonies) plus rival cells touched, and take the best.
function rivalCellsAbsorbed(g, x, y) {
  const h = g.map(r => r.split(''));
  h[y][x] = 'c';
  let absorbed = 0;
  const seen = new Set();
  for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
    if (h[yy][xx] !== 'm' || seen.has(yy * W + xx)) continue;
    const cells = [], stack = [[xx, yy]];
    seen.add(yy * W + xx);
    let open = false;
    while (stack.length) {
      const [cx, cy] = stack.pop();
      cells.push([cx, cy]);
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (!inside(nx, ny)) continue;
        if (h[ny][nx] === '.') open = true;
        else if (h[ny][nx] === 'm' && !seen.has(ny * W + nx)) { seen.add(ny * W + nx); stack.push([nx, ny]); }
      }
    }
    if (!open) absorbed += cells.length;
  }
  return absorbed;
}

function pickMove(grid) {
  let best = null, bestScore = -Infinity;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (grid[y][x] !== '.') continue;
    const touchesYou = DIRS.some(([dx, dy]) => inside(x + dx, y + dy) && grid[y + dy][x + dx] === 'c');
    if (!touchesYou) continue;
    let rivalAdj = 0;
    for (const [dx, dy] of DIRS) {
      if (inside(x + dx, y + dy) && grid[y + dy][x + dx] === 'm') rivalAdj++;
    }
    const score = rivalCellsAbsorbed(grid, x, y) * 10 + rivalAdj * 2 + (y === H - 1 ? -1 : 0);
    if (score > bestScore) { bestScore = score; best = [x, y]; }
  }
  return best;
}

defineGameSuite({
  id: '2027-01-01',
  // Grow the colony, wall off rival patches so they can be absorbed.
  play: async (page, { mobile }) => {
    const until = Date.now() + 12000;
    while (Date.now() < until) {
      const st = await page.evaluate(() => window.__game);
      if (!st || st.phase !== 'playing') break;
      const move = pickMove(st.grid);
      if (!move) { await page.waitForTimeout(150); continue; }
      const [x, y] = move;
      const cell = page.locator(`[data-testid="cell"][data-x="${x}"][data-y="${y}"]`);
      const before = st.score;
      // The round can end mid-move (overlay appears); that is fine, just stop.
      const acted = mobile ? await cell.tap({ timeout: 1500 }).then(() => true, () => false)
        : await cell.click({ timeout: 1500 }).then(() => true, () => false);
      if (!acted) continue;
      await page.waitForFunction(b => window.__game?.score !== b || window.__game?.phase !== 'playing', before, { timeout: 2000 }).catch(() => {});
    }
  },
  // Losing needs no input: the rival breaches the rim on its own.
});
