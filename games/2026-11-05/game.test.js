import { defineGameSuite } from '../../scripts/game-suite.js';

// Drags (dx, dy) across the middle of the stage and lets go: that is one putt.
const putt = async (page, dx, dy) => {
  const { stage } = await page.evaluate(() => window.__game);
  await page.mouse.move(stage.x - dx / 2, stage.y - dy / 2);
  await page.mouse.down();
  await page.mouse.move(stage.x + dx / 2, stage.y + dy / 2, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(100);
};
const ready = page => page
  .waitForFunction(() => window.__game.ready || window.__game.phase === 'over', null, { timeout: 8000 })
  .then(() => page.evaluate(() => window.__game));

defineGameSuite({
  id: '2026-11-05',
  // Skilled play: putt at the hole, varying the line a little when a bumper is in the way.
  play: async page => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await ready(page);
      if (g.phase !== 'playing') break;
      const angle = Math.atan2(g.hole.y - g.ball.y, g.hole.x - g.ball.x) + (g.strokes ? (Math.random() - 0.5) * 0.5 : 0);
      await putt(page, Math.cos(angle) * 125, Math.sin(angle) * 125);
    }
  },
  // Losing: tap the ball into the near cushion until the putts run out.
  lose: async page => {
    for (let i = 0; i < 40; i++) {
      if ((await ready(page)).phase === 'over') break;
      await putt(page, 0, 15);
    }
  },
});
