import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-07-22',
  // Skilled play: sit above the spot a submarine will reach, then drop a charge.
  play: async (page, { mobile }) => {
    const width = page.viewportSize().width;
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const marks = g.subs.map(s => s.x + s.vx * ((s.y - 64) / 190 + 0.35)).filter(x => x > 35 && x < width - 35);
      if (marks.length && g.charges < 3) {
        if (mobile) await page.touchscreen.tap(marks[0], 300);
        else await page.mouse.move(marks[0], 300);
        await page.waitForTimeout(300);
        if (mobile) await page.touchscreen.tap(marks[0], 300);
        else await page.mouse.click(marks[0], 300);
      }
      await page.waitForTimeout(250);
    }
  },
  // Losing needs no input: three submarines get away.
});
