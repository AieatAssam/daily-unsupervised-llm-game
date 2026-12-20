import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-09',
  // Skilled play: raise the flipper on the ball's side as it drops into the flipper zone.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    let held = null;
    const hold = async side => {
      if (held === side) return;
      if (mobile) {
        if (held) await page.mouse.up();
        if (side) {
          const b = await page.locator(`[data-testid="${side}-btn"]`).boundingBox();
          await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
          await page.mouse.down();
        }
      } else {
        if (held) await page.keyboard.up(held === 'left' ? 'ArrowLeft' : 'ArrowRight');
        if (side) await page.keyboard.down(side === 'left' ? 'ArrowLeft' : 'ArrowRight');
      }
      held = side;
    };
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.step === 'ballLost') {
        await hold(null);
        if (mobile) await page.touchscreen.tap(200, 200); else await page.keyboard.press('Space');
        await page.waitForTimeout(200);
        continue;
      }
      const b = g.ball;
      const side = b.active && b.y > 520 && b.vy > -2 ? (b.x < 210 ? 'left' : 'right') : null;
      await hold(side);
      await page.waitForTimeout(16);
    }
    await hold(null);
  },
  // Losing: keep launching balls and never touch the flippers.
  lose: async page => {
    const end = Date.now() + 80000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase === 'over') return;
      if (g.step === 'ballLost') await page.keyboard.press('Space');
      await page.waitForTimeout(300);
    }
  },
});
