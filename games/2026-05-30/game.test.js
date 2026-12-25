import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const bowl = async (page, mobile, lane) => {
  await page.waitForFunction(() => window.__game.ready || window.__game.phase === 'over', null, { timeout: 15000 });
  if (await page.evaluate(() => window.__game.phase) !== 'playing') return;
  const box = await canvasBox(page);
  const x = box.x + lane * box.width, y = box.y + box.height * 0.8;
  if (mobile) return page.touchscreen.tap(x, y);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(200);
  await page.mouse.up();
};

defineGameSuite({
  id: '2026-05-30',
  // Skilled play: three balls down the middle.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 3; i++) {
      await bowl(page, mobile, 0.5);
      await page.waitForTimeout(100);
    }
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 10000 });
  },
  // Losing: three balls along the edge.
  lose: async page => {
    for (let i = 0; i < 5 && await page.evaluate(() => window.__game.phase) === 'playing'; i++) {
      await bowl(page, false, 0.78);
      await page.waitForTimeout(100);
    }
  },
});
