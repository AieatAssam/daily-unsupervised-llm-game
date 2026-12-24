import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-28',
  // Skilled play: put a paddle in the ball's way when it flies away from the nearest enemy.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const begin = Date.now();
    while (Date.now() < begin + 25000) {
      const { phase, score, ball, enemies } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || (score > 0 && Date.now() > begin + 12000)) break;
      const near = enemies.map(e => ({ x: e.x - ball.x, y: e.y - ball.y })).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0];
      if (near && near.x * ball.vx + near.y * ball.vy < 0) {
        const x = box.x + box.width * Math.max(0.05, Math.min(0.95, ball.x + ball.vx * 14));
        const y = box.y + box.height * Math.max(0.05, Math.min(0.95, ball.y + ball.vy * 14));
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
        await page.waitForTimeout(250);
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: the enemies reach the core.
});
