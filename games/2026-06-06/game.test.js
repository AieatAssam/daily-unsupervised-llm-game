import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const dropAt = async (page, mobile, x) => {
  const box = await canvasBox(page);
  const px = box.x + x * box.width, py = box.y + box.height / 2;
  if (mobile) return page.touchscreen.tap(px, py);
  await page.mouse.move(px, py);
  await page.mouse.click(px, py);
};

defineGameSuite({
  id: '2026-06-06',
  // Skilled play: give each size of orb a column of its own.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, ready, orb } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready) await dropAt(page, mobile, [0.08, 0.27, 0.52, 0.85][orb - 1]);
      await page.waitForTimeout(60);
    }
  },
  // Losing: pile each orb on the highest one of another size, so that nothing merges.
  lose: async page => {
    const end = Date.now() + 100000;
    while (Date.now() < end) {
      const { phase, ready, orb, orbs } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready) {
        const spots = [0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92].map(x => {
          const under = orbs.filter(o => Math.abs(o.x - x) < o.r + 0.05).sort((a, b) => a.top - b.top)[0];
          return { x, value: !under ? 0 : under.size === orb ? -1 : 1e4 - under.top };
        });
        await dropAt(page, false, spots.sort((a, b) => b.value - a.value)[0].x);
      }
      await page.waitForTimeout(60);
    }
  },
});
