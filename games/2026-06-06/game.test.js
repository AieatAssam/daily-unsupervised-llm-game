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
  // Losing: drop everything, anywhere, until the jar overflows.
  lose: async page => {
    const end = Date.now() + 100000;
    for (let i = 0; Date.now() < end; i++) {
      const { phase, ready } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready) await dropAt(page, false, [0.1, 0.5, 0.9, 0.3, 0.7][i % 5]);
      await page.waitForTimeout(60);
    }
  },
});
