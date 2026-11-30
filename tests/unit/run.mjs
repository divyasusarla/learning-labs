// Runs the unit tests in Node (used by GitHub Actions): node tests/unit/run.mjs
// The same tests also run in the browser as part of tests/index.html.
import { tests as learning } from './learning.test.js';
import { tests as number } from './number.test.js';

const all = [...learning, ...number];
let failed = 0;
for (const [name, fn] of all) {
  try { await fn(); console.log(`✓ ${name}`); }
  catch (e) { failed++; console.log(`✗ ${name}\n    ${e.message}`); }
}
console.log(`\n${all.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
