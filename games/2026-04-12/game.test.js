import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-12',
  // Skilled play: sprint with alternate feet, and jump so that the top of the leap is over the hurdle.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const press = side => mobile
      ? page.touchscreen.tap(width * { L: 0.15, R: 0.85, jump: 0.5 }[side], height * 0.4)
      : page.keyboard.press({ L: 'ArrowLeft', R: 'ArrowRight', jump: 'Space' }[side]);
    const end = Date.now() + 14000;
    let foot = 'L', stepped = 0;
    while (Date.now() < end) {
      const { phase, hurdle } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (hurdle !== null && hurdle !== undefined && hurdle < 260) await press('jump');
      else if (Date.now() - stepped > 200) {
        await press(foot);
        stepped = Date.now();
        foot = foot === 'L' ? 'R' : 'L';
      }
      await page.waitForTimeout(25);
    }
  },
  // Losing needs no input: the runner trips over three hurdles.
});
