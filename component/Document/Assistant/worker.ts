import { TransformersJSWorkerHandler } from '@browser-ai/transformers-js';
import { env } from '@huggingface/transformers';

import { modelFiles, modelRevision } from './assets';
import { modelCache } from './cache';

env.remotePathTemplate = `{model}/resolve/${modelRevision}/`;
const wasm = env.backends.onnx.wasm;
const wasmPaths = wasm?.wasmPaths;
if (!wasm || !wasmPaths || typeof wasmPaths === 'string')
  throw new Error('无法配置 ONNX WebAssembly 运行时。');

const wasmFile = modelFiles.find(({ name }) => String(wasmPaths.wasm).endsWith(name));
if (!wasmFile) throw new Error('无法识别 ONNX WebAssembly 运行时。');
wasm.wasmPaths = { ...wasmPaths, wasm: new URL(wasmFile.url, location.href).href };
env.useWasmCache = false;
env.useCustomCache = true;
env.customCache = modelCache;

const fetchResource = env.fetch;
env.fetch = (input, init) => {
  if (modelFiles.some(({ url }) => new URL(url, location.href).href === String(input)))
    throw new Error('本地模型文件不可用，请重新下载。');
  return fetchResource(input, init);
};

const handler = new TransformersJSWorkerHandler();
const ready = modelCache.match(new URL(wasmFile.url, location.href).href).then(async response => {
  if (!response) throw new Error('本地 WebAssembly 运行时不可用，请重新下载。');
  wasm.wasmBinary = new Uint8Array(await response.arrayBuffer());
});
onmessage = event => {
  void ready
    .then(() => handler.onmessage(event))
    .catch(error => postMessage({ status: 'error', data: String(error) }));
};
