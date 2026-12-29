import { appendFileSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

const log = process.env.TEST_LOG;
if (!log) throw new Error('TEST_LOG is required');

const [, , , , file, destination] = process.argv;
if (
  readFileSync(file, 'utf8') !== '1234567890' ||
  destination !== 's3://bucket/models/v1/' + basename(file)
)
  process.exit(1);

appendFileSync(log, 'upload:' + basename(file) + '\n');

if (process.env.FAIL_UPLOAD === '1') process.exitCode = 1;
