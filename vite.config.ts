import { fileURLToPath } from 'node:url';

import mdx from '@mdx-js/rollup';
import { serwist } from '@serwist/vite';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import vinext from 'vinext';
import { defaultClientConditions, defineConfig, perEnvironmentPlugin } from 'vite';

import { remarkRemoveFrontmatter } from './plugin/remark-frontmatter.ts';
import { documentationSearch } from './search/index.tsx';

const MDX = perEnvironmentPlugin('@mdx-js/rollup', ({ config }) => {
  const { transform } = mdx({
    development: config.command === 'serve',
    providerImportSource: '@document/MDXComponents',
    remarkPlugins: [remarkFrontmatter, remarkRemoveFrontmatter, remarkGfm]
  });

  return { name: '@mdx-js/rollup', transform };
});

export default defineConfig(({ mode }) => ({
  resolve: {
    conditions: ['onnxruntime-web-use-extern-wasm', ...defaultClientConditions],
    alias: {
      '@document/MDXComponents': fileURLToPath(
        new URL('./component/Document/MDXComponents.tsx', import.meta.url)
      )
    }
  },
  plugins: [
    documentationSearch(fileURLToPath(new URL('./app/', import.meta.url))),
    { ...MDX, enforce: 'pre' },
    vinext(),
    serwist({
      swSrc: 'service-worker.ts',
      swDest: 'client/sw.js',
      swUrl: '/sw.js',
      globDirectory: 'dist/client',
      injectionPoint: 'self.__SW_MANIFEST',
      rollupFormat: 'iife',
      disable: mode !== 'production'
    })
  ]
}));
