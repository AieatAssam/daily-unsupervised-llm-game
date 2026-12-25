import { defineGameSuite } from '../../scripts/game-suite.js';

// Play the next second and a half in advance, pressing at the given steps. A soon caught orb is best, a fall is worst.
const foresee = ({ W, H, player, attached, rope, anchors, orbs }, presses) => {
  let { x, y, vx, vy } = player, on = anchors.find(a => a.id === attached), nearest = 1e4;
  for (let step = 0; step < 90; step++) {
    if (presses.includes(step)) {
      if (on) on = null;
      else {
        const far = a => Math.hypot(a.x - x, a.y - y);
        on = anchors.filter(a => far(a) < 260).sort((a, b) => far(a) - far(b))[0];
        if (on) rope = far(on);
      }
    }
    vy += on ? 0.38 : 0.209;
    if (on) {
      const d = Math.hypot(x - on.x, y - on.y) || 0.001, nx = (x - on.x) / d, ny = (y - on.y) / d;
      x -= nx * (d - rope) * 0.55; y -= ny * (d - rope) * 0.55;
      const along = vx * nx + vy * ny;
      vx -= along * nx; vy -= along * ny;
    } else { vx *= 0.998; vy *= 0.998; }
    x += vx; y += vy;
    if (x < 11) { x = 11; vx = Math.abs(vx) * 0.65; }
    if (x > W - 11) { x = W - 11; vx = -Math.abs(vx) * 0.65; }
    if (y > H + 40) return step - 5000;
    const gap = Math.min(...orbs.map(o => Math.hypot(o.x - x, o.y - y)));
    if (gap < 18) return 1000 - step;
    nearest = Math.min(nearest, gap);
  }
  return -nearest;
};

defineGameSuite({
  id: '2026-03-28',
  // Skilled play: press when that leads to an orb, or saves a fall.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, swing, score } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || score >= 60) break;
      const best = plans => Math.max(...plans.map(p => foresee(swing, p)));
      if (best([[1], [1, 14], [1, 28], [1, 42]]) > best([[], [10], [20], [30], [10, 40]]) + 15) {
        await (mobile ? page.touchscreen.tap(width / 2, height / 2) : page.keyboard.press('Space'));
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: the ball falls three times.
});
