import type { PropsWithChildren } from 'react';

import { site } from '../../app/site';
import { DocumentFooter } from './Footer';
import { DocumentHeader } from './Header';
import { Sidebar } from './Sidebar';
import styles from './Frame.module.less';

export function DocumentFrame({ children }: PropsWithChildren) {
    return (
        <>
            <DocumentHeader />
            <div className={styles.documentLayout}>
                <Sidebar />
                <main className={`${styles.documentContent} markdown-body`}>
                    {children}
                </main>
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
