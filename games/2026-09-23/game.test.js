import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-23',
  // Skilled play: swing both flippers as the ball reaches them.
  play: async (page, { mobile }) => {
    const swing = async on => {
      if (!mobile) return on ? page.keyboard.down('Space') : page.keyboard.up('Space');
      for (const id of ['left-flip-btn', 'right-flip-btn']) {
        await page.getByTestId(id).dispatchEvent(on ? 'touchstart' : 'touchend', {}, { timeout: 1000 }).catch(() => {});
      }
    };
    const end = Date.now() + 10000;
    let up = false;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const want = g.ballY > 0.74;
      if (want !== up) await swing(want);
      up = want;
      await page.waitForTimeout(15);
    }
    if (up) await swing(false);
  },
  // Losing needs no input: with the flippers down every ball drains.
});
