import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-02',
  // Skilled play: turn towards the food without hitting a wall or the tail.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    let last = '';
    while (Date.now() < end) {
      const turn = await page.evaluate(() => {
        const { phase, board } = window.__game;
        if (phase !== 'playing') return null;
        const { cols, rows, snake, dir, food } = board, head = snake[0];
        const free = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !snake.some(s => s.x === x && s.y === y);
        const ways = [['Up', 0, -1], ['Down', 0, 1], ['Left', -1, 0], ['Right', 1, 0]]
          .filter(([, x, y]) => !(x === -dir.x && y === -dir.y) && free(head.x + x, head.y + y))
          .sort((a, b) => Math.hypot(head.x + a[1] - food.x, head.y + a[2] - food.y) - Math.hypot(head.x + b[1] - food.x, head.y + b[2] - food.y));
        return ways.length ? { way: ways[0][0], at: `${head.x},${head.y}`, same: ways[0][1] === dir.x && ways[0][2] === dir.y } : {};
      });
      if (!turn) break;
      if (turn.way && !turn.same && turn.at !== last) {
        last = turn.at;
        if (mobile) await page.getByTestId(`dpad-${turn.way.toLowerCase()}`).tap();
        else await page.keyboard.press(`Arrow${turn.way}`);
      }
      await page.waitForTimeout(15);
    }
  },
  // Losing needs no input: the coil runs into the wall.
});
