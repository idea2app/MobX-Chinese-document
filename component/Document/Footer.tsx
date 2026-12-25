import type { PropsWithChildren } from 'react';

import styles from './Footer.module.less';

export function DocumentFooter({ children }: PropsWithChildren) {
    return <footer className={styles.documentFooter}>{children}</footer>;
}
