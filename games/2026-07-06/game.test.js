import { defineGameSuite } from '../../scripts/game-suite.js';

// The shortest list of pours that leaves one colour in each vial.
const solve = start => {
  const key = vials => JSON.stringify([...vials.map(v => v.join())].sort());
  const done = vials => vials.every(v => v.length === 0 || (v.length === 4 && v.every(c => c === v[0])));
  const seen = new Set([key(start)]);
  let round = [{ vials: start, pours: [] }];
  while (round.length) {
    const next = [];
    for (const { vials, pours } of round) {
      if (done(vials)) return pours;
      for (let from = 0; from < vials.length; from++) for (let to = 0; to < vials.length; to++) {
        const top = vials[from].at(-1);
        if (from === to || !top || vials[to].length >= 4 || (vials[to].length && vials[to].at(-1) !== top)) continue;
        const after = vials.map(v => [...v]);
        while (after[from].at(-1) === top && after[to].length < 4) after[to].push(after[from].pop());
        const k = key(after);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ vials: after, pours: [...pours, [from, to]] });
      }
    }
    round = next;
  }
  return [];
};

defineGameSuite({
  id: '2026-07-06',
  // Skilled play: work the first puzzle out, then pour.
  play: async (page, { mobile }) => {
    const { vials, level } = await page.evaluate(() => window.__game);
    for (const i of solve(vials).flat()) {
      const vial = page.getByTestId(`vial-${i}`);
      await (mobile ? vial.tap({ force: true }) : vial.click({ force: true }));
      await page.waitForTimeout(60);
    }
    await page.waitForFunction(l => window.__game.level > l, level, { timeout: 5000 });
  },
  // Losing needs no input: the clock runs out.
});
