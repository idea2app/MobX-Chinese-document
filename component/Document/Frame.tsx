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
            <div className={`${styles.documentLayout} d-block md:d-grid`}>
                <Sidebar />
                <main
                    className={`${styles.documentContent} w-100 px-6 py-7 md:py-11 markdown-body fg-body`}
                >
                    {children}
                </main>
            </div>
            <DocumentFooter>
                MobX 文档 ·{' '}
                <a className="fg-primary text-decoration-none" href={site.repository}>
                    GitHub
                </a>{' '}
                ·{' '}
                <a className="fg-primary text-decoration-none" href={site.docs}>
                    英文原文
                </a>{' '}
                ·{' '}
                <a className="fg-primary text-decoration-none" href={site.translations}>
                    中文翻译源
                </a>
            </DocumentFooter>
        </>
    );
}
