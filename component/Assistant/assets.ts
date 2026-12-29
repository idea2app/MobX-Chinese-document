import standardWasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

export const modelId = 'onnx-community/Qwen3-0.6B-ONNX';
export const modelRevision = '79346d370dfae34801d26993fda9ae2372900fd0';
export const modelDirectory = `mobx-assistant-qwen3-${modelRevision}`;
export const chunkSize = 8 * 1024 ** 2;

interface ModelFile {
  name: string;
  url: string;
  sourceURL?: string;
  size: number;
}
const mirror = import.meta.env.VITE_LLM_ASSET_BASE_URL;

const mirroredURL = (name: string, originalURL: string) =>
  mirror ? `${mirror.replace(/\/+$/, '')}/${name}` : originalURL;

export const modelFiles: ModelFile[] = [
  {
    name: 'tokenizer.json',
    url: `https://huggingface.co/${modelId}/resolve/${modelRevision}/tokenizer.json`,
    size: 9117040
  },
  {
    name: 'model_q4.onnx',
    sourceURL: `https://huggingface.co/${modelId}/resolve/${modelRevision}/onnx/model_q4.onnx`,
    url: mirroredURL(
      'model_q4.onnx',
      `https://huggingface.co/${modelId}/resolve/${modelRevision}/onnx/model_q4.onnx`
    ),
    size: 919096585
  },
  {
    name: 'ort-wasm-simd-threaded.asyncify.wasm',
    url: mirroredURL(
      'ort-wasm-simd-threaded.asyncify.wasm',
      'https://registry.npmmirror.com/onnxruntime-web/1.31.0-dev.20260914-8d85527a0/files/dist/ort-wasm-simd-threaded.asyncify.wasm'
    ),
    size: 26861777
  },
  { name: 'ort-wasm-simd-threaded.wasm', url: standardWasm, size: 14264838 }
];

export const findModelFile = (request: string) =>
  modelFiles.find(
    ({ url, sourceURL }) => new URL(url, location.href).href === request || sourceURL === request
  );
