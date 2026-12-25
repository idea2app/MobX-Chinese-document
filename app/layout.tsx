import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';

import { DocumentFrame } from '../component/Document/Frame';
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
                <link
                    rel="stylesheet"
                    href="https://unpkg.com/github-markdown-css@5.8.1/github-markdown-light.css"
                />
                <link
                    rel="stylesheet"
                    href="https://unpkg.com/bootstrap@6.0.0-alpha.2/dist/css/bootstrap-utilities.min.css"
                />
            </head>
            <body className="m-0 font-body fg-body bg-body">
                <DocumentFrame>{children}</DocumentFrame>
            </body>
        </html>
    );
}
