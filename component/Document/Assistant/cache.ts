import '../../../lib/ReadableStream';

import { chunkSize, findModelFile, modelDirectory } from './assets';

export const modelCache = {
  async match(request: string) {
    const file = findModelFile(request);

    if (!file) return (await caches.open('mobx-assistant-transformers')).match(request);

    const root = await navigator.storage.getDirectory();
    const directory = await root.getDirectoryHandle(modelDirectory);
    const { name, size } = file;

    async function* chunks() {
      for (let offset = 0; offset < size; offset += chunkSize) {
        const handle = await directory.getFileHandle(`${name}.${offset}`);
        const chunk = await handle.getFile();
        const expected = Math.min(chunkSize, size - offset);

        if (chunk.size !== expected) throw new Error(`本地模型文件不完整：${name}`);

        yield new Uint8Array(await chunk.arrayBuffer());
      }
    }
    const stream = ReadableStream.from(chunks());

    return new Response(stream, { headers: { 'content-length': String(file.size) } });
  },
  async put(request: string, response: Response) {
    await (await caches.open('mobx-assistant-transformers')).put(request, response);
  }
};
