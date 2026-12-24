import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-05',
  // Skilled play: swing whichever way meets the next enemy as it crosses the ball's circle.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, orbit, enemies } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const next = enemies.filter(e => e.from > orbit.radius).sort((a, b) => (a.from - orbit.radius) / a.speed - (b.from - orbit.radius) / b.speed)[0];
      if (next) {
        const steps = (next.from - orbit.radius) / next.speed;
        const miss = way => { const d = orbit.angle + way * orbit.speed * steps - next.angle; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
        if (miss(orbit.turning) > 0.3 && miss(-orbit.turning) < miss(orbit.turning) - 0.2) {
          await (mobile ? page.touchscreen.tap(width / 2, height * 0.8) : page.mouse.click(width / 2, height * 0.8));
        }
      }
      await page.waitForTimeout(120);
    }
  },
  // Losing needs no input: three enemies reach the middle.
});
