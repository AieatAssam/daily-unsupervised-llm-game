import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-13',
  // Skilled play: hold to dive and let go to rise, so that the diver stays level with the next gap.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const cdp = mobile ? await page.context().newCDPSession(page) : null;
    if (!mobile) await page.mouse.move(at.x, at.y);
    let held = false;
    const hold = async want => {
      if (want === held) return;
      held = want;
      if (cdp) await cdp.send('Input.dispatchTouchEvent', { type: want ? 'touchStart' : 'touchEnd', touchPoints: want ? [at] : [] });
      else await (want ? page.mouse.down() : page.mouse.up());
    };
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      await hold(g.diver.y + g.diver.vy * 9 < g.gap);
      await page.waitForTimeout(16);
    }
    await hold(false);
  },
  // Losing needs no input: the diver floats up into the surface.
});
