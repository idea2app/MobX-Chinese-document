import {
  HTTPClient,
  type Context,
  type DownloadOptions,
  type Request,
  type TransferProgress
} from 'koajax';

export class SizedHTTPClient extends HTTPClient<Context> {
  constructor(readonly size: number) {
    super({ responseType: 'arraybuffer' });
  }

  private async *readResponse(
    response: Response,
    url: string,
    start: number,
    end: number,
    chunkSize: number
  ) {
    if (!response.body) throw new Error(`下载响应为空：${url}`);

    let loaded = start;
    let buffer = new Uint8Array(Math.min(end - loaded, chunkSize));
    let filled = 0;

    for await (const data of response.body) {
      for (let position = 0; position < data.length;) {
        if (loaded >= end) throw new Error(`下载范围不正确：${url}`);

        const length = Math.min(buffer.length - filled, data.length - position);
        buffer.set(data.subarray(position, position + length), filled);
        filled += length;
        position += length;

        if (filled === buffer.length) {
          loaded += filled;
          yield {
            total: this.size,
            loaded,
            percent: (loaded / this.size) * 100,
            buffer: buffer.buffer
          };
          buffer = new Uint8Array(Math.min(chunkSize, end - loaded));
          filled = 0;
        }
      }
    }
    if (loaded !== end) throw new Error(`下载不完整：${url}`);
  }

  override async *download(
    path: Request['path'],
    {
      headers,
      chunkSize = 1024 ** 2,
      range: [start = 0, end = this.size] = [],
      signal,
      withCredentials
    }: DownloadOptions = {}
  ): AsyncGenerator<TransferProgress> {
    const url = new URL(path, this.baseURI).href;
    if (!Number.isSafeInteger(chunkSize) || chunkSize <= 0)
      throw new RangeError('分片大小必须为正整数。');
    if (
      !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) ||
      start < 0 ||
      end > this.size ||
      start > end
    )
      throw new RangeError('下载范围不正确。');
    let offset = start;

    while (offset < end) {
      const requestEnd = Math.min(offset + chunkSize, end);
      const requestHeaders = new Headers(headers);
      requestHeaders.set('Range', `bytes=${offset}-${requestEnd - 1}`);
      const response = await fetch(url, {
        headers: requestHeaders,
        credentials: withCredentials ? 'include' : 'omit',
        signal
      });
      if (!response.ok) throw new Error(`下载请求失败（${response.status}）：${url}`);

      if (response.status === 200) {
        offset = 0;
      } else if (response.status === 206) {
        const range = response.headers.get('Content-Range');
        if (range && range !== `bytes ${offset}-${requestEnd - 1}/${this.size}`)
          throw new Error(`下载范围不正确：${url}`);
      } else {
        throw new Error(`下载响应状态不正确（${response.status}）：${url}`);
      }

      for await (const progress of this.readResponse(
        response,
        url,
        offset,
        response.status === 200 ? this.size : requestEnd,
        chunkSize
      )) {
        offset = progress.loaded;
        yield progress;
      }
    }
  }
}
