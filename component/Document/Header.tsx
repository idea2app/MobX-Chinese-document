import styles from './Header.module.less';

import { navigation, site } from '../../app/site';

export function DocumentHeader() {
    return (
        <header
            className={`${styles.documentHeader} position-sticky z-2 top-0 d-flex align-items-center gap-5 md:gap-9 px-5 md:px-7 bg-primary`}
        >
            <a
                className="fg-white fs-lg fw-bold text-decoration-none"
                href="/"
            >
                {site.title}
            </a>
            <nav
                className="d-flex flex-fill align-items-center justify-content-end md:justify-content-start gap-4 md:gap-6 fs-sm"
                aria-label="Main navigation"
            >
                {navigation.map(({ href, label }) => (
                    <a key={href} className="fg-white text-decoration-none" href={href}>
                        {label}
                    </a>
                ))}
                <a
                    className="ms-auto fg-white text-decoration-none"
                    href={site.english}
                >
                    English
                </a>
            </nav>
        </header>
    );
}
