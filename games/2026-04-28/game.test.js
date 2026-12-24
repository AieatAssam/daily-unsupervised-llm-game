import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-28',
  // Skilled play: copy the holes of each wall.
  play: async (page, { mobile }) => {
    const end = Date.now() + 16500;
    while (Date.now() < end) {
      const { phase, wrong } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (wrong?.length) {
        const cell = await page.getByTestId('cell').nth(wrong[0]).boundingBox();
        const x = cell.x + cell.width / 2, y = cell.y + cell.height / 2;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      } else await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: three walls hit.
});
