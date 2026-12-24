import { defineGameSuite } from '../../scripts/game-suite.js';

// Waits until a blade thrown now would land with the wanted clearance from the
// embedded ones, then throws it.
const throwWhen = async (page, wanted, mobile) => {
  const ok = await page.waitForFunction(([min, max]) => {
    const g = window.__game;
    if (g.phase !== 'playing') return true;
    if (!g.ready) return false;
    const full = Math.PI * 2;
    const landing = Math.PI / 2 - g.discAngle - g.spin * (g.flightFrames + 2);
    const gaps = g.blades.map(b => {
      const d = (((landing - b) % full) + full) % full;
      return Math.min(d, full - d);
    });
    const gap = Math.min(Math.PI, ...gaps);
    return gap >= min && gap <= max;
  }, wanted, { timeout: 4000 }).catch(() => null);
  if (!ok) return;
  const { width, height } = page.viewportSize();
  if (mobile) await page.touchscreen.tap(width / 2, height / 2);
  else await page.mouse.click(width / 2, height / 2);
  await page.waitForTimeout(80);
};
const playing = page => page.evaluate(() => window.__game.phase === 'playing');

defineGameSuite({
  id: '2026-05-15',
  // Skilled play: throw only into a clear part of the disc.
  play: async (page, { mobile }) => {
    const end = Date.now() + 11000;
    while (Date.now() < end && await playing(page)) await throwWhen(page, [0.25, 4], mobile);
  },
  // Losing: aim at blades that are already in the disc.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end && await playing(page)) await throwWhen(page, [0, 0.05]);
  },
});
