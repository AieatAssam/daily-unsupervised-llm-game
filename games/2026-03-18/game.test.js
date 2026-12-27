import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-18',
  // Turn the tower until the next gap lines up: arrow keys on desktop, sideways drags on a phone.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const canvas = await page.locator('canvas').boundingBox();
    const pxPerRadian = canvas.width / 400 / 0.012;
    let held = null;
    const hold = async key => {
      if (key === held) return;
      if (held) await page.keyboard.up(held);
      if (key) await page.keyboard.down(key);
      held = key;
    };
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, turn } = await page.evaluate(() => ({ phase: window.__game.phase, turn: window.__game.turn }));
      if (phase !== 'playing') break;
      if (mobile) {
        if (Math.abs(turn) > 0.2) {
          const dx = Math.max(-width / 3, Math.min(width / 3, turn * pxPerRadian));
          await page.mouse.move(width / 2, height * 0.8);
          await page.mouse.down();
          await page.mouse.move(width / 2 + dx, height * 0.8);
          await page.mouse.up();
        }
      } else {
        await hold(turn > 0.2 ? 'ArrowRight' : turn < -0.2 ? 'ArrowLeft' : null);
      }
      await page.waitForTimeout(16);
    }
    if (!mobile) await hold(null);
  },
  // Losing needs no input: rings with the gap in the wrong place take all three lives.
});
