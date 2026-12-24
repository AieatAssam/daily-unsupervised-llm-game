import { defineGameSuite } from '../../scripts/game-suite.js';

// Keep jumping to the platform that `pick` prefers.
const hop = async (page, mobile, ms, pick) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { phase, jumping, platforms } = await page.evaluate(() => window.__game);
    if (phase !== 'playing') break;
    if (!jumping) {
      const to = platforms.sort(pick)[0];
      await (mobile ? page.touchscreen.tap(to.x, to.y) : page.mouse.click(to.x, to.y));
    }
    await page.waitForTimeout(80);
  }
};

defineGameSuite({
  id: '2026-04-11',
  // Skilled play: jump to the platform that will be charged on landing.
  play: (page, { mobile }) => hop(page, mobile, 8000, (a, b) => b.landing - a.landing),
  // Losing: jump to the emptiest one.
  lose: page => hop(page, false, 40000, (a, b) => a.landing - b.landing),
});
