import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-27',
  // Skilled play: keep the lens on the odd-shade ion until it locks, then chase the next one.
  // Mobile uses a press-and-drag (page.mouse down/move/up) since touch is a drag here.
  play: async (page, { mobile }) => {
    const field = page.locator('canvas.field');
    const box = await field.boundingBox();
    const t0 = Date.now();

    if (mobile) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
    }

    while (Date.now() - t0 < 15000) {
      const s = await page.evaluate(() => ({ phase: window.__game.phase, score: window.__game.score, odd: window.__game.odd }));
      if (s.phase !== 'playing' || s.score >= 120) break;
      if (s.odd) await page.mouse.move(s.odd.x, s.odd.y);
      await page.waitForTimeout(40);
    }

    if (mobile) await page.mouse.up();
  },
  // Losing needs no input: an idle player loses a life every few seconds until the run ends.
});
