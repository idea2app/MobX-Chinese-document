'use client';

import { type FC } from 'react';
import { PageNav, type PageNavProps } from 'idea-react';

import styles from './Toc.module.less';

export const Toc: FC<Pick<PageNavProps, 'onItemClick'>> = props => (
    <div className={`${styles.toc} text-sm`}>
        <strong className="d-block fw-semibold">本页目录</strong>

        <PageNav
            {...props}
            className="gap-0 mt-2"
            rootSelector="#content"
            minDepth={2}
            depth={3}
            aria-label="本页目录"
        />
    </div>
);
