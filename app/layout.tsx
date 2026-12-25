import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';

import { DocumentFrame } from '../component/Document/Frame';
import { site } from './site';
import './styles.css';
import './website.css';

export const metadata: Metadata = {
    title: {
        default: 'MobX — Simple, scalable state management',
        template: '%s · MobX'
    },
    description: site.description
};

export default function RootLayout({ children }: Readonly<PropsWithChildren>) {
    return (
        <html lang="zh-CN">
            <body>
                <DocumentFrame>{children}</DocumentFrame>
            </body>
        </html>
    );
}
