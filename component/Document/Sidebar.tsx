import localizedLabels from '../../app/navigation-labels.json';
import styles from './Sidebar.module.less';

const groups = [
    {
        label: '入门',
        pages: [
            'about-this-documentation',
            'installation',
            'the-gist-of-mobx',
            'intro/concepts',
            'intro/how-to-read',
            'intro/installation'
        ]
    },
    {
        label: 'MobX 核心',
        pages: [
            'actions',
            'analyzing-reactivity',
            'collection-utilities',
            'computeds',
            'computeds-with-args',
            'configuration',
            'custom-observables',
            'defining-data-stores',
            'enabling-decorators',
            'intercept-and-observe',
            'lazy-observables',
            'migrating-from-4-or-5',
            'migrating-from-6-to-7',
            'mobx-utils',
            'observable-state',
            'reactions',
            'subclassing',
            'understanding-reactivity'
        ]
    },
    {
        label: 'MobX 与 React',
        pages: [
            'react-compiler',
            'react-integration',
            'react-optimizations',
            'react/react-integration',
            'react/react-performance'
        ]
    },
    {
        label: 'API 参考',
        pages: [
            'api',
            'refguide/action',
            'refguide/api',
            'refguide/autorun',
            'refguide/computed',
            'refguide/computed-with-args',
            'refguide/configure',
            'refguide/extending',
            'refguide/mobx-utils',
            'refguide/modifiers',
            'refguide/object',
            'refguide/object-api',
            'refguide/observable',
            'refguide/observe',
            'refguide/on-become-observed',
            'refguide/set'
        ]
    },
    {
        label: '更多',
        pages: [
            'backers-sponsors',
            'best/debugging-mobx',
            'best/decorators',
            'best/store',
            'best/what-does-mobx-react-to',
            'faq/migrate-to-6',
            'LINKS'
        ]
    }
];

const labelFor = (path: string) =>
    localizedLabels[path as keyof typeof localizedLabels] ??
    path
        .split('/')
        .at(-1)!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
        .replace(/\bMobx\b/g, 'MobX')
        .replace(/\bApi\b/g, 'API');

export function Sidebar() {
    return (
        <aside
            className={`${styles.documentSidebar} position-sticky align-self-start overflow-y-auto py-5 px-6 md:pt-7 md:pe-5 md:pb-9 md:ps-7 border-end border-bottom`}
            aria-label="Documentation navigation"
        >
            <section>
                <h2
                    className={`${styles.sectionHeading} mt-0 mb-3 fg-3 fs-xs fw-bold text-uppercase`}
                >
                    MobX
                </h2>
                <ul className={`${styles.sectionList} d-grid gap-1 m-0 p-0`}>
                    <li>
                        <a
                            className="d-block py-1 fg-primary fs-sm text-decoration-none"
                            href="/"
                        >
                            Overview
                        </a>
                    </li>
                </ul>
            </section>
            {groups.map(({ label, pages }) => (
                <section key={label}>
                    <h2
                        className={`${styles.sectionHeading} mt-0 mb-3 fg-3 fs-xs fw-bold text-uppercase`}
                    >
                        {label}
                    </h2>
                    <ul
                        className={`${styles.sectionList} d-flex flex-wrap row-gap-0 column-gap-5 md:d-grid md:gap-1 m-0 p-0`}
                    >
                        {pages.map(path => (
                            <li key={path}>
                                <a
                                    className="d-block py-1 fg-primary fs-sm text-decoration-none"
                                    href={`/${path}/`}
                                >
                                    {labelFor(path)}
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </aside>
    );
}
