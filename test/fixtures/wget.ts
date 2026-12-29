import assert from 'node:assert/strict';
import { appendFileSync, existsSync, statSync, writeFileSync } from 'node:fs';

const log = process.env.TEST_LOG;
if (!log) throw new Error('TEST_LOG is required');

const args = process.argv.slice(2);
assert.ok(args.includes('--continue'));

const output = args[args.indexOf('--output-document') + 1];
const offset = existsSync(output) ? statSync(output).size : 0;

if (process.env.FAIL_DOWNLOAD === '1') {
  writeFileSync(output, '1234');
  appendFileSync(log, 'partial\n');
  process.exitCode = 4;
} else if (process.env.EMPTY_DOWNLOAD === '1') {
  writeFileSync(output, '');
} else if (offset && process.env.NO_RANGE !== '1') {
  appendFileSync(output, '567890');
  appendFileSync(log, 'resumed\n');
} else {
  writeFileSync(output, '1234567890');
  appendFileSync(log, 'full\n');
}
