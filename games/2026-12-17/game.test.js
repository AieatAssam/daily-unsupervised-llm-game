import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-17',
  // Skilled play: watch each pulse, record the nodes it lights in order
  // (exactly what a human sees), then drag the same route back from the start.
  play: async (page, { mobile }) => {
    const deadline = Date.now() + 14000;
    while (Date.now() < deadline) {
      // Resolves with the lit sequence once the draw phase opens (or null on game over / timeout).
      const round = await page.evaluate(() => new Promise(resolve => {
        const limit = performance.now() + 15000;
        let collecting = false;
        let seq = [];
        const tick = () => {
          const g = window.__game;
          if (!g || g.phase !== 'playing' || performance.now() > limit) return resolve(null);
          if (g.stage === 'intro') { collecting = false; seq = []; }
          else if (g.stage === 'reveal') {
            collecting = true;
            for (const i of g.lit) if (!seq.includes(i)) seq.push(i);
          } else if (g.stage === 'draw' && collecting) {
            return resolve({ seq, nodes: g.nodes });
          }
          requestAnimationFrame(tick);
        };
        tick();
      }));
      if (!round || round.seq.length < 2) break;

      const at = i => round.nodes[i];
      const first = at(round.seq[0]);
      await page.mouse.move(first.x, first.y);
      await page.mouse.down();
      for (const i of round.seq.slice(1)) {
        const p = at(i);
        await page.mouse.move(p.x, p.y, { steps: mobile ? 6 : 4 });
      }
      await page.mouse.up();
    }
  },
  // Losing needs no input: an idle player runs out of draw time on every wire.
});
