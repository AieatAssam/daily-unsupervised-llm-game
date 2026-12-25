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
  id: '2026-07-10',
  // Skilled play: chase the nearest small orb, and run when a predator is close.
  play: async (page, { mobile }) => {
    const steer = await pointer(page, mobile);
    const { width, height } = page.viewportSize();
    const end = Date.now() + 13000;
    while (Date.now() < end) {
      const { phase, cell, prey, hunters } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const near = list => list.sort((a, b) => Math.hypot(a.x - cell.x, a.y - cell.y) - Math.hypot(b.x - cell.x, b.y - cell.y))[0];
      const hunter = near(hunters), orb = near(prey);
      const flee = hunter && Math.hypot(hunter.x - cell.x, hunter.y - cell.y) < 220;
      const goal = flee ? { x: 2 * cell.x - hunter.x, y: 2 * cell.y - hunter.y } : orb || cell;
      await steer(Math.max(5, Math.min(width - 5, goal.x)), Math.max(5, Math.min(height - 5, goal.y)));
      await page.waitForTimeout(50);
    }
  },
  // Losing needs no input: the predators find a cell that stays put.
});
