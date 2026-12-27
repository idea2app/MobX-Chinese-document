import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';

import { DocumentFrame } from '../component/Document/Frame';
import { PWAInstall } from '../component/Document/PWAInstall';
import { site } from './site';
import './styles.css';

export const metadata: Metadata = {
  title: {
    default: 'MobX — 简单、可扩展的状态管理',
    template: '%s · MobX'
  },
  description: site.description
};

export default function RootLayout({ children }: Readonly<PropsWithChildren>) {
  return (
    <html lang="zh-CN" className="color-scheme-light">
      <head>
        <meta name="theme-color" content="#ffffff" />
        <link rel="icon" type="image/png" href="https://mobx.js.org/assets/mobx.png" />
        <link rel="apple-touch-icon" href="https://mobx.js.org/assets/mobx.png" />
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="stylesheet"
          href="https://unpkg.com/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.min.css"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/bootstrap-icons@1.13.2/font/bootstrap-icons.min.css"
        />
        <link rel="stylesheet" href="https://unpkg.com/idea-react@3.0.0-rc.9/dist/style.css" />
        <link
          rel="stylesheet"
          href="https://unpkg.com/@pagefind/component-ui@1.6.0/css/pagefind-component-ui.css"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/github-markdown-css@5.8.1/github-markdown-light.css"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="MobX 文档搜索索引"
          href={site.searchIndex}
        />
      </head>
      <body className="m-0 font-body fg-body bg-body">
        <PWAInstall />
        <DocumentFrame>{children}</DocumentFrame>
      </body>
    </html>
  );
}
