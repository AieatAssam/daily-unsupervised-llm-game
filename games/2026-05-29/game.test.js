import { defineGameSuite } from '../../scripts/game-suite.js';

const look = page => page.evaluate(() => {
  const { phase, score, canMove, me, guards, pad } = window.__game;
  return { phase, score, canMove, me, guards, pad };
});
const step = async (page, mobile, pad, dx, dy) => {
  if (mobile) return page.touchscreen.tap(pad.bx + dx * pad.bs, pad.by + dy * pad.bs);
  await page.keyboard.press(dx ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp');
};

defineGameSuite({
  id: '2026-05-29',
  // Skilled play: run to the vault while the guards are still blind to a new arrival.
  play: async (page, { mobile }) => {
    const end = Date.now() + 18000;
    while (Date.now() < end) {
      const { phase, score, canMove, me, pad } = await look(page);
      if (phase !== 'playing' || score > 0) break;
      if (canMove && (pad || !mobile)) await (me.x > me.y ? step(page, mobile, pad, 0, 1) : step(page, mobile, pad, 1, 0));
      else await page.waitForTimeout(100);
    }
  },
  // Losing: walk into the nearest guard's light three times.
  lose: async page => {
    const end = Date.now() + 80000;
    while (Date.now() < end) {
      const { phase, canMove, me, guards } = await look(page);
      if (phase !== 'playing') break;
      if (canMove) {
        const lit = guards.map(g => ({ x: Math.round(g.x + Math.cos(g.angle * Math.PI / 180)), y: Math.round(g.y + Math.sin(g.angle * Math.PI / 180)) }))
          .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
        const dx = Math.sign(lit.x - me.x), dy = Math.sign(lit.y - me.y);
        if (dx) await step(page, false, null, dx, 0);
        else if (dy) await step(page, false, null, 0, dy);
      }
      await page.waitForTimeout(60);
    }
  },
});
