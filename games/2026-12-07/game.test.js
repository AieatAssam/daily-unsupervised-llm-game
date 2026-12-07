import { defineGameSuite } from '../../scripts/game-suite.js';

const BUCKET_Y = 600;
const SAFE_GAP = 56;

// Pick where the bucket should be next, from read-only state only.
function plan(s) {
  const bx = s.bucket.x;
  const threats = s.drops.filter(d => d.kind !== 'magma' && d.y > 230 && d.y < 596);
  const magma = s.drops.filter(d => d.kind === 'magma' && d.y > 200 && d.y < 585);

  // Magma is blocked if a threat sits between it and the bucket in its column.
  let best = null;
  for (const m of magma) {
    const blocked = threats.some(t => Math.abs(t.x - m.x) < 40 && t.y > m.y && t.y < 592);
    const cost = Math.abs(m.x - bx) + (blocked ? 400 : 0);
    if (!best || cost < best.cost) best = { x: m.x, cost };
  }

  // Immediate danger: a threat about to reach the bucket.
  const danger = threats.some(t => Math.abs(t.x - bx) < SAFE_GAP && t.y > 420);
  let tx = best ? best.x : bx;
  if (danger || (best && best.cost >= 400)) {
    let safe = null;
    for (let x = 46; x <= 329; x += 8) {
      const clear = !threats.some(t => Math.abs(t.x - x) < SAFE_GAP && t.y > 330);
      if (clear && (!safe || Math.abs(x - bx) < Math.abs(safe - bx))) safe = x;
    }
    if (safe !== null) tx = safe;
  }

  // Vent when a full-ish load can clear the ash closing in, or when the tank is full.
  const R = 46 + s.reservoir * 11;
  const ashInRange = threats.some(t => t.kind === 'ash' && Math.hypot(t.x - bx, t.y - BUCKET_Y) < R);
  const vent = s.reservoir >= s.ventMin && (s.reservoir >= s.reservoirCap || ashInRange);
  return { tx, vent };
}

defineGameSuite({
  id: '2026-12-07',
  // Skilled play: hold the bucket under magma, dodge ash, vent when the tank is
  // full or ash is about to land in it. Drags use page.mouse; vents are taps.
  play: async (page, { mobile }) => {
    const stage = page.locator('[data-testid="stage"]');
    const snap = () => page.evaluate(() => window.__game);
    const toPage = async (gx, gy) => {
      const b = await stage.boundingBox();
      return { x: b.x + (gx * b.width) / 375, y: b.y + (gy * b.height) / 667 };
    };

    let s = await snap();
    let p = await toPage(s.bucket.x, BUCKET_Y);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    let dragging = true;
    let lastVent = 0;
    const end = Date.now() + 14000;

    while (Date.now() < end) {
      s = await snap();
      if (s.phase !== 'playing') break;
      const { tx, vent } = plan(s);

      if (vent && Date.now() - lastVent > 300) {
        if (dragging) { await page.mouse.up(); dragging = false; }
        const b = await stage.boundingBox();
        if (mobile) {
          await stage.tap({ position: { x: (s.bucket.x * b.width) / 375, y: (200 * b.height) / 667 } });
        } else {
          await page.mouse.click(b.x + (s.bucket.x * b.width) / 375, b.y + (200 * b.height) / 667);
        }
        lastVent = Date.now();
        await page.waitForTimeout(40);
        s = await snap();
      }

      const target = await toPage(tx, BUCKET_Y);
      if (!dragging) {
        // Pointer-down inside the bucket zone starts a drag from the current spot.
        const here = await toPage(s.bucket.x, BUCKET_Y);
        await page.mouse.move(here.x, here.y);
        await page.mouse.down();
        dragging = true;
      }
      await page.mouse.move(target.x, target.y, { steps: 1 });
      await page.waitForTimeout(35);
    }
    if (dragging) await page.mouse.up();
  },
  // Losing needs no input: an idle bucket takes three ash hits.
});
