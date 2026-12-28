/// <reference lib="esnext" />
/// <reference lib="webworker" />

import { defaultCache } from '@serwist/vite/worker';
import { NetworkOnly, Serwist, type PrecacheEntry } from 'serwist';

declare global {
  interface WorkerGlobalScope {
    __SW_MANIFEST?: (PrecacheEntry | string)[];
  }
}

declare const self: ServiceWorkerGlobalScope;

const worker = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    { matcher: ({ request }) => request.headers.has('Range'), handler: new NetworkOnly() },
    ...defaultCache
  ]
});

worker.addEventListeners();
