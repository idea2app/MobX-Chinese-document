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

test('uses the previous question to retrieve the subject of a follow-up', async () => {
  const queries: string[] = [];
  const page = { url: '/ecosystem/mobx-restful/' };
  const index: PagefindSearchIndex = {
    async search(query) {
      queries.push(query);
      return { results: query === 'MobX RESTful API' ? [{ data: async () => page }] : [] };
    }
  };

  assert.deepEqual(
    await searchDocumentation(index, '怎么安装它？', 'MobX 中咋封装 RESTful API？'),
    [page]
  );
  assert.deepEqual(queries, ['MobX RESTful API']);
});

test('uses a single technical term when a natural-language search has no exact result', async () => {
  const queries: string[] = [];
  const page = { url: '/ecosystem/mobx-downloader/' };
  const index: PagefindSearchIndex = {
    async search(query) {
      queries.push(query);
      return { results: query === 'MobX-downloader' ? [{ data: async () => page }] : [] };
    }
  };

  assert.deepEqual(await searchDocumentation(index, 'MobX-downloader 怎么安装？'), [page]);
  assert.deepEqual(queries, ['MobX-downloader 怎么安装？', 'MobX-downloader']);
});

test('does not use a previous topic for a new question with an explicit subject', async () => {
  const queries: string[] = [];
  const page = { url: '/computeds/' };
  const index: PagefindSearchIndex = {
    async search(query) {
      queries.push(query);
      return { results: query === '这个 computed 怎么用？' ? [{ data: async () => page }] : [] };
    }
  };

  assert.deepEqual(
    await searchDocumentation(index, '这个 computed 怎么用？', 'MobX RESTful API 怎么用？'),
    [page]
  );
  assert.deepEqual(queries, ['这个 computed 怎么用？']);
});

test('does not confuse an explicit MobX question with a previous library', async () => {
  const queries: string[] = [];
  const page = { url: '/installation/' };
  const index: PagefindSearchIndex = {
    async search(query) {
      queries.push(query);
      return { results: query === '这个 MobX 怎么安装？' ? [{ data: async () => page }] : [] };
    }
  };

  assert.deepEqual(
    await searchDocumentation(index, '这个 MobX 怎么安装？', 'MobX-downloader 怎么用？'),
    [page]
  );
  assert.deepEqual(queries, ['这个 MobX 怎么安装？']);
});
