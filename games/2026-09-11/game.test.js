import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-11',
  // Skilled play: turn the socket to match the next plug.
  play: async (page, { mobile }) => {
    const end = Date.now() + (mobile ? 25000 : 14000);
    const middle = async id => {
      const box = await page.getByTestId(id).boundingBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    const left = await middle('rotate-left'), right = await middle('rotate-right');
    let held = null;
    const hold = async key => {
      if (key === held) return;
      if (held) await page.keyboard.up(held);
      if (key) await page.keyboard.down(key);
      held = key;
    };
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const off = g.plugs.length ? ((g.plugs[0] - g.angle + 540) % 360) - 180 : 0;
      if (mobile) {
        if (Math.abs(off) > 12) await page.touchscreen.tap(...(off < 0 ? left : right));
      } else await hold(Math.abs(off) < 8 ? null : off < 0 ? 'ArrowLeft' : 'ArrowRight');
      await page.waitForTimeout(20);
    }
    await hold(null);
  },
  // Losing needs no input: most plugs miss a socket that never turns.
});
