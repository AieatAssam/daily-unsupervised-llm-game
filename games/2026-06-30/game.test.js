import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-30',
  // Skilled play: fall to the wall that has no spikes, and hover round the middle of a gate.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const flip = () => mobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, field } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const gate = field.gates[0];
      const pull = !gate ? field.pull : gate.side === 'top' ? 1 : gate.side === 'bottom' ? -1 : field.y > gate.middle ? -1 : 1;
      if (pull !== field.pull) await flip();
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: the spikes on the floor take the lives.
});
