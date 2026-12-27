import { defineGameSuite } from '../../scripts/game-suite.js';

// Head for the nearest crystal, but only along spots the beams will not sweep in the next half second.
function choose({ player, beams, crystals }, width, height) {
  const goal = [...crystals].sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
  const spots = [player];
  for (const step of [30, 70]) {
    for (let k = 0; k < 16; k++) {
      spots.push({ x: player.x + Math.cos((k / 16) * Math.PI * 2) * step, y: player.y + Math.sin((k / 16) * Math.PI * 2) * step });
    }
  }
  let best = null;
  for (const p of spots) {
    if (p.x < 12 || p.y < 12 || p.x > width - 12 || p.y > height - 12) continue;
    let cost = goal ? Math.hypot(p.x - goal.x, p.y - goal.y) : 0;
    for (const t of [0, 0.15, 0.3, 0.5]) {
      for (const b of beams) {
        const a = b.angle + b.speed * t;
        const gap = Math.abs(-(p.x - b.x) * Math.sin(a) + (p.y - b.y) * Math.cos(a));
        if (gap < 34) cost += (34 - gap) * 60;
      }
    }
    if (!best || cost < best.cost) best = { ...p, cost };
  }
  return best;
}

defineGameSuite({
  id: '2026-03-15',
  // Mouse on desktop; a held drag on a phone.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    if (mobile) {
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.down();
    }
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const s = await page.evaluate(() => {
        const g = window.__game;
        return { phase: g.phase, player: g.player, beams: g.beams, crystals: g.crystals };
      });
      if (s.phase !== 'playing') break;
      const p = choose(s, width, height);
      if (p) await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(30);
    }
    if (mobile) await page.mouse.up();
  },
  // Losing needs no input: the sweeping beams find an orb that stays put.
});
