import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Where a shot at this angle would stick, and how many bubbles of its colour would then touch.
const tryShot = ({ W, H, R, colour, grid }, angle) => {
  const cols = Math.floor(W / (R * 2)), at = (r, c) => ({ x: R + c * R * 2 + (r % 2 ? R : 0), y: R * 1.2 + r * R * Math.sqrt(3) });
  const taken = grid.flatMap((row, r) => row.map((k, c) => k === null ? null : at(r, c)).filter(Boolean));
  let x = W / 2, y = H - 72, vx = Math.cos(angle) * 11, vy = Math.sin(angle) * 11;
  while (y >= R * 1.2 && !taken.some(t => Math.hypot(t.x - x, t.y - y) < R * 1.95)) {
    x += vx; y += vy;
    if (x < R) { x = R; vx *= -1; }
    if (x > W - R) { x = W - R; vx *= -1; }
  }
  let spot = null, gap = Infinity;
  for (let r = 0; r < 22; r++) for (let c = 0; c < cols - r % 2; c++) {
    const p = at(r, c), d = Math.hypot(p.x - x, p.y - y);
    if ((grid[r]?.[c] ?? null) === null && d < gap) { gap = d; spot = [r, c]; }
  }
  const seen = new Set(), queue = [spot];
  while (queue.length) {
    const [r, c] = queue.pop(), key = r + ',' + c;
    if (seen.has(key) || (key !== spot.join() && grid[r]?.[c] !== colour)) continue;
    seen.add(key);
    const s = r % 2 ? 0 : -1;
    queue.push([r - 1, c + s], [r - 1, c + s + 1], [r, c - 1], [r, c + 1], [r + 1, c + s], [r + 1, c + s + 1]);
  }
  return seen.size;
};

const shoot = async (page, mobile, angle) => {
  const box = await canvasBox(page);
  const x = box.x + box.width / 2 + Math.cos(angle) * 120, y = box.y + box.height - 72 + Math.sin(angle) * 120;
  await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
};

defineGameSuite({
  id: '2026-03-26',
  // Skilled play: take the shot that joins the most bubbles of its colour.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, board, score } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || score >= 100) break;
      if (!board.flying) {
        const angles = Array.from({ length: 55 }, (_, i) => -0.2 - i * 0.05);
        const best = angles.map(a => ({ a, n: tryShot(board, a) })).sort((a, b) => b.n - a.n || Math.abs(a.a + 1.57) - Math.abs(b.a + 1.57))[0];
        await shoot(page, mobile, best.a);
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing: shoot straight up until the bubbles reach the line.
  lose: async page => {
    const end = Date.now() + 90000;
    while (Date.now() < end) {
      const { phase, board } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (!board.flying) await shoot(page, false, -Math.PI / 2);
      await page.waitForTimeout(60);
    }
  },
});
