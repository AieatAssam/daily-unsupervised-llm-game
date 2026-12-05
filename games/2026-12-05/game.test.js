import { defineGameSuite } from '../../scripts/game-suite.js';

const COLS = 7, ROWS = 9;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// A cell is dangerous if a live car is on its lane and at or about to reach it.
function dangerous(state, c, r) {
  return state.cars.some(car => {
    if (!car.live) return false;
    if (car.axis === 'h' ? car.lane !== r : car.lane !== c) return false;
    const pos = car.axis === 'h' ? c : r;
    const d = (pos - car.p) * car.dir;   // >0: still ahead of the car
    return d > -0.6 && d < 1.6;
  });
}


// Breadth-first search over cells no car is about to reach, toward the nearest volt.
// Returns the first move of that path, or a safe neighbour when no volt is reachable.
function nextStep(state) {
  const safeNeighbour = () => {
    const safe = Object.entries(DIRS)
      .map(([name, [dc, dr]]) => ({ name, dc, dr, c: state.pen.c + dc, r: state.pen.r + dr }))
      .filter(o => o.c >= 0 && o.c < COLS && o.r >= 0 && o.r < ROWS && !dangerous(state, o.c, o.r));
    return safe.length ? safe[Math.floor(Math.random() * safe.length)] : null;
  };
  if (dangerous(state, state.pen.c, state.pen.r)) return safeNeighbour();
  if (!state.volts.length) return null;            // wait for a volt rather than burn power
  const volts = new Set(state.volts.map(v => `${v.c},${v.r}`));
  const prev = new Map([[`${state.pen.c},${state.pen.r}`, null]]);
  const queue = [[state.pen.c, state.pen.r]];
  let goal = null;
  while (queue.length && !goal) {
    const [c, r] = queue.shift();
    for (const [name, [dc, dr]] of Object.entries(DIRS)) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const k = `${nc},${nr}`;
      if (prev.has(k) || dangerous(state, nc, nr)) continue;
      prev.set(k, [`${c},${r}`, name]);
      if (volts.has(k)) { goal = k; break; }
      queue.push([nc, nr]);
    }
  }
  if (!goal) return null;
  let k = goal, move = null;
  while (prev.get(k)) { move = prev.get(k)[1]; k = prev.get(k)[0]; }
  return { name: move, dc: DIRS[move][0], dr: DIRS[move][1] };
}

defineGameSuite({
  id: '2026-12-05',
  // Skilled-ish play: walk toward the nearest volt, never step into a lane a car is about to reach.
  play: async (page, { mobile }) => {
    const deadline = Date.now() + 13000;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;
      const { c, r } = s.pen;
      const pick = nextStep(s);
      // With no power only a volt cell can be entered; otherwise wait for one.
      if (!pick || (s.power < 1 && !s.volts.some(v => v.c === c + pick.dc && v.r === r + pick.dr))) {
        await page.waitForTimeout(120);
        continue;
      }

      if (mobile) {
        // One swipe = one step: touch-style drag from the pen's cell toward the target.
        const g = s.grid;
        const x = g.x0 + c * g.cell, y = g.y0 + r * g.cell;
        const len = 40;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + pick.dc * len, y + pick.dr * len, { steps: 1 });
        await page.mouse.up();
      } else {
        await page.keyboard.press({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[pick.name]);
      }
      await page.waitForTimeout(160);
    }
  },
  // Losing needs no input: an idle walker stands in traffic lanes until the cars hit.
});
