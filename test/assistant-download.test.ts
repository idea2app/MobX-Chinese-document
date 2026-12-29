import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { after, test } from 'node:test';

import { register } from 'tsx/esm/api';

const unregister = register();
const assetsURL =
  'data:text/javascript,export const chunkSize=8,modelDirectory="test",modelFiles=[{name:"model",url:"https://example.test/model",size:19}]';
const hooks = registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === './assets' && context.parentURL?.endsWith('/component/Assistant/download.ts')
      ? { url: assetsURL, shortCircuit: true }
      : nextResolve(specifier, context)
});
const { downloadModel } = await import('../component/Assistant/download.ts');
const originalFetch = globalThis.fetch;
const originalStorage = Object.getOwnPropertyDescriptor(navigator, 'storage');
const bytes = Uint8Array.from({ length: 19 }, (_, index) => index);

after(() => {
  globalThis.fetch = originalFetch;

  if (originalStorage) Object.defineProperty(navigator, 'storage', originalStorage);
  else Reflect.deleteProperty(navigator, 'storage');

  hooks.deregister();
  unregister();
});

function useStorage() {
  const chunks = new Map<string, Uint8Array<ArrayBuffer>>();
  const directory = {
    async getFileHandle(name: string, options?: { create?: boolean }) {
      if (!chunks.has(name) && !options?.create) throw new DOMException('Missing', 'NotFoundError');

      return {
        async getFile() {
          return new Blob([chunks.get(name) ?? new Uint8Array()]);
        },
        async createWritable() {
          return {
            async write(buffer: ArrayBuffer) {
              chunks.set(name, new Uint8Array(buffer));
            },
            async close() {},
            async abort() {}
          };
        }
      };
    }
  };
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: { getDirectory: async () => ({ getDirectoryHandle: async () => directory }) }
  });
  return chunks;
}

test('resumes range downloads without relying on HEAD content length', async () => {
  const chunks = useStorage();
  chunks.set('model.0', bytes.slice(0, 8));
  const requests: string[] = [];

  globalThis.fetch = async (_url, init) => {
    const range = new Headers(init?.headers).get('Range') ?? '';
    requests.push(range);
    const match = /^bytes=(\d+)-(\d+)$/.exec(range);
    assert.ok(match);
    const start = Number(match[1]);
    const end = Number(match[2]);

    return new Response(bytes.slice(start, end + 1), {
      status: 206,
      headers: start === 8 ? { 'Content-Range': `bytes ${start}-${end}/19` } : undefined
    });
  };
  const progress: number[] = [];
  await downloadModel((loaded: number) => progress.push(loaded));

  assert.deepEqual(requests, ['bytes=8-15', 'bytes=16-18']);
  assert.deepEqual(progress, [8, 16, 19]);
  assert.deepEqual(chunks.get('model.8'), bytes.slice(8, 16));
  assert.deepEqual(chunks.get('model.16'), bytes.slice(16));
  await downloadModel(() => {});
  assert.deepEqual(requests, ['bytes=8-15', 'bytes=16-18']);
});

test('preserves completed chunks after a network failure', async () => {
  const chunks = useStorage();
  globalThis.fetch = async (_url, init) => {
    const range = new Headers(init?.headers).get('Range');
    if (range === 'bytes=0-7') return new Response(bytes.slice(0, 8), { status: 206 });

    throw new Error('network interrupted');
  };
  await assert.rejects(
    downloadModel(() => {}),
    /network interrupted/
  );
  assert.deepEqual(chunks.get('model.0'), bytes.slice(0, 8));
  assert.equal(chunks.has('model.8'), false);

  const requests: string[] = [];
  globalThis.fetch = async (_url, init) => {
    const range = new Headers(init?.headers).get('Range') ?? '';
    requests.push(range);
    const match = /^bytes=(\d+)-(\d+)$/.exec(range);
    assert.ok(match);
    return new Response(bytes.slice(Number(match[1]), Number(match[2]) + 1), { status: 206 });
  };
  await downloadModel(() => {});
  assert.deepEqual(requests, ['bytes=8-15', 'bytes=16-18']);
});

test('streams a full response when the server ignores Range', async () => {
  const chunks = useStorage();
  chunks.set('model.0', new Uint8Array(8).fill(99));
  const requests: string[] = [];
  globalThis.fetch = async (_url, init) => {
    requests.push(new Headers(init?.headers).get('Range') ?? '');
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(bytes.slice(0, 3));
          controller.enqueue(bytes.slice(3, 12));
          controller.enqueue(bytes.slice(12));
          controller.close();
        }
      }),
      { status: 200 }
    );
  };
  await downloadModel(() => {});

  assert.deepEqual(requests, ['bytes=8-15']);
  assert.deepEqual(chunks.get('model.0'), bytes.slice(0, 8));
  assert.deepEqual(chunks.get('model.8'), bytes.slice(8, 16));
  assert.deepEqual(chunks.get('model.16'), bytes.slice(16));
});

test('rejects truncated or incorrectly ranged responses', async () => {
  useStorage();
  globalThis.fetch = async () => new Response(bytes.slice(0, 3), { status: 200 });
  await assert.rejects(
    downloadModel(() => {}),
    /下载不完整/
  );
  useStorage();
  globalThis.fetch = async () =>
    new Response(bytes.slice(0, 8), {
      status: 206,
      headers: { 'Content-Range': 'bytes 1-8/19' }
    });
  await assert.rejects(
    downloadModel(() => {}),
    /下载范围不正确/
  );
});
