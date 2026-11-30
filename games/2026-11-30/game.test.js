import { defineGameSuite } from '../../scripts/game-suite.js';

const DELTA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// A real swipe: press, drag past the threshold in the arrow's direction, release.
async function swipe(page, dir, area) {
  const [dx, dy] = DELTA[dir];
  const cx = area.x + area.w / 2, cy = area.y + area.h / 2;
  const sx = cx - dx * 40, sy = cy - dy * 40;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(sx + dx * 90, sy + dy * 90, { steps: 4 });
  await page.mouse.up();
}

defineGameSuite({
  id: '2026-11-30',
  // Skilled play: swipe every note's arrow while it sits in the ring, never
  // swipe a decoy, and bank the pot once it is worth securing.
  play: async (page, { mobile }) => {
    const bank = page.locator('[data-testid="bank-btn"]');
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing' || !s.ring) break;

      const inRing = s.notes.filter(n => Math.abs(n.x - s.ring.x) <= s.ring.hit);
      const decoy = inRing.some(n => n.bomb);
      const target = inRing.find(n => !n.bomb);

      if (target && !decoy) {
        await swipe(page, target.dir, s.area);
      } else if (s.pot > 0 && (s.pot >= 400 || s.lives <= 1)) {
        if (mobile) await bank.tap(); else await bank.click();
      }
      await page.waitForTimeout(25);
    }
  },
  // Losing needs no input: unswiped notes drift past the ring and cost lives.
});
