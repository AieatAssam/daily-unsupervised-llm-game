import { defineGameSuite } from '../../scripts/game-suite.js';

// Drag through the points with the mouse, or with a real finger on a phone.
const drag = async (page, mobile, points) => {
  if (!mobile) {
    await page.mouse.move(points[0].x, points[0].y);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(p.x, p.y);
    await page.mouse.up();
    return;
  }
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  await touch('touchStart', points[0]);
  for (const p of points.slice(1)) await touch('touchMove', p);
  await touch('touchEnd');
  await cdp.detach();
};

defineGameSuite({
  id: '2026-08-14',
  // Skilled play: drag the lowest packet to the chute of its colour.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const move = await page.evaluate(() => {
        if (window.__game.phase !== 'playing') return null;
        const middle = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
        const top = document.querySelector('[data-testid="play-area"]').getBoundingClientRect().top;
        const packet = [...document.querySelectorAll('.packet')].filter(el => middle(el).y > top + 20)
          .sort((a, b) => middle(b).y - middle(a).y)[0];
        if (!packet) return [];
        return [middle(packet), middle(document.querySelector(`.chute[data-color="${packet.dataset.color}"]`))];
      });
      if (!move) break;
      if (move.length) await drag(page, mobile, move);
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: three packets reach the bottom.
});
