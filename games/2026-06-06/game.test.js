import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const dropAt = async (page, mobile, x) => {
  const box = await canvasBox(page);
  const px = box.x + x * box.width, py = box.y + box.height / 2;
  if (mobile) return page.touchscreen.tap(px, py);
  await page.mouse.move(px, py);
  await page.mouse.click(px, py);
};

// Give each size of orb a column of its own. Equal orbs merge, and in the end the columns grow too tall.
const stack = async (page, mobile, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { phase, ready, orb } = await page.evaluate(() => window.__game);
    if (phase !== 'playing') break;
    if (ready) await dropAt(page, mobile, [0.08, 0.27, 0.52, 0.85][orb - 1]);
    await page.waitForTimeout(60);
  }
};

defineGameSuite({
  id: '2026-06-06',
  play: (page, { mobile }) => stack(page, mobile, 12000),
  lose: page => stack(page, false, 85000),
});
