import asyncifyWasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import standardWasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

export const modelId = 'onnx-community/Qwen3-0.6B-ONNX';
export const modelRevision = '79346d370dfae34801d26993fda9ae2372900fd0';
export const modelDirectory = `mobx-assistant-qwen3-${modelRevision}`;
export const chunkSize = 8 * 1024 ** 2;

export const modelFiles = [
  {
    name: 'tokenizer.json',
    url: `https://huggingface.co/${modelId}/resolve/${modelRevision}/tokenizer.json`,
    size: 9117040
  },
  {
    name: 'model_q4.onnx',
    url: `https://huggingface.co/${modelId}/resolve/${modelRevision}/onnx/model_q4.onnx`,
    size: 919096585
  },
  { name: 'ort-wasm-simd-threaded.asyncify.wasm', url: asyncifyWasm, size: 26861777 },
  { name: 'ort-wasm-simd-threaded.wasm', url: standardWasm, size: 14264838 }
];
