import { chunkSize, modelDirectory, modelFiles } from './assets';

export const modelCache = {
  async match(request: string) {
    const file = modelFiles.find(({ url }) => new URL(url, location.href).href === request);

    if (!file) return (await caches.open('mobx-assistant-transformers')).match(request);

    const root = await navigator.storage.getDirectory();
    const directory = await root.getDirectoryHandle(modelDirectory);
    let offset = 0;
    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (offset >= file.size) {
          controller.close();
          return;
        }
        const handle = await directory.getFileHandle(`${file.name}.${offset}`);
        const chunk = await handle.getFile();
        const expected = Math.min(chunkSize, file.size - offset);

        if (chunk.size !== expected) throw new Error(`本地模型文件不完整：${file.name}`);
        offset += expected;
        controller.enqueue(new Uint8Array(await chunk.arrayBuffer()));
      }
    });

    return new Response(stream, { headers: { 'content-length': String(file.size) } });
  },
  async put(request: string, response: Response) {
    await (await caches.open('mobx-assistant-transformers')).put(request, response);
  }
};
