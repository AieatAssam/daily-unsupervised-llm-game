import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-19',
  // Skilled play: press a zone while its ring is on the dashed one.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, zones } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const zone = zones.filter(z => z.off < 0.15).sort((a, b) => b.patience - a.patience)[0];
      if (zone) {
        await (mobile ? page.touchscreen.tap(zone.x, zone.y) : page.mouse.click(zone.x, zone.y));
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(25);
    }
  },
  // Losing needs no input: the zones run out of patience.
});
