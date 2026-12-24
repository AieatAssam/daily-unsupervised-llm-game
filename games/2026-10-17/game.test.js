import { defineGameSuite } from '../../scripts/game-suite.js';

const game = page => page.evaluate(() => window.__game);

defineGameSuite({
  id: '2026-10-17',
  // Skilled play: climb the source column to the target's row, then turn towards it.
  play: async (page, { mobile }) => {
    const press = id => {
      const button = page.locator(`[data-testid="${id}"]`);
      return mobile ? button.tap() : button.click();
    };
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await game(page);
      if (g.phase !== 'playing') break;
      if (!g.placing || g.tiles) {
        await page.waitForTimeout(100);
        continue;
      }
      const { source, target } = g;
      const side = target.c < source.c ? 'left' : 'right';
      const step = target.c < source.c ? -1 : 1;
      const path = [];
      for (let r = source.r - 1; r > target.r; r--) path.push({ r, c: source.c, dir: 'up' });
      if (target.c !== source.c) {
        for (let c = source.c; c !== target.c; c += step) path.push({ r: target.r, c, dir: side });
      }
      for (const { r, c, dir } of path) {
        if ((await game(page)).dir !== dir) {
          await press(`dir-${dir}-btn`);
          await page.waitForFunction(d => window.__game.dir === d, dir, { timeout: 2000 }).catch(() => {});
        }
        await page.mouse.click(g.grid.x + (c + 0.5) * g.cell, g.grid.y + (r + 0.5) * g.cell);
        await page.waitForTimeout(30);
      }
      await press('ignite-btn');
      await page.waitForTimeout(200);
    }
  },
  // Losing needs no input: every round that times out costs a life.
});
