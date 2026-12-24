import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Hold on a point until the shot is charged to `power`, then let go.
const shoot = async (page, mobile, power) => {
  await page.waitForFunction(() => window.__game.ready || window.__game.phase === 'over', null, { timeout: 8000 });
  const { phase, aim } = await page.evaluate(() => window.__game);
  if (phase === 'over') return false;
  const box = await canvasBox(page), k = Math.min(box.width / 800, box.height / 600);
  const x = box.x + box.width / 2 + (aim.x - 0.5) * 800 * k;
  const y = box.y + box.height / 2 + (aim.y - 0.5) * 600 * k + (mobile ? 60 * k : 0);
  const cdp = mobile && await page.context().newCDPSession(page);
  if (mobile) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  else { await page.mouse.move(x, y); await page.mouse.down(); }
  await page.waitForFunction(power => window.__game.charge >= power, power, { timeout: 5000 });
  if (mobile) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await page.mouse.up();
  return true;
};

defineGameSuite({
  id: '2026-04-14',
  // Skilled play: allow for the wind, and shoot at half power.
  play: async (page, { mobile }) => {
    for (let shot = 0; shot < 3; shot++) await shoot(page, mobile, 0.55);
  },
  // Losing: shoot off the remaining arrows without charging them.
  lose: async page => { while (await shoot(page, false, 0)); },
});
