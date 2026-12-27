import { HTTPDownloadTask } from 'mobx-downloader';
import { runInAction } from 'mobx';

import { chunkSize, modelDirectory, modelFiles } from './assets';

type ModelFile = (typeof modelFiles)[number];

export async function getModelDirectory() {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(modelDirectory, { create: true });
}

export async function getDownloadedSize(directory: FileSystemDirectoryHandle, file: ModelFile) {
  let offset = 0;

  while (offset < file.size) {
    try {
      const handle = await directory.getFileHandle(`${file.name}.${offset}`);
      const chunk = await handle.getFile();

      if (chunk.size !== Math.min(chunkSize, file.size - offset)) break;
      offset += chunk.size;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotFoundError') break;
      throw error;
    }
  }
  return offset;
}

class ModelDownloadTask extends HTTPDownloadTask {
  constructor(
    private directory: FileSystemDirectoryHandle,
    private file: ModelFile,
    private offset: number
  ) {
    super(file.url, `${modelDirectory}-${file.name}`);
  }

  private async writeChunk(offset: number, buffer: ArrayBuffer) {
    const handle = await this.directory.getFileHandle(`${this.file.name}.${offset}`, {
      create: true
    });
    const writer = await handle.createWritable();

    try {
      await writer.write(buffer);
      await writer.close();
    } catch (error) {
      await writer.abort();
      throw error;
    }
  }

  async *loadStream() {
    const { file } = this;
    let offset = this.offset;

    runInAction(() => (this.executing = true));
    try {
      for await (const progress of this.client.download(file.url, {
        range: [offset],
        chunkSize
      })) {
        const { buffer, loaded, total } = progress;
        const expected = Math.min(chunkSize, file.size - offset);

        if (total !== file.size || buffer.byteLength !== expected || loaded !== offset + expected)
          throw new Error(`模型文件下载范围不正确：${file.url}`);

        await this.writeChunk(offset, buffer);

        offset += expected;

        yield runInAction(() =>
          this.saveMeta({ total: file.size, loaded: offset, percent: (offset / file.size) * 100 })
        );
      }
      if (offset !== file.size) throw new Error(`模型文件下载不完整：${file.url}`);
    } finally {
      runInAction(() => (this.executing = false));
    }
  }
}

export async function downloadModel(onProgress: (loaded: number, total: number) => void) {
  const download = async () => {
    const directory = await getModelDirectory();
    const total = modelFiles.reduce((sum, file) => sum + file.size, 0);
    let completed = 0;

    for (const file of modelFiles) {
      const offset = await getDownloadedSize(directory, file);
      onProgress(completed + offset, total);

      if (offset < file.size) {
        const task = new ModelDownloadTask(directory, file, offset);
        const stream = await task.start();

        for await (const progress of stream) onProgress(completed + (progress.loaded ?? 0), total);
      }
      completed += file.size;
    }
  };
  if (navigator.locks) await navigator.locks.request(modelDirectory, download);
  else await download();
}
