import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-07-09',
  // Skilled play: take the zone's colour and knock the ball towards it.
  play: async (page, { mobile }) => {
    const end = Date.now() + 16000;
    while (Date.now() < end) {
      const { phase, colour, zones } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const zone = zones[0];
      if (zone && zone.colour !== colour) {
        if (mobile) await page.getByTestId(`color-${zone.colour}`).tap();
        else await page.keyboard.press(String(zone.colour + 1));
      }
      if (zone) await (mobile ? page.touchscreen.tap(zone.x, zone.y) : page.mouse.click(zone.x, zone.y));
      await page.waitForTimeout(200);
    }
  },
  // Losing needs no input: three zones run out.
});
