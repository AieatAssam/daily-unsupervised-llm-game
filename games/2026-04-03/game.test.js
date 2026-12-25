import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Drop a ball down the middle, where the jackpot is.
const drop = async (page, mobile) => {
  const box = await canvasBox(page);
  const x = box.x + box.width / 2, y = box.y + box.height * 0.1;
  await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  await page.waitForTimeout(400);
};

defineGameSuite({
  id: '2026-04-03',
  play: async (page, { mobile }) => {
    for (let ball = 0; ball < 3; ball++) await drop(page, mobile);
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 12000 }); // the balls take a while to land
  },
  // The game ends when the balls are used up.
  lose: async page => { for (let ball = 0; ball < 7; ball++) await drop(page, false); },
});
