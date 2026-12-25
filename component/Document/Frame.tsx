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
                MobX documentation ·{' '}
                <a href={site.repository}>GitHub</a> ·{' '}
                <a href={site.docs}>English sources</a> ·{' '}
                <a href={site.translations}>Chinese translations</a>
            </DocumentFooter>
        </>
    );
}
