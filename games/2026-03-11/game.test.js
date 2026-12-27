import { defineGameSuite } from '../../scripts/game-suite.js';

const read = page => page.evaluate(() => {
  const g = window.__game;
  return { phase: g.phase, ship: g.ship, rocks: g.rocks };
});

// Which way to turn to face where the nearest rock will be; 'fire' once lined up.
function decide({ ship, rocks }) {
  const near = rocks.map(r => ({ ...r, d: Math.hypot(r.x - ship.x, r.y - ship.y) })).sort((a, b) => a.d - b.d)[0];
  if (!near) return null;
  const t = near.d / 11; // bullet flight time in frames
  const aim = Math.atan2(near.y + near.vy * t - ship.y, near.x + near.vx * t - ship.x);
  const off = Math.atan2(Math.sin(aim - ship.angle), Math.cos(aim - ship.angle));
  if (Math.abs(off) < Math.max(0.08, (near.r * 0.6) / near.d)) return 'fire';
  return off < 0 ? 'left' : 'right';
}

defineGameSuite({
  id: '2026-03-11',
  // Desktop holds arrow keys and Space; a phone holds the matching screen zone.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const zone = { left: 0.15, fire: 0.5, right: 0.85 };
    const key = { left: 'ArrowLeft', fire: 'Space', right: 'ArrowRight' };
    let held = null;
    const hold = async next => {
      if (next === held) return;
      if (mobile) {
        if (held) await page.mouse.up();
        if (next) {
          await page.mouse.move(zone[next] * width, height * 0.75);
          await page.mouse.down();
        }
      } else {
        if (held) await page.keyboard.up(key[held]);
        if (next) await page.keyboard.down(key[next]);
      }
      held = next;
    };
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const s = await read(page);
      if (s.phase !== 'playing') break;
      await hold(decide(s));
      await page.waitForTimeout(16);
    }
    await hold(null);
  },
  // Losing needs no input: rocks aimed at a drifting ship use up all three lives.
});
