import { appendFileSync, existsSync, statSync, writeFileSync } from 'node:fs';

const log = process.env.TEST_LOG;
if (!log) throw new Error('TEST_LOG is required');

const args = process.argv.slice(2);
const value = (key: string) => args[args.indexOf(key) + 1];

if (args.includes('--range')) {
  writeFileSync(
    value('--dump-header'),
    'HTTP/1.1 206 Partial Content\r\ncontent-range: bytes 0-0/10\r\n\r\n'
  );
  process.stdout.write('206');
} else {
  const output = value('--output');
  if (!existsSync(output) || !statSync(output).size) {
    writeFileSync(output, '1234');
    appendFileSync(log, 'partial\n');
    process.exitCode = 18;
  } else {
    appendFileSync(output, '567890');
    appendFileSync(log, 'resumed\n');
  }
}
