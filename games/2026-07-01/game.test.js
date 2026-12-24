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
  id: '2026-07-01',
  // Skilled play: stay behind the leading sheep and push it towards the gate.
  play: async (page, { mobile }) => {
    const steer = await pointer(page, mobile);
    const { width, height } = page.viewportSize();
    const end = Date.now() + 17000;
    while (Date.now() < end) {
      const { phase, sheep, gate } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const lead = sheep.sort((a, b) => b.x - a.x)[0];
      if (lead) {
        const dx = gate.x - lead.x, dy = (gate.y - lead.y) * 2, d = Math.hypot(dx, dy) || 1;
        await steer(Math.max(1, Math.min(width - 1, lead.x - dx / d * 40)), Math.max(1, Math.min(height - 1, lead.y - dy / d * 40)));
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: the sheep miss the gate, or the minute runs out.
});
