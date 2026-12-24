// Puts the committed registry entries of the given game ids back, leaving every other entry alone.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const committed = new Map(
  JSON.parse(execSync('git show HEAD:games-registry.json', { maxBuffer: 1 << 26 })).map(g => [g.id, g]),
);
const ids = new Set(process.argv.slice(2));
const games = JSON.parse(readFileSync('games-registry.json', 'utf8'))
  .map(g => (ids.has(g.id) && committed.get(g.id)) || g);
writeFileSync('games-registry.json', JSON.stringify(games, null, 2) + '\n');
