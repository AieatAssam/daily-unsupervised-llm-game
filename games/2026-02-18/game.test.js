import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-18',
  // Tap when the next 45-degree shield step would land on the pulse.
  play: async (page) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const next = (g.angle + Math.PI / 4) % (Math.PI * 2);
      const d = Math.abs(Math.atan2(Math.sin(next - g.target), Math.cos(next - g.target)));
      if (d < 0.25) {
        await page.locator('canvas').click({ position: { x: 60, y: 60 } });
        await page.waitForTimeout(150);
      } else await page.waitForTimeout(30);
    }
  },
});
