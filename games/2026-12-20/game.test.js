import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-20',
  // Skilled play: hold to extend the wire while the spark still needs it,
  // release to bank the pot before the heat gauge overflows.
  play: async (page, { mobile }) => {
    let held = false;
    const setHeld = async want => {
      if (want === held) return;
      held = want;
      if (mobile) (want ? await page.mouse.down() : await page.mouse.up());
      else (want ? await page.keyboard.down('Space') : await page.keyboard.up('Space'));
    };
    const until = Date.now() + 14000;
    while (Date.now() < until) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (!held && (g.lead < 200 || g.heat < 0.35)) await setHeld(true);
      else if (held && (g.heat >= 0.65 || g.pot >= 100)) await setHeld(false);
      await page.waitForTimeout(40);
    }
    await setHeld(false);
  },
  // Losing needs no input: an idle spark catches the tip three times.
});
