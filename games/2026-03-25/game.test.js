import { defineGameSuite } from '../../scripts/game-suite.js';

// Hit every hole of this kind for a while: good targets score, bombs cost a life.
const smash = async (page, mobile, kind, ms) => {
  const end = Date.now() + ms;
  while (Date.now() < end && await page.evaluate(() => window.__game.phase) === 'playing') {
    const hole = await page.evaluate(kind => {
      const el = document.querySelector(`.hole-btn[data-kind=${kind}]`), r = el?.getBoundingClientRect();
      return r && { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, kind);
    if (hole) await (mobile ? page.touchscreen.tap(hole.x, hole.y) : page.mouse.click(hole.x, hole.y));
    await page.waitForTimeout(120);
  }
};

defineGameSuite({
  id: '2026-03-25',
  play: (page, { mobile }) => smash(page, mobile, 'good', 6000),
  lose: page => smash(page, false, 'bomb', 60000),
});
