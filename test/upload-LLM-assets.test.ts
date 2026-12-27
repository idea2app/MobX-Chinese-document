import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const script = fileURLToPath(new URL('../.github/scripts/upload-LLM-assets.ts', import.meta.url));
const fixtures = fileURLToPath(new URL('./fixtures/', import.meta.url));

test('resumes downloads and retries failed uploads before clearing the cache', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'LLM-assets-test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));

  const bin = join(directory, 'bin');
  const cache = join(directory, 'cache');
  const log = join(directory, 'log');
  await mkdir(bin);
  await mkdir(cache);
  await writeFile(
    join(directory, '.env'),
    'VITE_LLM_ASSET_BASE_URL=https://cdn.example.test/models/v1\nR2_BUCKET=bucket\n'
  );
  await writeFile(join(directory, 'LLM-links.txt'), 'https://source.example.test/model.onnx\n');

  for (const name of ['curl', 'aws']) {
    const windows = process.platform === 'win32';
    const command = join(bin, `${name}${windows ? '.cmd' : ''}`);
    await writeFile(
      command,
      windows
        ? `@echo off\r\n"%TEST_NODE%" "%TEST_FIXTURES%\\${name}.ts" %*\r\n`
        : `#!/bin/sh\nexec "$TEST_NODE" "$TEST_FIXTURES/${name}.ts" "$@"\n`
    );
    if (!windows) await chmod(command, 0o755);
  }

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${bin}${delimiter}${process.env.PATH}`,
    TEST_NODE: process.execPath,
    TEST_FIXTURES: fixtures,
    TEST_LOG: log,
    LLM_DOWNLOAD_DIR: cache,
    R2_ACCOUNT_ID: 'account',
    AWS_ACCESS_KEY_ID: 'test',
    AWS_SECRET_ACCESS_KEY: 'test'
  };
  delete env.VITE_LLM_ASSET_BASE_URL;
  delete env.R2_BUCKET;
  delete env.FAIL_UPLOAD;

  const run = (extra = {}) =>
    execute(process.execPath, [script], { cwd: directory, env: { ...env, ...extra } });

  const failure = await run({ FAIL_UPLOAD: '1' }).then(
    () => undefined,
    (error: Error & { stderr?: string }) => error
  );
  assert.ok(failure, '上传失败时命令应返回错误');
  await readFile(join(cache, 'model.onnx.complete')).catch(() =>
    assert.fail(failure.stderr || failure.message)
  );
  assert.equal(await readFile(join(cache, 'model.onnx.complete'), 'utf8'), '');
  await run();
  await assert.rejects(readFile(join(cache, 'model.onnx')));
  await assert.rejects(readFile(join(cache, 'model.onnx.complete')));
  await writeFile(join(cache, 'model.onnx'), '1234567890');
  await run();
  assert.equal(
    await readFile(log, 'utf8'),
    'partial\nresumed\nupload:model.onnx\nupload:model.onnx\nupload:model.onnx\n'
  );
  await writeFile(
    join(directory, 'LLM-links.txt'),
    'https://source.example.test/model.onnx\r\n\r\nhttps://source.example.test/runtime.wasm'
  );
  for (const name of ['model.onnx', 'runtime.wasm']) {
    await writeFile(join(cache, name), '1234567890');
    await writeFile(join(cache, `${name}.complete`), '');
  }
  await run();
  assert.ok((await readFile(log, 'utf8')).endsWith('upload:model.onnx\nupload:runtime.wasm\n'));
});
