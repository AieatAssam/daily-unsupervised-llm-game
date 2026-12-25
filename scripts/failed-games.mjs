// Prints the ids of the games that failed in a playwright JSON report, one per line.
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const failed = new Set();
const idIn = text => String(text || '').match(/\d{4}-\d{2}-\d{2}/)?.[0];
const add = id => id && failed.add(id);

// Files that could not be loaded.
for (const e of report.errors || []) add(idIn(e.location?.file) || idIn(e.stack) || idIn(e.message));

// Per-game suites carry the id in the file name, the whole-arcade sweep in the test title.
const walk = (suite, file) => {
  for (const spec of suite.specs || []) if (!spec.ok) add(idIn(file) || idIn(spec.title));
  for (const child of suite.suites || []) walk(child, file);
};
for (const suite of report.suites || []) walk(suite, suite.file);

if (failed.size) console.log([...failed].sort().join('\n'));
