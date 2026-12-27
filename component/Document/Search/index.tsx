'use client';

import { useEffect } from 'react';
import type { HTMLAttributes } from 'react';

interface PagefindSearchboxProps extends HTMLAttributes<HTMLElement> {
  placeholder?: string;
  shortcut?: string;
  'max-results'?: string | number;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pagefind-searchbox': PagefindSearchboxProps;
    }
  }
}

export const DocumentSearch = () => {
  useEffect(() => {
    if (document.querySelector('script[src="/pagefind/pagefind-component-ui.js"]')) return;

    const script = document.createElement('script');

    script.type = 'module';
    script.src = '/pagefind/pagefind-component-ui.js';
    document.head.append(script);
  }, []);

  return (
    <div className="color-scheme-light order-3 md:order-0 w-100 md:w-auto flex-grow-1 min-w-0">
      <pagefind-searchbox
        className="w-100"
        placeholder="搜索文档..."
        shortcut="mod+k"
        max-results="20"
      />
    </div>
  );
};
