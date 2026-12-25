import { defineGameSuite } from '../../scripts/game-suite.js';

const feedback = (secret, guess) => {
  const gold = guess.filter((c, i) => c === secret[i]).length;
  const shared = [...new Set(guess)].reduce((n, c) => n + Math.min(guess.filter(g => g === c).length, secret.filter(s => s === c).length), 0);
  return { gold, silver: shared - gold };
};

const enter = async (page, mobile, code) => {
  const press = id => page.getByTestId(id)[mobile ? 'tap' : 'click']({ force: true, timeout: 3000 });
  for (const [slot, colour] of code.entries()) {
    await press(`colour-${colour}`);
    await press(`slot-${slot}`);
  }
  await press('submit');
};

defineGameSuite({
  id: '2026-03-22',
  // Skilled play: always guess a code that agrees with every answer so far.
  play: async (page, { mobile }) => {
    const end = Date.now() + 18000;
    while (Date.now() < end) {
      const { phase, score, pegs, colours, guesses, waiting } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || score > 0) break;
      if (!waiting) {
        const codes = Array.from({ length: colours ** pegs }, (_, n) => Array.from({ length: pegs }, (_, i) => Math.floor(n / colours ** i) % colours));
        const open = codes.filter(code => guesses.every(g => {
          const f = feedback(code, g.code);
          return f.gold === g.gold && f.silver === g.silver;
        }));
        await enter(page, mobile, guesses.length ? open[Math.floor(open.length / 2)] : [0, 0, 1, 2]);
      }
      await page.waitForTimeout(60);
    }
  },
  // Losing: a code that is never solved costs twelve seconds.
  lose: async page => {
    const end = Date.now() + 80000;
    while (Date.now() < end) {
      const { phase, pegs, waiting } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (!waiting) await enter(page, false, Array(pegs).fill(0)).catch(() => {}); // the clock can run out halfway
      await page.waitForTimeout(100);
    }
  },
});
