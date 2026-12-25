import { defineGameSuite } from '../../scripts/game-suite.js';

// Keep the needle at a spot on the track that is worked out from where the zone is.
const follow = async (page, spot, ms, mobile) => {
  const end = Date.now() + ms;
  let down = false;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    if (g.phase !== 'playing') break;
    const x = g.track.x + g.track.w * spot(g.zone), y = g.track.y + g.track.h / 2;
    if (mobile) await page.touchscreen.tap(x, y);
    else {
      await page.mouse.move(x, y);
      if (!down) await page.mouse.down();
      down = true;
    }
    await page.waitForTimeout(50);
  }
  if (down) await page.mouse.up();
};

defineGameSuite({
  id: '2026-09-19',
  // Skilled play: keep the needle in the middle of the zone.
  play: (page, { mobile }) => follow(page, zone => zone, 9000, mobile),
  // Losing: sit at the far end of the track from the zone.
  lose: page => follow(page, zone => (zone > 0.5 ? 0.05 : 0.95), 80000),
});
