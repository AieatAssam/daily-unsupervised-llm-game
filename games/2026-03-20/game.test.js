import { defineGameSuite } from '../../scripts/game-suite.js';

// Hold until the ring is this full, then let go. Past 1 it overflows and costs a life.
const pulse = async (page, mobile, full) => {
  const { width, height } = page.viewportSize();
  const cdp = mobile && await page.context().newCDPSession(page);
  const { lives } = await page.evaluate(() => window.__game);
  if (mobile) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: width / 2, y: height * 0.7 }] });
  else { await page.mouse.move(width / 2, height * 0.7); await page.mouse.down(); }
  await page.waitForFunction(([full, lives]) => window.__game.full >= full || window.__game.lives !== lives, [full, lives], { timeout: 6000 });
  if (mobile) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await page.mouse.up();
  await page.waitForTimeout(700);
};

defineGameSuite({
  id: '2026-03-20',
  // Skilled play: let go while there is room.
  play: async (page, { mobile }) => { for (let n = 0; n < 5; n++) await pulse(page, mobile, 0.75); },
  // Losing: hold until the ring overflows.
  lose: async page => {
    for (let n = 0; n < 6 && await page.evaluate(() => window.__game.phase) === 'playing'; n++) await pulse(page, false, 2);
  },
});
