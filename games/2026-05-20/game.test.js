import { defineGameSuite } from '../../scripts/game-suite.js';

const pick = async (page, mobile, choose) => {
  await page.waitForFunction(() => window.__game.canPick || window.__game.phase !== 'playing', null, { timeout: 20000 });
  const { phase, target, slots } = await page.evaluate(() => window.__game);
  if (phase !== 'playing') return;
  const card = page.getByTestId(`card-${choose(target, slots)}`);
  await (mobile ? card.tap() : card.click());
  await page.waitForFunction(() => !window.__game.canPick, null, { timeout: 5000 });
};

defineGameSuite({
  id: '2026-05-20',
  // Skilled play: never lose sight of the card.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 2; i++) await pick(page, mobile, target => target);
  },
  // Losing: point at the wrong card three times.
  lose: async page => {
    for (let i = 0; i < 3; i++) await pick(page, false, (target, slots) => (target + 1) % slots);
  },
});
