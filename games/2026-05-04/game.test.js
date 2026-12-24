import { defineGameSuite } from '../../scripts/game-suite.js';

// Steer with the mouse, or with a finger that stays on the screen.
const pointer = async (page, mobile) => {
  if (!mobile) return (x, y) => page.mouse.move(x, y);
  const cdp = await page.context().newCDPSession(page);
  let down = false;
  return async (x, y) => {
    await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
    down = true;
  };
};

defineGameSuite({
  id: '2026-05-04',
  // Skilled play: stay in the middle of the road.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const steer = mobile && await pointer(page, true);
    const end = Date.now() + 12000;
    let held = null;
    while (Date.now() < end) {
      const { phase, drift } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const want = Math.abs(drift) < 12 ? null : drift > 0 ? 'ArrowRight' : 'ArrowLeft';
      if (want !== held && (want || !mobile)) {
        if (mobile) await steer(width * (want === 'ArrowRight' ? 0.8 : 0.2), height * 0.6);
        else {
          if (held) await page.keyboard.up(held);
          if (want) await page.keyboard.down(want);
        }
        held = want;
      }
      await page.waitForTimeout(40);
    }
    if (held && !mobile) await page.keyboard.up(held);
  },
  // Losing needs no input: the road bends away three times.
});
