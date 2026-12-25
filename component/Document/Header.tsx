import styles from './Header.module.less';

import { navigation, site } from '../../app/site';

export function DocumentHeader() {
    return (
        <header className={styles.documentHeader}>
            <a className={styles.documentBrand} href="/">
                {site.title}
            </a>
            <nav className={styles.documentLinks} aria-label="Main navigation">
                {navigation.map(({ href, label }) => (
                    <a key={href} href={href}>
                        {label}
                    </a>
                ))}
                <a className={styles.documentLanguage} href={site.english}>
                    English
                </a>
            </nav>
        </header>
    );
}
