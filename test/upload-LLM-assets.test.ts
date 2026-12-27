import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, delimiter, dirname, join } from 'node:path';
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

  for (const name of ['wget', 'aws']) {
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
  delete env.NO_RANGE;
  delete env.FAIL_DOWNLOAD;
  delete env.EMPTY_DOWNLOAD;

  const run = (extra = {}) =>
    execute(process.execPath, [script], { cwd: directory, env: { ...env, ...extra } });
  const cachedFile = (url: string) =>
    join(cache, createHash('sha256').update(url).digest('hex'), basename(new URL(url).pathname));
  const modelURL = 'https://source.example.test/model.onnx';
  const modelFile = cachedFile(modelURL);

  await assert.rejects(run({ FAIL_DOWNLOAD: '1' }));
  assert.equal(await readFile(modelFile, 'utf8'), '1234');
  await assert.rejects(readFile(`${modelFile}.complete`));

  const failure = await run({ FAIL_UPLOAD: '1' }).then(
    () => undefined,
    (error: Error & { stderr?: string }) => error
  );
  assert.ok(failure, '上传失败时命令应返回错误');
  await readFile(`${modelFile}.complete`).catch(() =>
    assert.fail(failure.stderr || failure.message)
  );
  assert.equal(await readFile(`${modelFile}.complete`, 'utf8'), '');
  await run();
  await assert.rejects(readFile(modelFile));
  await assert.rejects(readFile(`${modelFile}.complete`));
  assert.equal(
    await readFile(log, 'utf8'),
    'partial\nresumed\nupload:model.onnx\nupload:model.onnx\n'
  );
  await writeFile(
    join(directory, 'LLM-links.txt'),
    'https://source.example.test/model.onnx\r\n\r\nhttps://source.example.test/runtime.wasm'
  );
  for (const url of [modelURL, 'https://source.example.test/runtime.wasm']) {
    const file = cachedFile(url);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, '1234567890');
    await writeFile(`${file}.complete`, '');
  }
  await run();
  assert.ok((await readFile(log, 'utf8')).endsWith('upload:model.onnx\nupload:runtime.wasm\n'));

  await writeFile(join(directory, 'LLM-links.txt'), 'https://source.example.test/model.onnx\n');
  await writeFile(log, '');
  await mkdir(dirname(modelFile), { recursive: true });
  await writeFile(modelFile, '1234');
  await run({ NO_RANGE: '1' });
  assert.equal(await readFile(log, 'utf8'), 'full\nupload:model.onnx\n');

  await writeFile(log, '');
  await mkdir(dirname(modelFile), { recursive: true });
  await writeFile(modelFile, '1234');

  const newURL = 'https://source.example.test/v2/model.onnx';
  await writeFile(join(directory, 'LLM-links.txt'), `${newURL}\n`);
  await run();
  assert.equal(await readFile(log, 'utf8'), 'full\nupload:model.onnx\n');
  assert.equal(await readFile(modelFile, 'utf8'), '1234');

  await writeFile(log, '');
  await assert.rejects(run({ EMPTY_DOWNLOAD: '1' }), /下载文件为空/);
  assert.equal(await readFile(log, 'utf8'), '');
  await assert.rejects(readFile(`${cachedFile(newURL)}.complete`));
});
