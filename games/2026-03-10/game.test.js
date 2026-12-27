import { defineGameSuite } from '../../scripts/game-suite.js';

const read = page => page.evaluate(() => {
  const g = window.__game;
  return { phase: g.phase, board: g.board, piece: g.piece };
});

// Best landing spot for the falling piece: clear rows, avoid holes, stay low and flat.
function plan({ board, piece }) {
  const rows = board.length, cols = board[0].length;
  let best = null;
  piece.rotations.forEach((cells, rot) => {
    for (let x = 0; x < cols; x++) {
      if (cells.some(([cx]) => x + cx >= cols)) continue;
      const fits = y => cells.every(([cx, cy]) => y + cy < rows && !board[y + cy]?.[x + cx]);
      let y = 0;
      if (!fits(y)) continue;
      while (fits(y + 1)) y++;
      const next = board.map(r => [...r]);
      for (const [cx, cy] of cells) next[y + cy][x + cx] = 1;
      const lines = next.filter(r => r.every(Boolean)).length;
      const left = next.filter(r => !r.every(Boolean));
      const heights = [], holes = [];
      for (let c = 0; c < cols; c++) {
        const top = left.findIndex(r => r[c]);
        heights.push(top < 0 ? 0 : left.length - top);
        holes.push(top < 0 ? 0 : left.slice(top).filter(r => !r[c]).length);
      }
      const sum = a => a.reduce((n, v) => n + v, 0);
      const bumps = sum(heights.slice(1).map((h, i) => Math.abs(h - heights[i])));
      const value = 7.6 * lines - 0.51 * sum(heights) - 3.6 * sum(holes) - 0.18 * bumps;
      if (!best || value > best.value) best = { x, rot, value };
    }
  });
  return best;
}

// One move at a time: arrow keys on desktop, taps and swipes on a phone.
async function act(page, mobile, move) {
  if (!mobile) {
    return page.keyboard.press({ rotate: 'ArrowUp', left: 'ArrowLeft', right: 'ArrowRight', drop: 'Space' }[move]);
  }
  const canvas = page.locator('canvas');
  if (move === 'rotate') return canvas.tap();
  const box = await canvas.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const [dx, dy] = { left: [-60, 0], right: [60, 0], drop: [0, -80] }[move];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
}

defineGameSuite({
  id: '2026-03-10',
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      let s = await read(page);
      if (s.phase !== 'playing') break;
      const goal = plan(s);
      for (let i = 0; i < 14; i++) {
        s = await read(page);
        const move = s.piece.rot !== goal.rot ? 'rotate'
          : s.piece.x < goal.x ? 'right' : s.piece.x > goal.x ? 'left' : null;
        if (!move) break;
        await act(page, mobile, move);
        await page.waitForTimeout(30);
      }
      await act(page, mobile, 'drop');
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: untouched pieces stack up to the top in about a minute.
});
