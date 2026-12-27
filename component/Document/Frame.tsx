import type { FC, PropsWithChildren } from 'react';

import { navigation, site } from '../../app/site';
import { DocumentHeader } from './Header';
import { Navigation } from './Navigation';
import { DocumentSearch } from '../Search/Loader';
import { DocumentAssistant } from '../Assistant';
import { Sidebar } from './Sidebar';
import { Toc } from './Toc';
import styles from './Frame.module.less';

export const DocumentFrame: FC<PropsWithChildren> = ({ children }) => (
  <>
    <DocumentHeader
      links={[...navigation, { label: '英文文档', href: site.english }]}
      search={<DocumentSearch />}
    />

    <div className={`${styles.documentLayout} md:d-grid`}>
      <div className="d-none md:d-block ps-6 md:pt-11 lg:pt-0">
        <Sidebar />
      </div>
      <main
        id="content"
        tabIndex={-1}
        className={`${styles.documentContent} w-100 min-w-0 px-6 py-7 md:py-11 markdown-body fg-body`}
      >
        {children}
      </main>
      <aside
        className={`${styles.documentToc} position-sticky align-self-start overflow-y-auto d-none lg:d-block pt-11 pb-7 pe-5`}
        aria-label="本页目录"
      >
        <Toc />
      </aside>
    </div>

    <Navigation>
      <Sidebar />
    </Navigation>

    <footer className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-6 px-7 border-top fg-3 fs-sm text-center">
      <span>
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
          中文文档源码
        </a>
      </span>
      <a className="fg-primary text-decoration-none ms-auto" href="https://idea2app.cn">
        idea2app 用❤重建
      </a>
    </footer>
    <DocumentAssistant />
  </>
);
