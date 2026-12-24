import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Cast ahead of a fish; `hook` says whether to strike when it bites.
const angle = async (page, { hook, ms, mobile }) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    if (g.phase !== 'playing') break;
    const press = async (x, y) => {
      const box = await canvasBox(page);
      const at = [box.x + x * box.width / 800, box.y + y * box.height / 600];
      await (mobile ? page.touchscreen.tap(...at) : page.mouse.click(...at));
    };
    if (g.step === 'IDLE') {
      const spots = g.fish.map(f => ({ x: f.x + f.vx * 1.2, y: f.y })).filter(f => f.x > 180 && f.x < 760 && f.y < 550);
      if (spots.length) await press(spots[0].x, spots[0].y);
    } else if (g.step === 'BITE' && hook && !g.danger) await press(400, 400);
    await page.waitForTimeout(60);
  }
};

defineGameSuite({
  id: '2026-07-31',
  // Skilled play: cast at a fish and strike when it bites.
  play: (page, { mobile }) => angle(page, { hook: true, ms: 16000, mobile }),
  // Losing: let every fish get away.
  lose: page => angle(page, { hook: false, ms: 85000 }),
});
