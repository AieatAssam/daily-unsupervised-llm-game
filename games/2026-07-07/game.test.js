import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Where a signal can get to from this lane by way of the switches from `col` on.
const reaches = (switches, lane, col, exit) => {
  if (col > 2) return lane === exit;
  const s = switches.find(s => s.col === col && (s.a === lane || s.b === lane));
  return reaches(switches, lane, col + 1, exit) || (!!s && reaches(switches, s.a === lane ? s.b : s.a, col + 1, exit));
};

defineGameSuite({
  id: '2026-07-07',
  // Skilled play: set each column's switch for the signal that gets there next.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 17000;
    while (Date.now() < end) {
      const { phase, signals, exits, switches } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const columns = [0, 1, 2].map(col => switches.find(s => s.col === col).x);
      for (const [col, x] of columns.entries()) {
        const next = signals.filter(s => s.x < x && s.x >= (columns[col - 1] ?? 0)).sort((a, b) => b.x - a.x)[0];
        const sw = next && switches.find(s => s.col === col && (s.a === next.lane || s.b === next.lane));
        if (!sw) continue;
        const cross = !reaches(switches, next.lane, col + 1, exits.indexOf(next.color));
        if (cross === sw.on) continue;
        const px = box.x + sw.x / 720 * box.width, py = box.y + sw.y / 480 * box.height;
        await (mobile ? page.touchscreen.tap(px, py) : page.mouse.click(px, py));
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: most signals reach the wrong exit.
});
