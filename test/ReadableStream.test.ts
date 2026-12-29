import assert from 'node:assert/strict';
import { after, test } from 'node:test';

const originalFrom = Object.getOwnPropertyDescriptor(ReadableStream, 'from');
const originalIterator = Object.getOwnPropertyDescriptor(
  ReadableStream.prototype,
  Symbol.asyncIterator
);
Reflect.deleteProperty(ReadableStream, 'from');
Reflect.deleteProperty(ReadableStream.prototype, Symbol.asyncIterator);

const polyfill = '../lib/ReadableStream.ts';
await import(polyfill);

after(() => {
  if (originalFrom) Object.defineProperty(ReadableStream, 'from', originalFrom);
  if (originalIterator)
    Object.defineProperty(ReadableStream.prototype, Symbol.asyncIterator, originalIterator);
});

test('fallback converts synchronous and asynchronous iterables into native streams', async () => {
  assert.deepEqual(await Array.fromAsync(ReadableStream.from('ab')), ['a', 'b']);
  async function* chunks() {
    yield 'a';
    yield 'b';
  }
  assert.deepEqual(await Array.fromAsync(ReadableStream.from(chunks())), ['a', 'b']);
});

test('stopping stream iteration cancels its source and releases its lock', async () => {
  let closed = false;

  async function* chunks() {
    try {
      yield 'a';
      yield 'b';
    } finally {
      closed = true;
    }
  }
  const stream = ReadableStream.from(chunks());

  for await (const chunk of stream) {
    assert.equal(chunk, 'a');
    break;
  }
  assert.equal(closed, true);
  assert.equal(stream.locked, false);
});
