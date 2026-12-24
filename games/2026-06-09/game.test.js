import { defineGameSuite } from '../../scripts/game-suite.js';

const drop = async (page, mobile) => {
  const { width, height } = page.viewportSize();
  await (mobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2));
};

defineGameSuite({
  id: '2026-06-09',
  // Skilled play: drop the claw when it is over the gem that is asked for.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, swinging, aim } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (swinging && aim) await drop(page, mobile);
      await page.waitForTimeout(30);
    }
  },
  // Losing: keep dropping on one column until it is empty.
  lose: async page => {
    const end = Date.now() + 70000;
    while (Date.now() < end && await page.evaluate(() => window.__game.phase) === 'playing') {
      await drop(page, false);
      await page.waitForTimeout(40);
    }
  },
});
