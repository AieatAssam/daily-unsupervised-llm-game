import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Turn the mirror so that the next beam ends in a crystal: of its own colour, or of another one.
const deflect = async (page, { mobile, match, ms }) => {
  const box = await canvasBox(page);
  const cdp = mobile ? await page.context().newCDPSession(page) : null;
  let down = false;
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(match => {
      const { phase, field, beams, crystals } = window.__game;
      if (phase !== 'playing') return { over: true };
      const cx = field.w / 2, cy = field.h / 2;
      const beam = beams.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0];
      if (!beam) return {};
      const v = Math.hypot(beam.vx, beam.vy), dx = beam.vx / v, dy = beam.vy / v;
      const px = cx - dx * field.mirror, py = cy - dy * field.mirror;
      let best = null;
      for (let i = 2; i < 198; i++) {
        const angle = (i / 200 - 0.5) * Math.PI * 0.9;
        const nx = Math.sin(angle), ny = -Math.cos(angle), dot = dx * nx + dy * ny;
        const rx = dx - 2 * dot * nx, ry = dy - 2 * dot * ny;
        const first = crystals.map(c => {
          const along = (c.x - px) * rx + (c.y - py) * ry;
          return { along, off: Math.abs((c.x - px) * ry - (c.y - py) * rx), same: c.color === beam.color };
        }).filter(c => c.along > 0 && c.off < field.crystal).sort((a, b) => a.along - b.along)[0];
        if (first && first.same === match && (!best || first.off < best.off)) best = { off: first.off, at: i / 200 };
      }
      return best || {};
    }, match);
    if (g.over) break;
    if (g.at !== undefined) {
      const x = box.x + box.width * g.at, y = box.y + box.height / 2;
      if (cdp) await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
      else await page.mouse.move(x, y);
      down = true;
    }
    await page.waitForTimeout(60);
  }
};

defineGameSuite({
  id: '2026-07-18',
  // Skilled play: send every beam to a crystal of its colour.
  play: (page, { mobile }) => deflect(page, { mobile, match: true, ms: 17000 }),
  // Losing: send every beam to a crystal of the wrong colour.
  lose: page => deflect(page, { mobile: false, match: false, ms: 85000 }),
});
