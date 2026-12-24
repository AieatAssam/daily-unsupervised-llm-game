import { defineGameSuite } from '../../scripts/game-suite.js';

// Watch the junction, and switch the lights whenever `wants` says so.
const direct = async (page, mobile, ms, wants) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { phase, green, cars } = await page.evaluate(() => window.__game);
    if (phase !== 'playing') break;
    if (wants(cars.filter(c => c.road === green), cars.filter(c => c.road !== green))) {
      const { width, height } = page.viewportSize();
      await (mobile ? page.touchscreen.tap(width / 4, height / 4) : page.mouse.click(width / 4, height / 4));
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(60);
  }
};
const waiting = c => c.left >= 0 && c.left < 0.4;

defineGameSuite({
  id: '2026-04-27',
  // Skilled play: let the others go once the junction is clear.
  play: (page, { mobile }) => direct(page, mobile, 17000,
    (going, held) => held.some(waiting) && !going.some(c => c.left < 0 && c.left > -1.7)),
  // Losing: switch just as a car enters the junction.
  lose: page => direct(page, false, 85000,
    (going, held) => held.some(waiting) && going.some(c => c.left < 0 && c.left > -0.5)),
});
