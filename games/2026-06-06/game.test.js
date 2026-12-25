import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const dropAt = async (page, mobile, x) => {
  const box = await canvasBox(page);
  const px = box.x + x * box.width, py = box.y + box.height / 2;
  if (mobile) return page.touchscreen.tap(px, py);
  await page.mouse.move(px, py);
  await page.mouse.click(px, py);
};

const dropAll = async (page, mobile, ms, columnFor) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { phase, ready, orb, orbs } = await page.evaluate(() => window.__game);
    if (phase !== 'playing') break;
    if (ready) await dropAt(page, mobile, columnFor(orb, orbs));
    await page.waitForTimeout(60);
  }
};

defineGameSuite({
  id: '2026-06-06',
  // Skilled play: give each size of orb a column of its own, so that equal orbs meet and merge.
  play: (page, { mobile }) => dropAll(page, mobile, 12000, orb => [0.08, 0.27, 0.52, 0.85][orb - 1]),
  // Losing: put each orb on the highest one of another size, so that nothing merges.
  lose: page => dropAll(page, false, 85000, (orb, orbs) =>
    orbs.filter(o => o.size !== orb).sort((a, b) => a.top - b.top)[0]?.x ?? 0.5),
});
