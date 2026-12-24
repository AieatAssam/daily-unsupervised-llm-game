import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-11',
  // Skilled play: put each weight on the side that levels the beam.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, balance, weight } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (weight !== null) {
        const side = Math.abs(balance + weight) < Math.abs(balance - weight) ? 'right' : 'left';
        if (mobile) {
          const box = await page.locator(`.touch-zone.${side}`).boundingBox();
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        } else await page.keyboard.press(side === 'right' ? 'ArrowRight' : 'ArrowLeft');
      }
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: three weights are missed.
});
