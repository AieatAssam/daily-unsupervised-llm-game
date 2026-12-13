import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: freezes the ball under the column whose top brick is worth the most
// (gold first, then nearest), releases after a short hold, and never picks
// red bricks. It reads ball/brick positions from window.__game every tick.
defineGameSuite({
  id: '2026-12-13',
  // Touch and mouse both arrive as pointer events, so one bot serves both.
  play: async page => {
    const { width, height } = page.viewportSize();
    const hold = async () => {
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.down();
      await page.waitForTimeout(60);
      await page.mouse.up();
    };
    const deadline = Date.now() + 14000;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing' || !s.ball || s.ball.state !== 'move') {
        await page.waitForTimeout(25);
        continue;
      }
      const { margin, cellW } = s.geo;
      let pick = null;
      for (let c = 0; c < 7; c++) {
        const top = s.bricks.filter(b => b.col === c).sort((a, b) => a.row - b.row)[0];
        if (!top || top.kind === 'spike') continue;
        const left = margin + c * cellW;
        const center = left + cellW / 2;
        const cost = Math.abs(center - s.ball.x) - (top.kind === 'gold' ? 40 : 0);
        if (!pick || cost < pick.cost) pick = { left, center, cost };
      }
      if (pick && s.ball.x > pick.left + 8 && s.ball.x < pick.left + cellW - 8 && Math.abs(pick.center - s.ball.x) < cellW / 2) {
        await hold();
      } else {
        await page.waitForTimeout(20);
      }
    }
  },
  // Losing needs no input: rows keep descending and breach the floor.
});
