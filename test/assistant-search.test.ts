import assert from 'node:assert/strict';
import { test } from 'node:test';

import { searchDocumentation, type PagefindSearchIndex } from '../component/Assistant/search.ts';

test('finds technical documentation when a natural-language query has no exact match', async () => {
  const queries: string[] = [];
  const page = {
    url: '/ecosystem/mobx-restful/',
    meta: { title: 'MobX RESTful' },
    content: 'npm install koajax mobx mobx-restful'
  };
  const index: PagefindSearchIndex = {
    async search(query) {
      queries.push(query);
      return { results: query === 'MobX RESTful API' ? [{ data: async () => page }] : [] };
    }
  };
  assert.deepEqual(await searchDocumentation(index, 'MobX 中咋封装 RESTful API？'), [page]);
  assert.deepEqual(queries, ['MobX 中咋封装 RESTful API？', 'MobX RESTful API']);
});

test('combines individual word matches when the complete question has no results', async () => {
  const page = { url: '/observable-state/', meta: { title: '可观察状态' } };
  const index: PagefindSearchIndex = {
    async search(query) {
      return { results: ['可观察', '状态'].includes(query) ? [{ data: async () => page }] : [] };
    }
  };
  assert.deepEqual(await searchDocumentation(index, '如何使用可观察状态？'), [page]);
});
