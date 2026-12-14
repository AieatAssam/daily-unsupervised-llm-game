import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: tap the vent closest to erupting whose colour differs from the last
// tap (avoidHue). Repeats break the chain, so it never picks the avoided colour.
async function nextTarget(page) {
  return page.evaluate(() => {
    const g = window.__game;
    const eligible = (g.vents || []).filter(v => v.hue !== g.avoidHue);
    if (!eligible.length) return null;
    eligible.sort((a, b) => a.ttl - b.ttl);
    const v = eligible[0];
    return { x: v.x, y: v.y };
  });
}

defineGameSuite({
  id: '2026-12-14',
  // Play well for ~14s: always tap the most urgent vent of a different colour.
  play: async (page, { mobile }) => {
    const until = Date.now() + 14000;
    while (Date.now() < until) {
      const phase = await page.evaluate(() => window.__game.phase);
      if (phase !== 'playing') break;
      const t = await nextTarget(page);
      if (t) {
        if (mobile) await page.locator('canvas').tap({ position: { x: t.x, y: t.y } });
        else await page.mouse.click(t.x, t.y);
        await page.waitForTimeout(90);
      } else {
        await page.waitForTimeout(60);
      }
    }
  },
  // Losing needs no input: unattended vents erupt and cost all three lives.
});
