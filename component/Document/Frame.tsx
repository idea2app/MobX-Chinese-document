import type { PropsWithChildren } from 'react';

import { site } from '../../app/site';
import { DocumentFooter } from './Footer';
import { DocumentHeader } from './Header';
import { Sidebar } from './Sidebar';

export function DocumentFrame({ children }: PropsWithChildren) {
    return (
        <>
            <DocumentHeader />
            <div className="document-layout">
                <Sidebar />
                <main className="document-content markdown-body">{children}</main>
            </div>
            <DocumentFooter>
                MobX 文档 ·{' '}
                <a href={site.repository}>GitHub</a> ·{' '}
                <a href={site.docs}>英文原文</a> ·{' '}
                <a href={site.translations}>中文翻译源</a>
            </DocumentFooter>
        </>
    );
}
