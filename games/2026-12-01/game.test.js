import { defineGameSuite } from '../../scripts/game-suite.js';

// Wait until the game clock is `lead` seconds before the next beat (or the game ends).
const untilBeatNear = (page, lead) =>
  page.waitForFunction(
    l => window.__game.phase !== 'playing' || window.__game.nextBeat - window.__game.t <= l,
    lead,
    { polling: 'raf', timeout: 4000 },
  ).catch(() => {});

defineGameSuite({
  id: '2026-12-01',
  // Skilled play: hold the cannon of the lane with the most drones in its net
  // zone, then release exactly on the beat. One net per beat, lanes chosen by load.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      await untilBeatNear(page, 0.45);
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;

      const counts = s.lanes.map(l => s.drones.filter(d => d.lane === l.lane && d.netZone).length);
      const best = Math.max(...counts);
      if (best === 0) {                               // nothing to net this beat: let the beat pass
        await page.waitForFunction(nb => window.__game.nextBeat !== nb || window.__game.phase !== 'playing', s.nextBeat, { polling: 'raf', timeout: 3000 }).catch(() => {});
        continue;
      }
      const lane = s.lanes[counts.indexOf(best)];
      const target = s.nextBeat;

      // Press early enough for the cannon to charge, then release on the beat.
      await page.mouse.move(lane.x, lane.y);
      await page.mouse.down();
      await page.waitForFunction(t => window.__game.t >= t - 0.01, target, { polling: 'raf', timeout: 2000 }).catch(() => {});
      await page.mouse.up();
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: undeflected drones reach the core and cost all lives.
});
