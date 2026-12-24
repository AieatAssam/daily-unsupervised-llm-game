import { defineGameSuite } from '../../scripts/game-suite.js';

const press = (page, mobile, name) => mobile
  ? page.locator(`.ctrl-btn.${name}`).tap({ force: true })
  : page.keyboard.press(name === 'charge' ? 'ArrowUp' : 'ArrowDown');

defineGameSuite({
  id: '2026-06-15',
  // Skilled play: charge in the lower half of the green zone, vent near its top.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const { phase, heat, zone } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (heat < (zone[0] + zone[1]) / 2) await press(page, mobile, 'charge');
      else if (heat > zone[1] - 4) await press(page, mobile, 'vent');
      await page.waitForTimeout(120);
    }
  },
  // Losing: charge and never vent.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end && await page.evaluate(() => window.__game.phase) === 'playing') {
      await press(page, false, 'charge');
      await page.waitForTimeout(80);
    }
  },
});
