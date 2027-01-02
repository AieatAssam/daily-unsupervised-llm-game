import { defineGameSuite } from '../../scripts/game-suite.js';

// Button test ids for touch, keyboard names for desktop.
const BTN = { up: 'up-btn', down: 'down-btn', left: 'left-btn', right: 'right-btn', place: 'place-btn', 0: 'colour-0', 1: 'colour-1', 2: 'colour-2' };
const KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', place: 'Space', 0: 'Digit1', 1: 'Digit2', 2: 'Digit3' };

// The colour a tick needs: what the player has learned, or an untried colour.
const needColour = (s, sym) => {
  if (s.known[sym] !== null && s.known[sym] !== undefined) return s.known[sym];
  const ruledOut = s.eliminated[sym] || [];
  return [0, 1, 2].find(c => !ruledOut.includes(c));
};

// Find the most urgent tick that still has an empty cell in reach of it.
function planNext(s) {
  const ticks = s.ticks.filter(t => t.x > 70).sort((a, b) => a.x - b.x);
  for (const t of ticks) {
    const used = new Set(s.cogs.filter(g => g.row === t.row).map(g => g.col));
    for (let c = s.board.cols - 1; c >= 0; c--) {
      const cx = s.board.x0 + c * s.board.cw + s.board.cw / 2;
      if (cx <= t.x - 6 && cx >= t.x - s.board.range && !used.has(c)) {
        return { row: t.row, col: c, colour: needColour(s, t.symbol) };
      }
    }
  }
  return null;
}

defineGameSuite({
  id: '2027-01-02',
  // Deduce each symbol's weakness by trial, place a cog of that colour in reach
  // of the most urgent tick, and let the cog fire. Wrong colours jam and teach.
  play: async (page, { mobile }) => {
    const act = async name => {
      if (mobile) await page.locator(`[data-testid="${BTN[name]}"]`).tap();
      else await page.keyboard.press(KEY[name]);
      await page.waitForTimeout(60); // let the frame loop expose the new state
    };
    const deadline = Date.now() + 12000;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;
      const plan = planNext(s);
      if (!plan) { await page.waitForTimeout(150); continue; }
      if (s.colour !== plan.colour) { await act(plan.colour); continue; }
      if (s.cursor.row < plan.row) { await act('down'); continue; }
      if (s.cursor.row > plan.row) { await act('up'); continue; }
      if (s.cursor.col < plan.col) { await act('right'); continue; }
      if (s.cursor.col > plan.col) { await act('left'); continue; }
      await act('place');
      await page.waitForTimeout(200);
    }
  },
});
