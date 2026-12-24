import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-26',
  // Skilled play: take the colour of the next gate.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, orb, gate } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (gate !== null && gate !== orb) {
        if (mobile) await page.getByTestId('color').nth(gate).tap();
        else await page.keyboard.press(`Digit${gate + 1}`);
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing: always take another colour.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, orb, gate } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (gate !== null && gate === orb) await page.keyboard.press(`Digit${(gate + 1) % 4 + 1}`);
      await page.waitForTimeout(80);
    }
  },
});
