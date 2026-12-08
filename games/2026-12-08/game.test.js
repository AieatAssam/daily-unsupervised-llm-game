import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: sweep ends on a rival bar; cut just before the sweep reaches it.
const playBot = async (page, { mobile }) => {
  const stage = page.locator('[data-testid="stage"]');
  const tapOnce = () => (mobile ? stage.tap() : stage.click());
  const deadline = Date.now() + 14000;
  while (Date.now() < deadline) {
    const s = await page.evaluate(() => {
      const g = window.__game;
      return g && g.phase === 'playing' ? { segs: g.segs, head: g.head } : null;
    });
    if (!s) break;
    const hi = Math.floor(s.head);
    if (s.segs[hi] === 'r') await tapOnce();
    await page.waitForTimeout(25);
  }
};

defineGameSuite({
  id: '2026-12-08',
  // Skilled play: cut each sweep right before the next rival bar, banking gold.
  play: playBot,
  // Losing needs no input: an idle sweep runs into rivals and forced cuts cost lives.
});
