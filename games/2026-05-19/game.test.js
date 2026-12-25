import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const KEYS = { '0,-1': 'ArrowUp', '0,1': 'ArrowDown', '-1,0': 'ArrowLeft', '1,0': 'ArrowRight' };

defineGameSuite({
  id: '2026-05-19',
  // Skilled play: turn to the side with more room before hitting anything.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, bike } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (bike) {
        const [dx, dy] = bike.dir;
        const ahead = bike.room.find(r => r.dir[0] === dx && r.dir[1] === dy).free;
        const side = bike.room.filter(r => (r.dir[0] !== 0) !== (dx !== 0)).sort((a, b) => b.free - a.free)[0];
        if (ahead < 4 && side.free > ahead) {
          const [sx, sy] = side.dir;
          if (mobile) await page.touchscreen.tap(box.x + (bike.x + sx * 0.04) * box.width, box.y + (bike.y + sy * 0.05) * box.height);
          else await page.keyboard.press(KEYS[`${sx},${sy}`]);
        }
      }
      await page.waitForTimeout(90);
    }
  },
  // Losing needs no input: the bike runs into a wall three times.
});
