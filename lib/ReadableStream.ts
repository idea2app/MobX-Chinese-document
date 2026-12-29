ReadableStream.from ||= function <T>(source: AsyncIterable<T> | Iterable<T>) {
  const iterable = Object(source) as AsyncIterable<T> & Iterable<T>;
  const iterator = iterable[Symbol.asyncIterator]?.() ?? iterable[Symbol.iterator]();

  return new ReadableStream<T>({
    async pull(controller) {
      try {
        const { done, value } = await iterator.next();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    async cancel(reason) {
      await iterator.return?.(reason);
    }
  });
};

ReadableStream.prototype[Symbol.asyncIterator] ||= async function* <T>(this: ReadableStream<T>) {
  const reader = this.getReader();
  let done = false;
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) {
        done = true;
        return undefined;
      }
      yield result.value;
    }
  } finally {
    try {
      if (!done) await reader.cancel();
    } finally {
      reader.releaseLock();
    }
  }
};
