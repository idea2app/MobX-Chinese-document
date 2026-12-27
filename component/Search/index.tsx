'use client';

import '@pagefind/component-ui';

import type { HTMLAttributes } from 'react';

interface PagefindSearchboxProps
  extends HTMLAttributes<HTMLElement>, Partial<Record<'placeholder' | 'shortcut', string>> {
  'max-results'?: string | number;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pagefind-searchbox': PagefindSearchboxProps;
    }
  }
}

const DocumentSearch = () => (
  <div className="color-scheme-light order-3 md:order-0 w-100 md:w-auto flex-grow-1 min-w-0">
    <pagefind-searchbox
      className="w-100"
      placeholder="搜索文档..."
      shortcut="mod+k"
      max-results="20"
    />
  </div>
);
export default DocumentSearch;