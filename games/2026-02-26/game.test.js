import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-26',
  // Skilled play: hop forward only when no car in the next lane will reach our column soon.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    const hop = async dir => {
      if (mobile) {
        const id = { up: '▲', left: '◄', right: '►' }[dir];
        await page.getByText(id, { exact: true }).tap();
      } else await page.keyboard.press({ up: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight' }[dir]);
    };
    const hits = (g, row, ahead) => {
      const cx = g.col * g.cell + g.cell * 0.2, cw = g.cell * 0.6;
      return g.traffic.some(v => {
        if (v.row !== row) return false;
        for (let f = 0; f <= ahead; f += 3) {
          let x = v.x + v.spd * v.dir * f;
          if (v.dir > 0 && x > g.W) x -= g.W + v.w;
          if (v.dir < 0 && x + v.w < 0) x += g.W + v.w;
          if (cx + 6 < x + v.w + 8 && cx + cw - 6 > x - 8) return true;
        }
        return false;
      });
    };
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (!hits(g, g.row - 1, 30) && !hits(g, g.row, 8)) await hop('up');
      await page.waitForTimeout(40);
    }
  },
  // Losing needs input: wait for a car to hit us, hopping forward blindly.
  lose: async page => {
    for (let i = 0; i < 80; i++) {
      if ((await page.evaluate(() => window.__game.phase)) === 'over') return;
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(150);
    }
  },
});
